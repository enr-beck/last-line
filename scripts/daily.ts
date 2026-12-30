/* Makes the daily pages for a whole year: npm run daily. They are written down and not made from the date, because
   otherwise every new word would change them, and players with different versions would get different pages.
   Running it again replaces all of them, also the one of today. */
import { writeFileSync } from 'node:fs';
import { type LanguageId, LANGUAGES } from '../src/lang/index.ts';
import { makePage, measure, solve } from '../src/rules.ts';
import { type Topic, WORDS } from '../src/words/index.ts';
import { randomFrom } from './random.ts';

const DAYS = 366;
const LINES = 5;
const SPARE = 2;
/* About as difficult as the fixed pages 3 to 5 */
const SOLUTIONS = [15, 60] as const;
const COMMON = [8, 30] as const;
const DEAD = [0.45, 0.72] as const;
/* Topics that a page may share with the day before */
const SAME = 2;

const between = (n: number, [from, to]: readonly [number, number]) => n >= from && n <= to;

function* pagesFor(language: LanguageId) {
  const words = WORDS[language];
  const random = randomFrom(2027);
  let before: readonly Topic[] = [];
  for (let found = 0; found < DAYS;) {
    const page = makePage(words, LINES, SPARE, random);
    const { topics, stock } = page;
    if (topics.filter((topic) => before.includes(topic)).length > SAME) continue;
    /* First, because it is the quickest */
    if (!between(solve(words.common, topics, stock, COMMON[1] + 1).length, COMMON)) continue;
    if (!between(solve(words, topics, stock, SOLUTIONS[1] + 1).length, SOLUTIONS)) continue;
    const { dead, first } = measure(words, page);
    if (!between(dead / first, DEAD)) continue;
    found++;
    before = topics;
    const letters = Array.from(words.letters, (x) => x.repeat(stock[x] ?? 0)).join('');
    yield `${topics.join(' ')} ${letters}`;
  }
}

const lists = (Object.keys(LANGUAGES) as LanguageId[]).map(
  (language) => `  ${language}: \`\n${[...pagesFor(language)].join('\n')}\`,\n`,
);
writeFileSync(
  new URL('../src/daily-pages.ts', import.meta.url),
  '/* Made by npm run daily. One page per line: its topics, then what is in the type case. */\n' +
    "import type { LanguageId } from './lang/index.ts';\n\n" +
    `export const DAILY: Readonly<Record<LanguageId, string>> = {\n${lists.join('')}};\n`,
);
