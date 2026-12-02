#!/usr/bin/env python3
"""Render one 1200x630 link-preview image per page into public/og/.

    npm run build && python3 scripts/build-og-images.py && npm run build

Reads the built pages in dist/ (so the words on each image are the page's own
visible H1, never new copy), renders a branded card per route with Chrome, and
writes src/data/og-images.json, the list of routes that have a card. The SEO
data (seo-static.js, article-seo.js) points a route at /og/<slug>.jpg only when
it is in that list, so a page added later falls back to og-image.png instead of
a broken image until this script is run again. Rebuild afterwards so dist/
carries the new images and tags.

Needs Python Playwright and Google Chrome (`channel="chrome"`). Pass routes to
render only those, e.g. `python3 scripts/build-og-images.py test/hba1c blog`.
"""

import html
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT = ROOT / "public" / "og"
MANIFEST = ROOT / "src" / "data" / "og-images.json"
LOGO = (ROOT / "src" / "assets" / "logo.png").as_uri()
PUB = ROOT / "public"

# Pages that keep a hand-made image (set with keepImage in seo-static.js).
KEEP = {"foundation"}

# Photo or app screens for the main pages. Everything else gets a type card.
PHOTOS = {
    "about": "photos/page-about.webp",
    "book-tests": "photos/page-book.webp",
    "careers": "photos/real-team.webp",
    "contact": "photos/page-contact.webp",
    "faq": "photos/page-faq.webp",
    "for-doctors": "photos/page-doctors.webp",
    "for-labs": "photos/page-labs.webp",
    "for-nutritionists": "photos/page-nutritionists.webp",
    "guides": "photos/page-guides.webp",
    "programs": "photos/page-programs.webp",
    "road-to-remission": "photos/rtr-hero.webp",
    "stories": "photos/real-two.webp",
    "tools": "photos/page-tools.webp",
    "what-we-test": "photos/page-whatwetest.webp",
}
SCREENS = {
    "": ["app-screens/home-v2.webp", "app-screens/food-meal-v2.webp"],
    "download-app": ["app-screens/bp-v1.webp", "app-screens/medicines-v1.webp"],
    "how-it-works": ["app-screens/myhealth-v1.webp", "app-screens/hba1c-trend-v1.webp"],
}


def label(route):
    if route.startswith("test/"):
        return "Lab test"
    if route.startswith("book-tests/"):
        return "Health check package"
    if route.startswith("tools/"):
        return "Free tool"
    if route.startswith("guides/"):
        return "Free guide"
    if route.startswith("consultation/"):
        return "Consultation"
    return ""


def slug(route):
    return route.replace("/", "--") if route else "home"


def text(fragment):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", fragment))).strip()


def read_page(route):
    page = (DIST / route / "index.html") if route else (DIST / "index.html")
    src = page.read_text()
    main = src[src.find("<main"):] if "<main" in src else src
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>(.*)", main, re.S)
    title = text(h1.group(1)) if h1 else ""
    sub = ""
    items = []
    if route.startswith("test/") and h1:
        first_p = re.search(r"<p[^>]*>(.*?)</p>", h1.group(2), re.S)
        sub = text(first_p.group(1)) if first_p else ""
    if route.startswith(("test/", "book-tests/")):
        m = re.search(r"<h2[^>]*>(What this test measures|What&#x27;s included)</h2>(.*?)(<h2|$)", main, re.S)
        if m:
            items = [text(x) for x in re.findall(r"<h3[^>]*>(.*?)</h3>", m.group(2), re.S)]
    noindex = 'content="noindex' in src
    return {"title": title, "sub": sub if len(sub) <= 70 else "", "items": items, "noindex": noindex}


def blog_hero(post_slug):
    f = ROOT / "src" / "data" / "blog" / "posts" / f"{post_slug}.js"
    if not f.exists():
        return None
    m = re.search(r'src:\s*"(/blog/[^"]+\.svg)"', f.read_text())
    return (PUB / m.group(1).lstrip("/")).as_uri() if m else None


CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;800&display=block');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:Inter,system-ui,sans-serif;background:#F5F3EE;color:#2B3A3A;position:relative}
.left{position:absolute;left:0;top:0;bottom:0;width:%(lw)spx;padding:64px 64px 56px 72px;display:flex;flex-direction:column}
.logo{height:66px;width:auto;align-self:flex-start}
.bar{width:64px;height:7px;border-radius:4px;background:#6B8E7F;margin:34px 0 24px}
.eyebrow{font-size:22px;font-weight:600;color:#6B8E7F;letter-spacing:.02em;margin-bottom:14px}
h1{font-weight:800;letter-spacing:-.02em;line-height:1.08;font-size:%(fs)spx}
.sub{font-size:28px;font-weight:500;color:#5E6E6A;margin-top:18px;line-height:1.3}
.domain{margin-top:auto;font-size:26px;font-weight:600;color:#6B8E7F}
.photo{position:absolute;right:0;top:0;bottom:0;width:%(rw)spx;background:center/cover no-repeat}
.panel{position:absolute;right:0;top:0;bottom:0;width:%(rw)spx;background:#E6EDE9;display:flex;align-items:center;justify-content:center;gap:22px}
.phone{height:470px;border-radius:34px;box-shadow:0 18px 40px rgba(43,58,58,.22);border:7px solid #2B3A3A;background:#2B3A3A}
.phone+.phone{margin-top:60px}
.card{background:#fff;border-radius:24px;padding:34px 36px;width:400px;box-shadow:0 14px 34px rgba(43,58,58,.10)}
.card .k{font-size:19px;font-weight:600;color:#6B8E7F;text-transform:uppercase;letter-spacing:.08em;margin-bottom:16px}
.row{display:flex;align-items:center;gap:14px;font-size:25px;font-weight:600;padding:11px 0;border-top:1px solid #EEF1EF}
.row:first-of-type{border-top:0}
.dot{width:12px;height:12px;border-radius:50%%;background:#6B8E7F;flex:none}
.more{font-size:21px;color:#5E6E6A;margin-top:10px;font-weight:500}
.mark{position:absolute;right:-40px;bottom:-40px;width:310px;height:460px;background:url(%(logo)s) left center/auto 100%% no-repeat;opacity:.10}
.hero{position:absolute;left:0;top:0;width:1200px;height:480px;object-fit:contain}
.band{position:absolute;left:0;right:0;bottom:0;height:150px;display:flex;align-items:center;justify-content:space-between;padding:0 72px;border-top:1px solid #E3E0D8}
.band .logo{height:70px;align-self:center}
.band .domain{margin:0}
"""


def font_size(title, width):
    n = len(title)
    if width > 900:
        return 76 if n < 40 else 64 if n < 70 else 54
    return 62 if n < 28 else 54 if n < 48 else 46 if n < 72 else 40


def card_html(route, info):
    if route.startswith("blog/") and info.get("hero"):
        body = (f'<img class="hero" src="{info["hero"]}">'
                f'<div class="band"><img class="logo" src="{LOGO}"><div class="domain">betterhealth.africa</div></div>')
        return f"<html><head><style>{CSS % {'lw': 0, 'rw': 0, 'fs': 60, 'logo': LOGO}}</style></head><body>{body}</body></html>"

    right = ""
    rw = 520
    if route in SCREENS:
        rw = 560
    if route in PHOTOS:
        right = f'<div class="photo" style="background-image:url({(PUB / PHOTOS[route]).as_uri()})"></div>'
    elif route in SCREENS:
        phones = "".join(f'<img class="phone" src="{(PUB / s).as_uri()}">' for s in SCREENS[route])
        right = f'<div class="panel">{phones}</div>'
    elif len(info["items"]) >= 2:
        shown = info["items"][:5]
        rows = "".join(f'<div class="row"><span class="dot"></span>{html.escape(i)}</div>' for i in shown)
        more = len(info["items"]) - len(shown)
        more_html = f'<div class="more">+ {more} more</div>' if more > 0 else ""
        k = "What it measures" if route.startswith("test/") else "What's included"
        right = f'<div class="panel"><div class="card"><div class="k">{k}</div>{rows}{more_html}</div></div>'
    else:
        rw = 0
        right = '<div class="mark"></div>'
    lw = 1200 - rw
    eyebrow = label(route)
    left = (
        f'<div class="left"><img class="logo" src="{LOGO}"><div class="bar"></div>'
        + (f'<div class="eyebrow">{html.escape(eyebrow)}</div>' if eyebrow else "")
        + f'<h1>{html.escape(info["title"])}</h1>'
        + (f'<div class="sub">{html.escape(info["sub"])}</div>' if info["sub"] else "")
        + '<div class="domain">betterhealth.africa</div></div>'
    )
    css = CSS % {"lw": lw, "rw": rw, "fs": font_size(info["title"], lw), "logo": LOGO}
    return f"<html><head><style>{css}</style></head><body>{left}{right}</body></html>"


def routes():
    found = []
    for f in sorted(DIST.rglob("index.html")):
        r = str(f.parent.relative_to(DIST)).replace("\\", "/")
        found.append("" if r == "." else r)
    return found


def main():
    if not (DIST / "index.html").exists():
        sys.exit("Run `npm run build` first: this reads the built pages in dist/.")
    only = set(sys.argv[1:])
    OUT.mkdir(exist_ok=True)
    done = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1200, "height": 630})
        for route in routes():
            if route in KEEP:
                continue
            info = read_page(route)
            if route.startswith("blog/"):
                info["hero"] = blog_hero(route.split("/", 1)[1])
            if not info["title"] and not info.get("hero"):
                print(f"skip {route or '/'}: no H1")
                continue
            target = OUT / f"{slug(route)}.jpg"
            if not only or route in only:
                tmp = ROOT / "node_modules" / ".og-card.html"
                tmp.write_text(card_html(route, info))
                page.goto(tmp.as_uri())
                page.wait_for_load_state("networkidle")
                page.evaluate("document.fonts.ready")
                page.screenshot(path=str(target), type="jpeg", quality=84)
                tmp.unlink()
                print(f"ok  {route or '/'}")
            if target.exists():
                done.append(route)
        browser.close()
    MANIFEST.write_text(json.dumps({"routes": sorted(done)}, indent=2) + "\n")
    print(f"{len(done)} cards, manifest {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
