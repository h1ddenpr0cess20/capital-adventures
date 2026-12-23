import { createClaudecaster, createClaudegear, createDrumKit, createMicrophone } from 'madness-engine/instruments';
import { copy, createKit, random } from '../ink.js';
import { SONG } from '../text.js';

/** The Apology, live: notes come down four lanes, and what he plays is what is heard. 120 beats a minute, so his hands keep time (they are the engine's). */
export const BEAT = 0.5, BARS = SONG.length * 2, EIGHTH = BEAT / 2;
const CHORDS = [[57, 60, 64], [60, 64, 67], [55, 59, 62], [50, 54, 57]], COUNT_IN = 4 * BEAT;
/** Seconds early or late that still counts, and that counts in full; seconds a note is in sight. */
const LATE = 0.15, TIGHT = 0.075, AHEAD = 1.7;
/** Which eighths of a bar are played: the first third of the song is easy, and the last is not. */
const RHYTHMS = [[[0, 4], [0, 2, 4], [0, 4, 6]], [[0, 2, 4, 6], [0, 3, 4, 6], [0, 2, 4, 5]], [[0, 2, 3, 4, 6], [0, 1, 2, 4, 6], [0, 2, 4, 5, 6, 7]]];

/** The notes: [{ t (seconds), lane, chord }], the last bar one long chord. */
export function chart(seed = 8) {
  const rand = random(seed), out = [];
  let lane = 0;
  for (let bar = 0; bar < BARS; bar++) {
    const hard = RHYTHMS[Math.min(2, Math.floor((bar / BARS) * 3))], steps = bar === BARS - 1 ? [0] : hard[Math.floor(rand() * hard.length)];
    for (const e of steps) { lane = (lane + 1 + Math.floor(rand() * 3)) % 4; out.push({ t: bar * 4 * BEAT + e * EIGHTH, lane, chord: CHORDS[bar % 4] }); }
  }
  return out;
}

/** The backs of people's heads. */
function fans(GFX, add) {
  const kinds = [0, 1, 2].map((i) => { const k = createKit(GFX, { seed: 60 + i }); k.ball([0, 1.6, 0], 0.13, { scale: [0.9, 1.15, 1], fill: i === 1 ? 'paper' : 'ink' }); k.can([0, 1.36, 0], 0.055, 0.14); k.round(new GFX.SphereGeometry(0.27, 16, 10), [0, 1.12, 0], { scale: [1, 1, 0.55], fill: i === 1 ? 'ink' : 'paper' }); k.can([0, 0.3, 0], 0.2, 0.82, { r2: 0.255, fill: i === 1 ? 'ink' : 'paper' }); if (i !== 1) for (const s of i ? [1] : [-1, 1]) { k.stroke([[s * 0.24, 1.22, 0], [s * 0.36, 1.5, -0.06], [s * 0.27, 1.86, -0.08]], { w: 0.032 }); k.ball([s * 0.27, 1.9, -0.08], 0.05); if (i) k.box([0.27, 1.93, -0.1], [0.1, 0.17, 0.02], { fill: 'ink' }); } return k.build('fan'); });
  const rand = random(77), all = [];
  for (let row = 0; row < 3; row++) for (let i = -7; i <= 7; i++) {
    const g = add(copy(GFX, kinds[Math.floor(rand() * 3)])), x = i * 0.78 + (row % 2) * 0.4 + (rand() - 0.5) * 0.2;
    g.position.set(x, 0, 2.6 + row * 0.75); g.scale.setScalar(0.9 + 0.16 * rand());
    all.push({ g, at: rand() * 0.5, high: 0.5 + rand() });
  }
  return all;
}

export async function play({ game, GFX, ui, sound, nicky, add, begin }, { instrument }) {
  const { man } = nicky, notes = chart(), crowd = fans(GFX, add), clip = instrument === 'mic' ? 'sing' : 'play', { spots, ground } = game.set;
  nicky.place(spots.play[0], spots.play[1], 0, ground);
  let kit = null;
  if (instrument === 'guitar') man.putOn(createClaudecaster(GFX));
  else if (instrument === 'bass') man.putOn(createClaudegear(GFX));
  else { kit = instrument === 'drums' ? createDrumKit(GFX) : createMicrophone(GFX, { stand: 'straight' }); nicky.group.add(kit.group); if (instrument === 'drums') man.sitAt(kit); else man.singAt(kit); }
  man.setPixelRatio(game.stage.renderer.getPixelRatio());
  nicky.act({ clip: instrument === 'drums' ? clip : 'idle', time: 0 }, { stay: true });
  // (On a wide page he is to the left of the notes; on a tall one, above them.)
  const tall = innerWidth < innerHeight * 1.1, aim = tall ? { x: 0, y: 0.9, z: 0, zoom: 0.9, yaw: 0.1, pitch: 0.1 } : { x: 1.15, y: 1.75, z: 0, zoom: 0.76, yaw: 0.1, pitch: 0.1 };
  game.shot(aim, true);
  sound.mood(null);
  await begin('The Apology', ['Hit each note as it reaches the line.', ui.touch ? 'Tap the lanes.' : 'The arrow keys, or D F J K.', 'You wrote this in the elevator.']);

  // The highway, inked on a canvas of its own.
  const board = ui.show(ui.el('canvas', { id: 'highway', className: tall ? '' : 'aside' })), words = ui.show(ui.el('div', { id: 'karaoke', className: `pen ${tall ? '' : 'aside'}` })), g = board.getContext('2d'), labels = ui.touch ? ['', '', '', ''] : ['←', '↓', '↑', '→'], flash = [0, 0, 0, 0];
  let W = 0, H = 0;
  const fit = () => { const r = Math.min(devicePixelRatio || 1, 2); W = Math.min(400, innerWidth * 0.94); H = innerHeight * (tall ? 0.5 : 0.8); Object.assign(board, { width: W * r, height: H * r }); board.style.width = `${W}px`; board.style.height = `${H}px`; g.setTransform(r, 0, 0, r, 0, 0); };
  fit();
  addEventListener('resize', fit);
  let t = -COUNT_IN - 0.4, start = null, eighth = -8, first = 0, streak = 0, best = 0, got = 0, line = -1, wow = 0, sour = 0;

  const strike = (lane) => {
    flash[lane] = 1;
    const n = notes.find((q) => !q.done && q.lane === lane && Math.abs(q.t - t) < LATE);
    if (!n) { if (t > -0.3) { sour = 1; streak = 0; if (instrument === 'drums') sound.drum(['kick', 'snare', 'tom', 'crash'][lane], 0, 0.6); else sound.clam(); } return; }
    n.done = 'hit';
    const tight = Math.abs(n.t - t) < TIGHT;
    got += tight ? 1 : 0.7;
    streak++; best = Math.max(best, streak);
    wow = 1;
    sound.note(instrument, lane, n.chord);
    if (streak === 15) ui.toast('Someone nodded!');
    if (streak === 40) ui.toast('Legal is crying!');
  };
  board.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(Math.max(0, Math.min(3, Math.floor(((e.clientX - board.getBoundingClientRect().left) / W) * 4)))); });

  function draw() {
    const lane = W / 4, hit = H - 58, y = (at) => hit - ((at - t) / AHEAD) * (hit + 30), r = Math.min(27, lane * 0.3);
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.strokeStyle = g.fillStyle = '#000';
    for (let i = 0; i <= 4; i++) { g.lineWidth = i % 4 ? 1 : 3; g.beginPath(); g.moveTo(i * lane, 0); g.lineTo(i * lane, H); g.stroke(); }
    // Bar lines and beats.
    for (let b = Math.ceil(t / BEAT); b * BEAT < t + AHEAD; b++) { g.lineWidth = b % 4 ? 0.6 : 2; g.beginPath(); g.moveTo(0, y(b * BEAT)); g.lineTo(W, y(b * BEAT)); g.stroke(); }
    g.lineWidth = 4; g.beginPath(); g.moveTo(0, hit); g.lineTo(W, hit); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '30px "Patrick Hand", cursive';
    for (let i = 0; i < 4; i++) {
      const x = (i + 0.5) * lane;
      g.beginPath(); g.arc(x, hit, r * (1 + 0.25 * flash[i]), 0, Math.PI * 2); g.fillStyle = flash[i] > 0.4 ? '#000' : '#fff'; g.fill(); g.lineWidth = 3; g.stroke();
      g.fillStyle = flash[i] > 0.4 ? '#fff' : '#000'; g.fillText(labels[i], x, hit + 1);
    }
    for (const n of notes) {
      if (n.done || n.t > t + AHEAD) continue;
      const x = (n.lane + 0.5) * lane, at = y(n.t);
      if (at > H + 30) continue;
      g.beginPath(); g.ellipse(x, at, r, r * 0.66, -0.25, 0, Math.PI * 2); g.fillStyle = '#000'; g.fill();
      g.beginPath(); g.arc(x - r * 0.3, at - r * 0.2, r * 0.17, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    }
  }

  await game.run({
    press(name) { if (name.startsWith('lane')) strike(Number(name[4])); },
    update(dt) {
      // By the sound's clock when there is one, so the band and the notes cannot drift apart.
      if (sound.ticking) { start ??= sound.now() - t; t = sound.now() - start; } else { start = null; t += dt; }
      while (eighth * EIGHTH < t + 0.14) {
        const at = eighth * EIGHTH - t, bar = Math.floor(eighth / 8);
        if (at > -0.1) { if (eighth < 0) { if (eighth % 2 === 0) sound.drum('hat', Math.max(0, at), 2); } else if (bar < BARS - 1 || eighth % 8 === 0) sound.band(eighth, CHORDS[bar % 4], Math.max(0, at), instrument); }
        eighth++;
      }
      while (first < notes.length && (notes[first].done || notes[first].t < t - LATE)) { if (!notes[first].done) { notes[first].done = 'missed'; streak = 0; } first++; }
      const over = notes.filter((n) => n.t < t - LATE || n.done).length, share = over ? got / over : 0;
      nicky.act(t < -0.05 && instrument !== 'drums' ? { clip: 'idle' } : { clip, time: Math.max(0, t) }, { stay: true });
      for (let i = 0; i < 4; i++) flash[i] = Math.max(0, flash[i] - dt * 6);
      wow = Math.max(0, wow - dt * 3); sour = Math.max(0, sour - dt * 2);
      for (const c of crowd) c.g.position.y = 0.17 * share * c.high * Math.abs(Math.sin(((t + c.at * 0.12) / BEAT) * Math.PI)) + (t < 0 ? 0 : 0.012 * Math.sin(t * 2 + c.at * 9));
      aim.yaw = 0.1 + 0.16 * Math.sin(t * 0.3); aim.zoom = (tall ? 0.9 : 0.76) - 0.06 * Math.sin(t * 0.16);
      const now = Math.max(0, Math.min(SONG.length - 1, Math.floor(t / (8 * BEAT))));
      if (now !== line) { line = now; words.replaceChildren(ui.el('div', { textContent: SONG[line] }), ui.el('div', { className: 'soft', textContent: SONG[line + 1] ?? '' })); }
      ui.panel(t < 0 ? `${Math.min(4, Math.max(1, 5 - Math.ceil(-t / BEAT)))}...` : `sincerity: ${Math.round(share * 100)}%     streak: ${streak}`);
      draw();
      if (t > BARS * 4 * BEAT + 0.6) game.finish();
    },
  });
  removeEventListener('resize', fit);
  board.remove(); words.remove();
  const score = Math.min(1, got / notes.length);
  if (instrument !== 'drums') nicky.act({ clip: 'bow' }, { length: 1.8 });
  sound.crowd(0.12 + 0.4 * score, 2);
  ui.toast(score > 0.8 ? 'A standing ovation!' : score > 0.45 ? 'Polite applause.' : 'Someone booed in Slack.');
  await new Promise((r) => setTimeout(r, 1900));
  man.remove(man.instrument); man.getUp(); man.leaveMic();
  if (kit) nicky.group.remove(kit.group);
  nicky.act(null);
  return { score, best };
}
