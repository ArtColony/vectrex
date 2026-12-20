"""Measure scan shimmer on the stationary portion of the actual encoded film."""
from pathlib import Path
import subprocess
import sys

import numpy as np


def frames(path):
    pixels = subprocess.check_output([
        "ffmpeg", "-v", "error", "-ss", "10.25", "-i", path,
        "-frames:v", "49", "-pix_fmt", "gray", "-f", "rawvideo", "-"
    ])
    return np.frombuffer(pixels, dtype=np.uint8).reshape(49, 640, 960)


def flicker(data, label):
    # Use the same mask on every frame. The object is at rest, engine off.
    active = data.mean(axis=0) > 80
    values = data[:, active].astype(np.float32)
    delta = np.abs(np.diff(values, axis=0)).mean()
    brightness = values.mean(axis=1)
    cv = brightness.std() / brightness.mean()
    print(f"{label}   {active.sum()} lit pixels   mean step {delta:.2f}/255   brightness CV {cv:.2%}")
    return delta, cv


if __name__ == "__main__":
    images = frames(Path(sys.argv[1]) if len(sys.argv) > 1 else "build/approach.mp4")
    _, scene_cv = flicker(images, "frame")
    delta, _ = flicker(images[:, 400:540, 450:600], "lander")
    # Tolerate different FFmpeg builds. Catch phase locking and global flashes.
    if not 7 < delta < 24 or not scene_cv < .035:
        raise ValueError("unexpected local or whole-scene modulation")
