// Verify the same flight rules used by the page and the recorded playthrough.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { HZ, INTRO, mission, draw } from '../site-src/sleigh/mission.mjs';
import { cue } from '../site-src/sleigh/score.mjs';
import { loadEngine } from '../.tools/psanim-web/node.js';

const folder = 'build/site/sleigh/';
const engine = await loadEngine();
const meta = engine.open(readFileSync(folder+'command.ps','utf8'));
assert.equal(meta.title,'Sleigh Command');
function picture(g) {
  draw(engine,g);
  const {data} = engine.render(g.time);
  assert.ok(data.some((b,i) => i%4 === 1 && b > 210));
  assert.equal(engine.takePrinted(),'');
}

// Check the first burst, delivery, lights, title and animated hold. The
// underlying game stays frozen, including its score, through each film.
function finale(g,phase) {
  const {score,time,shields,kills} = g;
  for (const frame of [0,15,62,109,130,143,188,232,330]) {
    while (g.endingFrame < frame) g.tick();
    const values = new Map();
    draw({setSignal:(k,v)=>values.set(k,v)},g);
    assert.equal(values.get('phase'),phase);
    assert.ok(Math.abs(values.get('ending')-frame/HZ)<.07);
    picture(g);
  }
  assert.deepEqual([g.score,g.time,g.shields,g.kills],[score,time,shields,kills]);
}

const heard = [];
const idle = mission(1,name=>heard.push(name));
for (let i=0; i<INTRO*HZ; i++) {
  assert.equal(idle.mode,'intro');
  idle.tick();
}
assert.equal(idle.mode,'play');
for (let i=0; i<12*HZ && idle.mode==='play'; i++) idle.tick();
assert.equal(idle.mode,'lost');
assert.equal(idle.shields,0);
assert.equal(idle.score,0);
finale(idle,4);
assert.deepEqual(heard.slice(-2),['boom','lost']);

const run = mission(42,name=>heard.push(name));
run.skip();
for (let i=0; i<4*HZ; i++) run.tick();
assert.equal(run.missiles.length,2);
run.pulse();
run.tick();
assert.equal(run.kills,2);
assert.equal(run.score,300);
run.pulse();
assert.ok(run.pulseAge>0);
picture(run);
run.fire();
const n = run.bursts.length;
run.fire();
assert.equal(run.bursts.length,n);

const waves = new Set();
for (let i=0; i<65*HZ && run.mode==='play'; i++) {
  if (!waves.has(run.wave)) {
    picture(run);
    waves.add(run.wave);
  }
  const target = run.missiles[0];
  if (target && run.time - target.born >= 1.25) {
    run.move(target.x,target.y);
    run.fire();
  }
  run.tick();
  if (run.wave===3 && run.missiles.length && i%80===0) picture(run);
}
assert.equal(run.charge,1);
assert.equal(run.mode,'won');
assert.equal(run.kills,48);
assert.equal(run.shields,3);
assert.deepEqual([...waves],[1,2,3]);
assert.ok(run.score > 48*100+1500);
finale(run,3);
assert.deepEqual(heard.slice(-3),['won','drop','fanfare']);
for (const name of ['boom','drop','fanfare']) {
  const sound = cue(name);
  assert.ok(sound.some(x=>x>.04) && sound.every(x=>Math.abs(x)<1));
}

const info = JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',
  folder+'sleigh-command.mp4'])).streams;
assert.deepEqual(info.map(s=>s.codec_name),['h264','aac']);
assert.equal(Number(info[0].nb_frames),660);
assert.ok(info.every(s => Math.abs(Number(s.duration)-22)<.04));
console.log('Sleigh Command passed the intro, loss, pulse, recharge, victory and trailer checks');
