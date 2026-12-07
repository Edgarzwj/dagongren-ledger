"""Build dist/offer-compare.zip from the agent skill and the repository's license."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "offer-compare"
FILES = ("SKILL.md", "scripts/compare.mjs", "examples/two-offers.json", "examples/comparison.md")
destination = ROOT / "dist" / "offer-compare.zip"
destination.parent.mkdir(exist_ok=True)

with ZipFile(destination, "w") as package:
    for name in (*FILES, "LICENSE"):
        source = ROOT / name if name == "LICENSE" else SKILL / name
        entry = ZipInfo(name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        # Git checkouts on Windows may use CRLF. Ship the same archive on all systems.
        content = source.read_text(encoding="utf-8").encode("utf-8")
        package.writestr(entry, content, compress_type=ZIP_DEFLATED)

print(destination)
