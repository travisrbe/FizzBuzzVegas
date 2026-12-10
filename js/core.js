/*
 * ================================================================
 *  THE FIZZBUZZ ENGINE(TM)
 *  Certified by the (entirely fictional) Nevada FizzBuzz Gaming Commission.
 *
 *  This is the only part of the casino that is actually serious.
 *  Pure, deterministic, side-effect free, and tested (see tests/).
 *  Works in the browser (window.FizzBuzzCore) and in Node (require).
 * ================================================================
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FizzBuzzCore = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** The sacred, canonical rules. Do not anger them. */
  var CLASSIC_RULES = Object.freeze([
    Object.freeze({ divisor: 3, word: 'Fizz' }),
    Object.freeze({ divisor: 5, word: 'Buzz' })
  ]);

  /** Bonus rules the house offers in "High Roller" mode. */
  var HIGH_ROLLER_RULES = Object.freeze([
    Object.freeze({ divisor: 3, word: 'Fizz' }),
    Object.freeze({ divisor: 5, word: 'Buzz' }),
    Object.freeze({ divisor: 7, word: 'Bazz' }),
    Object.freeze({ divisor: 11, word: 'Jazz' })
  ]);

  function validateRules(rules) {
    if (!Array.isArray(rules) || rules.length === 0) {
      throw new TypeError('The house requires at least one rule.');
    }
    rules.forEach(function (r, i) {
      if (!r || !Number.isInteger(r.divisor) || r.divisor < 1) {
        throw new TypeError('Rule #' + (i + 1) + ' needs a positive integer divisor.');
      }
      if (typeof r.word !== 'string' || r.word.trim() === '') {
        throw new TypeError('Rule #' + (i + 1) + ' needs a word. Bears cannot dance to silence.');
      }
    });
    return rules;
  }

  /**
   * Evaluate a single number.
   * @returns {{n:number, words:string[], text:string, kind:string, proof:string[], payout:number}}
   */
  function evaluate(n, rules) {
    rules = rules || CLASSIC_RULES;
    if (!Number.isInteger(n)) throw new TypeError('Only integers may enter the casino.');
    var words = [];
    var proof = [];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      var hit = n % r.divisor === 0;
      proof.push(n + ' mod ' + r.divisor + ' = ' + (((n % r.divisor) + r.divisor) % r.divisor) + (hit ? '  ✔ ' + r.word : '  ✘'));
      if (hit) words.push(r.word);
    }
    var text = words.length ? words.join('') : String(n);
    return {
      n: n,
      words: words,
      text: text,
      kind: classify(words, rules),
      proof: proof,
      payout: payoutFor(words, rules)
    };
  }

  /**
   * kind is one of: 'number', 'fizz', 'buzz', 'fizzbuzz', 'combo', 'custom'
   * ('combo' = multiple words that aren't exactly Fizz+Buzz; 'custom' = a single non-classic word)
   */
  function classify(words) {
    if (words.length === 0) return 'number';
    var joined = words.join('');
    if (joined === 'Fizz') return 'fizz';
    if (joined === 'Buzz') return 'buzz';
    if (joined === 'FizzBuzz') return 'fizzbuzz';
    if (words.length > 1) return 'combo';
    return 'custom';
  }

  /** The casino pays out the product of matched divisors. Jackpots compound. */
  function payoutFor(words, rules) {
    if (!words.length) return 1;
    var total = 1;
    rules.forEach(function (r) {
      if (words.indexOf(r.word) !== -1) total *= r.divisor;
    });
    return total;
  }

  /** Generator for the whole show. */
  function* sequence(start, end, rules) {
    rules = validateRules(rules || CLASSIC_RULES);
    var step = start <= end ? 1 : -1;
    for (var n = start; step > 0 ? n <= end : n >= end; n += step) {
      yield evaluate(n, rules);
    }
  }

  /** Plain old boring FizzBuzz. For auditors. */
  function plain(end) {
    var out = [];
    for (var n = 1; n <= end; n++) out.push(evaluate(n).text);
    return out;
  }

  /** Statistics for the Big Board. */
  function tally(results) {
    var t = { total: 0, number: 0, fizz: 0, buzz: 0, fizzbuzz: 0, combo: 0, custom: 0, credits: 0 };
    results.forEach(function (r) {
      t.total++;
      t[r.kind]++;
      t.credits += r.payout;
    });
    return t;
  }

  /** Convert a number to a tacky Roman numeral, for the Caesars-adjacent ambience. */
  function toRoman(num) {
    if (!Number.isInteger(num) || num <= 0 || num >= 4000) return String(num);
    var map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
      [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    var s = '';
    map.forEach(function (p) { while (num >= p[0]) { s += p[1]; num -= p[0]; } });
    return s;
  }

  /** Spell out numbers for the announcer. Good up to 999,999. */
  function spell(n) {
    var ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
      'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    var tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    if (n < 0) return 'minus ' + spell(-n);
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + spell(n % 100) : '');
    if (n < 1000000) return spell(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? (n % 1000 < 100 ? ' and ' : ' ') + spell(n % 1000) : '');
    return String(n);
  }

  return {
    CLASSIC_RULES: CLASSIC_RULES,
    HIGH_ROLLER_RULES: HIGH_ROLLER_RULES,
    validateRules: validateRules,
    evaluate: evaluate,
    sequence: sequence,
    plain: plain,
    tally: tally,
    toRoman: toRoman,
    spell: spell
  };
});
