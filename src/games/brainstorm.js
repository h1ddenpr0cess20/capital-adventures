import { FEATURES } from '../text.js';
import { createKit, sign } from '../ink.js';

/** The brainstorm: notes come off the ceiling, good ideas and bad, and he catches what he likes. He ships a bad one. */
const TIME = 34, REACH = 0.68, INVITES = ['SYNC 9:00', 'PRE-SYNC\n8:55', 'SYNC ABOUT\nSYNCS', 'QUICK CHAT\n(3 hours)'];
const FLOOR = { x0: -5, x1: 3.2, z0: 0.55, z1: 2.3 };

/** What gets shipped out of what he `caught`: one of the bad ones; and if he caught none, there was one stuck to his shoe. */
export function shippedOf(caught, rand = Math.random) {
  const bad = caught.filter((f) => f.bad);
  return bad[Math.floor(rand() * bad.length)] ?? FEATURES.find((f) => f.label === 'like a like');
}

export async function play({ game, GFX, ui, sound, nicky, add, drop, begin }) {
  const caught = [], falling = [], { stick } = game.input, des = game.actor('des');
  des.place(1.9, -0.4, 0.2); des.group.visible = true; des.act({ clip: 'yell' }, { stay: true });
  nicky.place(-1, 1.4, 0);
  game.shot({ x: -0.9, y: 1.62, z: 0.6, zoom: 1.02, yaw: 0.1, pitch: 0.17 }, true);
  sound.mood('hurry');
  const cards = new Map(), rand = Math.random;
  const card = (label, invite) => { let m = cards.get(label); if (!m) cards.set(label, (m = { label, make: () => sign(GFX, label, { height: 0.24 + 0.19 * label.split('\n').length, paper: invite ? '#000' : '#fff', ink: invite ? '#fff' : '#000', border: true }) })); return m.make(); };
  const ringOf = () => { const k = createKit(GFX, { seed: 3 }); k.ring([0, 0.01, 0], 0.3, { w: 0.007 }); return k.build('mark'); };
  let deck = [], time = TIME, due = 0.3, stun = 0, made = 0;
  const deal = () => { if (!deck.length) deck = [...FEATURES].sort(() => rand() - 0.5); return deck.pop(); };

  await begin('Brainstorm', ['Catch the notes. Some are what the users asked for.', 'Dodge the black calendar invites.', ui.touch ? 'Drag to run.' : 'Arrows or WASD to run.']);
  await game.run({ update(dt) {
    time -= dt;
    const s = stick();
    stun = Math.max(0, stun - dt);
    const on = !stun;
    nicky.speed = on ? Math.hypot(s.x, s.y) * 4.4 : 0;
    if (nicky.speed > 0.4) { nicky.x += s.x * 4.4 * dt; nicky.z -= s.y * 3 * dt; nicky.want = Math.atan2(s.x, -s.y); } else nicky.want = 0;
    nicky.x = Math.max(FLOOR.x0, Math.min(FLOOR.x1, nicky.x)); nicky.z = Math.max(FLOOR.z0, Math.min(FLOOR.z1, nicky.z));
    due -= dt;
    if (due <= 0 && time > 1.5) {
      due = 0.62 + 0.35 * rand();
      const invite = ++made % 4 === 0, f = invite ? { label: INVITES[made / 4 % INVITES.length], invite } : deal();
      const x = invite ? Math.max(FLOOR.x0, Math.min(FLOOR.x1, nicky.x + (rand() - 0.5) * 1.6)) : FLOOR.x0 + rand() * (FLOOR.x1 - FLOOR.x0), z = 0.8 + rand() * 1.2;
      const note = add(card(f.label, invite)), mark = add(ringOf());
      mark.position.set(x, 0, z);
      falling.push({ f, note, mark, x, z, y: 3.9, speed: (invite ? 2.1 : 1.35) + rand() * 0.4, sway: rand() * 6 });
    }
    for (const n of [...falling]) {
      n.y -= n.speed * dt;
      const x = n.x + 0.16 * Math.sin(n.y * 2.4 + n.sway);
      n.note.position.set(x, n.y, n.z); n.note.rotation.set(0, 0.1, 0.16 * Math.sin(n.y * 2.4 + n.sway + 1));
      n.mark.scale.setScalar(Math.max(0.25, 1.25 - n.y * 0.24));
      const hit = n.y < 2 && Math.hypot(nicky.x - x, (nicky.z - n.z) * 0.8) < (n.f.invite ? 0.5 : REACH);
      if (!hit && n.y > 0.1) continue;
      if (hit && n.f.invite) { stun = 1; nicky.act({ clip: 'hit' }, { length: 0.9 }); game.stage.shake = 0.16; sound.hurt(); ui.toast('This could have been an email.'); }
      else if (hit) { caught.push(n.f); if (n.f.good) sound.good(); else sound.honk(); }
      drop(n.note); drop(n.mark); falling.splice(falling.indexOf(n), 1);
    }
    const good = caught.filter((c) => c.good).length;
    ui.panel(`${Math.max(0, Math.ceil(time))}s     good ideas: ${good}     bad ideas: ${caught.length - good}`);
    if (time <= 0 && !falling.length) game.finish();
  } });
  des.act(null);
  nicky.act({ clip: 'win' }, { length: 1.2, stay: true });
  sound.win();
  const good = caught.filter((c) => c.good).length;
  ui.toast(caught.length > good ? 'He likes the bad one.' : 'One was stuck to his shoe.');
  await new Promise((r) => setTimeout(r, 1500));
  return { shipped: shippedOf(caught), good, bad: caught.length - good };
}
