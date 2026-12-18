"""Bake SWARMLORD's reactions into sprite sheets for the site's scripted demo.

    python art/build_demo_sheets.py

Writes docs/demo/sheets/<tag>.png (every frame side by side, native pixels) and
docs/demo/sheets/sheets.json ({tag: {frames, ms, w, h}}). The demo steps through a sheet
from its own clock, so a recording at any frame rate lands on the exact same pictures.
Uses the same frames as the GIFs and the chat-bar mod (art/swarmlord_v2.py, hand edits included).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import swarmlord_v2 as v

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs", "demo", "sheets")


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for name, (fr, ms) in v.patched(v.anims()).items():
        w, h = fr[0].size
        sheet = v.Image.new("RGBA", (w * len(fr), h), (0, 0, 0, 0))
        for i, f in enumerate(fr):
            sheet.paste(f.convert("RGBA"), (i * w, 0))
        sheet.save(os.path.join(OUT, f"{name}.png"), optimize=True)
        meta[name] = {"frames": len(fr), "ms": ms, "w": w, "h": h}
    with open(os.path.join(OUT, "sheets.json"), "w", encoding="utf8") as fh:
        json.dump(meta, fh, indent=1)
    print(json.dumps({k: (m["frames"], m["ms"], m["w"], m["h"]) for k, m in meta.items()}))


if __name__ == "__main__":
    main()
