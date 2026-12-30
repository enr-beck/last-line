# Phase 004 – Daily page

## Scope

After the six pages, there is no reason to come back tomorrow and nothing to compare with others.

- **Page of the day:** a new one every midnight, the same for everyone in the same language
- **Sharing:** the date and the letters left over, through the share menu of the device

Out of scope: days in a row, a calendar of missed days, a ranking.

## Decisions

- **Written down for a year, not made from the date:** otherwise every new word would change the pages, and players with different versions would get different ones. All of them together are about 12 kB compressed.
- **After a year it starts again:** nobody has to add pages.
- **The day of the player counts:** the page changes at their own midnight. The one of yesterday can still be finished if it was begun.
- **About as difficult as the fixed pages 3 to 5:** at least 8 solutions with common words, and at most two topics from the day before.
- **The shared text names no words,** and its link leads to wherever this game is played.

## Work packages

- [x] `scripts/daily.ts`, `src/daily-pages.ts` and `src/daily.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`
- [x] Both changelogs, texts for softcapgames.com
- [x] `README.md` still right

## Status log

- 2026-12-30: Phase created and all work packages done.

## Open items

- None.
