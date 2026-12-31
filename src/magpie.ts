/* The thief on the start screen. It sits behind the page of the day and flies away with the E when it is tapped. */
import { $ } from './view.ts';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

function gone() {
  /* A hidden button would lose the focus */
  if (document.activeElement === $('magpie')) $('play').focus({ preventScroll: true });
  $('magpie').hidden = true;
}

/* It is back whenever the start screen is opened again. */
export function magpieReturns() {
  $('magpie').classList.remove('away');
  $('magpie').hidden = false;
}

export function prepareMagpie() {
  $('magpie').onclick = () => {
    if (calm.matches) gone();
    else $('magpie').classList.add('away');
  };
  /* The wings have an animation, too */
  $('magpie').onanimationend = (e) => {
    if (e.target === $('magpie')) gone();
  };
}
