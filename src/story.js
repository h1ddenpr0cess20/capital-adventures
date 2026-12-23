import { HONKS, rankOf, short } from './text.js';

/**
 * The week, told through a director (`d`): the game's (director.js), or a test's. What it is asked to do:
 *
 *   card(title, line)            a page between scenes            go(set, at)          the scene changes
 *   say(who, words)              somebody speaks                  choose(options)      -> the index of what he picks
 *   find(who, objective)         the player walks to them         visit(spot, objective)  ... or to a place
 *   message(from, lines)         his phone                        honk(options)        he posts one of them, and is answered
 *   news(headline, line)         a front page                     play(game, options)  -> what came of it
 *   change({ users, fund, clout })  up or down by so much
 *
 * `week` is what is remembered from day to day: { users, fund, clout, shipped, deals, choice, ... }.
 */
export const START = Object.freeze({ day: 0, users: 412e6, fund: 40e6, clout: 12_400, shipped: null, deals: 0, choice: null, instrument: null, encore: 0 });

async function monday(d, week) {
  await d.card('Monday', 'Make number go up');
  await d.go('office', 'desk');
  await d.message('The Owner', ['make number go up', 'by friday', 'or you are a former employee', 'also i renamed the company for 20 min last night. its back now']);
  await d.say('nicky', 'Nicky Porter. Head of Product at Honk, the app where people honk at each other.');
  await d.say('nicky', 'I also run a venture fund. People ask how I do both jobs. Nobody has told me I\'m doing either.');
  await d.find('dev', 'Go to standup. Talk to Dev.');
  await d.say('dev', 'Quick one. The app is up. It\'s stable. Users want three things: search that works, a delete button that deletes, and fewer bugs.');
  await d.say('nicky', 'Love that. What if, instead, confetti?');
  const how = await d.choose(['Users don\'t know what they want.', 'What does the data say?', 'I sold the same app twice, Dev.']);
  await d.say('dev', ['They sent a list.', 'The data says they want the three things.', 'To two companies. Who both shut it down.'][how]);
  await d.say('nicky', ['A list is a cry for vision.', 'Then get me different data.', 'That\'s two exits.'][how]);
  await d.find('des', 'Des is running the brainstorm. Get over there.');
  await d.say('des', 'Okay, no bad ideas! That\'s not a rule, it\'s just what the budget for the good ones got cut to.');
  await d.say('des', 'The stickies are coming off the ceiling again. Grab what you like. Mind the calendar invites, they hurt.');
  const caught = await d.play('brainstorm');
  week.shipped = caught.shipped;
  await d.say('nicky', `Got it. This is the one. "${caught.shipped.ships}."`);
  await d.say('des', caught.good > caught.bad ? `You caught ${caught.good} good ideas. You're holding the bad one.` : 'I\'d like it noted that I was in the bathroom for this.');
  await d.say('nicky', 'It tested really well.');
  await d.say('des', 'With who?');
  await d.say('nicky', 'With me.');
  await d.message('The Owner', ['deleted the good ones', 'ship the other one', 'its already live i did it from the car']);
  d.change({ users: -9e6, clout: 9_000 + 900 * caught.bad });
  await d.honk(HONKS.monday);

  await d.message('Dr. Molar', ['Nicholas. It is Dr. Molar.', 'The dentists and I are at your office.', 'It appears to be a folding table.']);
  await d.visit('exit', 'You also have a venture fund. Take the door to the street.');
  await d.go('street', 'hq');
  await d.find('molar', 'Meet your investor at Hindsight Capital.');
  await d.say('molar', 'There are fourteen of us, Nicholas. All dentists. You have forty million dollars of our money.');
  await d.say('nicky', 'And it\'s working really hard. Hindsight Capital only invests once it\'s obvious.');
  await d.say('molar', 'What did you invest in last year?');
  const last = await d.choose(['A pre-product company.', 'Vibes, but at seed.', 'I passed on everything good.']);
  await d.say('molar', ['And what do they make?', 'I pulled a tooth to pay for that.', 'Everything?'][last]);
  await d.say('nicky', ['Pre-product.', 'And I felt that.', 'I have a wall for it.'][last]);
  await d.say('molar', 'We would like a return by Friday. A number bigger than the first number. There are founders lined up behind me. Please choose with your brain.');
  const deals = await d.play('pitches');
  week.deals = deals.funded.length;
  d.change({ fund: -deals.spent, clout: 6_000 });
  await d.news(deals.funded.length ? 'Hindsight Capital Backs Losers' : 'Hindsight Capital Backs Nobody, Still Loses', deals.lines.join('  '));
  await d.say('molar', deals.funded.length ? 'Nicholas. You were wrong about every single one. Statistically I did not think that could be done.' : 'You said no to all of them. They all worked. Every one. Nicholas, how?');
  await d.say('nicky', 'You have to be in the arena, Doctor.');
}

async function tuesday(d, week) {
  await d.card('Tuesday', 'Everything is a launch');
  await d.go('office', 'desk');
  await d.message('The Owner', ['app is down', 'is this the feature', 'love it. people are talking']);
  await d.find('dev', 'Something is beeping. Find Dev.');
  await d.say('dev', `Your thing broke it. ${week.shipped.breaks}`);
  await d.say('nicky', 'So engagement is up.');
  await d.say('dev', 'Engagement is bots. The feature is so annoying that only bots can stand it. They\'re in the server room. Physically. I don\'t know how to explain that part.');
  await d.find('counsel', 'Get Legal to sign off. Talk to Counsel.');
  await d.say('counsel', 'You may ban a bot. You may not ban a person. You cannot tell which is which, and neither can I, and I\'d like us both to have said that out loud.');
  const plea = await d.choose(['What if a bot has feelings?', 'What if a person has none?', 'Can I just use the hammer?']);
  await d.say('counsel', ['Then it can sue. Bring a jacket.', 'Then they\'re a power user.', 'It\'s an actual hammer. It says BAN on it. I advised against it in writing.'][plea]);
  await d.visit('servers', 'Take the ban hammer to the server room.');
  await d.go('servers', 'door');
  await d.say('nicky', 'Black screen, bot. White screen with a little face, paying customer. How hard can it be.');
  const banned = await d.play('banhammer');
  await d.go('office', 'servers');
  await d.say('dev', `${banned.bots} bots gone${banned.people ? `. Also ${banned.people} real ${banned.people === 1 ? 'person' : 'people'}` : ', and no real people'}. ${banned.people > 2 ? 'One of them was our biggest advertiser.' : 'That\'s honestly the best work you\'ve done here.'}`);
  await d.say('nicky', 'So where are we on users?');
  const lost = Math.round(week.users * Math.min(0.93, 0.55 + banned.bots * 0.02));
  d.change({ users: -lost, clout: 15_000 + 1_000 * banned.people });
  await d.say('dev', `We had ${short(week.users + lost)}. Turns out ${short(lost)} were bots.`);
  await d.say('nicky', 'I deleted our users.');
  await d.say('dev', 'You deleted the ones who liked us.');
  await d.message('The Owner', ['WHO REMOVED THE BOTS', 'they were our most engaged community', 'invite them back. offer them a checkmark']);
  await d.honk(HONKS.tuesday);
}

async function wednesday(d, week) {
  await d.card('Wednesday', 'Founder friendly');
  await d.go('street', 'cafe');
  await d.find('barista', 'Coffee first. It\'s a business expense.');
  await d.say('barista', 'Welcome to Burn Rate. Flat white is eleven dollars. Oat is a Series A.');
  await d.say('nicky', 'Put it on the fund.');
  await d.say('barista', 'We don\'t take the fund.');
  await d.say('barista', 'That kid by the hydrant hasn\'t ordered in three hours. Everybody who sits near them starts wiring money.');
  await d.find('founder', 'Meet the kid by the hydrant.');
  await d.say('founder', 'Hey. Toby. I\'m nineteen, I dropped out of high school twice, and I\'m building Nap.');
  await d.say('nicky', 'What does Nap do?');
  await d.say('founder', 'Nothing. You open it and it does nothing. Zero churn. Nobody\'s ever had a reason to leave.');
  await d.say('nicky', 'I have full-body chills.');
  const offer = await d.choose(['I\'ll give you everything.', 'What\'s the business model?', 'I sold an app like this. Twice.']);
  await d.say('founder', ['Chad already said everything, plus a hat.', 'You\'d have to wake the app up to ask it.', 'I know. I was in middle school. It was in our textbook, under "Causes."'][offer]);
  await d.find('rival', null);
  await d.say('rival', 'Porter! Chad Runway, Runway and Runway. Toby\'s signing with me. We\'re very founder friendly. I\'m wearing the founder\'s shoes.');
  await d.say('founder', 'I do my best thinking when I\'m being chased. First term sheet to reach me wins!');
  const chase = await d.play('chase');
  if (chase.won) {
    await d.say('nicky', 'Sign... here. And here. And... I need to lie down.');
    await d.say('founder', `Done! $${short(week.fund - 41_000)}. Oh, we pivoted on the way here. Nap is a restaurant now.`);
    await d.say('nicky', 'A restaurant that does nothing?');
    await d.say('founder', 'No food. Great reviews.');
  } else {
    await d.say('rival', 'Signed! Thirty seconds ago! At a ten million valuation!');
    await d.say('nicky', 'Then I\'ll lead the next round. Right now. At double.');
    await d.say('rival', 'Sold. All of mine. No returns.');
    await d.say('founder', 'Oh, we pivoted on the way here. Nap is a restaurant now. There\'s no food.');
  }
  // (All but a little of what there is.)
  d.change({ fund: -(week.fund - 41_000), clout: 22_000 + (chase.won ? 8_000 : 0) });
  await d.message('Dr. Molar', ['Nicholas. The balance says $41,000.', 'I assume there is a missing part of the number.']);
  await d.honk(HONKS.wednesday);
}

async function thursday(d, week) {
  await d.card('Thursday', 'The smart money');
  await d.go('office', 'desk');
  await d.find('des', 'Something is wrong with the numbers. Ask Des.');
  d.change({ users: 44e6 });
  await d.say('des', 'So, weird thing. Users are up. Forty-four million, overnight.');
  await d.say('nicky', 'They love the feature.');
  await d.say('des', 'They\'re logging on to say how bad it is. The top post on Honk is "Honk is dead." It\'s the most fun anyone\'s had here in years.');
  await d.say('des', 'Also, somebody from across the street keeps sending you fruit baskets. The card says "Never change."');
  await d.visit('exit', 'Find out who is sending the fruit.');
  await d.go('street', 'hq');
  await d.visit('contra', 'Knock on the black door: Contra Capital.');
  await d.go('contra', 'door');
  await d.say('ada', 'Nicky Porter. In person. I have your picture in my wallet.');
  await d.say('nicky', 'You\'re a fan.');
  await d.say('ada', 'I\'m a quant. We built a fund with one rule: find out what you think, and do the opposite. We\'re up four thousand percent.');
  await d.say('nicky', 'That\'s a coincidence.');
  await d.say('ada', 'Is it? Call it in the air.');
  const calls = await d.play('coin');
  await d.say('ada', `${calls.wrong} for ${calls.wrong}. You are the most reliable instrument in finance. Do you know how rare that is? Most people are right by accident.`);
  await d.say('nicky', 'So when I invested in the bread...');
  await d.say('ada', 'We bought a yacht. It\'s called the Conviction.');
  await d.say('ada', 'Your dentists want a return by tomorrow. You have $41,000. So, what will you do with it? Think carefully. We\'ll be doing the other thing.');
  week.choice = ['oracle', 'honest', 'short'][await d.choose(['Sell you my opinions. All of them.', 'Be right. Once. On purpose.', 'Bet everything against myself.'])];
  if (week.choice === 'oracle') {
    await d.say('ada', 'An exclusive feed of your convictions, hourly. Done. We\'ll go public tomorrow. What do you think of the stock?');
    await d.say('nicky', 'It can only go up.');
    await d.say('ada', '...Please don\'t say that again.');
  } else if (week.choice === 'honest') {
    await d.say('ada', 'Right? You? In what?');
    await d.say('nicky', 'Floss. The dentists sell floss. People have teeth. And I\'m going to ship the delete button. The one they asked for.');
    await d.say('ada', 'I\'ve just felt something I don\'t have a model for.');
  } else {
    await d.say('ada', 'If you bet against yourself and win, you were right. So you\'d be wrong. So you\'d lose. So you were right.');
    await d.say('nicky', 'I don\'t see a problem.');
    await d.say('ada', 'Nobody move. Nobody touch a computer.');
  }
  d.change({ clout: 40_000 });
}

/** What became of it all, by what he chose on Thursday. */
export const ENDINGS = Object.freeze({
  oracle: { title: 'The Oracle of Wrong', headline: 'Contra Capital Goes Public, Lasts Nine Minutes', line: 'Fund built on being the opposite of Nicky Porter collapses after Nicky Porter says he believes in it.' },
  honest: { title: 'Right, Once', headline: 'Man Ships Thing People Asked For', line: 'Honk\'s new delete button works perfectly. Everyone has used it. Floss is up.' },
  short: { title: 'The Paradox', headline: 'Markets Closed Until Someone Explains Nicky Porter', line: 'Trader bets against himself, wins, and is therefore wrong. Officials ask public not to think about it.' },
});

async function friday(d, week) {
  await d.card('Friday', 'We\'re sorry you feel that way');
  await d.go('office', 'desk');
  await d.message('The Owner', ['all hands today', 'everyone is mad. the users. the staff. a goose', 'you will apologize', 'make it a song. songs test well']);
  await d.find('counsel', 'Get the apology from Counsel.');
  await d.say('counsel', 'I\'ve reviewed the apology. It no longer contains one. You may perform it.');
  await d.say('nicky', 'What rhymes with "liability"?');
  await d.say('counsel', 'Nothing rhymes with liability. We checked.');
  await d.visit('exit', 'The whole company is waiting. Go on.');
  await d.go('stage', 'wings');
  await d.say('des', 'They\'re all out there. The band quit, so there\'s one of everything. What do you play?');
  week.instrument = ['guitar', 'bass', 'drums', 'mic'][await d.choose(['Guitar', 'Bass', 'Drums', 'I\'ll sing'])];
  await d.say('des', { guitar: 'Since when?', bass: 'Nobody will notice, so, good call.', drums: 'You\'ll be sitting down for an apology. Strong.', mic: 'Oh no.' }[week.instrument]);
  const gig = await d.play('gig', { instrument: week.instrument });
  week.encore = gig.score;
  d.change({ clout: Math.round(60_000 + 260_000 * gig.score) });
  await d.say('dev', gig.score > 0.8 ? 'That was... good? I\'m still furious. But I\'m furious in four-four.' : gig.score > 0.45 ? 'I\'ve heard worse apologies. All from you.' : 'You apologized for the feature with something worse than the feature. That\'s vision.');

  if (week.choice === 'oracle') {
    d.change({ fund: 80e6, clout: 500_000 });
    await d.say('ada', 'We went public at nine. You said you believed in us at nine-oh-eight. We were gone at nine-oh-nine.');
    await d.say('nicky', 'But the check cleared?');
    await d.say('ada', 'The check cleared.');
    await d.say('molar', 'Nicholas. We gave you forty million dollars and you have given us eighty. I would like to run some tests on you.');
  } else if (week.choice === 'honest') {
    d.change({ users: -week.users, fund: 41_000, clout: 700_000 });
    await d.say('dev', 'The delete button is live. It works. It\'s the cleanest thing we\'ve ever built.');
    await d.say('nicky', 'And the users?');
    await d.say('dev', 'They used it.');
    await d.say('molar', 'The floss has doubled. It is eighty-two thousand dollars. Nicholas, it is a number bigger than the previous number. I am going to cry.');
  } else {
    d.change({ clout: 1_200_000 });
    await d.say('ada', 'You won. So you lost. So you won. The exchange turned itself off and asked for a glass of water.');
    await d.say('molar', 'What is the number, Nicholas?');
    await d.say('nicky', 'It\'s both, Doctor. It\'s every number.');
    await d.say('molar', 'I am going back to teeth.');
  }
  const end = ENDINGS[week.choice];
  await d.news(end.headline, end.line);
  await d.message('The Owner', ['great week', 'youre fired', 'also youre promoted. i did both to be safe', 'also honk just bought a company. its called Nod. know it?']);
  await d.say('nicky', 'Nod. The app where you nod at people.');
  await d.say('dev', 'Didn\'t you make Nod? Didn\'t you already sell Nod?');
  await d.say('nicky', 'Twice.');
  await d.say('nicky', 'That\'s three exits.');
  return { ...end, rank: rankOf(week.clout) };
}

export const DAYS = Object.freeze([['Monday', monday], ['Tuesday', tuesday], ['Wednesday', wednesday], ['Thursday', thursday], ['Friday', friday]]);

/** Tells the week from day `week.day` on; `saved(week)` is called as each day begins. Resolves with how it ended. */
export async function tell(d, week, saved = () => {}) {
  let end = null;
  for (let i = week.day; i < DAYS.length; i++) {
    week.day = i;
    saved(week);
    end = await DAYS[i][1](d, week);
  }
  return end;
}
