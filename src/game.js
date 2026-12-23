import * as GFX from 'madness-engine/gfx';
import { toGround } from 'madness-engine/view';
import { createActor } from './cast.js';
import { drawSet, keepOut } from './world.js';

/**
 * The world as it is played in: the set that is up, who is in it, where the camera is, and who has the controls (him, walking about;
 * a mini-game; or nobody, while people talk).
 */

/** Who is about, by place and day (0 is Monday). */
const ABOUT = {
  office: (day) => (day < 4 ? ['dev', 'des', 'counsel'] : ['counsel', 'dev']),
  street: (day) => ({ 0: ['molar', 'barista'], 2: ['barista', 'founder', 'rival'] })[day] ?? ['barista'],
  servers: () => [], contra: () => ['ada'], stage: () => ['des'],
};
const MOOD = { office: 'lobby', street: 'street', servers: 'hurry', contra: null, stage: null };
/** How far the camera is for each place, and where it may look: [x0, x1, z0, z1]. */
const FRAME = {
  office: { zoom: 0.96, keep: [-4.4, 4.4, -1.2, 2.2] }, street: { zoom: 1, keep: [-12.5, 12.5, -1.6, 2] },
  servers: { zoom: 1.05, keep: [-2, 2, -1, 1.5] }, contra: { zoom: 0.95, keep: [-1, 1, -1, 1] }, stage: { zoom: 1.05, keep: [-2, 2, -1, 0.6] },
};
/** How fast he walks and runs (meters a second), and how much room he takes up. */
const WALK = 1.9, RUN = 3.7, RADIUS = 0.27;
/** How near is near enough to talk to somebody, to go through a door, and to notice something. */
const NEAR = { who: 1.35, spot: 0.85 };
const HOME_YAW = 0.2, HOME_PITCH = 0.27;

export function createGame({ stage, input, ui, sound }) {
  const sets = new Map(), actors = new Map(), v = new GFX.Vector3(), eye = { x: 0, y: 1.1, z: 0, zoom: 1 };
  let turned = 0, steps = 0, ring = 0, seen = null, speaker = null, playing = null, shot = null, quest = null, looking = null, snapping = null;

  const game = {
    GFX, stage, input, ui, sound, actors, set: null, day: 0,
    /** Whether he may walk about. */
    free: false,
    get nicky() { return game.actor('nicky'); },
    /** Somebody, made the first time they are asked for. */
    actor(who) {
      let a = actors.get(who);
      if (!a) { a = createActor(GFX, who); a.group.visible = false; actors.set(who, a); stage.scene.add(a.group); }
      return a;
    },
    /** Who can be seen. */
    get here() { return [...actors.values()].filter((a) => a.group.visible); },
    draw(name) {
      let s = sets.get(name);
      if (!s) { s = drawSet(GFX, name); s.group.visible = false; sets.set(name, s); stage.scene.add(s.group); }
      return s;
    },
    /** Puts `name` up, him at its spot `at`, and whoever is about where they stand. */
    go(name, at) {
      if (game.set) game.set.group.visible = false;
      game.set = game.draw(name);
      game.set.group.visible = true;
      for (const a of actors.values()) a.group.visible = false;
      game.home(at);
      sound.mood(MOOD[name]);
    },
    /** Everybody in their places. */
    home(at) {
      const { spots, ground, name } = game.set;
      for (const who of ABOUT[name](game.day)) { const [x, z, yaw] = spots[who], a = game.actor(who); a.act(null); a.place(x, z, yaw, ground); a.group.visible = true; }
      const [x, z, yaw] = spots[at];
      game.nicky.act(null);
      game.nicky.place(x, z, yaw, ground);
      game.nicky.group.visible = true;
      speaker = null; shot = null; turned = 0;
      camera(0, true);
    },
    /** Somebody who has to be here to speak: walked in, if they are not. */
    bring(who) {
      const a = game.actor(who);
      if (a.group.visible) return a;
      const [x, z, yaw] = game.set.spots[who] ?? game.set.spots.extra ?? [game.nicky.x + 1.1, game.nicky.z, 0];
      a.act(null);
      a.place(x + 2.2, z + 0.3, yaw, game.set.ground);
      a.goal = [x, z];
      a.group.visible = true;
      return a;
    },
    /** The two of them in the picture, turned to each other (and a little to us); null, back to following him. */
    talkTo(who) {
      speaker = who && who !== 'nicky' ? game.bring(who) : who ? speaker ?? game.nicky : null;
      if (!speaker || speaker === game.nicky) return;
      const n = game.nicky, [nx, nz] = [n.x, n.z], [sx, sz] = speaker.goal ?? [speaker.x, speaker.z];
      const cheat = (a, x, z, X, Z) => { const at = Math.atan2(X - x, Z - z); a.want = Math.atan2(Math.sin(at) + Math.sin(HOME_YAW) * 0.8, Math.cos(at) + Math.cos(HOME_YAW) * 0.8); };
      cheat(n, nx, nz, sx, sz); cheat(speaker, sx, sz, nx, nz);
    },
    /** Where a point of the world is on the page. */
    onPage(x, y, z) { v.set(x, y, z).project(stage.camera); return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, behind: v.z > 1 }; },
    overHead(who) { const p = game.actor(who).top(v); return game.onPage(p.x, p.y, p.z); },
    /** Lets him walk to `quest`: { who } or { spot: [x, z] }; resolves when he is there. */
    seek(to) { return new Promise((done) => { quest = { ...to, done }; speaker = null; game.free = true; }); },
    /** What he makes of whatever is near him: `look(kind, name)` is called when he asks. */
    onLook: null,
    act() { if (game.free && looking && game.onLook) { const l = looking; looking = null; ui.prompt_(null); game.onLook(l); } },
    /** A mini-game has the controls: `update(dt)` and `press(name)`, until `done` is called with what came of it. */
    run({ update, press = () => {} }) { return new Promise((done) => { playing = { update, press, done: (r) => { playing = null; done(r); } }; }); },
    get playing() { return playing; },
    /** Where he has been sent, if he has. */
    get quest() { return quest; },
    finish(r) { playing?.done(r); },
    /** Holds the camera: { x, y, z, zoom, yaw, pitch }; null lets it go. `at once` with `cut`. */
    shot(next, cut = false) { shot = next; if (cut) camera(0, true); },
    /** A picture of what there is to see now, for the front page. */
    photo: () => new Promise((done) => { snapping = done; }),
    keepOut: (p) => keepOut(p, RADIUS, game.set),
    update, press,
  };

  function press(name) {
    if (name === 'mute') { sound.audio.wake(); ui.muted(sound.audio.toggleMute()); return; }
    if (ui.press(name)) return;
    if (playing) playing.press(name);
    else if (name === 'act') game.act();
  }

  function walk(dt) {
    const n = game.nicky, stick = input.stick(), push = Math.hypot(stick.x, stick.y);
    if (push < 0.12) { n.speed = 0; return; }
    const [x, z] = toGround(stick, stage.view.yaw), pace = push < 0.6 ? WALK : RUN, l = Math.hypot(x, z), was = [n.x, n.z];
    n.x += (x / l) * pace * dt; n.z += (z / l) * pace * dt;
    // Round people as well as things.
    for (const a of game.here) { if (a === n) continue; const dx = n.x - a.x, dz = n.z - a.z, d = Math.hypot(dx, dz); if (d < 0.55 && d > 1e-4) { n.x = a.x + (dx / d) * 0.55; n.z = a.z + (dz / d) * 0.55; } }
    game.keepOut(n);
    const moved = Math.hypot(n.x - was[0], n.z - was[1]);
    n.want = Math.atan2(x, z);
    n.speed = Math.min(pace, moved / Math.max(dt, 1e-4) + 0.25);
    steps += moved;
    if (steps > 0.75) { steps = 0; sound.step(); }
  }

  /** What is within reach: what he was sent to, or something to look at. */
  function notice() {
    const n = game.nicky, near = (x, z, r) => Math.hypot(n.x - x, n.z - z) < r;
    if (quest) {
      const a = quest.who ? game.actor(quest.who) : null, [x, z] = a ? [a.x, a.z] : quest.spot;
      const p = a ? game.overHead(quest.who) : game.onPage(x, 2.35, z);
      ui.arrow({ x: p.x, y: p.y - 6 });
      if (near(x, z, a ? NEAR.who : NEAR.spot)) { const { done } = quest; quest = null; looking = null; game.free = false; n.speed = 0; ui.arrow(null); ui.prompt_(null); done(); return; }
    }
    const who = game.here.find((a) => a !== n && a.who !== quest?.who && near(a.x, a.z, 1.2)), thing = who ? null : game.set.look.find(([, x, z, r]) => near(x, z, r));
    looking = who ? { who: who.who } : thing ? { thing: thing[0] } : null;
    ui.prompt_(looking ? (looking.who ? 'bother them' : 'look') : null);
  }

  function camera(dt, cut = false) {
    const n = game.nicky, f = FRAME[game.set?.name] ?? FRAME.office, k = cut ? 1 : 1 - Math.exp(-dt * 4.2);
    let to = shot;
    if (!to && speaker && speaker !== n) { const [sx, sz] = speaker.goal ?? [speaker.x, speaker.z], apart = Math.hypot(sx - n.x, sz - n.z); to = { x: (n.x + sx) / 2, y: n.y + 1.56, z: (n.z + sz) / 2, zoom: Math.min(0.9, 0.53 + apart * 0.08), yaw: HOME_YAW, pitch: 0.13 }; }
    if (!to && speaker) to = { x: n.x, y: n.y + 1.56, z: n.z, zoom: 0.52, yaw: HOME_YAW, pitch: 0.12 };
    to ??= { x: Math.max(f.keep[0], Math.min(f.keep[1], n.x)), y: n.y + 1.15, z: Math.max(f.keep[2], Math.min(f.keep[3], n.z)), zoom: f.zoom, yaw: HOME_YAW + turned, pitch: HOME_PITCH };
    for (const key of ['x', 'y', 'z', 'zoom']) eye[key] += (to[key] - eye[key]) * k;
    stage.target.set(eye.x, eye.y, eye.z);
    const { view } = stage;
    view.aim.yaw = to.yaw ?? HOME_YAW; view.aim.pitch = to.pitch ?? HOME_PITCH; view.aim.zoom = eye.zoom;
    if (cut) view.step(1, true);
    else { view.yaw += (view.aim.yaw - view.yaw) * k; view.pitch += (view.aim.pitch - view.pitch) * k; view.zoom = eye.zoom; }
    stage.shake = Math.max(0, stage.shake - dt * 0.6);
  }

  function update(dt) {
    for (const name of input.take()) press(name);
    const look = input.view(dt);
    if (game.free && !ui.busy) { turned = Math.max(-0.55, Math.min(0.55, turned + look.turn)); walk(dt); } else if (!playing && game.set) game.nicky.speed = 0;
    if (playing) playing.update(dt);
    if (game.set) {
      // Whoever has somewhere to be walks there.
      for (const a of game.here) if (a.goal) {
        const dx = a.goal[0] - a.x, dz = a.goal[1] - a.z, d = Math.hypot(dx, dz), go = Math.min(d, (a.pace ?? 1.8) * dt);
        if (d < 0.04) { a.goal = null; a.speed = 0; a.arrived?.(); a.arrived = null; if (speaker === a) game.talkTo(a.who); }
        else { a.x += (dx / d) * go; a.z += (dz / d) * go; a.speed = a.pace ?? 1.8; a.want = Math.atan2(dx, dz); }
      }
      // He is posed every frame, and whoever is talking; the rest take turns, which nobody has noticed.
      const others = game.here.filter((a) => a !== game.nicky), turn = others.length ? others[ring++ % others.length] : null;
      if (game.nicky.group.visible) game.nicky.update(dt);
      for (const a of others) a.update(dt, a === turn || a.talking || a.always);
      if (game.free && !ui.busy) notice(); else if (seen) ui.arrow(null);
      seen = game.free;
      camera(dt);
    }
    ui.update(dt);
    sound.update();
    if (snapping) {
      const done = snapping, from = stage.renderer.domElement, c = document.createElement('canvas');
      snapping = null;
      stage.look(); stage.render();
      c.width = 900; c.height = 400;
      const w = Math.min(from.width, from.height * 2.25), h = w / 2.25, g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 400);
      g.drawImage(from, (from.width - w) / 2, (from.height - h) * 0.55, w, h, 0, 0, 900, 400);
      done(c);
    }
  }
  return game;
}
