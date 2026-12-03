#!/usr/bin/env python3
"""Inline folio.css and folio.js into a post so it ships as ONE self-contained .html file.

Usage:
    python build.py path/to/post.html [-o path/to/post.dist.html]

The post must reference the kit with these exact tags (as template.html does):
    <link rel="stylesheet" href="folio.css">
    <script src="folio.js"></script>
The files are looked up next to the post first, then in this skill's assets/ folder.
"""
import argparse
import pathlib
import re
import sys

ASSETS = pathlib.Path(__file__).resolve().parent.parent / "assets"


def find(name: str, post_dir: pathlib.Path) -> str:
    for d in (post_dir, ASSETS):
        p = d / name
        if p.exists():
            return p.read_text(encoding="utf-8")
    sys.exit(f"build.py: cannot find {name} next to the post or in {ASSETS}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("post")
    ap.add_argument("-o", "--out")
    a = ap.parse_args()
    src = pathlib.Path(a.post).resolve()
    html = src.read_text(encoding="utf-8")
    css = find("folio.css", src.parent)
    js = find("folio.js", src.parent)
    html, n_css = re.subn(r'<link[^>]+href="folio\.css"[^>]*>', lambda _: f"<style>\n{css}\n</style>", html)
    html, n_js = re.subn(r'<script[^>]+src="folio\.js"[^>]*>\s*</script>', lambda _: f"<script>\n{js}\n</script>", html)
    if not (n_css and n_js):
        sys.exit("build.py: post must contain <link rel=\"stylesheet\" href=\"folio.css\"> and <script src=\"folio.js\"></script>")
    out = pathlib.Path(a.out) if a.out else src.with_name(src.stem + ".dist.html")
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB, self-contained)")


if __name__ == "__main__":
    main()
