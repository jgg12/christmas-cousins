// The slot machine. It is told who the recipient is and only animates to that name.
// It never picks anyone.

import { eligibleFor } from './data.js';
import { hatColor } from './elves.js';
import * as sound from './sound.js';

const SPIN_SECONDS = 6;
const PAUSE_SECONDS = 1;
const FULL_LOOPS = 8;                     // times the whole list rolls past first
const EASING = [0.12, 0.6, 0.18, 1];      // fast start, slow stop

const $ = (id) => document.getElementById(id);
const wait = (seconds) => new Promise((resolve) => { setTimeout(resolve, seconds * 1000); });

// When each name rolls into the window, in seconds. Follows the reel's own easing
// curve so the ticks match what you see.
export function tickTimes(rows, seconds = SPIN_SECONDS) {
  const [x1, y1, x2, y2] = EASING;
  const curve = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return Array.from({ length: rows }, (_, i) => {
    const goal = (i + 0.5) / rows;
    let low = 0;
    let high = 1;
    for (let step = 0; step < 25; step += 1) {
      const middle = (low + high) / 2;
      if (curve(middle, y1, y2) < goal) low = middle; else high = middle;
    }
    return seconds * curve(low, x1, x2);
  });
}

export function makeSlots(exchange, onStop) {
  const { participants } = exchange;
  const strip = $('to-strip');
  const buttons = [$('spin'), $('lever')];
  let names = [];
  let target = 0;
  let spinNumber = 0;   // goes up on every spin or cancel, so an old spin knows to give up
  let animation = null;

  function makeRow(name) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<svg viewBox="0 0 26 16" width="30" height="18"><path d="M2 14Q10-4 22 3L19 14Z" fill="${hatColor(participants.indexOf(name))}"/><circle cx="22" cy="3" r="2.6" fill="#E8B33A"/></svg>`;
    row.append(name);
    return row;
  }

  function makeBulbs() {
    const add = (across, down) => {
      const bulb = document.createElement('span');
      bulb.className = 'bulb';
      bulb.style.left = `calc(5px + (100% - 22px) * ${across})`;
      bulb.style.top = `calc(5px + (100% - 22px) * ${down})`;
      $('bulbs').append(bulb);
    };
    // Clockwise, skipping the rounded corners.
    const top = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
    const side = [0.12, 0.23, 0.34, 0.45, 0.56, 0.67, 0.78, 0.89];
    top.forEach((at) => add(at, 0));
    side.forEach((at) => add(1, at));
    top.toReversed().forEach((at) => add(at, 1));
    side.toReversed().forEach((at) => add(0, at));
  }

  function setSpinning(spinning) {
    $('machine').classList.toggle('spinning', spinning);
  }

  // Stops any spin and empties the To reel.
  function reset() {
    spinNumber += 1;
    animation?.cancel();
    animation = null;
    sound.stop();
    strip.replaceChildren();
    strip.style.transform = '';
    strip.classList.remove('fade-in');
    setSpinning(false);
    buttons.forEach((button) => { button.disabled = false; });
    $('spin').textContent = 'Spin!';
    $('spin-status').textContent = 'Tap Spin or pull the lever!';
  }

  function setUp(giver) {
    reset();
    $('from-strip').replaceChildren(makeRow(giver));
    const eligible = eligibleFor(giver, exchange);
    target = FULL_LOOPS * eligible.length + eligible.indexOf(exchange.pairs[giver]);
    // One extra loop, so there is always a name below the winner.
    names = Array.from({ length: FULL_LOOPS + 2 }, () => eligible).flat();
  }

  async function spin() {
    if (buttons[0].disabled) return;
    reset();
    const thisSpin = spinNumber;
    buttons.forEach((button) => { button.disabled = true; });
    $('spin').textContent = 'Spinning...';
    $('spin-status').textContent = 'Here we go...';
    sound.unlock();

    strip.replaceChildren(...names.map(makeRow));
    const end = `translateY(${-target * strip.firstChild.offsetHeight}px)`;
    strip.style.transform = end;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      strip.classList.add('fade-in');
      await wait(0.6);
    } else {
      setSpinning(true);
      sound.ticks(tickTimes(target));
      animation = strip.animate([{ transform: 'translateY(0)' }, { transform: end }], {
        duration: SPIN_SECONDS * 1000,
        easing: `cubic-bezier(${EASING})`,
      });
      await animation.finished.catch(() => {});   // rejects when reset() cancels it
    }
    if (thisSpin !== spinNumber) return;

    setSpinning(false);
    sound.ding();
    $('spin').textContent = 'Opening your gift...';
    $('spin-status').textContent = 'Ding ding! The reels have stopped.';
    await wait(PAUSE_SECONDS);
    if (thisSpin === spinNumber) onStop();
  }

  makeBulbs();
  buttons.forEach((button) => button.addEventListener('click', spin));
  return { setUp, spin, reset };
}
