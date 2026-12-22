"""Night bus, 120 bpm. Synthesize a 12-second score and measure the actual mix."""
from pathlib import Path
import csv
import wave

import numpy as np

RATE = 48000
SECONDS = 12
BANDS = 16


def render(out):
    out.mkdir(parents=True, exist_ok=True)
    t = np.arange(SECONDS*RATE)/RATE
    bass, bells, drums = np.zeros((3,len(t)))
    rng = np.random.default_rng(918)
    for step in range(96):
        pos = step*RATE//8
        hi = min(len(t),pos+RATE)
        s = slice(pos,hi)
        u = t[:hi-pos]
        tonic = (38, 34, 41, 36, 38, 45)[step//16]
        freq = 440 * 2**((tonic-69)/12)
        if step%4==0:
            drums[s] += .53*np.sin(2*np.pi*(48*u+2.3*(1-np.exp(-37*u))))*np.exp(-14*u)
        if step%4==2 or step%16 in (13,15):
            drums[s] += .055*rng.normal(size=len(u))*np.exp(-55*u)
        if step%8 in (0,3,6):
            a = u*2*np.pi*freq
            bass[s] += .26*(1-np.exp(-300*u))*np.exp(-7*u)*(np.sin(a)+.3*np.sin(2*a))
        if step%8 in (0,2,3,5,7):
            n = (24,31,36,39,31,43,24,36)[step%8] + (12 if step%32==15 else 0)
            a = u*2*np.pi*freq*2**(n/12)
            bells[s] += .135*(1-np.exp(-440*u))*np.exp(-7*u)*np.sin(a+2.4*np.sin(2*a)*np.exp(-12*u))
    echo = np.zeros_like(t)
    for j in (1,2,3):
        lag = j*RATE*3//8
        echo[lag:] += bells[:-lag]*(.38**j)
    mix = .91*np.tanh(bass+drums+bells+echo)*np.clip((SECONDS-t)*3,0,1)
    with wave.open(str(out/'synth.wav'), 'wb') as f:
        f.setparams((1,2,RATE,len(t),'NONE',''))
        f.writeframes((32767*mix).astype('<i2').tobytes())
    padded = np.pad(mix,1024)
    window = np.hanning(2048)
    cuts = np.geomspace(33,15000,BANDS+1)
    bins = np.fft.rfftfreq(len(window),1/RATE)
    with (out/'synth.csv').open("w",newline='') as f:
        writer = csv.writer(f)
        writer.writerow(["time","level","kick","tone",*[f"b{i}" for i in range(BANDS)]])
        for k in range(SECONDS*100+1):
            start = k*RATE//100
            spectrum = np.abs(np.fft.rfft(window*padded[start:start+2048]))/512
            levels = [np.max(spectrum[(bins>=a)&(bins<b)], initial=0) for a,b in zip(cuts,cuts[1:])]
            norm = np.clip(np.log1p(45*np.array(levels))/3.3,0,1)
            if k==SECONDS*100:
                norm[:] = 0
            writer.writerow([k/100, np.mean(norm), max(norm[:3]), max(norm[6:12]), *norm])


if __name__=="__main__":
    render(Path("build"))
