import { CHATTER, LOOKS } from './text.js';
import { DAYS } from './story.js';

/** What the story asks for (story.js), done in the world and on the page. */

/** The mini-games, each fetched when it is wanted: `play(game, options)` resolves with what came of it. */
const GAMES = {
  brainstorm: () => import('./games/brainstorm.js'), pitches: () => import('./games/pitches.js'), banhammer: () => import('./games/banhammer.js'),
  chase: () => import('./games/chase.js'), coin: () => import('./games/coin.js'), gig: () => import('./games/gig.js'),
};

export function createDirector(game, week) {
  const { ui } = game, heard = {};
  let covered = false;

  async function say(who, words) {
    game.talkTo(who);
    const a = game.actor(who);
    a.talking = true;
    await ui.say({ who, words, at: () => game.overHead(who), quiet: () => { a.talking = false; } });
    a.talking = false;
  }
  async function cover() { if (!covered) { covered = true; await ui.wipe(true); } }
  async function uncover() { if (covered) { covered = false; await ui.wipe(false); } }
  /** The next of `lines` that has not been said, and round again. */
  const nextOf = (key, lines) => lines[(heard[key] = (heard[key] ?? -1) + 1) % lines.length];

  game.onLook = async ({ who, thing }) => {
    game.nicky.speed = 0;
    if (who) await say(who, nextOf(who, CHATTER[who])); else await say('nicky', nextOf(thing, LOOKS[thing]));
    game.talkTo(null);
  };

  /** Lets him walk until he gets there. */
  async function seek(to, objective) {
    if (objective) ui.objective(objective);
    game.talkTo(null);
    await game.seek(to);
    ui.objective(null);
  }

  const d = {
    async card(title, line) {
      game.day = week.day;
      await cover();
      ui.stats(false); ui.objective(null);
      await ui.card(title, line);
    },
    async go(set, at) {
      await cover();
      game.go(set, at);
      // (Everybody in it made, and it all drawn once, before the page is turned.)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      ui.uncard();
      ui.stats(true);
      await uncover();
    },
    say,
    choose: (options) => ui.choose(options),
    find: (who, objective) => { game.bring(who); return seek({ who }, objective); },
    visit: (spot, objective) => seek({ spot: game.set.spots[spot] }, objective),
    async message(from, lines) { game.talkTo(null); await ui.message(from, lines); },
    async honk(options) {
      const was = week.clout;
      await ui.honk(options, was);
      d.change({ clout: Math.round(3_000 + was * 0.12) });
    },
    async news(headline, line) {
      const photo = await game.photo();
      game.sound.sting();
      await ui.news(headline, line, photo, DAYS[week.day][0]);
    },
    change(by) {
      for (const [key, n] of Object.entries(by)) if (n) { week[key] += n; ui.change(key, n); }
      if ((by.users ?? 0) + (by.fund ?? 0) < 0) game.sound.bad(); else game.sound.good();
    },
    async play(name, options = {}) {
      const { play } = await GAMES[name](), at = { x: game.nicky.x, z: game.nicky.z, yaw: game.nicky.yaw, y: game.nicky.y };
      await cover();
      game.talkTo(null);
      ui.stats(false);
      // What the game puts in the scene goes when it does.
      const props = [], add = (o) => { props.push(o); game.stage.scene.add(o); return o; };
      const drop = (o) => { const i = props.indexOf(o); if (i >= 0) props.splice(i, 1); game.stage.scene.remove(o); };
      const about = game.here.filter((a) => a !== game.nicky), set = game.set;
      for (const a of about) a.group.visible = false;
      const result = await play({ ...tools, add, drop }, options);
      await cover();
      for (const o of props) game.stage.scene.remove(o);
      for (const a of game.here) a.group.visible = false;
      ui.panel(null);
      game.shot(null);
      game.set = set;
      set.group.visible = true;
      for (const a of about) a.group.visible = true;
      Object.assign(game.nicky, { fixed: false, speed: 0 });
      game.nicky.act(null);
      game.nicky.place(at.x, at.z, at.yaw, at.y);
      game.nicky.group.visible = true;
      game.sound.mood({ office: 'lobby', servers: 'lobby', street: 'street' }[set.name] ?? null);
      game.shot(null, true);
      ui.stats(true);
      await uncover();
      return result;
    },
  };
  /** What a mini-game is handed: the game, and `begin(title, lines)`, which shows the scene it has set and how it is played. */
  const tools = {
    game, say, GFX: game.GFX, ui, sound: game.sound, nicky: game.nicky, uncover, cover,
    async begin(title, lines) { await uncover(); await ui.howto(title, lines); },
  };
  return d;
}
