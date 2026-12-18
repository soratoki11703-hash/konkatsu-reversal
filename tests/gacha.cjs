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

// Observe Web Audio scheduling without needing an audio device or a browser.
const voices = new Set();
let contexts = 0;
class AudioNode {
  constructor(type) {
    this.type = type;
    this.Q = this.pan = {};
    this.frequency = this.gain = {
      setValueAtTime: value => { this.initial = value; },
      linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}
    };
  }
  connect(node) { return node; }
  disconnect() {}
  start(at) { this.at = at; voices.add(this); }
  stop(end) {
    if (end !== undefined) this.end = end;
    else { voices.delete(this); this.onended(); }
  }
}
context.window.AudioContext = class {
  constructor() { contexts++; this.currentTime = 0; this.sampleRate = 44100; }
  createBuffer() { return { getChannelData: () => new Float32Array(44100) }; }
  createOscillator() { return new AudioNode('sine'); }
  createBufferSource() { return new AudioNode('noise'); }
  createBiquadFilter() { return new AudioNode(); }
  createGain() { return new AudioNode(); }
};
reduce = false;
load();
assert.equal(contexts, 0);
const signatures = new Set();
for (const value of [7, 8, 12, 6, 1, 30, 4]) {
  click('fixed/f' + value);
  const spin = new Set(voices);
  const [[finish, delay]] = timers;
  assert.ok([...spin].some(v => v.type === 'noise' && Math.abs(v.at * 1000 - delay + 275) < 1));
  finish();
  const result = [...voices].filter(v => !spin.has(v));
  assert.ok(result.length && result.every(v => v.at >= 0 && v.end > v.at));
  signatures.add(JSON.stringify(result.map(v => [v.at, v.initial])));
  click('home');
  assert.equal(voices.size, 0);
}
assert.equal(signatures.size, 7);
assert.equal(contexts, 1);
click('fixed/f4');
click('reveal');
assert.equal(voices.size, 0);
click('fixed/f4');
click('sound');
assert.equal(voices.size, 0);
[...timers.keys()][0]();
assert.equal(voices.size, 0);
load();
click('fixed/f4');
assert.equal(voices.size, 0);
click('reveal');
click('sound');
assert.ok(voices.size);
context.document.hidden = true;
listeners.visibilitychange();
assert.equal(voices.size, 0);
console.log('OK — 開封音の同期、全7曲、スキップと非表示時の停止、消音の保存と解除');
