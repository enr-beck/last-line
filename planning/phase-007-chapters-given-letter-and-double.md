# Phase 007 – Chapters 3 and 4: a given letter and a double topic

## Scope

Chapter 2 showed how a chapter with a rule of its own works. Two more follow, each with one new rule.

- **Chapter 3, the given letter:** in one line, the word must have a certain letter in a certain place
- **Chapter 4, the double:** one topic is there twice and needs two different words
- **Pages:** six per chapter and language, numbered 13 to 24

Out of scope: these rules on shuffled and daily pages, and more than one rule on a page.

## Decisions

- **Built before there was feedback on chapter 2:** Enrico asked for more chapters on 2026-12-30.
- **The given letter is typed like all others** and comes from the type case. If it were already there, nobody could tell whether typing it again means a second one, as in TEE. Any other letter in its place is refused at once.
- **Empty frames show the place** until the letter is typed, so that nobody has to count.
- **Never the first letter:** the hint already gives that one away.
- **The given letter rules out at least half of the common words** that would fit its line. `npm test` checks that each page has more solutions without it.
- **The same two words the other way round count as one solution,** otherwise the game would report twice as many as there are.
- **A solution is a list of words, one per line,** because a topic no longer names just one line.

## Work packages

- [x] Rules in `src/rules.ts`, checked in `tests/check.ts`
- [x] Pages in `src/pages.ts`, search in `scripts/pages.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`, one test per chapter, because all pages in one took too long
- [x] Both changelogs, texts for softcapgames.com
- [x] `README.md` still right

## Status log

- 2026-12-30: Phase created and all work packages done.

## Open items

- Whether the rules of chapters 2 to 4 are fun: Enrico tries them.
