#!/usr/bin/env python3
"""Append one episode JSON file to ../data/episodes.js."""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_FILE = ROOT / "data" / "episodes.js"
if len(sys.argv) != 2:
    raise SystemExit("Usage: python tools/add_episode.py data/my_new_episode.json")
source = Path(sys.argv[1]).resolve()
if not source.exists():
    raise SystemExit(f"Episode JSON not found: {source}")
new_episode = json.loads(source.read_text(encoding="utf-8"))
required = ["id", "series", "season", "episode", "title", "summary", "vocabulary", "expressions", "patterns", "dialogue", "passage", "workplace", "speaking", "listeningTips", "studyPlan"]
missing = [field for field in required if field not in new_episode]
if missing:
    raise SystemExit("Missing required fields: " + ", ".join(missing))
raw = DATA_FILE.read_text(encoding="utf-8").strip()
prefix = "window.EPISODES = "
if not raw.startswith(prefix) or not raw.endswith(";"):
    raise SystemExit("episodes.js format is not recognized; no changes made.")
episodes = json.loads(raw[len(prefix):-1])
if any(item.get("id") == new_episode["id"] for item in episodes):
    raise SystemExit(f"Episode id already exists: {new_episode['id']}")
episodes.append(new_episode)
DATA_FILE.write_text(prefix + json.dumps(episodes, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(f"Added {new_episode['series']} S{int(new_episode['season']):02d}E{int(new_episode['episode']):02d}: {new_episode['title']}")
print(f"Total episodes in library: {len(episodes)}")
