// Generate the same mono cues for Web Audio and for the trailer sound track.
export const rate = 44100;
const cache = new Map();
const tune = [76,0,79,81,83,0,79,76,74,0,78,0,81,0,0,0,
              72,76,79,84,83,79,76,0,78,81,83,0,79,78,74,0];

export function cue(name, index = 0) {
  const key = name + index;
  if (cache.has(key)) return cache.get(key);
  const tracks = [];
  function tone(f, end, length, volume, at = 0, bell = false) {
    const pcm = new Float32Array(Math.ceil(rate * length));
    for (let i = 0; i < pcm.length; i++) {
      const t = i / rate, u = t / length;
      const phase = Math.PI * 2 * t * (f + (end-f)*u/2);
      const wave = Math.sin(phase) + (bell ? .28 * Math.sin(phase*2.008) + .11 * Math.sin(phase*4.07) : 0);
      pcm[i] = wave * volume * Math.min(1, t*250) * (1-u)**3;
    }
    tracks.push([Math.floor(at * rate), pcm]);
  }
  const chime = (notes, step, vol) => notes.forEach((note,i) => {
    if (note) {
      const hz = 440 * 2**((note-69)/12);
      tone(hz, hz, .93, vol, step*i, true);
    }
  });
  switch (name) {
    case 'ping': tone(988,978,1.2,.19); tone(82,73,1.5,.1); break;
    case 'identify': chime([76,79,83,88],.13,.12); break;
    case 'alarm': tone(234,466,.69,.14,0,true); tone(116,233,.66,.12); break;
    case 'siren': tone(130,25,2.8,.33); tone(600,100,1.3,.14); break;
    case 'wave': chime([67,71,74,79],.094,.13); break;
    case 'beat': {
      const bass = [40,38,36,35][index>>3] + (index%4 === 2 ? 12 : 0);
      if (index%2 === 0) chime([bass],0,.083);
      if (index%4 === 0) tone(105,28,.24,.085);
      chime([tune[index]],0,.045);
      break;
    }
    case 'launch': tone(123,330,.52,.10); break;
    case 'shot': tone(1110,130,.17,.09); break;
    case 'hit': tone(152,25,.43,.22); chime([74 + index*2],0,.09); break;
    case 'pulse': tone(66,1000,.96,.20,0,true); chime([71,74,79,83],.06,.11); break;
    case 'hurt': tone(198,31,.87,.30,0,true); break;
    case 'drop': tone(1250,285,1.23,.1,0,true); break;
    case 'fanfare': {
      // A bell over two harmonised brass voices, resolving on a long G.
      chime([91,86,83,79,83,86,91],.105,.13);
      const phrase = [67,67,67,74,71,74,79];
      phrase.forEach((note,i) => {
        const start = .35 + [0,.15,.3,.48,.91,1.15,1.44][i];
        const f = 440 * 2**((note-69)/12);
        const length = i===6 ? 1.7 : i===3 ? .83 : .36;
        tone(f,f,length,.15,start,true);
        tone(f*.75,f*.75,length,.09,start,true);
        tone(f*.5,f*.5,length,.12,start);
      });
      break;
    }
    case 'boom': {
      tone(145,22,1.3,.34);
      tone(71,26,2.2,.22,.14);
      const noise = new Float32Array(rate*2);
      let seed = 517, low = 0;
      for (let i=0; i<noise.length; i++) {
        seed = Math.imul(1664525,seed) + 1013904223 | 0;
        const u = i/noise.length;
        low += (.036 + .29*Math.exp(-42*u))*(seed/2147483648-low);
        noise[i] = .57*low*(1-u)**2;
      }
      tracks.push([0,noise]);
      break;
    }
    case 'won': chime([67,71,74,79,76,79,83,86,91],.14,.17); break;
    case 'lost': chime([66,64,59,52],.23,.17); break;
  }
  const out = new Float32Array(Math.max(1, ...tracks.map(([i, pcm]) => i + pcm.length)));
  for (const [start, pcm] of tracks) {
    for (let i = 0; i < pcm.length; i++) out[start+i] += pcm[i];
  }
  cache.set(key, out);
  return out;
}
