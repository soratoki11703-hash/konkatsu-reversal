const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = ['data.js', 'engine.js', 'anime.js']
  .map(name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8'))
  .join('\n');
new Function('assert', '"use strict";\n' + source + '\n(' + tests.toString() + ')()')(assert);

function tests() {
  // Decode only the text shown to the player, using the game's dialogue catalogue.
  // The expected answer must not depend on the scoring key (card.aim).
  const catalogue = [...casual, ...tension, ...life];
  const lines = new Set();
  for (const row of catalogue) {
    assert.equal(row.length, 11, row[0]);
    assert.ok(row.every(v => v.trim() && !/undefined|null/.test(v)), row[0]);
    const choices = row.slice(1, 6);
    assert.equal(new Set(choices).size, 5, row[0]);
    for (const line of row.slice(6)) lines.add(line);
  }
  assert.equal(lines.size, 275);
  assert.equal(spoken('実は私も。', 'm'), '実は僕も。');
  assert.equal(spoken('実は私も。', 'f'), '実は私も。');
  const intent = new Map(cue.flatMap((group, i) => group.map(text => [text, i])));
  assert.equal(intent.size, cue.flat().length);
  const wishes = new Map(memories.map(([topic, q, answers, clues]) =>
    [q, { topic, answer: new Map(clues.map((text, i) => [text, answers[i]])) }]));
  function predict(question, clue, memo, choices, dialogues) {
    const memory = wishes.get(question);
    let reply;
    if (memory) {
      assert.ok(clue.includes(memory.topic));
      reply = memory.answer.get(memo.get(memory.topic));
    } else {
      reply = dialogues.get(question).choices[intent.get(clue)];
    }
    assert.ok(reply && choices.includes(reply), question + ' / ' + clue);
    return choices.indexOf(reply);
  }

  function setup(seed, gender) {
    const s = initGame(seed, gender);
    shoot(s);
    board(s);
    s.selected = s.people.slice(0, 3).map(p => p.id);
    meetings(s);
    s.want = s.meet.filter(id => byId(s, id).status === 'met');
    sendReplies(s);
    hub(s);
    return s;
  }

  // A cue drives the face. A memory question must look the same for all answers.
  const faces = new Set();
  const allowed = [
    ['quiet', 'sigh', 'unsure', 'relief'], ['curious', 'eager', 'tilt'], ['blush', 'tender', 'fond'],
    ['unsure', 'quiet', 'sigh', 'relief', 'fond', 'tender', 'blush'],
    ['curious', 'tilt', 'unsure', 'relief', 'fond', 'quiet', 'tender']
  ];
  assert.deepEqual(cue.map(group => group.length), [18, 18, 18, 9, 9]);
  assert.equal(faceForCue.size, intent.size);
  for (const [text, aim] of intent) {
    const card = {kind: 'casual', cue: text, aim};
    const name = expressionFor(card, null, 0);
    assert.equal(name, faceForCue.get(text), text);
    assert.ok(allowed[aim].includes(name), text);
    faces.add(name);
  }

  function checkFeedback(state, card, choice) {
    const d = state.date, f = d.feedback;
    assert.equal(f.a, choice);
    const words = [f.result, f.reply, f.why];
    if (!f.mem || !f.hit) words.push(f.thought);
    for (const text of words) {
      assert.ok(typeof text === 'string' && text.trim() && !/undefined|null|NaN/.test(text), card.vals[0]);
    }
    assert.equal(f.delta.length, 3);
    assert.ok([...f.delta, f.points, ...state.stats.types].every(Number.isFinite));
    assert.ok(!(f.hit && f.poor));
    const name = expressionFor(card, f, d.combo);
    assert.ok(expressions[name][5], name);
    faces.add(name);
    return f;
  }

  // Try every button on independent saves of a real deal. The prediction run
  // below always proceeds on the original, using only the visible question.
  const sampled = new Set();
  function tryAlternatives(s, t) {
    const memory = t.kind === 'memory';
    const key = JSON.stringify([t.vals[0], t.aim, s.player.g]);
    if (sampled.has(key)) return;
    sampled.add(key);
    if (!memory) {
      assert.equal(new Set([t.aim, t.also, t.bad]).size, 3);
      assert.ok(t.order.includes(t.also) && t.order.includes(t.bad));
    }
    let hits = 0, partials = 0;
    for (const a of t.order) {
      const state = JSON.parse(JSON.stringify(s));
      answer(state, a);
      const f = checkFeedback(state, t, a);
      if (a === t.aim || (!memory && a === t.also)) {
        assert.equal(f.hit, true, t.vals[a + 1]);
        if (!memory) assert.equal(f.reply, t.lines[a]);
      }
      if (!memory && a === t.bad) assert.equal(f.poor, true, t.vals[a + 1]);
      if (memory && a === 3) assert.ok(!f.hit && !f.poor, t.vals[a + 1]);
      if (f.hit) hits++;
      else if (!f.poor) {
        partials++;
        const atCap = s.score === (MAX_TIER + 1) * TIER_STEP - 1;
        assert.ok(atCap ? f.points === 0 : f.points > 0, t.vals[a + 1]);
      }
    }
    assert.equal(hits, memory ? 1 : 2);
    assert.ok(partials >= 1);
  }

  assert.equal(TALKS_PER_DATE, 3);
  const topicOrders = new Set(), specialTurns = new Set();
  const counts = n => Array(n).fill(0);
  const positions = {4: counts(4), 5: counts(5)};
  const turnPositions = {4: seq(3).map(() => counts(4)), 5: seq(3).map(() => counts(5))};
  const afterButton = {
    '5→5': seq(5).map(() => counts(5)),
    '5→4': seq(5).map(() => counts(4)),
    '4→5': seq(4).map(() => counts(5))
  };
  const intents = counts(5);
  const tensionTurns = new Set(), sequences = new Set();
  for (const gender of ['f', 'm']) {
    const partner = gender === 'f' ? 'm' : 'f';
    const tensionQuestions = new Set(tension.map(row => spoken(row[0], partner)));
    const dialogues = new Map(catalogue.map(row => [spoken(row[0], partner), {
      choices: row.slice(1, 6).map(text => spoken(text, gender)),
      reactions: row.slice(6).map(text => spoken(text, partner))
    }]));
    assert.equal(dialogues.size, 55);
    for (let seed = 1; seed <= 1000; seed++) {
      const s = setup(seed, gender), c = active(s)[0];
      let previousButton = null, previousWidth;
      // Continue after marriage becomes possible to exercise deck refills.
      for (let date = 0; date < 17; date++) {
        if (!steady(c) && ready(c)) {
          exclusive(s, c.id);
          hub(s);
        }
        const previous = s.date?.cards || [];
        beginDate(s, c.id, 0);
        assert.equal(s.phase, 'intro');
        const { cards, fresh } = s.date;
        assert.equal(cards.length, TALKS_PER_DATE);
        assert.equal(new Set([...previous, ...cards].map(t => t.vals[0])).size, previous.length + cards.length);
        assert.equal(new Set(cards.map(t => t.cue)).size, cards.length);
        assert.notEqual(previous.at(-1)?.cue, cards[0].cue);
        // A tension question may also carry the critical badge. Identify it by its text.
        assert.equal(cards.filter(t => tensionQuestions.has(t.vals[0])).length, 1);
        assert.equal(cards.filter(t => t.kind === 'critical').length, date ? 1 : 0);
        assert.equal(cards.filter(t => t.kind === 'memory').length, fresh < 0 ? 0 : 1);
        const critical = cards.findIndex(t => t.kind === 'critical') + 1;
        const memory = cards.findIndex(t => t.kind === 'memory') + 1;
        if (date) assert.ok(critical <= 2);
        if (fresh >= 0) assert.ok(memory >= 2);
        if (critical && memory) {
          assert.ok(critical < memory);
          specialTurns.add(critical + '→' + memory);
        }
        const memo = new Map(c.clues.map(i => [memories[i][0], visibleWish(c, i)]));
        s.phase = 'talk';
        let sequence = '';
        for (const t of cards) {
          if (t.kind === 'memory') assert.equal(expressionFor(t, null, s.date.combo), 'recall');
          faces.add(expressionFor(t, null, s.date.combo));
          const turn = s.date.step;
          const [question, ...answers] = t.vals;
          const width = t.kind === 'memory' ? 4 : 5;
          const choices = t.order.map(i => answers[i]);
          assert.equal(answers.length, width);
          assert.equal(choices.length, width);
          assert.equal(new Set(choices).size, width);
          assert.ok(choices.every(v => v && v.trim()));
          if (tensionQuestions.has(question)) tensionTurns.add(turn);
          if (!wishes.has(question)) {
            assert.ok(intent.has(t.cue), t.cue);
            intents[intent.get(t.cue)]++;
            assert.deepEqual(answers, dialogues.get(question).choices);
            assert.deepEqual(t.lines, dialogues.get(question).reactions);
          }
          const button = predict(question, t.cue, memo, choices, dialogues);
          positions[width][button]++;
          turnPositions[width][turn][button]++;
          if (previousButton !== null) afterButton[previousWidth + '→' + width][previousButton][button]++;
          previousButton = button;
          previousWidth = width;
          sequence += width + ':' + button + ',';
          tryAlternatives(s, t);
          answer(s, t.order[button]);
          const feedback = checkFeedback(s, t, t.order[button]);
          assert.equal(feedback.hit, true, question);
          const name = expressionFor(t, s.date.feedback, s.date.combo);
          if (t.kind === 'memory') assert.equal(name, 'promise');
          else if (s.date.combo >= 3) assert.equal(name, 'delighted');
          proceed(s);
        }
        sequences.add(sequence);
        afterDate(s);
        if (s.phase === 'propose' && date < 16) hub(s);
      }
      assert.equal(s.phase, 'propose');
      assert.equal(s.stats.hits, 17 * TALKS_PER_DATE);
      assert.equal(s.stats.mem, 6);
      assert.deepEqual(c.clues.slice(0, 2).sort(), [0, 1]);
      assert.deepEqual(c.clues.slice(2).sort(), [2, 3, 4, 5]);
      topicOrders.add(c.clues.join(''));
    }
  }
  assert.equal(sampled.size, (55 * 5 + 6 * 3) * 2);
  assert.equal(faces.size, 19);
  assert.deepEqual(faces, new Set(Object.keys(expressions)));
  const designs = new Set();
  for (const name of faces) {
    const svg = expressionBubble(name);
    assert.ok(svg.includes('aria-label="' + expressions[name][0] + '"'), name);
    assert.ok(!svg.includes('undefined'), name);
    designs.add(svg.slice(svg.indexOf('</title>'))); // Ignore labels when comparing artwork.
  }
  assert.equal(designs.size, faces.size);
  assert.equal(topicOrders.size, 2 * 24);
  assert.deepEqual(specialTurns, new Set(['1→2', '1→3', '2→3']));
  assert.equal(tensionTurns.size, TALKS_PER_DATE);
  // Three ordinary turns, or one memory on turn two or three.
  assert.equal(sequences.size, 5 ** 3 + 2 * 5 * 4 * 5);
  const sum = row => row.reduce((a, b) => a + b, 0);
  assert.equal(sum(positions[5]), 90000);
  assert.equal(sum(positions[4]), 12000);
  assert.equal(sum(intents), 90000);
  assert.ok(intents.every(n => n > 0));
  assert.equal(sum(turnPositions[4][0]), 0);
  // Uniform marginals alone would also accept a repeating button cycle.
  for (const row of [...turnPositions[5], ...turnPositions[4].slice(1), ...Object.values(afterButton).flat()]) {
    const total = sum(row), p = 1 / row.length;
    assert.ok(total > 0);
    const tolerance = Math.max(.02, 5 * Math.sqrt(p * (1 - p) / total));
    for (const n of row) assert.ok(Math.abs(n / total - p) < tolerance, row.join('/'));
  }

  // Existing partners retain the old topic order. Saving must not reroll cards.
  const s = setup(57, 'm'), c = active(s)[0];
  delete c.topics;
  beginDate(s, c.id, 0);
  assert.equal(s.date.fresh, 0);
  s.phase = 'talk';
  const restored = JSON.parse(JSON.stringify(s));
  for (const state of [s, restored]) {
    for (const t of state.date.cards) {
      answer(state, t.order[0]);
      proceed(state);
    }
    afterDate(state);
    beginDate(state, c.id, 0);
    assert.equal(state.date.fresh, 1);
  }
  assert.deepEqual(restored.date, s.date);
  console.log('OK — しぐさ72種、表情19種、会話55問・固有の返答275種、別解と部分点');
  console.log('OK — 毎回緊張の設問が1問、勝負と記憶の出題順は全3通り');
  console.log('OK — 男女各1,000件、34,000デート、102,000問。しぐさと記憶から選んだ位置', positions);
  console.log('直前の正解位置ごとに次の位置を集計', afterButton);
}
