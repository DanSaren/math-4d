import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GALLERY } from '../src/content/gallery.ts';
import { GENERATORS, generator } from '../src/content/questions/index.ts';
import { findLesson, TOPICS } from '../src/content/topics/index.ts';
import { checkSteps, checkText } from './helpers.ts';

test('text and TeX of every lesson', () => {
  const ids = new Set<string>();
  for (const topic of TOPICS) {
    checkText(topic.blurb, topic.id);
    for (const f of topic.formulas) {
      checkText(f.title, topic.id);
      checkText(f.body, `${topic.id}: ${f.title}`);
    }
    for (const lesson of topic.lessons) {
      assert.ok(!ids.has(lesson.id), `lesson id ${lesson.id} is used twice`);
      ids.add(lesson.id);
      checkText(lesson.goal, lesson.id);
      for (const block of lesson.blocks) {
        const where = `${topic.id}/${lesson.id} ${block.kind}`;
        if ('title' in block) checkText(block.title, where);
        if ('body' in block) checkText(block.body, where);
        if (block.kind === 'formula' && block.note) checkText(block.note, where);
        if (block.kind === 'recipe') block.steps.forEach((s) => checkText(s, where));
        if (block.kind === 'example') {
          checkText(block.worked.problem, where);
          checkText(block.worked.title, where);
          checkText(block.worked.answer, where);
          checkSteps(block.worked.steps, where);
        }
        if (block.kind === 'check') assert.equal(generator(block.generator).topic, topic.id, where);
      }
    }
  }
});

test('questions and lessons point to each other', () => {
  for (const g of GENERATORS) {
    const place = findLesson(g.lesson);
    assert.equal(place?.topic.id, g.topic, `${g.id} → ${g.lesson}`);
    assert.ok(
      place.lesson.blocks.some((b) => b.kind === 'check' && b.generator === g.id),
      `${g.lesson} uses ${g.id}`,
    );
  }
});

test('every figure is introduced by a lesson', () => {
  // One line per figure in the props contract, so a figure that no lesson uses is found here.
  const ids = [...readFileSync(new URL('../src/content/visuals.ts', import.meta.url), 'utf8').matchAll(/^ {2}(\w+): \{/gm)].map(
    (m) => m[1],
  );
  assert.deepEqual(GALLERY.map((e) => e.visual.id).sort(), ids.sort());
});
