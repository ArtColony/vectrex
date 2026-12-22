"""Physics contracts. Inspect both pre-optical telemetry and actual pixels."""
from pathlib import Path
from subprocess import check_output
from tempfile import TemporaryDirectory
import math
import numpy as np
from PIL import Image

cat = ".tools/bin/pscat"
anim = ".tools/bin/psanim"
line = "14 48 114 48 vx.line "
base = "/Size [128 96] /Black [0 0 0] /Glass 0 /Ring 0 /Jitter 0 /Turn 0 /Settle 0 /Hz 50 /Budget 1000 /Shutter .02 /Time .018"


def trial(scene=line, opts="", stretch=False):
    source = f"""
(lib/vectrex.ps) run
/art {{ {scene} }} def
/settings << /Mode /Physical {base} {opts}
  /Meter {{ [Energy Distance Draw Blank Period Start Vectors LocalEnergy Excitation Captured] == }}
>> def
"""
    if stretch:
        source += "/plan /mono settings /art load 1 vx.schedule def settings /Plan plan put\n"
    source += "/mono settings /art load vx.render showpage"
    with TemporaryDirectory() as folder:
        target = Path(folder)/"shot.png"
        result = check_output([cat, "--page", "128x96", "--png", target, "-"],
                              input=source.encode())
        image = np.array(Image.open(target).convert("RGB"), dtype=float)[::-1]
    return np.fromstring(result.decode().strip()[1:-1], sep=' '), image


def energy():
    stats, a = trial()
    slower, b = trial(".5 vx.speed "+line)
    twice, c = trial(line*2)
    saturated, _ = trial(opts="/Gamma 2 /Exposure 6 /Bloom 2")
    # At 50,000 units/s a 100-unit stroke costs 2 ms at unit power.
    assert np.allclose(stats[:3], [.002,100,.002])
    assert math.isclose(slower[0], stats[0]*2) and math.isclose(twice[0], slower[0])
    assert np.allclose(stats,saturated)
    assert b.sum() > a.sum() and c.sum() > a.sum()
    dots = [trial(f"64 48 {hold} vx.dwell") for hold in (.25,1,4)]
    assert np.allclose([s[0] for s,_ in dots], [.00002,.00008,.00032])
    assert np.all(np.diff([im.sum() for _,im in dots])>0)
    jump = "10 10 vx.blank 110 80 vx.blank"
    for leak in (0,.24):
        stats, im = trial(jump,f"/Retrace {leak}")
        assert stats[3]>0 and np.isclose(stats[0], leak*stats[3])
        assert (im.sum()>0) == (leak>0)
    crossing = "64 8 64 88 vx.line"
    _, cross = trial(".31 vx.power "+line+crossing)
    assert cross[47:49,63:65].mean() > 1.2*cross[47:49,25:45].mean()


def timing():
    # Single impulse. Distinct ages several refresh periods in the past
    # must continue to decay after drawing has stopped.
    pulse = "vx.time abs .001 lt { .15 vx.power 64 48 2 vx.dwell } if"
    series = [trial(pulse, f"/Time {t} /History 10 /Fast .02 /Tail .25 /Slow .065")[1].sum()
              for t in [.02,.04,.06,.08,.1]]
    assert all(x>y>0 for x,y in zip(series,series[1:])),series
    for age in (.001,.02,.04,.1):
        code = f"""(lib/vectrex.ps) run VX begin 20 dict begin
        /Fast .02 def /Slow .065 def /Tail .25 def /Shutter .011 def
        {age} v.capture v.light == end end"""
        value = float(check_output([cat, "-e", code]))
        def integral(tau):
            return math.exp(-max(0,age-.011)/tau)-math.exp(-age/tau)
        assert np.isclose(value,.75*integral(.02)+.25*integral(.065))
    busy = line + "15 20 115 20 vx.line "*16
    simple, _ = trial(stretch=True)
    loaded, _ = trial(busy,stretch=True)
    assert simple[4]==.02 and loaded[4]>.04
    truncated, _ = trial(busy)
    assert truncated[0]<loaded[0] and truncated[4]==.02
    # Partial current stroke under a short shutter, prehistory off.
    _, partial = trial(opts="/History 1 /Time .0013")
    assert partial[48,25].max()>10 and partial[48,90].max()==0
    short, low = trial(opts="/Shutter .004")
    long, high = trial(opts="/Shutter .03")
    assert np.allclose(short[:7],long[:7]) and low.sum()<high.sum()
    for program in (line, busy):
        seq = [trial(program, f"/Time {t} /Fast .006 /Tail 0",True)[1][47:49,24:104].mean()
               for t in np.arange(.04,.24,.02)]
        if program == line:
            assert np.std(seq)<1
        else:
            assert np.std(seq)>20, seq


def photometer():
    opts = "/Probe [64 48 5] /History 1 /Fast .012 /Tail 0"
    a, _ = trial(opts=opts)
    twice, _ = trial(scene=line*2, opts=opts)
    slow, _ = trial(scene=".5 vx.speed "+line, opts=opts)
    short, _ = trial(opts=opts+" /Shutter .001 /Exposure 5")
    # Pulse width in a disc of diameter 10 at unit and half velocity.
    assert np.isclose(a[7],.0002)
    assert np.isclose(twice[7],.0004) and np.isclose(slow[7],.0004)
    assert np.allclose(a[:9],short[:9]) and a[9]>short[9]
    assert np.isclose(a[8],a[7]*math.exp(-(.018-64/50000)/.012))
    assert np.isclose(a[7],a[8]+a[9])
    blank, _ = trial("14 48 vx.blank 114 48 vx.blank",opts)
    assert np.all(blank[7:]==0)
    compensated, _ = trial(".5 vx.speed "+line, opts+" /Compensate 1")
    assert np.isclose(compensated[7],a[7])
    transient, _ = trial(opts=opts+" /Extinction 3")
    late, _ = trial(opts=opts+" /Ignition 3")
    assert transient[0]>a[0]>late[0]
    angled = "14 48 moveto 64 48 lineto 64 84 lineto vx.path"
    straight, plain = trial(angled,opts)
    pause, _ = trial(angled,opts+" /Turn 4")
    ring, bent = trial(angled,opts+" /Ring 4")
    assert np.isclose(pause[7]-straight[7],4/50000)
    assert np.isclose(ring[0],straight[0]) and not np.array_equal(plain,bent)
    # High optical exposure must leave the local ledger untouched.
    bright, _ = trial(opts=opts+" /Exposure 6 /Bloom 1.5 /Gamma 1.6")
    assert np.allclose(bright,a)


def replay():
    code = f"""<< /Size [128 96] /Duration 1 /FPS 30 >> animation
(lib/vectrex.ps) run /art {{ {line} vx.time .3 gt {{ 10 {{ 0 15 110 15 vx.line }} repeat }} if }} def
/opts << {base} /Mode /Physical /Jitter .43 /Seed 71 >> def
/plan /console opts /art load 1 vx.schedule def
/scene {{ opts /Plan plan put opts /Time now put /console opts /art load vx.render }} def"""
    with TemporaryDirectory() as folder:
        path = Path(folder)/"frame.png"
        def shot(rate):
            check_output([anim, "frame","-","--at",".5","--fps",str(rate),"-o",path],input=code.encode())
            return np.asarray(Image.open(path)).copy()
        first = shot(24)
        for rate in [30,60,120,24]:
            assert np.array_equal(shot(rate),first)


if __name__ == "__main__":
    energy()
    timing()
    photometer()
    replay()
    print("energy, decay, blanking, fixed and elastic clocks, optics and shutter OK")
