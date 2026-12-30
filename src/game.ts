/* The game on the page: the lines, the type case, and all input. The rules are in src/rules.ts. */
import { language, texts } from './i18n.ts';
import { type FixedPage, PAGES } from './pages.ts';
import {
  add,
  begin,
  type Best,
  better,
  clearLine,
  count,
  draftPage,
  easiest,
  goal,
  isSolved,
  left,
  leftover,
  masterpieceLeft,
  type Page,
  readBest,
  refusal,
  resume,
  type Round,
  select,
  setLine,
  shuffledPage,
  solutions,
  takeBack,
  toDraft,
} from './rules.ts';
import { load, save } from './store.ts';
import { $, show } from './view.ts';
import { WORDS } from './words/index.ts';

/* "Can this still work out?" does not count further than this. */
const LIMIT = 99;

let round: Round;
/* The number of the fixed page, null on a shuffled one */
let index: number | null = null;

/* Letters left over for a masterpiece on this page */
let target: number | null = null;

/* The report for the word that was just refused, until anything changes */
let report = '';

const words = () => WORDS[language];
const fixedPage = ({ topics, letters }: FixedPage): Page => ({ topics, stock: count([letters]) });
const pageId = () => (index === null ? null : (PAGES[language][index]?.id ?? null));
const lineButton = (i: number) => $('lines').children[i] as HTMLElement | undefined;
const say = (text: string) => ($('message').textContent = text);

/* Each language has its own pages, so it also remembers them by itself */
const solvedKey = () => `solved.${language}`;
export function solvedPages(): string[] {
  const saved = load(solvedKey());
  return Array.isArray(saved)
    ? PAGES[language].map(({ id }) => id).filter((id) => saved.includes(id))
    : [];
}

/* The best result on each fixed page. Pages solved before there were masterpieces have none. */
const bestKey = () => `best.${language}`;
export function bestResults(): Map<string, Best> {
  const saved = load(bestKey());
  const results = new Map<string, Best>();
  if (typeof saved !== 'object' || !saved) return results;
  const entries = new Map<string, unknown>(Object.entries(saved));
  for (const { id } of PAGES[language]) {
    const best = readBest(entries.get(id));
    if (best) results.set(id, best);
  }
  return results;
}

/* Pages that are not finished, the last one played first. Broken ones are left out. */
const draftsKey = () => `drafts.${language}`;
export function drafts(): { id: string | null; round: Round }[] {
  const saved = load(draftsKey());
  if (!Array.isArray(saved)) return [];
  return (saved as unknown[]).flatMap((draft) => {
    if (typeof draft !== 'object' || !draft || !('id' in draft)) return [];
    const { id } = draft;
    if (id !== null && typeof id !== 'string') return [];
    const fixed = PAGES[language].find((page) => page.id === id);
    const page = id === null ? draftPage(words(), draft) : fixed && fixedPage(fixed);
    const old = page && resume(words(), page, draft);
    return old ? [{ id, round: old }] : [];
  });
}

/* Only after a change, so that a look at a new shuffled page does not replace the old one yet. */
function remember() {
  const id = pageId();
  const others = drafts().filter((draft) => draft.id !== id);
  const begun = !isSolved(round) && round.lines.some((line) => line.text);
  const all = begun ? [{ id, round }, ...others] : others;
  save(
    draftsKey(),
    all.map((draft) => toDraft(draft.id, draft.round)),
  );
}

/* ---------- Drawing ---------- */

function makeButton(...content: Element[]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.append(...content);
  return button;
}

/* The buttons stay the same as long as the page is open, so that none of them loses the focus. */
function build() {
  $('lines').replaceChildren(
    ...round.lines.map((_, i) => {
      const button = makeButton(document.createElement('small'), document.createElement('span'));
      button.onclick = () => {
        round = select(round, i);
        draw();
      };
      button.onanimationend = () => button.classList.remove('wrong');
      return button;
    }),
  );
  const letters = Array.from(words().letters);
  /* Three rows on the phone */
  $('case').style.setProperty('--columns', String(Math.ceil(letters.length / 3)));
  $('case').setAttribute('aria-label', texts.game.typeCase);
  $('case').replaceChildren(
    ...letters.map((letter) => {
      const button = makeButton();
      button.append(letter, document.createElement('i'));
      button.dataset.letter = letter;
      button.onclick = () => type(letter);
      return button;
    }),
  );
}

function draw() {
  report = '';
  $('report').hidden = true;
  const solved = isSolved(round);
  round.lines.forEach(({ topic, text, set }, i) => {
    const button = lineButton(i);
    const [name, word] = button?.children ?? [];
    if (!button || !name || !word) return;
    button.classList.toggle('set', set);
    button.setAttribute('aria-current', String(i === round.active && !solved));
    name.textContent = texts.topics[topic] + (set ? `, ${texts.game.isSet}` : '');
    word.textContent = text;
  });
  const stock = left(round);
  for (const button of $('case').querySelectorAll('button')) {
    const letter = button.dataset.letter ?? '';
    const n = stock[letter] ?? 0;
    button.setAttribute('aria-label', texts.game.letter(letter, n));
    /* Not really disabled: tapping it says why it does not work. */
    button.setAttribute('aria-disabled', String(!n));
    const number = button.querySelector('i');
    if (number) number.textContent = String(n);
  }
  /* src/style.css shows the notice about a new version again once the page is solved */
  $('game').classList.toggle('solved', solved);
  $('next').hidden = !solved;
  $('next').textContent = hasNext() ? texts.game.next : texts.start.shuffle;
  for (const id of ['set', 'delete', 'check', 'hint', 'clear']) $(id).hidden = solved;
}

function changed() {
  remember();
  draw();
}

const focusLine = () => lineButton(round.active)?.focus({ preventScroll: true });

/* ---------- Pages ---------- */

const hasNext = () => index !== null && index < PAGES[language].length - 1;

function open(start: Round, title: string, resumed = false) {
  round = start;
  target = goal(words(), round.page);
  $('sheet').textContent = title;
  $('goal').textContent = target === null ? '' : texts.game.goal(target);
  const best = bestResults().get(pageId() ?? '');
  if (resumed) say(texts.game.resumed);
  else say(best ? texts.game.best(best.left) : texts.game.lines(round.lines.length));
  build();
  draw();
  show('game');
  focusLine();
}

export function openPage(i: number) {
  const page = PAGES[language][i];
  if (!page) return;
  index = i;
  const old = drafts().find(({ id }) => id === page.id)?.round;
  open(old ?? begin(fixedPage(page)), texts.game.page(i + 1), !!old);
}

export function resumePage(id: string | null) {
  if (id !== null) {
    openPage(PAGES[language].findIndex((page) => page.id === id));
    return;
  }
  const old = drafts().find((draft) => draft.id === null)?.round;
  if (!old) return;
  index = null;
  open(old, texts.game.shuffled, true);
}

export function shufflePage() {
  index = null;
  open(begin(shuffledPage(words(), Math.random)), texts.game.shuffled);
}

function next() {
  if (index !== null && hasNext()) openPage(index + 1);
  else shufflePage();
}

function restart() {
  round = begin(round.page);
  say(texts.game.restarted);
  changed();
}

/* ---------- Playing ---------- */

function type(letter: string) {
  if (isSolved(round)) return;
  const reason = refusal(round, letter);
  if (reason === 'set') say(texts.game.lineIsSet);
  else if (reason) say(texts.game[reason](letter));
  else {
    round = add(round, letter);
    changed();
  }
}

function deleteLetter() {
  round = takeBack(round);
  changed();
}

function clear() {
  round = clearLine(round);
  changed();
}

function set() {
  const line = round.lines[round.active];
  if (!line?.text || line.set) return;
  const after = setLine(words(), round);
  if (!after) {
    say(texts.game.unknown(line.text, texts.topics[line.topic]));
    report = texts.game.reportText(line.text, texts.topics[line.topic]);
    $('report').hidden = false;
    const button = lineButton(round.active);
    button?.classList.remove('wrong');
    /* Asking for the size starts the animation again if it is still running. */
    button?.getBoundingClientRect();
    button?.classList.add('wrong');
    return;
  }
  round = after;
  if (isSolved(round)) {
    const n = leftover(round);
    const master = target !== null && n <= target;
    const id = pageId();
    if (id !== null) {
      save(solvedKey(), [...new Set([...solvedPages(), id])]);
      const results = bestResults();
      results.set(id, better(results.get(id), { left: n, master }));
      save(bestKey(), Object.fromEntries(results));
    }
    say(master ? texts.game.masterpiece(n) : texts.game.solved(n));
  } else say(texts.game.wordSet(line.text));
  changed();
  if (isSolved(round)) $('next').focus({ preventScroll: true });
}

/* Opens the share menu of the device. Without one the report is copied, and without that it is shown. */
async function sendReport() {
  const text = report;
  if (typeof navigator.share === 'function')
    try {
      await navigator.share({ text });
      return;
    } catch (e) {
      /* Closing the menu is fine */
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  try {
    await navigator.clipboard.writeText(text);
    say(texts.game.reportCopied);
  } catch {
    say(text);
  }
}

function check() {
  const n = solutions(words(), round, LIMIT + 1).length;
  if (!n) say(texts.game.deadEnd);
  else say(texts.game.works(n, LIMIT, masterpieceLeft(words(), round)));
}

function hint() {
  const solution = easiest(words(), round);
  const { lines, active } = round;
  const line = lines[active]?.set ? lines.find((l) => !l.set) : lines[active];
  const word = line && solution?.[line.topic];
  if (!word) say(texts.game.noHint);
  else say(texts.game.startsWith(texts.topics[line.topic], word.charAt(0), word.length));
}

/* ---------- Input ---------- */

function onKey(e: KeyboardEvent) {
  if ($('game').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isSolved(round)) return;
  const { key } = e;
  if (key === 'Enter') {
    /* It sets the line, except on a button that does something else. On another line it selects that one. */
    const on = e.target instanceof Element ? e.target.closest('button, summary') : null;
    if (on && on !== lineButton(round.active) && !$('case').contains(on)) return;
    e.preventDefault();
    if (!e.repeat) set();
  } else if (key === 'Backspace') {
    e.preventDefault();
    deleteLetter();
  } else if (key === 'ArrowDown' || key === 'ArrowUp') {
    e.preventDefault();
    const { length } = round.lines;
    round = select(round, (round.active + (key === 'ArrowDown' ? 1 : length - 1)) % length);
    draw();
  } else {
    /* The capital of ß would be SS. */
    const letter = key === 'ß' ? 'ẞ' : key.toUpperCase();
    if (key.length === 1 && words().letters.includes(letter)) type(letter);
    return;
  }
  /* The focus follows the active line, but does not leave the type case. */
  if ($('lines').contains(document.activeElement) && !isSolved(round)) focusLine();
}

export function prepareGame() {
  addEventListener('keydown', onKey);
  $('next').onclick = next;
  $('report').onclick = () => void sendReport();
  const actions = { set, delete: deleteLetter, check, hint, clear, restart };
  for (const [id, action] of Object.entries(actions))
    $(id).onclick = () => {
      action();
      /* Otherwise, Enter would press the same button again instead of setting the line. */
      if (!isSolved(round)) focusLine();
    };
}
