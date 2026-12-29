# Prototype

The first playable version: 6 fixed pages, and endless new ones. German only. It is one page without a build, open `index.html` in a browser. It was made to try the idea, so it does not follow the rules in `CLAUDE.md` and is not part of the build, the linting or the formatting.

`check.cjs` solves every page and counts how many first words lead to a dead end:

```bash
node planning/prototype/check.cjs planning/prototype/index.html
```
