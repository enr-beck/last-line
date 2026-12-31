# Who Took the E?

[![CI](https://github.com/enr-beck/who-took-the-e/actions/workflows/ci.yml/badge.svg)](https://github.com/enr-beck/who-took-the-e/actions/workflows/ci.yml)

A word game in a printing workshop. Find a word for every topic, but all lines are set from the same type case, and it only has a few of each letter. Whoever wastes the E early cannot finish the last line. The German title is *Wer hat das E?*.

**[Play it in your browser](https://who-took-the-e.softcapgames.com/)**

There are five chapters of ten fixed pages each that get harder step by step, from the second chapter on with a rule of their own, and a new page for everyone every day. After that, the game shuffles as many more as you like.

It is available in English and German, each with its own words and pages, and starts in the preferred language of your browser. It can be installed as an app and then also runs without a network.

## Development

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the game into `dist`, and the way there from the old address into `dist-move` |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types, also of the tests and of the service worker |
| `npm test` | Checks rules, words, texts and both changelogs, solves all fixed pages, and compares names that have to match in several files |
| `npm run test:browser` | Builds the game and plays it in a browser, on desktop and phone size (once before: `npx playwright install chromium`) |
| `npm run test:deploy` | Checks publishing on the server, also with Caddy if `CADDY` is the path to it. Needs Linux |
| `npm run icons` | Draws the app icons again from `scripts/icon.svg` |
| `npm run pages` | Looks for new fixed pages, see below. `npm run pages en` does so for one language, `npm run pages en 9` for one page, counted through all chapters. Can take several minutes for each page |
| `npm run daily` | Makes the daily pages for a year again. Replaces all of them, also the one of today, so only do it if words were removed |
| `npm run website` | Puts texts and pictures for softcapgames.com into `dist`, after `npm run build` |
| `npm run format` | Formats the code |

Every push is checked. On `main`, the checked build is then published, see [Publishing](#publishing). The page of the run on GitHub shows the results of the browser tests, with the errors of failed ones, and what was published. The conventions for branches, names and the changelog are in [CLAUDE.md](CLAUDE.md).

| File | Content |
|---|---|
| `src/index.html`, `src/style.css` | The page and all colours, for light and dark |
| `src/main.ts` | Start screen with the chapters and their pages, and entry point |
| `src/magpie.ts` | The thief on the start screen |
| `src/art/` | Textures for paper, ink and chalk, and the footprint, used by `src/style.css` |
| `src/rules.ts` | The rules, the solver and the generator for new pages |
| `src/words/` | The words for each topic, one file per language |
| `src/pages.ts`, `scripts/pages.ts` | The fixed pages, and the search for them |
| `src/daily.ts`, `src/daily-pages.ts`, `scripts/daily.ts` | The page of the day, the pages for a year, and how they are made |
| `src/calendar.ts` | The calendar with the daily pages so far |
| `src/game.ts` | The game on the page with all input |
| `src/lang/`, `src/i18n.ts` | All texts, one file per language, and the choice of language |
| `src/view.ts` | Finds elements of the page, and switches between its views |
| `src/scheme.ts` | The choice between light and dark |
| `src/store.ts` | What the browser remembers |
| `src/changelog.ts`, `src/whats-new.ts` | Reads the changelog, and shows it under “What’s new?” |
| `src/pwa.ts`, `src/service-worker.ts` | Installable app, offline copy and notice about new versions |
| `src/address.ts` | Address of the game, imprint and privacy notice |
| `src/move/`, `src/transfer.ts`, `src/arrival.ts` | What the old address shows, and how the progress gets to the new one |
| `public/softcap-splash.js` | The intro of Soft Cap Games, an unchanged copy from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand) |
| `scripts/website.ts`, `scripts/website-texts.ts` | Pictures and texts for the page about the game on softcapgames.com |
| `scripts/website-reminder.ts` | Reminds of these texts in pull requests that bring something new |
| `deploy/` | Setup of the server, and publishing there |
| `planning/` | Goal and phases, backlog, known problems of the environment |
| `planning/prototype/` | The first playable version, a single page in German, and the check of its levels |

**Adding words:** add them to their topic in `src/words/`, in capital letters without spaces and hyphens. Words that many players would not think of also go under `uncommon` in the same file: they count, but every page can be solved without them, and hints avoid them. More words make a page easier or more difficult. If `npm test` then reports that the fixed pages no longer get more difficult one by one, or that the number of solutions no longer falls from page to page, take another page from `npm run pages`, with a new `id`.

**Adding a language:** copy `src/lang/en.ts`, translate it, add a manifest in `public`, and add the language in `src/lang/index.ts`. It also needs its own words in `src/words/` and its own pages in `src/pages.ts`. The type check and `npm test` report anything missing. “What’s new?” then shows the English changelog.

**TypeScript twice:** `tsc` is TypeScript 7 (`@typescript/native`). ESLint cannot use it yet, so the package `typescript` is version 6. Once typescript-eslint supports version 7, one of them is enough.

## Publishing

Along with the game, CI publishes `website/`: texts, pictures and highlights for the page about the game on [softcapgames.com](https://www.softcapgames.com/), which fetches them every night. With the secret `WEBSITE_TOKEN`, CI also starts that right after publishing, see [there](https://github.com/enr-beck/softcapgames-website#pages-of-the-games).

**GitHub Pages:** switch it on once, under Settings → Pages → Source: GitHub Actions, or with

```bash
gh api -X POST repos/enr-beck/who-took-the-e/pages -f build_type=workflow
```

It now only shows the way to the new address, see `MOVED` below. Without `MOVED`, the game itself is at <https://enr-beck.github.io/who-took-the-e/>. A private repository needs a paid plan for this.

**Own server:** the game runs at <https://who-took-the-e.softcapgames.com/>, behind the Caddy of [quadrant-reign](https://github.com/enr-beck/quadrant-reign). With `MOVED`, the old address <https://enr-beck.github.io/who-took-the-e/> forwards browsers there and takes the progress along. The installed app of the old address explains the move instead. Setting it up, once:

1. **DNS:** `who-took-the-e.softcapgames.com` gets an A record with the address of the server.
2. **Server:** the key belongs only to GitHub Actions and may only publish this game.

   ```bash
   ssh-keygen -t ed25519 -N "" -C who-took-the-e-deploy -f deploy_key
   scp deploy/setup.sh root@<server>:/root/who-took-the-e-setup.sh
   scp deploy_key.pub root@<server>:/root/who-took-the-e_deploy_key.pub
   ssh root@<server> bash /root/who-took-the-e-setup.sh /root/who-took-the-e_deploy_key.pub
   ```

3. **GitHub**, under Settings → Secrets and variables → Actions:

   | Name | Kind | Content |
   |---|---|---|
   | `GAME_HOST` | variable | address of the server |
   | `GAME_SSH_KEY` | secret | content of `deploy_key`, delete the file afterwards |
   | `GAME_KNOWN_HOSTS` | secret | output of `ssh-keyscan -t ed25519 <server>`; compare the fingerprint with the known one first |
   | `MOVED` | variable | `true` as soon as the game works at the new address and softcapgames.com links to it. Until then, the game also stays at the old address |

4. Actions → CI → Run workflow, after each change to these settings.

After a change to `deploy/setup.sh`, copy it to the server and run it there again with the same public key.
