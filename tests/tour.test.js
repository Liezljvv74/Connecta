import { test } from 'node:test';
import assert from 'node:assert/strict';
import { needsTour, runTour, CARDS } from '../js/tour.js';
import { installApp, shouldOfferBar } from '../js/install.js';
import { emptyData } from '../js/core/model.js';

// Answers each card with the next value and records which buttons were offered.
const answers = (...values) => {
  const seen = [];
  return { seen, show: async (html, buttons) => { seen.push(buttons.map(b => b.label)); return { value: values.shift() }; } };
};

test('the tour is offered only to a new user who has not closed it', () => {
  const state = emptyData();
  assert.ok(needsTour(state));
  state.settings.tourSeen = true;
  assert.ok(!needsTour(state));
  state.settings.tourSeen = false;
  state.me.firstName = 'Jane';
  assert.ok(!needsTour(state));
});

test('Next and Back move through the cards and Done ends it', async () => {
  const { seen, show } = answers(1, -1, ...CARDS.map(() => 1));
  await runTour(show, false);
  assert.equal(seen.length, CARDS.length + 2);
  assert.deepEqual(seen[0], ['Skip tour', 'Next']);
  assert.deepEqual(seen.at(-1), ['Skip tour', 'Back', 'Done']);
});

test('Skip tour (and the Escape or back key) closes it at once', async () => {
  for (const value of [0, null]) {
    const { seen, show } = answers(value);
    await runTour(show, false);
    assert.equal(seen.length, 1);
  }
});

test('in a browser the tour ends with Install Connecta, and skipping leaves an install button', async () => {
  const calls = [];
  const install = async () => calls.push('install');
  const bar = () => calls.push('bar');

  const all = answers(...CARDS.map(() => 1));
  await runTour(all.show, true, install, bar);
  assert.deepEqual(all.seen.at(-1), ['Skip tour', 'Back', 'Install Connecta']);
  await runTour(answers(0).show, true, install, bar);
  assert.deepEqual(calls, ['install', 'bar']);

  await runTour(answers(0).show, false, install, bar); // installed app: nothing extra
  assert.equal(calls.length, 2);
});

test('an iPad that calls itself a Mac gets the Safari steps', async () => {
  let html;
  await installApp(async h => { html = h; }, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5);
  assert.match(html, /Add to Home Screen/);
});

test('the install bar is offered in a browser until it has been dismissed', () => {
  const store = value => ({ getItem: () => value });
  assert.ok(shouldOfferBar(true, store(null)));
  assert.ok(!shouldOfferBar(true, store('1')));
  assert.ok(!shouldOfferBar(false, store(null)));
});
