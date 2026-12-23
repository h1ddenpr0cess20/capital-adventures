import { CAST, REPLIES, short } from './text.js';

/** Everything drawn on the page over the world: speech, choices, his phone, the paper, the numbers. One thing at a time has the buttons. */

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const touch = matchMedia('(pointer: coarse)').matches;
const NEXT = touch ? 'tap to go on' : 'Space to go on';
/** Letters a second. */
const TALK = 46;

export function createUi(root, sound) {
  /** What has the buttons: { act(), move(by), pick(n) }. */
  let focus = null;
  const press = (name) => {
    if (!focus) return false;
    if (name === 'act' || name === 'tap') focus.act?.(name);
    else if (name === 'up' || name === 'left') focus.move?.(-1);
    else if (name === 'down' || name === 'right') focus.move?.(1);
    else if (/^\d$/.test(name)) focus.pick?.(Number(name) - 1);
    return true;
  };
  const show = (e) => { root.append(e); return e; };
  /** Until the button is pressed. */
  const next = (after = 0.15) => new Promise((done) => { const from = performance.now() + after * 1000; focus = { act() { if (performance.now() < from) return; focus = null; sound.tick(); done(); } }; });
  /** A click on an overlay is the button too. */
  const clicks = (e) => { e.addEventListener('pointerdown', (ev) => { if (ev.target.closest('button')) return; ev.preventDefault(); press('act'); }); return e; };

  /** Lets one of `buttons` be picked, with the arrows, a number or a click: which, by its place. */
  const pickOne = (buttons, { start = 0 } = {}) => new Promise((done) => {
    let on = start;
    const from = performance.now() + 180;
    const mark = () => buttons.forEach((b, i) => b.classList.toggle('on', i === on));
    const take = (i) => { if (!buttons[i] || performance.now() < from) return; focus = null; sound.pick(); done(i); };
    buttons.forEach((b, i) => { b.tabIndex = -1; b.addEventListener('pointerenter', () => { on = i; mark(); }); b.addEventListener('click', () => take(i)); });
    focus = { act(name) { if (name === 'act') take(on); }, move(by) { on = (on + by + buttons.length) % buttons.length; sound.tick(); mark(); }, pick: take };
    mark();
  });

  // The numbers, and what he is to do.
  const stats = {}, hud = show(el('div', { id: 'hud', hidden: true }));
  for (const [key, label] of [['users', 'Users'], ['fund', 'Fund'], ['clout', 'Clout']]) { const b = el('b', { textContent: '0' }); hud.append((stats[key] = Object.assign(el('div', { className: 'stat pen' }, b, el('small', { textContent: label })), { b, shown: 0, goal: 0 }))); }
  const objective = show(el('div', { id: 'objective', hidden: true })), prompt = show(el('button', { id: 'prompt', className: 'pen', hidden: true, tabIndex: -1 }));
  const mute = show(el('button', { id: 'mute', className: 'pen', textContent: 'sound: on', tabIndex: -1 }));
  const arrow = show(el('div', { id: 'arrow', hidden: true, innerHTML: '<svg viewBox="0 0 44 54"><path d="M15 3l13-1 1 25 12-1-19 26L3 28l13-1z" fill="#000" stroke="#fff" stroke-width="3" paint-order="stroke"/></svg>' }));
  const wiper = el('div', { id: 'wipe' }), panel = show(el('div', { id: 'panel', className: 'pen', hidden: true }));
  const money = { users: short, fund: (n) => `$${short(n)}`, clout: short };

  let bubble = null, card = null;
  const ui = {
    root, el, show, next, pickOne, clicks, press, touch,
    get busy() { return focus !== null; },
    mute, prompt, stats: (on) => { hud.hidden = !on; },
    muted(on) { mute.textContent = `sound: ${on ? 'off' : 'on'}`; },

    /** The numbers as they are, without a fuss. */
    set(week) { for (const [key, s] of Object.entries(stats)) { s.goal = s.shown = week[key]; s.b.textContent = money[key](s.shown); } },
    /** ... and as they change. */
    change(key, by) {
      const s = stats[key];
      s.goal += by;
      s.querySelector('i')?.remove();
      s.append(el('i', { className: by < 0 ? 'down' : '', textContent: `${by < 0 ? '-' : '+'}${money[key](Math.abs(by))}` }));
    },
    objective(words) { objective.hidden = !words; objective.textContent = words ?? ''; },
    prompt_(words) { prompt.hidden = !words; if (words && prompt.dataset.words !== words) { prompt.dataset.words = words; prompt.replaceChildren(...(touch ? [] : [el('kbd', { textContent: 'Space' })]), words); } },
    /** The arrow, at a place on the page (kept on it), or gone. */
    arrow(p) { arrow.hidden = !p; if (p) { const x = Math.max(30, Math.min(innerWidth - 30, p.x)), y = Math.max(130, Math.min(innerHeight - 40, p.y)); arrow.style.transform = `translate(${x}px, ${y}px)`; } },
    panel(words) { panel.hidden = !words; if (words && panel.textContent !== words) panel.textContent = words; },
    toast(words) { root.querySelector('#toast')?.remove(); const t = show(el('div', { id: 'toast', textContent: words })); t.addEventListener('animationend', () => t.remove()); },

    update(dt) {
      for (const [key, s] of Object.entries(stats)) if (s.shown !== s.goal) { s.shown += (s.goal - s.shown) * (1 - Math.exp(-dt * 4)); if (Math.abs(s.goal - s.shown) < Math.max(1, Math.abs(s.goal) * 0.002)) s.shown = s.goal; s.b.textContent = money[key](s.shown); }
      if (!bubble) return;
      if (bubble.said < bubble.words.length) {
        const was = Math.floor(bubble.said);
        bubble.said = Math.min(bubble.words.length, bubble.said + dt * TALK);
        const n = Math.floor(bubble.said);
        if (n !== was) {
          bubble.head.textContent = bubble.words.slice(0, n);
          bubble.rest.textContent = bubble.words.slice(n);
          if (Math.floor(n / 3) !== Math.floor(was / 3) && /\w/.test(bubble.words[n - 1])) sound.voice(CAST[bubble.who]?.pitch ?? 150);
        }
        if (bubble.said >= bubble.words.length) { bubble.more.hidden = false; bubble.quiet(); }
      }
      const at = bubble.at(), w = bubble.e.offsetWidth, h = bubble.e.offsetHeight;
      const x = Math.max(10, Math.min(innerWidth - w - 10, at.x - w / 2)), y = Math.max(hud.hidden ? 26 : 104, Math.min(innerHeight - h - 40, at.y - h - 26));
      bubble.e.style.transform = `translate(${x}px, ${y}px)`;
      bubble.tail.style.left = `${Math.max(40, Math.min(w - 40, at.x - x))}px`;
      bubble.tail.hidden = at.y - 60 < y;
    },
    /** `who` says `words` from `at()` on the page; resolves when it has been read. `quiet()` when they stop talking. */
    say({ who, words, at, quiet = () => {} }) {
      return new Promise((done) => {
        const head = el('span'), rest = el('span', { className: 'rest', textContent: words }), more = el('span', { className: 'more', textContent: '▼', hidden: true });
        const tail = el('div', { className: 'tail', innerHTML: '<svg viewBox="0 0 30 25"><path d="M3 0C7 10 10 17 11 24 17 18 23 9 26 0" fill="#fff" stroke="#000" stroke-width="2.5"/><path d="M4 0h21" stroke="#fff" stroke-width="5"/></svg>' });
        const e = el('div', { id: 'bubble', className: 'pen' }, el('div', { className: 'who', textContent: CAST[who]?.name ?? who }), el('div', { className: 'words' }, head, rest), tail, more);
        bubble = { who, words, at, quiet, head, rest, more, tail, e, said: 0 };
        clicks(show(e));
        ui.update(0);
        focus = { act() {
          if (bubble.said < words.length) { bubble.said = words.length - 0.001; return; }
          focus = null; bubble = null; e.remove(); sound.tick(); done();
        } };
      });
    },
    async choose(options) {
      const list = el('div', { id: 'choices' }, ...options.map((o) => el('button', { className: 'pen', textContent: o })));
      show(list);
      const i = await pickOne([...list.children]);
      list.remove();
      return i;
    },
    /** A page between scenes; it stays over the world until `uncard()`. */
    async card(title, line) {
      card?.remove();
      card = clicks(show(el('div', { id: 'card', className: 'over' }, el('h1', { textContent: title }), el('p', { textContent: line }))));
      sound.page();
      await Promise.race([wait(2.3), next(0.4)]);
      focus = null;
    },
    get carded() { return card !== null; },
    uncard() { card?.remove(); card = null; },
    /** The page turned over the world (`true`), and off it. */
    async wipe(over) {
      if (!wiper.isConnected) show(wiper);
      wiper.style.visibility = 'visible';
      sound.page();
      const at = (x) => `translateX(${x}%) skewX(-8deg)`;
      await wiper.animate([{ transform: at(over ? -105 : 0) }, { transform: at(over ? 0 : 105) }], { duration: 330, easing: over ? 'ease-out' : 'ease-in', fill: 'forwards' }).finished;
      if (!over) wiper.style.visibility = 'hidden';
    },
    async message(from, lines) {
      const list = el('div', { id: 'phone' }, el('header', { textContent: from })), over = clicks(show(el('div', { className: 'over' }, list)));
      sound.buzz();
      await wait(0.45);
      for (const line of lines) {
        list.append(el('div', { className: 'msg pen', textContent: line }));
        sound.ding();
        await Promise.race([wait(0.35 + line.length * 0.028), next(0.12)]);
      }
      list.append(el('div', { className: 'go-on', textContent: NEXT }));
      await next();
      over.remove();
    },
    async honk(options, clout) {
      const box = el('div', { id: 'composer', className: 'pen' }, el('h2', {}, el('span', { textContent: 'What do you want to honk?' }), el('span', { textContent: '@nicky' })), ...options.map((o) => el('button', { className: 'pen', textContent: o }))), over = clicks(show(el('div', { className: 'over' }, box)));
      const which = await pickOne([...box.querySelectorAll('button')]), count = el('span', { textContent: '0 honks' });
      box.replaceChildren(el('h2', {}, el('span', { textContent: 'Nicky Porter  @nicky' }), count), el('div', { className: 'post pen', textContent: options[which] }));
      sound.honk();
      const seen = [...REPLIES].sort(() => Math.random() - 0.5).slice(0, 5);
      for (const [i, [who, words]] of seen.entries()) {
        await Promise.race([wait(0.75), next(0.1)]);
        box.append(el('div', { className: 'reply', textContent: `${who}  ${words}` }));
        count.textContent = `${short(Math.round(clout * (i + 1) * (0.05 + 0.02 * Math.random())))} honks`;
        sound.ding();
      }
      box.append(el('div', { className: 'go-on', textContent: NEXT }));
      await next(0.4);
      over.remove();
      return which;
    },
    async news(headline, line, photo = null, day = '') {
      const page = el('div', { id: 'news' }, el('div', { className: 'mast', textContent: 'The Daily Disrupt' }), el('div', { className: 'date' }, el('span', { textContent: day }), el('span', { textContent: 'Mostly true' }), el('span', { textContent: '$9.99/mo' })), el('h1', { textContent: headline }));
      if (photo) page.append(photo);
      page.append(el('p', { textContent: line }), el('div', { className: 'go-on', textContent: NEXT }));
      const over = clicks(show(el('div', { className: 'over' }, page)));
      sound.press();
      await next(0.9);
      over.remove();
    },
    /** What a game is and how it is played, until he is ready. */
    async howto(title, lines) {
      const over = clicks(show(el('div', { id: 'howto', className: 'over' }, el('div', { className: 'pen' }, el('h2', { textContent: title }), ...lines.map((l) => el('p', { textContent: l })), el('div', { className: 'go-on', textContent: touch ? 'tap to start' : 'Space to start' })))));
      await next(0.3);
      over.remove();
    },
  };
  return ui;
}
