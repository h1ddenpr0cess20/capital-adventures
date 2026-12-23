# Capital Adventures

A joke game about Nicky Porter, who is Head of Product at Honk (the app where people honk at each other) and also runs a venture fund. He is not good at either of those things.

You have one week. The Owner wants the number to go up. Fourteen dentists want their money back. You can't lose, because you are already losing: Users and Fund go down, Clout goes up. There are five days, six mini-games and three endings, in about 15 minutes.

Everything is drawn in pen, to go with the ink man from [madness-engine](https://github.com/h1ddenpr0cess20/madness-engine), who plays Nicky and, in various hats, everybody else.

Everyone and everything in it is made up.

## Play

```bash
npm install
npm run dev
```

It needs a browser with WebGPU or WebGL 2. It saves at the start of each day.

| | Keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Walk, steer | arrows or WASD | drag | left stick |
| Talk, look, jump, swing | Space, Enter or F | tap | A / cross |
| Pick an answer | up and down, or 1 to 4 | tap | d-pad |
| The Apology's four lanes | arrows, or D F J K | tap the lanes | d-pad or face buttons |
| Look around | Q and E | two fingers | right stick |
| Mute | M | the button | |

`?day=0` to `?day=4` starts on a given day, and `?renderer=webgl` or `?renderer=webgpu` picks the renderer.

## Change

- `src/story.js`: the week, told as a script of `say`, `choose`, `find` and `play`
- `src/text.js`: the pitches, features, posts, replies, idle chatter and the lyrics
- `src/ink.js`: the pen (boxes, strokes, hatching and lettering); `src/world.js`: the places drawn with it
- `src/cast.js`: the people, and what each wears
- `src/game.js`: walking, the camera and who has the controls; `src/director.js`: what the story asks for, done in the world
- `src/games/`: the mini-games; `src/ui.js`, `src/sound.js`: the page and the noise

```bash
npm test
npm run build
```

The lettering is [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) (SIL Open Font License).
