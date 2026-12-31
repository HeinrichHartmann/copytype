# AGENTS.md

This file provides guidance to coding agents (Claude, Codex, etc) when working with code in this repository.

## Purpose

This repository is **Copytype**, a family-friendly fork of keybr.com: a calm typing practice in
which you copy meaningful texts, deployed as plain static files. See `README.md`,
`docs/product-brief.md` (draft) and `packages/static-site/README.md`. The sections on upstream
keybr.com below still describe the code base Copytype is built on.

## How to work here

- Tasks are in beads (`bd ready`), lasting knowledge is in `wiki/`.
- Copytype's own app is `packages/static-site`; `docs/fork.md` lists what differs from upstream.
- Commands, tests and screenshots: see the next two sections.

## Rules

- The master session owns this project and is trusted to keep this file up to date.
- The only user for now is the owner. No promises to others yet, but work like a professional:
  releases, testing, good citizenship.
- When a request from the owner is clear, implement it and release it directly to `main`, without
  asking for further approval. Fan out to subagents where useful.
- A release is a push to `main`. Every push of any branch deploys publicly
  (`.github/workflows/deploy.yml`).
- Keep merging upstream cheap: add new files rather than editing upstream files, and record
  differences in `docs/fork.md`.

## Testing and releasing

- Test here first: unit tests and the Chromium journeys both run on this machine.
- While developing, run only the relevant tests (see "Seeing UI changes and tests"). For UI
  changes, look at screenshots before releasing.
- After a release, check that the deploy succeeded and that the live site shows the change.
- GitHub CI may be used deliberately. The owner's budget for it is about 20 EUR, so avoid useless
  runs; add `[skip ci]` to commits that only change documentation.

## What this is

keybr.com is a NodeJS/React web app that teaches touch typing by generating lessons targeting a
user's weakest keys. It's an npm workspaces monorepo built with `lage` as the
task runner across ~75 packages under `packages/*`.

## Common commands

Run from the repo root unless noted otherwise.

```shell
npm install                          # installs deps, then runs husky + patch-package via postinstall
npm run compile                      # tsc across all packages (via lage, incremental)
npm run build-dev                    # webpack dev build
npm run build                        # webpack production build
npm test                             # runs every package's `test` script via lage (defaults to MySQL, see below)
npm run lint                         # eslint over the whole repo
npm run lint-fix
npm run stylelint                    # stylelint over *.less/*.css
npm run format                       # prettier --write
npm start                            # starts the server (root/index.js), needs compile+build first
npm run watch                        # webpack --watch, run alongside `npm start` for live rebuilds
```

Config comes from `.env` (or a global `/etc/keybr/env`) copied from `.env.example`. The default
`DATABASE_CLIENT=sqlite` is enough for local dev; `./packages/devenv/lib/initdb.ts` seeds example
users/tables on first run.

By default, tests that touch the database (`@keybr/database` and its dependents, e.g.
`@keybr/server`) run against MySQL, which may not be running locally. The fastest way to run tests
is to point them at an in-memory sqlite database instead:

```shell
env DATABASE_CLIENT=sqlite npm test
```

Some of these packages also expose a `fast-test` script that already sets `DATABASE_CLIENT=sqlite`
for you — check `packages/<name>/package.json` first.

### Running a single package or test

Each package has its own `compile`/`test` scripts (see `packages/<name>/package.json`). Tests run
on Node's built-in test runner via the repo's own `tstest` wrapper (`packages/tsl/tstest`), not
Jest/Vitest:

```shell
cd packages/keybr-lesson
npx tstest --test 'lib/**/*.test.{ts,tsx}'      # all tests in this package
npx tstest --test lib/some/File.test.ts          # a single test file
```

Some packages need extra environment setup, loaded via `--import`, e.g. React/DOM-dependent
packages add `--import=@keybr/test-env-bundler` and/or `--import=@keybr/test-env-browser`, and
`@keybr/server` adds `--import=@keybr/test-env-server` (see that package's `test`/`fast-test`
scripts). Copy the exact `test` script from the target package's `package.json` rather than
guessing the imports.

To run compile/test for one package (with its dependency graph) instead of the whole repo, use
lage's scoping, e.g. `npx lage test --scope @keybr/lesson`.

### Seeing UI changes and tests

During feature work run only the most relevant tests (the unit test files and,
if needed, the one Playwright journey for the change). Never run the full
suite or all journeys while developing; they are slow. To check visuals, take
screenshots of the affected screens and look at them. The full journey gallery
(`npm run gallery`, `gh workflow run pages.yml`) is for release reviews. See
`packages/static-site/README.md`.

## Architecture

### Workspace layout

- `packages/keybr-*` — shared library packages (`@keybr/foo`), each with `lib/` source,
  `tsconfig.json`, and its own `package.json` declaring intra-repo deps via `"@keybr/x": "*"`.
  Compiled output/types land in `.types/` (gitignored).
- `packages/page-*` — one package per top-level app section (`page-practice`, `page-profile`,
  `page-account`, `page-multiplayer`, `page-highscores`, `page-help`, `page-static`,
  `page-typing-test`, `page-layouts`). Each is UI-only React code for that section.
- `packages/keybr-pages-shared`, `keybr-pages-browser`, `keybr-pages-server` — the three
  compose the page-* packages into the actual app:
  - `pages-shared` — code shared between browser and server (route table `pages.ts`, root layout,
    shared components).
  - `pages-browser` — the client entry point (`entry.ts`/`App.tsx`), assembles all `page-*`
    packages into the SPA, handles routing/navigation chrome.
  - `pages-server` — SSR-side rendering of the shell around the same route table.
- `packages/server` — the Fastr-based (`@fastr/*`) HTTP server: routing, sessions, DB access,
  OAuth, multiplayer websocket server, third-party integrations (Paddle payments). `root/index.js`
  is the actual process entrypoint that requires `_config.js` then the compiled server.
- `root/` — the bundled output of both the server backend (compiled from `packages/server`) and
  the browser frontend (webpack output from `packages/keybr-pages-browser`). This is the unit of
  distribution: it is self-sufficient, has no external dependency on the rest of the repo or on
  `node_modules` outside itself, and is what gets deployed/run in production (`npm start` /
  `npm run start-docker` both run `root/index.js`).
- `packages/server-cli` — CLI utilities for server operations.
- `packages/keybr-lesson`, `keybr-phonetic-model*`, `keybr-textinput*`, `keybr-result*` — the core
  typing-lesson domain logic: lesson generation from weak-key statistics, keystroke capture and
  scoring, per-user result history/persistence.
- `packages/keybr-database`, `keybr-settings-database`, `keybr-result-userdata` — persistence
  layer, built on `knex`/`objection`.
- `packages/keybr-content*`, `keybr-lang`, `keybr-phonetic-model*` — per-language lesson content
  (books, quotes, word lists) and language-specific phonetic models used to generate lessons.
- `packages/keybr-multiplayer-*` — real-time multiplayer typing races (shared protocol, server,
  UI).
- `packages/tsl` — the in-house TypeScript loader/test runner (`tsnode`, `tstest`) used by every
  package's `compile`/`test` scripts instead of ts-node/Jest.
- `packages/test-env-*` — shared test setup packages (`--import`ed by `tstest`, see above).
- `scripts/` — repo maintenance scripts (translation extraction, config lint), run via
  `node scripts/<name>.js`.

### Build/task pipeline

`lage.config.js` defines the pipeline: `compile` depends on `^compile` (upstream packages compile
first) and `test` depends on `^test`. `npm run compile`/`npm test` at the root fan out through this
graph with caching; use `--no-cache` (already default in the root scripts) when you need a clean
run.

Webpack (`webpack.config.js`) bundles the browser entry from `keybr-pages-browser` for `npm run
build`/`build-dev`/`watch`; `webpack-manifest.js` wires the resulting asset manifest into the
server for SSR.

### i18n

UI strings go through `react-intl`; `npm run translate` (`scripts/translate.js`) drives
`@formatjs` extraction/compilation. Per-language word lists live under `keybr-content-words` and
similar content packages — see `docs/custom_language.md` for adding a new language and
`docs/custom_keyboard.md` for adding a keyboard layout.

### Linting conventions

- ESLint (`eslint.config.js`) enforces `simple-import-sort`, a custom `@keybr/scripts` eslint
  plugin, and `formatjs` message lint, on top of `typescript-eslint` + `react`/`react-hooks`
  recommended configs. `packages/server/**` and `*.test.{ts,tsx}` are exempted from the
  `react-hooks` ruleset.
- Pre-commit (`husky` + `lint-staged`) runs `prettier --write` + `eslint --fix` on staged
  `js/ts/tsx`, and `prettier --write` + `stylelint --fix` on staged `less/css`.

This project is managed via cl9 (agentic workflow federation); for details see @.cl9/AGENTS.md

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:46cd31e7 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   bd dolt push
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

<!-- BEGIN BEADS CODEX SETUP: generated by bd setup codex -->
## Beads Issue Tracker

Use Beads (`bd`) for durable task tracking in repositories that include it. Use the `beads` skill at `.agents/skills/beads/SKILL.md` (project install) or `~/.agents/skills/beads/SKILL.md` (global install) for Beads workflow guidance, then use the `bd` CLI for issue operations.

### Quick Reference

```bash
bd ready                # Find available work
bd show <id>            # View issue details
bd update <id> --claim  # Claim work
bd close <id>           # Complete work
bd prime                # Refresh Beads context
```

### Rules

- Use `bd` for all task tracking; do not create markdown TODO lists.
- Run `bd prime` when Beads context is missing or stale. Codex 0.129.0+ can load Beads context automatically through native hooks; use `/hooks` to inspect or toggle them.
- Keep persistent project memory in Beads via `bd remember`; do not create ad hoc memory files.

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.
<!-- END BEADS CODEX SETUP -->
