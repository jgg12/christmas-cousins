// Starts the site and moves between its four screens.

import { loadExchange } from './data.js';
import { makeElves } from './elves.js';
import { celebrate, clearCelebration, makeSnow } from './reveal.js';
import { makeCard, saveCard } from './share.js';
import { makeSlots } from './slots.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id);
const SCREENS = ['welcome', 'pick', 'slots', 'reveal'];
const testMode = new URLSearchParams(location.search).has('test');

let exchange;
let elves;
let slots;
let giver = null;
let card = null;   // a promise for the finished gift card picture

// ---------- Moving between screens ----------

function show(screen) {
  for (const name of SCREENS) $(name).hidden = name !== screen;
  scrollTo(0, 0);
  $(`${screen}-title`).focus({ preventScroll: true });
}

function enter(screen) {
  sound.stop();
  clearCelebration();
  slots.reset();
  if (screen === 'welcome') choose(null);
  if (screen === 'slots') slots.setUp(giver);
  show(screen);
  if (screen === 'reveal') openGift();
}

// Adds a step to the browser's history, so the phone's Back button works.
function goTo(screen) {
  history.pushState({ screen }, '');
  enter(screen);
}

addEventListener('popstate', (event) => {
  if (!exchange) return;
  const screen = event.state?.screen ?? 'welcome';
  const needsGiver = screen === 'slots' || screen === 'reveal';
  enter(needsGiver && !giver ? 'welcome' : screen);
});

// ---------- Who are you? ----------

function makePicture(name) {
  const picture = new Image(120, 150);
  picture.src = elves.get(name);
  picture.alt = '';
  return picture;
}

function choose(name) {
  giver = name;
  for (const button of $('cards').children) button.setAttribute('aria-pressed', button.dataset.name === name);
  for (const spot of document.querySelectorAll('[data-giver]')) spot.textContent = name ?? '';
  $('confirm').hidden = !name;
  if (name) {
    const strong = document.createElement('strong');
    strong.textContent = name;
    $('confirm-text').replaceChildren("You're ", strong, '?');
  } else {
    $('confirm-text').textContent = 'Tap your elf!';
  }
}

function makeCards() {
  $('cards').replaceChildren(...exchange.participants.map((name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.dataset.name = name;
    button.append(makePicture(name), name);
    button.addEventListener('click', () => choose(name));
    return button;
  }));
}

// ---------- Gift reveal ----------

// Made ahead of time, because phones only open the share sheet right after a tap.
function prepareCard() {
  const recipient = exchange.pairs[giver];
  card = makeCard({
    giver, recipient, testMode, year: exchange.year, giverElf: elves.get(giver), recipientElf: elves.get(recipient),
  });
  card.catch(() => {});   // reported when they tap Save
}

function openGift() {
  const recipient = exchange.pairs[giver];
  celebrate({ giver, recipient, elf: elves.get(recipient) });
  $('save-label').textContent = 'Save my gift card';
  prepareCard();
}

async function saveGiftCard() {
  const label = $('save-label');
  label.textContent = 'Getting it ready...';   // a quick tap can beat the picture by a second
  try {
    label.textContent = await saveCard(await card) ? 'Gift card ready!' : 'Save my gift card';
  } catch (error) {
    console.error(error);
    label.textContent = 'Oops! Try again';
    prepareCard();
  }
}

// ---------- Start ----------

function showMuted() {
  $('mute').setAttribute('aria-pressed', !sound.isMuted());
}

async function start() {
  showMuted();
  $('mute').addEventListener('click', () => {
    sound.unlock();
    sound.setMuted(!sound.isMuted());
    showMuted();
  });
  makeSnow();
  $('test-badge').hidden = !testMode;
  document.querySelector('.frame').classList.toggle('testing', testMode);

  try {
    exchange = await loadExchange({ testMode });
  } catch (error) {
    console.error(error);
    $('load-error').textContent = "Oh no, the elves can't find the list! Check your internet and refresh the page.";
    $('load-error').hidden = false;
    $('start').hidden = true;
    return;
  }

  elves = makeElves(exchange);
  slots = makeSlots(exchange, () => goTo('reveal'));
  for (const spot of document.querySelectorAll('[data-year]')) spot.textContent = exchange.year;
  for (const spot of document.querySelectorAll('[data-count]')) spot.textContent = exchange.participants.length;
  $('elf-row').replaceChildren(...exchange.participants.map(makePicture));
  makeCards();
  choose(null);
  history.replaceState({ screen: 'welcome' }, '');

  $('start').addEventListener('click', () => { sound.unlock(); goTo('pick'); });
  $('confirm').addEventListener('click', () => goTo('slots'));
  $('again').addEventListener('click', () => { goTo('slots'); slots.spin(); });
  $('save-card').addEventListener('click', saveGiftCard);
  for (const button of document.querySelectorAll('[data-back-to-start]')) button.addEventListener('click', () => goTo('welcome'));
}

start();
