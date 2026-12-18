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
  function enroll(seed, g, mode = 'near') {
    const s = mode === 'sample' ? sampleGame(seed, g) : initGame(seed, g);
    if (mode === 'all') s.ageMode = 'all';
    assert.equal(s.ageMode, mode === 'sample' ? 'all' : mode);
    assert.equal(s.phase, 'drawn');
    shoot(s);
    assert.equal(s.phase, 'profile');
    assert.equal(tier(s), s.photo);
    return s;
  }

  // Version 1 saves store the portrait's array index, not its art ID.
  const ids = g => Array.from({length: 36}, (_, i) => g + String(i + 1).padStart(2, '0'));
  const men = ids('M'), women = ids('F');
  assert.deepEqual(castIds, [...men.slice(0, 2), ...women.slice(0, 32), ...men.slice(2, 32),
    ...men.slice(32), ...women.slice(32)]);
  assert.equal(new Set(castNames).size, 72);
  assert.deepEqual(Object.keys(castProfiles).sort(), [...castIds].sort());
  assert.deepEqual(Object.keys(interviews).sort(), [...castIds].sort());
  function checkProfile(person) {
    const id = castIds[person.cast];
    assert.equal(person.name, castNames[person.cast]);
    assert.deepEqual([person.age, person.height, person.job, person.salary, ...person.hobby], castProfiles[id], id);
  }
  for (const [id, row] of Object.entries(castProfiles)) {
    const [age, height, job, salary, hobby, intro] = row;
    assert.ok(Number.isInteger(age) && age >= 20 && height > 0, id);
    assert.ok(Number.isInteger(salary) && salary >= (id[0] === 'M' ? 450 : 350), id);
    assert.ok(job && hobby && intro, id);
  }
  const floors = [0, 56, 61, 69, 74, 79, 84];
  assert.deepEqual(rankFloors, floors);
  assert.deepEqual(ratingLimits, {M:[12,6,17,15,22,18,10], F:[15,3,12,20,16,22,12]});
  assert.deepEqual(Object.keys(grooming).sort(), [...castIds].sort());
  for (const [cast, [id, name, photo, caption]] of castData.entries()) {
    const [life, talk, note] = interviews[id], [clean, groomingNote] = grooming[id];
    assert.ok(name && caption.trim() && note.trim() && groomingNote.trim(), id);
    const a = assessments[cast], max = ratingLimits[id[0]];
    assert.equal(a.gender, id[0]);
    assert.deepEqual([a.clean, a.groomingNote, a.note], [clean, groomingNote, note]);
    assert.equal(a.parts.length, 7);
    assert.ok(a.parts.every((v,i) => Number.isInteger(v) && v >= 0 && v <= max[i]), id);
    assert.deepEqual(a.parts.slice(3), [photo/20,clean/16,talk/25,life/25].map((v,i)=>Math.round(v*max[i+3])));
    const [age,height,income,picture,prep,conversation,household] = a.parts;
    assert.equal(a.profile, age + height + income + picture);
    assert.equal(a.meeting, prep + conversation + household);
    assert.equal(a.total, a.profile + a.meeting);
    assert.equal(a.rank, floors.findLastIndex(min=>min<=a.total), id);
    assert.equal(castRanks[cast], a.rank, id);
    assert.equal(a.groupSize, 36);
    assert.equal(a.position, 1+pools[id[0].toLowerCase()].filter(i=>assessments[i].total>a.total).length);
    const after = preparedRating({player:{cast}});
    assert.equal(after.profile, a.profile);
    assert.equal(after.meeting-a.meeting, after.parts[4]-prep);
    assert.equal(after.meeting>a.meeting, clean<16);
  }
  floors.forEach((floor,i)=>{
    if(i)assert.equal(rankForScore(floor-1),i-1);
    assert.equal(rankForScore(floor),i);
  });
  for(const gender of ['M','F']){
    const evaluate = change => evaluateProfile({gender,age:30,height:gender==='M'?172:161,salary:1500,
      photo:20,life:25,talk:25,clean:16,...change});
    assert.equal(evaluate({}).total,100);
    assert.ok(evaluate({age:45}).profile<50);
    assert.ok(evaluate({height:gender==='M'?166:152}).profile<50);
    assert.ok(evaluate({salary:600}).profile<50);
    assert.ok(evaluate({talk:10}).meeting<50);
    assert.equal(evaluate({clean:0}).profile,50);
    assert.equal(evaluate({clean:0}).meeting,50-ratingLimits[gender][4]);
    if(gender==='M'){
      assert.equal(evaluate({height:188}).total,100);
      assert.equal(evaluate({salary:1200}).total,100);
      assert.ok(evaluate({clean:0}).rank<5);
    }
  }
  const engineer = assessments[castIds.indexOf('M33')];
  assert.deepEqual(engineer.parts, [10,4,17,6,22,16,9]);
  assert.deepEqual([engineer.total, RANK[engineer.rank],engineer.position], [84,'S',7]);
  const busy = assessments[castIds.indexOf('M24')];
  assert.deepEqual([busy.profile,busy.meeting,busy.total,RANK[busy.rank]],[46,20,66,'D']);
  for (const [g,seeds] of [['m',[109,36,10,30]],['f',[10,36,30,175]]]) {
    assert.deepEqual(seeds.map(seed=>castIds[sampleGame(seed,g).player.cast]),
      [33,34,35,36].map(i=>g.toUpperCase()+i));
  }
  // Replay the same encounter. Grooming can change the other person's
  // decision but never their identity, the invitations, or earlier activity.
  const before = enroll(136,'m'), after = {...structuredClone(before),prepared:true};
  assert.equal(castIds[before.player.cast],'M24');
  assert.ok(applicationLevel(before)>applicationLevel(enroll(109,'m')));
  for (const s of [before,after]) board(s);
  assert.deepEqual(before.people,after.people);
  assert.equal(before.incoming,3);
  for (const s of [before,after]){
    s.selected = [0,1,2];
    meetings(s);
    s.want=s.selected.slice();
    sendReplies(s);
  }
  assert.equal(before.people[0].name,'瑠璃');
  assert.deepEqual([before.people[0].status,before.people[0].prepFeedback],['no','missed']);
  assert.deepEqual([after.people[0].status,after.people[0].prepFeedback],['dating','helped']);
  assert.equal(before.score,after.score);
  assert.deepEqual(syncProfiles(structuredClone(after)),after);
  assert.equal(replayGame(after,false).prepared,undefined);
  // A single invitation guarantees a meeting, not a second date.
  const one = enroll(7349,'f','sample');
  board(one);
  one.selected = [0];
  one.people[0].yesRoll = 99;
  meetings(one);
  assert.equal(one.people[0].status,'met');
  assert.equal(one.people[0].wants,false);
  // The same introductions should respond to the player's current rank.
  // Invitations are guaranteed meetings. Mutual consent is still required to date.
  let previous = -1;
  for (let level = 0; level <= MAX_TIER; level++) {
    let invitations = 0;
    for (let seed = 0; seed < 300; seed++) {
      const s = enroll(seed, 'm');
      s.score = level * TIER_STEP;
      board(s);
      const invited = s.people.filter(c => c.inbound);
      assert.equal(invited.length, s.incoming);
      invitations += invited.length;
      const picks = [...invited, ...s.people.filter(c => !c.inbound)].slice(0,3);
      s.selected = picks.map(c => c.id);
      meetings(s);
      assert.ok(picks.every(c => !c.inbound || c.status === 'met'));
    }
    assert.ok(invitations > previous);
    previous = invitations;
  }

  // Fixed seeds keep this distribution check reproducible. S cannot be promoted.
  const draws = 50000, weights = [2, 2, 3, 3, 3, 2, 2];
  const originalSlots = weights.flatMap((weight, i) => Array(weight).fill(i));
  const seenCards = new Set();
  const counts = weights.map(() => 0), eligible = [0, 0], promoted = [0, 0];
  for (let seed = 0; seed < draws; seed++) {
    const g = seed % 2 ? 'm' : 'f';
    const s = enroll(seed, g);
    const [id, name] = castData[s.player.cast];
    assert.equal(id[0].toLowerCase(), g);
    assert.equal(s.player.name, name);
    checkProfile(s.player);
    assert.equal(s.birth, castRanks[s.player.cast], id);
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
  assert.equal(seenCards.size, 72);
  const partners = new Set();
  for (const g of ['m','f']) {
    const s = enroll(7349, g, 'sample');
    assert.deepEqual([castIds[s.player.cast], s.player.salary, s.fund],
      g === 'm' ? ['M20', 460, 230000] : ['F10', 420, 210000]);
    assert.deepEqual(replayGame(s, false), sampleGame(7349, g));
    assert.deepEqual(replayGame(s, true), sampleGame(7349, g === 'm' ? 'f' : 'm'));
    for(let i=0; i<6; i++) {
      board(s);
      for(const c of s.people) {
        checkProfile(c);
        partners.add(castIds[c.cast]);
      }
      if (i === 0) {
        // Both queues used to have only 32 people. Retain the exact order
        // and existing board, adding the four new portraits once at the end.
        const legacy = JSON.parse(JSON.stringify(s));
        const extras = pools[g === 'm' ? 'f' : 'm'].slice(32);
        for (const [mode, deck] of Object.entries(legacy.introDecks)) {
          legacy.introDecks[mode] = deck.filter(cast => !extras.includes(cast));
          assert.equal(legacy.introDecks[mode].length, 32);
        }
        const expected = JSON.parse(JSON.stringify(legacy));
        for (const deck of Object.values(expected.introDecks)) deck.push(...extras);
        legacy.people[0].rank = (legacy.people[0].rank + 1) % RANK.length;
        assert.deepEqual(syncProfiles(legacy), expected);
        assert.deepEqual(syncProfiles(legacy), expected);
      }
    }
    // Upgrading a saved roster must not reroll identity, progress or balances.
    const old = JSON.parse(JSON.stringify(s));
    for(const p of [old.player, ...old.people]) {
      Object.assign(p, {age:27, height:177, job:'旧職業', salary:240, hobby:['昔','旧データ']});
    }
    delete old.player.hobby;
    assert.deepEqual(syncProfiles(old), s);
    assert.deepEqual(syncProfiles(old), s);
    checkProfile(replayGame(old, false).player);
  }
  assert.equal(partners.size, 72);
  const anonymous = {player:{age:31, salary:370}, people:[{name:'旧版',height:170}]};
  const untouched = JSON.parse(JSON.stringify(anonymous));
  assert.deepEqual(syncProfiles(anonymous), untouched);
  for (const g of ['f', 'm']) {
    const cards = pools[g];
    assert.deepEqual(RANK.map((_, r) => cards.filter(i => castRanks[i] === r).length),
      g === 'm' ? [3, 2, 6, 3, 8, 7, 7] : [3, 2, 2, 9, 10, 4, 6]);
    const lowest = new Set();
    for (let seed = 0; seed < 500; seed++) {
      const s = initGame(seed, g, true);
      assert.equal(s.birth, 0);
      lowest.add(castIds[s.player.cast]);
    }
    assert.deepEqual(lowest, new Set(cards.filter(i => castRanks[i] === 0).map(i => castIds[i])));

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
  const history = enroll(7349, 'f', 'sample');
  shoot(history);
  adjust(history, 8, '会話 3手目');
  adjust(history, -5, '会話 4手目');
  assert.deepEqual(history.tierHistory.map(e => e.tier), [0, 0, 1, 0]);
  assert.equal(history.peak, 1);

  // The reward is set at the start of a date. An early promotion must not
  // make later answers worth less than the same answers in reverse order.
  function firstDate(start, turns = 3, gender = 'f') {
    const s = enroll(7349, gender, 'sample');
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

  // A short playthrough still has seven dates and six memories. Only the
  // first and third steady dates elapse automatically, with no player answers.
  const restore = s => JSON.parse(JSON.stringify(s));
  // Reproduce the examples in the walkthrough with the actual button numbers.
  const cafe = firstDate(0, 3, 'm');
  function choose(button, s = cafe) {
    const d = s.date;
    answer(s, d.cards[d.step].order[button - 1]);
    return d.feedback;
  }
  function advance(buttons) {
    for (const button of buttons) {
      assert.ok(choose(button).hit);
      proceed(cafe);
    }
    if (cafe.phase === 'recap') {
      afterDate(cafe);
      beginDate(cafe, cafe.focus, 0);
      cafe.phase = 'talk';
    }
  }
  advance([3, 5, 4]);
  assert.equal(choose(5, restore(cafe)).points, 12); // Let the other person finish.
  assert.equal(choose(2, restore(cafe)).points, 8);  // Offer an honest alternative.
  advance([5, 3, 2]);
  advance([5]);
  assert.equal(cafe.day, 38);
  assert.equal(choose(2, restore(cafe)).points, 9);  // Give them space.
  assert.equal(choose(4, restore(cafe)).points, 7);
  const rushed = choose(5);
  assert.equal(rushed.poor, true);
  assert.equal(rushed.points, -3);
  const { guard, trust } = current(cafe);
  assert.ok(repair(cafe));
  assert.equal(repair(cafe), false);
  assert.deepEqual([current(cafe).guard, current(cafe).trust], [guard - 5, trust + 4]);

  function completeDate(s) {
    beginDate(s, s.focus, 0);
    assert.equal(s.phase, 'intro');
    assert.equal(s.autoStory, undefined);
    s.phase = 'talk';
    s.date.cards.forEach(() => turn(s));
    assert.equal(s.phase, 'recap');
  }
  for (const gender of ['f', 'm']) {
    const s = firstDate(0, 3, gender);
    s.date.cards.forEach(() => turn(s));
    afterDate(s);
    completeDate(s);
    const tooEarly = restore(s);
    exclusive(s, s.focus, true);
    assert.deepEqual(s, tooEarly, 'two dates cannot start an exclusive relationship');
    afterDate(s);
    completeDate(s);
    assert.equal(s.day, 38);
    assert.equal(ready(current(s)), true);

    const late = restore(s);
    late.day = 141;
    exclusive(late, late.focus, true);
    assert.equal(late.phase, 'recap');
    assert.equal(late.day, 141);
    assert.equal(current(late).status, 'dating');
    const lastChance = restore(s);
    lastChance.day = 140;
    exclusive(lastChance, lastChance.focus, true);
    hub(lastChance);
    completeDate(lastChance);
    afterDate(lastChance);
    completeDate(lastChance);
    afterDate(lastChance);
    assert.equal(lastChance.day, 180);
    assert.equal(lastChance.phase, 'propose');

    const manual = restore(s);
    delete manual.autoDates;
    delete manual.stats.autoDates;
    exclusive(manual, manual.focus);
    hub(manual);
    for (let i = 1; i <= 4; i++) {
      completeDate(manual);
      afterDate(manual);
      assert.equal(manual.day, 38 + i * 10);
      assert.equal(manual.autoStory, undefined);
    }
    assert.equal(manual.stats.turns, 21);
    assert.equal(manual.phase, 'propose');

    const score = s.score, c = current(s);
    c.guard = 8;
    const {heart, trust} = c;
    exclusive(s, c.id, true);
    assert.equal(s.phase, 'exclusive');
    assert.equal(s.autoDates, true);
    assert.deepEqual([s.autoStory.from, s.autoStory.to, c.last, s.day], [38, 48, 48, 48]);
    assert.deepEqual([c.heart, c.trust, c.guard], [heart + 4, trust + 4, 5]);
    assert.equal(s.score, score);
    assert.equal(s.stats.turns, 9);
    assert.equal(s.stats.autoDates, 1);
    assert.equal(s.autoStory.topic, c.topics[2]);
    assert.ok(s.events.at(-1).body.includes(visibleWish(c, s.autoStory.topic)));
    const saved = restore(s);
    exclusive(s, c.id, true);
    afterDate(s);
    assert.deepEqual(s, saved);
    const declined = restore(saved);
    split(declined, current(declined), 'お別れ');
    assert.equal(declined.autoStory, undefined);
    assert.equal(declined.autoDates, false);

    hub(saved);
    completeDate(saved);
    const scoreBefore = saved.score;
    afterDate(saved);
    const partner = current(saved);
    assert.deepEqual([saved.autoStory.from, saved.autoStory.to, partner.last, saved.day], [58, 68, 68, 68]);
    assert.equal(saved.autoStory.topic, partner.topics[4]);
    assert.equal(saved.stats.autoDates, 2);
    assert.equal(saved.score, scoreBefore);
    const secondSave = restore(saved);
    afterDate(saved);
    assert.deepEqual(saved, secondSave);
    completeDate(saved);
    afterDate(saved);
    assert.equal(saved.phase, 'propose');
    assert.deepEqual([saved.day, saved.stats.dates, partner.dates, partner.exclusive], [78, 7, 7, 4]);
    assert.equal(saved.cash, manual.cash);
    assert.equal(saved.spent, manual.spent);
    assert.deepEqual(partner.clues, partner.topics);
    assert.deepEqual([saved.stats.turns, saved.stats.hits, saved.stats.attempts, partner.promises], [15, 15, 4, 4]);
  }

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

  function play(s, good, auto = false) {
    const ranks = [], moves = [], days = [], guards = [], partners = [];
    for (let count = 0; count < 100 && s.phase !== 'end'; count++) {
      if (s.phase === 'profile' || !active(s).length) {
        board(s);
        s.selected = s.people.slice(0, 3).map(c => c.id);
        meetings(s);
        s.want = s.meet.filter(id => byId(s, id).status === 'met');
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
        assert.equal(c.dates, 3);
        assert.equal(s.day, 38);
        exclusive(s, c.id, auto);
        hub(s);
        continue;
      }
      beginDate(s, c.id, 0);
      assert.equal(s.phase, 'intro');
      s.phase = 'talk';
      let order = '';
      for (const card of s.date.cards) {
        const choice = good ? card.aim : card.bad;
        assert.ok(card.order.includes(choice));
        order += card.order.indexOf(choice) + 1;
        const before = s.score;
        answer(s, choice);
        assert.equal(s.date.feedback.hit, good);
        assert.equal(s.date.feedback.poor, !good);
        // A difficult conversation doubles positive points, never the penalty.
        if (!good) assert.equal(s.score, Math.max(0, before - (s.date.before < 3 ? 2 : 3)));
        assert.equal(s.tierHistory.at(-1).tier, tier(s));
        proceed(s);
      }
      moves.push(order);
      ranks.push(RANK[tier(s)]);
      days.push(s.day);
      guards.push(c.guard);
      partners.push(c.name);
      afterDate(s);
      assert.ok(s.cash >= 0 && s.day <= 180);
    }
    assert.equal(s.phase, 'end');
    assert.equal(s.won, good, 'seed ' + s.seed);
    assert.equal(RANK[tier(s)], good ? 'S' : 'F', 'seed ' + s.seed);
    if (good) {
      assert.deepEqual([s.day, s.stats.dates, s.stats.turns, s.stats.hits],
        auto ? [78, 7, 15, 15] : [78, 7, 21, 21]);
    }
    return { ranks, moves, days, guards, partners };
  }

  for (const g of ['f', 'm']) {
    const start = enroll(7349, g, 'sample');
    assert.equal(start.birth, 0);
    assert.equal(start.photo, 0);
    const win = play(start, true);
    assert.equal(start.spent, g === 'f' ? 20000 : 21800);
    assert.deepEqual(win.days, [18, 28, 38, 48, 58, 68, 78]);
    assert.deepEqual(win.ranks, ['D', 'B', 'A', 'S', 'S', 'S', 'S']);
    assert.deepEqual(win.moves, g === 'f'
      ? ['223', '434', '221', '122', '141', '254', '235']
      : ['354', '532', '525', '122', '435', '335', '141']);
    const auto = play(enroll(7349, g, 'sample'), true, true);
    assert.deepEqual(auto.days, [18, 28, 38, 58, 78]);
    assert.deepEqual(auto.ranks, ['D', 'B', 'A', 'S', 'S']);
    assert.deepEqual(auto.moves, g === 'f'
      ? ['223', '434', '221', '353', '235']
      : ['354', '532', '525', '141', '141']);
    const loss = play(enroll(7349, g, 'sample'), false);
    assert.deepEqual(loss.moves.slice(0, 3), g === 'f' ? ['434', '241', '353'] : ['231', '343', '351']);
    assert.deepEqual(loss.ranks.slice(0, 3), ['F', 'F', 'F']);
    assert.deepEqual(loss.guards.slice(0, 3), g === 'f' ? [38, 70, 100] : [39, 66, 96]);
    assert.deepEqual(loss.partners.slice(0, 3), Array(3).fill(g === 'f' ? '博' : '緑'));
    assert.notEqual(loss.partners[3], loss.partners[2]);
    const top = enroll(4, g, 'sample');
    assert.equal(castIds[top.player.cast], g === 'm' ? 'M18' : 'F21');
    assert.equal(top.birth, 6);
    const fall = play(top, false);
    const untilF = fall.ranks.indexOf('F') + 1;
    assert.deepEqual(fall.moves.slice(0, untilF), g === 'f'
      ? ['441', '335', '125', '553', '543', '445']
      : ['135', '421', '344', '242', '245', '133', '322']);
    assert.deepEqual(fall.ranks.slice(0, untilF), g === 'f'
      ? ['A', 'B', 'C', 'D', 'E', 'F']
      : ['A', 'B', 'C', 'D', 'D', 'E', 'F']);
    assert.equal(fall.days[untilF - 1], g === 'f' ? 68 : 85);
    assert.deepEqual(fall.partners.slice(0, untilF), g === 'f'
      ? ['英司', '英司', '英司', '隼人', '隼人', '隼人']
      : ['葵', '葵', '葵', '夏美', '夏美', '夏美', '環']);

    for (let seed = 1; seed <= 50; seed++) {
      const s = enroll(seed, g, 'all'), seen = [];
      for (let wave = 0; wave < 6; wave++) {
        board(s);
        const faces = s.people.map(p => p.cast);
        seen.push(...faces);
        assert.equal(new Set(faces).size, faces.length);
        for (const p of s.people) {
          assert.equal(p.name, castNames[p.cast]);
          assert.equal(p.rank, castRanks[p.cast], p.name);
          assert.ok(face(p).includes('studio-' + castIds[p.cast]));
        }
      }
      assert.equal(new Set(seen.slice(0, 36)).size, 36, '全員の紹介前に同じ人物が再登場');
    }

    let low = 0, high = 0;
    for (let seed = 1; seed <= 100000 && (low < 500 || high < 500); seed++) {
      const s = enroll(seed, g);
      if (s.photo === 0 && low < 500) {
        play(restore(s), true, true);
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
  console.log('OK — 72人の総合評価とランク境界、旧セーブの再挑戦と紹介順、下克上1,000件、ガチャと撮影50,000件、固定ルート、最短3回で真剣交際、F→Sはおまかせ15問・手動21問で各1,000件、S→Fは1,000件、紹介600一覧');
}
