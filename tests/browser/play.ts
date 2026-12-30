/* Plays on the page, with the keyboard or by tapping the letters. */
import type { Page } from '@playwright/test';
import type { LanguageId } from '../../src/lang/index.ts';
import { allPages } from '../../src/pages.ts';
import { count, solve } from '../../src/rules.ts';
import { WORDS } from '../../src/words/index.ts';

export const compartment = (page: Page, letter: string) =>
  page.locator(`#case [data-letter="${letter}"]`);

export async function tap(page: Page, text: string) {
  for (const letter of text) await compartment(page, letter).click();
}

/* Playwright has only an American keyboard, all other letters are tapped. */
export async function type(page: Page, text: string) {
  for (const letter of text)
    if (/[A-Z]/.test(letter)) await page.keyboard.press(letter.toLowerCase());
    else await tap(page, letter);
}

/* The words of a solution, from the first to the last line */
export function solutionOf(language: LanguageId, index: number): string[] {
  const { topics, letters } = allPages(language)[index]!;
  const [solution] = solve(WORDS[language], topics, count([letters]), 1);
  return topics.map((topic) => solution![topic]!);
}

/* Sets all lines of the fixed page that is open */
export async function play(page: Page, language: LanguageId, index: number, how = type) {
  for (const word of solutionOf(language, index)) {
    await how(page, word);
    if (how === tap) await page.locator('#set').click();
    else await page.keyboard.press('Enter');
  }
}
