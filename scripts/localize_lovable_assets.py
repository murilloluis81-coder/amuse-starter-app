#!/usr/bin/env python3
"""
Copy Lovable-hosted images into public/ so they also render outside Lovable.

Lovable stores uploaded images behind `*.asset.json` pointers whose URL looks like
/__l5e/assets-v1/<asset_id>/<file>. That path only exists on Lovable's servers. Saving each
file at public/__l5e/assets-v1/<asset_id>/<file> makes the SAME URL work locally (Vite serves
public/), while Lovable keeps serving its own copy. No code changes are needed.

Usage (repository root), with a base URL where the app is reachable, e.g. the published site:
    python3 scripts/localize_lovable_assets.py https://your-app.lovable.app
Optional: pass a browser cookie for a private preview as the second argument.
Uses only the standard library. Re-run after adding new Lovable images.
"""
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    base = sys.argv[1].rstrip("/")
    cookie = sys.argv[2] if len(sys.argv) > 2 else None
    pointers = sorted(ROOT.joinpath("src").rglob("*.asset.json"))
    ok = failed = skipped = 0
    for p in pointers:
        url = json.loads(p.read_text()).get("url", "")
        if not url.startswith("/__l5e/"):
            continue
        target = ROOT / "public" / url.lstrip("/")
        if target.exists() and target.stat().st_size > 0:
            skipped += 1
            continue
        headers = {"User-Agent": "Mozilla/5.0 (amuse asset sync)"}
        if cookie:
            headers["Cookie"] = cookie
        try:
            with urllib.request.urlopen(urllib.request.Request(base + url, headers=headers), timeout=60) as r:
                if not r.headers.get("Content-Type", "").startswith("image/"):
                    raise ValueError(f"not an image ({r.headers.get('Content-Type')})")
                data = r.read()
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            ok += 1
            print(f"ok    {p.relative_to(ROOT)}  ({len(data) // 1024} KB)")
        except Exception as e:  # noqa: BLE001
            failed += 1
            print(f"fail  {p.relative_to(ROOT)}: {e}")
    print(f"\n{ok} downloaded, {skipped} already present, {failed} failed, {len(pointers)} pointers")


if __name__ == "__main__":
    main()
