---
type: topic
id: deployment
title: Deployment and open work
updated: '2026-12-30'
sources: [docs/fork.md]
---
# Deployment and open work

## Layout (since 2026-12-23)
`main` deploys to `main/` and is served at `/`. Every other branch deploys to
`branch/<slug>/`. Branch `v1` holds the old UI, served at `/branch/v1/`.
Cloud Admin owns the infrastructure; see `docs/fork.md`.

## Open
- Branches `new-ui` and `new-ui-library` are merged into `main`. Delete them
  when the owner agrees (the delete removes their preview).
- Redo the product brief's gap analysis against the current app (v1 scope).
- Bug (P2): 7 Playwright journeys fail on hh-host-1 (leader-menu 1, paste-and-type 1,
  returning-visitor 5), and `check-runtime` reports 18 problems, first "timeout
  waiting for practice lesson text". Seen on 528489cc, cause unknown. Until fixed,
  a full local run cannot be green.
- Feature (P3): after a random draw or chapter jump there is no passage history, so
  Previous/Next is worked around in `packages/static-site/lib/next/WritingCard.tsx`
  (covered by `home.spec`). Proper fix: the book exposes the neighbours of a
  position. Keep the workaround until the lesson concept is decided.

## Setting up on a new machine
- Tasks live in a local beads database that is not pushed; the list above is the
  copy of the open ones as of 2026-12-30.
- `.cl9/`, `.claude/` and any `.env` are local and not in Git.
- Pushing needs a deploy key with write access to this repo.
- Unit tests: `npm run compile && npm run build`, then
  `env DATABASE_CLIENT=sqlite npm test`.
- Journeys: `npx playwright install chromium`, then in `packages/static-site`
  `npm run build-static && npm run e2e`. For `check-runtime` set `CHROME_PATH` to
  the system Chromium.
