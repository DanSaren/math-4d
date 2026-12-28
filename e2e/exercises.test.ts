import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flaws, settle, start } from './harness.ts';

const click = (selector: string, text?: string) => {
  for (const e of document.querySelectorAll<HTMLElement>(selector)) if (!text || e.innerText.trim() === text) e.click();
};

for (const sheets of [
  [1, 2, 3, 4, 5, 6],
  [7, 8, 9, 10, 11, 12],
]) {
  test(`every solution on sheets ${sheets[0]}–${sheets.at(-1)} unfolds`, async () => {
    const { page, errors, open, close } = await start();
    try {
      for (const sheet of sheets) {
        await open(`exercises/${sheet}`);
        await page.evaluate(click, 'details.problem > summary');
        await settle(page);
        await page.evaluate(click, '.part button', 'Show the solution');
        await settle(page);
        await page.evaluate(click, '.player button', 'Show all');
        await page.evaluate(click, '.player button', 'Next step');
        await settle(page);
        const left = await page.$$eval('.part', (parts) => parts.filter((p) => !p.querySelector('.answer')).length);
        assert.equal(left, 0, `sheet ${sheet}: every part ends with an answer`);
        assert.deepEqual([...(await flaws(page)), ...errors.splice(0)], [], `sheet ${sheet}`);
      }
    } finally {
      await close();
    }
  });
}
