# Phase 003 – Masterpiece

## Scope

A solved page gives no reason to open it again. With a second goal, all pages that exist can be played for longer.

- **Goal:** leave as few letters over as possible, on fixed and shuffled pages
- **Result:** the best one is kept for each fixed page, the start screen marks masterpieces
- **Help:** “Can this still work out?” also tells whether a masterpiece is still possible

Out of scope: daily page, sharing a result, chapters.

## Decisions

- **The goal is the best result with common words:** otherwise, somebody would have to know rare words. With them, some pages allow even fewer letters.
- **The goal is calculated, not written down:** new words can therefore change it. A masterpiece stays one, because it is saved as such.
- **Pages solved before stay solved:** they just have no result yet.
- **No result for shuffled pages:** they do not come back, so only the message at the end mentions the masterpiece.

## Work packages

- [x] `goal`, `masterpieceLeft` and `readBest` in `src/rules.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`
- [x] Both changelogs, texts for softcapgames.com
- [x] `README.md` still right

## Status log

- 2026-12-30: Phase created and all work packages done.

## Open items

- Whether players notice the goal and like it, a question for the testers.
