import { copy, createKit, random, sign } from '../ink.js';

/** The ban hammer: bots have black screens, people have white ones with a face. It is not hard. He finds it hard. */
const TIME = 46, SPEED = 3.3, SWING = 0.56, LANDS = 0.4, REACH = 1.05, AHEAD = 0.85, MOST = 13;

/** A monitor on legs: a 'bot', a 'person', or a bot in a 'mustache'. */
function monitor(GFX, kind) {
  const k = createKit(GFX, { seed: kind.length * 5, line: 0.008 }), black = kind === 'bot';
  k.box([0, 0.32, 0], [0.72, 0.56, 0.2], { fill: 'paper', w: 0.01 });
  k.shape([[-0.3, 0.39, 0.106], [0.3, 0.39, 0.106], [0.3, 0.82, 0.106], [-0.3, 0.82, 0.106]], { fill: black ? 'ink' : 'paper', w: 0.006 });
  for (const s of [-1, 1]) { k.stroke([[s * 0.17, 0.32, 0], [s * 0.2, 0.16, 0.05], [s * 0.17, 0.02, 0]], { w: 0.015 }); k.shape([[s * 0.17 - 0.06, 0.015, -0.03], [s * 0.17 + 0.06, 0.015, -0.03], [s * 0.17 + 0.06, 0.015, 0.13], [s * 0.17 - 0.06, 0.015, 0.13]], { fill: 'ink' }); }
  if (black) k.text('gm', [0, 0.605, 0.115], { height: 0.36, ink: '#fff' });
  else {
    for (const s of [-1, 1]) k.box([s * 0.1, 0.65, 0.11], [0.035, 0.07, 0.006], { fill: 'ink' });
    if (kind === 'person') k.stroke([[-0.11, 0.55, 0.115], [-0.05, 0.505, 0.115], [0.05, 0.505, 0.115], [0.11, 0.55, 0.115]], { w: 0.011 });
    else {
      for (const s of [-1, 1]) k.shape([[0, 0.575, 0.116], [s * 0.1, 0.565, 0.116], [s * 0.19, 0.61, 0.116], [s * 0.13, 0.515, 0.116], [0, 0.535, 0.116]], { fill: 'ink' });
      k.stroke([[0, 0.88, 0], [0.02, 1.02, 0]], { w: 0.01 }); k.ball([0.02, 1.05, 0], 0.035, { fill: 'ink' });
    }
  }
  return k.build(kind);
}
export function createHammer(GFX) {
  const group = new GFX.Group(), wood = new GFX.MeshStandardMaterial({ color: '#ffffff' }), iron = new GFX.MeshStandardMaterial({ color: '#000000' });
  const add = (geometry, m, y) => { const mesh = new GFX.Mesh(geometry, m); mesh.position.y = y; group.add(mesh); return mesh; };
  add(new GFX.CylinderGeometry(0.019, 0.022, 1.1, 14), wood, 0.45);
  const head = add(new GFX.BoxGeometry(0.46, 0.24, 0.24), iron, 1.1);
  for (const s of [-1, 1]) { const words = sign(GFX, 'BAN', { height: 0.21, ink: '#fff', paper: '#000' }); words.position.z = s * 0.1225; if (s < 0) words.rotation.y = Math.PI; head.add(words); }
  return { group, gripBounds: { bottom: -0.05, top: 0.4 }, handling: { hands: 'two-handed' }, secondGrip: 0.28 };
}

export async function play({ game, GFX, ui, sound, nicky, add, drop, begin }) {
  const kinds = Object.fromEntries(['bot', 'person', 'mustache'].map((k) => [k, monitor(GFX, k)])), all = [], rand = random(Date.now() % 1e6), hammer = createHammer(GFX);
  let time = TIME, due = 0, bots = 0, people = 0, swing = null, struck = false, sore = 0;
  nicky.place(0, 1.4, 0);
  nicky.man.hold(hammer).setStyle({ attack: 'chop' });
  game.shot({ x: 0, y: 0.95, z: 0.4, zoom: 1.12, yaw: 0.12, pitch: 0.42 }, true);
  sound.mood('hurry');
  const born = () => {
    const r = rand(), kind = r < 0.3 ? 'person' : r < 0.48 && time < TIME - 12 ? 'mustache' : 'bot', side = rand() < 0.65;
    const c = { kind, g: add(copy(GFX, kinds[kind])), x: side ? -4 + rand() * 9 : -4.6, z: side ? -3.6 : -2.5 + rand() * 5, way: rand() * 6, pace: kind === 'person' ? 0.75 : 0.95 + rand() * 0.8, hop: rand() * 6, gone: 0, age: 0 };
    all.push(c);
  };
  for (let i = 0; i < 5; i++) born();
  await begin('Ban hammer', ['Black screen: bot. Hit it.', 'White screen with a smile: a person. Do not.', ui.touch ? 'Drag to run, tap to swing.' : 'Arrows or WASD to run, Space to swing.']);
  await game.run({
    press(name) { if ((name === 'act' || name === 'tap') && !swing) { swing = { t: 0 }; struck = false; sound.whoosh(); } },
    update(dt) {
      time -= dt;
      sore = Math.max(0, sore - dt);
      const s = game.input.stick(), push = Math.hypot(s.x, s.y), pace = SPEED * (swing ? 0.35 : 1) * (sore > 1 ? 0.2 : 1);
      nicky.speed = push * pace;
      if (push > 0.12) { nicky.x += s.x * pace * dt; nicky.z -= s.y * pace * dt; if (!swing) nicky.want = Math.atan2(s.x, -s.y); }
      game.keepOut(nicky);
      if (swing) {
        swing.t += dt / SWING;
        nicky.act({ clip: 'attack', t: Math.min(1, swing.t) }, { stay: true });
        if (swing.t >= LANDS && !struck) {
          struck = true; sound.slam(); game.stage.shake = 0.17;
          const x = nicky.x + Math.sin(nicky.yaw) * AHEAD, z = nicky.z + Math.cos(nicky.yaw) * AHEAD;
          for (const c of all) if (!c.gone && Math.hypot(c.x - x, c.z - z) < REACH) {
            c.gone = 0.001;
            if (c.kind === 'person') { people++; sound.bad(); ui.toast(['That was a person.', 'That was Kevin.', 'They paid for that account.', 'That was the CFO.'][people % 4]); } else { bots++; if (c.kind === 'mustache') ui.toast('Nice try.'); }
          }
        }
        if (swing.t >= 1) { swing = null; nicky.act(null); }
      }
      due -= dt;
      if (due <= 0 && all.filter((c) => !c.gone).length < MOST) { born(); due = Math.max(0.5, 1.25 - (TIME - time) * 0.02); }
      for (const c of [...all]) {
        c.age += dt;
        if (c.gone) {
          c.gone += dt;
          c.g.scale.set(1 + Math.min(0.5, c.gone * 5), Math.max(0.05, 1 - c.gone * 9), 1.2);
          if (c.gone > 0.9) { drop(c.g); all.splice(all.indexOf(c), 1); }
          continue;
        }
        // (People do have somewhere else to be.)
        if (c.kind === 'person' && c.age > 13) { c.g.scale.setScalar(Math.max(0.01, 14 - c.age)); if (c.age > 13.9) { drop(c.g); all.splice(all.indexOf(c), 1); continue; } }
        const dx = nicky.x - c.x, dz = nicky.z - c.z, d = Math.hypot(dx, dz) || 1;
        if (c.kind === 'person') c.way += (rand() - 0.5) * dt * 6; else c.way = Math.atan2(dx, dz) + 0.7 * Math.sin(c.age * 1.3 + c.hop);
        c.x += Math.sin(c.way) * c.pace * dt; c.z += Math.cos(c.way) * c.pace * dt;
        if (c.x < -4.6 || c.x > 5.4 || c.z < -3.6 || c.z > 4) { c.x = Math.max(-4.6, Math.min(5.4, c.x)); c.z = Math.max(-3.6, Math.min(4, c.z)); c.way += 2.4; }
        c.g.position.set(c.x, 0.13 * Math.abs(Math.sin(c.age * 7 + c.hop)), c.z);
        c.g.rotation.set(0, 0.12 + 0.5 * Math.sin(c.way), 0.09 * Math.sin(c.age * 7 + c.hop));
        if (c.kind !== 'person' && d < 0.5 && !sore) { sore = 1.7; if (!swing) nicky.act({ clip: 'hit' }, { length: 0.5 }); sound.hurt(); ui.toast('gm king. check bio'); c.x -= dx / d; c.z -= dz / d; }
      }
      ui.panel(`${Math.max(0, Math.ceil(time))}s     bots: ${bots}     people: ${people}`);
      if (time <= 0) game.finish();
    },
  });
  nicky.speed = 0;
  nicky.act({ clip: 'win' }, { length: 1.1, stay: true });
  sound.win();
  await new Promise((r) => setTimeout(r, 1300));
  nicky.act(null);
  nicky.man.release().setStyle({});
  return { bots, people };
}
