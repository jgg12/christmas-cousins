// Every sound is made in code, so there are no audio files.
// Phones only allow sound after a tap, so unlock() must run inside one.

const STORAGE_KEY = 'christmas-cousins-muted';
let audio = null;
let volume = null;   // turned to 0 when muted
let playing = null;  // everything from the current moment, so stop() can cut it off
let muted = readMuted();

// Storage can be blocked in private browsing. Sound just starts on in that case.
function readMuted() {
  try { return localStorage.getItem(STORAGE_KEY) === 'yes'; } catch { return false; }
}

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  if (volume) volume.gain.value = muted ? 0 : 1;
  try { localStorage.setItem(STORAGE_KEY, muted ? 'yes' : 'no'); } catch { /* not remembered */ }
}

export function unlock() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    volume = audio.createGain();
    volume.gain.value = muted ? 0 : 1;
    volume.connect(audio.destination);
  }
  audio.resume().catch(() => {});
}

export function stop() {
  playing?.disconnect();
  playing = null;
}

// Starts a fresh group of sounds and returns when it begins.
function begin() {
  stop();
  if (!audio) return null;
  playing = audio.createGain();
  playing.connect(volume);
  return audio.currentTime + 0.03;
}

function tone(at, pitch, seconds, loudness, shape) {
  const note = audio.createOscillator();
  const fade = audio.createGain();
  note.type = shape;
  note.frequency.value = pitch;
  fade.gain.setValueAtTime(loudness, at);
  fade.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  note.connect(fade).connect(playing);
  note.start(at);
  note.stop(at + seconds + 0.05);
}

// One tick for each name that rolls past, at the times the reel gives us.
export function ticks(times) {
  const start = begin();
  if (start === null) return;
  for (const time of times) tone(start + time, 1400, 0.03, 0.06, 'square');
}

export function ding() {
  const start = begin();
  if (start === null) return;
  tone(start, 1319, 0.4, 0.18, 'triangle');
  tone(start + 0.27, 1760, 0.6, 0.18, 'triangle');
}

// The start of the "Jingle Bells" chorus (1857, public domain). Each note is [pitch, beats].
export function jingle() {
  const start = begin();
  if (start === null) return;
  const [C, D, E, G] = [523, 587, 659, 784];
  const beat = 0.2;
  let at = start;
  for (const [pitch, beats] of [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 3]]) {
    tone(at, pitch, beat * beats * 0.9, 0.16, 'triangle');
    tone(at, pitch * 2, beat * beats * 0.6, 0.04, 'sine');
    at += beat * beats;
  }
}
