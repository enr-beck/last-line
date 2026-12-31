import './arrival.ts';
import './calendar.ts';
import { dayOf } from './daily.ts';
import {
  bestResults,
  dayName,
  drafts,
  openDay,
  openIndex,
  openPage,
  pageNumber,
  pageStates,
  prepareGame,
  resumePage,
  shufflePage,
  solvedPages,
  today,
} from './game.ts';
import { chosenLanguage, fillLanguageMenu, language, texts, useLanguage } from './i18n.ts';
import { magpieReturns, prepareMagpie } from './magpie.ts';
import { allPages, chapters } from './pages.ts';
import { startServiceWorker, version } from './pwa.ts';
import { prepareSchemeMenu } from './scheme.ts';
import { $, show } from './view.ts';
import { drawUnread } from './whats-new.ts';

/* The chapter that is shown. Null until somebody turns to one: then it is the one to go on with. */
let chapter: number | null = null;

/* The first unsolved page, then the first one that is no masterpiece yet, or the first one if all are */
function nextIndex() {
  const pages = allPages(language);
  const solved = solvedPages();
  const best = bestResults();
  const unsolved = pages.findIndex(({ id }) => !solved.includes(id));
  const open = pages.findIndex(({ id }) => !best.get(id)?.master);
  return Math.max(0, unsolved < 0 ? open : unsolved);
}

function chapterOf(index: number) {
  let end = 0;
  return chapters(language).findIndex((pages) => index < (end += pages.length));
}

/* The title from the letters of the type case. In src/style.css, the first piece of the last row is stolen, and
   the last one has not found its place yet. */
function drawTitle() {
  const rows = texts.title.split(' ').map((word) => Array.from(word));
  const columns = Math.max(...rows.map((letters) => letters.length));
  $('title').style.setProperty('--columns', String(columns));
  /* Otherwise, some screen readers spell it. */
  $('title').setAttribute('aria-label', texts.title);
  $('title').replaceChildren(
    ...rows.flatMap((letters, i) => {
      const row = document.createElement('span');
      row.append(
        ...Array.from({ length: columns }, (_, at) => {
          const place = document.createElement('span');
          const letter = letters[at];
          if (!letter) return place;
          const type = document.createElement('i');
          type.textContent = letter;
          place.append(type);
          return place;
        }),
      );
      return i ? [' ', row] : [row];
    }),
  );
}

/* What "Play" opens */
function playName() {
  const [last] = drafts();
  if (!last) return texts.game.page(nextIndex() + 1);
  if (last.id === null) return texts.game.shuffled;
  return dayOf(last.id) ? dayName(last.id) : texts.game.page(pageNumber(last.id));
}

function fill(id: string, ...parts: string[]) {
  parts.forEach((part, i) => {
    const element = $(id).children[i];
    if (element) element.textContent = part;
  });
}

const chapterName = (i: number) =>
  `${texts.start.chapter(i + 1)}: ${texts.start.chapters[i]?.name ?? ''}`;

/* A case file for each chapter. The tabs stay the same, so that none of them loses the focus. */
function drawTabs(shown: number) {
  const all = chapters(language);
  if ($('chapters').children.length !== all.length)
    $('chapters').replaceChildren(
      ...all.map((_, i) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.innerHTML = `<svg aria-hidden="true"><use href="#sign-${i + 1}" /></svg>${i + 1}`;
        tab.onclick = () => {
          chapter = i;
          drawPages();
        };
        return tab;
      }),
    );
  const solved = new Set(solvedPages());
  [...$('chapters').children].forEach((tab, i) => {
    const done = !!all[i]?.every(({ id }) => solved.has(id));
    tab.classList.toggle('solved', done);
    tab.setAttribute('aria-current', String(i === shown));
    tab.setAttribute('aria-label', chapterName(i) + (done ? `, ${texts.start.solved}` : ''));
  });
}

function drawPages() {
  const all = chapters(language);
  const shown = (chapter ??= chapterOf(nextIndex()));
  const pages = all[shown] ?? [];
  const first = all.slice(0, shown).flat().length;
  const inChapter = new Set(pages.map(({ id }) => id));
  const solved = solvedPages().filter((id) => inChapter.has(id));
  const best = bestResults();
  const isMaster = (id: string) => !!best.get(id)?.master;
  const begun = drafts().map(({ id }) => id);
  fill('play', begun.length ? texts.start.resume : texts.start.play, playName());
  $('progress').textContent = texts.start.progress(
    solved.length,
    pages.length,
    solved.filter(isMaster).length,
  );
  drawTabs(shown);
  $('chapter').textContent = chapterName(shown);
  $('rule').textContent = texts.start.chapters[shown]?.rule ?? '';
  $('stamp').hidden = solved.length < pages.length;
  const day = today();
  const stateOf = pageStates();
  const dayState = stateOf(day);
  $('daily').className = dayState;
  const date = dayOf(day);
  fill(
    'daily',
    texts.start.daily,
    String(date?.getDate() ?? ''),
    date?.toLocaleDateString(texts.locale, { month: 'long' }) ?? '',
  );
  $('daily').setAttribute('aria-label', texts.start.dailyState(dayName(day), dayState));
  const buttons = pages.map(({ id }, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const state = stateOf(id);
    button.className = `sheet ${state}`;
    button.textContent = String(first + i + 1);
    button.setAttribute('aria-label', texts.start.page(first + i + 1, state));
    button.onclick = () => openPage(first + i);
    return button;
  });
  if (begun.includes(null)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'resume-shuffled';
    button.className = 'begun';
    button.textContent = texts.game.shuffled;
    button.setAttribute('aria-label', texts.start.resumeShuffled);
    button.onclick = () => resumePage(null);
    buttons.push(button);
  }
  const shuffle = document.createElement('button');
  shuffle.type = 'button';
  shuffle.id = 'shuffle';
  shuffle.textContent = texts.start.shuffle;
  shuffle.onclick = shufflePage;
  $('sheets').replaceChildren(...buttons, shuffle);
}

function drawStart() {
  $('language', HTMLSelectElement).value = language;
  $('version').textContent = version && texts.start.version(version.slice(0, 4));
  drawTitle();
  drawPages();
  drawUnread();
}

fillLanguageMenu($('language', HTMLSelectElement), () => {
  chapter = null;
  drawStart();
});
prepareSchemeMenu($('scheme', HTMLSelectElement));
prepareGame();
prepareMagpie();
/* The page played last if it is not finished, otherwise the next one */
$('play').onclick = () => {
  const [last] = drafts();
  if (last) resumePage(last.id);
  else openPage(nextIndex());
};
/* The day may have changed since the start screen was drawn. */
$('daily').onclick = () => openDay(today());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !$('start').hidden) drawPages();
});
$('home').onclick = () => {
  /* Back to the chapter of the page that was open */
  const index = openIndex();
  if (index >= 0) chapter = chapterOf(index);
  drawStart();
  magpieReturns();
  show('start');
  $('play').focus({ preventScroll: true });
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro: softCapSplash.done.then(…). See the README of soft-cap-brand. */
