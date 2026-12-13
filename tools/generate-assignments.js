#!/usr/bin/env node
// Draws the gift pairings using the names and sibling rules in data/participants.json.
// Every run is a brand-new random draw.
//
//   node tools/generate-assignments.js                 show a draw, save nothing
//   node tools/generate-assignments.js --mode=random   allow two cousins to swap gifts
//   node tools/generate-assignments.js --write         draw, show, and save to data/<year>/assignments.json
//   node tools/generate-assignments.js --write --force same, replacing a saved draw
//
// Modes:
//   loop    (default) one big circle, so no two cousins give to each other
//   random  any valid match, so a swap is possible
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { randomInt } = require('node:crypto');
const { assignmentsFile, checkParticipants, loadParticipants, scramble, validatePairs } = require('./validate-assignments.js');

const MODES = ['loop', 'random'];

// Enough tries that, with 8 cousins, missing a draw that does exist is
// vanishingly unlikely (there are only 8! = 40,320 possible shuffles).
const MAX_TRIES = 1_000_000;

// Fisher-Yates shuffle: every order is equally likely.
function shuffle(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Returns an object of giver -> recipient, or throws if the rules can't be met.
function generatePairs(config, { mode = 'loop', maxTries = MAX_TRIES } = {}) {
  if (!MODES.includes(mode)) throw new Error(`Unknown mode "${mode}". Use ${MODES.join(' or ')}.`);
  checkParticipants(config);

  const { participants, siblings } = config;
  const blocked = new Map(participants.map((name) => [name, new Set([name])]));
  for (const [a, b] of siblings) {
    blocked.get(a).add(b);
    blocked.get(b).add(a);
  }

  for (let tries = 0; tries < maxTries; tries += 1) {
    const order = shuffle(participants);
    const givers = mode === 'loop' ? order : participants;
    const recipients = mode === 'loop' ? [...order.slice(1), order[0]] : order;

    if (givers.every((giver, i) => !blocked.get(giver).has(recipients[i]))) {
      // List givers in participants.json order so the file doesn't show the loop.
      const drawn = new Map(givers.map((giver, i) => [giver, recipients[i]]));
      const pairs = Object.fromEntries(participants.map((name) => [name, drawn.get(name)]));

      const errors = validatePairs(pairs, config);
      if (errors.length > 0) throw new Error(`The draw broke a rule: ${errors.join(' ')}`);
      return pairs;
    }
  }

  throw new Error(`No valid draw found after ${maxTries.toLocaleString('en-US')} tries. The sibling rules probably leave someone with no possible match.`);
}

// Pairings are always saved scrambled, so a readable list never ends up in Git.
// "approved" stays null until someone has reviewed the draw and fills in the date.
function saveAssignments(file, { year, mode, pairs }, { force = false } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = `${JSON.stringify({ year, mode, approved: null, scrambled: scramble(pairs) }, null, 2)}\n`;
  try {
    // "wx" refuses to open a file that already exists.
    fs.writeFileSync(file, text, { flag: force ? 'w' : 'wx' });
  } catch (err) {
    if (err.code === 'EEXIST') {
      throw new Error(`Not saved: ${file} already exists. Add --force only if you really want to replace that draw.`);
    }
    throw err;
  }
}

function parseArgs(args) {
  const options = { mode: 'loop', write: false, force: false };
  for (const arg of args) {
    if (arg === '--write') options.write = true;
    else if (arg === '--force') options.force = true;
    else if (arg.startsWith('--mode=')) options.mode = arg.slice('--mode='.length);
    else throw new Error(`Unknown option "${arg}". Options: --mode=loop, --mode=random, --write, --force`);
  }
  if (options.force && !options.write) throw new Error('--force only works together with --write.');
  return options;
}

function main(args) {
  const { mode, write, force } = parseArgs(args);
  const config = loadParticipants();
  const pairs = generatePairs(config, { mode });

  // Save first, so a refused save doesn't show a draw that was never kept.
  const file = assignmentsFile(config.year);
  if (write) saveAssignments(file, { year: config.year, mode, pairs }, { force });

  console.log(`Christmas ${config.year} draw (${mode} mode)\n`);
  for (const [giver, recipient] of Object.entries(pairs)) console.log(`  ${giver} gives to ${recipient}`);
  console.log(write
    ? `\nSaved to ${file}. Review it before committing or publishing.`
    : '\nNothing was saved. Running this again makes a different draw.');
}

module.exports = { generatePairs, parseArgs, saveAssignments };

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
