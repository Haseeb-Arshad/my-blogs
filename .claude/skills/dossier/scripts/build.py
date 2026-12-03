#!/usr/bin/env python3
"""Inline dossier.css and dossier.js into a story so it ships as ONE self-contained .html file.

Usage:
    python build.py path/to/index.html [-o path/to/index.dist.html]

The story must reference the kit with these exact tags (as assets/template.html does):
    <link rel="stylesheet" href="dossier.css">
    <script src="dossier.js"></script>
The files are looked up next to the story first, then in this skill's assets/ folder.

After building it checks what the site's sync step reads (title, meta description,
byline spans) and warns about leftovers (demo text from the examples, the reference
site's names, placeholder sources) and two easy markup mistakes.
"""
import argparse
import pathlib
import re
import sys

ASSETS = pathlib.Path(__file__).resolve().parent.parent / "assets"

# Words that should never reach a published story built with this skill.
BRAND = ["airwars", "ai now institute", "ai-killchain"]
DEMO = ["Maya Okafor", "Clearline", "Fenner Street", "Fenner Weekly", "Flat 4B", "running shoes", "This is a demo of the dossier format"]


def find(name: str, post_dir: pathlib.Path) -> str:
    for d in (post_dir, ASSETS):
        p = d / name
        if p.exists():
            return p.read_text(encoding="utf-8")
    sys.exit(f"build.py: cannot find {name} next to the story or in {ASSETS}")


def check(html: str, src: pathlib.Path) -> list[str]:
    warn = []
    if not re.search(r"<title>[^<]+</title>", html):
        warn.append("no <title>: the front page lists the story by it")
    if not re.search(r'<meta\s+name="description"\s+content="[^"]+"', html):
        warn.append('no <meta name="description">: the front page shows it under the title')
    if not re.search(r'class="byline">\s*<span>[^<]+</span>\s*<span>[^<]+</span>\s*<span>[^<]+</span>', html):
        warn.append('byline should be <div class="byline"><span>Author</span><span>Date</span><span>N min read · …</span></div>')
    low = html.lower()
    for w in BRAND:
        if w in low:
            warn.append(f'contains "{w}": never use the reference site\'s names, copy or data')
    if "assets" not in src.parts:  # the template itself is allowed its demo text
        for w in DEMO:
            if w in html:
                warn.append(f'still contains template demo text "{w}"')
    if re.search(r'</div>\s*</div>\s*<aside class="dz-note', html):
        warn.append("a .dz-note sits outside its .dz-card-wrap: put it inside, right after the .dz-card")
    if 'class="dz-world"' in html and "data-shot" not in html:
        warn.append("a world stage with no data-shot: the camera will never move")
    if "links to its primary source here" in html:
        warn.append("Sources list is still the template placeholder")
    return warn


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("post")
    ap.add_argument("-o", "--out")
    a = ap.parse_args()
    src = pathlib.Path(a.post).resolve()
    html = src.read_text(encoding="utf-8")
    css = find("dossier.css", src.parent)
    js = find("dossier.js", src.parent)
    if "</script" in js.lower():
        sys.exit("build.py: dossier.js contains '</script', which would end the inline script early")
    html, n_css = re.subn(r'<link[^>]+href="dossier\.css"[^>]*>', lambda _: f"<style>\n{css}\n</style>", html)
    html, n_js = re.subn(r'<script[^>]+src="dossier\.js"[^>]*>\s*</script>', lambda _: f"<script>\n{js}\n</script>", html)
    if not (n_css and n_js):
        sys.exit('build.py: story must contain <link rel="stylesheet" href="dossier.css"> and <script src="dossier.js"></script>')
    out = pathlib.Path(a.out) if a.out else src.with_name(src.stem + ".dist.html")
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB, self-contained)")
    for w in check(html, src):
        print(f"  warning: {w}")


if __name__ == "__main__":
    main()
