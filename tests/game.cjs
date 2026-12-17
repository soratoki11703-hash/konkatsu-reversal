const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Load the same browser scripts in the same scope as the game. No DOM needed.
const source = ['data.js', 'engine.js', 'anime.js']
  .map(name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8'))
  .join('\n');
const run = new Function('assert', 's', '"use strict";\n' + source + '\n(' + tests.toString() + ')()');
run(assert);

function tests() {
  function enroll(seed, g) {
    const s = initGame(seed, g);
    assert.equal(s.phase, 'drawn');
    shoot(s);
    assert.equal(s.phase, 'profile');
    assert.equal(tier(s), s.photo);
    return s;
  }

  // Version 1 saves store the portrait's array index, not its art ID.
  const ids = g => Array.from({length: 32}, (_, i) => g + String(i + 1).padStart(2, '0'));
  const men = ids('M');
  assert.deepEqual(castIds, [...men.slice(0, 2), ...ids('F'), ...men.slice(2)]);
  assert.equal(new Set(castNames).size, 64);
  for (const [id, name, rank, caption] of castData) {
    assert.ok(name && RANK.includes(rank) && caption.trim(), id);
  }

  // Fixed seeds keep this distribution check reproducible. S cannot be promoted.
  const draws = 50000, weights = [2, 2, 3, 3, 3, 2, 2];
  const originalSlots = weights.flatMap((weight, i) => Array(weight).fill(i));
  const seenCards = new Set();
  const counts = weights.map(() => 0), eligible = [0, 0], promoted = [0, 0];
  for (let seed = 0; seed < draws; seed++) {
    const g = seed % 2 ? 'm' : 'f';
    const s = enroll(seed, g);
    const [id, name, rank] = castData[s.player.cast];
    assert.equal(id[0].toLowerCase(), g);
    assert.equal(s.player.name, name);
    assert.equal(RANK[s.birth], rank, id);
    assert.equal(s.birth, pick(prng(seed), originalSlots), '抽選順が変化 seed ' + seed);
    seenCards.add(id);
    counts[s.birth]++;
    assert.ok(s.photo === s.birth || s.photo === s.birth + 1);
    if (s.birth === MAX_TIER) continue;
    const group = Number(s.player.quirk === 4);
    eligible[group]++;
    promoted[group] += s.photo - s.birth;
  }
  weights.forEach((weight, i) => assert.ok(Math.abs(counts[i] / draws - weight / 17) < .01, RANK[i]));
  [0.1, 0.2].forEach((rate, i) => assert.ok(Math.abs(promoted[i] / eligible[i] - rate) < .02, '撮影 ' + rate));
  assert.equal(seenCards.size, 64);
  for (const g of ['f', 'm']) {
    const cards = castData.filter(([id]) => id[0].toLowerCase() === g);
    assert.deepEqual(RANK.map(r => cards.filter(row => row[2] === r).length), [4, 4, 5, 6, 5, 4, 4]);
    const lowest = new Set();
    for (let seed = 0; seed < 500; seed++) {
      const s = initGame(seed, g, true);
      assert.equal(s.birth, 0);
      lowest.add(castIds[s.player.cast]);
    }
    assert.deepEqual(lowest, new Set(cards.filter(row => row[2] === 'F').map(row => row[0])));

    // Before card ranks, seed 1088 assigned F to either of the two S title cards.
    const [cast, name] = g === 'f' ? [22, 'セナ'] : [52, '隼人'];
    assert.equal(castNames[cast], name);
    assert.equal(RANK[castRanks[cast]], 'S');
    const old = enroll(1088, g);
    assert.equal(old.birth, 0);
    assert.notEqual(old.player.cast, cast);
    Object.assign(old.player, {cast, name});
    adjust(old, 18, '会話');
    const replay = replayGame(old, false);
    assert.deepEqual(replay.player, old.player);
    assert.notEqual(replay.player, old.player);
    assert.equal(tier(replay), 0);
    assert.equal(replay.phase, 'drawn');
    assert.deepEqual(replayGame(old, true), initGame(1088, g === 'f' ? 'm' : 'f'));
  }

  // A second click must not shoot again. Preserve a peak lost within one date.
  const history = enroll(7349, 'f');
  shoot(history);
  adjust(history, 8, '会話 3手目');
  adjust(history, -5, '会話 4手目');
  assert.deepEqual(history.tierHistory.map(e => e.tier), [0, 0, 1, 0]);
  assert.equal(history.peak, 1);

  // The reward is set at the start of a date. An early promotion must not
  // make later answers worth less than the same answers in reverse order.
  function firstDate(start, turns = 3) {
    const s = enroll(7349, 'f');
    adjust(s, start * TIER_STEP, 'start');
    board(s);
    s.selected = [0, 1, 2];
    meetings(s);
    s.want = s.meet.slice();
    sendReplies(s);
    beginDate(s, active(s)[0].id, 0);
    s.phase = 'talk';
    if (turns === 4) s.date.cards.push({...s.date.cards[0]});
    return s;
  }
  function turn(s, right = true) {
    const d = s.date, card = d.cards[d.step], before = s.score;
    answer(s, right ? card.aim : card.bad);
    const {points} = d.feedback;
    assert.equal(s.score - before, points);
    answer(s, card.aim);
    assert.equal(s.score - before, points, 'no points for a second tap');
    proceed(s);
    return points;
  }
  for (let rank = 0; rank <= MAX_TIER; rank++) {
    const s = firstDate(rank);
    const expected = rank < 3 ? [6, 7, 7] : rank === MAX_TIER ? [4, 3, 0] : [4, 5, 5];
    assert.deepEqual(s.date.cards.map(() => turn(s)), expected);
    assert.equal(s.phase, 'recap');
    if (rank < 3) {
      for (let miss = 0; miss < 3; miss++) {
        const mixed = firstDate(rank);
        mixed.date.cards.forEach((_, i) => turn(mixed, i !== miss));
        assert.equal(tier(mixed), rank + 1, 'two hits earn a promotion');
      }
    }
  }
  const legacy = firstDate(0, 4);
  assert.deepEqual([turn(legacy), turn(legacy), turn(legacy)], [3, 4, 4]);
  assert.equal(legacy.phase, 'talk');
  const resumed = JSON.parse(JSON.stringify(legacy));
  assert.equal(turn(resumed), 4);
  assert.equal(resumed.phase, 'recap');
  afterDate(resumed);
  beginDate(resumed, resumed.focus, 0);
  assert.equal(resumed.date.cards.length, 3);
  resumed.phase = 'talk';
  const critical = resumed.date.cards.findIndex(t => t.kind === 'critical');
  assert.deepEqual(resumed.date.cards.map(() => turn(resumed)), critical ? [6, 13, 7] : [12, 7, 7]);

  // Count one extra date if the minimum number has been met but affection is short.
  for (const [status, day, goal] of [['dating', 130, 45], ['steady', 170, 75]]) {
    const exclusive = status === 'steady' ? 4 : 0;
    for (const [extra, heart, phase] of [[0, goal - 1, 'hub'], [1, goal - 1, 'end'], [10, goal, 'hub']]) {
      const s = enroll(7349, 'm');
      s.day = day + extra;
      s.people = [{status, dates: 3 + exclusive, exclusive, heart, hGoal: 45, trust: 80, tGoal: 45, guard: 10}];
      hub(s);
      assert.equal(s.phase, phase, status + ' day ' + s.day);
    }
  }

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
        assert.equal(s.tierHistory.at(-1).tier, tier(s));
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
    const start = enroll(7349, g);
    assert.equal(start.birth, 0);
    assert.equal(start.photo, 0);
    const win = play(start, true);
    assert.equal(start.day, 78);
    assert.equal(start.stats.dates, 7);
    assert.equal(start.stats.turns, 21);
    assert.equal(start.stats.hits, 21);
    assert.deepEqual(win.ranks, ['D', 'B', 'A', 'S', 'S', 'S', 'S']);
    assert.deepEqual(win.moves, g === 'f'
      ? ['211', '333', '211', '111', '331', '323', '322']
      : ['321', '121', '312', '113', '221', '312', '111']);
    const loss = play(enroll(7349, g), false);
    assert.deepEqual(loss.moves.slice(0, 2), g === 'f' ? ['322', '112'] : ['232', '312']);
    assert.deepEqual(loss.ranks.slice(0, 2), ['F', 'F']);
    const top = enroll(4, g);
    assert.equal(top.birth, 6);
    const fall = play(top, false);
    assert.deepEqual(fall.moves.slice(0, 4), g === 'f'
      ? ['133', '312', '323', '221']
      : ['221', '312', '112', '222']);
    assert.deepEqual(fall.ranks.slice(0, 4), ['A', 'D', 'E', 'F']);

    for (let seed = 1; seed <= 50; seed++) {
      const s = enroll(seed, g), seen = [];
      for (let wave = 0; wave < 6; wave++) {
        board(s);
        const faces = s.people.map(p => p.cast);
        seen.push(...faces);
        assert.equal(new Set(faces).size, faces.length);
        for (const p of s.people) {
          assert.equal(p.name, castNames[p.cast]);
          assert.equal(RANK[p.rank], castData[p.cast][2], p.name);
          assert.ok(face(p).includes('studio-' + castIds[p.cast]));
        }
      }
      assert.equal(new Set(seen.slice(0, 32)).size, 32, '全員の紹介前に同じ人物が再登場');
    }

    let low = 0, high = 0;
    for (let seed = 1; seed <= 100000 && (low < 500 || high < 500); seed++) {
      const s = enroll(seed, g);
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
  console.log('OK — 64人の初期ランク、旧セーブの再挑戦、下克上1,000件、ガチャと撮影50,000件、日数とティア推移、固定ルート、逆転・転落計2,000件、紹介600一覧');
}
