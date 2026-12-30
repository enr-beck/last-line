/* Looks for fixed pages that get more difficult one by one: npm run pages, or npm run pages en, or npm run pages en 3.
   Always finds the same ones with the same words. What is worth taking goes into src/pages.ts. */
import { type LanguageId, LANGUAGES } from '../src/lang/index.ts';
import { BLANK, makePage, measure, solve } from '../src/rules.ts';
import { type Topic, WORDS } from '../src/words/index.ts';
import { randomFrom } from './random.ts';

/* dead: share of first words that lead to a dead end. first: how many words there should be to try.
   solutions: how many there are. common: how many of them have only common words, so that nobody has to know
   rare ones. Both get fewer from page to page, without a jump. */
const WANTED = [
  { lines: 3, spare: 5, dead: 0.2, first: 15, solutions: [81, 99], common: [41, 60], blank: false },
  {
    lines: 4,
    spare: 5,
    dead: 0.32,
    first: 25,
    solutions: [66, 80],
    common: [32, 40],
    blank: false,
  },
  {
    lines: 4,
    spare: 4,
    dead: 0.45,
    first: 25,
    solutions: [51, 65],
    common: [25, 31],
    blank: false,
  },
  { lines: 5, spare: 2, dead: 0.6, first: 35, solutions: [36, 50], common: [18, 24], blank: false },
  { lines: 5, spare: 2, dead: 0.7, first: 35, solutions: [25, 35], common: [13, 17], blank: false },
  { lines: 6, spare: 2, dead: 0.76, first: 45, solutions: [10, 24], common: [6, 12], blank: false },
  /* Chapter 2: with a blank, more words fit, but more of them lead to a dead end. */
  { lines: 3, spare: 5, dead: 0.5, first: 25, solutions: [81, 99], common: [32, 60], blank: true },
  { lines: 4, spare: 4, dead: 0.56, first: 35, solutions: [66, 80], common: [24, 31], blank: true },
  { lines: 4, spare: 3, dead: 0.62, first: 35, solutions: [51, 65], common: [18, 23], blank: true },
  { lines: 5, spare: 2, dead: 0.68, first: 50, solutions: [36, 50], common: [13, 17], blank: true },
  { lines: 5, spare: 1, dead: 0.74, first: 50, solutions: [25, 35], common: [9, 12], blank: true },
  { lines: 6, spare: 1, dead: 0.8, first: 60, solutions: [10, 24], common: [5, 8], blank: true },
] as const;
const TOLERANCE = 0.03;
const PROPOSALS = 4;
/* Here players can hardly think of a right word that is missing in the list. */
const CLOSED = new Set<Topic>(
  'colour month weekday number planet country capital body instrument'.split(' ') as Topic[],
);

const [chosen, number] = process.argv.slice(2);
for (const language of Object.keys(LANGUAGES) as LanguageId[]) {
  if (chosen && chosen !== language) continue;
  const words = WORDS[language];
  for (const [i, { lines, spare, dead, first, solutions, common, blank }] of WANTED.entries()) {
    if (number && Number(number) !== i + 1) continue;
    console.log(`\n${language}, page ${i + 1}`);
    for (let seed = i * 1e6, found = 0; found < PROPOSALS; seed++) {
      const page = makePage(words, lines, spare, randomFrom(seed), blank);
      if (page.topics.filter((topic) => CLOSED.has(topic)).length * 2 < lines) continue;
      /* First, because it is the quickest */
      const easy = solve(words.common, page.topics, page.stock, common[1] + 1);
      if (easy.length < common[0] || easy.length > common[1]) continue;
      /* Otherwise, nobody would notice the blank. */
      const without = { ...page.stock, [BLANK]: 0 };
      if (blank && solve(words, page.topics, without, 1).length) continue;
      const result = measure(words, page);
      if (result.first < first) continue;
      if (Math.abs(result.dead / result.first - dead) > TOLERANCE) continue;
      if (result.solutions < solutions[0] || result.solutions > solutions[1]) continue;
      found++;
      const letters = Array.from(words.letters + BLANK, (x) => x.repeat(page.stock[x] ?? 0)).join(
        '',
      );
      console.log(
        `  topics: ${JSON.stringify(page.topics)}, letters: '${letters}'\n` +
          `    ${result.dead} of ${result.first} dead, ${result.solutions} solutions, ${easy.length} with common words, e.g. ` +
          [easy[0], easy.at(-1)].map((s) => Object.values(s!).join(' ')).join(' / '),
      );
    }
  }
}
