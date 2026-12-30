/* Light or dark: until one is chosen in the game, the device decides. */
import { load, save } from './store.ts';

/* src/style.css has the colours for both. Anything else that is saved counts as no choice. */
function use(scheme: unknown) {
  const chosen = scheme === 'light' || scheme === 'dark' ? scheme : 'auto';
  document.documentElement.dataset.scheme = chosen;
  return chosen;
}

export function prepareSchemeMenu(menu: HTMLSelectElement) {
  menu.value = use(load('scheme'));
  menu.onchange = () => save('scheme', use(menu.value));
}
