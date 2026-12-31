/* Checks rules and texts without a browser: npm test. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ADDRESS } from '../src/address.ts';
import {
  entryHtml,
  HEADING,
  HIGHLIGHT,
  highlights,
  KINDS,
  newer,
  parseChangelog,
} from '../src/changelog.ts';
import { dailyLines, dailyPage, dayId, dayOf, isPast } from '../src/daily.ts';
import { preferredLanguage } from '../src/i18n.ts';
import { type LanguageId, LANGUAGES } from '../src/lang/index.ts';
import { allPages, chapters, toPage } from '../src/pages.ts';
import { hasNote, newFeatures } from '../scripts/website-reminder.ts';
import * as rules from '../src/rules.ts';
import de from '../src/words/de.ts';
import en from '../src/words/en.ts';
import { type Topic, WORDS } from '../src/words/index.ts';

const root = new URL('../', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, root), 'utf8');

/* ---------- Words ---------- */
for (const [k, { uncommon }] of Object.entries({ de, en }))
  for (const [topic, list] of Object.entries(uncommon) as [Topic, string][]) {
    const words = list.trim().split(/\s+/);
    assert.equal(new Set(words).size, words.length, `${k}, ${topic}: twice under uncommon`);
    const all = WORDS[k as LanguageId].topics[topic];
    const unknown = words.filter((word) => !all.includes(word));
    assert.deepEqual(unknown, [], `${k}, ${topic}: only under uncommon, but not under topics`);
  }
for (const [k, { letters, spare, rare, topics }] of Object.entries(WORDS)) {
  const known = new Set(letters);
  assert.equal(known.size, letters.length, `${k}: a letter is twice in the type case`);
  for (const letter of spare + rare) assert.ok(known.has(letter), `${k}: ${letter} is unknown`);
  for (const [topic, words] of Object.entries(topics)) {
    const twice = words.filter((word, i) => words.indexOf(word) !== i);
    assert.deepEqual(twice, [], `${k}, ${topic}: words that are there twice`);
    for (const word of words)
      assert.ok(
        word && Array.from(word).every((letter) => known.has(letter)),
        `${k}, ${topic}: "${word}" has other letters than the type case`,
      );
  }
}
for (const [topic, ...spellings] of [
  ['colour', 'GREY', 'GRAY'],
  ['clothes', 'PYJAMAS', 'PAJAMAS'],
  ['job', 'JEWELLER', 'JEWELER'],
] as [Topic, ...string[]][])
  for (const word of spellings) assert.ok(WORDS.en.topics[topic].includes(word), word);

/* ---------- Fixed pages ---------- */
{
  const languages = Object.keys(LANGUAGES) as LanguageId[];
  const ids = languages.flatMap(allPages).map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length, 'solved pages are saved under their id');
  for (const k of languages)
    assert.equal(
      LANGUAGES[k].start.chapters.length,
      chapters(k).length,
      `${k}: a name per chapter`,
    );
  const all = languages.flatMap((k) =>
    chapters(k).map((pages, chapter) => ({ k, pages, chapter: chapter + 1 })),
  );
  for (const { k, pages, chapter } of all) {
    assert.equal(pages.length, 10);
    let before = 0;
    let fewer = { all: 100, easy: 100 };
    for (const fixed of pages) {
      const { id, topics, given, ligature } = fixed;
      const page = toPage(fixed);
      const different = topics.length - (chapter === 4 ? 1 : 0);
      assert.equal(new Set(topics).size, different, `${id}: how many different topics`);
      const [used] = rules.solve(WORDS[k], page, 1);
      assert.ok(used, `${id} has no solution`);
      /* Do not just believe the solver */
      assert.equal(new Set(used).size, used.length, `${id}: a word is there twice`);
      topics.forEach((topic, i) => assert.ok(WORDS[k].topics[topic].includes(used[i]!), id));
      assert.ok(
        rules.fits(used.join(''), page.stock),
        `${id}: the solution takes too many letters`,
      );
      /* The game does not count further than 99. */
      const all = rules.solve(WORDS[k], page, 100).length;
      const easy = rules.solve(WORDS[k].common, page, 100).length;
      assert.ok(easy >= 4, `${id} has only ${easy} solutions with common words`);
      assert.ok(
        all < fewer.all && easy < fewer.easy,
        `${id} needs fewer solutions than the page before: ${all}, with common words ${easy}`,
      );
      fewer = { all, easy };
      assert.equal(page.stock[rules.BLANK] ?? 0, chapter === 2 ? 1 : 0, id);
      assert.equal(!!given, chapter === 3, id);
      if (given) {
        assert.equal(used[given.line]!.charAt(given.at), given.letter, id);
        const { topics, stock } = page;
        const free = rules.solve(WORDS[k], { topics, stock }, 100).length;
        assert.ok(free > all, `${id}: the letter that is given makes no difference`);
      }
      assert.equal(!!ligature, chapter === 5, id);
      if (ligature) {
        assert.ok(WORDS[k].ligatures.split(' ').includes(ligature), `${id}: ${ligature}`);
        const without = { ...page.stock, [ligature]: 0 };
        assert.ok(
          !rules.solve(WORDS[k], { topics, stock: without }, 1).length,
          `${id} works out without the ligature`,
        );
        const stock = rules.count([fixed.letters, ligature]);
        const free = rules.solve(WORDS[k], { topics, stock }, 101).length;
        assert.ok(free > all, `${id}: two single letters would be of no more use`);
      }
      if (chapter === 2) {
        const without = { ...page.stock, [rules.BLANK]: 0 };
        assert.ok(
          !rules.solve(WORDS[k], { topics, stock: without }, 1).length,
          `${id} works out without the blank`,
        );
      }
      const { dead, first } = rules.measure(WORDS[k], page);
      assert.ok(
        dead / first > before,
        `${id} is not more difficult than the page before: ${dead} of ${first} first words are dead ends. ` +
          'Were there new words? "npm run pages" finds other pages.',
      );
      before = dead / first;
    }
  }
}

/* ---------- Daily pages ---------- */
for (const k of Object.keys(LANGUAGES) as LanguageId[]) {
  const lines = dailyLines(k);
  assert.equal(new Set(lines).size, 366, `${k}: enough different pages for a year`);
  lines.forEach((_, i) => {
    const id = dayId(new Date(2026, 11, 1 + i));
    const { topics, letters } = dailyPage(k, id)!;
    assert.equal(new Set(topics).size, 5, `${k}, ${id}`);
    for (const topic of topics) assert.ok(Object.hasOwn(WORDS[k].topics, topic), topic);
    const stock = rules.count([letters]);
    assert.ok(
      rules.solve(WORDS[k].common, { topics, stock }, 1).length,
      `${k}, ${id} has no solution with common words. Were there words removed?`,
    );
  });
  const page = (year: number, month: number, day: number) =>
    dailyPage(k, dayId(new Date(year, month - 1, day)))!.letters;
  assert.equal(page(2026, 12, 1), lines[0]!.split(' ').at(-1), 'the first day');
  assert.equal(page(2026, 12, 2), lines[1]!.split(' ').at(-1));
  assert.equal(page(2027, 12, 2), page(2026, 12, 1), 'starts again');
  assert.equal(page(2026, 11, 30), lines.at(-1)!.split(' ').at(-1), 'a clock that is behind');
}
assert.equal(dayId(new Date(2027, 2, 5, 23, 59)), 'day-2027-03-05');
assert.equal(dayId(dayOf('day-2027-03-05')!), 'day-2027-03-05');
for (const id of ['de-12', 'day-2027-02-30', 'day-2027-3-5']) assert.equal(dayOf(id), null);
{
  const now = new Date(2027, 2, 5, 0, 5);
  for (const id of ['day-2026-12-01', 'day-2027-01-01', 'day-2027-03-05'])
    assert.ok(isPast(id, now), id);
  for (const id of ['day-2026-11-30', 'day-2027-03-06', 'day-2028-01-01'])
    assert.ok(!isPast(id, now), id);
}

/* ---------- Generator ---------- */
for (const words of Object.values(WORDS))
  for (let i = 0; i < 20; i++) {
    const page = rules.shuffledPage(words, Math.random);
    assert.equal(new Set(page.topics).size, 5);
    const { dead, solutions } = rules.measure(words, page);
    assert.ok(solutions > 1 && solutions < 60 && dead > 4);
    assert.ok(rules.solve(words.common, page, 1).length);
  }

/* ---------- Playing a page ---------- */
{
  const words = WORDS.de;
  const type = (round: rules.Round, text: string) => Array.from(text).reduce(rules.add, round);
  const set = (round: rules.Round, text: string) => rules.setLine(words, type(round, text));
  const topics: Topic[] = ['planet', 'number'];
  const start = rules.begin({ topics, stock: rules.count(['ERDE', 'ELF', 'S']) });
  assert.equal(rules.solutions(words, start, 99).length, 1);

  let round = type(start, 'EEE');
  assert.equal(rules.refusal(round, 'E'), 'used');
  assert.equal(rules.refusal(round, 'X'), 'missing');
  assert.equal(type(round, 'EX'), round, 'a refused letter changes nothing');
  assert.equal(rules.setLine(words, round), null, 'EEE is no planet');
  assert.equal(rules.solutions(words, round, 99).length, 1, 'letters in open lines count as free');
  round = rules.takeBack(round);
  assert.equal(round.lines[0]!.text, 'EE');
  assert.equal(rules.left(round).E, 1);
  round = rules.clearLine(round);
  assert.deepEqual(round, start);

  round = set(start, 'ERDE')!;
  assert.equal(round.active, 1, 'goes on with the next open line');
  assert.equal(rules.refusal(rules.select(round, 0), 'S'), 'set');
  const opened = rules.takeBack(rules.select(round, 0));
  assert.deepEqual(opened.lines[0], { topic: 'planet', text: 'ERD', set: false });
  assert.ok(!rules.isSolved(round));
  round = set(round, 'ELF')!;
  assert.ok(rules.isSolved(round));
  assert.equal(rules.left(round).S, 1);
  assert.equal(rules.takeBack(round), round, 'a finished page stays finished');

  const trap = rules.begin({ topics, stock: rules.count(['MARS', 'EINS']) });
  assert.equal(rules.solutions(words, trap, 99).length, 1);
  assert.deepEqual(rules.measure(words, trap.page), { first: 2, dead: 0, solutions: 1 });
  /* EINS uses up the E and the S of the planet. */
  const dead = rules.begin({ topics, stock: rules.count(['VENUS', 'EI']) });
  assert.equal(rules.solutions(words, set(rules.select(dead, 1), 'EINS')!, 99).length, 0);
}

/* ---------- Keeping a page that is not finished ---------- */
{
  const words = WORDS.de;
  const topics: Topic[] = ['planet', 'number'];
  const page = { topics, stock: rules.count(['ERDE', 'ELF', 'S']) };
  const type = (round: rules.Round, text: string) => Array.from(text).reduce(rules.add, round);
  const round = type(rules.setLine(words, type(rules.begin(page), 'ERDE'))!, 'EL');
  const saved = JSON.parse(JSON.stringify(rules.toDraft(null, round))) as rules.Draft;
  assert.deepEqual(rules.draftPage(words, saved), page);
  assert.deepEqual(rules.resume(words, page, saved), round);

  const [first, second] = saved.lines as [rules.Line, rules.Line];
  const lines = (...all: unknown[]) => rules.resume(words, page, { ...saved, lines: all });
  assert.equal(lines({ text: 'ERD', set: true }, second)!.lines[0]!.set, false, 'ERD is no planet');
  assert.equal(lines(first), null, 'a line is missing');
  assert.equal(lines(first, { text: 'ELFE', set: false }), null, 'too many letters');
  assert.equal(lines(first, { text: 'ELF', set: true }), null, 'a finished page is not a draft');
  assert.equal(lines(first, null), null);
  assert.equal(rules.resume(words, page, { ...saved, active: 7 })!.active, 0);
  for (const broken of [null, 1, 'x', [], {}, { ...saved, topics: ['x', 'number'] }])
    assert.equal(rules.draftPage(words, broken), null);
  assert.equal(rules.draftPage(words, { ...saved, topics: ['number', 'number'] }), null);
  assert.equal(rules.draftPage(words, { ...saved, letters: 'a1' }), null);
  assert.equal(rules.resume(words, page, null), null);
}

/* ---------- Blank ---------- */
{
  const words = WORDS.de;
  const topics: Topic[] = ['tool', 'number'];
  const type = (round: rules.Round, text: string) => Array.from(text).reduce(rules.add, round);
  const start = rules.begin({ topics, stock: rules.count(['SESE', 'ELF', '*']) });
  assert.ok(rules.fits('SENSE', start.page.stock));
  assert.ok(!rules.fits('NEUN', start.page.stock), 'one blank is only one letter');

  let round = type(start, 'SENSE');
  assert.equal(round.lines[0]!.text, 'SENSE');
  assert.deepEqual(rules.blanks(round), [{ line: 0, at: 2, letter: 'N' }]);
  assert.equal(rules.left(round)[rules.BLANK], 0);
  assert.equal(rules.refusal(round, 'N'), 'missing');
  round = rules.setLine(words, round)!;
  assert.deepEqual(rules.resume(words, start.page, rules.toDraft('x', round)), round);
  round = type(round, 'ELF');
  round = rules.setLine(words, round)!;
  assert.ok(rules.isSolved(round));
  assert.equal(rules.leftover(round), 0);

  /* The blank is free again without its letter, and it is always the letter typed last that is missing. */
  assert.equal(rules.left(rules.clearLine(type(start, 'SENSE')))[rules.BLANK], 1);
  round = rules.begin({ topics, stock: rules.count(['E*']) });
  round = type(rules.select(type(round, 'E'), 1), 'E');
  assert.deepEqual(rules.blanks(round), [{ line: 1, at: 0, letter: 'E' }]);
  round = rules.takeBack(rules.select(round, 0));
  assert.deepEqual(rules.blanks(round), [], 'the other E takes the place of the blank');
  assert.equal(rules.left(round)[rules.BLANK], 1);
}

/* ---------- A letter that is given ---------- */
{
  const words = WORDS.de;
  const topics: Topic[] = ['number', 'planet'];
  const given = { line: 1, at: 1, letter: 'E' };
  const stock = rules.count(['VENUS', 'MARS', 'ELF']);
  const type = (round: rules.Round, text: string) => Array.from(text).reduce(rules.add, round);
  assert.equal(rules.solve(words, { topics, stock }, 99).length, 2);
  const page = { topics, stock, given };
  assert.deepEqual(rules.solve(words, page, 99), [['ELF', 'VENUS']]);

  const start = rules.begin(page);
  assert.equal(rules.refusal(type(start, 'E'), 'L'), null, 'only in its own line');
  let round = type(rules.select(start, 1), 'M');
  assert.equal(rules.refusal(round, 'A'), 'given');
  assert.equal(type(round, 'A'), round);
  round = type(rules.clearLine(round), 'VENUS');
  assert.equal(rules.rejection(words, round), null);
  round = rules.setLine(words, round)!;
  assert.deepEqual(rules.resume(words, page, rules.toDraft('x', round)), round);
  const saved = {
    lines: [
      { text: '', set: false },
      { text: 'MARS', set: true },
    ],
    active: 1,
  };
  const old = rules.resume(words, page, saved)!;
  assert.equal(old.lines[1]!.set, false, 'without the letter, the line is open');
  assert.equal(rules.rejection(words, old), 'given');
  assert.equal(rules.setLine(words, old), null);
}

/* ---------- A topic that is there twice ---------- */
{
  const words = WORDS.de;
  const topics: Topic[] = ['planet', 'planet'];
  const type = (round: rules.Round, text: string) => Array.from(text).reduce(rules.add, round);
  const page = { topics, stock: rules.count(['VENUS', 'VENUS', 'MARS']) };
  assert.deepEqual(rules.solve(words, page, 99), [['MARS', 'VENUS']], 'counts only once');
  /* URANUS is the dead end. */
  assert.deepEqual(rules.measure(words, page), { first: 3, dead: 1, solutions: 1 });

  let round = rules.setLine(words, type(rules.begin(page), 'VENUS'))!;
  assert.deepEqual(rules.solutions(words, round, 99), [['VENUS', 'MARS']], 'either way round');
  const same = type(round, 'VENUS');
  assert.equal(rules.rejection(words, same), 'twice');
  assert.equal(rules.setLine(words, same), null);
  round = rules.setLine(words, type(round, 'MARS'))!;
  assert.ok(rules.isSolved(round));
  assert.equal(rules.leftover(round), 5);

  const lines = [
    { text: 'VENUS', set: true },
    { text: 'VENUS', set: true },
  ];
  const old = rules.resume(words, page, { lines, active: 0 })!;
  assert.deepEqual(
    old.lines.map(({ set }) => set),
    [true, false],
  );
}

/* ---------- Ligature ---------- */
{
  const words = WORDS.de;
  const type = (round: rules.Round, text: string) => Array.from(text).reduce(rules.add, round);
  const stock = (ch: number, ...texts: string[]) => ({ ...rules.count(texts), CH: ch });
  assert.ok(rules.fits('ELCH', stock(1, 'EL')));
  assert.ok(!rules.fits('ELCH', stock(0, 'EL')));
  assert.ok(!rules.fits('HECHT', stock(1, 'ET')), 'the ligature is no single H');
  assert.ok(!rules.fits('COHN', stock(1, 'ON')), 'only side by side');
  assert.equal(rules.size(stock(1, 'EL')), 4);

  const topics: Topic[] = ['mammal', 'number'];
  const page = { topics, stock: stock(1, 'EL', 'ELF', 'A') };
  assert.deepEqual(rules.solve(words, page, 99), [['ELCH', 'ELF']]);
  const start = rules.begin(page);
  assert.equal(rules.refusal(start, 'H'), 'joined', 'the second letter does not go alone');
  let round = type(start, 'ELC');
  assert.equal(round.lines[0]!.text, 'ELCH', 'the first letter brings the second one');
  assert.deepEqual(rules.ligaturePlace(round), { line: 0, at: 2, letter: 'CH' });
  assert.equal(rules.freeLigature(round), null);
  for (const letter of ['C', 'H']) assert.equal(rules.refusal(round, letter), 'used');
  assert.equal(rules.takeBack(round).lines[0]!.text, 'EL', 'both go back together');
  assert.deepEqual(rules.add(type(start, 'EL'), 'CH'), round, 'the whole piece at once');
  round = rules.setLine(words, round)!;
  assert.deepEqual(rules.resume(words, page, rules.toDraft('x', round)), round);
  round = rules.setLine(words, type(round, 'ELF'))!;
  assert.ok(rules.isSolved(round));
  assert.equal(rules.leftover(round), 1);

  /* With single letters, too: the ligature steps in as soon as both are side by side, and they get free. */
  round = type(rules.begin({ topics, stock: stock(1, 'EL', 'C', 'H') }), 'ELC');
  assert.equal(round.lines[0]!.text, 'ELC');
  assert.equal(rules.freeLigature(round), 'CH');
  round = rules.add(round, 'H');
  assert.equal(rules.freeLigature(round), null);
  assert.deepEqual([rules.left(round).C, rules.left(round).H], [1, 1]);
  /* Never from one line into the next */
  round = rules.begin({ topics, stock: stock(1, 'C', 'H') });
  round = type(rules.select(type(round, 'C'), 1), 'H');
  assert.equal(rules.freeLigature(round), 'CH');
  assert.deepEqual([rules.left(round).C, rules.left(round).H], [0, 0]);
}

/* ---------- Generator of the chapters ---------- */
for (const words of Object.values(WORDS))
  for (let i = 0; i < 50; i++)
    for (const rule of ['blank', 'given', 'twice', 'ligature'] as const) {
      const page = rules.makePage(words, 4, 2, Math.random, rule);
      assert.equal(page.topics.length, 4);
      assert.ok(rules.solve(words.common, page, 1).length, rule);
    }

/* ---------- Hint ---------- */
{
  const words = WORDS.de;
  const topics: Topic[] = ['instrument', 'number'];
  const hint = (...letters: string[]) =>
    rules.easiest(words, rules.begin({ topics, stock: rules.count(letters) }))?.[0];
  assert.equal(hint('SITAR', 'EINS'), 'SITAR', 'an uncommon word if there is no other');
  assert.equal(hint('SITAR', 'GEIGE', 'ELF'), 'GEIGE', 'otherwise a common one');
  assert.equal(hint('X'), undefined);
}

/* ---------- Masterpiece ---------- */
{
  const words = WORDS.de;
  for (const k of Object.keys(LANGUAGES) as LanguageId[])
    for (const fixed of allPages(k)) {
      const { id } = fixed;
      const page = toPage(fixed);
      const all = rules.solve(WORDS[k].common, page, 100);
      const left = all.map((found) => rules.size(page.stock) - found.join('').length);
      assert.equal(rules.goal(WORDS[k], page), Math.min(...left), id);
      assert.ok(Math.max(...left) > Math.min(...left), `${id}: every solution is a masterpiece`);
      assert.ok(rules.masterpieceLeft(WORDS[k], rules.begin(page)), id);
    }

  /* GEIGE leaves the least of the common words, SITAR and GONG do not count for the goal. */
  const topics: Topic[] = ['instrument', 'number'];
  const start = rules.begin({ topics, stock: rules.count(['GEIGE', 'HORN', 'ELF']) });
  assert.equal(rules.goal(words, start.page), 4);
  const set = (text: string) =>
    rules.setLine(words, Array.from(text).reduce(rules.add, rules.select(start, 0)))!;
  assert.ok(rules.masterpieceLeft(words, set('GEIGE')));
  assert.ok(!rules.masterpieceLeft(words, set('HORN')));
  assert.equal(rules.leftover(set('GEIGE')), 7);
  const rare = rules.begin({ topics, stock: rules.count(['SITAR', 'ELF']) });
  assert.equal(rules.goal(words, rare.page), null, 'no goal without common words');
  assert.ok(!rules.masterpieceLeft(words, rare));

  assert.deepEqual(rules.readBest({ left: 3, master: true }), { left: 3, master: true });
  assert.deepEqual(rules.readBest({ left: 3 }), { left: 3, master: false });
  for (const broken of [null, 3, [], {}, { left: '3' }, { left: -1 }, { left: 1.5 }])
    assert.equal(rules.readBest(broken), null);
  assert.deepEqual(rules.better(null, { left: 5, master: false }), { left: 5, master: false });
  assert.deepEqual(rules.better({ left: 3, master: true }, { left: 5, master: false }), {
    left: 3,
    master: true,
  });
}

/* ---------- Languages ---------- */
{
  assert.equal(preferredLanguage(['fr-FR', 'de-AT', 'en']), 'de');
  assert.equal(preferredLanguage(['fr']), 'en');
  assert.equal(preferredLanguage([]), 'en');
  for (const [k, texts] of Object.entries(LANGUAGES)) {
    const manifest = JSON.parse(read(`public/manifest.${k}.webmanifest`)) as Record<
      string,
      unknown
    >;
    assert.equal(manifest.lang, k);
    assert.equal(manifest.name, texts.title, `${k}: the app is called like the game`);
    /* Browsers resolve it against the domain, so all games on GitHub Pages would be the same app */
    assert.ok(!('id' in manifest), `${k}: the manifest must not have an id`);
  }
  const files = readdirSync(new URL('public', root)).filter((f) => f.endsWith('.webmanifest'));
  assert.equal(files.length, Object.keys(LANGUAGES).length, 'one manifest per language');
}

/* ---------- Names that have to match in several files ---------- */
{
  const name = (JSON.parse(read('package.json')) as { name: string }).name;
  const { host } = new URL(ADDRESS);
  const expected = {
    'src/store.ts': `'${name}.'`,
    'src/pwa.ts': `'${name}-files-'`,
    'src/service-worker.ts': `'${name}-files-'`,
    'src/move/service-worker.ts': `'${name}-files-'`,
    'src/move/index.html': `https://${host}/`,
    'deploy/setup.sh': `DOMAIN=${host}\n`,
    'deploy/deploy.sh': `/var/www/${name}}`,
    '.github/workflows/ci.yml': `https://${host}/version.txt`,
  };
  for (const [file, text] of Object.entries(expected))
    assert.ok(read(file).includes(text), `${file}: "${text.trim()}" is missing`);
}

/* ---------- Changelog: "What's new?" shows both files, so they have to match ---------- */
{
  const FILES = {
    'CHANGELOG.md': ['Added', 'Changed', 'Fixed'],
    'CHANGELOG.de.md': ['Neu', 'Geändert', 'Behoben'],
  };
  const outlines = Object.entries(FILES).map(([file, names]) => {
    const text = read(file);
    const lines = text.split('\n');
    /* Whatever the game would silently leave out is an error */
    for (const [i, line] of lines.entries()) {
      if (i < lines.findIndex((x) => x.startsWith('## '))) continue;
      /* Only in the English file, below a heading */
      if (line === HIGHLIGHT && names.includes('Added') && lines[i - 2]!.startsWith('## '))
        continue;
      if (line.startsWith('## '))
        assert.match(
          line,
          HEADING,
          `${file}: has to be "## [0.1.2] - 2026-12-28 14:05 UTC - Title"`,
        );
      else if (line.startsWith('### '))
        assert.ok(names.includes(line.slice(4)), `${file}: unknown group "${line}"`);
      else assert.match(line, /^(- \S.*)?$/, `${file}: neither a heading nor an entry`);
    }

    const versions = parseChangelog(text);
    assert.equal(versions.at(-1)!.version, '0.1.0', `${file}: the first version`);
    /* A little later than now is fine, because clocks differ */
    let before = Date.now() + 10 * 60 * 1000;
    versions.forEach(({ version, time, groups }, i) => {
      const at = Date.parse(time);
      assert.equal(new Date(at).toISOString().slice(0, 16) + 'Z', time, `${file}: no such time`);
      assert.ok(
        at <= before,
        `${file}: ${version} is later than the version above it, or than now`,
      );
      before = at;
      if (i) {
        const [major, minor, patch] = version.split('.').map(Number) as [number, number, number];
        const next = [`${major}.${minor}.${patch + 1}`, `${major}.${minor + 1}.0`];
        const above = versions[i - 1]!.version;
        assert.ok(next.includes(above), `${file}: ${above} does not follow ${version}`);
      }
      const order = groups.map((g) => names.indexOf(g.name));
      assert.ok(order.length, `${file}: ${version} is empty`);
      assert.deepEqual(order, [...new Set(order)].sort(), `${file}: order of groups in ${version}`);
      for (const { name, entries } of groups)
        assert.ok(entries.length, `${file}: ${name} in ${version} is empty`);
    });
    return versions.map(
      ({ version, time, groups }) =>
        `${version} ${time} ${groups.map((g) => `${g.kind}: ${g.entries.length}`).join(', ')}`,
    );
  });
  assert.deepEqual(outlines[1], outlines[0], 'CHANGELOG.de.md does not match CHANGELOG.md');
  assert.deepEqual(Object.keys(KINDS), Object.values(FILES).flat());

  const [example] = parseChangelog(
    '# Title\n- Not an entry\n## [0.1.2] - 2026-12-25 18:00 UTC - A & B\n\n### Added\n\n' +
      '- **New** <img src=x onerror="x()"> & `code`. ([#1](https://example.org/1), [#2](https://example.org/2))\n',
  );
  assert.deepEqual(example, {
    version: '0.1.2',
    time: '2026-12-25T18:00Z',
    title: 'A & B',
    groups: [
      {
        kind: 'added',
        name: 'Added',
        entries: ['**New** <img src=x onerror="x()"> & `code`.'],
      },
    ],
  });
  assert.equal(
    entryHtml(example.groups[0]!.entries[0]!),
    '<b>New</b> &lt;img src=x onerror=&quot;x()&quot;&gt; &amp; code.',
  );
  assert.equal(entryHtml('See [this](javascript:x) <b>'), 'See this &lt;b&gt;');

  assert.ok(newer('0.1.10', '0.1.9') && newer('0.2.0', '0.1.99'));
  assert.ok(!newer('0.1.9', '0.1.10') && !newer('0.1.9', '0.1.9'));
}

/* What softcapgames.com shows: the marked versions, in both languages */
{
  const [en, de] = [read('CHANGELOG.md'), read('CHANGELOG.de.md')];
  const shown = highlights(en, de);
  assert.ok(shown.length > 0 && shown.length <= 3);
  assert.deepEqual(
    shown.map(({ time }) => time),
    highlights(en, en).map(({ time }) => time),
  );
  const release = (n: number, mark = '') =>
    `## [0.1.${n}] - 2026-12-24 09:3${n} UTC - V${n}\n${mark}\n### Added\n\n- **A** [b](c) ${n}\n\n`;
  const marked = `# Changelog\n\n${release(3)}${release(2, `\n${HIGHLIGHT}\n`)}${release(1)}`;
  assert.deepEqual(highlights(marked, marked), [
    { time: '2026-12-24T09:32Z', title: 'V2', text: 'A b 2' },
  ]);
}

/* The reminder of the texts for softcapgames.com */
{
  const release = (n: number, group: string, ...entries: string[]) =>
    `## [0.1.${n}] - 2026-12-24 09:3${n} UTC - V${n}\n\n### ${group}\n\n- ${entries.join('\n- ')}\n\n`;
  const before = release(1, 'Added', 'A');
  assert.deepEqual(newFeatures(before, release(2, 'Added', 'B') + before), ['0.1.2 V2']);
  assert.deepEqual(newFeatures(before, release(1, 'Added', 'A', 'B')), ['0.1.1 V1']);
  assert.deepEqual(newFeatures(before, release(2, 'Fixed', 'B') + before), []);
  assert.deepEqual(newFeatures(before, release(1, 'Added', 'Better words')), []);

  assert.ok(hasNote('Text\r\nWebsite texts: not affected, because it is a small menu.\r\nMore'));
  assert.ok(!hasNote('Website texts: not affected, because …\nMore'));
  assert.ok(!hasNote('Add "Website texts: not affected, because it is small"'));
  assert.ok(!hasNote(''));
}

console.log('Rules and texts are fine.');
