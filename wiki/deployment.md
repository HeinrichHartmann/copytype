---
type: topic
id: deployment
title: Deployment and open work
updated: '2026-12-25'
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
- Open bugs are not tracked anywhere yet.
