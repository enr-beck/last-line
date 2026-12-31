# Plan

## Goal

A word game for people who like crosswords and word puzzles. Every topic needs a word, and all words share one small stock of letters. The fun is in planning ahead: the first word that comes to mind is often the one that ruins the last line.

## Decisions

- **Name:** the game was called “Last Line” until version 0.1.12. Other games already had that name, one of them on Steam.
- **Fixed word lists per topic:** the game can only judge words it knows, and with fixed lists it can also tell whether a page can still be finished.
- **Every page has a solution with common words:** pages are made from a hidden solution plus a few spare letters. Rare words like SITAR count, but nobody has to know them.
- **Difficulty:** measured as the share of possible first words that lead to a dead end, from about a fifth on the first page to about three quarters on the last. The number of solutions falls evenly at the same time, from more than 80 to less than 20, and so does the number of those with common words, from more than 40 to about 5. Later chapters start a little more difficult, and with a ligature there are fewer solutions from the start.

## Roadmap

Enrico chose all three on 2026-12-30, for the third one only chapter 2 at first and chapters 3 and 4 later that day. Each can be played on its own:

1. **Masterpiece** → Phase 003: a second goal on every page
2. **Daily page** → Phase 004
3. **Chapters** with a rule of their own: chapter 2 → Phase 005, chapters 3 and 4 → Phase 007, ten pages each and chapter 5 → Phase 008

## Phase index

One file per phase, created with the skill `new-phase`. Small changes need none.

| No. | File | Goal | Status |
|---|---|---|---|
| 001 | [phase-001-prototype-into-src.md](phase-001-prototype-into-src.md) | Last Line replaces the example game | done |
| 002 | [phase-002-ready-for-testers.md](phase-002-ready-for-testers.md) | The first testers can play it and report back | in progress |
| 003 | [phase-003-masterpiece.md](phase-003-masterpiece.md) | Every page has a second goal | done |
| 004 | [phase-004-daily-page.md](phase-004-daily-page.md) | A new page every day, with a result to share | done |
| 005 | [phase-005-chapter-blank.md](phase-005-chapter-blank.md) | Chapter 2 with a blank | done |
| 006 | [phase-006-type-and-print.md](phase-006-type-and-print.md) | The look of a type case and of print | in progress |
| 007 | [phase-007-chapters-given-letter-and-double.md](phase-007-chapters-given-letter-and-double.md) | Chapter 3 with a given letter, chapter 4 with a topic that comes twice | in progress |
| 008 | [phase-008-ten-pages-and-ligature.md](phase-008-ten-pages-and-ligature.md) | Ten pages per chapter, and chapter 5 with two letters cast in one piece | in progress |
| 009 | [phase-009-theft-of-the-e.md](phase-009-theft-of-the-e.md) | The name of the game becomes a small crime story | in progress |
