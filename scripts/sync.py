#!/usr/bin/env python3
"""Refresh projects.json from GitHub, keeping any hand-edited fields.

Usage:  python3 scripts/sync.py

Pulls every public repo for the GitHub user below (via the `gh` CLI),
checks which have a GitHub Pages site, and merges the result into
projects.json. Fields you edit by hand -- category, title, blurb,
hidden -- are never overwritten. New repos land in category "unsorted".
"""
import json
import subprocess
from pathlib import Path

USER = "bacipperly"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "projects.json"
HAND_EDITED = ("category", "title", "blurb", "hidden", "image")


def gh(*args):
    r = subprocess.run(["gh", *args], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def main():
    repos = json.loads(gh(
        "repo", "list", USER, "--limit", "500", "--visibility", "public",
        "--json", "name,description,url,homepageUrl,isFork,isArchived,"
                  "primaryLanguage,pushedAt,createdAt",
    ))

    existing = {}
    if OUT.exists():
        existing = {p["repo"]: p for p in json.loads(OUT.read_text())}

    projects = []
    for r in repos:
        old = existing.get(r["name"], {})
        pages = (gh("api", f"repos/{USER}/{r['name']}/pages", "--jq", ".html_url") or "").strip()
        p = {
            "repo": r["name"],
            "title": r["name"].replace("-", " ").replace("_", " ").title(),
            "blurb": r["description"] or "",
            "category": "unsorted",
            "hidden": False,
            "play": r["homepageUrl"] or pages or None,
            "source": r["url"],
            "language": (r["primaryLanguage"] or {}).get("name"),
            "created": r["createdAt"][:10],
            "updated": r["pushedAt"][:10],
        }
        for k in HAND_EDITED:
            if k in old:
                p[k] = old[k]
        projects.append(p)

    projects.sort(key=lambda p: p["updated"], reverse=True)
    OUT.write_text(json.dumps(projects, indent=2, ensure_ascii=False) + "\n")
    new = [p["repo"] for p in projects if p["repo"] not in existing]
    print(f"Wrote {len(projects)} projects to {OUT.name}"
          + (f" ({len(new)} new: {', '.join(new)})" if new else ""))


if __name__ == "__main__":
    main()
