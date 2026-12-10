/*
 * THE RINGMASTER
 * Orchestrates the engine, the band, the pyrotechnics, the bears and the emcee.
 */
(function () {
  'use strict';

  var Core = window.FizzBuzzCore, Audio = window.VegasAudio, FX = window.VegasFX,
      Bears = window.VegasBears, MC = window.VegasAnnouncer;

  function $(id) { return document.getElementById(id); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // ------------------------------------------------------------------ state
  var SPEEDS = [3400, 2500, 1900, 1400, 1000, 720, 500, 330, 200, 110];
  var KIND_COLORS = { number: '#ffffff', fizz: '#00f0ff', buzz: '#ffe600', fizzbuzz: '#ff2bd6', custom: '#39ff14', combo: '#ff6a00' };

  var S = {
    rules: Core.CLASSIC_RULES, from: 1, to: 100, n: 1, dir: 1,
    results: [], credits: 0, shownCredits: 0, biggest: 0, drought: 0,
    auto: false, busy: false, speed: 4, timer: null, started: false, finished: false,
    elvis: false, chaos: false, calm: false, wild: false
  };

  var el = {
    reels: $('reels'), result: $('result'), resultSub: $('resultSub'), credits: $('credits'), nowN: $('nowN'), lastWin: $('lastWin'),
    lever: $('lever'), jackpotLight: $('jackpotLight'), chips: $('chips'), stats: $('stats'), drought: $('drought'), biggest: $('biggest'),
    bears: $('bears'), ticker: $('ticker'), proof: $('proof'), jackpot: $('jackpot'), jpSub: $('jpSub'), announce: $('announce'),
    autoBtn: $('autoBtn'), speed: $('speed'), speedOut: $('speedOut'), slotLights: document.querySelectorAll('.slot-lights i'),
    stageLights: document.querySelectorAll('.stage-lights i')
  };

  function interval() { return SPEEDS[S.speed - 1]; }
  function fast() { return S.speed >= 8; }

  // ------------------------------------------------------------------ reels
  var reelEls = [];
  function digitsFor(n) {
    var width = Math.max(3, String(Math.abs(S.from)).length, String(Math.abs(S.to)).length);
    var s = String(Math.abs(n)); while (s.length < width) s = '0' + s;
    var neg = S.from < 0 || S.to < 0;
    return (neg ? (n < 0 ? '−' : '+') : '') + s;
  }
  function buildReels() {
    var count = digitsFor(S.from).length;
    el.reels.innerHTML = '';
    reelEls = [];
    for (var i = 0; i < count; i++) {
      var r = document.createElement('div'); r.className = 'reel'; r.textContent = i === count - 1 ? '7' : '0';
      el.reels.appendChild(r); reelEls.push(r);
    }
  }
  function spinReels(n, totalMs) {
    var target = digitsFor(n);
    if (target.length !== reelEls.length) buildReels();
    if (totalMs < 120) {
      reelEls.forEach(function (r, i) { r.textContent = target[i]; });
      return Promise.resolve();
    }
    var per = totalMs / (reelEls.length + 1);
    return Promise.all(reelEls.map(function (r, i) {
      return new Promise(function (resolve) {
        r.classList.add('spinning'); r.classList.remove('landed');
        var t = setInterval(function () { r.textContent = (Math.random() * 10) | 0; Audio.sfx.tick(); }, 60);
        setTimeout(function () {
          clearInterval(t);
          r.classList.remove('spinning'); r.textContent = target[i];
          void r.offsetWidth; r.classList.add('landed');
          Audio.sfx.reelStop(i);
          resolve();
        }, per * (i + 2));
      });
    }));
  }
  var lightTimer = null;
  function chaseSlotLights(on) {
    clearInterval(lightTimer);
    var k = 0;
    if (!on) { el.slotLights.forEach(function (l) { l.classList.remove('on'); }); return; }
    lightTimer = setInterval(function () {
      el.slotLights.forEach(function (l, i) { l.classList.toggle('on', (i + k) % 3 === 0); }); k++;
    }, 90);
  }

  // ------------------------------------------------------------------ bears
  var castEls = [];
  function buildCast(elvisify) {
    el.bears.innerHTML = '';
    castEls = Bears.CAST.map(function (spec, i) {
      var s = Object.assign({}, spec);
      if (elvisify) { s.hat = 'pompadour'; s.glasses = true; s.outfit = 'jumpsuit'; s.prop = 'mic'; s.title = 'Elvis Impersonator #' + (i + 1); }
      var b = Bears.makeBear(s, i);
      b.addEventListener('click', onBearClick);
      el.bears.appendChild(b);
      return b;
    });
  }
  function bearEntrance() {
    castEls.forEach(function (b, i) {
      b.style.visibility = 'hidden';
      setTimeout(function () {
        b.style.visibility = ''; b.classList.add('entering');
        Audio.sfx.coin();
        setTimeout(function () { b.classList.remove('entering'); }, 900);
      }, 300 + i * 260);
    });
  }
  function allBears() { return Array.prototype.slice.call(el.bears.querySelectorAll('.bear')); }
  function danceAll(kind, forced) {
    var beatMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--beat')) * 1000 || 470;
    allBears().forEach(function (b) {
      var cls = Bears.dance(b, kind, forced || (S.elvis && kind !== 'fizzbuzz' ? 'dance-elvis' : null));
      clearTimeout(b._dt);
      if (cls !== 'dance-bow') b._dt = setTimeout(function () { b.classList.remove(cls); }, beatMs * 4 + 800);
    });
  }
  function onBearClick(e) {
    var b = e.currentTarget, kinds = ['fizz', 'buzz', 'fizzbuzz', 'custom', 'number'];
    var k = pick(kinds);
    Bears.dance(b, k);
    Bears.say(b, pick(['Hey there!', 'Tip your bear!', 'Wanna see a trick?', 'Grrr-eat show!', 'Honey, I’m home!', 'One more spin!', 'Paws off the merch!']));
    var rect = b.getBoundingClientRect();
    FX.sparkle(rect.left + rect.width / 2, rect.top + 30, 18);
    Audio.sfx.coin();
  }
  function bearStorm(n) {
    n = n || 1;
    for (var i = 0; i < n; i++) {
      if (allBears().length >= 40) { var old = el.bears.querySelector('.bear.cub'); if (old) old.remove(); }
      var spec = Bears.randomBear();
      var b = Bears.makeBear(spec, allBears().length);
      b.classList.add('cub', 'entering');
      b.addEventListener('click', onBearClick);
      el.bears.appendChild(b);
      (function (b) { setTimeout(function () { b.classList.remove('entering'); Bears.dance(b, 'fizz'); }, 850); })(b);
    }
    Audio.sfx.custom();
    var r = el.bears.getBoundingClientRect();
    FX.confetti(40, r.left + r.width / 2, r.top + 40);
  }

  // ------------------------------------------------------------------ the board
  var statEls = {};
  ['number', 'fizz', 'buzz', 'fizzbuzz', 'custom'].forEach(function (k) {
    var s = el.stats.querySelector('.stat.' + k);
    statEls[k] = { root: s, bar: s.querySelector('.bar i'), val: s.querySelector('b') };
  });
  function updateBoard(r) {
    var t = Core.tally(S.results);
    var custom = t.custom + t.combo;
    var vals = { number: t.number, fizz: t.fizz, buzz: t.buzz, fizzbuzz: t.fizzbuzz, custom: custom };
    var max = Math.max(1, t.total);
    Object.keys(vals).forEach(function (k) {
      statEls[k].val.textContent = vals[k];
      statEls[k].bar.style.width = (100 * vals[k] / max) + '%';
    });
    if (r) {
      var key = r.kind === 'combo' ? 'custom' : r.kind, s = statEls[key].root;
      s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump');
      // chip
      var chip = document.createElement('div');
      chip.className = 'chip k-' + r.kind; chip.title = r.n + ' → ' + r.text;
      chip.innerHTML = '<span>' + (r.kind === 'number' ? r.n : abbreviate(r)) + '</span>';
      el.chips.appendChild(chip);
      while (el.chips.children.length > 150) el.chips.removeChild(el.chips.firstChild);
      el.chips.scrollTop = el.chips.scrollHeight;
    }
    el.drought.textContent = S.drought;
    el.biggest.textContent = S.biggest;
  }
  function abbreviate(r) {
    if (r.kind === 'fizzbuzz') return 'FIZZ<br>BUZZ';
    return r.words.map(function (w) { return w.length > 5 ? w.slice(0, 4) : w; }).join('<br>').toUpperCase();
  }
  function animateCredits() {
    if (S.shownCredits === S.credits) return;
    var diff = S.credits - S.shownCredits;
    S.shownCredits += Math.sign(diff) * Math.max(1, Math.ceil(Math.abs(diff) / 12));
    el.credits.textContent = S.shownCredits.toLocaleString();
    requestAnimationFrame(animateCredits);
  }
  var tickerItems = [];
  function updateTicker(r) {
    tickerItems.push(r.kind === 'number' ? String(r.n) : '★ ' + r.text.toUpperCase() + ' ★');
    if (tickerItems.length > 30) tickerItems.shift();
    el.ticker.textContent = 'NOW SHOWING: ' + tickerItems.join(' • ') + ' • PLEASE GAMBLE RESPONSIBLY (IT’S FIZZBUZZ, THERE’S NO MONEY) •';
  }

  // ------------------------------------------------------------------ captions & lights
  var annTimer = null;
  function caption(text, ms) {
    el.announce.textContent = text;
    el.announce.classList.add('show');
    clearTimeout(annTimer);
    annTimer = setTimeout(function () { el.announce.classList.remove('show'); }, ms || 1800);
  }
  function stageLights(kind) {
    var c = KIND_COLORS[kind] || '#fff';
    var count = { number: 2, fizz: 5, buzz: 5, fizzbuzz: 12, custom: 6, combo: 12 }[kind] || 2;
    el.stageLights.forEach(function (l) { l.classList.remove('on'); });
    var order = Array.prototype.slice.call(el.stageLights).sort(function () { return Math.random() - 0.5; });
    order.slice(0, count).forEach(function (l) {
      l.style.setProperty('--lc', hexA(c, 0.28)); l.style.setProperty('--lc2', c); l.classList.add('on');
    });
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  var jpTimer = null;
  function jackpot(r) {
    el.jpSub.textContent = r.text.toUpperCase();
    el.jackpot.classList.remove('show'); void el.jackpot.offsetWidth; el.jackpot.classList.add('show');
    el.jackpotLight.classList.add('on');
    clearTimeout(jpTimer);
    jpTimer = setTimeout(function () { el.jackpot.classList.remove('show'); el.jackpotLight.classList.remove('on'); }, fast() ? 600 : 2200);
    if (!S.calm) { document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); }
  }

  // ------------------------------------------------------------------ the main event
  function inRange(n) { return S.dir > 0 ? n <= S.to : n >= S.to; }

  // ------------------------------------------------------------------ secret: WILD SPIN
  // The reels stop counting and land anywhere in the range. Rolling the "To" number ends the show.
  function wildNumber() {
    var lo = Math.min(S.from, S.to), hi = Math.max(S.from, S.to);
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }
  function toggleWild() {
    S.wild = !S.wild;
    if (S.finished && S.wild) reset();
    $('slot').classList.toggle('wild', S.wild);
    document.querySelector('.slot-label').textContent = S.wild ? '✨ WILD SPIN ✨' : 'FIZZ-O-MATIC 3000';
    if (S.wild) {
      caption('🎲 WILD SPIN MODE 🎲  Any number, any time!', 2400);
      MC.speak('Wild spin mode! The reels are off the leash! Any number can hit!', { pitch: 1, rate: 1.1 });
      Audio.sfx.jackpot();
      FX.fireworks(S.calm ? 1 : 4);
      allBears().forEach(function (b) { Bears.say(b, pick(['Wild!', 'Anything goes!', 'Feeling lucky?', 'Ooh, random!']), 1500); });
    } else {
      caption('Back to counting, nice and orderly. Next up: ' + S.n, 2000);
      MC.speak('Back to the classic table.');
      Audio.sfx.custom();
    }
    if (!S.wild && !inRange(S.n)) { S.auto = false; syncAuto(); finale(); }
  }

  async function step() {
    if (S.busy || S.finished || S.ending) return;
    if (!S.wild && !inRange(S.n)) { finale(); return; }
    S.busy = true;
    var r = Core.evaluate(S.wild ? wildNumber() : S.n, S.rules);
    var ms = interval();

    // pull the lever
    el.lever.classList.add('pulled');
    if (!fast()) Audio.sfx.lever();
    setTimeout(function () { el.lever.classList.remove('pulled'); }, 260);
    el.nowN.textContent = S.wild ? '?' : r.n;

    if (!fast()) {
      chaseSlotLights(true);
      el.result.className = 'result'; el.result.textContent = '…';
      // a drumroll before every multiple of 15, because suspense
      if (r.kind === 'fizzbuzz' || r.kind === 'combo') {
        el.resultSub.textContent = 'the bears are holding their breath…';
        if (S.speed <= 6) Audio.sfx.drumroll(Math.min(1.2, ms / 1000 * 0.6));
      }
      await spinReels(r.n, Math.min(ms * 0.55, 1300));
      chaseSlotLights(false);
    } else {
      await spinReels(r.n, 0);
    }
    reveal(r);
    el.nowN.textContent = r.n;
    S.busy = false;
    if (S.wild) {
      // the wild table closes only when the reels land on the last number of the range (100 by default)
      if (r.n === S.to) {
        S.auto = false; S.ending = true; syncAuto();
        caption('🎯 THE HOUSE NUMBER! ' + r.n + ' ends the wild ride!', 2200);
        clearTimeout(S.finaleTimer);
        S.finaleTimer = setTimeout(finale, fast() ? 1200 : 2600);
      }
      return;
    }

    S.n += S.dir;
    if (!inRange(S.n)) {
      S.auto = false; syncAuto();
      clearTimeout(S.finaleTimer);
      S.finaleTimer = setTimeout(finale, fast() ? 800 : 2200);
    }
  }

  function reveal(r) {
    S.results.push(r);
    var win = r.payout;
    S.credits += win;
    S.biggest = Math.max(S.biggest, win);
    S.drought = r.words.indexOf('Fizz') !== -1 ? 0 : S.drought + 1;
    el.lastWin.textContent = win;
    animateCredits();

    // the big neon readout
    el.result.className = 'result k-' + r.kind;
    el.result.textContent = r.kind === 'number' ? r.n : r.text.toUpperCase();
    void el.result.offsetWidth; el.result.classList.add('pop');
    el.resultSub.textContent = r.kind === 'number'
      ? 'Roman: ' + Core.toRoman(Math.abs(r.n)) + '  •  "' + Core.spell(r.n) + '"'
      : r.words.join(' + ') + '  •  pays ' + win + ':1';
    el.proof.textContent = 'Gaming Commission audit for ' + r.n + ':  ' + r.proof.join('   |   ');
    document.title = (r.kind === 'number' ? r.n : '🎰 ' + r.text + '!') + ' — The Grand FizzBuzz';

    updateBoard(r);
    updateTicker(r);
    stageLights(r.kind);
    danceAll(r.kind);

    // band intensity rises as the show goes on
    var progress = S.results.length / (Math.abs(S.to - S.from) + 1);
    Audio.setIntensity(progress > 0.75 ? 3 : progress > 0.45 ? 2 : progress > 0.15 ? 1 : 0);

    // a random bear says something
    var bears = allBears();
    if (bears.length && (r.kind !== 'number' || Math.random() < 0.3) && S.speed <= 7) Bears.say(pick(bears), MC.quip(r), Math.min(1800, interval()));

    var slotRect = el.result.getBoundingClientRect();
    var cx = slotRect.left + slotRect.width / 2, cy = slotRect.top + slotRect.height / 2;
    var mult = S.chaos ? 3 : 1;
    var ms = interval();

    switch (r.kind) {
      case 'number':
        Audio.sfx.number(r.n);
        if (!fast()) FX.sparkle(cx, cy, 6 * mult);
        if (ms >= 1000) MC.speak(MC.lineFor(r), { rate: 1.15 });
        if (MC.special(r.n) && ms >= 700) caption(MC.special(r.n), 2000);
        break;
      case 'fizz':
        Audio.sfx.fizz();
        FX.bubbles(fast() ? 15 : 50 * mult, cx, cy);
        if (!fast()) FX.confetti(30 * mult, cx, cy);
        if (ms >= 500) MC.speak(MC.lineFor(r), { rate: 1.2, pitch: 1.1 });
        break;
      case 'buzz':
        Audio.sfx.buzz();
        FX.bees(fast() ? 5 : 14 * mult, cx, cy);
        if (ms >= 500) MC.speak(MC.lineFor(r), { rate: 1.1, pitch: 0.7 });
        break;
      case 'fizzbuzz':
      case 'combo':
        Audio.sfx.jackpot();
        jackpot(r);
        FX.coins(fast() ? 30 : 90 * mult, cx, cy);
        FX.confetti(fast() ? 60 : 200 * mult);
        FX.fireworks(fast() ? 2 : 6 * mult);
        if (r.kind === 'combo') { FX.bees(20, cx, cy); FX.bubbles(40, cx, cy); }
        MC.speak(MC.lineFor(r), { rate: 1, pitch: 0.85 });
        if (!fast()) caption(MC.lineFor(r), 2000);
        if (S.chaos) bearStorm(2);
        break;
      default:
        Audio.sfx.custom();
        FX.confetti(fast() ? 20 : 60 * mult, cx, cy);
        FX.sparkle(cx, cy, 20);
        if (ms >= 500) MC.speak(MC.lineFor(r));
    }
    if (S.chaos && Math.random() < 0.15) FX.bills(15);
  }

  function schedule() {
    clearTimeout(S.timer);
    if (!S.auto) return;
    var last = S.results[S.results.length - 1];
    var extra = last && (last.kind === 'fizzbuzz' || last.kind === 'combo') && !fast() ? 1400 : 0;
    S.timer = setTimeout(async function () {
      if (!S.auto) return;
      await step();
      schedule();
    }, S.busy ? 50 : Math.max(60, interval() * 0.45 + extra));
  }
  function syncAuto() {
    el.autoBtn.classList.toggle('on', S.auto);
    el.autoBtn.textContent = S.auto ? '⏸ Pause the Show' : '▶ Auto-Play';
  }
  function toggleAuto(force) {
    S.auto = typeof force === 'boolean' ? force : !S.auto;
    if (S.finished && S.auto) reset();
    syncAuto();
    if (S.auto) schedule(); else clearTimeout(S.timer);
  }

  // ------------------------------------------------------------------ reset & config
  function readRange() {
    var f = parseInt($('from').value, 10), t = parseInt($('to').value, 10);
    if (!Number.isFinite(f)) f = 1;
    if (!Number.isFinite(t)) t = 100;
    if (Math.abs(t - f) > 100000) t = f + 100000 * Math.sign(t - f);
    S.from = f; S.to = t; S.dir = t >= f ? 1 : -1;
  }
  function reset() {
    clearTimeout(S.timer); clearTimeout(S.finaleTimer); S.ending = false;
    readRange();
    S.n = S.from; S.results = []; S.credits = 0; S.shownCredits = 0; S.biggest = 0; S.drought = 0; S.finished = false; S.busy = false;
    el.credits.textContent = '0'; el.lastWin.textContent = '0'; el.nowN.textContent = '—';
    el.chips.innerHTML = ''; tickerItems = [];
    el.result.className = 'result'; el.result.textContent = 'READY';
    el.resultSub.textContent = 'counting ' + S.from + ' → ' + S.to + ' • ' + S.rules.map(function (r) { return r.divisor + '=' + r.word; }).join(', ');
    $('finale').hidden = true;
    allBears().forEach(function (b) { b.classList.remove('dance-bow'); });
    Audio.setIntensity(0);
    buildReels();
    updateBoard();
  }
  function setRulesFromMode() {
    var mode = $('mode').value;
    $('customRules').hidden = mode !== 'custom';
    if (mode === 'classic') S.rules = Core.CLASSIC_RULES;
    else if (mode === 'high') S.rules = Core.HIGH_ROLLER_RULES;
    else return applyCustomRules();
    reset();
  }
  function applyCustomRules() {
    try {
      var rules = $('rulesText').value.split(',').map(function (p) {
        var bits = p.split(':');
        return { divisor: parseInt(bits[0], 10), word: (bits[1] || '').trim() };
      });
      S.rules = Core.validateRules(rules);
      reset();
      caption('New house rules: ' + rules.map(function (r) { return r.divisor + ' → ' + r.word; }).join(', '), 2500);
    } catch (err) {
      el.resultSub.textContent = '⚠ ' + err.message;
    }
  }
  function setSpeed(v) {
    S.speed = v; el.speedOut.textContent = v;
    var bpm = 104 + v * 8;
    Audio.setTempo(bpm);
    document.documentElement.style.setProperty('--beat', (60 / bpm).toFixed(3) + 's');
  }

  // ------------------------------------------------------------------ finale
  function finale() {
    if (S.finished) return;
    S.finished = true; S.ending = false; S.auto = false; syncAuto(); clearTimeout(S.timer);
    var t = Core.tally(S.results);
    $('finaleStats').innerHTML =
      'Tonight the bears counted <b>' + t.total + '</b> numbers.<br>' +
      '<b>' + t.fizz + '</b> Fizzes &bull; <b>' + t.buzz + '</b> Buzzes &bull; <b>' + t.fizzbuzz + '</b> FizzBuzz Jackpots' +
      (t.custom + t.combo ? ' &bull; <b>' + (t.custom + t.combo) + '</b> Specials' : '') + '<br>' +
      'Total credits: <b>' + S.credits.toLocaleString() + '</b> (redeemable for absolutely nothing)';
    var roll = Bears.CAST.map(function (c) { return '<p><b>' + c.name + '</b> &mdash; ' + c.title + '</p>'; }).join('') +
      '<p>&nbsp;</p><p><b>Music</b> &mdash; The Web Audio House Band</p><p><b>Pyrotechnics</b> &mdash; One Overworked &lt;canvas&gt;</p>' +
      '<p><b>Mathematics</b> &mdash; The % Operator</p><p><b>Announcer</b> &mdash; Your Browser’s Speech Synthesizer</p>' +
      '<p><b>Gaming Commission</b> &mdash; ' + t.total + ' audits passed, 0 failed</p><p>&nbsp;</p><p>No bears were harmed. Several were tipped.</p>';
    $('creditsRoll').innerHTML = roll;
    $('finale').hidden = false;
    Audio.setIntensity(3);
    Audio.sfx.finale();
    danceAll('fizzbuzz', 'dance-bow');
    FX.fireworks(S.calm ? 4 : 16);
    setTimeout(function () { FX.coins(120); FX.confetti(250); FX.bills(30); }, 2400);
    MC.speak('Thank you, Las Vegas! You’ve been a wonderful audience. The bears have left the building!', { rate: 1, pitch: 0.85 });
    document.title = '🎀 Thank you, Las Vegas! — The Grand FizzBuzz';
  }

  // ------------------------------------------------------------------ extras
  function makeItRain() {
    FX.bills(40); FX.coins(60); FX.confetti(80);
    for (var i = 0; i < 20; i++) Audio.sfx.coin(undefined);
    caption('💸 MAKE IT RAIN 💸', 1500);
    allBears().forEach(function (b, i) { if (i % 2) Bears.say(b, pick(['Money!', 'Cha-ching!', 'Ooh!', 'Mine!']), 1200); });
  }
  function elvisMode() {
    S.elvis = !S.elvis;
    buildCast(S.elvis);
    Audio.sfx.elvis();
    danceAll('number', 'dance-elvis');
    if (S.elvis) {
      caption('🕺 The King has entered the building. 🕺', 2600);
      MC.speak('Ladies and gentlemen, the King has entered the building.', { pitch: 0.6, rate: 0.9 });
    } else {
      caption('The King has left the building.', 2200);
      MC.speak('Thank you. Thank you very much.', { pitch: 0.5, rate: 0.85 });
    }
  }
  function showPlain() {
    var out = [];
    var it = Core.sequence(S.from, S.to, S.rules), x;
    while (!(x = it.next()).done) out.push(x.value.text);
    $('plainOut').textContent = out.join('\n');
    $('plain').hidden = false;
  }

  // ------------------------------------------------------------------ opening night
  async function openShow() {
    if (S.started) return;
    S.started = true;
    S.calm = $('startReduced').checked || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('reduced').checked = S.calm; applyCalm();
    Audio.init();
    Audio.sfx.lever();
    document.body.classList.remove('preshow');
    document.body.classList.add('open');
    Audio.startMusic();
    bearEntrance();
    FX.fireworks(S.calm ? 2 : 8);
    caption('Ladies and gentlemen… welcome to the Grand FizzBuzz!', 3200);
    MC.speak('Ladies and gentlemen! Bears and cubs! Welcome to the Grand FizzBuzz Casino, home of the world’s only dancing bear FizzBuzz revue!', { rate: 1.05, pitch: 0.85 });
    setTimeout(function () { FX.confetti(150); }, 1200);
    await wait(5200);
    toggleAuto(true);
  }

  function applyCalm() {
    document.body.classList.toggle('calm', S.calm);
    FX.setReduced(S.calm);
  }

  // ------------------------------------------------------------------ wiring
  $('startBtn').addEventListener('click', openShow);
  $('stepBtn').addEventListener('click', function () { toggleAuto(false); if (S.finished) reset(); step(); });
  el.lever.addEventListener('click', function () { toggleAuto(false); if (S.finished) reset(); step(); });
  el.autoBtn.addEventListener('click', function () { toggleAuto(); });
  $('resetBtn').addEventListener('click', function () { toggleAuto(false); reset(); caption('A brand new show!', 1500); });
  $('from').addEventListener('change', reset);
  $('to').addEventListener('change', reset);
  el.speed.addEventListener('input', function () { setSpeed(+el.speed.value); });
  $('mode').addEventListener('change', setRulesFromMode);
  $('applyRules').addEventListener('click', applyCustomRules);
  $('rulesText').addEventListener('keydown', function (e) { if (e.key === 'Enter') applyCustomRules(); e.stopPropagation(); });
  $('music').addEventListener('change', function (e) { Audio.setMusic(e.target.checked); });
  $('sfx').addEventListener('change', function (e) { Audio.setSfx(e.target.checked); });
  $('voice').addEventListener('change', function (e) { MC.setEnabled(e.target.checked); });
  $('chaos').addEventListener('change', function (e) {
    S.chaos = e.target.checked; document.body.classList.toggle('chaos', S.chaos);
    if (S.chaos) { caption('🌀 CHAOS MODE 🌀', 1500); bearStorm(3); FX.fireworks(5); }
  });
  $('reduced').addEventListener('change', function (e) { S.calm = e.target.checked; applyCalm(); });
  $('rainBtn').addEventListener('click', makeItRain);
  $('bearBtn').addEventListener('click', function () { bearStorm(1); });
  $('plainBtn').addEventListener('click', showPlain);
  $('helpBtn').addEventListener('click', function () { $('help').hidden = false; });
  $('encoreBtn').addEventListener('click', function () { reset(); toggleAuto(true); MC.speak('Encore! Encore!'); FX.fireworks(6); });
  $('closeFinale').addEventListener('click', function () { $('finale').hidden = true; });
  document.querySelectorAll('.close-modal').forEach(function (b) {
    b.addEventListener('click', function () { b.closest('.overlay').hidden = true; });
  });

  var KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kpos = 0;
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kpos = key === KONAMI[kpos] ? kpos + 1 : (key === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; if (S.started) elvisMode(); return; }
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (!S.started) { if (key === ' ' || key === 'Enter') { e.preventDefault(); openShow(); } return; }
    if (key === 'Escape') { document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; }); return; }
    // the Konami sequence ends in "b" and "a", so give it a moment before treating them as hotkeys
    if (kpos >= 8) return;
    switch (key) {
      case ' ': case 'Enter': e.preventDefault(); toggleAuto(false); if (S.finished) reset(); step(); break;
      case 'a': toggleAuto(); break;
      case 'm': makeItRain(); break;
      case 'b': bearStorm(1); break;
      case 'f': FX.fireworks(6); Audio.sfx.jackpot(); break;
      case 'c': $('chaos').click(); break;
      case 'p': showPlain(); break;
      case 'g': finale(); break;
      case 'r': toggleWild(); break;
      case '?': case 'h': $('help').hidden = false; break;
    }
  });

  // ------------------------------------------------------------------ doors open
  FX.init($('fx'));
  setSpeed(+el.speed.value);
  buildCast(false);
  reset();
  // URL hash options, e.g. index.html#autostart&speed=8&to=30&calm
  var opts = {};
  location.hash.replace(/^#/, '').split('&').forEach(function (kv) {
    if (kv) { var p = kv.split('='); opts[p[0]] = p[1] === undefined ? true : decodeURIComponent(p[1]); }
  });
  if (opts.speed) { el.speed.value = opts.speed; setSpeed(+opts.speed); }
  if (opts.from) $('from').value = opts.from;
  if (opts.to) $('to').value = opts.to;
  if (opts.calm) $('startReduced').checked = true;
  if (opts.from || opts.to) reset();
  if (opts.skipcurtain) $('curtain').style.display = 'none';
  if (opts.noanim) document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{animation:none!important;transition:none!important}</style>');
  if (opts.wild) toggleWild();
  if (opts.autostart) openShow();
  window.TheGrandFizzBuzz = { state: S, step: step, finale: finale, elvisMode: elvisMode }; // for the curious
})();
