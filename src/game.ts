/* The game on the page: the lines, the type case, and all input. The rules are in src/rules.ts. */
import { dailyPage, dayId, dayOf, isPast } from './daily.ts';
import { language, texts } from './i18n.ts';
import { allPages, type FixedPage, toPage } from './pages.ts';
import {
  add,
  begin,
  type Best,
  better,
  BLANK,
  blanks,
  clearLine,
  draftPage,
  easiest,
  freeLigature,
  type Given,
  goal,
  isSolved,
  left,
  leftover,
  ligatureOf,
  ligaturePlace,
  masterpieceLeft,
  type Page,
  pieceFor,
  readBest,
  refusal,
  rejection,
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
/* The id of the fixed or daily page, null on a shuffled one */
let pageId: string | null = null;

/* Letters left over for a masterpiece on this page */
let target: number | null = null;

/* The report for the word that was just refused, until anything changes */
let report = '';

/* The second letter of a ligature that came with the first one. Whoever types both does not get it twice. */
let expected = '';

const words = () => WORDS[language];
/* Pages are counted through all chapters. */
const indexOf = (id: string | null) => allPages(language).findIndex((page) => page.id === id);
export const openIndex = () => indexOf(pageId);
export const pageNumber = (id: string) => indexOf(id) + 1;

export const today = () => dayId(new Date());

const findPage = (id: string) =>
  allPages(language).find((page) => page.id === id) ??
  (dayOf(id) && isPast(id, new Date()) ? dailyPage(language, id) : null);

/* 30 December */
export const dayName = (id: string) =>
  dayOf(id)?.toLocaleDateString(texts.locale, { day: 'numeric', month: 'long' }) ?? '';
const lineButton = (i: number) => $('lines').children[i] as HTMLElement | undefined;
const say = (text: string) => ($('message').textContent = text);

/* Each language has its own pages, so it also remembers them by itself */
const solvedKey = () => `solved.${language}`;
export function solvedPages(): string[] {
  const saved = load(solvedKey());
  return Array.isArray(saved)
    ? allPages(language)
        .map(({ id }) => id)
        .filter((id) => saved.includes(id))
    : [];
}

/* The best result on each fixed and daily page. Pages solved before there were masterpieces have none. */
const bestKey = () => `best.${language}`;
export function bestResults(): Map<string, Best> {
  const saved = load(bestKey());
  const results = new Map<string, Best>();
  if (typeof saved !== 'object' || !saved) return results;
  for (const [id, entry] of Object.entries(saved)) {
    const best = readBest(entry);
    if (best && (indexOf(id) >= 0 || dayOf(id))) results.set(id, best);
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
    const fixed = id === null ? null : findPage(id);
    const page = id === null ? draftPage(words(), draft) : fixed && toPage(fixed);
    const old = page && resume(words(), page, draft);
    return old ? [{ id, round: old }] : [];
  });
}

export type PageState = 'new' | 'begun' | 'solved' | 'master';
/* What the start screen and the calendar show about fixed and daily pages */
export function pageStates(): (id: string) => PageState {
  const begun = new Set(drafts().map(({ id }) => id));
  const best = bestResults();
  /* Daily pages only have a result */
  const solved = new Set([...solvedPages(), ...[...best.keys()].filter(dayOf)]);
  return (id) => {
    if (begun.has(id)) return 'begun';
    if (!solved.has(id)) return 'new';
    return best.get(id)?.master ? 'master' : 'solved';
  };
}

/* Only after a change, so that a look at a new shuffled page does not replace the old one yet. */
function remember() {
  const id = pageId;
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

function makeRoller() {
  const roller = document.createElement('div');
  roller.id = 'roller';
  roller.setAttribute('aria-hidden', 'true');
  roller.append(document.createElement('i'));
  roller.onanimationend = () => $('game').classList.remove('rolling');
  return roller;
}

/* The buttons stay the same as long as the page is open, so that none of them loses the focus. */
function build() {
  $('game').classList.remove('rolling');
  $('lines').replaceChildren(
    ...round.lines.map((_, i) => {
      const button = makeButton(document.createElement('small'), document.createElement('span'));
      button.onclick = () => {
        round = select(round, i);
        draw();
      };
      button.onanimationend = () => button.classList.remove('wrong', 'printed');
      return button;
    }),
    makeRoller(),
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
  if (round.page.stock[BLANK]) {
    const button = makeButton();
    button.id = 'blank';
    button.onclick = () => {
      const [place] = blanks(round);
      say(place ? texts.game.blankUsed(place.letter) : texts.game.blankFree);
    };
    $('case').append(button);
  }
  const ligature = ligatureOf(round.page.stock);
  if (ligature) {
    const button = makeButton();
    button.id = 'ligature';
    button.append(ligature, document.createElement('i'));
    button.onclick = () => {
      if (freeLigature(round)) type(ligature);
      else say(texts.game.ligatureUsed(ligature));
    };
    $('case').append(button);
  }
}

/* One element for each letter: type until the line is set, print after that. Every letter that a blank stands
   for gets a mark. A ligature stays in one piece, from the letter at `joined`. Until a letter that is given has
   been typed, it and the places before it are empty frames. */
function drawWord(
  element: HTMLElement,
  text: string,
  marked: ReadonlySet<number>,
  given: Given | null,
  joined: { at: number; letter: string } | null,
) {
  const letters = Array.from(text);
  const length = Math.max(letters.length, given ? given.at + 1 : 0);
  element.style.setProperty('--length', String(length));
  element.replaceChildren(
    ...letters.flatMap((letter, at) => {
      if (joined && at > joined.at && at < joined.at + joined.letter.length) return [];
      const whole = joined?.at === at;
      const type = document.createElement(whole || marked.has(at) ? 'u' : 'i');
      type.textContent = whole ? joined.letter : letter;
      type.classList.toggle('ligature', whole);
      return [type];
    }),
    ...Array.from({ length: length - letters.length }, (_, i) => {
      const place = document.createElement('span');
      place.className = 'place';
      if (letters.length + i === given?.at) place.dataset.given = given.letter;
      return place;
    }),
  );
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* The letter that was just typed comes out of its compartment. */
function fly(letter: string) {
  const type = [...(lineButton(round.active)?.querySelectorAll('i, u') ?? [])].at(-1);
  if (calm.matches || !type) return;
  const special = type.classList.contains('ligature') ? '#ligature' : '#blank';
  const from = $('case').querySelector(
    type.localName === 'u' ? special : `[data-letter="${letter}"]`,
  );
  if (!from) return;
  const a = from.getBoundingClientRect();
  const b = type.getBoundingClientRect();
  const x = a.x + a.width / 2 - b.x - b.width / 2;
  const y = a.y + a.height / 2 - b.y - b.height / 2;
  type.animate([{ transform: `translate(${x}px, ${y}px) scale(1.3)` }, { transform: 'none' }], {
    duration: 180,
    easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
  });
}

/* A line is printed as soon as it is set. When the page is solved, the ink roller goes over all of them. */
function print(line: number) {
  lineButton(line)?.classList.add('printed');
  if (!isSolved(round) || calm.matches) return;
  $('lines').style.setProperty('--sheet', `${$('lines').clientWidth}px`);
  $('game').classList.add('rolling');
}

const isMasterpiece = () => isSolved(round) && target !== null && leftover(round) <= target;

function draw() {
  report = '';
  expected = '';
  $('report').hidden = true;
  const solved = isSolved(round);
  const places = blanks(round);
  const joined = ligaturePlace(round);
  round.lines.forEach(({ topic, text, set }, i) => {
    const button = lineButton(i);
    const [name, word] = button?.children ?? [];
    if (!button || !name || !(word instanceof HTMLElement)) return;
    button.classList.toggle('set', set);
    button.classList.toggle('long', text.length > 10);
    button.setAttribute('aria-current', String(i === round.active && !solved));
    name.textContent = texts.topics[topic] + (set ? `, ${texts.game.isSet}` : '');
    const { given } = round.page;
    const here = given?.line === i && !set ? given : null;
    const label = [name.textContent, here && texts.game.place(here.letter, here.at + 1)];
    /* Otherwise, some screen readers spell the word. */
    button.setAttribute('aria-label', `${label.filter(Boolean).join(', ')} ${text}`.trim());
    const marked = new Set(places.filter(({ line }) => line === i).map(({ at }) => at));
    drawWord(word, text, marked, here, joined?.line === i ? joined : null);
  });
  const stock = left(round);
  const free = stock[BLANK] ?? 0;
  const ligature = freeLigature(round);
  $('case').classList.toggle('blank-free', !!free);
  for (const button of $('case').querySelectorAll<HTMLElement>('[data-letter]')) {
    const letter = button.dataset.letter ?? '';
    const n = stock[letter] ?? 0;
    let label = texts.game.letter(letter, n);
    if (!n && free) label = texts.game.letterAsBlank(letter);
    else if (!n && ligature?.includes(letter)) label = texts.game.letterJoined(letter, ligature);
    button.setAttribute('aria-label', label);
    /* Not really disabled: tapping it says why it does not work. */
    button.setAttribute('aria-disabled', String(!n && !pieceFor(round, letter)));
    button.classList.toggle('empty', !n);
    const number = button.querySelector('i');
    if (number) number.textContent = String(n);
  }
  if (round.page.stock[BLANK]) {
    const [place] = places;
    $('blank').textContent = place ? texts.game.blankAs(place.letter) : texts.game.blank;
    $('blank').classList.toggle('empty', !free);
  }
  const cast = ligatureOf(round.page.stock);
  if (cast) {
    const button = $('ligature');
    button.setAttribute('aria-label', texts.game.ligature(cast, ligature ? 1 : 0));
    button.classList.toggle('empty', !ligature);
    const number = button.querySelector('i');
    if (number) number.textContent = ligature ? '1' : '0';
  }
  /* src/style.css shows the notice about a new version again once the page is solved */
  $('game').classList.toggle('solved', solved);
  $('game').classList.toggle('masterpiece', isMasterpiece());
  $('next').hidden = !solved;
  $('next').textContent = hasNext() ? texts.game.next : texts.start.shuffle;
  $('share').hidden = !pageId || !dayOf(pageId) || !bestResults().has(pageId);
  for (const id of ['set', 'delete', 'check', 'hint', 'clear']) $(id).hidden = solved;
}

function changed() {
  remember();
  draw();
}

const focusLine = () => lineButton(round.active)?.focus({ preventScroll: true });

/* ---------- Pages ---------- */

function hasNext() {
  const index = indexOf(pageId);
  return index >= 0 && index < allPages(language).length - 1;
}

/* What is special about the page, or how many lines it has */
function introduction({ topics, stock, given }: Page) {
  if (stock[BLANK]) return texts.game.blankFree;
  if (given) return texts.game.givenRule;
  const ligature = ligatureOf(stock);
  if (ligature) return texts.game.ligatureRule(ligature);
  if (new Set(topics).size < topics.length) return texts.game.twiceRule;
  return texts.game.lines(topics.length);
}

function open(start: Round, title: string, resumed = false) {
  round = start;
  target = goal(words(), round.page);
  $('sheet').textContent = title;
  $('goal').textContent = target === null ? '' : texts.game.goal(target);
  const best = bestResults().get(pageId ?? '');
  if (resumed) say(texts.game.resumed);
  else if (best) say(texts.game.best(best.left));
  else say(introduction(round.page));
  build();
  draw();
  show('game');
  focusLine();
}

function openSaved(page: FixedPage, title: string) {
  pageId = page.id;
  const old = drafts().find(({ id }) => id === page.id)?.round;
  open(old ?? begin(toPage(page)), title, !!old);
}

export function openPage(i: number) {
  const page = allPages(language)[i];
  if (page) openSaved(page, texts.game.page(i + 1));
}

export function openDay(id: string) {
  const page = dailyPage(language, id);
  if (page) openSaved(page, dayName(id));
}

export function resumePage(id: string | null) {
  if (id !== null) {
    if (dayOf(id)) openDay(id);
    else openPage(indexOf(id));
    return;
  }
  const old = drafts().find((draft) => draft.id === null)?.round;
  if (!old) return;
  pageId = null;
  open(old, texts.game.shuffled, true);
}

export function shufflePage() {
  pageId = null;
  open(begin(shuffledPage(words(), Math.random)), texts.game.shuffled);
}

function next() {
  if (hasNext()) openPage(indexOf(pageId) + 1);
  else shufflePage();
}

function restart() {
  round = begin(round.page);
  say(texts.game.restarted);
  changed();
}

/* ---------- Playing ---------- */

function sayGiven() {
  const { given } = round.page;
  if (given) say(texts.game.given(given.letter, given.at + 1));
}

function type(letter: string) {
  if (isSolved(round)) return;
  const second = expected;
  expected = '';
  if (letter === second) return;
  const reason = refusal(round, letter);
  if (reason === 'set') say(texts.game.lineIsSet);
  else if (reason === 'given') sayGiven();
  else if (reason === 'joined') say(texts.game.joined(letter, ligatureOf(round.page.stock) ?? ''));
  else if (reason) say(texts.game[reason](letter));
  else {
    const before = blanks(round).length;
    const ligature = freeLigature(round);
    const piece = pieceFor(round, letter) ?? letter;
    round = add(round, letter);
    if (blanks(round).length > before) say(texts.game.blankUsed(letter));
    if (ligature && !freeLigature(round)) say(texts.game.ligatureUsed(ligature));
    changed();
    expected = piece.slice(letter.length);
    fly(letter);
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
    const reason = rejection(words(), round);
    if (reason === 'given') sayGiven();
    else if (reason === 'twice') say(texts.game.twice(line.text));
    else {
      say(texts.game.unknown(line.text, texts.topics[line.topic]));
      report = texts.game.reportText(line.text, texts.topics[line.topic]);
      $('report').hidden = false;
    }
    const button = lineButton(round.active);
    button?.classList.remove('wrong');
    /* Asking for the size starts the animation again if it is still running. */
    button?.getBoundingClientRect();
    button?.classList.add('wrong');
    return;
  }
  const { active } = round;
  round = after;
  if (isSolved(round)) {
    const n = leftover(round);
    const master = isMasterpiece();
    if (pageId !== null) {
      if (indexOf(pageId) >= 0) save(solvedKey(), [...new Set([...solvedPages(), pageId])]);
      const results = bestResults();
      results.set(pageId, better(results.get(pageId), { left: n, master }));
      save(bestKey(), Object.fromEntries(results));
    }
    say(master ? texts.game.masterpiece(n) : texts.game.solved(n));
  } else say(texts.game.wordSet(line.text));
  changed();
  print(active);
  if (isSolved(round)) $('next').focus({ preventScroll: true });
}

/* Opens the share menu of the device. Without one the report is copied, and without that it is shown. */
async function send(text: string, copied: string) {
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
    say(copied);
  } catch {
    say(text);
  }
}

/* Names no words, so that it gives nothing away. The link leads to wherever this game is played. */
function shareResult() {
  const best = bestResults().get(pageId ?? '');
  if (!pageId || !best) return;
  const text = texts.game.shareText(dayName(pageId), best.left, best.master, target);
  void send(`${text}\n${new URL('./', location.href).href}`, texts.game.shareCopied);
}

function check() {
  const n = solutions(words(), round, LIMIT + 1).length;
  if (!n) say(texts.game.deadEnd);
  else say(texts.game.works(n, LIMIT, masterpieceLeft(words(), round)));
}

function hint() {
  const solution = easiest(words(), round);
  const { lines, active } = round;
  const index = lines[active]?.set ? lines.findIndex((l) => !l.set) : active;
  const line = lines[index];
  const word = line && solution?.[index];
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
  $('report').onclick = () => void send(report, texts.game.reportCopied);
  $('share').onclick = shareResult;
  const actions = { set, delete: deleteLetter, check, hint, clear, restart };
  for (const [id, action] of Object.entries(actions))
    $(id).onclick = () => {
      action();
      /* Otherwise, Enter would press the same button again instead of setting the line. */
      if (!isSolved(round)) focusLine();
    };
}
