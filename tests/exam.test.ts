import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Rng } from '../src/math/rng.ts';

// The stores talk to the browser; these stand-ins are all they need.
Object.assign(globalThis, {
  addEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
  sessionStorage: { getItem: () => null, setItem: () => {} },
});
const { compose, LENGTHS, questionOf, scoreOf } = await import('../src/state/exam.ts');
const { EXAM_SKILLS, pickSkill, weakest } = await import('../src/state/advice.ts');
const { mastery } = await import('../src/state/progress.ts');
const { generator } = await import('../src/content/questions/index.ts');

test('mock exams spread over the topics and leave out what is not on the exam', () => {
  for (let seed = 1; seed <= 40; seed++) {
    for (const [length, count] of Object.entries(LENGTHS) as [keyof typeof LENGTHS, number][]) {
      const items = compose(length, new Rng(seed));
      assert.equal(items.length, count);
      assert.equal(new Set(items.map((i) => i.skill)).size, count, 'no skill twice');
      assert.ok(items.every((i) => !generator(i.skill).extra));
      assert.equal(new Set(items.map((i) => generator(i.skill).topic)).size, Math.min(9, count));
    }
  }
});

test('an exam is scored by the parts that are right', () => {
  for (const item of compose('full', new Rng(7))) {
    const answers = questionOf(item).parts.map((p) =>
      p.type === 'choice' ? String(p.correct) : p.type === 'expr' ? p.expr : String(p.value),
    );
    assert.equal(scoreOf({ ...item, answers }).points, 1, item.skill);
    assert.equal(scoreOf(item).points, 0, 'empty answers give no points');
  }
});

test('practice prefers weak skills and never repeats one directly', () => {
  const record = (recent: number[]) => ({ tries: recent.length, right: recent.filter(Boolean).length, recent, last: 1 });
  assert.equal(mastery(record([1])), 1 / 3);
  assert.equal(mastery(record([0, 1, 1, 1, 1])), 0.8);
  const [strong, weak] = EXAM_SKILLS as [(typeof EXAM_SKILLS)[number], (typeof EXAM_SKILLS)[number]];
  const progress = {
    version: 1 as const,
    lessons: {},
    exams: [],
    solved: {},
    skills: { [strong.id]: record([1, 1, 1]), [weak.id]: record([0, 0]) },
  };
  assert.deepEqual(
    weakest(progress, 5).map((g) => g.id),
    [weak.id],
  );
  const rng = new Rng(3);
  const drawn = Array.from({ length: 300 }, () => pickSkill(progress, [strong, weak], undefined, () => rng.next()).id);
  assert.ok(drawn.filter((id) => id === weak.id).length > 220);
  assert.equal(pickSkill(progress, [strong, weak], weak.id).id, strong.id);
});
