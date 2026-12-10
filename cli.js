#!/usr/bin/env node
/*
 * THE GRAND FIZZBUZZ: LOUNGE EDITION (terminal)
 * For when you need dancing bears but only have a shell.
 *
 *   node cli.js                 1..100, classic rules
 *   node cli.js 30              1..30
 *   node cli.js 1 50 --high     High Roller rules (adds 7 Bazz, 11 Jazz)
 *   node cli.js --speed 3       1 (slow, dramatic) .. 5 (frantic)
 *   node cli.js --plain         just the facts, ma'am
 */
'use strict';
const Core = require('./js/core.js');

// ------------------------------------------------------------------ args
const argv = process.argv.slice(2);
const nums = argv.filter(a => /^-?\d+$/.test(a)).map(Number);
const flag = f => argv.includes(f);
const opt = (f, d) => { const i = argv.indexOf(f); return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : d; };
let from = 1, to = 100;
if (nums.length === 1) to = nums[0];
if (nums.length >= 2) [from, to] = nums;
const rules = flag('--high') ? Core.HIGH_ROLLER_RULES : Core.CLASSIC_RULES;
const speed = Math.max(1, Math.min(5, opt('--speed', 3)));

if (flag('--plain') || (!process.stdout.isTTY && !process.env.FIZZ_FORCE_TTY)) {
  for (const r of Core.sequence(from, to, rules)) console.log(r.text);
  process.exit(0);
}

// ------------------------------------------------------------------ ansi
const E = '\x1b[';
const rgb = (r, g, b) => `${E}38;2;${r};${g};${b}m`;
const RESET = `${E}0m`, BOLD = `${E}1m`, DIM = `${E}2m`;
const C = {
  pink: rgb(255, 43, 214), cyan: rgb(0, 240, 255), yellow: rgb(255, 230, 0), green: rgb(57, 255, 20),
  orange: rgb(255, 106, 0), gold: rgb(255, 215, 0), white: rgb(255, 255, 255), grey: rgb(110, 110, 130), red: rgb(255, 40, 60), brown: rgb(196, 134, 70)
};
const KIND = { number: C.white, fizz: C.cyan, buzz: C.yellow, fizzbuzz: C.pink, custom: C.green, combo: C.orange };
const hsl = (h) => { // rainbow helper
  const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return rgb(f(0), f(8), f(4));
};
const rainbow = (s, t) => [...s].map((ch, i) => hsl((i * 18 + t * 25) % 360) + ch).join('') + RESET;
const strip = s => s.replace(/\x1b\[[0-9;]*m/g, '');
const W = 76;
const center = s => { const pad = Math.max(0, Math.floor((W - [...strip(s)].length) / 2)); return ' '.repeat(pad) + s; };

// ------------------------------------------------------------------ big letters
const FONT = {
  '0': ['███', '█ █', '█ █', '█ █', '███'], '1': [' █ ', '██ ', ' █ ', ' █ ', '███'], '2': ['███', '  █', '███', '█  ', '███'],
  '3': ['███', '  █', '███', '  █', '███'], '4': ['█ █', '█ █', '███', '  █', '  █'], '5': ['███', '█  ', '███', '  █', '███'],
  '6': ['███', '█  ', '███', '█ █', '███'], '7': ['███', '  █', ' █ ', ' █ ', ' █ '], '8': ['███', '█ █', '███', '█ █', '███'],
  '9': ['███', '█ █', '███', '  █', '███'], '-': ['   ', '   ', '███', '   ', '   '],
  F: ['████', '█   ', '███ ', '█   ', '█   '], I: ['███', ' █ ', ' █ ', ' █ ', '███'], Z: ['████', '  █ ', ' █  ', '█   ', '████'],
  B: ['███ ', '█  █', '███ ', '█  █', '███ '], U: ['█  █', '█  █', '█  █', '█  █', '████'], A: [' ██ ', '█  █', '████', '█  █', '█  █'],
  J: ['  ██', '   █', '   █', '█  █', ' ██ '], ' ': ['  ', '  ', '  ', '  ', '  ']
};
function big(text) {
  const chars = [...text.toUpperCase()];
  if (!chars.every(c => FONT[c])) return null;
  const rows = ['', '', '', '', ''];
  chars.forEach(c => FONT[c].forEach((r, i) => { rows[i] += r + ' '; }));
  return rows;
}

// ------------------------------------------------------------------ bears
const BEARS = {
  idle: [['  ʕ•ᴥ•ʔ  ', '  /|_|\\  ', '   / \\   '], ['  ʕ•ᴥ•ʔ  ', '  \\|_|/  ', '   / \\   ']],
  number: [[' ʕ•ᴥ•ʔ   ', ' /|_|\\   ', '  / \\    '], ['   ʕ•ᴥ•ʔ ', '   /|_|\\ ', '    / \\  ']],
  fizz: [['\\ʕ•ᴥ•ʔ/  ', '  |_|    ', '  / \\    '], ['  ʕ•ᴥ•ʔ  ', '  <|_|>  ', '   / \\   '], ['  \\ʕ•ᴥ•ʔ/', '    |_|  ', '    / \\  ']],
  buzz: [['\\ʕ°ᴥ°ʔ/  ', '  |_|    ', ' /   \\   '], ['         ', '\\ʕ°ᴥ°ʔ/  ', ' / | \\   '], ['\\ʕ°ᴥ°ʔ/  ', '  |_|    ', ' /   \\   ']],
  fizzbuzz: [['  ʕ★ᴥ★ʔ  ', ' --|_|-- ', '   |  \\_ '], ['  ʕ★ᴥ★ʔ  ', ' --|_|-- ', ' _/  |   ']],
  custom: [['  ʕ•ᴥ•ʔ  ', '  /|_|\\  ', '  _/ \\   '], [' ʕ•ᴥ•ʔ   ', ' /|_|\\   ', ' _/ \\    ']],
  bow: [['         ', '  ʕ-ᴥ-ʔ_ ', '   / \\   ']]
};
const HATS = [C.gold + '  _▄▄▄_  ', C.pink + '  \\\\|//  ', C.cyan + '   ▄█▄   ', C.green + '  ▄███▄  ', C.yellow + '   ╦╦╦   ', C.white + '  ╱‾‾╲   ', C.orange + '  ~~~~   '];
const BEAR_COLORS = [C.pink, C.brown, rgb(150, 100, 60), C.white, rgb(230, 230, 230), rgb(220, 160, 60), C.gold];
const NAMES = ['Bearnadette', 'Elvis B.', 'Gr. Ursini', 'Lucky Lou', 'Bubbles', "Blue Paws", 'Jackpot Jr'];

// ------------------------------------------------------------------ state
let t = 0, credits = 0, last = null, history = [], phase = 'spin', phaseT = 0, n = from;
const dir = to >= from ? 1 : -1;
const width = Math.max(3, String(Math.abs(from)).length, String(Math.abs(to)).length);
const tally = { number: 0, fizz: 0, buzz: 0, fizzbuzz: 0, custom: 0, combo: 0 };
const SPIN = [0, 14, 10, 7, 4, 2][speed], HOLD = [0, 18, 12, 8, 4, 2][speed], FRAME_MS = 60;
const QUIPS = { fizz: ['Pop the champagne!', 'Fizzy business!', 'Bubbly!'], buzz: ['Bzzzz!', 'Un-bee-lievable!', 'The bees are loose!'],
  fizzbuzz: ['STOP THE PRESSES!', 'SOMEBODY CALL THE PIT BOSS!', 'JACKPOT, BABY!'], custom: ['House special!'], combo: ['MEGA COMBO!'] };
let quip = '';
let sparkles = [];

function reels(spinning) {
  const s = String(Math.abs(n)).padStart(width, '0');
  const cells = [...s].map((d, i) => {
    const stopped = !spinning || phaseT > (i + 1) * SPIN / (width + 1);
    const ch = stopped ? d : String((Math.random() * 10) | 0);
    return (stopped ? BOLD + C.white : DIM + C.grey) + ' ' + ch + ' ' + RESET;
  });
  return C.red + '▐' + RESET + cells.join(C.red + '│' + RESET) + C.red + '▌' + RESET;
}

function bulbs(row) {
  let s = '';
  for (let i = 0; i < W; i++) s += ((i + t + row) % 4 < 2) ? C.gold + '●' : DIM + C.orange + '·' + RESET;
  return s + RESET;
}

function render() {
  const out = [];
  out.push(bulbs(0));
  out.push(center(C.cyan + '★ ★ ★  LIVE! TONIGHT! IN YOUR TERMINAL!  ★ ★ ★' + RESET));
  out.push(center(BOLD + rainbow('T H E   G R A N D   F I Z Z B U Z Z', t) + RESET));
  out.push(center(C.gold + 'CASINO • RESORT • ' + C.pink + 'DANCING BEAR REVUE' + RESET));
  out.push(bulbs(2));
  out.push('');
  out.push(center(C.gold + 'FIZZ-O-MATIC 3000   ' + RESET + reels(phase === 'spin') + C.gold + '   CREDITS ' + C.red + BOLD + String(credits).padStart(6) + RESET));
  out.push('');

  // the big readout
  let bigRows = ['', '', '', '', ''];
  if (phase === 'show' && last) {
    const word = last.kind === 'number' ? String(last.n) : last.text;
    const flashing = (last.kind === 'fizzbuzz' || last.kind === 'combo') && t % 4 < 2;
    const color = flashing ? C.yellow : KIND[last.kind];
    const b = big(word);
    if (b && [...strip(b[0])].length < W) bigRows = b.map(r => center(BOLD + color + r + RESET));
    else bigRows = ['', '', center(BOLD + color + word.toUpperCase() + RESET), '', ''];
  } else {
    bigRows[2] = center(DIM + C.grey + '. . . spinning . . .' + RESET);
  }
  // coins and confetti rain over jackpots
  const rain = [0, 1].map(y => {
    const line = new Array(W).fill(' ');
    sparkles.filter(s => s.y === y).forEach(s => { if (s.x >= 0 && s.x < W) line[s.x] = s.c + RESET; });
    return line.join('');
  });
  out.push(rain[0]);
  out.push(...bigRows);
  out.push(rain[1]);
  out.push(center(phase === 'show' && last ? C.grey + (last.kind === 'number' ? `Roman: ${Core.toRoman(Math.abs(last.n))}  •  "${Core.spell(last.n)}"` : last.words.join(' + ') + `  •  pays ${last.payout}:1`) + RESET : ''));
  out.push(center(quip ? BOLD + C.white + '🎤 ' + quip + RESET : ''));
  out.push('');

  // the bears
  const kind = phase === 'show' && last ? (done ? 'bow' : last.kind) : 'idle';
  const frames = BEARS[kind] || BEARS.number;
  const rows = ['', '', '', ''];
  for (let b = 0; b < 7; b++) {
    const f = frames[(Math.floor(t / 3) + b) % frames.length];
    rows[0] += HATS[b] + RESET;
    for (let r = 0; r < 3; r++) rows[r + 1] += BEAR_COLORS[b] + f[r] + RESET;
  }
  rows.forEach(r => out.push('  ' + r));
  out.push('  ' + NAMES.map(nm => C.gold + DIM + nm.slice(0, 8).padEnd(9) + RESET).join(''));
  out.push(C.brown + '▀'.repeat(W) + RESET);

  // the board
  const total = Math.max(1, history.length);
  const bar = (k, label) => {
    const v = tally[k], w = Math.round(20 * v / total);
    return KIND[k] + label.padEnd(9) + '█'.repeat(w) + DIM + '░'.repeat(20 - w) + RESET + ' ' + String(v).padStart(4);
  };
  out.push('');
  out.push('  ' + bar('number', 'Numbers') + '    ' + bar('fizz', 'Fizz'));
  out.push('  ' + bar('buzz', 'Buzz') + '    ' + bar('fizzbuzz', 'FizzBuzz'));
  out.push('');
  const tick = history.slice(-14).map(r => KIND[r.kind] + (r.kind === 'number' ? r.n : r.text) + RESET).join(C.grey + ' • ' + RESET);
  out.push('  ' + C.gold + 'TICKER ▸ ' + RESET + tick);
  out.push('');
  out.push(DIM + C.grey + '  Ctrl+C to leave the casino • the Nevada FizzBuzz Gaming Commission is watching' + RESET);

  process.stdout.write(E + 'H' + out.map(l => l + E + 'K').join('\n') + E + 'J');
}

function tickSparkles() {
  sparkles.forEach(s => { s.y += 1; });
  sparkles = sparkles.filter(s => s.y < 2);
}

function reveal() {
  last = Core.evaluate(n, rules);
  history.push(last);
  tally[last.kind]++;
  credits += last.payout;
  quip = last.kind === 'number' ? '' : QUIPS[last.kind][(Math.random() * QUIPS[last.kind].length) | 0];
  if (last.kind === 'fizzbuzz' || last.kind === 'combo') {
    process.stdout.write('\x07'); // DING DING DING
    for (let i = 0; i < 40; i++) sparkles.push({ x: (Math.random() * W) | 0, y: -((Math.random() * 10) | 0), c: (Math.random() < 0.5 ? C.gold + '$' : [C.pink, C.cyan, C.yellow][i % 3] + '*') });
  }
}

let done = false;
function frame() {
  t++; phaseT++;
  tickSparkles();
  if (phase === 'spin' && phaseT >= SPIN) { reveal(); phase = 'show'; phaseT = 0; }
  else if (phase === 'show') {
    const hold = last && (last.kind === 'fizzbuzz' || last.kind === 'combo') ? HOLD * 2 : HOLD;
    if (phaseT >= hold) {
      if (n === to) {
        if (!done) { done = true; setTimeout(finish, 2500); }
      } else { n += dir; phase = 'spin'; phaseT = 0; }
    }
  }
  render();
}

function cleanup() { process.stdout.write(RESET + E + '?25h' + E + '?1049l'); }
function finish() {
  clearInterval(loop);
  cleanup();
  const T = Core.tally(history);
  console.log('');
  console.log(center(BOLD + rainbow('🎀  THANK YOU, LAS VEGAS!  🎀', 3)));
  console.log('');
  console.log(center(`${C.white}The bears counted ${C.gold}${T.total}${C.white} numbers: ${C.cyan}${T.fizz} Fizz${C.white}, ${C.yellow}${T.buzz} Buzz${C.white}, ${C.pink}${T.fizzbuzz} FizzBuzz${RESET}`));
  console.log(center(`${C.white}Credits won: ${C.red}${BOLD}${T.credits}${RESET}${C.grey} (redeemable for nothing)${RESET}`));
  console.log('');
  console.log(center(C.brown + 'ʕ-ᴥ-ʔ_  ʕ-ᴥ-ʔ_  ʕ-ᴥ-ʔ_  ʕ-ᴥ-ʔ_  ʕ-ᴥ-ʔ_' + RESET + C.grey + '  (bowing)' + RESET));
  console.log('');
  process.exit(0);
}
process.on('SIGINT', () => { cleanup(); console.log(C.gold + '\n  The bears wave goodbye. ʕ•ᴥ•ʔノ' + RESET); process.exit(0); });

process.stdout.write(E + '?1049h' + E + '?25l' + E + '2J');
const loop = setInterval(frame, FRAME_MS);
