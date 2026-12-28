import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { GALLERY } from '../src/content/gallery.ts';
import { flaws, settle, sleep, start } from './harness.ts';

const HALF = Math.ceil(GALLERY.length / 2);

describe('figures', { concurrency: 2 }, () => {
  for (const [name, exhibits] of Object.entries({ first: GALLERY.slice(0, HALF), second: GALLERY.slice(HALF) }))
    test(`the ${name} half of the figures survive all their controls, and move when dragged`, async () => {
      const { page, errors, open, close } = await start();
      const picture = () => page.$eval('.figure', (e) => e.innerHTML);
      try {
        const problems: string[] = [];
        for (const { visual } of exhibits) {
          await open(`figures/${visual.id}`);
          const check = async (what: string) => {
            await settle(page);
            if (!(await page.$('.figure'))) return assert.fail(`${visual.id} broke at ${what}: ${errors.join('\n').slice(0, 600)}`);
            problems.push(
              ...(await flaws(page)).map((f) => `${visual.id}, ${what}: ${f}`),
              ...errors.splice(0).map((e) => `${visual.id}, ${what}: ${e}`),
            );
          };
          await check('at first');
          const hidden = await page.$$eval(
            '.grab .ring',
            (rings) =>
              rings.filter((ring) => {
                const [r, plot] = [ring.getBoundingClientRect(), (ring.closest('svg') as Element).getBoundingClientRect()];
                return r.left < plot.left || r.right > plot.right || r.top < plot.top || r.bottom > plot.bottom;
              }).length,
          );
          assert.equal(hidden, 0, `every handle of ${visual.id} is inside its plot`);
          const choices = await page.$$eval('.segmented button', (all) => all.length);
          for (let i = 0; i < choices; i++) {
            await page.evaluate((n) => document.querySelectorAll<HTMLElement>('.segmented button')[n]?.click(), i);
            await check(`choice ${i}`);
          }
          // Both ends of every slider, set the way React notices.
          const sliders = await page.$$eval('input[type=range]', (all) => all.length);
          for (let i = 0; i < sliders; i++) {
            for (const end of ['min', 'max'] as const) {
              await page.evaluate(
                (n, side) => {
                  const input = document.querySelectorAll<HTMLInputElement>('input[type=range]')[n] as HTMLInputElement;
                  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, input[side]);
                  input.dispatchEvent(new Event('input', { bubbles: true }));
                },
                i,
                end,
              );
              await check(`slider ${i} at ${end}`);
            }
          }
          if (await page.$('.grab')) {
            const before = await picture();
            await page.evaluate(() => document.querySelector<SVGElement>('.grab')?.focus());
            for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowLeft'] as const) await page.keyboard.press(key);
            await check('arrow keys');
            assert.ok((await picture()) !== before, `${visual.id} reacts to the arrow keys`);
          }
          const play = await page.evaluate(() => {
            const button = [...document.querySelectorAll<HTMLElement>('.figure button')].find((b) => b.innerText.trim() === 'Play');
            button?.click();
            return button !== undefined;
          });
          if (play) {
            await sleep(120);
            const first = await picture();
            await sleep(600);
            await check('playing');
            assert.ok((await picture()) !== first, `${visual.id} moves while it plays`);
          }
        }
        assert.deepEqual(problems, []);
      } finally {
        await close();
      }
    });
});
