import { PITCHES, short } from '../text.js';

/** Five founders, one folding table. Whatever he does about each of them was the wrong thing. */
const COUNT = 5, WHO = ['pitcher', 'mohawk', 'hatter'];
/** The dollars in an ask: '$4M for a fifth umbrella' is 4,000,000. */
export const dollars = (ask) => Number(/\$(\d+)M/.exec(ask)?.[1] ?? 0) * 1e6;

export async function play({ game, ui, sound, nicky, begin }) {
  const { el } = ui, funded = [], lines = [];
  let spent = 0;
  nicky.place(1, -2.65, 0.5);
  game.shot(innerWidth < innerHeight ? { x: 1.9, y: 0.5, z: -1.8, zoom: 0.95, yaw: 0.12, pitch: 0.1 } : { x: 3.3, y: 1.2, z: -1.8, zoom: 0.72, yaw: 0.12, pitch: 0.12 }, true);
  await begin('Pitch day', ['Five founders. Fund them or pass.', 'Go with your gut. Your gut has never been audited.']);
  const deck = [...PITCHES].sort(() => Math.random() - 0.5).slice(0, COUNT);
  for (const [i, p] of deck.entries()) {
    ui.panel(`Pitch ${i + 1} of ${COUNT}     spent: $${short(spent)}`);
    const who = game.actor(WHO[i % WHO.length]);
    who.place(6.6, -0.9, -Math.PI / 2); who.group.visible = true; who.pace = 2.6; who.always = true;
    await new Promise((r) => { who.arrived = r; who.goal = [2.55, -1.65]; });
    who.want = -0.75; nicky.want = 0.75;
    who.act({ clip: 'talk' }, { stay: true });
    for (let j = 0; j < 7; j++) setTimeout(() => sound.voice(150 + (i * 53) % 120), j * 85);
    const yes = el('button', { className: 'pen', textContent: 'Invest' }), no = el('button', { className: 'pen', textContent: 'Pass' });
    const page = ui.show(el('div', { id: 'pitch', className: 'pen' }, el('h2', { textContent: p.name }), el('p', { textContent: `"${p.line}"` }), el('p', { className: 'ask', textContent: `Asking: ${p.ask}` }), el('div', { className: 'both' }, yes, no)));
    const pass = await ui.pickOne([yes, no]) === 1, what = pass ? p.passed : p.funded;
    if (!pass) { funded.push(p.name); spent += dollars(p.ask); }
    lines.push(`${pass ? 'Passed on' : 'Funded'} ${p.name}: ${what}`);
    nicky.act(pass ? { clip: 'wave' } : { clip: 'win' }, { length: 1.3 });
    who.act(pass ? { clip: 'hit' } : { clip: 'win' }, { length: 1.1 });
    ui.panel(`Pitch ${i + 1} of ${COUNT}     spent: $${short(spent)}`);
    page.querySelector('.both').replaceWith(el('p', { className: 'later', textContent: `Six months later: ${what}` }), el('div', { className: 'go-on', textContent: ui.touch ? 'tap to go on' : 'Space to go on' }));
    ui.clicks(page).style.pointerEvents = 'auto';
    if (pass) sound.sting(); else sound.bad();
    await ui.next(0.5);
    page.remove();
    who.pace = 3.4; who.act(null);
    who.goal = [7.4, 0.4];
    who.arrived = () => { who.group.visible = false; };
    await new Promise((r) => setTimeout(r, 350));
  }
  for (const w of WHO) Object.assign(game.actor(w), { always: false, goal: null, arrived: null });
  return { funded, spent, lines };
}
