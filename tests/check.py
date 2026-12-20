"""Small photometry and host contract tests. All measurements use actual renders."""
import csv
import io
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

sys.path.insert(0, "gallery/audio")
import score


def run(*args, data=None):
    return subprocess.check_output(args, input=data)


def still(scene, options="", width=128, height=96):
    code = f"""(lib/vectrex.ps) run
/mono << /Size [{width} {height}] /Glass 0 /Black [0 0 0]
  /Jitter 0 /Ripple 0 /Pulse 0 {options} >> {{ {scene} }} vx.render showpage"""
    run(cat, "--page", f"{width}x{height}", "--png", png, "-", data=code.encode())
    return np.asarray(Image.open(png).convert("RGB"))[::-1].astype(float)


def movie(data, time, fps, *extra):
    run(anim, "frame", "-", "--at", str(time), "--fps", str(fps), "-o", png,
        *extra, data=data)
    return np.asarray(Image.open(png).convert("RGB")).copy()


def geometry():
    line = "10 40 110 40 vx.line "
    e = still(line).sum()
    assert still(line*2).sum() > e * 1.1
    assert still("3 vx.speed " + line).sum() < e
    assert still(line, "/Budget 10").sum() < e
    assert still(line + "70 90 vx.blank " * 2, "/Budget 120").sum() < e
    assert still("20 20 20 20 vx.line 90 80 vx.blank").max() == 0
    path = "20 20 moveto 20 75 lineto 90 75 lineto "
    assert still(path+"vx.path")[47,55].max() == 0
    assert still(path+"closepath vx.path")[47,55].max() > 60
    p = still("10 25 moveto 32 25 lineto 86 25 moveto 105 25 lineto vx.path")
    assert p[25, 57].max() == 0 and p[25, 20].max() > 80
    a = still("20 10 translate 2 3 scale -20 20 120 20 vx.line", width=80, height=130)
    assert a[70,1:-1,2].min() > 70 and a[76:,40,2].max() < 10
    assert still("5 5 moveto 5 90 115 90 115 5 curveto vx.path")[67:71,60].max() > 80
    assert still("50 50 3 vx.dwell").sum() > still("50 50 .3 vx.dwell").sum()
    r = "1 0 0 3 array astore vx.rgb " + line
    b = "[0 0 1] vx.rgb " + line
    assert still(r+b)[40,50,2] > still(b+r)[40,50,2]
    assert still("10 22 /Times-Italic findfont 52 scalefont (O) vx.outline").sum() > e
    for i in range(3):
        assert still(f"10 22 42 (\\{200+i}) vx.text").sum() > 1000


def temporal():
    opts = "/Samples 5 /Step .02 /Fast .015 /Slow .05 /Tail .4 "
    line = "20 40 105 40 vx.line"
    decays = [still("vx.time .01 lt {"+line+"} if", opts+f"/Time {t}").sum()
              for t in [0, .02, .04, .06, .08, .1]]
    assert all(a > b for a, b in zip(decays, decays[1:])) and decays[-1] == 0
    assert np.array_equal(still(line, opts), still(line, opts+"/Time 8"))
    scene = b"""<< /Size [128 96] /Duration 1 /FPS 24 >> animation
    (lib/vectrex.ps) run /scene { /scope << /Size [128 96] /Samples 3
    /Time now /Seed 17 >> { vx.time 80 mul 10 add 32 2 vx.dwell } vx.render } def"""
    first = movie(scene, 0, 24)
    middle = movie(scene, .5, 24)
    assert not np.array_equal(first, middle)
    assert np.array_equal(first, movie(scene, 0, 24))
    assert np.abs(middle.astype(float)-movie(scene, .5, 30)).max() <= 1
    assert not np.array_equal(first, movie(scene.replace(b"17", b"18"), 0, 24))
    run(anim, "render", "-", "--to", ".125", "-o", tmp/"tiny.mp4", data=scene)
    assert (tmp/"tiny.mp4").stat().st_size > 512


def scan():
    # A seed angle selects the position in the ordered sweep at t=0.
    line = "10 48 118 48 vx.line"
    def tip(angle):
        image = still(line, f"/Pulse 1 /Seed {angle}")
        return np.argmax(image[45:51, :, 0].sum(axis=0))
    assert 20 < tip(90) < 48 and 75 < tip(270) < 100
    # The scanner is travelling blank in the middle of this sweep.
    jump = "10 48 30 48 vx.line 98 48 118 48 vx.line"
    blank = still(jump, "/Pulse 1 /Seed 215")
    assert blank[:, 56:72].max() == 0
    assert np.array_equal(blank, still(jump))
    # At phase zero the previous sweep still leaves a short luminous tail.
    assert still(line, "/Pulse 1 /Seed 0")[:, -14:].sum() > still(line)[:, -14:].sum()
    for mode in ("mono", "scope", "color", "laser"):
        program = """<< /Size [240 160] /Duration 1 /FPS 30 >> animation
        (lib/vectrex.ps) run /scene { /MODE << /Size [240 160] /Samples 2
        /Time now /Quiet QUIET >> { 20 70 220 70 vx.line
        120 80 48 0 360 arc vx.path 72 80 2 vx.dwell } vx.render } def"""
        active = program.replace("MODE", mode).replace("QUIET", "false").encode()
        quiet = active.replace(b"false", b"true")
        assert np.array_equal(movie(quiet, 0, 30), movie(quiet, .1, 30))
        assert not np.array_equal(movie(active, 0, 30), movie(active, .1, 30))
        assert np.array_equal(movie(active, .5, 30), movie(active, .5, 24))


def audio():
    score.generate(tmp)
    data = tmp/"garden.csv"
    rows = list(csv.reader(data.read_text().splitlines()))
    assert rows[51][-2] == "1.0" and float(rows[50][-2]) < .01
    assert float(rows[-1][1]) == 0
    for col, value in [(0, "-1"), (1, "nan"), (3, "1.1"), (5, "-.01"), (6, "bad")]:
        copy = rows[2].copy()
        rows[2][col] = value
        with data.open("w") as file:
            csv.writer(file).writerows(rows)
        try:
            score.validate(data)
        except ValueError:
            pass
        else:
            raise AssertionError(value)
        rows[2] = copy
    data.write_text("time,rms\n0,0\n0.5,1\n1,0\n")
    probe = b"<< /Size [64 64] /Duration 2 >> animation /scene { /rms signal setgray 0 0 64 64 rectfill } def"
    assert 125 <= movie(probe, .25, 24, "--signals", data).mean() <= 130


def machines():
    run(cat, "--png", png, "gallery/static/machines.ps")
    im = np.asarray(Image.open(png).convert("RGB"))
    for k, (rgb, pixels) in enumerate([([16,23,37],20806), ([12,44,32],27873),
                                        ([28,28,32],20244), ([29,29,30],20202)]):
        x, y = k%2*600, k//2*400
        panel = im[y:y+400,x:x+600]
        assert np.allclose(panel.mean((0,1)), rgb, atol=2.5)
        assert abs((panel.max(2)>90).sum()/pixels - 1) < .18


cat, anim = ".tools/bin/pscat", ".tools/bin/psanim"
with tempfile.TemporaryDirectory() as folder:
    tmp = Path(folder)
    png = tmp/"test.png"
    assert run(cat, "--version").strip() == b"pscat 0.8.0"
    assert run(anim, "--version").strip() == b"psanim 0.3.0"
    assert b"state-ok" in run(cat, "--headless", "tests/state.ps")
    for example in Path("examples").glob("*.ps"):
        if b">> animation" in example.read_bytes():
            movie(example.read_bytes(), .25, 30)
        else:
            run(cat, "--png", png, example)
    for check in [geometry, temporal, scan, audio, machines]:
        check()
        print(check.__name__, "ok")
