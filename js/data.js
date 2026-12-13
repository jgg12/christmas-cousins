// Loads the cousins and their approved pairings. The site only ever looks the
// answer up here. Nothing on the site draws or changes a pairing.

async function loadJson(path) {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response.json();
}

// A pairings file holds either "pairs" (plain) or "scrambled" (the same thing,
// Base64-encoded, so nobody reads it by accident). Scrambling is not security.
export function readPairs(file) {
  if (file.pairs) return file.pairs;
  const bytes = Uint8Array.from(atob(file.scrambled), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

// Everyone this cousin could possibly get: not themselves and not a sibling.
export function eligibleFor(giver, { participants, siblings }) {
  return participants.filter((name) => name !== giver
    && !siblings.some((pair) => pair.includes(giver) && pair.includes(name)));
}

// Made-up pairings for test mode: everyone gives to the cousin a few places down
// the list. Always the same, and nothing to do with the real draw.
export function fakePairs(config) {
  const { participants } = config;
  for (let shift = 1; shift < participants.length; shift += 1) {
    const pairs = Object.fromEntries(participants.map((name, i) => [name, participants[(i + shift) % participants.length]]));
    if (participants.every((name) => eligibleFor(name, config).includes(pairs[name]))) return pairs;
  }
  throw new Error('No fake pairings fit the sibling rules.');
}

export async function loadExchange({ testMode }) {
  const config = await loadJson('data/participants.json');
  const pairs = testMode ? fakePairs(config) : readPairs(await loadJson(`data/${config.year}/assignments.json`));
  if (!config.participants.every((name) => eligibleFor(name, config).includes(pairs[name]))) {
    throw new Error('The pairings file does not match the cousin list.');
  }
  return { ...config, pairs };
}
