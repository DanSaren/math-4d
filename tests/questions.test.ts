import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade, solutionOf } from '../src/content/grade.ts';
import { GENERATORS } from '../src/content/questions/index.ts';
import { Rng } from '../src/math/rng.ts';
import { checkSteps, checkText, katexOk } from './helpers.ts';
import { CHECKS } from './verify.ts';

const SEEDS = 60;

test('every generator has an independent check', () => {
  assert.deepEqual(GENERATORS.map((g) => g.id).sort(), Object.keys(CHECKS).sort());
});

for (const generator of GENERATORS) {
  test(`question: ${generator.id}`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const where = `${generator.id}, seed ${seed}`;
      const q = generator.make(new Rng(seed * 7919));
      try {
        (CHECKS[generator.id] as (typeof CHECKS)[string])(q);
      } catch (error) {
        (error as Error).message = `${where}: ${(error as Error).message}\n${q.prompt}`;
        throw error;
      }
      checkText(q.prompt, where);
      q.hints.forEach((h) => checkText(h, `${where} hint`));
      checkSteps(q.steps, where);
      for (const part of q.parts) {
        if (part.type === 'choice') {
          assert.equal(new Set(part.options).size, part.options.length, `${where}: repeated option`);
          part.options.forEach((o) => checkText(o, `${where} option`));
        } else katexOk(part.label, false, where);
        checkText(solutionOf(part), `${where} solution`);
        // The correct answer must be accepted, and a clearly wrong one refused.
        const right = part.type === 'choice' ? String(part.correct) : part.type === 'expr' ? part.expr : String(part.value);
        assert.ok(grade(part, right).ok, `${where}: refuses its own answer ${right}`);
        const wrong =
          part.type === 'choice'
            ? String(part.correct + 1)
            : part.type === 'expr'
              ? `${part.expr} + 1`
              : String(part.value + 1 + Math.abs(part.value) / 10);
        assert.ok(!grade(part, wrong).ok, `${where}: accepts ${wrong}`);
      }
    }
  });
}
