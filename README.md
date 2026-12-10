# Project Roundup

A small static index of my GitHub projects.

- `projects.json` holds the list. Edit it by hand to change a project's `category` (`kids`, `mine`, `other`), `title`, `blurb`, or set `hidden: true`.
- `python3 scripts/sync.py` re-pulls public repos from GitHub (needs the `gh` CLI). It adds new repos as `unsorted` and never overwrites your hand-edited fields.
- Preview locally: `python3 -m http.server 8123`, then open http://localhost:8123.
- Filters are linkable: `?c=kids`, `?c=mine`, `?c=other`.
