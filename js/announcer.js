/*
 * THE ANNOUNCER
 * A velvet-voiced emcee who lives in your browser's speechSynthesis engine,
 * plus a bottomless bag of patter for the on-screen captions and the bears.
 */
(function () {
  'use strict';

  var enabled = true, voice = null, synth = window.speechSynthesis;

  function chooseVoice() {
    if (!synth) return;
    var vs = synth.getVoices();
    if (!vs.length) return;
    var prefs = [/Daniel/i, /Google UK English Male/i, /Guy/i, /David/i, /Mark/i, /Alex/i, /en-GB/i, /en-US/i, /en/i];
    for (var i = 0; i < prefs.length && !voice; i++) {
      for (var j = 0; j < vs.length; j++) {
        if (prefs[i].test(vs[j].name) || prefs[i].test(vs[j].lang)) { voice = vs[j]; break; }
      }
    }
  }
  if (synth) { chooseVoice(); synth.onvoiceschanged = chooseVoice; }

  function speak(text, opts) {
    if (!enabled || !synth) return;
    opts = opts || {};
    if (opts.interrupt !== false) synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.rate = opts.rate || 1.05;
    u.pitch = opts.pitch || 0.9;
    u.volume = 1;
    synth.speak(u);
  }

  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  var LINES = {
    fizz: ['Fizz!', 'It’s a Fizz!', 'Fizz, baby!', 'Pop the champagne, it’s a Fizz!', 'Fizzy business!', 'Fizz on the felt!'],
    buzz: ['Buzz!', 'Bzzzzzz! Buzz!', 'It’s a Buzz!', 'Buzz on the board!', 'The bees are loose! Buzz!'],
    fizzbuzz: [
      'Ladies and gentlemen... FIZZ BUZZ!',
      'JACKPOT! FIZZ! BUZZ!',
      'Stop the presses! It’s a FIZZ BUZZ!',
      'Somebody call the pit boss, we have a FIZZ BUZZ!'
    ],
    custom: ['A special! {w}!', 'Off-menu! {w}!', 'House special: {w}!'],
    combo: ['Mega combo! {w}!', 'Unbelievable! {w}!', 'The bears can’t believe it! {w}!']
  };

  var SPECIAL_NUMBERS = {
    7: 'Seven! Lucky seven!',
    11: 'Eleven! Snake eyes’ rich cousin!',
    13: 'Thirteen. The bears are superstitious. Moving on.',
    17: 'Seventeen, black! Oh, wait, wrong table.',
    21: 'Twenty-one! Blackjack! Also Fizz!',
    42: 'Forty-two. The answer to everything, apparently.',
    77: 'Seventy-seven! Double lucky!',
    88: 'Eighty-eight! Two fat ladies, as they say in bingo!',
    99: 'Ninety-nine. One more. The tension is unbearable.',
    100: 'ONE HUNDRED! The grand finale!',
    777: 'SEVEN SEVEN SEVEN! Ring the bells!'
  };

  var BEAR_QUIPS = {
    number: ['Ooh, {n}!', '{n}? Classic.', 'I’d bet on {n}.', 'Nice number!', 'Bear-y good!', 'Paws for applause!', 'Next!'],
    fizz: ['FIZZ!', 'Bubbly!', 'Pop!', 'Fizz-tastic!', 'So sparkly!', 'Champagne, darling!'],
    buzz: ['BUZZ!', 'Bzzz!', 'Bees?! BEES!', 'Un-bee-lievable!', 'Honey time!'],
    fizzbuzz: ['JACKPOT!!', 'FIZZBUZZ!!!', 'WE’RE RICH!', 'KICK LINE!', 'I’M ALL IN!'],
    custom: ['Ooh, special!', 'Off the menu!', 'Fancy!'],
    combo: ['COMBO!!', 'MEGA!', 'UNBEARABLE!']
  };

  function format(s, r) {
    return s.replace('{n}', r.n).replace('{w}', r.words.join(' '));
  }

  function lineFor(r) {
    if (r.kind === 'number') {
      return SPECIAL_NUMBERS[r.n] || window.FizzBuzzCore.spell(r.n);
    }
    var base = format(pick(LINES[r.kind] || LINES.custom), r);
    if (SPECIAL_NUMBERS[r.n] && r.n === 21) return SPECIAL_NUMBERS[21];
    return base;
  }

  function quip(r) { return format(pick(BEAR_QUIPS[r.kind] || BEAR_QUIPS.number), r); }

  window.VegasAnnouncer = {
    speak: speak,
    lineFor: lineFor,
    quip: quip,
    special: function (n) { return SPECIAL_NUMBERS[n]; },
    setEnabled: function (on) { enabled = on; if (!on && synth) synth.cancel(); },
    get enabled() { return enabled; }
  };
})();
