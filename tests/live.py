"""Check all public assets over HTTP and compare published PS with the checkout."""
import concurrent.futures
import json
import subprocess
from pathlib import Path

base = "https://artcolony.github.io/vectrex/"
items = json.loads(Path("gallery/manifest.json").read_text())


def fetch(path):
    return subprocess.check_output(["curl", "--fail", "--silent", "--show-error",
                                    "--max-time", "45", "--retry", "2", base+path])


def check(item):
    source = Path(item["source"])
    assert fetch(source.name) == source.read_bytes()
    assert fetch(item["image"]).startswith(b"\x89PNG")
    if "video" in item:
        data = fetch(item["video"])
        assert data[4:8] == b"ftyp" and len(data) > 100000
    print(item["id"], "ok")


assert b"gallery.css" in fetch("") and b"@media" in fetch("gallery.css")
assert fetch("studio.ps") == Path("gallery/physics/studio.ps").read_bytes()
with concurrent.futures.ThreadPoolExecutor(4) as pool:
    list(pool.map(check, items))
