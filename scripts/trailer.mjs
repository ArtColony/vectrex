// Render the social image, initial loading screen, and a short autoplay-free
// movie of an actual run through the widget. No external images or audio.
import {loadEngine} from '../.tools/psanim-web/node.js';
import {readFileSync, writeFileSync} from 'node:fs';
import {once} from 'node:events';
import {spawn, execFileSync} from 'node:child_process';
import {HZ, mission, draw} from '../site-src/sleigh/mission.mjs';
import {cue, rate} from '../site-src/sleigh/score.mjs';

const out = 'build/site/sleigh/';
const source = readFileSync(out+'command.ps', 'utf8');
const engine = await loadEngine();
const raw = ['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba'];
engine.open(source, {scale:1.5});
for (const poster of [0,1]) {
  engine.setSignal('poster',poster);
  const {data} = engine.render(poster/60);
  execFileSync('ffmpeg',[...raw,'-s','1440x810','-i','-','-frames:v','1',
    out+(poster?'sleigh-command.png':'start.png')], {input:data});
}
if (process.argv.includes('--stills')) process.exit(0);

const fps = 30, seconds = 22;
const audio = new Float32Array(rate * seconds);
let tick = 0;
const game = mission(2426, (event, value) => {
  const start = tick * rate/HZ;
  const clip = cue(event,value);
  for (let i=0; i<clip.length && i+start<audio.length; i++) audio[start+i] += clip[i];
});
const movie = spawn('ffmpeg',[...raw,'-s','960x540','-r',String(fps),'-i','-',
  '-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','fast','build/sleigh-video.mp4'],
  {stdio:['pipe','inherit','inherit']});
const finished = once(movie,'exit');
engine.open(source);
for (tick=0;tick<seconds*HZ;tick++) {
  const t = tick/HZ;
  if (t < 19.5) {
    const target = game.missiles[0];
    if (target && game.time - target.born >= 1.85) {
      game.move(target.x, target.y);
      game.fire();
    } else if (target) {
      const [x,y] = game.aim;
      game.move(x+(target.x-x)*.075,y+(target.y-y)*.075);
    }
    game.tick();
    if (tick%2 === 0) draw(engine,game);
  } else if (tick%2 === 0) {
    if (t === 19.5) {
      engine.setSignal('phase',0);
      engine.setSignal('poster',1);
      const clip = cue('won');
      audio.set(clip, tick*rate/HZ);
    }
    engine.setSignal('elapsed',t-19.5);
  }
  if (tick%2 === 0) {
    const pixels = Buffer.from(engine.render(t).data);
    if (!movie.stdin.write(pixels)) await once(movie.stdin,'drain');
  }
}
movie.stdin.end();
if ((await finished)[0] !== 0 || game.kills < 3) throw Error('trailer capture failed');
writeFileSync('build/sleigh.f32',audio);
execFileSync('ffmpeg',['-loglevel','error','-y','-i','build/sleigh-video.mp4',
  '-f','f32le','-ar',String(rate),'-ac','1','-i','build/sleigh.f32',
  '-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',out+'sleigh-command.mp4']);
console.log('Rendered poster and trailer with',game.kills,'intercepts');
