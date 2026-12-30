# Phase 005 – Chapter 2 with a blank

## Scope

All pages follow the same rule, only tighter. Chapters bring one new rule each, and chapter 2 is the first to try that.

- **Blank:** one letter without a face that stands for any other
- **Pages:** six more per language, numbered 7 to 12
- **Start screen:** turns from chapter to chapter

Out of scope: chapters 3 and 4, blanks on shuffled and daily pages.

## Decisions

- **The blank steps in by itself:** whoever types a letter that is used up or missing gets the blank for it. Choosing a letter in a second step would only slow down playing.
- **Nothing extra is saved:** which letter the blank stands for follows from the letters that are used, so drafts look the same as before. If a real letter gets free, the blank is free again.
- **No page works out without the blank:** otherwise, nobody would notice it. `npm test` checks this.
- **All chapters are open from the start,** so that nobody gets stuck on a page.
- **More dead ends than in chapter 1:** the blank lets many more words fit, but few of them work out. The number of solutions falls just as evenly.

## Work packages

- [x] `BLANK` and `blanks` in `src/rules.ts`, pages in `src/pages.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`
- [x] Both changelogs, texts for softcapgames.com
- [x] `README.md` still right

## Status log

- 2026-12-30: Phase created and all work packages done.

## Open items

- Whether the rule is fun: Enrico tries it before the next chapter is built.
