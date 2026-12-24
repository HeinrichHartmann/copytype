---
title: Copytype status
date: 2026-12-24
---

# Copytype

A mindful copy-typing practice: type the texts you love, a verse at a time.

- A fork of keybr.com, static files only, no accounts or backend
- Live: copytype.heinrichhartmann.com

---

# Since 2026-12-16

- Renamed the fork to Copytype, with a product brief and wireframes
- Added Home: a typeable greeting, pastes, suggestions and a library
- Built the writing desk (`writing-ui`): Linen, Walnut, Midnight and Graphite themes
- Added the nested library (shelves, books, pages), Profile and Help on the desk, and statistics
- Added Latin localization and whole-poem lessons
- Added Playwright journeys and a screenshot gallery

---

# Where it is deployed

- `/` serves the **new UI** (`main`)
- `/branch/v1/` serves the old UI
- Every other branch gets a preview at `/branch/<slug>/`
- Deleting a branch removes its preview
- CI green on `main` and `new-ui-library` as of 2026-12-24

---

# What is missing for a v1

- The product brief is a draft. Its gap analysis against the current app has not been redone
- Sharing a text by URL, and a kids' view, are in the brief; I haven't checked them against the code
- Older screens may not all be on the desk yet
- Open bugs are not tracked anywhere; there are no open PRs

---

# Concerns and measures

- **Fork cost:** the upstream keybr code stays, so merging upstream is the cost to watch. `docs/fork.md` lists every difference
- **Deploy:** the site is built in CI. Cloud Admin owns the AWS side
- **Success:** a calm daily session, reached in one or two actions. Speed is not the goal
- **Checks today:** unit tests, CI, Playwright journeys on demand
