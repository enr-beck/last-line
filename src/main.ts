import './calendar.ts';
import {
  bestResults,
  dayName,
  drafts,
  openDay,
  openIndex,
  openPage,
  pageStates,
  prepareGame,
  resumePage,
  shufflePage,
  solvedPages,
  today,
} from './game.ts';
import { chosenLanguage, fillLanguageMenu, language, texts, useLanguage } from './i18n.ts';
import { allPages, chapters } from './pages.ts';
import { startServiceWorker, version } from './pwa.ts';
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
  $('play').textContent = begun.length ? texts.start.resume : texts.start.play;
  $('progress').textContent = texts.start.progress(
    solved.length,
    pages.length,
    solved.filter(isMaster).length,
  );
  $('chapter').textContent = texts.start.chapter(shown + 1);
  $('rule').textContent = texts.start.rules[shown] ?? '';
  $('previous-chapter', HTMLButtonElement).disabled = !shown;
  $('next-chapter', HTMLButtonElement).disabled = shown === all.length - 1;
  const day = today();
  const stateOf = pageStates();
  const dayState = stateOf(day);
  $('daily').className = dayState;
  $('daily').textContent = texts.start.daily(dayName(day));
  $('daily').setAttribute('aria-label', texts.start.dailyState(dayName(day), dayState));
  const buttons = pages.map(({ id }, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const state = stateOf(id);
    button.className = state;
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
  drawPages();
  drawUnread();
}

fillLanguageMenu($('language', HTMLSelectElement), () => {
  chapter = null;
  drawStart();
});
prepareGame();
/* The page played last if it is not finished, otherwise the next one */
$('play').onclick = () => {
  const [last] = drafts();
  if (last) resumePage(last.id);
  else openPage(nextIndex());
};
function turn(by: number) {
  chapter = (chapter ?? 0) + by;
  drawPages();
  /* A disabled button would lose the focus */
  if ($('previous-chapter', HTMLButtonElement).disabled) $('next-chapter').focus();
  if ($('next-chapter', HTMLButtonElement).disabled) $('previous-chapter').focus();
}
$('previous-chapter').onclick = () => turn(-1);
$('next-chapter').onclick = () => turn(1);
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
  show('start');
  $('play').focus({ preventScroll: true });
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro: softCapSplash.done.then(…). See the README of soft-cap-brand. */
