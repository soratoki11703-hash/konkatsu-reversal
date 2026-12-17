const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Load the same browser scripts in the same scope as the game. No DOM needed.
const source = ['data.js', 'engine.js', 'anime.js']
  .map(name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8'))
  .join('\n');
const run = new Function('assert', '"use strict";\n' + source + '\n(' + tests.toString() + ')()');
run(assert);

function tests() {
  function play(s, good) {
    const ranks = [];
    const moves = [];
    for (let count = 0; count < 100 && s.phase !== 'end'; count++) {
      if (s.phase === 'profile' || !active(s).length) {
        board(s);
        s.selected = s.people.slice(0, 3).map(c => c.id);
        meetings(s);
        s.want = s.meet.slice();
        sendReplies(s);
        hub(s);
        continue;
      }
      if (s.phase === 'propose') {
        commit(s);
        if (s.review) commit(s);
        assert.equal(s.phase, 'engaged');
        finish(s, true, 'win');
        break;
      }

      const c = active(s)[0];
      if (!steady(c) && ready(c)) {
        exclusive(s, c.id);
        hub(s);
        continue;
      }
      beginDate(s, c.id, 0);
      assert.equal(s.phase, 'intro');
      s.phase = 'talk';
      let order = '';
      for (const card of s.date.cards) {
        const choice = good ? card.aim : card.bad;
        order += card.order.indexOf(choice) + 1;
        answer(s, choice);
        proceed(s);
      }
      moves.push(order);
      ranks.push(RANK[tier(s)]);
      afterDate(s);
      assert.ok(s.cash >= 0 && s.day <= 180);
    }
    assert.equal(s.phase, 'end');
    assert.equal(s.won, good, 'seed ' + s.seed);
    assert.equal(RANK[tier(s)], good ? 'S' : 'F', 'seed ' + s.seed);
    return { ranks, moves };
  }

  for (const g of ['f', 'm']) {
    const start = initGame(7349, g);
    assert.equal(start.birth, 0);
    assert.equal(start.photo, 0);
    const win = play(start, true);
    assert.equal(start.day, 78);
    assert.equal(start.stats.hits, 28);
    assert.deepEqual(win.moves, g === 'f'
      ? ['1112', '1321', '2111', '2111', '2111', '2233', '2212']
      : ['1223', '3122', '3122', '3132', '1331', '1112', '1112']);
    const loss = play(initGame(7349, g), false);
    assert.deepEqual(loss.moves.slice(0, 2), g === 'f' ? ['3323', '2212'] : ['3331', '1213']);
    const top = initGame(4, g);
    assert.equal(top.birth, 6);
    assert.deepEqual(play(top, false).ranks.slice(0, 3), ['B', 'E', 'F']);

    for (let seed = 1; seed <= 50; seed++) {
      const s = initGame(seed, g);
      for (let wave = 0; wave < 4; wave++) {
        board(s);
        const faces = s.people.map(p => casting({ ...p, scene: s.seed }));
        for (const key of ['shape', 'eye', 'hair', 'fringe', 'dye', 'iris']) {
          assert.equal(new Set(faces.map(f => f[key])).size, faces.length, key);
        }
        assert.deepEqual(faces[0], casting({ ...s.people[0], scene: s.seed }));
      }
    }

    let low = 0, high = 0;
    for (let seed = 1; seed <= 100000 && (low < 500 || high < 500); seed++) {
      const s = initGame(seed, g);
      if (s.photo === 0 && low < 500) {
        play(s, true);
        low++;
      } else if (s.birth === 6 && high < 500) {
        play(s, false);
        high++;
      }
    }
    assert.equal(low, 500);
    assert.equal(high, 500);
  }
  console.log('OK — 攻略メモの固定ルート、逆転・転落計2,000件、顔の組み合わせ400一覧');
}
