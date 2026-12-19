"""Decode all frames and summarize consecutive changes, with one strip per second."""
import subprocess
import sys
from pathlib import Path
from PIL import Image
import numpy as np

for path in map(Path, sys.argv[1:]):
    frames = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-vf", "scale=240:160",
        "-pix_fmt", "rgb24", "-f", "rawvideo", "-"
    ])
    data = np.frombuffer(frames, np.uint8).reshape(-1, 160, 240, 3)
    changes = np.abs(np.diff(data.astype(np.int16), axis=0)).mean(axis=(1, 2, 3))
    print(path, len(data), "mean delta", changes.mean(), "peak", changes.max(),
          "at", changes.argmax()/30, "min", changes.min())
    samples = data[8::30]
    sheet = Image.new("RGB", (960, ((len(samples)+3)//4)*160))
    for i, rgb in enumerate(samples):
        sheet.paste(Image.fromarray(rgb), (i%4*240, i//4*160))
    sheet.save(path.with_suffix(".sheet.png"))
