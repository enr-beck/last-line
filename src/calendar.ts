/* The calendar with all daily pages so far, month by month. */
import { dayId, FIRST_DAY, isPast } from './daily.ts';
import { dayName, openDay, pageStates } from './game.ts';
import { texts } from './i18n.ts';
import { $, show } from './view.ts';

/* The first of the month that is shown */
let month = new Date();

const firstOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1, 12);

function draw() {
  const now = new Date();
  const [year, index] = [month.getFullYear(), month.getMonth()];
  $('month').textContent = month.toLocaleDateString(texts.locale, {
    month: 'long',
    year: 'numeric',
  });
  /* The 1st of March 2027 is a Monday. */
  const names = Array.from({ length: 7 }, (_, i) => {
    const name = document.createElement('span');
    name.textContent = new Date(2027, 2, 1 + i).toLocaleDateString(texts.locale, {
      weekday: 'short',
    });
    name.setAttribute('aria-hidden', 'true');
    return name;
  });
  const stateOf = pageStates();
  const days = Array.from({ length: new Date(year, index + 1, 0).getDate() }, (_, i) => {
    const id = dayId(new Date(year, index, i + 1));
    const button = document.createElement('button');
    const state = stateOf(id);
    button.type = 'button';
    button.className = state;
    button.textContent = String(i + 1);
    button.disabled = !isPast(id, now);
    button.setAttribute('aria-label', texts.start.dailyState(dayName(id), state));
    if (id === dayId(now)) button.setAttribute('aria-current', 'date');
    button.onclick = () => openDay(id);
    return button;
  });
  const [first] = days;
  if (first) first.style.gridColumnStart = String(((month.getDay() + 6) % 7) + 1);
  $('days').replaceChildren(...names, ...days);
  $('earlier', HTMLButtonElement).disabled = month <= firstOf(FIRST_DAY);
  $('later', HTMLButtonElement).disabled = month >= firstOf(now);
}

function turn(by: number) {
  month = new Date(month.getFullYear(), month.getMonth() + by, 1, 12);
  draw();
  /* A disabled button would lose the focus */
  if ($('earlier', HTMLButtonElement).disabled) $('later').focus({ preventScroll: true });
  if ($('later', HTMLButtonElement).disabled) $('earlier').focus({ preventScroll: true });
}

function close() {
  show('start');
  $('open-calendar').focus({ preventScroll: true });
}

$('open-calendar').onclick = () => {
  month = firstOf(new Date());
  draw();
  show('calendar');
  $('calendar-back').focus({ preventScroll: true });
};
$('earlier').onclick = () => turn(-1);
$('later').onclick = () => turn(1);
$('calendar-back').onclick = close;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('calendar').hidden) close();
});
