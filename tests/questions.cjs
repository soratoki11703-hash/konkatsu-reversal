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
  const replies = new Map([...casual, ...tension, ...life].map(([q, ...choices]) => [q, choices]));
  const intent = new Map(cue.flatMap((group, i) => group.map(text => [text, i])));
  assert.equal(intent.size, cue.flat().length);
  const wishes = new Map(memories.map(([topic, q, answers, clues]) =>
    [q, { topic, answer: new Map(clues.map((text, i) => [text, answers[i]])) }]));
  function predict(question, clue, memo, choices) {
    const memory = wishes.get(question);
    let reply;
    if (memory) {
      assert.ok(clue.includes(memory.topic));
      reply = memory.answer.get(memo.get(memory.topic));
    } else {
      reply = replies.get(question)[intent.get(clue)];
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
  const allowed = [['quiet', 'sigh', 'unsure', 'relief'], ['curious', 'eager', 'tilt'], ['blush', 'tender', 'fond']];
  assert.deepEqual(cue.map(group => group.length), [18, 18, 18]);
  assert.equal(faceForCue.size, intent.size);
  for (const [text, aim] of intent) {
    const card = {kind: 'casual', cue: text, aim};
    const name = expressionFor(card, null, 0);
    assert.equal(name, faceForCue.get(text), text);
    assert.ok(allowed[aim].includes(name), text);
    faces.add(name);
  }

  // Exercise all 120 random indices for each intent and each outcome.
  const lines = new Set();
  for (const aim of seq(3)) {
    for (const [offset, pool] of [responses[aim], missed[aim], lukewarm].entries()) {
      const counts = new Map(pool.map(line => [line, 0]));
      for (const num of seq(120)) {
        const state = setup(57, 'f');
        beginDate(state, active(state)[0].id, 0);
        state.phase = 'talk';
        const d = state.date, card = d.cards[0];
        Object.assign(card, {aim, bad: (aim + 1) % 3, num, cue: cue[aim][num % cue[aim].length]});
        answer(state, (aim + offset) % 3);
        const line = d.feedback.reply;
        assert.ok(line && counts.has(line), line);
        counts.set(line, counts.get(line) + 1);
        lines.add(line);
        const name = expressionFor(card, d.feedback, d.combo);
        assert.ok(expressions[name][5], name);
        faces.add(name);
      }
      for (const [line, n] of counts) assert.equal(n, 120 / pool.length, line);
    }
  }
  assert.equal(lines.size, 70);

  assert.equal(TALKS_PER_DATE, 3);
  const topicOrders = new Set(), specialTurns = new Set();
  const positions = [0, 0, 0], turnPositions = seq(TALKS_PER_DATE).map(() => [0, 0, 0]);
  const afterButton = seq(3).map(() => [0, 0, 0]);
  const intents = [0, 0, 0];
  const tensionQuestions = new Set(tension.map(row => row[0]));
  const tensionTurns = new Set(), sequences = new Set();
  for (const gender of ['f', 'm']) {
    for (let seed = 1; seed <= 1000; seed++) {
      const s = setup(seed, gender), c = active(s)[0];
      let previousButton = null;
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
          const choices = t.order.map(i => answers[i]);
          assert.equal(new Set(choices).size, 3);
          if (tensionQuestions.has(question)) tensionTurns.add(turn);
          if (!wishes.has(question)) intents[intent.get(t.cue)]++;
          const button = predict(question, t.cue, memo, choices);
          positions[button]++;
          turnPositions[turn][button]++;
          if (previousButton !== null) afterButton[previousButton][button]++;
          previousButton = button;
          sequence += button;
          answer(s, t.order[button]);
          assert.equal(s.date.feedback.hit, true, question);
          const name = expressionFor(t, s.date.feedback, s.date.combo);
          if (t.kind === 'memory') assert.equal(name, 'promise');
          else if (s.date.combo >= 3) assert.equal(name, 'delighted');
          faces.add(name);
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
  assert.equal(sequences.size, 3 ** TALKS_PER_DATE);
  // An even marginal distribution alone would also accept a repeating 1-2-3 cycle.
  for (const counts of [...turnPositions, ...afterButton, intents]) {
    const total = counts.reduce((a, b) => a + b);
    for (const n of counts) assert.ok(Math.abs(n / total - 1 / 3) < 0.02, counts.join('/'));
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
  console.log('OK — しぐさ54種、表情19種、通常の返答70種（1,080通り）');
  console.log('OK — 毎回緊張の設問が1問、勝負と記憶の出題順は全3通り');
  console.log('OK — 男女各1,000件、34,000デート、102,000問。正解位置 1/2/3 = ' + positions.join('/'));
  console.log('直前の正解位置ごとに次の位置を集計', afterButton);
}
