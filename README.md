# 🎰 The Grand FizzBuzz 🐻
### Casino • Resort • Dancing Bear Revue

> *Ladies and gentlemen, bears and cubs…*

This is FizzBuzz. It is also a slot machine, a live swing band, a fireworks show, a
seven-bear Vegas revue, a casino chip tray, a scrolling stock ticker, an
announcer, and a closing-night curtain call with a bow on top. It prints
`1, 2, Fizz, 4, Buzz…` and you will feel something.

## Running it

No install. No build. No dependencies. Pick a door:

| How | Command |
| --- | --- |
| Double-click | `index.html` (or `start.cmd` on Windows) |
| Via a local server (opens your browser) | `npm start` → http://localhost:7777 |
| In your terminal (lounge edition) | `npm run lounge` or `node cli.js [from] [to] [--high] [--speed 1-5]` |
| Boring mode, for auditors | `node cli.js 100 --plain` |
| The Gaming Commission audit | `npm test` |

Click **PULL TO START THE SHOW**. Browsers only allow sound after you click
something, so the curtain is how we ask. Turn your volume up.

## What you get, in no particular order

- **The FIZZ-O-MATIC 3000**, a slot machine with spinning digit reels, chasing
  lights, a pullable lever and a siren light that goes off on jackpots.
- **The Dancing Bear Revue**: seven hand-built SVG bears, each in costume.
  - *Bearnadette*, headlining showgirl (feather headdress, tutu, fan)
  - *Elvis Bearsley*, the King of Rock 'n' Bear (pompadour, gold shades, jumpsuit, mic)
  - *The Great Ursini*, illusionist (top hat, cape, wand)
  - *Lucky Lou*, polar-bear blackjack dealer (visor, vest, cards)
  - *Bubbles*, a panda champagne chanteuse (tiara, sequined gown, champagne)
  - *Ol' Blue Paws*, lounge crooner (fedora, bow tie, mic)
  - *Jackpot Jr.*, a solid-gold cub with a specular-lighting filter. Do not touch.

  Each limb is animated on its own. Numbers get bounces, sways and shuffles.
  Fizz gets spins and jazz hands, Buzz gets jumps and shakes, and FizzBuzz gets
  a full kick line. Custom words get the moonwalk or the worm. Click a bear and
  it will perform for you.
- **The House Band**: a lounge-swing backing track built live with the Web Audio
  API (walking bass, swung hats, piano comping). It adds drums, then a sax
  section, then horn hits as the show goes on, and its tempo follows the speed
  slider. Nothing is a sample.
- **Sound effects**: champagne-bubble Fizz, bee-swarm Buzz, a drumroll before
  every multiple of 15, then a brass fanfare with cymbal and coin clatter for
  the jackpot.
- **The Announcer** uses your browser's speech synthesizer. It knows that 7 is
  lucky, that 13 makes the bears nervous, and that 21 is both Blackjack *and* Fizz.
- **Pyrotechnics**: a full-screen particle canvas with confetti, spinning gold
  coins, fluttering $15 bills, champagne bubbles for Fizz, a bee swarm for Buzz,
  and rocket fireworks (some heart-shaped) for jackpots.
- **The JACKPOT overlay**: a rotating sunburst, screen shake, and a flashing
  payout.
- **The Big Board**: live neon bar stats, payouts (Fizz pays 3:1, Buzz 5:1,
  FizzBuzz 15:1), a credit meter that counts up, a "streak without a Fizz"
  counter, and a chip tray where every result lands as a casino chip.
- **Marquee sign** with chasing bulbs and flickering neon, a disco ball,
  sweeping searchlights, a starry sky over a Vegas skyline, and a scrolling
  LED ticker.
- **The Gaming Commission fine print** shows the actual modulo proof for every
  number, live.
- **The Grand Finale**: the curtains close, a ribbon bow drops in, credits
  roll, the bears bow, fireworks go off, and there's an **ENCORE** button.

## Controls & secret menu

| Key | Does |
| --- | --- |
| `Space` / `Enter` | Pull the lever (advance one number) |
| `A` | Auto-play on/off |
| `M` | Make it rain 💸 |
| `B` | Bear storm (summons a randomly-costumed cub, up to 40 on stage) |
| `F` | Fireworks |
| `C` | Chaos mode (hue-cycling, triple particles, more bears every jackpot) |
| `P` | Auditor mode: the plain, bear-free output |
| `G` | Skip to the grand finale |
| `R` | **Wild Spin**: the reels land on random numbers from your range instead of counting. Rolling the **To** number (100 by default) ends the show |
| `↑ ↑ ↓ ↓ ← → ← → B A` | The King has entered the building |

Also in the control panel:
- **Range**: count from anything to anything, including backwards and
  through negative numbers.
- **Rules**: *Classic*, *High Roller* (adds 7 → Bazz and 11 → Jazz, for
  multi-word "MEGA COMBO" jackpots), or a **Custom Table** like
  `3:Fizz, 5:Buzz, 7:Bear`.
- **Speed**: 1 (savor every reel) through 10 (a blur of money).
- **Toggles**: Band, SFX, Announcer, Chaos, and **Calm**.

**Calm mode** turns off flashing, shaking and most animation. It's on
automatically if your OS asks for reduced motion, and you can also switch it
on from the curtain screen before the show starts.

URL extras for the curious: `index.html#autostart&speed=8&from=1&to=30&calm` (add `&wild` to start in Wild Spin).

## How it's built

A plain static site. Classic `<script>` tags, so double-clicking `index.html`
works straight from disk.

```
index.html        the venue
css/vegas.css     the neon, the velvet, and all the choreography (CSS keyframes)
js/core.js        the FizzBuzz engine: pure, tested, works in Node and the browser
js/audio.js       the house band and SFX (Web Audio API synthesis)
js/fx.js          the pyrotechnics (canvas particle system)
js/bears.js       the bear costume department (procedural SVG)
js/announcer.js   the emcee (speechSynthesis plus a bag of patter)
js/app.js         the ringmaster that runs the show
cli.js            the terminal lounge edition (ANSI colors, block letters, ASCII bears)
serve.js          a tiny zero-dependency static server
tests/            the Nevada FizzBuzz Gaming Commission's audit (node:test)
```

The only part that's serious is `js/core.js`. It's checked against a reference
FizzBuzz for every number from 1 to 10,000, and also covers zero, negative
numbers, custom rules, payouts, Roman numerals and the announcer's
number-spelling.

*The Nevada FizzBuzz Gaming Commission is not real. The bears are professionals.
No bears were harmed. Several were tipped.*
