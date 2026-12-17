// Exercise the draw lifecycle using the real scripts from the built HTML.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
const listeners = {}, timers = new Map(), storage = new Map();
const dialog = { open: false, showModal() { this.open = true; }, close() { this.open = false; } };
const stage = { insertAdjacentHTML(_, text) { this.innerHTML += text; } };
const elements = { stage, dialog, head: {} };
const box = { classList: new Set(), focus() {} };
const body = { classList: new Set() };
let reduce = false, seed = 4, rolls = 0;
const context = {
  document: {
    body, contains: () => true, getElementById: id => elements[id], querySelector: () => box,
    addEventListener: (key, fn) => { listeners[key] = fn; }
  },
  window: { scrollTo() {}, matchMedia: () => ({ matches: reduce }) },
  localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
  crypto: { getRandomValues(a) { rolls++; a[0] = seed; return a; } },
  setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
  clearTimeout(fn) { timers.delete(fn); }
};
const click = a => listeners.click({ target: { closest: () => ({ dataset: { a } }) } });
const save = () => JSON.parse(storage.get('konkatsu-reversal:1run'));
const load = () => vm.runInNewContext(script, { ...context });

load();
let delay = 0;
for (const [level, value] of [7, 8, 12, 6, 1, 30, 4].entries()) {
  seed = value;
  click('new/f');
  if (level) {
    assert.equal(dialog.open, true);
    click('start/f');
  }
  assert.equal(dialog.open, false);
  click('draw/f');
  click('draw/f');
  assert.equal(rolls, level + 1);
  const initial = save();
  assert.equal(initial.birth, level);
  assert.ok(stage.innerHTML.includes('draw-show rarity-' + level));
  assert.equal(timers.size, 1);
  const [[finish, time]] = timers;
  assert.ok(time > delay);
  delay = time;
  if (level % 2) click('reveal');
  else finish();
  assert.equal(timers.size, 0);
  assert.equal(body.className, 'drawn');
  assert.ok(stage.innerHTML.includes('fortune rarity-' + level));
  assert.deepEqual(save(), initial);
  click('home');
}

// A reload before the animation finishes should resume directly on the same card.
click('new/m');
click('start/m');
click('draw/m');
const pending = save();
timers.clear();
load();
click('resume');
assert.equal(body.className, 'drawn');
assert.deepEqual(save(), pending);
assert.equal(timers.size, 0);
click('home');
reduce = true;
click('new/f');
click('start/f');
click('draw/f');
assert.equal(timers.size, 0);
assert.equal(body.className, 'drawn');
console.log('OK — 全7ティア、連打、スキップ、再開、上書き確認、視差効果の軽減');
