// The Nevada FizzBuzz Gaming Commission's official audit.
// Run with:  npm test   (or: node --test tests/)
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/core.js');

function boringReferenceFizzBuzz(n) {
  if (n % 15 === 0) return 'FizzBuzz';
  if (n % 3 === 0) return 'Fizz';
  if (n % 5 === 0) return 'Buzz';
  return String(n);
}

test('the first fifteen are exactly right', () => {
  assert.deepEqual(core.plain(15), [
    '1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'
  ]);
});

test('matches a boring reference implementation for 1..10000', () => {
  const out = core.plain(10000);
  out.forEach((v, i) => assert.equal(v, boringReferenceFizzBuzz(i + 1), `mismatch at ${i + 1}`));
});

test('kinds are classified correctly', () => {
  assert.equal(core.evaluate(1).kind, 'number');
  assert.equal(core.evaluate(9).kind, 'fizz');
  assert.equal(core.evaluate(10).kind, 'buzz');
  assert.equal(core.evaluate(30).kind, 'fizzbuzz');
  assert.equal(core.evaluate(7, core.HIGH_ROLLER_RULES).kind, 'custom');
  assert.equal(core.evaluate(21, core.HIGH_ROLLER_RULES).kind, 'combo');
  assert.equal(core.evaluate(1155, core.HIGH_ROLLER_RULES).text, 'FizzBuzzBazzJazz');
});

test('payouts compound on jackpots', () => {
  assert.equal(core.evaluate(4).payout, 1);
  assert.equal(core.evaluate(3).payout, 3);
  assert.equal(core.evaluate(5).payout, 5);
  assert.equal(core.evaluate(15).payout, 15);
});

test('zero and negatives behave like math says they should', () => {
  assert.equal(core.evaluate(0).text, 'FizzBuzz');
  assert.equal(core.evaluate(-3).text, 'Fizz');
  assert.equal(core.evaluate(-7).text, '-7');
});

test('sequence counts up and down', () => {
  assert.deepEqual([...core.sequence(1, 3)].map(r => r.text), ['1', '2', 'Fizz']);
  assert.deepEqual([...core.sequence(5, 3)].map(r => r.text), ['Buzz', '4', 'Fizz']);
});

test('tally adds things up', () => {
  const t = core.tally([...core.sequence(1, 100)]);
  assert.deepEqual([t.number, t.fizz, t.buzz, t.fizzbuzz], [53, 27, 14, 6]);
  assert.equal(t.total, 100);
});

test('rules are validated', () => {
  assert.throws(() => core.validateRules([]));
  assert.throws(() => core.validateRules([{ divisor: 0, word: 'Nope' }]));
  assert.throws(() => core.validateRules([{ divisor: 3, word: '   ' }]));
  assert.throws(() => core.evaluate(1.5));
});

test('roman numerals and spelling for the announcer', () => {
  assert.equal(core.toRoman(1994), 'MCMXCIV');
  assert.equal(core.toRoman(15), 'XV');
  assert.equal(core.spell(15), 'fifteen');
  assert.equal(core.spell(42), 'forty-two');
  assert.equal(core.spell(100), 'one hundred');
  assert.equal(core.spell(1015), 'one thousand and fifteen');
});
