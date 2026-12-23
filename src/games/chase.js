import { cab, cone, front, hydrant, lamp, plant } from '../world.js';
import { copy, createKit, random } from '../ink.js';

/** The chase: a founder is getting away with his money. He runs into the picture; the street comes at him. */
const LONG = 24, PIECES = 6, WIDE = 3.1, PACE = 8.6, TOBY = 7.65, CHAD = 8.66, LEAD = 36;
const SAYS = ['"We pivoted!"', '"We\'re doing AI now!"', '"We pivoted back!"', '"I turned twenty!"', '"We\'re a movement!"'];

/** One stretch of street, `LONG` long, down -z from 0. */
function stretch(GFX, seed) {
  const k = createKit(GFX, { seed });
  k.shape([[-11, 0, 0], [11, 0, 0], [11, 0, -LONG], [-11, 0, -LONG]], { edge: false });
  for (const s of [-1, 1]) {
    k.stroke([[s * 3.9, 0.004, 0], [s * 3.9, 0.004, -LONG]], { w: 0.018 }); k.stroke([[s * 4.1, 0.004, 0], [s * 4.1, 0.004, -LONG]], { w: 0.01 });
    for (let z = 0; z < LONG; z += 1.6) k.stroke([[s * 4.1, 0.002, -z], [s * 6.4, 0.002, -z]], { w: 0.005 });
    k.in([s * 2.5, 0, -LONG / 2], -s * Math.PI / 2, () => { let x = -LONG / 2; while (x < LONG / 2 - 3) { const w = Math.min(5 + 4 * k.rand(), LONG / 2 - x); front(k, x + w / 2, w - 0.15, 4.5 + 5 * k.rand()); k.box([x + w * 0.35, 0, -3.98], [1, 2.1, 0.06], { fill: k.rand() < 0.5 ? 'ink' : 'paper' }); x += w; } });
    lamp(k, [s * 4.5, -6 - 8 * k.rand()]); plant(k, [s * 5.6, -16], 1.3);
  }
  for (let z = 1; z < LONG; z += 4) k.box([0, 0, -z - 0.9], [0.13, 0.008, 1.8], { fill: 'ink' });
  return k.build('stretch');
}
const THINGS = {
  hydrant: { wide: 0.42, jump: true, draw: (k) => hydrant(k, [0, 0]) },
  cone: { wide: 0.4, jump: true, draw: (k) => { cone(k, [-0.3, 0, 0]); cone(k, [0.3, 0, 0]); } },
  scooter: { wide: 0.75, jump: true, draw: (k) => { k.box([0, 0.1, 0], [1, 0.05, 0.16], { fill: 'ink' }); k.stroke([[0.45, 0.12, 0], [0.8, 0.45, 0.1]], { w: 0.025 }); k.stroke([[0.72, 0.5, 0.3], [0.88, 0.4, -0.12]], { w: 0.022 }); for (const x of [-0.5, 0.5]) k.round(new k.GFX.CylinderGeometry(0.11, 0.11, 0.05, 14), [x, 0.11, 0], { fill: 'ink', tilt: [Math.PI / 2, 0, 0] }); } },
  sandwich: { wide: 0.6, jump: true, draw: (k) => { k.box([0, 0, 0], [0.9, 0.62, 0.12], { w: 0.012 }); k.text('LAUNCHING\nSOON', [0, 0.32, 0.075], { height: 0.44 }); } },
  cab: { wide: 1.05, long: 1.9, draw: (k) => cab(k, [0, 0], Math.PI / 2) },
  coffee: { wide: 0.75, treat: true, draw: (k) => { k.can([0, 0.62, 0], 0.13, 0.4, { r2: 0.18, w: 0.012 }); k.can([0, 1.02, 0], 0.2, 0.05, { fill: 'ink' }); for (const x of [-0.07, 0.07]) k.stroke([[x, 1.15, 0], [x + 0.05, 1.25, 0], [x, 1.35, 0]], { w: 0.012 }); k.ring([0, 0.01, 0], 0.3); } },
};

export async function play({ game, GFX, ui, sound, nicky, add, drop, begin }) {
  const { el } = ui, rand = random(Date.now() % 1e6), toby = game.actor('founder'), chad = game.actor('rival'), bodies = {}, things = [];
  game.set.group.visible = false;
  const three = [71, 83, 97].map((s) => stretch(GFX, s)), road = Array.from({ length: PIECES }, (_, i) => { const g = add(i < 3 ? three[i] : copy(GFX, three[i - 3])); g.position.z = 12 - i * LONG; return g; });
  for (const [name, t] of Object.entries(THINGS)) { const k = createKit(GFX, { seed: 19 }); t.draw(k); bodies[name] = k.build(name); }
  nicky.place(0, 0, Math.PI); chad.place(1.7, 1.2, Math.PI); toby.place(-0.4, -9, Math.PI);
  for (const a of [chad, toby]) { a.group.visible = true; a.act(null); a.always = true; }
  const aim = { x: 0, y: 1.05, z: -2, zoom: 1.02, yaw: 0, pitch: 0.24 };
  game.shot(aim, true);
  sound.mood('hurry');
  const bar = el('div', { id: 'race' }), dots = { me: el('span', { className: 'me', textContent: 'you' }), chad: el('span', { textContent: 'Chad' }), toby: el('span', { textContent: 'Toby' }) };
  bar.append(dots.chad, dots.toby, dots.me);
  let me = 0, his = -1.5, kid = LEAD, jump = null, trip = 0, boost = 0, next = 16, far = 0, said = 6, beat = 0;
  /** Where he is in the air, 0 to 1 and back to 0. */
  const height = () => (jump === null ? 0 : Math.sin(Math.min(1, jump) * Math.PI));
  const leap = () => { if (jump === null && !trip) { jump = 0; sound.jump(); } };
  const lay = (name, x) => { const g = add(copy(GFX, bodies[name])); things.push({ ...THINGS[name], g, x, z: -46, name }); };

  await begin('Founder friendly', ['Catch Toby before Chad does.', 'Jump what is small. Go around what is a car. Coffee is fast.', ui.touch ? 'Drag to steer, tap to jump.' : 'Left and right to steer, Space to jump.']);
  ui.show(bar);
  let up = false;
  const won = await game.run({
    press(name) { if (name === 'act' || name === 'up' || name === 'tap') leap(); },
    update(dt) {
      const s = game.input.stick();
      if (s.y > 0.85 && !up && game.input.pointing) leap();
      up = s.y > 0.85;
      trip = Math.max(0, trip - dt); boost = Math.max(0, boost - dt);
      const pace = trip ? 3.4 : boost ? PACE + 2.2 : PACE, by = pace * dt;
      me += by; his += CHAD * (his > me + 5 ? 0.97 : his < me - 6 ? 1.03 : 1) * dt; kid += TOBY * dt; far += by;
      nicky.x = Math.max(-WIDE, Math.min(WIDE, nicky.x + s.x * 5.4 * dt));
      nicky.want = Math.PI - s.x * 0.45; nicky.speed = trip ? 1.6 : boost ? 5.6 : 4.8;
      if (jump !== null) { jump += dt / 0.62; if (jump >= 1) { jump = null; sound.step(); nicky.act(null); } else nicky.act({ clip: 'leap', t: 0.28 + jump * 0.62 }, { stay: true }); }
      nicky.y = height() * 0.42;
      beat += by; if (beat > 1.6 && jump === null) { beat = 0; sound.step(); }

      for (const g of road) { g.position.z += by; if (g.position.z > LONG + 14) g.position.z -= LONG * PIECES; }
      next -= by;
      if (next <= 0 && kid - me > 3) {
        next = 7.5 + 4.5 * rand();
        const small = ['hydrant', 'cone', 'scooter', 'sandwich'], x = (rand() - 0.5) * 2 * (WIDE - 0.5);
        if (rand() < 0.3) { const at = rand() < 0.5 ? -1.7 : 1.7; lay('cab', at); if (rand() < 0.7) lay(rand() < 0.25 ? 'coffee' : small[Math.floor(rand() * 4)], -at); }
        else { lay(small[Math.floor(rand() * 4)], x); if (rand() < 0.26) lay('coffee', x > 0 ? x - 2.2 : x + 2.2); else if (rand() < 0.5) lay(small[Math.floor(rand() * 4)], x > 0 ? x - 1.9 : x + 1.9); }
      }
      for (const t of [...things]) {
        t.z += by;
        t.g.position.set(t.x, t.treat ? 0.08 * Math.sin(t.z * 2) : 0, t.z);
        const hit = Math.abs(t.z) < (t.long ?? 0.3) + 0.2 && Math.abs(nicky.x - t.x) < t.wide + 0.2;
        if (hit && t.treat) { boost = 1.4; sound.good(); ui.toast('Eleven dollars!'); }
        else if (hit && !t.hit && !(t.jump && height() > 0.38)) { t.hit = true; if (!boost || !t.jump) { trip = 0.85; jump = null; nicky.act({ clip: 'hit' }, { length: 0.7 }); game.stage.shake = 0.2; sound.hurt(); if (t.name === 'cab') { nicky.x += nicky.x > t.x ? 1 : -1; ui.toast('It didn\'t see you either.'); } } }
        if (t.z > 9 || (hit && t.treat)) { drop(t.g); things.splice(things.indexOf(t), 1); }
      }
      // The other two keep out of the way of things, as people do who are winning.
      for (const [a, z, sway] of [[chad, me - his, 1.5], [toby, me - kid, 0]]) {
        a.z = Math.max(-34, Math.min(4, z)); a.speed = 5; a.y = 0;
        let to = sway + 1.1 * Math.sin(far * 0.06 + sway);
        for (const t of things) if (!t.treat && t.z < a.z && t.z > a.z - 7 && Math.abs(to - t.x) < t.wide + 0.5) to = t.x + (to >= t.x ? 1 : -1) * (t.wide + 0.6);
        if (a === chad && Math.abs(a.z) < 0.9 && Math.abs(to - nicky.x) < 0.75) to = nicky.x + (to >= nicky.x ? 0.8 : -0.8);
        a.x += (Math.max(-WIDE, Math.min(WIDE, to)) - a.x) * (1 - Math.exp(-dt * 5)); a.want = Math.PI;
      }
      aim.x = nicky.x * 0.45; aim.zoom = boost ? 1.12 : 1.02;
      if (far > said * 11) { said += 6 + Math.floor(rand() * 3); ui.toast(`Toby: ${SAYS[Math.floor(rand() * SAYS.length)]}`); }
      const start = kid - LEAD - 6, share = (p) => `${Math.max(0, Math.min(1, (p - start) / (LEAD + 6))) * 100}%`;
      dots.me.style.left = share(me); dots.chad.style.left = share(his); dots.toby.style.left = '100%';
      dots.chad.style.bottom = Math.abs(me - his) < 5 ? '1.05em' : '0';
      if (me >= kid - 0.9) game.finish(true); else if (his >= kid - 0.9) game.finish(false);
    },
  });
  bar.remove();
  nicky.y = 0; nicky.speed = 0; toby.speed = 0; chad.speed = 0;
  nicky.act({ clip: won ? 'win' : 'ko' }, { length: 1.2, stay: true });
  chad.act({ clip: won ? 'hit' : 'win' }, { length: 1.1, stay: true });
  toby.act({ clip: 'wave' }, { stay: true });
  if (won) sound.win(); else sound.bad();
  ui.toast(won ? 'Term sheet delivered!' : 'Chad got there first!');
  await new Promise((r) => setTimeout(r, 1700));
  for (const [a, home] of [[toby, 'founder'], [chad, 'rival']]) { const [x, z, yaw] = game.set.spots[home]; a.always = false; a.act(null); a.place(x, z, yaw); }
  return { won };
}
