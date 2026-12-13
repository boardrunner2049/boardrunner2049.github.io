"""Build the command palette from the same chapter list as mdBook."""
import json
import re
from pathlib import Path

site = Path("_site")
summary = Path("fastdyn/src/SUMMARY.md").read_text(encoding="utf-8")
chapters = []
for title, path in re.findall(r"\[([^\]]+)\]\(([^)]+)\.md\)", summary):
    target = f"fastdyn/{path}.html"
    if not (site / target).is_file():
        raise FileNotFoundError(target)
    chapters.append([title, "/" + target])
(site / "chapters.json").write_text(json.dumps(chapters), encoding="utf-8")
