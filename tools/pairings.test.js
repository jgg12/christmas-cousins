// Run with: npm test
// Every draw here is made in memory and thrown away. No pairings are printed, and
// the save tests use made-up names in a temporary folder.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { generatePairs, parseArgs, saveAssignments } = require('./generate-assignments.js');
const { areSiblings, checkParticipants, loadParticipants, readPairs, validatePairs } = require('./validate-assignments.js');

const DRAWS = 10_000;
const config = loadParticipants();

// Made-up names for checking that the validator catches bad pairings.
const sample = { year: 2000, participants: ['Ann', 'Bob', 'Cat', 'Dan'], siblings: [['Ann', 'Bob']] };
const goodPairs = { Ann: 'Cat', Cat: 'Bob', Bob: 'Dan', Dan: 'Ann' };

// Follows the gifts from one cousin until they come back around.
function loopLength(pairs) {
  const start = Object.keys(pairs)[0];
  let length = 1;
  for (let name = pairs[start]; name !== start; name = pairs[name]) length += 1;
  return length;
}

test('participants.json has the 8 cousins and 4 sibling pairs, blocked both ways', () => {
  assert.equal(config.year, 2026);
  assert.deepEqual([...config.participants].sort(), ['Claire', 'Felicity', 'Felix', 'Isabel', 'Jack', 'Jo', 'Miles', 'Sam']);
  assert.equal(config.siblings.length, 4);
  for (const [a, b] of [['Jack', 'Jo'], ['Claire', 'Sam'], ['Isabel', 'Felicity'], ['Felix', 'Miles']]) {
    assert.ok(areSiblings(a, b, config.siblings));
    assert.ok(areSiblings(b, a, config.siblings));
  }
});

for (const mode of ['loop', 'random']) {
  test(`${mode} mode: ${DRAWS} draws all follow the rules`, () => {
    const seen = new Set();
    for (let i = 0; i < DRAWS; i += 1) {
      const pairs = generatePairs(config, { mode });
      assert.deepEqual(validatePairs(pairs, config), []);
      if (mode === 'loop') assert.equal(loopLength(pairs), config.participants.length);
      for (const [giver, recipient] of Object.entries(pairs)) seen.add(`${giver}>${recipient}`);
    }
    // Each of the 8 cousins can get any of the 6 who aren't themselves or their sibling.
    assert.equal(seen.size, 8 * 6);
  });
}

test('validator accepts good pairings and catches each kind of mistake', () => {
  assert.deepEqual(validatePairs(goodPairs, sample), []);

  const cases = [
    ['missing giver', { Ann: 'Cat', Cat: 'Bob', Bob: 'Dan' }, /Dan is not giving/],
    ['self match', { Ann: 'Cat', Cat: 'Ann', Bob: 'Dan', Dan: 'Dan' }, /Dan is matched with themselves/],
    ['sibling match', { Ann: 'Bob', Bob: 'Cat', Cat: 'Dan', Dan: 'Ann' }, /Ann is matched with their sibling Bob/],
    ['sibling match, other way', { Bob: 'Ann', Ann: 'Cat', Cat: 'Dan', Dan: 'Bob' }, /Bob is matched with their sibling Ann/],
    ['duplicate recipient', { ...goodPairs, Dan: 'Cat' }, /Cat is getting 2 gifts/],
    ['misspelled name', { ...goodPairs, Dan: 'Anne' }, /Recipient "Anne" is not in/],
    ['extra giver', { ...goodPairs, Eve: 'Ann' }, /Giver "Eve" is not in/],
    ['no pairs at all', undefined, /must be an object/],
  ];
  for (const [label, pairs, expected] of cases) {
    assert.match(validatePairs(pairs, sample).join('\n'), expected, label);
  }
});

test('a sibling rule with a misspelled name is an error', () => {
  assert.throws(() => checkParticipants({ ...sample, siblings: [['Ann', 'Bobb']] }), /"Bobb" is not in the participants list/);
});

test('generator fails clearly when no valid draw exists', () => {
  const impossible = { year: 2000, participants: ['Ann', 'Bob'], siblings: [['Ann', 'Bob']] };
  for (const mode of ['loop', 'random']) {
    assert.throws(() => generatePairs(impossible, { mode, maxTries: 1000 }), /No valid draw found/);
  }
});

test('options: saving is off by default, and bad options are rejected', () => {
  assert.deepEqual(parseArgs([]), { mode: 'loop', write: false, force: false });
  assert.throws(() => parseArgs(['--wirte']), /Unknown option/);
  assert.throws(() => parseArgs(['--force']), /only works together with --write/);
  assert.throws(() => generatePairs(sample, { mode: 'wheel' }), /Unknown mode/);
});

test('a saved draw is never replaced without force', (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pairings-'));
  t.after(() => fs.rmSync(folder, { recursive: true }));
  const file = path.join(folder, '2000', 'assignments.json');
  const draw = { year: 2000, mode: 'loop', pairs: goodPairs };

  saveAssignments(file, draw);
  const first = fs.readFileSync(file, 'utf8');
  const saved = JSON.parse(first);
  assert.equal(saved.approved, null);
  assert.ok(!first.includes('Ann'), 'names are not readable in the file');
  assert.deepEqual(readPairs(saved), goodPairs);
  assert.deepEqual(readPairs({ pairs: goodPairs }), goodPairs, 'plain files still work');
  assert.throws(() => readPairs({ scrambled: 'oops' }), /could not be read/);

  assert.throws(() => saveAssignments(file, { ...draw, mode: 'random' }), /already exists/);
  assert.equal(fs.readFileSync(file, 'utf8'), first);

  saveAssignments(file, { ...draw, mode: 'random' }, { force: true });
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).mode, 'random');
});
