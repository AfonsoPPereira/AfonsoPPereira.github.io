// Shows the main idea of the site: payments keep arriving while the ledger is off, and the totals still match.
// Without this script the page shows the final state.
const AMOUNTS = [120, 45, 310, 80, 95, 240, 150, 200]; // The sum is demo.total in texts.yml.
const FAILS_AFTER = 2;

const demo = document.querySelector('.demo');
const wire = demo.querySelector('.wire');
const status = demo.querySelector('.status');
const button = demo.querySelector('button');
const money = new Intl.NumberFormat(document.documentElement.lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The last word of the title falls and gets up with the ledger.
const title = document.querySelector('h1');
const [, start, last] = title.textContent.match(/^(.*\s)(\S+)$/s);
const word = document.createElement('span');
word.textContent = last;
title.replaceChildren(start, word);

let accepted = 0;
let booked = 0;
let queue = [];
let playing = false;

const draw = () => {
  demo.querySelector('.accepted').textContent = money.format(accepted);
  demo.querySelector('.booked').textContent = money.format(booked);
  queue.forEach(({ dot }, place) => dot.style.setProperty('--at', 88 - place * 12));
};

const show = (state) => {
  demo.dataset.state = state;
  status.textContent = status.dataset[state];
};

const accept = (amount) => {
  const dot = document.createElement('span');
  wire.append(dot);
  dot.getBoundingClientRect(); // Starts the movement from the left.
  queue.push({ amount, dot });
  accepted += amount;
  draw();
};

const book = () => {
  const { amount, dot } = queue.shift();
  dot.classList.add('done');
  setTimeout(() => dot.remove(), 400);
  booked += amount;
  draw();
};

const play = async () => {
  if (playing) return;
  playing = true;
  button.setAttribute('aria-disabled', 'true');
  accepted = booked = 0;
  show('on');
  draw();

  for (const [index, amount] of AMOUNTS.entries()) {
    if (index === FAILS_AFTER) show('off');
    accept(amount);
    await wait(320);
    if (index < FAILS_AFTER) book();
  }
  show('back');
  while (queue.length) {
    await wait(220);
    book();
  }
  show('match');

  button.removeAttribute('aria-disabled');
  playing = false;
};

button.addEventListener('click', () => {
  status.setAttribute('aria-live', 'polite'); // Only when asked for, not when the page opens.
  play();
});
button.hidden = false;

// Plays by itself once, when it is first seen.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.7 });
  observer.observe(demo);
}
