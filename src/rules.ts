/* The rules of the game, the solver and the generator for new pages, without any text and without the page,
   so that tests/check.ts can try them. */
import type { Topic, Words } from './words/index.ts';

/* The blank: a letter without a picture that stands for any other one. In a stock, it counts like a letter. */
export const BLANK = '*';

/* How often each letter is there */
export type Stock = Readonly<Record<string, number>>;
/* A letter that the word in one line must have at one place, both counted from 0 */
export interface Given {
  line: number;
  at: number;
  letter: string;
}
export interface Page {
  /* A topic that is there twice needs two different words. */
  topics: readonly Topic[];
  stock: Stock;
  given?: Given;
}
/* The words of a page, from the first to the last line */
export type Solution = readonly string[];

export interface Line {
  topic: Topic;
  text: string;
  /* Set lines are right and do not change until they are opened again */
  set: boolean;
}
export interface Round {
  page: Page;
  lines: readonly Line[];
  active: number;
}

/* ---------- Letters ---------- */

const lettersOf = new Map<string, readonly (readonly [string, number])[]>();
/* The solver asks for the same words again and again */
function letters(word: string) {
  let found = lettersOf.get(word);
  if (!found) lettersOf.set(word, (found = Object.entries(count([word]))));
  return found;
}

export function count(texts: readonly string[]): Stock {
  const stock: Record<string, number> = {};
  for (const letter of texts.join('')) stock[letter] = (stock[letter] ?? 0) + 1;
  return stock;
}

/* Blanks stand in for letters that are missing. */
export function fits(word: string, stock: Stock) {
  let blanks = stock[BLANK] ?? 0;
  return letters(word).every(([letter, n]) => {
    const missing = n - (stock[letter] ?? 0);
    if (missing > 0) blanks -= missing;
    return blanks >= 0;
  });
}

function without(stock: Stock, text: string): Stock {
  const rest = { ...stock };
  for (const letter of text) {
    /* A blank is only taken if there is no other way, and is free again as soon as it is not needed. */
    const from = rest[letter] ? letter : BLANK;
    rest[from] = (rest[from] ?? 0) - 1;
  }
  return rest;
}

/* ---------- Solver ---------- */

const hasGiven = ({ given }: Page, line: number, word: string) =>
  given?.line !== line || word.charAt(given.at) === given.letter;

/* Whether another line with the same topic already has this word */
const isTaken = (
  { topics }: Page,
  chosen: readonly (string | null)[],
  line: number,
  word: string,
) => chosen.some((other, i) => i !== line && topics[i] === topics[line] && other === word);

interface OpenLine {
  line: number;
  topic: Topic;
  fitting: readonly string[];
}

/* Finds up to `limit` ways to fill the lines that are null. The others keep their words. */
function complete(
  words: Pick<Words, 'topics'>,
  page: Page,
  chosen: readonly (string | null)[],
  limit: number,
): Solution[] {
  const found: Solution[] = [];
  const search = (open: readonly OpenLine[], left: Stock, done: Solution) => {
    if (!open.length) {
      found.push(done);
      return;
    }
    /* The line with the fewest words that still fit goes first, that ends dead ends early. */
    let next: OpenLine | null = null;
    const narrowed: OpenLine[] = [];
    for (const { line, topic, fitting: before } of open) {
      const fitting = before.filter((word) => fits(word, left));
      if (!fitting.length) return;
      const now = { line, topic, fitting };
      narrowed.push(now);
      if (!next || fitting.length < next.fitting.length) next = now;
    }
    if (!next) return;
    const { line, topic, fitting } = next;
    const others = narrowed.filter((other) => other.line !== line);
    for (const word of fitting) {
      if (found.length >= limit) return;
      search(
        /* The same two words the other way round are no new solution, so they only count in alphabetical order. */
        others.map((other) =>
          other.topic === topic
            ? {
                ...other,
                fitting: other.fitting.filter((w) => (other.line > line ? w > word : w < word)),
              }
            : other,
        ),
        without(left, word),
        done.with(line, word),
      );
    }
  };
  const open = page.topics.flatMap((topic, line) =>
    typeof chosen[line] === 'string'
      ? []
      : {
          line,
          topic,
          fitting: words.topics[topic].filter(
            (word) => hasGiven(page, line, word) && !isTaken(page, chosen, line, word),
          ),
        },
  );
  const done = chosen.map((word) => word ?? '');
  search(open, without(page.stock, done.join('')), done);
  return found;
}

/* Finds up to `limit` solutions. None at all means that it cannot work out. */
export const solve = (words: Pick<Words, 'topics'>, page: Page, limit: number): Solution[] =>
  complete(
    words,
    page,
    page.topics.map(() => null),
    limit,
  );

export interface Difficulty {
  /* Words that fit as the first one, and how many of them lead to a dead end */
  first: number;
  dead: number;
  /* Solutions, counted up to 200 */
  solutions: number;
}

export function measure(words: Words, page: Page): Difficulty {
  const { topics, stock } = page;
  let first = 0;
  let dead = 0;
  for (const [line, topic] of topics.entries()) {
    /* The second line of a topic that is there twice has the same words. */
    if (topics.indexOf(topic) < line) continue;
    for (const word of words.topics[topic]) {
      if (!hasGiven(page, line, word) || !fits(word, stock)) continue;
      first++;
      const chosen = topics.map((_, i) => (i === line ? word : null));
      if (!complete(words, page, chosen, 1).length) dead++;
    }
  }
  return { first, dead, solutions: solve(words, page, 200).length };
}

/* ---------- Generator ---------- */

/* Longer words would leave no choice */
const LONGEST = 9;

function pick<T>(list: readonly T[], random: () => number): T {
  const item = list[Math.floor(random() * list.length)];
  if (item === undefined) throw new Error('Nothing to pick from');
  return item;
}

/* What makes the pages of a chapter special: a blank, a letter that is given, or a topic that is there twice */
export type Rule = 'blank' | 'given' | 'twice';

/* The letters of a hidden solution plus a few spare ones, so there is always a solution, and one with
   common words. On a page with a blank, it takes the place of one of these letters. */
export function makePage(
  words: Words,
  lines: number,
  spare: number,
  random: () => number,
  rule?: Rule,
): Page {
  const all = Object.keys(words.topics) as Topic[];
  const different = new Set<Topic>();
  while (different.size < (rule === 'twice' ? lines - 1 : lines)) different.add(pick(all, random));
  const topics = [...different];
  if (rule === 'twice') {
    const line = Math.floor(random() * topics.length);
    topics.splice(line, 0, ...topics.slice(line, line + 1));
  }
  const isRare = (word: string) => Array.from(word).some((letter) => words.rare.includes(letter));
  const hidden: string[] = [];
  for (const [line, topic] of topics.entries())
    hidden.push(
      pick(
        words.common.topics[topic].filter(
          (word) =>
            word.length <= LONGEST &&
            !isRare(word) &&
            !isTaken({ topics, stock: {} }, hidden, line, word),
        ),
        random,
      ),
    );
  const extra = Array.from({ length: spare }, () => pick(Array.from(words.spare), random));
  const text = hidden.join('');
  const gone = rule === 'blank' ? Math.floor(random() * text.length) : -1;
  const letters = rule === 'blank' ? text.slice(0, gone) + BLANK + text.slice(gone + 1) : text;
  const page: Page = { topics, stock: count([letters, ...extra]) };
  if (rule !== 'given') return page;
  const line = Math.floor(random() * lines);
  const word = hidden[line] ?? '';
  /* Never the first letter: that one is for the hint. */
  const at = 1 + Math.floor(random() * (word.length - 1));
  return { ...page, given: { line, at, letter: word.charAt(at) } };
}

/* A new page with a few dead ends, and with neither just one solution nor very many */
export function shuffledPage(words: Words, random: () => number): Page {
  for (;;) {
    const page = makePage(words, 5, 2, random);
    const { dead, solutions } = measure(words, page);
    if (solutions > 1 && solutions < 60 && dead > 4) return page;
  }
}

/* ---------- Playing a page ---------- */

export const begin = (page: Page): Round => ({
  page,
  lines: page.topics.map((topic) => ({ topic, text: '', set: false })),
  active: 0,
});

export const isSolved = ({ lines }: Round) => lines.every((line) => line.set);
const activeLine = ({ lines, active }: Round) => lines[active];

/* What is left in the type case */
export const left = ({ page, lines }: Round): Stock =>
  without(page.stock, lines.map((line) => line.text).join(''));

const change = (round: Round, line: Partial<Line>): Round => ({
  ...round,
  lines: round.lines.map((old, i) => (i === round.active ? { ...old, ...line } : old)),
});

export const select = (round: Round, active: number): Round =>
  isSolved(round) || !round.lines[active] ? round : { ...round, active };

/* Why a letter cannot be added: the line is set, another letter is given here, all of this letter are used,
   or the page has none */
export function refusal(round: Round, letter: string): 'set' | 'given' | 'used' | 'missing' | null {
  const line = activeLine(round);
  if (line?.set) return 'set';
  const { given } = round.page;
  if (given?.line === round.active && line?.text.length === given.at && letter !== given.letter)
    return 'given';
  const free = left(round);
  if (free[letter] || free[BLANK]) return null;
  return round.page.stock[letter] ? 'used' : 'missing';
}

export interface Place {
  line: number;
  at: number;
  letter: string;
}
/* The letters that blanks stand for at the moment. The letter that was typed last counts as the missing one. */
export function blanks(round: Round): Place[] {
  const rest: Record<string, number> = { ...round.page.stock };
  const order = round.lines.map((_, i) => i);
  const rank = (i: number) => (i === round.active ? 2 : round.lines[i]?.set ? 0 : 1);
  order.sort((a, b) => rank(a) - rank(b) || a - b);
  const found: Place[] = [];
  for (const line of order)
    Array.from(round.lines[line]?.text ?? '').forEach((letter, at) => {
      if (rest[letter]) rest[letter]--;
      else found.push({ line, at, letter });
    });
  return found;
}

export const add = (round: Round, letter: string): Round =>
  refusal(round, letter)
    ? round
    : change(round, { text: (activeLine(round)?.text ?? '') + letter });

/* Also opens a line that is set */
export const takeBack = (round: Round): Round =>
  isSolved(round)
    ? round
    : change(round, { text: activeLine(round)?.text.slice(0, -1) ?? '', set: false });

export const clearLine = (round: Round): Round =>
  isSolved(round) ? round : change(round, { text: '', set: false });

/* Why the active line cannot be set: the word is not in the list, does not have the letter that is given,
   or is already in the other line with this topic */
export function rejection(words: Words, round: Round): 'unknown' | 'given' | 'twice' | null {
  const { page, lines, active } = round;
  const line = activeLine(round);
  if (!line || !words.topics[line.topic].includes(line.text)) return 'unknown';
  if (!hasGiven(page, active, line.text)) return 'given';
  const chosen = lines.map(({ text, set }) => (set ? text : null));
  return isTaken(page, chosen, active, line.text) ? 'twice' : null;
}

/* Sets the active line and goes on to the next open one. Null if there is a reason against it. */
export function setLine(words: Words, round: Round): Round | null {
  if (rejection(words, round)) return null;
  const after = change(round, { set: true });
  const open = after.lines.findIndex((l) => !l.set);
  return { ...after, active: open < 0 ? round.active : open };
}

/* ---------- Masterpiece ---------- */

/* How many letters are left over */
export const leftover = (round: Round) => Object.values(left(round)).reduce((sum, n) => sum + n, 0);

const fewestLeft = (found: readonly Solution[], stock: Stock) => {
  const all = Object.values(stock).reduce((sum, n) => sum + n, 0);
  return Math.min(...found.map((solution) => all - solution.join('').length));
};
/* Enough for all fixed and shuffled pages */
const MANY = 1000;

/* A page is a masterpiece with at most this many letters left over: the best that common words allow.
   Null if they do not solve the page, which only happens with old drafts. */
export function goal(words: Words, page: Page): number | null {
  const found = solve(words.common, page, MANY);
  return found.length ? fewestLeft(found, page.stock) : null;
}

/* Whether the lines that are set still allow a masterpiece */
export function masterpieceLeft(words: Words, round: Round): boolean {
  const wanted = goal(words, round.page);
  if (wanted === null) return false;
  return fewestLeft(solutions(words, round, MANY), round.page.stock) <= wanted;
}

/* The best result on a solved page. master stays true, even if new words later make the goal harder. */
export interface Best {
  left: number;
  master: boolean;
}

/* Null if the saved data is broken */
export function readBest(saved: unknown): Best | null {
  if (!isObject(saved)) return null;
  const { left: n, master } = saved;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0
    ? { left: n, master: master === true }
    : null;
}

export const better = (old: Best | null | undefined, now: Best): Best => ({
  left: Math.min(old?.left ?? now.left, now.left),
  master: now.master || !!old?.master,
});

/* ---------- Keeping a page that is not finished ---------- */

/* id is the fixed page, or null on a shuffled one, which needs its topics and letters to come back. */
export interface Draft {
  id: string | null;
  topics: readonly Topic[];
  letters: string;
  lines: readonly { text: string; set: boolean }[];
  active: number;
}

export const toDraft = (id: string | null, { page, lines, active }: Round): Draft => ({
  id,
  topics: page.topics,
  letters: Object.entries(page.stock)
    .map(([letter, n]) => letter.repeat(n))
    .join(''),
  lines: lines.map(({ text, set }) => ({ text, set })),
  active,
});

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/* The page of a shuffled draft, or null if the saved data is broken */
export function draftPage(words: Words, saved: unknown): Page | null {
  if (!isObject(saved) || !Array.isArray(saved.topics) || typeof saved.letters !== 'string')
    return null;
  const isTopic = (x: unknown): x is Topic =>
    typeof x === 'string' && Object.hasOwn(words.topics, x);
  const topics = (saved.topics as unknown[]).filter(isTopic);
  if (!topics.length || new Set(topics).size !== saved.topics.length) return null;
  if (!Array.from(saved.letters).every((letter) => words.letters.includes(letter))) return null;
  return { topics, stock: count([saved.letters]) };
}

/* The page as it was left, or null if the saved data is broken or does not belong to it. A word that is no
   longer in the list stays, but its line is open again. */
export function resume(words: Words, page: Page, saved: unknown): Round | null {
  if (!isObject(saved) || !Array.isArray(saved.lines)) return null;
  const old = saved.lines as unknown[];
  if (old.length !== page.topics.length) return null;
  const lines: Line[] = [];
  const chosen: string[] = [];
  for (const [i, topic] of page.topics.entries()) {
    const line = old[i];
    if (!isObject(line) || typeof line.text !== 'string') return null;
    const { text } = line;
    const set =
      line.set === true &&
      words.topics[topic].includes(text) &&
      hasGiven(page, i, text) &&
      !isTaken(page, chosen, i, text);
    chosen.push(set ? text : '');
    lines.push({ topic, text, set });
  }
  if (!fits(lines.map((line) => line.text).join(''), page.stock)) return null;
  const round = select({ page, lines, active: 0 }, Number(saved.active));
  return isSolved(round) ? null : round;
}

/* Solutions with the lines that are set. Letters in open lines count as free. */
export const solutions = (
  words: Pick<Words, 'topics'>,
  { page, lines }: Round,
  limit: number,
): Solution[] =>
  complete(
    words,
    page,
    lines.map((line) => (line.set ? line.text : null)),
    limit,
  );

/* One solution for a hint, with common words if the set lines still allow it */
export const easiest = (words: Words, round: Round): Solution | undefined =>
  solutions(words.common, round, 1)[0] ?? solutions(words, round, 1)[0];
