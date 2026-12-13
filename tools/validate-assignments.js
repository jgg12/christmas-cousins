#!/usr/bin/env node
// Checks a set of gift pairings against the rules in data/participants.json.
//
//   node tools/validate-assignments.js          checks data/<year>/assignments.json
//   node tools/validate-assignments.js <file>   checks another file
//
// It never prints the pairings when they pass. A failure names the cousins involved.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PARTICIPANTS_FILE = path.join(ROOT, 'data', 'participants.json');

function assignmentsFile(year) {
  return path.join(ROOT, 'data', String(year), 'assignments.json');
}

function readJson(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') throw new Error(`File not found: ${file}`);
    throw err;
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(`Not valid JSON: ${file} (${err.message})`);
  }
}

// Catches typos in participants.json, such as a sibling rule for a misspelled name,
// which would otherwise be silently ignored.
function checkParticipants({ year, participants, siblings }) {
  if (!Number.isInteger(year)) throw new Error('participants.json: "year" must be a whole number.');
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new Error('participants.json: "participants" must list at least 2 names.');
  }
  if (participants.some((name) => typeof name !== 'string' || name.trim() === '')) {
    throw new Error('participants.json: every participant needs a name.');
  }
  if (new Set(participants).size !== participants.length) {
    throw new Error('participants.json: the same name is listed twice.');
  }
  if (!Array.isArray(siblings)) throw new Error('participants.json: "siblings" must be a list of pairs.');
  for (const pair of siblings) {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new Error('participants.json: each "siblings" entry must have exactly 2 names.');
    }
    for (const name of pair) {
      if (!participants.includes(name)) {
        throw new Error(`participants.json: sibling "${name}" is not in the participants list.`);
      }
    }
  }
}

function loadParticipants(file = PARTICIPANTS_FILE) {
  const config = readJson(file);
  checkParticipants(config);
  return config;
}

// The pairings are saved "scrambled" (Base64), so nobody reads them by accident while
// looking through the files. It is not security: anyone who tries can decode it.
function scramble(pairs) {
  return Buffer.from(JSON.stringify(pairs), 'utf8').toString('base64');
}

// Reads both kinds of file: "scrambled", or plain "pairs".
function readPairs(assignments) {
  if (typeof assignments?.scrambled !== 'string') return assignments?.pairs;
  try {
    return JSON.parse(Buffer.from(assignments.scrambled, 'base64').toString('utf8'));
  } catch {
    throw new Error('The scrambled pairings could not be read. The file may be damaged.');
  }
}

// Sibling rules apply in both directions.
function areSiblings(a, b, siblings) {
  return siblings.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

// Returns a list of problems. An empty list means the pairings follow every rule.
// `pairs` is an object of giver -> recipient.
function validatePairs(pairs, { participants, siblings }) {
  if (pairs === null || typeof pairs !== 'object' || Array.isArray(pairs)) {
    return ['"pairs" must be an object of giver -> recipient.'];
  }

  const errors = [];
  const total = participants.length;
  const givers = Object.keys(pairs);
  const recipients = Object.values(pairs);
  const uniqueRecipients = new Set(recipients);

  if (givers.length !== total) errors.push(`Expected ${total} givers, found ${givers.length}.`);
  if (uniqueRecipients.size !== total) {
    errors.push(`Expected ${total} different recipients, found ${uniqueRecipients.size}.`);
  }

  for (const name of participants) {
    if (!givers.includes(name)) errors.push(`${name} is not giving a gift.`);
    const count = recipients.filter((recipient) => recipient === name).length;
    if (count === 0) errors.push(`${name} is not getting a gift.`);
    if (count > 1) errors.push(`${name} is getting ${count} gifts.`);
  }

  for (const [giver, recipient] of Object.entries(pairs)) {
    if (!participants.includes(giver)) errors.push(`Giver "${giver}" is not in participants.json.`);
    if (!participants.includes(recipient)) errors.push(`Recipient "${recipient}" is not in participants.json.`);
    if (giver === recipient) errors.push(`${giver} is matched with themselves.`);
    if (areSiblings(giver, recipient, siblings)) errors.push(`${giver} is matched with their sibling ${recipient}.`);
  }

  return errors;
}

function main(args) {
  if (args.length > 1 || args[0]?.startsWith('-')) {
    throw new Error('Usage: node tools/validate-assignments.js [file]');
  }
  const config = loadParticipants();
  const file = args[0] ? path.resolve(args[0]) : assignmentsFile(config.year);
  const assignments = readJson(file);

  const errors = validatePairs(readPairs(assignments), config);
  if (assignments?.year !== config.year) {
    errors.unshift(`Year is ${assignments?.year}, but participants.json says ${config.year}.`);
  }

  if (errors.length > 0) {
    throw new Error(`Pairings FAILED the check:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }
  console.log(`Pairings passed: ${config.participants.length} givers, ${config.participants.length} recipients, no self, sibling, or duplicate matches.`);
}

module.exports = { areSiblings, assignmentsFile, checkParticipants, loadParticipants, readPairs, scramble, validatePairs };

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
