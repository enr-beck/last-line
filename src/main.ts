import { drafts, openPage, prepareGame, resumePage, shufflePage, solvedPages } from './game.ts';
import { chosenLanguage, fillLanguageMenu, language, texts, useLanguage } from './i18n.ts';
import { PAGES } from './pages.ts';
import { startServiceWorker, version } from './pwa.ts';
import { $, show } from './view.ts';
import { drawUnread } from './whats-new.ts';

function drawPages() {
  const pages = PAGES[language];
  const solved = solvedPages();
  const begun = drafts().map(({ id }) => id);
  $('play').textContent = begun.length ? texts.start.resume : texts.start.play;
  $('progress').textContent = texts.start.progress(solved.length, pages.length);
  const buttons = pages.map(({ id }, i) => {
    const button = document.createElement('button');
    const done = solved.includes(id);
    button.type = 'button';
    const open = begun.includes(id);
    button.className = open ? 'begun' : done ? 'done' : '';
    button.textContent = String(i + 1);
    button.setAttribute(
      'aria-label',
      texts.start.page(i + 1, open ? 'begun' : done ? 'solved' : 'new'),
    );
    button.onclick = () => openPage(i);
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

fillLanguageMenu($('language', HTMLSelectElement), drawStart);
prepareGame();
/* The page played last if it is not finished, otherwise the first unsolved page, or the first one if all are solved */
$('play').onclick = () => {
  const [last] = drafts();
  if (last) {
    resumePage(last.id);
    return;
  }
  const solved = solvedPages();
  const unsolved = PAGES[language].findIndex(({ id }) => !solved.includes(id));
  openPage(Math.max(0, unsolved));
};
$('home').onclick = () => {
  drawStart();
  show('start');
  $('play').focus({ preventScroll: true });
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro: softCapSplash.done.then(…). See the README of soft-cap-brand. */
