# Phase 002 – Ready for the first testers

## Scope

The game is finished enough to be tried by people, but it is not published anywhere, forgets half finished pages, and gives testers no way to report a missing word.

- **Publishing:** on GitHub Pages, the own server can follow later
- **Half finished pages:** come back after leaving or reloading, fixed and shuffled ones
- **Missing words:** can be reported from the game
- **Testing:** a round on a real phone, then an invitation for testers

Out of scope: daily page, own server, sound.

## Decisions

- **One draft per fixed page, and one shuffled page:** kept separately for each language. A new shuffled page replaces the old one with its first letter, not when it is opened.
- **Drafts are checked against the rules when they are read:** a broken one is left out. A word that has left the list stays on its line, but the line is open again.
- **Reports go through the share menu of the device:** the tester sends a prepared text to Enrico. This needs no server and collects no data.

## Work packages

- [x] GitHub Pages switched on (Settings → Pages, only Enrico can do this) and the first build published
- [x] Half finished pages: `resume` and `toDraft` in `src/rules.ts`, saved in `src/game.ts`
- [x] Report a missing word: `sendReport` in `src/game.ts`
- [x] Pages 1 to 3 with more solutions, more words for five topics
- [ ] Round on a real phone
- [ ] Invitation for testers

## Status log

- 2026-12-30: Phase created. Half finished pages are kept, missing words can be reported.
- 2026-12-30: Published on GitHub Pages. Enrico found 8 solutions on page 2 too few. Spare letters matter more than words: 2 of them give about 13 solutions on a page with four lines, 4 give about 48. Pages 1 to 3 were drawn again with 4 or 5.
- 2026-12-30: Page 6 in German could only be finished with rare words, SITAR among them. `uncommon` in `src/words/` marks such words. Four fixed pages had no solution without them and were drawn again, the others have at least 4. Shuffled pages and hints also go by it.
- 2026-12-30: The first pages had the fewest solutions with common words (4 and 6). Enrico wanted more balanced pages, so pages 1 to 4 in German and 1 to 5 in English were drawn again. `npm test` now checks that the number of solutions falls from page to page.

## Open items

- Whether the pages feel as difficult as measured, a question for the testers.
