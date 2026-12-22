import {mission, HZ, draw} from './mission.mjs';
import {cue, rate} from './score.mjs';
import {installViewer} from './source.mjs';

const el = id => document.getElementById(id);
const player = document.querySelector('psanim-widget');
const help = el('instructions');
const keys = new Set();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let game, paused, last, bank = 0, high = 0, audio, muted = false, pointer;
try { high = Number(localStorage.getItem('sleigh.best')) || 0; } catch {}
const pads = n => String(n).padStart(6,'0');
el('best').textContent = pads(high);

function wakeAudio() {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume().catch(() => {});
}
function play(name, i) {
  if (muted || !audio) return;
  const pcm = cue(name, i);
  const buffer = audio.createBuffer(1,pcm.length,rate);
  buffer.copyToChannel(pcm,0);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
}

function resetInput() {
  keys.clear();
  pointer = null;
  if (game) game.firing = false;
}
function begin(retry = false) {
  wakeAudio();
  resetInput();
  game = mission(Math.floor(Math.random()*4294967296), play);
  if (retry) game.skip();
  paused = false;
  last = performance.now();
  bank = 0;
  player.setAttribute('fps','60');
  player.focus({preventScroll:true});
  refresh();
  draw(player, game);
}
function showTitle() {
  resetInput();
  game = null;
  paused = false;
  player.setSignal('phase',0);
  player.setAttribute('fps','15');
  refresh();
  el('start').focus({preventScroll:true});
}
function pause() {
  if (!game || ended()) return;
  paused = !paused;
  resetInput();
  last = performance.now();
  if (!paused) {
    wakeAudio();
    player.focus({preventScroll:true});
  }
  refresh();
}
function ended() { return game?.mode === 'won' || game?.mode === 'lost'; }
function results() {
  return ended() && game.endingFrame >= (game.mode === 'won' ? 3.6 : 3) * HZ;
}
function refresh() {
  const active = game && !paused && !ended();
  const playing = active && game.mode === 'play';
  el('start').hidden = !!game;
  el('pause').hidden = !active;
  el('skip').hidden = !active || game.mode !== 'intro';
  el('overlay').hidden = !(paused || results());
  el('overlay').classList.toggle('results',results());
  el('tube').classList.toggle('playing', !!playing);
  el('pulse').disabled = !playing || game.charge < 1;
  let status = 'Sleigh Command. Start the mission.';
  if (active) {
    status = playing ? 'Protect Santa. Wave ' + game.wave + ' of 3. ' + game.shields + ' shields.' :
      'Christmas Eve. NORAD’s rogue AI misidentifies Santa as an imminent nuclear threat and launches ICBMs.';
  }
  if (paused || ended()) {
    const win = game.mode === 'won';
    const title = paused ? 'Paused' : win ? 'Mission accomplished' : 'Sleigh down';
    const detail = paused ? 'Santa can wait.' :
      game.kills + ' intercepted  ·  ' + pads(game.score) + ' points' + (game.score > high ? '  ·  New best!' : '');
    if (!paused && game.score > high) {
      high = game.score;
      el('best').textContent = pads(high);
      try { localStorage.setItem('sleigh.best', high); } catch {}
    }
    el('overlay').querySelector('h2').textContent = title;
    el('overlay').querySelector('p').textContent = detail;
    el('again').textContent = paused ? 'Resume' : 'Play again';
    if (paused || results()) el('again').focus({preventScroll:true});
    status = title + '. ' + detail;
  }
  el('status').textContent = status;
  player.setAttribute('alt',status);
}

function frame(now) {
  if (!game) {
    player.setSignal('elapsed', reduced.matches ? 0 : Math.floor(now*.015)/15);
  } else if (!paused && !(results() && reduced.matches)) {
    bank += Math.min(.15, Math.max(0,(now-last)/1000));
    last = now;
    const {mode, wave, shields} = game;
    const showing = results();
    while (bank >= 1/HZ) {
      if (ended()) {
        game.tick();
        bank -= 1/HZ;
        continue;
      }
      const down = (a,b) => Number(keys.has(a) || keys.has(b));
      const dx = down('ArrowRight','KeyD') - down('ArrowLeft','KeyA');
      const dy = down('ArrowUp','KeyW') - down('ArrowDown','KeyS');
      const speed = 552 / HZ / (Math.hypot(dx,dy)||1);
      game.move(game.aim[0]+dx*speed,game.aim[1]+dy*speed);
      game.firing = pointer != null || keys.has('Space');
      game.tick();
      bank -= 1/HZ;
    }
    draw(player,game);
    if (mode !== game.mode || wave !== game.wave || shields !== game.shields) refresh();
    if (!showing && results()) {
      player.setAttribute('fps','15');
      el('overlay').hidden = false;
      el('overlay').classList.add('results');
      if (!document.querySelector('dialog[open]')) el('again').focus({preventScroll:true});
    }
    el('pulse').disabled = game.mode !== 'play' || game.charge < 1;
  }
  requestAnimationFrame(frame);
}

function point(event) {
  if (game?.mode !== 'play' || paused || (pointer != null && event.pointerId !== pointer)) return;
  const b = player.getBoundingClientRect();
  game.move((event.clientX-b.left)*960/b.width, (b.bottom-event.clientY)*540/b.height);
}
player.addEventListener('pointermove',point);
player.addEventListener('pointerdown', event => {
  if (game?.mode !== 'play' || paused || event.button !== 0 || pointer != null) return;
  player.setPointerCapture(event.pointerId);
  pointer = event.pointerId;
  point(event);
  game.fire();
});
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  player.addEventListener(type, event => {
    if (event.pointerId === pointer) pointer = null;
  });
}
player.oncontextmenu = event => event.preventDefault();
el('start').onclick = () => begin();
el('again').onclick = () => paused ? pause() : begin(true);
el('menu').onclick = showTitle;
el('pause').onclick = pause;
el('skip').onclick = () => {
  game.skip();
  refresh();
  player.focus({preventScroll:true});
};
el('pulse').onclick = () => game.pulse();
el('sound').onclick = () => {
  muted = !muted;
  el('sound').setAttribute('aria-pressed', String(!muted));
  if (muted) audio?.suspend();
  else { wakeAudio(); play('identify'); }
};
el('full').hidden = !document.fullscreenEnabled;
el('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { el('full').hidden = true; }
};
function pauseForDialog() {
  if (game && !paused && !ended()) pause();
}
installViewer(pauseForDialog);
el('help').onclick = () => {
  pauseForDialog();
  help.showModal();
};
el('copy').onclick = async () => {
  const url = document.querySelector('link[rel=canonical]').href;
  try {
    await navigator.clipboard.writeText(url);
    el('copy').querySelector('span').textContent = 'Link copied!';
    setTimeout(() => el('copy').querySelector('span').textContent = 'Copy game link',1800);
  } catch { window.prompt('Copy the game link',url); }
};
window.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
  const k = e.code;
  if ((k === 'Space' || k === 'Enter') && e.target.closest('a,button') &&
      (e.target.matches(':focus-visible') || !game || ended() || paused)) return;
  if (!['Space','Enter','ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyA','KeyW','KeyS',
         'KeyD','KeyE','KeyP','KeyM','KeyF','Escape'].includes(k)) return;
  e.preventDefault();
  if (e.repeat) return;
  if (k === 'KeyM') return el('sound').click();
  if (k === 'KeyF') return el('full').click();
  if (!game) {
    if (k === 'Enter' || k === 'Space') el('start').click();
    return;
  }
  if (k === 'KeyP' || k === 'Escape') return pause();
  if (ended() && !results()) return;
  if (paused || results()) {
    if (k === 'Enter' || k === 'Space') el('again').click();
    return;
  }
  if (game.mode === 'intro') {
    if (k === 'Enter' || k === 'Space') el('skip').click();
    return;
  }
  keys.add(k);
  if (k === 'Space') game.fire();
  if (k === 'KeyE') game.pulse();
});
window.addEventListener('keyup', e => keys.delete(e.code));
function leave() {
  resetInput();
  if (game && !paused && !ended()) pause();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
window.addEventListener('blur', leave);

function fail(error) {
  console.error(error);
  game = null;
  for (const id of ['start','skip','overlay','pause']) el(id).hidden = true;
  el('error').hidden = false;
}
player.addEventListener('psanim-error', e => fail(e.detail));
player.addEventListener('psanim-load', () => {
  el('start').disabled = false;
  el('start').textContent = 'Start mission';
  requestAnimationFrame(frame);
}, {once:true});
try {
  await import('./engine/widget.js');
  player.setAttribute('src','command.ps');
} catch (error) { fail(error); }
