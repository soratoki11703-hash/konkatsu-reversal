const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = ['data.js', 'engine.js']
  .map(name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8'))
  .join('\n');
new Function('assert', '"use strict";\n' + source + '\n(' + tests.toString() + ')()')(assert);

function tests() {
  const clone = s => JSON.parse(JSON.stringify(s));
  const rolls = ({cast, name, rank, age, height, job, salary, hobby, ...rest}) => rest;
  for (const g of ['m', 'f']) {
    const opposite = pools[g === 'm' ? 'f' : 'm'];
    for (const cast of pools[g]) {
      const near = initGame(cast, g);
      assert.equal(near.ageMode, 'near');
      Object.assign(near.player, {cast, name:castNames[cast], ...profileFor(cast)});
      shoot(near);
      const wide = clone(near);
      wide.ageMode = 'all';
      const reenter = clone(near);
      let last = [];
      for(const mode of ['near','near','all','near','all','all']){
        reenter.ageMode = mode;
        board(reenter);
        const choices = reenter.people.map(c=>c.cast);
        assert.ok(choices.length >= 3);
        assert.equal(new Set(choices).size, choices.length);
        assert.ok(!choices.some(i=>last.includes(i)), 'immediate reintroduction '+castIds[cast]);
        if(mode==='near')assert.ok(reenter.people.every(c=>Math.abs(c.age-reenter.player.age)<=10));
        reenter.selected = reenter.people.slice(0,3).map(c=>c.id);
        last = choices.slice(0,3);
        meetings(reenter);
        sendReplies(reenter);
        hub(reenter);
      }
      assert.equal(replayGame(wide, false).ageMode, 'all');
      assert.equal(replayGame(wide, true).ageMode, 'all');
      const gap = c => Math.abs(c.age - near.player.age);
      const gaps = opposite.map(i => gap(profileFor(i))).sort((a,b) => a - b);
      const closeCount = gaps.filter(d => d <= 5).length;
      assert.ok(closeCount >= 3, castIds[cast]+' needs more matches within five years');
      assert.ok(gaps[5] <= 10, castIds[cast]+' needs six options before exclusions');
      const close = [], all = [];
      for (let wave = 0; wave <= MAX_TIER; wave++) {
        // Increasing rank can change the number of incoming applications.
        near.score = wide.score = wave * TIER_STEP;
        const saved = syncProfiles(clone(near));
        if (!wave) delete saved.ageMode;
        board(saved);
        board(near);
        board(wide);
        const people = near.people;
        assert.deepEqual(saved.people, people);
        assert.deepEqual(people.map(rolls), wide.people.slice(0, people.length).map(rolls));
        assert.equal(people.filter(c => c.inbound).length, near.incoming);
        assert.equal(new Set(people.map(c => c.cast)).size, people.length);
        assert.ok(people.every(c => c.g !== g));
        assert.ok(people.slice(0, 3).every(c => gap(c) <= 5));
        const limit = gaps[wide.people.length - 1] <= 8 ? 8 : 10;
        assert.equal(people.length, Math.min(wide.people.length, gaps.filter(d => d <= limit).length));
        assert.ok(people.every(c => gap(c) <= limit), castIds[cast]);
        close.push(...people.filter(c => gap(c) <= 5).map(c => c.cast));
        all.push(...wide.people.map(c => c.cast));
      }
      // Each group cycles only after everyone in that group has had a turn.
      assert.equal(new Set(close.slice(0, closeCount)).size, closeCount);
      assert.deepEqual(all.slice(0, opposite.length), shuffle(prng(near.seed + 715), opposite));
    }

    // A pre-update save has a total count rather than queues for both modes.
    const legacy = initGame(42,g);
    shoot(legacy);
    delete legacy.ageMode;
    legacy.introduced = 23;
    legacy.wave = 3;
    board(legacy);
    assert.equal(legacy.ageMode, 'near');
    legacy.ageMode = 'all';
    board(legacy);
    assert.equal(legacy.people[0].cast, shuffle(prng(legacy.seed + 715), opposite)[23]);

    // Switching between waves resumes the previous position in each mode.
    const mixed = initGame(91, g);
    shoot(mixed);
    const separate = {near:clone(mixed), all:clone(mixed)};
    separate.all.ageMode = 'all';
    for (let wave = 0; wave < 12; wave++) {
      mixed.ageMode = wave % 2 ? 'all' : 'near';
      const single = separate[mixed.ageMode];
      single.wave = mixed.wave; // Same wave seed for applications and traits.
      board(single);
      board(mixed);
      assert.deepEqual(mixed.people, single.people);
    }
    const replay = replayGame(mixed, false);
    const fresh = initGame(91, g);
    fresh.ageMode = 'all';
    assert.deepEqual(replay, fresh);

    // Even an age outside today's catalogue can still advance to a meeting.
    const old = initGame(20, g);
    old.player.age = 75;
    shoot(old);
    board(old);
    old.selected = old.people.slice(0, 3).map(c => c.id);
    meetings(old);
    assert.equal(old.phase, 'meet');
  }
  console.log('Age matching, saved introductions and full-deck order OK');
}
