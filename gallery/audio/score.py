"""Bell garden. Render the score and its control tracks from one clock."""
import csv
import math
import wave
from pathlib import Path

import numpy as np

RATE = 48000
SECONDS = 12
COLUMNS = ["time", "rms", "low", "mid", "high", "onset", "beat"]


def validate(path):
    with open(path, newline="") as file:
        rows = csv.reader(file)
        if next(rows, []) != COLUMNS:
            raise ValueError("feature header")
        last = -1
        for row in rows:
            if len(row) != len(COLUMNS):
                raise ValueError("feature width")
            t, *data = map(float, row)
            if not math.isfinite(t) or t <= last or (last < 0 and t != 0):
                raise ValueError("feature time")
            if not all(0 <= value <= 1 for value in data[:-1]) or not math.isclose(data[-1], t * 2, abs_tol=1e-6):
                raise ValueError("feature range or beat")
            last = t
        if last != SECONDS:
            raise ValueError("feature duration")


def generate(out):
    out.mkdir(parents=True, exist_ok=True)
    t = np.arange(SECONDS * RATE) / RATE
    lo, mid, hi = np.zeros((3, len(t)))
    notes = [62, 69, 74, 76, 77, 72, 69, 64, 60, 67, 74, 79,
             81, 76, 72, 69, 65, 72, 76, 81, 79, 74, 69, 62]
    for i, n in enumerate(notes):
        sec = i * .5
        offset = int(sec * RATE)
        u = t[offset:] - sec
        w = u * (2 * np.pi * 440 * 2 ** ((n - 69) / 12))
        attack = 1 - np.exp(-160 * u)
        mid[offset:] += .23 * attack * np.exp(-3.4 * u) * (np.sin(w) + .28 * np.sin(w * 1.004))
        hi[offset:] += .076 * attack * np.exp(-7 * u) * np.sin(w * 3.012)
        if i % 4 == 0:
            lo[offset:] += .23 * (1 - np.exp(-10 * u)) * np.exp(-1.25 * u) * np.sin(w / 4)
    fade = np.clip((SECONDS - t) * 2, 0, 1)
    audio = (lo + mid + hi) * fade
    with wave.open(str(out / "garden.wav"), "wb") as file:
        file.setparams((1, 2, RATE, len(t), "NONE", ""))
        file.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())
    tracks = [audio, lo * fade, mid * fade, hi * fade]
    with (out / "garden.csv").open("w", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(COLUMNS)
        hop = RATE // 100
        for k in range(SECONDS * 100):
            levels = [np.sqrt(np.mean(x[k * hop:(k + 1) * hop] ** 2)) for x in tracks]
            writer.writerow([k / 100, *(round(float(x), 7) for x in levels),
                             round(math.exp(-(k % 50) / 7), 7), k / 50])
        writer.writerow([SECONDS, 0, 0, 0, 0, 0, SECONDS * 2])
    validate(out / "garden.csv")


if __name__ == "__main__":
    generate(Path("build"))
