// The celebration screen, plus the falling snow.

import * as sound from './sound.js';

const COLORS = ['#C8102E', '#1F6B3A', '#E8B33A', '#2A7A45', '#E01A3C'];
const random = (low, high) => low + Math.random() * (high - low);

// Confetti lands down the two sides, so it never covers the words.
function throwConfetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => {
    const piece = document.createElement('span');
    const size = random(6, 12);
    piece.style.cssText = `${i % 2 ? 'left' : 'right'}: ${random(-4, 34)}px; top: ${random(2, 62)}%; width: ${size}px; height: ${size * 2}px;`
      + `background: ${COLORS[i % COLORS.length]}; transform: rotate(${random(0, 360)}deg); animation-delay: ${random(0, 0.5)}s;`;
    return piece;
  });
  document.getElementById('confetti').replaceChildren(...pieces);
}

export function makeSnow() {
  for (const snow of document.querySelectorAll('.snow')) {
    for (let i = 0; i < 16; i += 1) {
      const flake = document.createElement('span');
      const size = random(5, 10);
      flake.className = 'flake';
      flake.style.cssText = `left: ${random(0, 96)}%; width: ${size}px; height: ${size}px; animation-duration: ${random(9, 16)}s; animation-delay: ${random(-16, 0)}s;`;
      snow.append(flake);
    }
  }
}

export function celebrate({ giver, recipient, elf }) {
  for (const spot of document.querySelectorAll('[data-recipient]')) spot.textContent = recipient;
  const picture = document.getElementById('reveal-elf');
  picture.src = elf;
  picture.alt = `${recipient}'s elf popping out of a gift box`;
  throwConfetti();
  sound.jingle();
  document.getElementById('announcer').textContent = `${giver}, you are giving a gift to ${recipient}.`;
}

export function clearCelebration() {
  document.getElementById('confetti').replaceChildren();
  document.getElementById('announcer').textContent = '';
}
