"""Build dist/offer-compare.zip from the agent skill and the repository's license."""

from pathlib import Path
from argparse import ArgumentParser
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "offer-compare"
FILES = ("SKILL.md", "scripts/compare.mjs", "examples/two-offers.json", "examples/comparison.md")
parser = ArgumentParser(description=__doc__)
parser.add_argument("--sync-web", action="store_true", help="Update the shared calculator in the offline HTML before building.")
args = parser.parse_args()

web_path = ROOT / "打工人小账本.html"
web_source = web_path.read_text(encoding="utf-8")
calculator = (SKILL / "scripts/compare.mjs").read_text(encoding="utf-8")
begin, end = "// BEGIN SHARED OFFER ENGINE", "// END SHARED OFFER ENGINE"
core = calculator[calculator.index(begin):calculator.index(end)]
updated = web_source[:web_source.index(begin)] + core + web_source[web_source.index(end):]
if updated != web_source:
    if not args.sync_web:
        parser.error("Calculator changed. Run with --sync-web to update the offline HTML.")
    web_path.write_text(updated, encoding="utf-8")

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
