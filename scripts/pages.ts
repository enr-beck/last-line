/* Looks for fixed pages that get more difficult one by one: npm run pages, or npm run pages en, or npm run pages en 3.
   Always finds the same ones with the same words. What is worth taking goes into src/pages.ts. */
import { type LanguageId, LANGUAGES } from '../src/lang/index.ts';
import {
  BLANK,
  fits,
  ligatureOf,
  makePage,
  measure,
  type Page,
  type Rule,
  solve,
} from '../src/rules.ts';
import { type Topic, type Words, WORDS } from '../src/words/index.ts';
import { randomFrom } from './random.ts';

/* The ten pages of every chapter. solutions: how many there are. common: how many of them have only common words, so
   that nobody has to know rare ones. Both get fewer from page to page, without a jump. first: how many words there
   should be to try. */
interface Step {
  lines: number;
  spare: number;
  first: number;
  solutions: readonly [number, number];
  common: readonly [number, number];
}
const STEPS: readonly Step[] = [
  { lines: 3, spare: 5, first: 15, solutions: [88, 99], common: [40, 60] },
  { lines: 3, spare: 4, first: 15, solutions: [78, 87], common: [33, 39] },
  { lines: 4, spare: 5, first: 25, solutions: [69, 77], common: [28, 32] },
  { lines: 4, spare: 4, first: 25, solutions: [60, 68], common: [24, 27] },
  { lines: 4, spare: 4, first: 25, solutions: [51, 59], common: [20, 23] },
  { lines: 5, spare: 3, first: 35, solutions: [42, 50], common: [17, 19] },
  { lines: 5, spare: 2, first: 35, solutions: [34, 41], common: [14, 16] },
  { lines: 5, spare: 2, first: 35, solutions: [26, 33], common: [11, 13] },
  { lines: 6, spare: 2, first: 45, solutions: [18, 25], common: [8, 10] },
  { lines: 6, spare: 2, first: 45, solutions: [10, 17], common: [5, 7] },
];

/* With a ligature, few pages have that many solutions, because all of them have to use it. Here the ranges overlap,
   so whoever takes a page has to look at the ones beside it. */
const FEWER: readonly Pick<Step, 'solutions' | 'common'>[] = [
  { solutions: [48, 75], common: [22, 45] },
  { solutions: [44, 56], common: [20, 25] },
  { solutions: [38, 47], common: [16, 21] },
  { solutions: [34, 43], common: [14, 18] },
  { solutions: [28, 36], common: [12, 16] },
  { solutions: [24, 30], common: [11, 13] },
  { solutions: [21, 26], common: [9, 11] },
  { solutions: [17, 23], common: [7, 9] },
  { solutions: [12, 18], common: [5, 8] },
  { solutions: [9, 14], common: [4, 6] },
];

/* dead: the share of first words that lead to a dead end, on the first and on the last page. It rises evenly. */
const CHAPTERS: readonly { rule?: Rule; dead: readonly [number, number] }[] = [
  { dead: [0.2, 0.76] },
  /* With a blank, more words fit, but more of them lead to a dead end. */
  { rule: 'blank', dead: [0.5, 0.8] },
  /* The letter that is given leaves few words for its line, and all others have to leave it alone. */
  { rule: 'given', dead: [0.3, 0.78] },
  { rule: 'twice', dead: [0.35, 0.8] },
  { rule: 'ligature', dead: [0.3, 0.78] },
];

const WANTED = CHAPTERS.flatMap(({ rule, dead: [from, to] }) => {
  const rise = (to - from) / (STEPS.length - 1);
  /* So little that no page can be easier than the one before */
  return STEPS.map((step, i) => ({
    ...step,
    ...(rule === 'ligature' && FEWER[i]),
    rule,
    dead: from + i * rise,
    tolerance: rise * 0.45,
  }));
});
const PROPOSALS = 4;
/* Here players can hardly think of a right word that is missing in the list. */
const CLOSED = new Set<Topic>(
  'colour month weekday number planet country capital body instrument'.split(' ') as Topic[],
);

/* Otherwise, nobody would notice the rule of the chapter. */
function matters(words: Words, page: Page, rule: Rule) {
  const { topics, stock, given } = page;
  if (rule === 'blank') return !solve(words, { topics, stock: { ...stock, [BLANK]: 0 } }, 1).length;
  const ligature = ligatureOf(stock);
  if (ligature) {
    const without = { ...stock, [ligature]: 0 };
    if (solve(words, { topics, stock: without }, 1).length) return false;
    /* More than one word has to come into question for it. */
    const having = solve(words.common, page, 100).flatMap((solution) =>
      solution.filter((word) => word.includes(ligature)),
    );
    if (new Set(having).size < 2) return false;
    /* As two letters, it would have to be of more use. */
    const apart = { ...without };
    for (const letter of ligature) apart[letter] = (apart[letter] ?? 0) + 1;
    const wanted = solve(words, page, 100).length;
    return solve(words, { topics, stock: apart }, 101).length > wanted;
  }
  const twice = topics.find((topic, i) => topics.indexOf(topic) < i);
  const topic = given ? topics[given.line] : twice;
  if (!topic) return false;
  const fitting = words.common.topics[topic].filter((word) => fits(word, stock));
  if (!given) return fitting.length >= 5;
  /* Some choice is left, but at least half of the words are out. */
  const right = fitting.filter((word) => word.charAt(given.at) === given.letter).length;
  if (right < 2 || right * 2 > fitting.length) return false;
  /* The words that are out must have been of use. */
  const wanted = solve(words, page, 100).length;
  return solve(words, { topics, stock }, 101).length > wanted;
}

const [chosen, number] = process.argv.slice(2);
for (const language of Object.keys(LANGUAGES) as LanguageId[]) {
  if (chosen && chosen !== language) continue;
  const words = WORDS[language];
  for (const [i, wanted] of WANTED.entries()) {
    const { lines, spare, dead, tolerance, first, solutions, common, rule } = wanted;
    if (number && Number(number) !== i + 1) continue;
    console.log(`\n${language}, page ${i + 1}`);
    for (let seed = i * 1e6, found = 0; found < PROPOSALS; seed++) {
      const page = makePage(words, lines, spare, randomFrom(seed), rule);
      if (page.topics.filter((topic) => CLOSED.has(topic)).length * 2 < lines) continue;
      /* First, because it is the quickest */
      if (rule && !matters(words, page, rule)) continue;
      const easy = solve(words.common, page, common[1] + 1);
      if (easy.length < common[0] || easy.length > common[1]) continue;
      const result = measure(words, page);
      if (result.first < first) continue;
      if (Math.abs(result.dead / result.first - dead) > tolerance) continue;
      if (result.solutions < solutions[0] || result.solutions > solutions[1]) continue;
      found++;
      const letters = Array.from(words.letters + BLANK, (x) => x.repeat(page.stock[x] ?? 0)).join(
        '',
      );
      const ligature = ligatureOf(page.stock);
      console.log(
        `  topics: ${JSON.stringify(page.topics)}, letters: '${letters}'` +
          (page.given ? `, given: ${JSON.stringify(page.given)}` : '') +
          `${ligature ? `, ligature: '${ligature}'` : ''}\n` +
          `    ${result.dead} of ${result.first} dead, ${result.solutions} solutions, ${easy.length} with common words, e.g. ` +
          [easy[0], easy.at(-1)].map((s) => s!.join(' ')).join(' / '),
      );
    }
  }
}
