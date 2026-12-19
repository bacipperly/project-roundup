# Project Roundup

A small static index of my GitHub projects.

- `projects.json` holds the list. Edit it by hand to change a project's `category` (`kids`, `mine`, `other`), `title`, `blurb`, or set `hidden: true`.
- `python3 scripts/sync.py` re-pulls public repos from GitHub (needs the `gh` CLI). It adds new repos as `unsorted` and never overwrites your hand-edited fields.
- Preview locally: `python3 -m http.server 8123`, then open http://localhost:8123.
- Filters are linkable: `?c=kids`, `?c=mine`, `?c=other`.
- Title-screen pictures live in `images/`. After adding a game, run `npm install` once, then `npm run screenshots` to capture pictures for any project that doesn't have one (`-- --all` redoes all of them, `-- fly cat-game` redoes just those). Uses your installed Google Chrome.
- `kids/` is a share page showing only the kids' games, with no filter buttons or code links. The printable QR card in `print/` points there.
