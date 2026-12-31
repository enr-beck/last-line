/* The way from the old address to the new one, with the progress. */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { type BrowserContext, expect, type Page } from '@playwright/test';
import { ADDRESS } from '../../src/address.ts';
import { LANGUAGES } from '../../src/lang/index.ts';
import { PAGES } from '../../src/pages.ts';
import { expectToFit, KEY, watchErrors } from './helpers.ts';
import { DIST, test, TYPES } from './server.ts';

const MOVE = `${DIST}-move`;
const FIRST = PAGES.de[0]!.id;
const SECOND = PAGES.de[1]!.id;

const get = (page: Page, name: string) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null') as unknown, KEY + name);
const put = (page: Page, saved: Record<string, unknown>) =>
  page.evaluate(
    ([prefix, entries]) => {
      for (const [name, value] of Object.entries(entries))
        localStorage.setItem(prefix + name, JSON.stringify(value));
    },
    [KEY, saved] as const,
  );
/* A file of the old address that does not forward */
const QUIET = 'licenses.txt';

/* The new address answers with the game that was just built. */
test.beforeEach(async ({ page, server }) => {
  watchErrors(page);
  server.root = MOVE;
  await page.route(`${ADDRESS}**`, async (route) => {
    const name = new URL(route.request().url()).pathname.replace(/\/$/, '/index.html');
    /* A service worker would get past this and ask the real address. */
    const body =
      name === '/service-worker.js'
        ? null
        : await readFile(path.join(DIST, name)).catch(() => null);
    if (!body) return route.fulfill({ status: 404 });
    await route.fulfill({ body, contentType: TYPES[path.extname(name)] ?? 'text/plain' });
  });
});

test('the old address leads to the new one and takes the progress along', async ({
  page,
  server,
}) => {
  await page.goto(server.url + QUIET);
  await put(page, { 'solved.de': [FIRST], language: 'en', 'seen-version': '0.1.0' });
  await page.goto(server.url);
  await expect(page).toHaveURL(ADDRESS);
  await expect(page).toHaveTitle(LANGUAGES.en.title);
  expect(await get(page, 'solved.de')).toEqual([FIRST]);

  /* What was chosen or solved at the new address stays, also when an old link is used again. */
  await put(page, { 'solved.de': [SECOND], language: 'de' });
  await page.goto(server.url);
  await expect(page).toHaveURL(ADDRESS);
  await expect(page).toHaveTitle(LANGUAGES.de.title);
  expect(await get(page, 'solved.de')).toEqual([SECOND, FIRST]);
});

test('of two results on a page, the better one counts, and unfinished pages come along', async ({
  page,
  server,
}) => {
  await page.goto(server.url + QUIET);
  const drafts = [{ id: 'some', letters: 'ABC' }];
  await put(page, {
    'best.de': { [FIRST]: { left: 5, master: true }, [SECOND]: { left: 1, master: false } },
    'drafts.de': drafts,
    scheme: 'dark',
  });
  await page.goto(ADDRESS);
  await put(page, { 'best.de': { [FIRST]: { left: 2, master: false } } });
  await page.goto(server.url);
  await expect(page).toHaveURL(ADDRESS);
  expect(await get(page, 'best.de')).toEqual({
    [FIRST]: { left: 2, master: true },
    [SECOND]: { left: 1, master: false },
  });
  expect(await get(page, 'drafts.de')).toEqual(drafts);
  await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
});

test('the installed app gets rid of its old copy and explains the move', async ({
  page,
  context,
  server,
}) => {
  await pretendToBeInstalled(context);
  server.root = DIST;
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await put(page, { 'solved.de': [FIRST] });

  server.root = MOVE;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.locator('#reload').click();
  await expect(page.locator('h1')).toHaveText(LANGUAGES.de.move.title);
  await expect.poll(() => page.evaluate(() => caches.keys())).toEqual([]);
  expect(
    await page.locator('#move img').evaluate((e: HTMLImageElement) => e.naturalWidth),
  ).toBeGreaterThan(0);
  await expectToFit(page);

  /* Its link takes the progress along. */
  await page.goto((await page.locator('#go').getAttribute('href'))!);
  await expect(page).toHaveURL(ADDRESS);
  expect(await get(page, 'solved.de')).toEqual([FIRST]);
});

test('forged and broken links change nothing', async ({ page }) => {
  const forged = encodeURIComponent('{"language":"xx","other":1,"__proto__":{"x":1}}');
  for (const link of [`${forged}&`, '%7B%22solv', '%', 'null&']) {
    await page.goto('about:blank');
    await page.goto(`${ADDRESS}#moved=${link}`);
    await expect(page).toHaveURL(ADDRESS);
    await expect(page).toHaveTitle(LANGUAGES.de.title);
    expect(await get(page, 'other')).toBeNull();
  }
});

function pretendToBeInstalled(context: BrowserContext) {
  return context.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (q) =>
      q.includes('standalone') ? ({ matches: true } as MediaQueryList) : real(q);
  });
}
