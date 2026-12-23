import '@fontsource/patrick-hand';
import './style.css';
import { createStage } from 'madness-engine/stage';
import { createInput } from 'madness-engine/input';
import { defineView } from 'madness-engine/view';
import { saveSlot } from 'madness-engine/storage';
import { createGame } from './game.js';
import { createDirector } from './director.js';
import { createSound } from './sound.js';
import { createUi } from './ui.js';
import { DAYS, START, tell } from './story.js';
import { short } from './text.js';

const params = new URLSearchParams(location.search), host = document.getElementById('game'), root = document.getElementById('ui'), loading = document.getElementById('loading');
const slot = saveSlot('capital-adventures.v1');

/** What was saved, if it is a week as START is. */
function saved() {
  const w = slot.read();
  if (!w || !(w.day > 0 && w.day < DAYS.length) || !['users', 'fund', 'clout'].every((k) => Number.isFinite(w[k]))) return null;
  // (Tuesday cannot be told without what was shipped on Monday, nor Friday without what was chosen on Thursday.)
  if (w.day === 1 && !w.shipped?.breaks) return null;
  if (w.day === 4 && !['oracle', 'honest', 'short'].includes(w.choice)) return null;
  return { ...START, ...w };
}

async function open() {
  // The lettering is drawn into the world, so it has to be here first.
  await Promise.race([document.fonts.load('40px "Patrick Hand"'), new Promise((r) => setTimeout(r, 3000))]);
  const { createView } = defineView({ home: { yaw: 0.2, pitch: 0.27, zoom: 1 }, limits: { pitch: [0.05, 1.2], zoom: [0.2, 3] } });
  const stage = await createStage(host, { view: createView(), backdrop: '#ffffff', shadows: false, lens: { distance: 8, fov: 34 }, label: 'capital adventures' });
  const sound = createSound(), ui = createUi(root, sound);
  let game = null;
  const input = createInput(host, {
    anchor: () => (game?.set ? game.onPage(game.nicky.x, game.nicky.y + 0.8, game.nicky.z) : null),
    presses: {
      Enter: 'act', Space: 'act', KeyF: ['act', 'lane1'], KeyJ: 'lane2', KeyK: 'lane3', KeyD: ['right', 'lane0'], KeyM: 'mute',
      ArrowLeft: ['left', 'lane0'], ArrowDown: ['down', 'lane1'], ArrowUp: ['up', 'lane2'], ArrowRight: ['right', 'lane3'], KeyA: 'left', KeyW: 'up', KeyS: 'down',
      Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4',
    },
    padPresses: (b, sx, sy) => ({ act: b(0), up: b(12) || sy < -0.6, down: b(13) || sy > 0.6, left: b(14) || sx < -0.6, right: b(15) || sx > 0.6, lane0: b(14) || b(2), lane1: b(13) || b(0), lane2: b(12) || b(3), lane3: b(15) || b(1) }),
  });
  game = createGame({ stage, input, ui, sound });
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => sound.audio.wake());
  ui.mute.addEventListener('click', () => ui.muted(sound.audio.toggleMute()));
  ui.muted(sound.audio.muted);
  ui.prompt.addEventListener('click', () => game.act());

  const asked = params.get('day') === null ? null : Math.max(0, Math.min(DAYS.length - 1, Number(params.get('day')) || 0));
  const before = saved();

  game.go('office', 'desk');
  for (const a of game.here) a.group.visible = a === game.nicky;
  game.nicky.place(1.2, 0.9, 0.25);
  game.nicky.act({ clip: 'dance', dance: 'bounce' }, { stay: true });
  const narrow = innerWidth < innerHeight;
  game.shot({ x: narrow ? 0.7 : -0.35, y: narrow ? 1.5 : 1.25, z: 0.6, zoom: narrow ? 0.9 : 0.62, yaw: 0.2, pitch: 0.12 }, true);
  stage.run(game.update);

  async function title() {
    const { el } = ui, new_ = el('button', { className: 'pen', textContent: 'New week' }), on = before && el('button', { className: 'pen', textContent: `Continue: ${DAYS[before.day][0]}` });
    const buttons = on ? [on, new_] : [new_];
    const page = ui.show(el('div', { id: 'title' }, el('h1', { innerHTML: 'Capital<br>Adventures' }), el('div', { className: 'sub', textContent: 'He runs product. He runs a fund. He is not good at either of those things.' }), el('nav', {}, ...buttons), el('footer', { textContent: 'Everyone and everything in this is made up. Any resemblance to a real product launch is a cry for help.' })));
    loading.remove();
    const which = await ui.pickOne(buttons);
    page.remove();
    return on && which === 0 ? before : { ...START };
  }
  // (Started on another day with nothing saved, the numbers are about what they would be.)
  const was = [[412e6, 40e6, 12_400], [403e6, 25e6, 45e3], [60e6, 25e6, 75e3], [60e6, 41e3, 115e3], [104e6, 41e3, 155e3]][asked ?? 0];
  const week = asked === null ? await title() : { ...START, users: was[0], fund: was[1], clout: was[2], shipped: { ships: 'You can now like a like', breaks: 'Every like sends a notification. You can like the notification.' }, choice: 'honest', ...before, day: asked };
  loading.remove();
  sound.audio.wake();
  ui.set(week);
  const director = createDirector(game, week);
  // For looking into from the console, and for driving in a test.
  globalThis.capital = { game, week, director, ui };

  const end = await tell(director, week, (w) => slot.write(w));
  slot.write(null);
  await ending(end);

  async function ending({ title: name, line, rank }) {
    const { el } = ui, again = el('button', { className: 'pen', textContent: 'Another week' });
    sound.win();
    ui.stats(false);
    const stat = (label, value) => el('div', { className: 'pen', textContent: `${label}: ${value}` });
    ui.show(el('div', { id: 'end', className: 'over' }, el('p', { textContent: 'Ending: one of three' }), el('h1', { textContent: name }), el('p', { textContent: line }),
      el('div', { className: 'row big' }, stat('Users', short(week.users)), stat('Fund', `$${short(week.fund)}`), stat('Clout', short(week.clout))),
      el('p', { className: 'big', textContent: `You are now: ${rank}` }),
      el('p', { textContent: 'Nicky Porter will return in "Series B."' }), el('div', { className: 'row' }, again),
      el('p', { className: 'fine', textContent: 'Everyone and everything in this is made up. No users were harmed, because there weren\'t any.' })));
    await ui.pickOne([again]);
    location.search = '';
  }
}
open().catch((err) => {
  console.error(err);
  loading.textContent = 'The pen ran out. This needs a browser with WebGL 2 or WebGPU.';
});
