#!/usr/bin/env python3
"""SEO check on the SERVER-RENDERED HTML (no JS), as the client does with curl.
Usage: check-seo.py BASE_URL path1 path2 ...
"""
import html as htmllib
import json
import re
import subprocess
import sys

SITE = "https://logic-design-solutions.com"
NAME = "Logic Design Solutions"
base = sys.argv[1].rstrip("/")
paths = sys.argv[2:]
fails = 0


def curl(url):
    return subprocess.run(["curl", "-s", "-A", "seo-check", url], capture_output=True, text=True).stdout


def attr(tag, name):
    m = re.search(rf'{name}="([^"]*)"', tag)
    return htmllib.unescape(m.group(1)) if m else None


for path in paths:
    page = curl(base + path)
    head = page.split("</head>")[0]
    res = []

    def check(label, ok, detail=""):
        global fails
        if not ok:
            fails += 1
        res.append(f"  [{'OK' if ok else 'FAIL'}] {label}{(': ' + detail) if detail else ''}")

    m = re.search(r"<html([^>]*)>", page)
    check("html lang=en", bool(m and 'lang="en"' in m.group(1)), m.group(0) if m else "no <html>")

    titles = re.findall(r"<title>(.*?)</title>", page, re.S)
    t = htmllib.unescape(titles[0]) if titles else ""
    check("single <title>, name once", len(titles) == 1 and t.count(NAME) == 1, t)

    h1s = re.findall(r"<h1[^>]*>(.*?)</h1>", page, re.S)
    h1txt = [re.sub(r"<[^>]+>", "", h).strip() for h in h1s]
    check("exactly one non-empty H1", len(h1s) == 1 and bool(h1txt[0]), str(h1txt))

    descs = [attr(x, "content") for x in re.findall(r'<meta[^>]*name="description"[^>]*>', head)]
    d = descs[0] if descs else ""
    check("single meta description, non-empty, no HTML, <=160",
          len(descs) == 1 and 0 < len(d) <= 160 and "<" not in d, f"({len(d)}) {d}")

    cans = [attr(x, "href") for x in re.findall(r'<link[^>]*rel="canonical"[^>]*>', head)]
    c = cans[0] if cans else ""
    check("single canonical, https, no www, no trailing slash",
          len(cans) == 1 and c.startswith(SITE) and "www." not in c and not c.endswith("/"), c)

    og = {}
    for tag in re.findall(r'<meta[^>]*property="og:[^"]*"[^>]*>', head):
        og.setdefault(attr(tag, "property"), []).append(attr(tag, "content"))
    for k in ("og:title", "og:description", "og:image", "og:url"):
        v = og.get(k, [])
        check(f"{k} present (single)", len(v) == 1 and bool(v[0]), str(v))
    check("og:image absolute", bool(og.get("og:image")) and og["og:image"][0].startswith("https://"))
    check("og:url == canonical", og.get("og:url", [None])[0] == c)

    blocks = re.findall(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', page, re.S)
    parsed = []
    for b in blocks:
        try:
            parsed.append(json.loads(b))
        except Exception as e:  # noqa
            check("JSON-LD valid", False, str(e))
    types = [p.get("@type") for p in parsed if isinstance(p, dict)]
    if path.startswith("/products/"):
        prod = next((p for p in parsed if p.get("@type") == "Product"), None)
        ok = bool(prod) and all(prod.get(k) for k in ("name", "description", "image", "url")) \
            and prod.get("brand", {}).get("name") == NAME and prod.get("url") == c
        check("JSON-LD Product complete", ok, json.dumps(prod, ensure_ascii=False)[:300] if prod else str(types))
    elif path == "/":
        org = next((p for p in parsed if p.get("@type") == "Organization"), None)
        ok = bool(org) and all(org.get(k) for k in ("name", "url", "logo", "telephone"))
        check("JSON-LD Organization complete", ok, json.dumps(org, ensure_ascii=False) if org else str(types))

    print(f"== {path}")
    print("\n".join(res))

print(f"\n{'ALL OK' if fails == 0 else f'{fails} FAILURE(S)'}")
sys.exit(1 if fails else 0)
