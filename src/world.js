import { createKit } from './ink.js';

/**
 * The places: each a drawing in the pen of ink.js, with what is solid in it (`solids`), how far he may walk (`bounds`), the named
 * `spots` people stand at ([x, z, the way they face]), and what there is to `look` at ([name, x, z, how near]).
 */

const { PI } = Math;

/** Floorboards: long strokes left to right, broken, more of them near the back. */
function boards(k, [x0, x1], [z0, z1], gap = 0.9) {
  for (let z = z0 + gap; z < z1; z += gap) {
    let x = x0 + k.rand() * 2;
    while (x < x1) {
      const l = 1 + k.rand() * 3.5;
      if (k.rand() < 0.62) k.stroke([[x, 0.002, z], [Math.min(x1, x + l), 0.002, z]], { w: 0.005 });
      x += l + 0.4 + k.rand();
    }
  }
}
/** The two walls behind, seen from in front and a little to the right: along the back, and down the left. */
function walls(k, [x0, x1], [z0, z1], h) {
  k.box([(x0 + x1) / 2, 0, z0 - 0.1], [x1 - x0 + 0.4, h, 0.2], { w: 0.014 });
  k.box([x0 - 0.1, 0, (z0 + z1) / 2], [0.2, h, z1 - z0 + 0.2], { w: 0.014 });
  k.stroke([[x0, 0.16, z0 + 0.012], [x1, 0.16, z0 + 0.012]], { w: 0.006 });
  k.stroke([[x0 + 0.012, 0.16, z0], [x0 + 0.012, 0.16, z1]], { w: 0.006 });
  k.shape([[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], { w: 0.014 });
}
function screen(k, where, yaw, words = null, size = [0.62, 0.38]) {
  k.in(where, yaw, () => {
    k.box([0, 0.12, 0], [size[0], size[1], 0.03], { fill: 'ink' });
    k.shape([[-size[0] / 2 + 0.03, 0.15, 0.018], [size[0] / 2 - 0.03, 0.15, 0.018], [size[0] / 2 - 0.03, size[1] + 0.09, 0.018], [-size[0] / 2 + 0.03, size[1] + 0.09, 0.018]], { edge: false });
    if (words) k.text(words, [0, 0.12 + size[1] / 2, 0.022], { height: size[1] * 0.62 });
    else for (let i = 0; i < 4; i++) k.stroke([[-size[0] * 0.36, 0.2 + i * 0.07, 0.02], [-size[0] * 0.36 + size[0] * (0.2 + 0.5 * k.rand()), 0.2 + i * 0.07, 0.02]], { w: 0.006 });
    k.box([0, 0, 0], [0.06, 0.12, 0.05]);
    k.box([0, 0, 0], [0.24, 0.015, 0.16]);
  });
}
function chair(k, [x, z], yaw) {
  k.in([x, 0, z], yaw, () => {
    k.box([0, 0.44, 0], [0.46, 0.06, 0.44]);
    k.box([0, 0.55, -0.22], [0.42, 0.44, 0.05], { hatch: '-z' });
    k.can([0, 0.08, 0], 0.03, 0.36);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; k.stroke([[0, 0.09, 0], [Math.cos(a) * 0.26, 0.04, Math.sin(a) * 0.26]], { w: 0.014 }); }
  });
}
function desk(k, [x, z], yaw, words = null) {
  k.in([x, 0, z], yaw, () => {
    k.box([0, 0.7, 0], [1.5, 0.045, 0.72]);
    for (const i of [-1, 1]) for (const j of [-1, 1]) k.box([i * 0.7, 0, j * 0.31], [0.045, 0.7, 0.045]);
    screen(k, [0, 0.745, -0.14], 0, words);
    k.box([0, 0.745, 0.16], [0.42, 0.016, 0.13], { hatch: '' });
    if (k.rand() < 0.7) k.can([0.5, 0.745, 0.1], 0.036, 0.09);
    if (k.rand() < 0.6) for (let i = 0; i < 3; i++) k.box([-0.52, 0.745 + i * 0.025, 0.02], [0.22, 0.022, 0.29]);
    k.solid([0, 0], [1.55, 0.78]);
  });
}
export function plant(k, [x, z], size = 1) {
  k.can([x, 0, z], 0.13 * size, 0.28 * size, { r2: 0.18 * size });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = (0.24 + 0.2 * k.rand()) * size, h = (0.7 + 0.45 * k.rand()) * size, m = [x + Math.cos(a) * r * 0.5, h, z + Math.sin(a) * r * 0.5], e = [x + Math.cos(a) * r * 1.5, h * 0.86, z + Math.sin(a) * r * 1.5], s = [-Math.sin(a) * 0.07 * size, 0, Math.cos(a) * 0.07 * size];
    k.stroke([[x, 0.26 * size, z], m], { w: 0.007 });
    k.shape([m, [(m[0] + e[0]) / 2 + s[0], h * 1.0, (m[2] + e[2]) / 2 + s[2]], e, [(m[0] + e[0]) / 2 - s[0], h * 1.0, (m[2] + e[2]) / 2 - s[2]]], { fill: i % 3 ? 'paper' : 'ink' });
  }
  k.solid([x, z], [0.4 * size, 0.4 * size]);
}
/** The mascot: a goose, `size` meters or so high. */
export function goose(k, [x, y, z], yaw, size = 1) {
  k.in([x, y, z], yaw, () => {
    const s = size;
    k.ball([0, 0.42 * s, -0.05 * s], 0.24 * s, { scale: [0.8, 0.8, 1.35] });
    k.can([0, 0.5 * s, 0.17 * s], 0.075 * s, 0.42 * s, { r2: 0.05 * s });
    k.ball([0, 0.97 * s, 0.2 * s], 0.09 * s, { scale: [0.9, 0.95, 1.15], fill: 'ink' });
    k.shape([[-0.045 * s, 0.97 * s, 0.28 * s], [0, 0.99 * s, 0.44 * s], [0.045 * s, 0.97 * s, 0.28 * s]]);
    k.shape([[-0.04 * s, 0.93 * s, 0.28 * s], [0, 0.9 * s, 0.42 * s], [0.04 * s, 0.93 * s, 0.28 * s]]);
    for (const i of [-1, 1]) {
      k.stroke([[i * 0.08 * s, 0.24 * s, 0], [i * 0.08 * s, 0.02 * s, 0.02 * s]], { w: 0.014 * s });
      k.shape([[i * 0.08 * s, 0.015, -0.02 * s], [(i * 0.08 + 0.06) * s, 0.015, 0.12 * s], [(i * 0.08 - 0.06) * s, 0.015, 0.12 * s]], { fill: 'ink' });
      for (let j = 0; j < 3; j++) k.stroke([[i * 0.185 * s, (0.5 - j * 0.06) * s, 0.12 * s], [i * 0.2 * s, (0.46 - j * 0.06) * s, -0.24 * s]], { w: 0.008 * s });
    }
  });
}
/** A window in the back wall (at z) with the city in it. */
function windowed(k, [x, y, z], [w, h]) {
  k.shape([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], { w: 0.016 });
  let at = x - w / 2 + 0.05;
  while (at < x + w / 2 - 0.25) {
    const b = Math.min(0.2 + k.rand() * 0.35, x + w / 2 - at - 0.05), up = h * (0.25 + 0.55 * k.rand()), dark = k.rand() < 0.3;
    k.shape([[at, y, z + 0.004], [at + b, y, z + 0.004], [at + b, y + up, z + 0.004], [at, y + up, z + 0.004]], { fill: dark ? 'ink' : 'paper', w: 0.006 });
    if (!dark) for (let j = 1; j < up / 0.12; j++) k.stroke([[at + 0.05, y + j * 0.12, z + 0.008], [at + b - 0.05, y + j * 0.12, z + 0.008]], { w: 0.004 });
    at += b + 0.02;
  }
  k.stroke([[x, y, z + 0.012], [x, y + h, z + 0.012]], { w: 0.014 });
}
function door(k, [x, z], words, { ink = false, w = 1.1, h = 2.2 } = {}) {
  k.box([x, 0, z], [w + 0.2, h + 0.12, 0.08]);
  k.box([x, 0, z + 0.03], [w, h, 0.06], { fill: ink ? 'ink' : 'paper' });
  k.ball([x + w * 0.38, 1.02, z + 0.09], 0.04);
  if (words) k.text(words, [x, h + 0.42, z + 0.06], { height: 0.3 });
}
function stool(k, [x, z]) { k.can([x, 0.6, z], 0.18, 0.06); for (const a of [0.6, 2.7, 4.8]) k.stroke([[x + Math.cos(a) * 0.1, 0.6, z + Math.sin(a) * 0.1], [x + Math.cos(a) * 0.2, 0, z + Math.sin(a) * 0.2]], { w: 0.014 }); k.solid([x, z], [0.34, 0.34]); }

function office(GFX) {
  const k = createKit(GFX, { seed: 11 }), X = [-7.5, 7.5], Z = [-4.6, 4.6];
  walls(k, X, Z, 3.4);
  boards(k, X, Z);
  windowed(k, [-5.4, 0.95, -4.585], [2.9, 1.8]);
  // The whiteboard, and a year of thinking on it.
  k.box([-1.4, 0.95, -4.55], [3.4, 1.6, 0.05], { w: 0.014 });
  k.text('USERS', [-2.55, 2.2, -4.51], { height: 0.3 });
  k.stroke([[-2.9, 1.3, -4.51], [-2.4, 1.75, -4.51], [-2.1, 1.6, -4.51], [-1.7, 1.95, -4.51], [-1.3, 1.2, -4.51], [-1, 1.12, -4.51]], { w: 0.014 });
  k.text('???', [-0.5, 1.5, -4.51], { height: 0.42 });
  for (let i = 0; i < 6; i++) k.in([0.45 + (i % 3) * -0.27, 2.3 - Math.floor(i / 3) * 0.27, -4.51], 0, () => k.shape([[-0.1, -0.1, 0], [0.1, -0.1, 0], [0.1, 0.1, 0], [-0.1, 0.1, 0]], { w: 0.005 }));
  k.text('HONK', [3.1, 2.75, -4.58], { height: 0.85 });
  k.box([3.1, 1.2, -4.56], [1.5, 0.8, 0.04], { fill: 'ink' });
  k.text('DAYS SINCE\nLAST OUTAGE: 0', [3.1, 1.6, -4.53], { height: 0.6, ink: '#fff' });
  door(k, [6.2, -4.56], 'SERVERS');
  // Down the left wall: the way out, a poster, coffee.
  k.in([-7.46, 0, 2.9], PI / 2, () => door(k, [0, 0], 'EXIT'));
  k.in([-7.48, 0, 0.7], PI / 2, () => k.text('SHIP\n> THINK', [0, 1.8, 0.02], { height: 0.9, paper: '#fff', border: true }));
  k.box([-7.05, 0, -1.6], [0.7, 0.95, 2.2], { hatch: 'z', solid: true });
  k.box([-7.05, 0.95, -1.9], [0.42, 0.5, 0.5], { fill: 'ink' });
  k.text('9.2', [-6.83, 1.25, -1.9], { yaw: PI / 2, height: 0.2, ink: '#fff' });
  for (let i = 0; i < 11; i++) k.box([-7.2 + (i % 2) * 0.16, 0.95, -1.35 + Math.floor(i / 2) * 0.13], [0.08, 0.22, 0.08], { w: 0.005 });
  desk(k, [-3.4, -1.2], 0, 'why'); chair(k, [-3.4, -0.45], PI);
  desk(k, [-1.3, -1.2], 0); chair(k, [-1.25, -0.4], PI - 0.4);
  desk(k, [3.6, -1.6], 0, 'NO'); chair(k, [3.6, -0.85], PI);
  desk(k, [5.6, -1.6], 0); chair(k, [5.7, -0.8], PI + 0.3);
  plant(k, [7, 0.6], 1.3); plant(k, [-7, -4.1], 1.2);
  // Ping-pong, untouched.
  k.box([4.9, 0.72, 2.4], [2.6, 0.05, 1.45]);
  for (const i of [-1, 1]) for (const j of [-1, 1]) k.box([4.9 + i * 1.1, 0, 2.4 + j * 0.55], [0.06, 0.72, 0.06]);
  k.box([4.9, 0.77, 2.4], [0.02, 0.15, 1.6], { hatch: 'x -x', gap: 0.05, w: 0.005 });
  k.stroke([[3.6, 0.775, 2.4], [6.2, 0.775, 2.4]], { w: 0.006 });
  k.solid([4.9, 2.4], [2.65, 1.5]);
  // Beanbags, for the culture; and the goose.
  for (const [x, z, r] of [[-5.4, 3.7, 0.5], [-4.2, 4, 0.44]]) { k.ball([x, r * 0.55, z], r, { scale: [1.1, 0.62, 1] }); k.ball([x, r * 0.95, z - 0.05], r * 0.5, { scale: [1.2, 0.35, 1.1] }); k.solid([x, z], [r * 1.9, r * 1.8]); }
  k.box([1.3, 0, -4], [0.75, 0.5, 0.75], { hatch: 'x', solid: true });
  goose(k, [1.3, 0.5, -4], 0.25, 1.15);
  return {
    group: k.build('office'), solids: k.solids, bounds: [X[0] + 0.35, X[1] - 0.35, Z[0] + 0.4, Z[1] - 0.2],
    spots: { desk: [-3.4, 0.35, 0.4], dev: [-0.6, 0.35, 0.3], des: [1.7, 1.3, -0.5], counsel: [3.4, 0.3, 0], exit: [-6.9, 2.9, PI / 2], servers: [6.1, -3.8, 0], ada: [0, 3, PI], molar: [-2, 3, PI], extra: [5.8, 0.4, 0.2] },
    look: [['board', 3.1, -3.9, 1.1], ['poster', -6.9, 0.7, 0.8], ['coffee', -6.4, -1.8, 0.9], ['goose', 1.3, -3.3, 0.9], ['pong', 4.9, 3.5, 1.1], ['plant', 6.6, 0.8, 0.8]],
  };
}

/** A shop front along the back of the street: `w` wide, `h` high, its middle at `x`. */
export function front(k, x, w, h, { windows = true, dark = false, hatch = '' } = {}) {
  k.box([x, 0, -5], [w, h, 2], { w: 0.018, hatch, gap: 0.28 });
  if (!windows) return;
  for (let y = 3.1; y < h - 1; y += 1.5) for (let i = 0; i < Math.floor(w / 1.5); i++) {
    const at = x - w / 2 + 0.95 + i * ((w - 1.1) / Math.max(1, Math.floor(w / 1.5) - 0.4));
    if (at > x + w / 2 - 0.5) continue;
    k.box([at, y, -3.99], [0.75, 0.95, 0.05], { fill: dark || k.rand() < 0.35 ? 'ink' : 'paper', w: 0.01 });
    k.box([at, y - 0.08, -3.95], [0.9, 0.07, 0.14], { w: 0.007 });
  }
}
/** Hills, a bridge, a sun: far off behind the street. */
function yonder(k, x0, x1) {
  for (let i = 0; i < 4; i++) {
    const a = x0 + ((x1 - x0) * i) / 4, w = (x1 - x0) / 3, h = 7 + 5 * k.rand();
    k.stroke(Array.from({ length: 14 }, (_, j) => [a + (w * j) / 13, Math.sin((j / 13) * PI) * h, -26 - i]), { w: 0.04, shake: 0.06 });
  }
  const m = (x0 + x1) / 2 + 4;
  for (const s of [-6, 6]) { k.box([m + s, 0, -22], [0.7, 15, 0.7], { w: 0.035, hatch: 'z', gap: 0.5 }); k.box([m + s, 9, -22], [1.1, 0.4, 0.8], { w: 0.03 }); }
  k.stroke(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [m + u * 6, 7 + 7.6 * u * u, -22]; }), { w: 0.04 });
  for (const s of [-1, 1]) k.stroke(Array.from({ length: 7 }, (_, i) => [m + s * (6 + i * 1.8), 14.6 - i * 1.5, -22]), { w: 0.04 });
  k.stroke([[m - 18, 5.8, -22], [m + 18, 5.8, -22]], { w: 0.06 });
  for (let i = -5; i < 6; i++) k.stroke([[m + i, 5.8, -22], [m + i, 7 + 7.6 * (i / 6) ** 2, -22]], { w: 0.018 });
}
export function lamp(k, [x, z]) { k.can([x, 0, z], 0.05, 3.2, { r2: 0.035 }); k.ball([x, 3.35, z], 0.17); k.solid([x, z], [0.2, 0.2]); }
export function hydrant(k, [x, z]) { k.can([x, 0, z], 0.13, 0.5, { fill: 'ink' }); k.ball([x, 0.52, z], 0.13, { fill: 'ink' }); k.box([x, 0.3, z], [0.38, 0.11, 0.11]); k.solid([x, z], [0.36, 0.3]); }
export function cab(k, [x, z], yaw = 0) {
  k.in([x, 0, z], yaw, () => {
    k.box([0, 0.32, 0], [3.7, 0.55, 1.6], { w: 0.014 });
    k.box([-0.15, 0.87, 0], [2, 0.55, 1.4], { w: 0.014 });
    k.shape([[-0.95, 0.95, 0.712], [0.65, 0.95, 0.712], [0.65, 1.34, 0.712], [-0.95, 1.34, 0.712]], { fill: 'ink' });
    for (const i of [-1.15, 1.15]) for (const j of [-0.72, 0.72]) k.round(new k.GFX.CylinderGeometry(0.32, 0.32, 0.18, 18), [i, 0.32, j], { fill: 'ink', tilt: [PI / 2, 0, 0] });
    k.can([-0.15, 1.42, 0], 0.2, 0.2); k.can([-0.15, 1.62, 0], 0.08, 0.1, { fill: 'ink' });
    k.solid([0, 0], [3.8, 1.7]);
  });
}
export function cone(k, [x, y, z]) { k.can([x, y + 0.03, z], 0.15, 0.42, { r2: 0.03 }); k.box([x, y, z], [0.36, 0.03, 0.36]); k.ring([x, y + 0.22, z], 0.1, { w: 0.02 }); }

function street(GFX) {
  const k = createKit(GFX, { seed: 23 });
  k.shape([[-17, 0, 8], [17, 0, 8], [17, 0, -4], [-17, 0, -4]], { edge: false });
  // The pavement, its flags, the curb and the road.
  for (let x = -16; x < 17; x += 1.6) k.stroke([[x, 0.002, -4], [x + 0.1, 0.002, 1.4]], { w: 0.005 });
  for (const z of [-2.4, -0.6]) k.stroke([[-17, 0.002, z], [17, 0.002, z]], { w: 0.005 });
  k.stroke([[-17, 0.004, 1.5], [17, 0.004, 1.5]], { w: 0.016 }); k.stroke([[-17, 0.004, 1.72], [17, 0.004, 1.72]], { w: 0.01 });
  for (let x = -16; x < 17; x += 2.4) k.box([x, -0.004, 4.6], [1.2, 0.01, 0.12], { fill: 'ink' });
  yonder(k, -30, 30);
  front(k, -12.6, 7, 8.5); front(k, -5.6, 6.6, 5.2); front(k, 1.1, 6.4, 7); front(k, 8.8, 5, 9.5, { windows: false }); front(k, 14.4, 5.6, 6);
  door(k, [-12.6, -3.98], null); k.text('HONK HQ', [-12.6, 2.75, -3.88], { height: 0.55 });
  goose(k, [-10.6, 0, -3.3], 0.3, 1); k.solid([-10.6, -3.3], [0.5, 0.6]);
  // Burn Rate: a coffee cart's worth of window, and stools.
  k.box([-5.6, 1.05, -3.9], [2.6, 1.3, 0.1], { fill: 'ink' }); k.box([-5.6, 0.95, -3.7], [3, 0.08, 0.5]);
  k.text('BURN RATE', [-5.6, 2.75, -3.94], { height: 0.5 }); k.text('coffee: $11', [-3.5, 1.7, -3.97], { height: 0.42, paper: '#fff', border: true });
  for (let i = 0; i < 9; i++) k.shape([[-7.2 + i * 0.36, 2.42, -3.95], [-6.84 + i * 0.36, 2.42, -3.95], [-6.84 + i * 0.36, 2.1, -3.2], [-7.2 + i * 0.36, 2.1, -3.2]], { fill: i % 2 ? 'ink' : 'paper', w: 0.007 });
  stool(k, [-6.9, -2.9]); stool(k, [-4.4, -2.8]);
  // Hindsight Capital: a folding table in front of somebody else's shop.
  k.text('SPACE\nAVAILABLE', [1.1, 1.7, -3.97], { height: 0.95, paper: '#fff', border: true });
  k.box([1.1, 0.72, -1.9], [1.9, 0.04, 0.75]); for (const i of [-1, 1]) { k.stroke([[1.1 + i * 0.85, 0.72, -2.2], [1.1 + i * 0.65, 0, -1.6]], { w: 0.016 }); k.stroke([[1.1 + i * 0.85, 0.72, -1.6], [1.1 + i * 0.65, 0, -2.2]], { w: 0.016 }); }
  k.solid([1.1, -1.9], [1.9, 0.8]);
  k.shape([[0.35, 0.68, -1.518], [1.85, 0.68, -1.518], [1.85, 0.3, -1.515], [0.35, 0.3, -1.515]], { w: 0.007 }); k.text('HINDSIGHT CAPITAL', [1.1, 0.49, -1.505], { wide: 1.45 });
  k.box([0.6, 0.76, -1.9], [0.22, 0.05, 0.16], { fill: 'ink' }); k.can([1.6, 0.76, -1.85], 0.07, 0.17); k.text('$', [1.6, 0.86, -1.77], { height: 0.12 });
  // Contra Capital: nothing at all, and a door.
  k.box([8.8, 0, -3.99], [1.5, 2.7, 0.1], { fill: 'ink' }); k.ball([9.3, 1.1, -3.9], 0.05); k.solid([8.8, -4], [1.6, 0.2]);
  lamp(k, [-8.8, 1]); lamp(k, [4.6, 1]); lamp(k, [12, 1]); hydrant(k, [5.7, 0.7]);
  cab(k, [-3.2, 3.6], 0.04); cone(k, [-2, 0.87, 3.6]);
  plant(k, [11.2, -3.2], 1.5); plant(k, [-15.2, -3], 1.4);
  return {
    group: k.build('street'), solids: k.solids, bounds: [-15.5, 15.5, -3.5, 5.6],
    spots: { hq: [-12.2, -2.4, 0.3], cafe: [-8, -1, 0.6], barista: [-5.6, -3.1, 0], molar: [3, -1.5, -0.5], founder: [6.7, 0.2, -0.6], rival: [8.2, -0.3, -1], ada: [9.4, -2.6, 0], table: [1.1, -1.05, PI], contra: [8.8, -3.3, PI], exit: [-12.6, -3.3, PI], dev: [-13.8, -2.5, 0.4], des: [-9.5, -1, 0], counsel: [13, -2, 0], extra: [3.4, 0.4, 1] },
    look: [['hq', -14, -3, 0.9], ['cab', -3.2, 2.2, 1.5], ['door', 10, -3, 0.8], ['book', 1.9, -0.9, 0.8]],
  };
}

function servers(GFX) {
  const k = createKit(GFX, { seed: 31 }), X = [-6, 6], Z = [-5, 5];
  walls(k, X, Z, 3.4);
  for (let x = -5; x < 6; x += 1) k.stroke([[x, 0.002, -5], [x, 0.002, 5]], { w: 0.004 });
  for (let z = -4; z < 5; z += 1) k.stroke([[-6, 0.002, z], [6, 0.002, z]], { w: 0.004 });
  const rack = (x, z, yaw) => k.in([x, 0, z], yaw, () => {
    k.box([0, 0, 0], [0.9, 2.3, 0.7], { fill: 'ink' });
    for (let i = 0; i < 9; i++) { k.box([0, 0.18 + i * 0.23, 0.352], [0.78, 0.16, 0.012], { w: 0.004 }); for (let j = 0; j < 4; j++) if (k.rand() < 0.6) k.box([0.12 + j * 0.06, 0.23 + i * 0.23, 0.362], [0.03, 0.05, 0.006], { fill: 'ink' }); }
    k.solid([0, 0], [0.95, 0.8]);
  });
  for (let i = 0; i < 9; i++) rack(-4.9 + i * 1.15, -4.55, 0);
  for (let i = 0; i < 6; i++) rack(-5.55, -3.2 + i * 1.15, PI / 2);
  for (let i = 0; i < 7; i++) k.stroke(Array.from({ length: 9 }, (_, j) => [-5 + i * 1.6 + j * 0.2, 2.35 + 0.5 * Math.sin((j / 8) * PI), -4.4 + 0.1 * Math.sin(j * 2 + i)]), { w: 0.018 });
  k.text('PLEASE DO NOT\nUNPLUG THE INTERNET', [2, 2.95, -4.95], { height: 0.6 });
  return { group: k.build('servers'), solids: k.solids, bounds: [-4.9, 5.7, -3.8, 4.7], spots: { door: [3.5, 3, PI], middle: [0, 0.5, 0] }, look: [] };
}

function contra(GFX) {
  const k = createKit(GFX, { seed: 41 }), X = [-5, 5], Z = [-3.8, 3.8];
  walls(k, X, Z, 3.6);
  // One rug, one desk, and his face.
  k.box([0.4, 0.002, 0.6], [5.4, 0.012, 3.2], { fill: 'ink' });
  k.box([0.4, 0.008, 0.6], [4.9, 0.012, 2.7], { w: 0.01 });
  k.box([0.4, 0, -1.7], [2.8, 0.78, 0.9], { fill: 'ink', solid: true });
  k.box([0.4, 0.78, -1.7], [3, 0.05, 1.05]);
  screen(k, [-0.45, 0.83, -1.75], 0.25, 'NOT HIM'); screen(k, [1.2, 0.83, -1.75], -0.25, '+4000%');
  k.box([0.4, 1.35, -3.76], [2.3, 1.75, 0.06], { w: 0.02 });
  k.text('WHAT HE SAID', [0.4, 2.85, -3.72], { height: 0.28 });
  k.stroke([[-0.6, 2.4, -3.72], [-0.2, 2.2, -3.72], [0.2, 2.28, -3.72], [0.7, 1.8, -3.72], [1.35, 1.5, -3.72]], { w: 0.02 });
  k.text('WHAT WE DID', [3.2, 2.85, -3.71], { height: 0.28 });
  k.box([3.2, 1.35, -3.76], [2.3, 1.75, 0.05], { w: 0.02 });
  k.stroke([[2.2, 1.5, -3.71], [2.6, 1.62, -3.71], [3, 1.58, -3.71], [3.6, 2.1, -3.71], [4.2, 2.6, -3.71]], { w: 0.02 });
  plant(k, [-4.3, -3.1], 1.5);
  // The fruit that has not been sent yet.
  k.can([-3.2, 0, -2.9], 0.28, 0.3, { r2: 0.4 }); for (let i = 0; i < 6; i++) k.ball([-3.2 + 0.2 * Math.cos(i * 1.1), 0.38 + 0.05 * (i % 2), -2.9 + 0.2 * Math.sin(i * 1.1)], 0.11, { fill: i % 3 ? 'paper' : 'ink' });
  k.text('NEVER\nCHANGE', [-3.2, 0.9, -2.85], { height: 0.34, paper: '#fff', border: true });
  k.solid([-3.2, -2.9], [0.8, 0.8]);
  return { group: k.build('contra'), solids: k.solids, bounds: [-4.6, 4.6, -3.3, 3.5], spots: { door: [-0.7, 1.8, PI], ada: [0.7, 0.2, 0], coin: [-0.7, 1.5, PI] }, look: [] };
}

function stage(GFX) {
  const k = createKit(GFX, { seed: 53 });
  k.shape([[-9, 0, 9], [9, 0, 9], [9, 0, -4.5], [-9, 0, -4.5]], { edge: false });
  k.box([0, 0, -1.2], [11, 0.7, 5.4], { w: 0.018, hatch: 'z', gap: 0.2 });
  for (let z = -3.4; z < 1.4; z += 0.6) k.stroke([[-5.4, 0.702, z], [5.4, 0.702, z]], { w: 0.004 });
  // The curtain behind, the truss, the lamps and the slide.
  k.box([0, 0, -4.2], [13, 5.6, 0.15], { w: 0.018 });
  for (let x = -6.4; x < 6.5; x += 0.42) k.stroke([[x, 0, -4.1], [x + 0.08 * Math.sin(x * 3), 2.8, -4.1], [x, 5.5, -4.1]], { w: 0.007 + 0.006 * k.rand() });
  for (const y of [5.6, 5.95]) k.stroke([[-6.5, y, -1.5], [6.5, y, -1.5]], { w: 0.03 });
  for (let i = 0; i < 26; i++) k.stroke([[-6.5 + i * 0.5, i % 2 ? 5.6 : 5.95, -1.5], [-6 + i * 0.5, i % 2 ? 5.95 : 5.6, -1.5]], { w: 0.014 });
  for (const s of [-1, 1]) { k.box([s * 6.4, 0, -1.5], [0.3, 5.9, 0.3], { w: 0.014, hatch: 'z', gap: 0.24 }); k.box([s * 4.8, 0.7, -2.6], [1, 1.35, 0.7], { fill: 'ink' }); for (const y of [1.05, 1.65]) k.ring3([s * 4.8, y, -2.24], 0.24); }
  for (let i = -2; i <= 2; i++) { k.can([i * 2, 5.15, -1.5], 0.16, 0.42, { fill: 'ink' }); k.can([i * 2, 5.08, -1.5], 0.19, 0.08); }
  k.box([0, 2.95, -4.02], [5.2, 2.1, 0.06], { w: 0.02 });
  k.text('ALL HANDS\n(some feet)', [0, 4, -3.97], { height: 1.4 });
  return { group: k.build('stage'), solids: [], bounds: [-4, 4, -2.9, 1], ground: 0.7, spots: { wings: [-1.6, 0, 0.5], des: [0.2, 0.1, -1], ada: [2.4, -0.3, -0.7], dev: [1.2, -0.7, -0.6], molar: [3.4, 0.2, -1], play: [0, 0, 0] }, look: [] };
}

const MAKE = { office, street, servers, contra, stage };
export const SETS = Object.freeze(Object.keys(MAKE));
/** Draws the place called `name`. */
export const drawSet = (GFX, name) => ({ name, ground: 0, ...MAKE[name](GFX) });

/** Keeps somebody `r` round at `p` ({ x, z }) out of what is solid in `set`, and in its bounds. */
export function keepOut(p, r, set) {
  for (const s of set.solids) {
    const x = Math.max(s.x0, Math.min(s.x1, p.x)), z = Math.max(s.z0, Math.min(s.z1, p.z)), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-6) { p.x = x + (dx / d) * r; p.z = z + (dz / d) * r; continue; }
    // (Inside it: out by the nearest side.)
    const out = [[s.x0 - r - p.x, 0], [s.x1 + r - p.x, 0], [0, s.z0 - r - p.z], [0, s.z1 + r - p.z]].sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
    p.x += out[0]; p.z += out[1];
  }
  p.x = Math.max(set.bounds[0], Math.min(set.bounds[1], p.x));
  p.z = Math.max(set.bounds[2], Math.min(set.bounds[3], p.z));
  return p;
}
