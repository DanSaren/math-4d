import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { GENERATORS } from '../src/content/questions/index.ts';
import { TOPICS } from '../src/content/topics/index.ts';
import { type App, DESKTOP, flaws, PHONE, start } from './harness.ts';

const ROUTES = [
  '',
  'practice',
  'practice/mixed',
  'practice/mixed?topic=series',
  'exam',
  'exercises',
  'figures',
  'formulas',
  'errata',
  'nonsense',
  ...TOPICS.map((t) => `topic/${t.id}`),
  ...TOPICS.flatMap((t) => t.lessons.map((l) => `lesson/${l.id}`)),
  ...GENERATORS.map((g) => `practice/${g.id}`),
];

describe('pages', { concurrency: 2 }, () => {
  for (const [name, viewport] of Object.entries({ desktop: DESKTOP, phone: PHONE })) {
    test(`every page opens without flaws on a ${name}`, async () => {
      const app: App = await start(viewport);
      try {
        const problems: string[] = [];
        for (const route of ROUTES) {
          await app.open(route);
          problems.push(...(await flaws(app.page)).map((f) => `${route}: ${f}`), ...app.errors.splice(0).map((e) => `${route}: ${e}`));
        }
        assert.deepEqual(problems, []);
      } finally {
        await app.close();
      }
    });
  }
});
