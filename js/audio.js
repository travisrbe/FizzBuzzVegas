/*
 * THE HOUSE BAND
 * Every sound is synthesized live with the Web Audio API. No samples, no files,
 * no shame. Includes a lounge-swing backing track, slot-machine clatter, and
 * a jackpot fanfare loud enough to wake Wayne Newton.
 */
(function () {
  'use strict';

  var ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  var musicOn = true, sfxOn = true, musicTimer = null, nextNoteTime = 0, step = 0;
  var tempo = 128, intensity = 0; // intensity 0..3 adds layers to the band

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.7;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);

    // A fake reverb, for that "cavernous casino ballroom" feeling.
    var verb = ctx.createConvolver();
    verb.buffer = impulse(2.2, 2.5);
    var verbGain = ctx.createGain(); verbGain.gain.value = 0.25;
    musicBus.connect(verb); sfxBus.connect(verb); verb.connect(verbGain); verbGain.connect(master);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function impulse(seconds, decay) {
    var len = ctx.sampleRate * seconds, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var ch = buf.getChannelData(c);
      for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function tone(opts) {
    if (!ctx) return;
    var t = opts.time || ctx.currentTime;
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq, t);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t + (opts.dur || 0.2));
    if (opts.vibrato) {
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = opts.vibrato; lg.gain.value = opts.vibratoDepth || 8;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + (opts.dur || 0.2) + 0.1);
    }
    var peak = opts.vol == null ? 0.3 : opts.vol, dur = opts.dur || 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + (opts.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var node = osc;
    if (opts.filter) {
      var f = ctx.createBiquadFilter(); f.type = opts.filter; f.frequency.value = opts.cutoff || 1200; f.Q.value = opts.q || 1;
      osc.connect(f); node = f;
    }
    node.connect(g); g.connect(opts.bus || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function noise(opts) {
    if (!ctx) return;
    var t = opts.time || ctx.currentTime;
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = opts.filter || 'highpass'; f.frequency.value = opts.cutoff || 5000; f.Q.value = opts.q || 1;
    if (opts.sweepTo) f.frequency.exponentialRampToValueAtTime(opts.sweepTo, t + opts.dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(opts.vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (opts.dur || 0.1));
    src.connect(f); f.connect(g); g.connect(opts.bus || sfxBus);
    src.start(t); src.stop(t + (opts.dur || 0.1) + 0.05);
  }

  // ------------------------------------------------------------------ SFX
  var sfx = {
    tick: function () { if (!sfxOn) return; tone({ freq: 1800 + Math.random() * 400, type: 'square', dur: 0.03, vol: 0.05 }); },
    lever: function () {
      if (!sfxOn || !ctx) return;
      noise({ cutoff: 800, filter: 'bandpass', dur: 0.25, vol: 0.4, sweepTo: 200 });
      tone({ freq: 160, slideTo: 60, type: 'triangle', dur: 0.3, vol: 0.4 });
    },
    reelStop: function (i) { if (!sfxOn) return; tone({ freq: 220 + i * 110, type: 'square', dur: 0.08, vol: 0.12, filter: 'lowpass', cutoff: 1500 }); },
    number: function (n) {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      tone({ freq: midi(72 + (n % 12)), type: 'sine', dur: 0.4, vol: 0.18, time: t });
      tone({ freq: midi(79 + (n % 12)), type: 'sine', dur: 0.5, vol: 0.12, time: t + 0.06 });
    },
    fizz: function () {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      // champagne bubbles + a pop
      noise({ cutoff: 6000, dur: 0.6, vol: 0.25, sweepTo: 12000, time: t });
      for (var i = 0; i < 14; i++) tone({ freq: 1500 + Math.random() * 3000, type: 'sine', dur: 0.05, vol: 0.06, time: t + 0.03 * i + Math.random() * 0.03 });
      tone({ freq: midi(76), type: 'triangle', dur: 0.3, vol: 0.2, time: t });
      tone({ freq: midi(83), type: 'triangle', dur: 0.4, vol: 0.2, time: t + 0.1 });
    },
    buzz: function () {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      tone({ freq: 110, type: 'sawtooth', dur: 0.6, vol: 0.25, vibrato: 30, vibratoDepth: 12, filter: 'lowpass', cutoff: 900, time: t });
      tone({ freq: 165, type: 'sawtooth', dur: 0.6, vol: 0.15, vibrato: 31, vibratoDepth: 12, filter: 'lowpass', cutoff: 900, time: t });
      tone({ freq: midi(67), type: 'square', dur: 0.2, vol: 0.12, time: t + 0.05, filter: 'lowpass', cutoff: 2000 });
    },
    custom: function () {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      [0, 4, 7, 11].forEach(function (s, i) { tone({ freq: midi(70 + s), type: 'triangle', dur: 0.25, vol: 0.15, time: t + i * 0.05 }); });
    },
    jackpot: function () {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      // brass fanfare
      var fan = [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [67, 0.6], [72, 0.72]];
      fan.forEach(function (p) {
        tone({ freq: midi(p[0]), type: 'sawtooth', dur: 0.4, vol: 0.18, time: t + p[1], filter: 'lowpass', cutoff: 2500, vibrato: 6, vibratoDepth: 4 });
        tone({ freq: midi(p[0] + 12), type: 'square', dur: 0.3, vol: 0.06, time: t + p[1] });
      });
      tone({ freq: midi(48), type: 'sawtooth', dur: 1.6, vol: 0.2, time: t + 0.72, filter: 'lowpass', cutoff: 800 });
      [72, 76, 79, 84].forEach(function (m) { tone({ freq: midi(m), type: 'sawtooth', dur: 1.5, vol: 0.1, time: t + 0.84, filter: 'lowpass', cutoff: 3000, vibrato: 5, vibratoDepth: 5 }); });
      // coin clatter
      for (var i = 0; i < 30; i++) sfx.coin(t + 0.9 + i * 0.045 + Math.random() * 0.03);
      // cymbal
      noise({ cutoff: 7000, dur: 1.8, vol: 0.25, time: t + 0.84 });
    },
    coin: function (when) {
      if (!sfxOn || !ctx) return;
      var t = when || ctx.currentTime, f = 2400 + Math.random() * 1600;
      tone({ freq: f, type: 'square', dur: 0.08, vol: 0.04, time: t });
      tone({ freq: f * 1.5, type: 'sine', dur: 0.15, vol: 0.05, time: t + 0.03 });
    },
    drumroll: function (dur) {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      for (var i = 0; i < dur / 0.04; i++) noise({ filter: 'bandpass', cutoff: 1800, q: 0.7, dur: 0.05, vol: 0.05 + 0.15 * (i / (dur / 0.04)), time: t + i * 0.04 });
      noise({ cutoff: 6000, dur: 1.5, vol: 0.3, time: t + dur });
    },
    elvis: function () {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      [55, 58, 60, 62, 63, 62, 60, 58].forEach(function (m, i) {
        tone({ freq: midi(m), type: 'sawtooth', dur: 0.2, vol: 0.2, time: t + i * 0.12, filter: 'lowpass', cutoff: 1400 });
      });
    },
    finale: function () {
      if (!sfxOn || !ctx) return;
      var t = ctx.currentTime;
      // An original "big finish" vamp: rising, rising, a fake-out, then the big button.
      var mel = [60, 64, 67, 72, 71, 72, 74, 76, 74, 72, 69, 72, 76, 79, 77, 76, 74, 79, 79, 79, 84];
      var dur = [.15, .15, .15, .45, .15, .15, .15, .45, .15, .15, .15, .45, .2, .2, .2, .2, .4, .25, .25, .25, 1.6];
      var at = 0;
      mel.forEach(function (m, i) {
        tone({ freq: midi(m), type: 'sawtooth', dur: dur[i] * 1.1, vol: 0.16, time: t + at, filter: 'lowpass', cutoff: 2600, vibrato: 5, vibratoDepth: 3 });
        tone({ freq: midi(m - 12), type: 'triangle', dur: dur[i], vol: 0.12, time: t + at });
        at += dur[i];
      });
      for (var i = 0; i < 60; i++) sfx.coin(t + at + i * 0.03);
    }
  };

  // ------------------------------------------------------------ THE BAND
  // A 16-step swing pattern over a ii-V-I-VI lounge progression in C.
  var CHORDS = [
    { root: 50, notes: [62, 65, 69, 72] }, // Dm7
    { root: 43, notes: [59, 62, 65, 69] }, // G9-ish
    { root: 48, notes: [60, 64, 67, 71] }, // Cmaj7
    { root: 45, notes: [61, 64, 67, 70] }  // A7(b9-ish)
  ];
  var BASS_WALK = [0, 7, 12, 10];

  function scheduleStep(s, t) {
    var bar = Math.floor(s / 16) % CHORDS.length, chord = CHORDS[bar], pos = s % 16;
    // walking bass on quarters
    if (pos % 4 === 0) {
      tone({ freq: midi(chord.root - 12 + BASS_WALK[pos / 4]), type: 'triangle', dur: 0.35, vol: 0.45, time: t, bus: musicBus, filter: 'lowpass', cutoff: 600 });
    }
    // swung hi-hat
    if (pos % 2 === 0 || intensity > 1) noise({ cutoff: 8000, dur: pos % 4 === 2 ? 0.12 : 0.04, vol: pos % 4 === 2 ? 0.08 : 0.04, time: t, bus: musicBus });
    // kick & snare when intensity rises
    if (intensity > 0 && pos % 8 === 0) tone({ freq: 120, slideTo: 40, type: 'sine', dur: 0.25, vol: 0.6, time: t, bus: musicBus });
    if (intensity > 0 && pos % 8 === 4) noise({ filter: 'bandpass', cutoff: 1800, dur: 0.15, vol: 0.25, time: t, bus: musicBus });
    // piano comping stabs
    if (pos === 2 || pos === 7 || pos === 10) {
      chord.notes.forEach(function (m) { tone({ freq: midi(m), type: 'triangle', dur: 0.18, vol: 0.06, time: t, bus: musicBus }); });
    }
    // the sax section shows up at intensity 2+
    if (intensity > 1 && (pos === 0 || pos === 6 || pos === 12)) {
      var m = chord.notes[(s / 2 | 0) % chord.notes.length] + 12;
      tone({ freq: midi(m), type: 'sawtooth', dur: 0.3, vol: 0.06, time: t, bus: musicBus, filter: 'lowpass', cutoff: 1800, vibrato: 5, vibratoDepth: 6 });
    }
    // and a full horn hit at intensity 3
    if (intensity > 2 && pos === 0) {
      chord.notes.forEach(function (m) { tone({ freq: midi(m + 12), type: 'sawtooth', dur: 0.25, vol: 0.05, time: t, bus: musicBus, filter: 'lowpass', cutoff: 3000 }); });
    }
  }

  function scheduler() {
    var sixteenth = 60 / tempo / 4;
    while (nextNoteTime < ctx.currentTime + 0.12) {
      // swing: delay the off-beat eighths
      var swing = (step % 4 === 2) ? sixteenth * 0.33 : 0;
      scheduleStep(step, nextNoteTime + swing);
      nextNoteTime += sixteenth;
      step++;
    }
  }

  function startMusic() {
    if (!ctx || musicTimer || !musicOn) return;
    nextNoteTime = ctx.currentTime + 0.05;
    musicTimer = setInterval(scheduler, 25);
  }
  function stopMusic() { clearInterval(musicTimer); musicTimer = null; }

  window.VegasAudio = {
    init: init,
    sfx: sfx,
    startMusic: startMusic,
    stopMusic: stopMusic,
    setMusic: function (on) { musicOn = on; if (on) startMusic(); else stopMusic(); },
    setSfx: function (on) { sfxOn = on; },
    setTempo: function (bpm) { tempo = Math.max(70, Math.min(200, bpm)); },
    setIntensity: function (i) { intensity = Math.max(0, Math.min(3, i)); },
    get intensity() { return intensity; }
  };
})();
