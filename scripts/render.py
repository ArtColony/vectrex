"""Render the manifest or selected IDs. Run from the project root."""
import json
import subprocess
import sys
import time
from pathlib import Path

out = Path("build")
out.mkdir(exist_ok=True)
items = {i["id"]: i for i in json.loads(Path("gallery/manifest.json").read_text())}
for key in sys.argv[1:] or items:
    item = items[key]
    start = time.monotonic()
    image = out / item["image"]
    if "video" in item:
        options = []
        if "audio" in item:
            subprocess.run([sys.executable, item["audio"]["source"]], check=True)
            options = ["--signals", "build/garden.csv", "--audio", "build/garden.wav"]
        # stdin keeps (lib/...) run relative to this checkout.
        subprocess.run([".tools/bin/psanim", "render", "-", "-q", *options,
                        "-o", out / item["video"], "--poster", image, "--poster-at",
                        str(item["poster"])], input=Path(item["source"]).read_bytes(), check=True)
    else:
        subprocess.run([".tools/bin/pscat", "--meta", "Generator=Codex", "--meta", "Model=GPT-6",
                        "--png", image, item["source"]], check=True)
    print(key, round(time.monotonic() - start, 2), "seconds", flush=True)
