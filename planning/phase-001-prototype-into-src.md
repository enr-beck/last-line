# Phase 001 – Last Line replaces the example game

## Scope

`src/` still contains the example game of the template, and Last Line only exists as a prototype on a single page, in German only. After this phase, the app is Last Line.

- **Rules, solver and page generator:** as in the prototype, without texts and without the page
- **Words:** a list per topic for German and for English, both with fixed pages of their own
- **View:** six fixed pages, “Shuffle”, lines, type case, “Can this still work out?” and hint, in both languages, for light and dark
- **Tests:** all fixed pages are solved, by the solver and in the browser

Out of scope: daily page, saving a half finished page, sound, tests on real phones.

## Decisions

- **English pages are not translations:** the topics are the same in both languages, but the words, and therefore the pages, are not.
- **Fixed pages are saved as topics and letters, not as a number for the generator:** otherwise every new word in a list would turn them into other pages. New words can still change how difficult they are, `npm test` notices that.
- **Each fixed page has a name in the code (`id`):** solved pages are saved under it, separately for each language. A page that is drawn again gets a new one.
- **Fonts of the prototype:** Alfa Slab One and Zilla Slab instead of Fredoka, they make up most of the look of a printing workshop.
- **Empty compartments can still be tapped:** the game then says that the letter is used up. In the prototype, they did nothing.
- **A finished page stays finished:** in the prototype, “Delete” opened it again. Now only “Start over” does.

## Work packages

- [x] Rules in `src/rules.ts`, words in `src/words/`, checked in `tests/check.ts`
- [x] Fixed pages in `src/pages.ts`, found with `scripts/pages.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`
- [x] Both changelogs
- [x] `README.md` still right

## Status log

- 2026-12-29: Phase created.
- 2026-12-29: All work packages done. The German lists grew from 885 to about 1400 words, so all fixed pages were drawn again. The share of first words that are dead ends rises from 33 to 76 % in German and from 32 to 78 % in English. `npm test` is fine, 34 browser tests pass on desktop and phone size.

## Open items

- Only tried in a browser window of phone size, not on a real phone, see the backlog.
- Whether the pages feel as difficult as measured has to be tried by people.
