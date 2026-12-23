/** The words that are not conversation: what is pitched, brainstormed, posted, read off the walls and sung. */

/** Who is in it, and what goes over their speech. All of them are made up. */
export const CAST = Object.freeze({
  nicky: { name: 'Nicky Porter', pitch: 150 },
  dev: { name: 'Dev, engineering', pitch: 120 },
  des: { name: 'Des, design', pitch: 215 },
  counsel: { name: 'Counsel, legal', pitch: 95 },
  molar: { name: 'Dr. Molar, investor', pitch: 180 },
  founder: { name: 'Toby, founder', pitch: 250 },
  rival: { name: 'Chad Runway, rival VC', pitch: 110 },
  ada: { name: 'Ada Short, Contra Capital', pitch: 200 },
  barista: { name: 'Barista', pitch: 165 },
});

/** The notes that fall in the brainstorm. The good ones are what people asked for, and one of the rest gets shipped. */
export const FEATURES = Object.freeze([
  { label: 'search that\nworks', good: true }, { label: 'delete button\nthat deletes', good: true }, { label: 'fix the\nbugs', good: true },
  { label: 'darker\ndark mode', good: true }, { label: 'load\nfaster', good: true }, { label: 'ask the\nusers', good: true },
  { label: 'like a like', bad: true, ships: 'You can now like a like', breaks: 'Every like sends a notification. You can like the notification.' },
  { label: 'notifications\nabout\nnotifications', bad: true, ships: 'Notifications about your notifications', breaks: 'It has been notifying people that it is about to notify them.' },
  { label: 'paywall the\nletter E', bad: true, ships: 'Honk Plus: now with the letter E', breaks: 'Nobody can typ th word "rfund".' },
  { label: 'video, but\nit can see\nyou', bad: true, ships: 'Autoplay, but it watches you back', breaks: 'It got bored of the users and closed them.' },
  { label: 'horoscopes\nfor brands', bad: true, ships: 'Horoscopes for brands', breaks: 'Mercury is in retrograde and so is the login page.' },
  { label: 'random\nunfollows', bad: true, ships: 'Surprise Unfollow', breaks: 'It unfollowed the database.' },
  { label: 'poke,\nbut legally\nbinding', bad: true, ships: 'Poke Pro, a binding contract', breaks: 'Eleven million people are now married.' },
]);

/** What people come to pitch. Whatever he does about each turns out to have been the wrong thing. */
export const PITCHES = Object.freeze([
  { name: 'Umbrellr', line: 'Umbrellas on demand. We own four umbrellas.', ask: '$4M for a fifth umbrella', funded: 'It stopped raining.', passed: 'Went public in a thunderstorm. Worth $6 billion.' },
  { name: 'Loaf', line: 'Bread as a subscription. You cannot cancel the bread.', ask: '$3M, or 400 loaves', funded: 'A customer cancelled the bread.', passed: 'Bought by Big Toast for $2 billion.' },
  { name: 'Hush', line: 'A social network where nobody can post.', ask: '$5M. We will not say why', funded: 'Somebody posted.', passed: 'Named the healthiest place online. 90 million users.' },
  { name: 'Fernly', line: 'AI that tells you your plant is dead.', ask: '$4M and a new plant', funded: 'The plants were fine. The AI was dead.', passed: 'Now runs agriculture.' },
  { name: 'Moatly', line: 'Every startup needs a moat. We dig them. With a digger.', ask: '$6M and a parking permit', funded: 'Hit a gas main.', passed: 'Every bank in the country has a moat now.' },
  { name: 'Second Fridge', line: 'A fridge that keeps your fridge cold.', ask: '$5M to make a third', funded: 'Discovered to be a fridge.', passed: 'Consumer product of the decade.' },
  { name: 'Standup', line: 'We replace the daily standup with an email.', ask: '$1M. It is one email', funded: 'The email needed a follow-up meeting.', passed: 'Saved the economy nine trillion hours.' },
  { name: 'Uncle', line: 'You rent an uncle. He tells you not to buy the boat.', ask: '$2M. He says it is too much', funded: 'Uncle bought a boat.', passed: 'Prevented a recession.' },
]);

export const HONKS = Object.freeze({
  monday: [
    'Unpopular opinion: users.',
    'We killed 400 features today to make room for one. Let us cook.',
    'If your product needs to work, it isn\'t viral enough.',
  ],
  tuesday: [
    'We removed the bots. You\'re welcome. Both of you.',
    'Seeing a lot of negativity from people who can\'t log in.',
    'Downtime is just uptime for your family.',
  ],
  wednesday: [
    'Just led the round. I don\'t know what it does and I\'ve never been more sure.',
    'Founders: I invest in lines, not dots. I also don\'t look at the lines.',
    'Ran a mile for a term sheet today. This is what value-add looks like.',
  ],
});

/** Who answers. */
export const REPLIES = Object.freeze([
  ['@actual_user', 'please fix search'], ['@actual_user', 'I just want to log in'], ['@growth_dan', 'This. 🧵 1/94'], ['@mom', 'Nicholas eat something'],
  ['@bot_4471', 'gm king. check bio'], ['@bot_4472', 'gm king. check bio'], ['@honk_is_dead', 'honk is dead (ninth year running)'], ['@dentist_no_7', 'is this our money'],
  ['@vc_haiku', 'number must go up / number has gone down again / let me explain why'], ['@actual_user', 'why is the letter E extra'], ['@chad_runway', 'Bold. Passing, but bold.'],
  ['@goose', 'honk'], ['@actual_user', 'who is this man'], ['@growth_dan', 'I cried reading this in my cold plunge'],
]);

/** What there is to look at: what he makes of each. */
export const LOOKS = Object.freeze({
  board: ['DAYS SINCE LAST OUTAGE: 0. They made it so the 0 doesn\'t come off. Smart. Lean.'],
  poster: ['"SHIP > THINK." I wrote that. I shipped it before I thought about it.'],
  coffee: ['Eleven kinds of milk. One of them is my idea.', 'It wants me to rate the coffee before it will give me the coffee. I\'m so proud of this machine.'],
  goose: ['Our mascot. Legal says it isn\'t technically endangered, it\'s just near us.'],
  book: ['"Zero to None," by me. The foreword is also the refund policy.'],
  pong: ['Nobody has played since the layoffs. We laid off one side.'],
  cab: ['A self-driving cab with a cone on it. It\'s been thinking since March.'],
  door: ['CONTRA CAPITAL. No windows, no logo, no website. Whatever they do, I\'d pass.'],
  hq: ['Honk HQ. We took the "Q" down to save money, then we put it back to save face.'],
  plant: ['A plastic plant. Fernly says it\'s dead.'],
});

/** What people say when he bothers them for no reason. */
export const CHATTER = Object.freeze({
  dev: ['I\'m wearing headphones. They\'re not on. They\'re not even here. Please go.', 'I put your roadmap in the test environment. It failed.'],
  des: ['I moved the logo two pixels left. We lost Denmark.', 'I have a mood board for quitting.'],
  counsel: ['I can neither confirm nor deny that we\'re having this conversation.', 'Every time you say "ship," I age.'],
  molar: ['When did you last floss, Nicholas? Not the fund. You.'],
  barista: ['Your card was declined. Then it apologized.', 'We don\'t do refills. We do bridge rounds.'],
  founder: ['I\'m napping. That\'s the demo.'],
  rival: ['I\'m not just an investor. I\'m also loud.'],
  ada: ['Say anything. Anything at all. I\'m recording.'],
});

/** The Apology. Two bars to a line. */
export const SONG = Object.freeze([
  'We hear you, loud and clear', '(we left your microphone on)', 'We value all your feedback', 'It was read, and then it was gone',
  'And we\'re sorry that you feel that way', 'We\'re sorry that you feel at all', 'Mistakes were made by someone', 'and that someone\'s not on this call',
  'We\'re listening and learning', 'We\'re learning to listen less', 'We stand by all our values', 'and our value is down, I confess',
]);

/** What a man with this many followers is. */
export const RANKS = Object.freeze([
  [0, 'Person'], [40_000, 'Thought Follower'], [150_000, 'Thought Leader'], [400_000, 'Podcast Guest'], [800_000, 'Podcast'], [1_500_000, 'Visionary (Disputed)'],
]);
export const rankOf = (clout) => RANKS.filter(([least]) => clout >= least).at(-1)[1];

/** A big number, short: 412M, $31M, 12K. */
export function short(n) {
  const a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 1e9) return `${s}${+(a / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${s}${+(a / 1e6).toFixed(a < 1e7 ? 1 : 0)}M`;
  if (a >= 1e3) return `${s}${+(a / 1e3).toFixed(a < 1e4 ? 1 : 0)}K`;
  return `${s}${Math.round(a)}`;
}
