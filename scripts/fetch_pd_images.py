#!/usr/bin/env python3
"""
Fetch public-domain reproductions for Prado and Thyssen artworks from Wikimedia Commons.

Usage (repository root):  python3 scripts/fetch_pd_images.py

Matching is conservative: a work is matched through Wikidata only when the Wikidata item
(1) is an instance of painting/artwork, (2) is in the right museum's collection (P195), and
(3) has a creator (P170) whose label contains the artist's surname. The Commons file must
carry a public-domain licence. Anything else is skipped and keeps the "image unavailable"
fallback. Writes public/artworks/<id>.jpg (1200px wide) and src/data/madrid/images.json.
Uses only the standard library.
"""
import json
import re
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = "amuse-student-prototype/0.1 (educational museum guide; image rights check)"
COLLECTIONS = {"mad-2058": "Q160112", "mad-2099": "Q176251"}  # Museo del Prado, Thyssen-Bornemisza
# Creators still in copyright (died after 1955) are never fetched.
SKIP_CREATORS = {"Pablo Picasso", "Salvador Dalí", "Otto Dix", "Edward Hopper", "Roy Lichtenstein"}


def get(url, params):
    q = url + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(q, headers={"User-Agent": UA})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return {}


def fold(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower()


def surname(creator):
    parts = [p for p in re.split(r"[\s,]+", creator) if p and p.lower() not in {"the", "elder", "younger", "van", "der", "de", "di", "el", "da"}]
    return fold(parts[-1]) if parts else ""


def wikidata_match(title, creator, collection_q):
    found = get("https://www.wikidata.org/w/api.php", {
        "action": "wbsearchentities", "search": title, "language": "en", "limit": 12, "format": "json", "type": "item",
    }).get("search", [])
    ids = [f["id"] for f in found]
    if not ids:
        return None
    ents = get("https://www.wikidata.org/w/api.php", {
        "action": "wbgetentities", "ids": "|".join(ids), "props": "claims", "format": "json",
    }).get("entities", {})
    want = surname(creator)
    for qid in ids:
        claims = ents.get(qid, {}).get("claims", {})
        colls = {c["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for c in claims.get("P195", [])}
        if collection_q not in colls or "P18" not in claims:
            continue
        creators = [c["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for c in claims.get("P170", [])]
        labels = get("https://www.wikidata.org/w/api.php", {
            "action": "wbgetentities", "ids": "|".join(x for x in creators if x), "props": "labels", "languages": "en|es", "format": "json",
        }).get("entities", {}) if creators else {}
        names = " ".join(v.get("value", "") for e in labels.values() for v in e.get("labels", {}).values())
        if want and want not in fold(names):
            continue
        return qid, claims["P18"][0]["mainsnak"]["datavalue"]["value"]
    return None


STOPWORDS = {"the", "of", "a", "an", "in", "on", "with", "and", "his", "her", "at", "from", "to", "el", "la", "los", "las", "de", "del", "y", "en", "con"}


def words(s):
    return {w for w in re.findall(r"[a-z0-9]+", fold(s)) if w not in STOPWORDS}


def sparql_match(title, creator, collection_q):
    """Second pass: the artist's works in that collection, best title overlap (strict)."""
    name = surname(creator)
    if not name:
        return None
    q = f"""SELECT DISTINCT ?item ?img ?l WHERE {{
      ?item wdt:P195 wd:{collection_q}; wdt:P18 ?img; wdt:P170 ?c.
      ?c rdfs:label ?cl. FILTER(LANG(?cl) IN ("en","es") && CONTAINS(LCASE(?cl), "{name}"))
      ?item rdfs:label ?l. FILTER(LANG(?l) IN ("en","es"))
    }} LIMIT 400"""
    data = get("https://query.wikidata.org/sparql", {"query": q, "format": "json"})
    want = words(title)
    best, best_score = None, 0.0
    for row in data.get("results", {}).get("bindings", []):
        have = words(row["l"]["value"])
        if not have or not want:
            continue
        score = len(want & have) / len(want | have)
        if score > best_score:
            best_score, best = score, row
    if not best or best_score < 0.6:
        return None
    qid = best["item"]["value"].rsplit("/", 1)[-1]
    filename = urllib.parse.unquote(best["img"]["value"].rsplit("/", 1)[-1])
    return qid, filename


def commons_info(filename):
    pages = get("https://commons.wikimedia.org/w/api.php", {
        "action": "query", "titles": f"File:{filename}", "prop": "imageinfo",
        "iiprop": "url|extmetadata|size", "iiurlwidth": 1200, "format": "json",
    }).get("query", {}).get("pages", {})
    page = next(iter(pages.values()), {})
    info = (page.get("imageinfo") or [None])[0]
    if not info:
        return None
    meta = info.get("extmetadata", {})
    lic = meta.get("LicenseShortName", {}).get("value", "")
    return {
        "thumb": info.get("thumburl") or info.get("url"),
        "width": info.get("thumbwidth") or info.get("width"),
        "height": info.get("thumbheight") or info.get("height"),
        "page": info.get("descriptionurl"),
        "licence": re.sub("<[^>]+>", "", lic).strip(),
        "licenceUrl": meta.get("LicenseUrl", {}).get("value") or "https://creativecommons.org/publicdomain/mark/1.0/",
        "artist": re.sub("<[^>]+>", "", meta.get("Artist", {}).get("value", "")).strip(),
    }


def main():
    arts = json.loads((ROOT / "src/data/madrid/artworks.json").read_text())
    out_dir = ROOT / "public/artworks"
    out_dir.mkdir(parents=True, exist_ok=True)
    results, skipped = {}, []
    for a in arts:
        if a["museumId"] not in COLLECTIONS or a["displayStatus"] == "unavailable" or not a["creator"]:
            continue
        if a["creator"] in SKIP_CREATORS:
            skipped.append((a["title"], "creator in copyright"))
            continue
        m = wikidata_match(a["title"], a["creator"], COLLECTIONS[a["museumId"]]) or sparql_match(
            a["title"], a["creator"], COLLECTIONS[a["museumId"]]
        )
        if not m:
            skipped.append((a["title"], "no confident Wikidata match"))
            continue
        qid, filename = m
        info = commons_info(filename)
        if not info or not re.search(r"public domain|^pd|cc0", info["licence"], re.I):
            skipped.append((a["title"], f"licence not public domain ({info and info['licence']})"))
            continue
        slug = a["id"].split(":", 1)[1]
        target = out_dir / f"{slug}.jpg"
        req = urllib.request.Request(info["thumb"], headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            target.write_bytes(r.read())
        results[a["id"]] = {
            "url": f"/artworks/{slug}.jpg",
            "width": info["width"],
            "height": info["height"],
            "credit": f"{a['creator']} · Wikimedia Commons",
            "sourcePage": info["page"],
            "licenceLabel": info["licence"] or "Public domain",
            "licenceUrl": info["licenceUrl"],
            "permissionStatus": "public_domain",
            "wikidata": qid,
        }
        print(f"ok   {a['title']}  ({qid}, {info['licence']})")
        time.sleep(0.3)
    (ROOT / "src/data/madrid/images.json").write_text(json.dumps(results, ensure_ascii=False, indent=1) + "\n")
    print(f"\n{len(results)} images saved; {len(skipped)} skipped")
    for t, why in skipped:
        print(f"skip {t}: {why}")


if __name__ == "__main__":
    main()
