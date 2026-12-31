/* Puts everything softcapgames.com shows about the game into dist/website, after npm run build: texts, pictures and
   highlights from the changelogs. It is published with the game, and the website fetches it every night. The format is
   described in the README of softcapgames-website. The service worker does not know these files, players never load them. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { preview } from 'vite';
import { highlights, parseChangelog } from '../src/changelog.ts';
import { type LanguageId, LANGUAGES } from '../src/lang/index.ts';
import { PAGES } from '../src/pages.ts';
import { solutionOf, tap } from '../tests/browser/play.ts';
import { texts } from './website-texts.ts';

const OUT = 'dist/website';
const DESKTOP = { width: 1160, height: 900 };
const PHONE = { width: 390, height: 780 };

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const server = await preview({ logLevel: 'warn' });
const address = server.resolvedUrls!.local[0]!;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const converter = await browser.newPage();

interface Shot {
  language: LanguageId;
  viewport?: typeof PHONE;
  /* What the browser remembers from earlier */
  saved?: Record<string, unknown>;
  /* What happens before the picture is taken */
  act?: (page: Page) => Promise<void>;
  /* Selector of the only element to show */
  part?: string;
}

/* The browser turns the pictures into WebP, which is much smaller. */
async function take(file: string, { language, viewport = PHONE, saved = {}, act, part }: Shot) {
  const page = await browser.newPage({
    viewport,
    hasTouch: viewport === PHONE,
    isMobile: viewport === PHONE,
    deviceScaleFactor: 2,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of Object.entries(entries))
        localStorage.setItem(`who-took-the-e.${key}`, JSON.stringify(value));
    },
    { ...saved, language },
  );
  await page.goto(address);
  await act?.(page);
  /* No frame around whatever has the focus */
  await page.addStyleTag({ content: '* { outline: none !important }' });
  await page.evaluate(() => document.fonts.ready);
  const png = (await (part ? page.locator(part) : page).screenshot()).toString('base64');
  await page.close();
  const { url, width, height } = await converter.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    return {
      url: canvas.toDataURL('image/webp', 0.85),
      width: image.width,
      height: image.height,
    };
  }, png);
  const name = `${file}-${language}.webp`;
  writeFileSync(`${OUT}/${name}`, Buffer.from(url.split(',')[1]!, 'base64'));
  return { file: name, width, height };
}

/* Sets the first lines of a fixed page and begins the next one with some letters. */
const setLines = (index: number, lines: number, begun: number) => async (page: Page) => {
  const language = (await page.locator('html').getAttribute('lang')) as LanguageId;
  const words = solutionOf(language, index);
  await page.locator('#sheets button').nth(index).click();
  for (const word of words.slice(0, lines)) {
    await tap(page, word);
    await page.locator('#set').click();
  }
  await tap(page, words[lines]?.slice(0, begun) ?? '');
  await page.mouse.move(0, 0);
};

async function pageOf(language: LanguageId, changelog: string) {
  const { alt, screens, ...rest } = texts[language];
  const phone = async (name: keyof typeof screens, shot: Omit<Shot, 'language'>) => ({
    ...(await take(name, { language, ...shot })),
    alt: screens[name],
    caption: screens[name],
  });
  return {
    ...rest,
    picture: {
      ...(await take('game', {
        language,
        viewport: DESKTOP,
        part: '#workshop',
        act: async (page) => {
          await setLines(3, 2, 3)(page);
          /* Some room around the only part to show */
          await page.addStyleTag({ content: '#workshop { padding: 24px }' });
        },
      })),
      alt,
    },
    screens: [
      await phone('check', {
        act: async (page) => {
          await setLines(4, 2, 0)(page);
          await page.locator('#check').click();
        },
      }),
      await phone('solved', { act: setLines(1, 4, 0) }),
      await phone('pages', {
        saved: { [`solved.${language}`]: PAGES[language].slice(0, 3).map(({ id }) => id) },
      }),
    ],
    gallery: { title: '', text: '', pictures: [] },
    highlights: highlights(english, changelog),
  };
}

const english = readFileSync('CHANGELOG.md', 'utf8');
const page = {
  format: 1,
  updated: parseChangelog(english)[0]!.time,
  languages: Object.keys(LANGUAGES),
  de: await pageOf('de', readFileSync('CHANGELOG.de.md', 'utf8')),
  en: await pageOf('en', english),
};
writeFileSync(`${OUT}/page.json`, JSON.stringify(page, null, 2) + '\n');
await browser.close();
await server.close();
console.log(`${OUT}: texts, pictures and ${page.en.highlights.length} highlights`);
