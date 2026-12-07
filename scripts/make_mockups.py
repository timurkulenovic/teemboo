#!/usr/bin/env python3
"""Put the faceless designs on photo t-shirt mockups for the shop.

Uses the same Euroton Heavy flat-lay blanks (800x1000) and the same chest
placement as the Bosnian Dragons shop: the art is fitted into the torso box
and starts a fixed distance below the collar, so every tee lines up.

Which tee colours a design gets comes from teemboo-design's PRINT_SPECS.md:
white uses the light-shirt file, dark grey, black and navy use the -dark file
(light keyline), and a colour rated "avoid" is skipped. Yellow is not offered;
the designs were never rated on it.

The blanks are the Bosnian Dragons Euroton photos (white, black, navy); the
dark grey one is the black blank lightened (magick black.jpg +level 21%,100%).

Writes public/mockups/faceless/<design>/<colour>.jpg and src/data/mockups.json.

    python3 scripts/make_mockups.py ../teemboo-design

Needs ImageMagick (`magick`).
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATES = ROOT / "scripts" / "tee-templates"
OUT = ROOT / "public" / "mockups" / "faceless"
MANIFEST = ROOT / "src" / "data" / "mockups.json"

# Torso box on the 800x1000 Euroton blanks: (width, height, x, y), from the Bosnian Dragons mockup script.
TORSO = (386, 750, 210, 175)
# (max width, max height, top offset) as fractions of the torso box. A bit smaller than the
# Bosnian Dragons player prints (0.50, 0.49, 0.1575), so the figure reads as a chest print.
FIT_FIGURE = (0.38, 0.37, 0.15)  # standing figures
FIT_WIDE = (0.48, 0.30, 0.15)    # wide designs (Abbey Road, Daft Punk, glasses) need more width

# Shop design id -> print file name in teemboo-design/design/*/print.
DESIGNS = {
    "neo": "neo", "marty": "marty", "mia": "mia", "bride": "bride", "indy": "indy", "don": "don",
    "forrest": "forrest", "harry": "harry", "glasses-scar": "glasses-scar", "abbey-road": "abbey-road",
    "mj": "mj", "freddie": "freddie", "player-456": "player-456", "heisenberg": "heisenberg",
    "hazmat": "hazmat", "daft-punk": "daft-punk", "elvis": "elvis", "dorothy": "dorothy", "shelby": "shelby",
}
# Tee colour -> (column in PRINT_SPECS.md, use the dark-shirt file). Dark grey has no column of its
# own; it is close enough to black to follow the black rating.
COLOURS = {
    "white": ("White", False),
    "grey": ("Black (dark file)", True),
    "black": ("Black (dark file)", True),
    "blue": ("Navy (dark file)", True),
}
WEB_SIZE = "640x800"


def run(*args: str) -> str:
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def spec_ratings(design_repo: Path) -> dict[str, dict[str, str]]:
    """print file name -> {column: rating}, read from the PRINT_SPECS.md table."""
    lines = (design_repo / "design" / "PRINT_SPECS.md").read_text().splitlines()
    header = next(l for l in lines if l.startswith("| Design"))
    columns = [c.strip() for c in header.strip("|").split("|")]
    ratings = {}
    for line in lines:
        if not line.startswith("| ") or line.startswith("| Design"):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        match = re.search(r"/print/([\w-]+)\.png", cells[columns.index("Files")])
        if match:
            ratings[match.group(1)] = dict(zip(columns, cells))
    return ratings


def compose(template: Path, art: Path, dest: Path) -> None:
    w, h, x, y = TORSO
    aw0, ah0 = map(int, run("magick", "identify", "-format", "%w %h", str(art)).split())
    max_w, max_h, top = FIT_WIDE if aw0 > ah0 else FIT_FIGURE
    with tempfile.TemporaryDirectory() as tmp:
        fitted = Path(tmp) / "fit.png"
        run("magick", str(art), "-trim", "+repage", "-resize", f"{int(w * max_w)}x{int(h * max_h)}", str(fitted))
        aw, ah = map(int, run("magick", "identify", "-format", "%w %h", str(fitted)).split())
        px = x + (w - aw) // 2
        py = y + int(h * top)
        dest.parent.mkdir(parents=True, exist_ok=True)
        run("magick", str(template), "-colorspace", "sRGB", str(fitted), "-geometry", f"+{px}+{py}", "-composite",
            "-resize", WEB_SIZE, "-strip", "-quality", "86", str(dest))


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: make_mockups.py <path to teemboo-design>")
    design_repo = Path(sys.argv[1]).resolve()
    ratings = spec_ratings(design_repo)
    manifest: dict[str, dict[str, str]] = {}
    for design_id, print_name in DESIGNS.items():
        rating = ratings[print_name]
        light = next((design_repo / "design").glob(f"*/print/{print_name}.png"))
        for colour, (column, use_dark) in COLOURS.items():
            if rating[column] == "avoid":
                continue
            art = light.with_name(f"{print_name}-dark.png") if use_dark else light
            dest = OUT / design_id / f"{colour}.jpg"
            compose(TEMPLATES / f"{colour}.jpg", art, dest)
            manifest.setdefault(design_id, {})[colour] = f"/mockups/faceless/{design_id}/{colour}.jpg"
        print(f"{design_id}: {', '.join(manifest[design_id])}")
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Saved {sum(len(v) for v in manifest.values())} mockups and {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
