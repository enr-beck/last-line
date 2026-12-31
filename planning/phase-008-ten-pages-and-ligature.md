# Phase 008 – Ten pages per chapter, and chapter 5: the ligature

## Scope

With six pages, a chapter was over as soon as its rule had sunk in. Ten pages get harder more gently.

- **Chapters 1 to 4:** ten pages each instead of six, all of them new
- **Chapter 5, the ligature:** two letters like CH are cast in one piece and only go into a word side by side

Out of scope: ligatures on shuffled and daily pages, more than one on a page.

## Decisions

- **All pages are new:** Enrico said on 2026-12-31 that pages solved so far do not matter. The new pages have new ids, so everybody starts from the beginning in the chapters. Daily pages and their results stay.
- **One ligature per page, a different one now and then:** each language has its own list in `src/words/`, chosen by how many common words have the pair.
- **No page works out without the ligature,** and as two single letters it would allow more solutions. `npm test` checks both. That is rare, so this chapter starts with fewer solutions than the others.
- **More than one common word can take it,** so that it does not give the answer away.
- **The ligature steps in by itself,** like the blank: whoever types C and H gets the piece, and if there is no single C left, C alone already brings it. There is a compartment to tap, too.
- **Nothing extra is saved:** the first line with both letters side by side has the ligature. Which one it is makes no difference to what is left.

## Work packages

- [x] Rules in `src/rules.ts`, checked in `tests/check.ts`
- [x] Pages in `src/pages.ts`, search in `scripts/pages.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`
- [x] Both changelogs, texts for softcapgames.com
- [x] `README.md` still right

## Status log

- 2026-12-31: Phase created and all work packages done.

## Open items

- Whether the ligature is fun: Enrico tries it.
