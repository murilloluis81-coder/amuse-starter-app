#!/usr/bin/env python3
"""
Import the team's Madrid museum workbook into app data (src/data/madrid/*.json).

Usage (from the repository root):
    python3 scripts/import_museums.py "/path/to/amuse_Madrid_Museums_MVP.xlsx"

Uses only the Python standard library. Re-run whenever the spreadsheet changes.

Demo policy (docs/DECISIONS.md, 8 Dec): records are imported without per-record review and
labelled as such in the app. Venues listed in GUIDED become guided "stop-list" visits
(no verified room connections, so walking time is not estimated). Works whose display
evidence says "not exhibited" are excluded from visits. Everything else is discovery-only.
"""
import html
import json
import re
import sys
import zipfile
from pathlib import Path

# Venues offered as guided visits in the demo. Order = order shown in the app.
GUIDED = ["mad-2058", "mad-5349304", "mad-2099"]  # Prado, Reina Sofía, Thyssen-Bornemisza

# Record types that count as visit stops.
STOP_TYPES = {"artwork", "artwork group", "installation"}

VERIFIED_DISPLAY = {
    "listed in room by object page",
    "listed in room by gallery page",
    "location published on map",
    "location published by source",
    "location published in guide",
    "temporary exhibition area listed",
}

# Keyword rules that translate free-text genre/themes into the app's theme tags, which the
# survey answers map onto (src/data/survey-config.ts). Edit here, then re-run.
TAG_RULES = {
    "people": ["portrait", "figure", "group", "family", "court", "dancer", "dance", "crowd", "gaze", "royal", "monarchy", "identity", "body"],
    "landscape": ["landscape", "sea", "water", "garden", "venice", "nature", "birds", "animals"],
    "light": ["light", "lighting", "impressionism"],
    "colour": ["colour", "color", "expressionism", "pop art", "brushwork", "fauv"],
    "architecture": ["architecture", "canal", "urban"],
    "abstraction": ["abstraction", "abstract", "surreal", "signs", "imagin", "dream", "visual puzzle", "visionary"],
    "geometry": ["cubism", "geometric", "collage", "perspective"],
    "everyday-life": ["genre painting", "still life", "modern life", "everyday", "objects", "childhood", "festival", "urban life", "performance"],
    "interiors": ["interior", "hotel room", "solitude"],
    "composition": ["composition", "history painting", "allegor", "mytholog", "religio", "biblical", "narrative", "movement", "motion", "dramatic", "war", "conflict"],
}


def read_workbook(path):
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        x = z.read("xl/sharedStrings.xml").decode()
        for si in re.findall(r"<si>(.*?)</si>", x, re.S):
            shared.append(html.unescape("".join(re.findall(r"<t[^>]*>(.*?)</t>", si, re.S))))
    wb = z.read("xl/workbook.xml").decode()
    rels = z.read("xl/_rels/workbook.xml.rels").decode()
    targets = {}
    for m in re.finditer(r"<Relationship [^>]*>", rels):
        tag = m.group(0)
        targets[re.search(r'Id="([^"]+)"', tag).group(1)] = re.search(r'Target="([^"]+)"', tag).group(1)
    sheets = dict(re.findall(r'<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"', wb))

    def col(letters):
        n = 0
        for ch in letters:
            n = n * 26 + ord(ch) - 64
        return n - 1

    def sheet(name):
        target = targets[sheets[name]].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        x = z.read(target).decode()
        rows = []
        for r in re.findall(r"<row[^>]*>(.*?)</row>", x, re.S):
            row = {}
            for m in re.finditer(r'<c r="([A-Z]+)\d+"([^>]*?)(?:/>|>(.*?)</c>)', r, re.S):
                c, attrs, inner = m.groups()
                inner = inner or ""
                v = re.search(r"<v>(.*?)</v>", inner, re.S)
                inline = re.search(r"<is>.*?<t[^>]*>(.*?)</t>", inner, re.S)
                if 't="s"' in attrs and v:
                    val = shared[int(v.group(1))]
                elif inline:
                    val = html.unescape(inline.group(1))
                elif v:
                    val = html.unescape(v.group(1))
                else:
                    continue
                row[col(c)] = val.strip()
            if row:
                rows.append([row.get(i, "") for i in range(max(row) + 1)])
        header = rows[0]
        return [dict(zip(header, r + [""] * (len(header) - len(r)))) for r in rows[1:]]

    return sheet


def to_int(value, default=None):
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def tags_for(*texts):
    blob = " ".join(t.lower() for t in texts if t)
    return sorted(tag for tag, words in TAG_RULES.items() if any(w in blob for w in words))


def display_status(evidence):
    if "not exhibited" in evidence:
        return "unavailable"
    if evidence in VERIFIED_DISPLAY:
        return "verified-displayed"
    return "unknown"


def sort_key(floor, room):
    """Floor first, then room label in natural order, so stop lists read sensibly."""
    floor_n = to_int(floor, 9)
    parts = re.findall(r"\d+|\D+", room or "zzz")
    natural = "".join(p.zfill(6) if p.isdigit() else p for p in parts)
    return f"{floor_n:02d}-{natural}"


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1]).expanduser()
    out = Path(__file__).resolve().parent.parent / "src" / "data" / "madrid"
    out.mkdir(parents=True, exist_ok=True)
    sheet = read_workbook(src)
    museums, artworks, sources = sheet("Museums"), sheet("Artworks"), sheet("Sources")

    venues = []
    for m in museums:
        mid = m["museum_id"]
        source_ids = [s for s in [m.get("profile_source_id"), m.get("hours_source_id"), m.get("admission_source_id")] if s]
        venues.append({
            "id": mid,
            "name": m["name_en"],
            "officialName": m["official_name"] or m["name_en"],
            "venueType": m["venue_type"],
            "focus": m["collection_focus"],
            "description": m["description_en"],
            "district": m["district"],
            "address": " ".join(p for p in [m["street_address"].title(), m["postcode"], "Madrid"] if p),
            "lat": to_float(m["latitude"]),
            "lng": to_float(m["longitude"]),
            "access": m["venue_access_status"],
            "hours": m["hours_summary_en"],
            "admission": m["general_adult_admission"],
            "admissionNote": m["admission_conditions"],
            "metro": m["metro_stations_en"],
            "visitMinutes": [to_int(m["suggested_visit_min_minutes"]), to_int(m["suggested_visit_max_minutes"])],
            "url": m["visit_url"] or m["collection_url"] or m["profile_url"] or None,
            "sourceIds": list(dict.fromkeys(source_ids)),
            "checkedAt": m["evidence_accessed_on"] or None,
            "guided": mid in GUIDED,
            "guidedOrder": GUIDED.index(mid) if mid in GUIDED else None,
        })

    records = []
    for a in artworks:
        if a["record_type"] not in STOP_TYPES:
            continue
        extra = [s.strip() for s in a["additional_source_ids"].split("|") if s.strip()]
        records.append({
            "id": a["artwork_id"],
            "museumId": a["museum_id"],
            "title": a["title_en"],
            "originalTitle": a["original_title"] or None,
            "creator": a["creator"] or None,
            "dateLabel": a["date_label"] or None,
            "medium": a["medium_en"] or None,
            "description": a["description_en"],
            "prompt": a["observation_prompt_en"] or None,
            "genre": a["genre_en"] or None,
            "themes": a["themes_en"],
            "tags": tags_for(a["genre_en"], a["themes_en"], a["medium_en"]),
            "roomLabel": a["room_label"] or None,
            "floor": a["floor_label"] or a["floor_number"] or None,
            "sortKey": sort_key(a["floor_label"] or a["floor_number"], a["room_label"]),
            "displayStatus": display_status(a["display_evidence_status"]),
            "displayEvidence": a["display_evidence_status"],
            "viewMinutes": to_int(a["suggested_view_minutes"], 4),
            "sourceIds": list(dict.fromkeys([s for s in [a["source_id"], *extra] if s])),
            "url": a["primary_source_url"] or None,
            "reviewed": a["editorial_status"] not in ("", "pending team review"),
        })

    used = {s for v in venues for s in v["sourceIds"]} | {s for r in records for s in r["sourceIds"]}
    source_rows = [
        {
            "id": s["source_id"],
            "url": s["url"] or None,
            "label": s["publisher_record_label"] or s["source_id"],
            "type": s["source_type"],
            "checkedAt": s["evidence_accessed_on"] or None,
            "reuseNote": s["reuse_note"],
        }
        for s in sources
        if s["source_id"] in used
    ]

    for name, data in [("venues", venues), ("artworks", records), ("sources", source_rows)]:
        (out / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")

    print(f"Wrote {len(venues)} venues, {len(records)} stop records, {len(source_rows)} sources to {out}")
    for mid in GUIDED:
        v = next(x for x in venues if x["id"] == mid)
        works = [r for r in records if r["museumId"] == mid]
        usable = [r for r in works if r["displayStatus"] != "unavailable" and r["description"]]
        untagged = [r["title"] for r in usable if not r["tags"]]
        print(f"  {v['name']}: {len(usable)} usable stops of {len(works)}"
              f" ({sum(1 for r in usable if r['roomLabel'])} with a room)"
              + (f"; untagged: {', '.join(untagged)}" if untagged else ""))


if __name__ == "__main__":
    main()
