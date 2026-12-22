"""Measurements on decoded gallery films. Optional reference transcode stays local."""
from pathlib import Path
import sys
import subprocess
import wave

import numpy as np


def decode(path, start, n, size=(960,640)):
    data = subprocess.check_output([
        "ffmpeg", "-v", "error", "-ss", str(start), "-i", path, "-frames:v", str(n),
        "-pix_fmt", "gray", "-f", "rawvideo", "-"
    ])
    return np.frombuffer(data, dtype=np.uint8).reshape(n, size[1], size[0])


def temporal(label, data, fps=30, mask=None):
    if mask is None:
        mask = data.mean(axis=0)>80
    active = data[:,mask].astype(float)
    brightness = active.mean(axis=1)
    delta = np.abs(np.diff(active,axis=0)).mean()
    power = np.abs(np.fft.rfft(brightness-brightness.mean()))
    peak = np.argmax(power[1:])+1
    print(f"{label:18s} mean {active.mean():6.2f} step {delta:5.2f} "
          f"CV {brightness.std()/brightness.mean():6.2%} "
          f"strongest non-DC bin {peak*fps/len(data):5.2f} Hz")
    return active.mean(),delta


def budget():
    movies = [decode("build/budget.mp4",s,27) for s in (0,4.6,9.1)]
    for x,label in zip([164,480,796],["artistic","timed","afterglow"]):
        samples = [data[:,298:390,x-44:x+44] for data in movies]
        mask = samples[0].mean(axis=0)>80
        a,b,c = [temporal(label+" "+part, data, mask=mask)
                 for data,part in zip(samples, ["idle","loaded","return"])]
        assert b[0] < a[0]*.92 and abs(a[0]-c[0]) < .12*a[0]
        if label=="timed":
            assert b[1]>a[1]*2
            busy = b[1]
        if label=="afterglow":
            assert b[1]<busy*.6


def cameras():
    data = decode("build/camera.mp4",0,300)
    for n,rate in enumerate((24,30,60,120)):
        x = 42+n*230
        patch = data[:,185:350,x:x+180]
        longer = data[:,389:554,x:x+180]
        jumps = np.abs(np.diff(patch.astype(np.int16),axis=0)).mean(axis=(1,2))
        print(rate,"fps, visible changes", (jumps>2).sum(),
              "2 and 8 ms mean",round(patch.mean(),2),round(longer.mean(),2))
        assert abs((jumps>2).sum()-(rate*2.5-1))<=3
        assert longer.mean()>patch.mean()*1.12


def audio():
    with wave.open("build/synth.wav","rb") as f:
        src = np.frombuffer(f.readframes(f.getnframes()),"<i2").astype(float)
    data = subprocess.check_output(["ffmpeg","-v","error","-i","build/synth.mp4",
                                    "-vn","-f","s16le","-"])
    out = np.frombuffer(data,"<i2")[:len(src)]
    corr = np.corrcoef(src,out)[0,1]
    print("synth decoded correlation at zero lag",round(corr,6))
    assert len(src)==12*48000 and corr>.98


def reference():
    data = decode("build/approach.mp4",10.25,49)
    temporal("Approach",data[:,400:540,450:600])
    temporal("Approach full",data,mask=np.ones(data.shape[1:],bool))
    if len(sys.argv)>1:
        ref = decode(Path(sys.argv[1]),9,50,(640,480))
        temporal("Vectrex rail",ref[:,128:157,240:300],25)
        temporal("Vectrex full",ref,25,np.ones(ref.shape[1:],bool))


if __name__ == "__main__":
    reference()
    budget()
    cameras()
    audio()
