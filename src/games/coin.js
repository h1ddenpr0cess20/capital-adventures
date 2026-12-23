import { createBitcoinCoin } from 'madness-engine/props/bitcoin-coin';

/** Three calls. The coin does not care what he says; it only comes out that way. */
const AFTER = ['One is an anecdote. Again.', 'Two is a coincidence. Again. Take your time. Really feel it.'];
const FLIP = 1.5;

/** How a coin he has called `call` (0 heads, 1 tails, 2 its edge) comes down. */
export const comesDown = (call) => ['TAILS', 'HEADS', 'BOTH'][call];

export async function play({ game, GFX, ui, sound, nicky, say, uncover }) {
  const coin = createBitcoinCoin(GFX, { radius: 0.03 }), ada = game.actor('ada'), [x, z, yaw] = game.set.spots.coin;
  nicky.place(x, z, yaw);
  ada.place(0.75, 0.75, 0); ada.group.visible = true;
  nicky.man.hold(coin, { how: 'pinch' });
  game.talkTo('ada');
  const shot = { x: 0, y: 1.42, z: 1.1, zoom: 0.5, yaw: 0.2, pitch: 0.1 };
  game.shot(shot, true);
  await uncover();
  for (let i = 0; i < 3; i++) {
    ui.panel(`Flip ${i + 1} of 3     right so far: 0`);
    const call = await ui.choose(i < 2 ? ['Heads', 'Tails'] : ['Heads', 'Tails', 'It lands on its edge']);
    nicky.act({ clip: 'flip' }, { length: FLIP });
    setTimeout(() => sound.coin(), FLIP * 200);
    await new Promise((r) => setTimeout(r, FLIP * 1000 + 100));
    ui.toast(comesDown(call));
    sound.sting();
    await new Promise((r) => setTimeout(r, 900));
    if (call === 2) await say('ada', 'It landed on both. I would like to buy that coin, and I would like you to leave it here, and not look at it.');
    else if (i < 2) await say('ada', AFTER[i]);
  }
  nicky.man.release();
  return { wrong: 3 };
}
