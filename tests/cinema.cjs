// Deterministic clock and image loading. Exercise the real character and camera code.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const finite = (...args) => assert.ok(args.every(Number.isFinite), 'Invalid coordinates: ' + args);
let depth = 0;
const gradient = (...args) => { finite(...args); return { addColorStop() {} }; };
const ctx = {
  save() { depth++; }, restore() { assert.ok(--depth >= 0); },
  translate: finite, rotate: finite, scale: finite, transform: finite, ellipse: finite,
  createLinearGradient: gradient, createRadialGradient: gradient, fillRect: finite,
  beginPath() {}, clip() {}, fill() {}, stroke() {}, fillText() {}, drawImage() {}
};
const canvas = () => ({ width: 720, height: 1280, getContext: () => ctx });
const film = {
  open: false, clientWidth: 360, clientHeight: 640, querySelector: canvas,
  showModal() { this.open = true; }, close() { this.open = false; },
  replaceChildren() {}, setAttribute() {}
};
let reduced = false, image, frame;
const cues = [];
const game = {
  filmPlates: ['confession', 'proposal', 'chapel', 'return'],
  Path2D: class { constructor(d) { assert.doesNotMatch(d, /NaN|Infinity|undefined/); } },
  Image: class { constructor() { image = this; } },
  document: { createElement: canvas }, window: { matchMedia: () => ({ matches: reduced }) },
  devicePixelRatio: 3, $: () => film, btn: () => '', esc: text => text,
  requestAnimationFrame(fn) { assert.ok(!frame); return frame = fn; },
  cancelAnimationFrame(fn) { if (fn === frame) frame = null; },
  scoreCinema: night => cues.push(night), sound: key => cues.push(key), stopSounds() {}
};
const source = ['data', 'engine', 'casting', 'gift', 'actors', 'scenery', 'cinema']
  .map(name => fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8')).join('\n');
const { castIds, animeCast, filmBlocking, paintAnime, playCinema, finishCinema } =
  vm.runInNewContext('"use strict";\n' + source +
    '\n({castIds, animeCast, filmBlocking, paintAnime, playCinema, finishCinema})', game);

assert.equal(castIds.length, 64);
assert.deepEqual(Object.keys(animeCast).sort(), [...castIds].sort());
for (const night of [false, true]) {
  const stage = canvas(), plate = {};
  const actors = g => castIds.filter(id => id.startsWith(g)).map(id => animeCast[id]);
  const men = actors('M'), women = actors('F');
  for (let i = 0; i < 8 * 24; i++) {
    const t = i / 24, options = { ring: i % 5, plan: i % 4 };
    const scene = filmBlocking(night, t, options);
    finite(scene.x, scene.y, scene.width, scene.height);
    assert.ok(scene.width > 0 && scene.height > 0);
    for (const actor of [scene.m, scene.w]) {
      finite(actor.x, actor.y);
      for (const wrist of [actor.front, actor.back]) {
        finite(...wrist.slice(0, 3));
        assert.equal(wrist.length, 4);
        assert.equal(typeof wrist[3], 'string');
      }
    }
    paintAnime(stage, plate, men[i % 32], women[i % 32], night, t, options);
    assert.equal(depth, 0, 'Unbalanced canvas save/restore at ' + t);
  }
}

const tick = ms => { const next = frame; frame = null; next(ms); };
const man = { name: '隼人', cast: castIds.indexOf('M21'), g: 'm' };
const woman = { name: 'セナ', cast: castIds.indexOf('F21'), g: 'f' };
game.s = { phase: 'exclusive', day: 52, autoStory: { from: 38 }, player: woman,
  people: [{ ...man, id: 1 }], focus: 1 };
const before = structuredClone(game.s);
playCinema();
assert.match(film.innerHTML, /38日目/);
assert.equal(image.src, 'confession');
const stale = image;
finishCinema(); // Skip before the first picture loads, then replay.
playCinema(true);
stale.onload();
stale.onerror();
assert.ok(film.open && !frame);
image.onload();
tick(3100);
tick(11099);
assert.ok(film.open);
tick(11100);
assert.ok(!film.open && !frame);
assert.deepEqual(cues, [false]);
assert.deepEqual(game.s, before);

Object.assign(game.s, { phase: 'engaged', player: man, people: [{ ...woman, id: 1 }], ring: 3 });
for (const [plan, location] of ['return', 'proposal', 'proposal', 'chapel'].entries()) {
  game.s.plan = plan;
  const saved = structuredClone(game.s);
  playCinema();
  assert.equal(image.src, location);
  assert.match(film.innerHTML, /52日目/);
  image.onload();
  tick(500);
  tick(4300);
  assert.equal(cues.pop(), true);
  film.oncancel({ preventDefault() {} });
  assert.ok(!film.open && !frame);
  assert.deepEqual(game.s, saved);
}

playCinema();
image.onerror();
assert.ok(!film.open && !frame);
reduced = true;
playCinema();
assert.ok(!film.open && !frame);
playCinema(true);
image.onload();
tick(0);
assert.ok(film.open && !frame); // One still, no looping clock or score.
assert.deepEqual(cues, [false, 'ring']);
finishCinema();
console.log('Cinema: all 64 cast members, 384 frames, plans, timing, skip, replay and reduced motion passed.');
