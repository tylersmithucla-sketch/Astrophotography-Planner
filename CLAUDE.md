# Working on Thule

A self-contained web app (no build step): `index.html` holds the app, `img.js` the image tools, `sw.js` the offline cache.
Read `DESIGN.md` before changing any screen: it has the owner's style rules (phone first, midnight blue, few controls).

## Shipping changes

After finishing a change, ship it without asking:
1. Test it first (open the page in headless Chromium at 440 × 858 and check the changed screens for errors), and say what you tested.
2. Commit, push a `claude/<topic>` branch, open a pull request into `main`, and merge it.
   `main` is the live app (GitHub Pages), so don't merge anything you haven't tested.
3. Merge after you've tested it, and give a brief summary of what you tested.
4. If a test fails or you couldn't test something, don't merge: report it instead.

Use the GitHub REST API (`gh api repos/.../pulls`), since GraphQL isn't available from Claude Code sessions.

## Habits
- Bump the cache name in `sw.js` (`anp-vN`) and `APPV` in `index.html` to the same value whenever app files change, so installed copies update.
- Keep wording plain and times short (6:38p), as in `DESIGN.md`.
