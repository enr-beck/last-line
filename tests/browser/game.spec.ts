/* The game: all fixed pages, the controls, shuffled pages, saved progress and the languages. */
import { expect, type Page, test } from '@playwright/test';
import { dailyPage } from '../../src/daily.ts';
import { type LanguageId, LANGUAGES, type Texts } from '../../src/lang/index.ts';
import {
  allPages,
  BLANK_PAGES,
  chapters,
  GIVEN_PAGES,
  LIGATURE_PAGES,
  PAGES,
  toPage,
  TWICE_PAGES,
} from '../../src/pages.ts';
import { begin, count, easiest, fits, goal, size, solve } from '../../src/rules.ts';
import { type Topic, WORDS } from '../../src/words/index.ts';
import { expectToFit, KEY, watchErrors } from './helpers.ts';
import { compartment, play, solutionOf, tap, type } from './play.ts';

const { de, en } = LANGUAGES;
const message = (page: Page) => page.locator('#message');
const tab = (page: Page, chapter: number) => page.locator('#chapters button').nth(chapter - 1);
const chapterName = ({ start }: Texts, n: number) =>
  `${start.chapter(n)}: ${start.chapters[n - 1]!.name}`;
const progress = (page: Page) => page.locator('#progress');
const line = (page: Page, i: number) => page.locator('#lines button').nth(i);
const word = (page: Page, i: number) => line(page, i).locator('> span');

/* As high as a small phone with the bars of the browser */
const PHONE = 640;
async function expectLinesAndCaseTogether(page: Page) {
  const { width } = page.viewportSize()!;
  if (width > 700) return;
  expect(await page.evaluate(() => scrollY)).toBe(0);
  const box = (await page.locator('#case').boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(PHONE);
}

test.beforeEach(({ page }) => {
  watchErrors(page);
});

for (const [language, how] of [
  ['de', type],
  ['en', tap],
] as const)
  for (const [chapter, pages] of chapters(language).entries())
    test(`all pages of chapter ${chapter + 1} can be solved one after the other, ${language}`, async ({
      page,
    }) => {
      const texts = LANGUAGES[language];
      const all = pages.length;
      const last = allPages(language).length - 1;
      await page.goto('./');
      await page.locator('#language').selectOption(language);
      await tab(page, chapter + 1).click();
      await expect(page.locator('#chapter')).toHaveText(chapterName(texts, chapter + 1));
      await expect(progress(page)).toHaveText(texts.start.progress(0, all, 0));
      await expect(page.locator('#stamp')).toBeHidden();
      await expectToFit(page);
      await page.locator('#sheets button').first().click();
      let masterpieces = 0;
      for (const [n, fixed] of pages.entries()) {
        /* Pages are counted through all chapters. */
        const i = chapter * all + n;
        await expect(page.locator('#sheet')).toHaveText(texts.game.page(i + 1));
        await expect(page.locator('#lines button')).toHaveCount(fixed.topics.length);
        await expectLinesAndCaseTogether(page);
        await play(page, language, i, how);
        const left = size(toPage(fixed).stock) - solutionOf(language, i).join('').length;
        const target = goal(WORDS[language], toPage(fixed))!;
        const master = left <= target;
        if (master) masterpieces++;
        await expect(page.locator('#goal')).toHaveText(texts.game.goal(target));
        await expect(message(page)).toHaveText(
          master ? texts.game.masterpiece(left) : texts.game.solved(left),
        );
        await expectToFit(page);
        await expectLinesAndCaseTogether(page);
        const next = page.locator('#next');
        await expect(next).toBeFocused();
        await expect(next).toHaveText(i < last ? texts.game.next : texts.start.shuffle);
        if (n < all - 1) await page.keyboard.press('Enter');
      }
      /* The last page of a chapter leads to the first one of the next chapter. */
      if (chapter * all + all - 1 < last) {
        await page.keyboard.press('Enter');
        await expect(page.locator('#sheet')).toHaveText(texts.game.page((chapter + 1) * all + 1));
        await page.locator('#home').click();
        await tab(page, chapter + 1).click();
      } else await page.locator('#home').click();
      await expect(page.locator('#chapter')).toHaveText(chapterName(texts, chapter + 1));
      await expect(progress(page)).toHaveText(texts.start.progress(all, all, masterpieces));
      await expect(page.locator('#stamp')).toHaveText(texts.start.solved);
      await expect(page.locator('#stamp')).toBeVisible();
      await expect(page.locator('#chapters .solved')).toHaveCount(1);
      await expectToFit(page);
      await expect(page.locator('#sheets .master')).toHaveCount(masterpieces);
      await expect(page.locator('#sheets .solved')).toHaveCount(all - masterpieces);
    });

test('lines are written, deleted, set and opened again', async ({ page }) => {
  await page.goto('./');
  await page.locator('#play').click();
  const [first, second] = solutionOf('de', 0) as [string, string];
  const { letters, topics } = PAGES.de[0]!;
  const letter = first.charAt(0);
  const n = count([letters])[letter]!;
  await expect(line(page, 0)).toBeFocused();
  await expect(line(page, 0)).toHaveAttribute('aria-current', 'true');

  await type(page, first);
  await expect(word(page, 0)).toHaveText(first);
  await page.keyboard.press('Backspace');
  await expect(word(page, 0)).toHaveText(first.slice(0, -1));
  await page.locator('#clear').click();
  await expect(word(page, 0)).toHaveText('');
  await expect(compartment(page, letter)).toHaveAttribute('aria-label', de.game.letter(letter, n));
  await tap(page, letter);
  await expect(compartment(page, letter)).toHaveAttribute(
    'aria-label',
    de.game.letter(letter, n - 1),
  );
  await page.keyboard.press('Enter');
  await expect(message(page)).toHaveText(de.game.unknown(letter, de.topics[topics[0]!]));

  await type(page, first.slice(1));
  await page.keyboard.press('Enter');
  await expect(message(page)).toHaveText(de.game.wordSet(first));
  await expect(line(page, 0)).toContainText(de.game.isSet);
  await expect(line(page, 1)).toHaveAttribute('aria-current', 'true');

  await page.keyboard.press('ArrowUp');
  await type(page, letter);
  await expect(message(page)).toHaveText(de.game.lineIsSet);
  await page.locator('#delete').click();
  await expect(line(page, 0)).not.toContainText(de.game.isSet);
  await expect(word(page, 0)).toHaveText(first.slice(0, -1));

  await line(page, 1).click();
  await type(page, second.charAt(0));
  await expect(word(page, 1)).toHaveText(second.charAt(0));
  /* With the tab key to another line: Enter selects it, and does not set anything. */
  await line(page, 2).focus();
  await page.keyboard.press('Enter');
  await expect(line(page, 2)).toHaveAttribute('aria-current', 'true');

  await page.locator('#restart').click();
  await expect(message(page)).toHaveText(de.game.restarted);
  for (const i of [0, 1, 2]) await expect(word(page, i)).toHaveText('');
});

test('says why a letter does not work, also for umlauts and ß', async ({ page }) => {
  await page.goto('./');
  /* A page with exactly one of an umlaut */
  const [index, umlaut] = PAGES.de.flatMap(({ letters }, i) =>
    ['Ä', 'Ö', 'Ü'].filter((x) => letters.split(x).length === 2).map((x) => [i, x] as const),
  )[0]!;
  await page.locator('#sheets button').nth(index).click();
  const press = (key: string) =>
    page.evaluate((k) => dispatchEvent(new KeyboardEvent('keydown', { key: k })), key);
  await press('ß');
  await expect(message(page)).toHaveText(de.game.missing('ẞ'));
  await press(umlaut.toLowerCase());
  await expect(word(page, 0)).toHaveText(umlaut);
  await press(umlaut.toLowerCase());
  await expect(message(page)).toHaveText(de.game.used(umlaut));
  await expect(compartment(page, umlaut)).toHaveAttribute('aria-disabled', 'true');
  /* An empty compartment also answers when it is tapped. Playwright takes it for disabled. */
  await compartment(page, 'X').click({ force: true });
  await expect(message(page)).toHaveText(de.game.missing('X'));
});

test('tells whether the page can still work out, and gives a hint', async ({ page }) => {
  const words = WORDS.de;
  const { topics, letters } = PAGES.de[0]!;
  const stock = count([letters]);
  const all = solve(words, { topics, stock }, 100);
  await page.goto('./');
  await page.locator('#play').click();
  await page.locator('#check').click();
  await expect(message(page)).toHaveText(de.game.works(all.length, 99, true));
  const [topic] = topics as [Topic];
  const hinted = easiest(words, begin({ topics, stock }))![0]!;
  await page.locator('#hint').click();
  await expect(message(page)).toHaveText(
    de.game.startsWith(de.topics[topic], hinted.charAt(0), hinted.length),
  );
  /* A word that is right, but leaves too little for the others */
  const [at, trap] = topics
    .flatMap((topic, i) => words.topics[topic].map((text) => [i, text] as const))
    .find(([i, text]) => fits(text, stock) && !all.some((solution) => solution[i] === text))!;
  await line(page, at).click();
  await type(page, trap);
  await page.keyboard.press('Enter');
  await expect(message(page)).toHaveText(de.game.wordSet(trap));
  await page.locator('#check').click();
  await expect(message(page)).toHaveText(de.game.deadEnd);
  await page.locator('#hint').click();
  await expect(message(page)).toHaveText(de.game.noHint);
  await expectToFit(page);
});

test('a shuffled page can be solved, and leads to the next one', async ({ page }) => {
  await page.goto('./');
  await page.locator('#shuffle').click();
  await expect(page.locator('#sheet')).toHaveText(de.game.shuffled);
  await expect(page.locator('#lines button')).toHaveCount(5);
  await expectLinesAndCaseTogether(page);
  const names = await page.locator('#lines small').allTextContents();
  const topics = names.map(
    (name) => Object.entries(de.topics).find(([, text]) => text === name)![0] as Topic,
  );
  const compartments = await page.locator('#case button').allTextContents();
  const letters = compartments.map((text) => text.charAt(0).repeat(Number(text.slice(1))));
  const [solution] = solve(WORDS.de, { topics, stock: count(letters) }, 1);
  for (const text of solution!) {
    await type(page, text);
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('#next')).toHaveText(de.start.shuffle);
  await page.locator('#next').click();
  await expect(page.locator('#lines .set')).toHaveCount(0);
  await page.locator('#home').click();
  await expect(progress(page)).toHaveText(de.start.progress(0, PAGES.de.length, 0));
});

test('remembers solved pages for each language, and ignores broken data', async ({ page }) => {
  const expectSolved = async (language: LanguageId, n: number) => {
    await page.locator('#language').selectOption(language);
    const all = PAGES[language].length;
    await expect(progress(page)).toHaveText(LANGUAGES[language].start.progress(n, all, 0));
    await expect(page.locator('#sheets .solved')).toHaveCount(n);
  };
  await page.goto('./');
  await page.locator('#play').click();
  await play(page, 'de', 0);
  await expect(page.locator('#next')).toBeVisible();
  await page.reload();
  await expectSolved('en', 0);
  await expectSolved('de', 1);
  /* "Play" goes on with the first unsolved page. */
  await page.locator('#play').click();
  await expect(page.locator('#sheet')).toHaveText(de.game.page(2));
  await page.evaluate((key) => localStorage.setItem(key, '{"x":1}'), KEY + 'solved.de');
  await page.reload();
  await expectSolved('de', 0);
});

test('a masterpiece leaves few letters over, and stays one', async ({ page }) => {
  const { id, topics, letters } = PAGES.de[0]!;
  const stock = count([letters]);
  const target = goal(WORDS.de, { topics, stock })!;
  const left = (words: readonly string[]) => letters.length - words.join('').length;
  const all = solve(WORDS.de, { topics, stock }, 100).sort((a, b) => left(a) - left(b));
  const [best, worst] = [all[0]!, all.at(-1)!];
  expect(left(best)).toBeLessThanOrEqual(target);
  expect(left(worst)).toBeGreaterThan(target);
  const set = async (words: readonly string[]) => {
    for (const text of words) {
      await type(page, text);
      await page.keyboard.press('Enter');
    }
  };
  const inChapter = PAGES.de.length;
  /* Solved before there were masterpieces */
  await page.addInitScript(
    ([key, value]) => {
      if (!localStorage.getItem(key!)) localStorage.setItem(key!, value!);
    },
    [KEY + 'solved.de', JSON.stringify([id])],
  );
  await page.goto('./');
  const first = page.locator('#sheets button').first();
  await expect(progress(page)).toHaveText(de.start.progress(1, inChapter, 0));
  await first.click();
  await expect(message(page)).toHaveText(de.game.lines(topics.length));
  await set(worst);
  await expect(message(page)).toHaveText(de.game.solved(left(worst)));
  await expect(page.locator('#game')).not.toHaveClass(/masterpiece/);

  await page.locator('#restart').click();
  await set(best);
  await expect(message(page)).toHaveText(de.game.masterpiece(left(best)));
  await expect(page.locator('#game')).toHaveClass(/masterpiece/);
  await expectToFit(page);
  await page.locator('#home').click();
  await expect(progress(page)).toHaveText(de.start.progress(1, inChapter, 1));
  await expect(first).toHaveAttribute('aria-label', de.start.page(1, 'master'));

  /* A worse result later changes nothing. */
  await first.click();
  await expect(message(page)).toHaveText(de.game.best(left(best)));
  await set(worst);
  await page.reload();
  await expect(progress(page)).toHaveText(de.start.progress(1, inChapter, 1));
  await page.evaluate(
    ([key, id]) => localStorage.setItem(key!, `{"x":1,"${id}":7}`),
    [KEY + 'best.de', id],
  );
  await page.reload();
  await expect(progress(page)).toHaveText(de.start.progress(1, inChapter, 0));
});

test('chapter 2 has a blank that stands for a missing letter', async ({ page }) => {
  await page.goto('./');
  await expect(tab(page, 1)).toHaveAttribute('aria-current', 'true');
  await tab(page, 2).click();
  await expect(page.locator('#chapter')).toHaveText(chapterName(de, 2));
  await expect(page.locator('#rule')).toHaveText(de.start.chapters[1]!.rule);
  await expectToFit(page);
  const last = BLANK_PAGES.de.length - 1;
  const { letters } = BLANK_PAGES.de[last]!;
  const missing = Array.from(WORDS.de.letters).filter((letter) => !letters.includes(letter));
  const [first, second] = missing as [string, string];
  await page.locator('#sheets button').nth(last).click();
  await expect(page.locator('#sheet')).toHaveText(de.game.page(PAGES.de.length + last + 1));
  await expect(message(page)).toHaveText(de.game.blankFree);
  await expectLinesAndCaseTogether(page);
  const blank = page.locator('#blank');
  await expect(blank).toHaveText(de.game.blank);

  await tap(page, first);
  await expect(message(page)).toHaveText(de.game.blankUsed(first));
  await expect(blank).toHaveText(de.game.blankAs(first));
  await expect(line(page, 0).locator('u')).toHaveText(first);
  await expectToFit(page);
  await expectLinesAndCaseTogether(page);
  /* There is only one. */
  await compartment(page, second).click({ force: true });
  await expect(message(page)).toHaveText(de.game.missing(second));
  await page.reload();
  await page.locator('#play').click();
  await expect(line(page, 0).locator('u')).toHaveText(first);
  await page.keyboard.press('Backspace');
  await expect(blank).toHaveText(de.game.blank);
  await blank.click();
  await expect(message(page)).toHaveText(de.game.blankFree);
  await page.locator('#home').click();
  await expect(page.locator('#chapter')).toHaveText(chapterName(de, 2));
});

test('chapter 3 gives a letter that the word must have in its place', async ({ page }) => {
  const { topics, letters, given } = GIVEN_PAGES.de[0]!;
  const { line: i, at, letter } = given!;
  const text = solutionOf('de', 2 * PAGES.de.length)[i]!;
  const start = text.slice(0, at);
  /* Another letter that is still there */
  const other = Array.from(letters).find((x) => x !== letter && !start.includes(x))!;
  await page.goto('./');
  for (const n of [2, 3]) {
    await tab(page, n).click();
    await expect(tab(page, n)).toBeFocused();
    await expect(page.locator('#chapter')).toHaveText(chapterName(de, n));
  }
  await expect(page.locator('#rule')).toHaveText(de.start.chapters[2]!.rule);
  await expectToFit(page);
  await page.locator('#sheets button').first().click();
  await expect(message(page)).toHaveText(de.game.givenRule);
  await expectLinesAndCaseTogether(page);
  const frames = line(page, i).locator('.place');
  await expect(frames).toHaveCount(at + 1);
  await expect(frames.last()).toHaveAttribute('data-given', letter);
  const topic = de.topics[topics[i]!];
  const name = `${topic}, ${de.game.place(letter, at + 1)}`;
  await expect(line(page, i)).toHaveAttribute('aria-label', name);

  await line(page, i).click();
  await type(page, start);
  await expect(frames).toHaveCount(1);
  await tap(page, other);
  await expect(message(page)).toHaveText(de.game.given(letter, at + 1));
  await expect(word(page, i)).toHaveText(start);
  await type(page, letter);
  await expect(frames).toHaveCount(0);
  await page.keyboard.press('Backspace');
  await expect(frames).toHaveCount(1);
  await type(page, text.slice(at));
  await page.keyboard.press('Enter');
  await expect(message(page)).toHaveText(de.game.wordSet(text));
  await expect(line(page, i)).toHaveAttribute('aria-label', `${topic}, ${de.game.isSet} ${text}`);
  await page.locator('#home').click();
  await expect(page.locator('#chapter')).toHaveText(chapterName(de, 3));
});

test('chapter 4 needs two different words for the same topic', async ({ page }) => {
  /* The first page with enough letters for the same word twice, and for another one after it */
  const [index, i, same, other] = TWICE_PAGES.de.flatMap((fixed, index) => {
    const { topics, stock } = toPage(fixed);
    const i = topics.findIndex((topic, at) => topics[at + 1] === topic);
    const fitting = WORDS.de.topics[topics[i]!];
    return fitting.flatMap((same) =>
      fits(same + same, stock)
        ? fitting
            .filter((other) => other !== same && fits(same + other, stock))
            .map((other) => [index, i, same, other] as const)
        : [],
    );
  })[0]!;
  await page.goto('./');
  for (const n of [2, 3, 4]) {
    await tab(page, n).click();
    await expect(tab(page, n)).toBeFocused();
    await expect(page.locator('#chapter')).toHaveText(chapterName(de, n));
  }
  await expect(page.locator('#rule')).toHaveText(de.start.chapters[3]!.rule);
  await expectToFit(page);
  await page.locator('#sheets button').nth(index).click();
  await expect(message(page)).toHaveText(de.game.twiceRule);
  await expectLinesAndCaseTogether(page);
  const set = async (i: number, text: string) => {
    await line(page, i).click();
    await type(page, text);
    await page.keyboard.press('Enter');
  };
  await set(i, same);
  await expect(message(page)).toHaveText(de.game.wordSet(same));
  await set(i + 1, same);
  await expect(message(page)).toHaveText(de.game.twice(same));
  /* The word is right, so there is nothing to report. */
  await expect(page.locator('#report')).toBeHidden();
  await expectLinesAndCaseTogether(page);
  await expect(line(page, i + 1)).not.toHaveClass(/set/);
  await page.locator('#clear').click();
  await set(i + 1, other);
  await expect(message(page)).toHaveText(de.game.wordSet(other));
});

test('chapter 5 has two letters in one piece', async ({ page }) => {
  await page.goto('./');
  for (const n of [2, 3, 4, 5]) {
    await tab(page, n).click();
    await expect(tab(page, n)).toBeFocused();
    await expect(page.locator('#chapter')).toHaveText(chapterName(de, n));
  }
  await expect(page.locator('#rule')).toHaveText(de.start.chapters[4]!.rule);
  await expect(page.locator('#chapters button')).toHaveCount(5);
  await expectToFit(page);
  /* A page without any single letter of its ligature */
  const index = LIGATURE_PAGES.de.findIndex(
    ({ letters, ligature }) => !Array.from(ligature!).some((letter) => letters.includes(letter)),
  );
  const pair = LIGATURE_PAGES.de[index]!.ligature!;
  const [first, second] = Array.from(pair) as [string, string];
  await page.locator('#sheets button').nth(index).click();
  await expect(message(page)).toHaveText(de.game.ligatureRule(pair));
  await expectLinesAndCaseTogether(page);
  const piece = page.locator('#ligature');
  const inLine = line(page, 0).locator('.ligature');
  await expect(piece).toHaveAttribute('aria-label', de.game.ligature(pair, 1));
  await expect(compartment(page, first)).toHaveAttribute(
    'aria-label',
    de.game.letterJoined(first, pair),
  );

  await type(page, second);
  await expect(message(page)).toHaveText(de.game.joined(second, pair));
  await expect(word(page, 0)).toHaveText('');
  /* On the keyboard, both letters are typed, and it still is only one piece. */
  await type(page, pair);
  await expect(word(page, 0)).toHaveText(pair);
  await expect(inLine).toHaveText(pair);
  await expect(message(page)).toHaveText(de.game.ligatureUsed(pair));
  await expect(piece).toHaveAttribute('aria-label', de.game.ligature(pair, 0));
  await type(page, second);
  await expect(message(page)).toHaveText(de.game.used(second));
  await expectToFit(page);
  await expectLinesAndCaseTogether(page);

  await page.reload();
  await page.locator('#play').click();
  await expect(inLine).toHaveText(pair);
  await page.keyboard.press('Backspace');
  await expect(word(page, 0)).toHaveText('');
  await piece.click();
  await expect(inLine).toHaveText(pair);
  await piece.click();
  await expect(word(page, 0)).toHaveText(pair);
});

test('the page of the day can be solved and shared, and changes at midnight', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 2, 5, 23, 50));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: (data: ShareData) => {
        document.body.dataset.sent = data.text;
        return Promise.resolve();
      },
    });
  });
  await page.goto('./');
  const address = page.url();
  const daily = page.locator('#daily');
  const state = (day: string, is: 'new' | 'begun' | 'solved' | 'master') =>
    expect(daily).toHaveAttribute('aria-label', de.start.dailyState(day, is));
  await state('5. März', 'new');
  await expect(daily).toHaveText(`${de.start.daily}5März`);
  await expectToFit(page);
  const { topics, letters } = dailyPage('de', 'day-2027-03-05')!;
  const stock = count([letters]);
  const words = solve(WORDS.de.common, { topics, stock }, 1)[0]!;
  await daily.click();
  await expect(page.locator('#sheet')).toHaveText('5. März');
  await expect(page.locator('#share')).toBeHidden();
  await expectLinesAndCaseTogether(page);
  await type(page, words[0]!);
  await page.keyboard.press('Enter');
  await page.locator('#home').click();
  await state('5. März', 'begun');

  /* After midnight there is a new one, but the one of yesterday can still be finished. */
  await page.clock.setFixedTime(new Date(2027, 2, 6, 0, 10));
  await page.reload();
  await state('6. März', 'new');
  await page.locator('#play').click();
  await expect(page.locator('#sheet')).toHaveText('5. März');
  await expect(word(page, 0)).toHaveText(words[0]!);
  for (const text of words.slice(1)) {
    await type(page, text);
    await page.keyboard.press('Enter');
  }
  const left = letters.length - words.join('').length;
  const target = goal(WORDS.de, { topics, stock })!;
  await expect(page.locator('#next')).toHaveText(de.start.shuffle);
  await page.locator('#share').click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-sent',
    `${de.game.shareText('5. März', left, left <= target, target)}\n${address}`,
  );
  await expectToFit(page);
  await page.locator('#home').click();
  /* It does not count as one of the pages of the chapter. */
  await expect(progress(page)).toHaveText(de.start.progress(0, PAGES.de.length, 0));
  await state('6. März', 'new');
  await page.clock.setFixedTime(new Date(2027, 2, 5, 23, 55));
  await page.reload();
  await state('5. März', left <= target ? 'master' : 'solved');
});

test('earlier daily pages can be played from the calendar', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 5, 12));
  await page.goto('./');
  const day = (n: number) => page.locator('#days button').nth(n - 1);
  await page.locator('#open-calendar').click();
  await expect(page.locator('#month')).toHaveText('Januar 2027');
  await expect(page.locator('#later')).toBeDisabled();
  await expect(page.locator('#days button')).toHaveCount(31);
  await expect(day(5)).toHaveAttribute('aria-current', 'date');
  await expect(day(5)).toBeEnabled();
  await expect(day(6)).toBeDisabled();
  /* The 1st of January 2027 is a Friday. */
  await expect(day(1)).toHaveCSS('grid-column-start', '5');
  await expectToFit(page);

  await page.locator('#earlier').click();
  await expect(page.locator('#month')).toHaveText('Dezember 2026');
  await expect(page.locator('#earlier')).toBeDisabled();
  await expect(day(1)).toBeEnabled();
  await day(31).click();
  await expect(page.locator('#sheet')).toHaveText('31. Dezember');
  const { topics, letters } = dailyPage('de', 'day-2026-12-31')!;
  const solution = solve(WORDS.de.common, { topics, stock: count([letters]) }, 1)[0]!;
  for (const [i, text] of solution.entries()) {
    await type(page, text);
    await page.keyboard.press('Enter');
    if (i) continue;
    /* A page of an earlier day also stays as it was left. */
    await page.reload();
    await page.locator('#open-calendar').click();
    await page.locator('#earlier').click();
    await expect(day(31)).toHaveClass('begun');
    await day(31).click();
    await expect(message(page)).toHaveText(de.game.resumed);
  }
  await expect(page.locator('#share')).toBeVisible();
  await page.locator('#home').click();
  await page.locator('#open-calendar').click();
  await page.locator('#earlier').click();
  await expect(day(31)).toHaveClass(/solved|master/);
  await expect(day(30)).toHaveClass('new');
  await page.keyboard.press('Escape');
  await expect(page.locator('#open-calendar')).toBeFocused();
});

test('goes on with a page that is not finished', async ({ page }) => {
  const [first, second] = solutionOf('de', 2) as [string, string];
  await page.goto('./');
  await expect(page.locator('#play b')).toHaveText(de.start.play);
  await page.locator('#sheets button').nth(2).click();
  await type(page, first);
  await page.keyboard.press('Enter');
  await type(page, second.charAt(0));
  await page.reload();

  await expect(page.locator('#play b')).toHaveText(de.start.resume);
  await expect(page.locator('#play small')).toHaveText(de.game.page(3));
  await expect(page.locator('#sheets .begun')).toHaveAttribute(
    'aria-label',
    de.start.page(3, 'begun'),
  );
  await expectToFit(page);
  await page.locator('#play').click();
  await expect(page.locator('#sheet')).toHaveText(de.game.page(3));
  await expect(message(page)).toHaveText(de.game.resumed);
  await expect(word(page, 0)).toHaveText(first);
  await expect(line(page, 0)).toContainText(de.game.isSet);
  await expect(word(page, 1)).toHaveText(second.charAt(0));
  await expect(line(page, 1)).toHaveAttribute('aria-current', 'true');
  await expectLinesAndCaseTogether(page);

  /* The other language has its own pages, and starting over forgets the lines. */
  await page.locator('#home').click();
  await page.locator('#language').selectOption('en');
  await expect(page.locator('#play b')).toHaveText(en.start.play);
  await page.locator('#language').selectOption('de');
  await page.locator('#play').click();
  await page.locator('#restart').click();
  await page.locator('#home').click();
  await expect(page.locator('#play b')).toHaveText(de.start.play);
});

test('goes on with a shuffled page, until another one is begun', async ({ page }) => {
  const resume = page.locator('#resume-shuffled');
  const names = () => page.locator('#lines small').allTextContents();
  const enabled = page.locator('#case button[aria-disabled="false"]').first();
  await page.goto('./');
  await expect(resume).toBeHidden();
  await page.locator('#shuffle').click();
  const topics = await names();
  await enabled.click();
  const letter = await word(page, 0).textContent();
  await page.reload();
  /* Only looking at a new one keeps the old one */
  await page.locator('#shuffle').click();
  await page.locator('#home').click();
  await resume.click();
  await expect(page.locator('#sheet')).toHaveText(de.game.shuffled);
  expect(await names()).toEqual(topics);
  await expect(word(page, 0)).toHaveText(letter!);
  await page.locator('#home').click();

  await page.evaluate((key) => localStorage.setItem(key, '[{"id":null},7]'), KEY + 'drafts.de');
  await page.reload();
  await expect(resume).toBeHidden();
  await expect(page.locator('#play b')).toHaveText(de.start.play);
});

for (const way of ['share', 'copy'] as const)
  test(`a missing word can be reported, ${way}`, async ({ page }) => {
    await page.addInitScript((shares) => {
      const keep = (text?: string) => {
        document.body.dataset.sent = text;
        return Promise.resolve();
      };
      const share = shares ? (data: ShareData) => keep(data.text) : undefined;
      Object.defineProperty(navigator, 'share', { value: share });
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: keep } });
    }, way === 'share');
    await page.goto('./');
    await page.locator('#play').click();
    const report = page.locator('#report');
    await expect(report).toBeHidden();
    /* Two letters that are no word */
    const text = PAGES.de[0]!.letters.slice(0, 2);
    await type(page, text);
    await page.keyboard.press('Enter');
    await expect(report).toBeVisible();
    await expectToFit(page);
    await expectLinesAndCaseTogether(page);
    await report.click();
    const topic = de.topics[PAGES.de[0]!.topics[0]!];
    await expect(page.locator('body')).toHaveAttribute(
      'data-sent',
      de.game.reportText(text, topic),
    );
    await expect(message(page)).toHaveText(
      way === 'share' ? de.game.unknown(text, topic) : de.game.reportCopied,
    );
    await page.keyboard.press('Backspace');
    await expect(report).toBeHidden();
  });

test('keeps what was saved under the old name of the game', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('last-line.language', '"en"'));
  await page.reload();
  await expect(page).toHaveTitle(en.title);
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY + 'language')).toBe('"en"');
  expect(await page.evaluate(() => localStorage.getItem('last-line.language'))).toBeNull();
});

test('starts in the language of the browser and remembers another one', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText(de.title);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('#language').selectOption('en');
  await expect(page.locator('h1')).toHaveText(en.title);
  await page.reload();
  await expect(page.locator('h1')).toHaveText(en.title);
  await expect(page).toHaveTitle(en.title);
  await page.locator('#play').click();
  await expect(page.locator('#case button')).toHaveCount(26);
  await expect(line(page, 0)).toContainText(en.topics[PAGES.en[0]!.topics[0]!]);
});

test('follows the device in light and dark until one is chosen', async ({ page }) => {
  const back = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const LIGHT = 'rgb(242, 181, 29)';
  const DARK = 'rgb(27, 23, 19)';
  const scheme = page.locator('#scheme');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  await expect(scheme).toHaveValue('auto');
  await expect.poll(back).toBe(DARK);
  await scheme.selectOption('light');
  await expect.poll(back).toBe(LIGHT);
  await expectToFit(page);
  await page.reload();
  await expect(scheme).toHaveValue('light');
  await expect.poll(back).toBe(LIGHT);
  await page.emulateMedia({ colorScheme: 'light' });
  await scheme.selectOption('dark');
  await expect.poll(back).toBe(DARK);
  await page.locator('#language').selectOption('en');
  await expect(scheme.locator('option:checked')).toHaveText(en.start.schemes.dark);
  await scheme.selectOption('auto');
  await expect.poll(back).toBe(LIGHT);
  await page.evaluate(() => localStorage.setItem('who-took-the-e.scheme', '{"broken":1}'));
  await page.reload();
  await expect(scheme).toHaveValue('auto');
  await expect.poll(back).toBe(LIGHT);
});

test.describe('without a translation', () => {
  test.use({ locale: 'fr-FR' });
  test('starts in English', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('h1')).toHaveText(en.title);
  });
});

/* Animations are off in all other tests. */
test.describe('with animations', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('letters fly into the line, and a set line is printed', async ({ page }) => {
    await page.goto('./');
    await page.locator('#play').click();
    const [first] = solutionOf('de', 0) as [string];
    await tap(page, first.charAt(0));
    await expectToFit(page);
    await type(page, first.slice(1));
    await page.keyboard.press('Enter');
    await expect(line(page, 0)).toHaveClass(/printed/);
    await expect(line(page, 0)).not.toHaveClass(/printed/);
    await expect(word(page, 0)).toHaveText(first);
  });

  test('the ink roller goes over a solved page', async ({ page }) => {
    const roller = page.locator('#roller');
    await page.goto('./');
    await page.locator('#play').click();
    await expect(roller).toBeHidden();
    await play(page, 'de', 0);
    await expect(roller).toBeVisible();
    await expectToFit(page);
    await expect(roller).toBeHidden();
    /* It does not hold up anybody who is faster. */
    await page.locator('#next').click();
    await play(page, 'de', 1);
    await expect(roller).toBeVisible();
    await page.locator('#next').click();
    await expect(roller).toBeHidden();
  });

  test('the thief flies away without making the page wider', async ({ page }) => {
    await page.goto('./');
    await page.locator('#magpie').click();
    await expect(page.locator('#magpie .flying')).toBeVisible();
    await expectToFit(page);
    await expect(page.locator('#magpie')).toBeHidden();
  });
});

test('the thief flies away when tapped, and is back on the next visit', async ({ page }) => {
  const magpie = page.getByRole('button', { name: de.start.magpie });
  await page.goto('./');
  await magpie.click();
  await expect(magpie).toBeHidden();
  await expect(page.locator('#play')).toBeFocused();
  await page.locator('#play').click();
  await page.locator('#home').click();
  await expect(magpie).toBeVisible();
});

test('a very long word stays on its line', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(
    ([key, draft]) => localStorage.setItem(key!, draft!),
    [
      KEY + 'drafts.de',
      JSON.stringify([
        {
          id: null,
          topics: ['tool', 'colour'],
          letters: 'DREHMOMENTSCHLÜSSELROT',
          lines: [
            { text: 'DREHMOMENTSCHLÜSSEL', set: false },
            { text: '', set: false },
          ],
          active: 0,
        },
      ]),
    ],
  );
  await page.reload();
  await page.locator('#play').click();
  for (const set of [false, true]) {
    if (set) await page.locator('#set').click();
    await expect(word(page, 0)).toHaveText('DREHMOMENTSCHLÜSSEL');
    const [content, room] = await word(page, 0).evaluate((e) => [e.scrollWidth, e.clientWidth]);
    expect(content).toBeLessThanOrEqual(room);
  }
});
