import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { Page } from 'puppeteer-core';
import { generator } from '../src/content/questions/index.ts';
import type { Part } from '../src/content/types.ts';
import { Rng } from '../src/math/rng.ts';
import { flaws, PHONE, press, settle, start } from './harness.ts';

const answerOf = (part: Part) => (part.type === 'choice' ? String(part.correct) : part.type === 'expr' ? part.expr : String(part.value));

/** Answers question number `index` on the page like a person would. */
async function answer(page: Page, index = 0, right = true): Promise<void> {
  const cards = await page.$$('[data-question]');
  const card = cards[index];
  assert.ok(card);
  const [id, seed] = await card.evaluate((e) => [e.getAttribute('data-question'), e.getAttribute('data-seed')]);
  const { parts } = generator(id as string).make(new Rng(Number(seed)));
  const inputs = await card.$$('input[type=text]');
  let field = 0;
  let group = 0;
  for (const part of parts) {
    if (part.type === 'choice') {
      const pick = right ? part.correct : (part.correct + 1) % part.options.length;
      await card.evaluate((e, g, n) => e.querySelectorAll('fieldset')[g]?.querySelectorAll('input')[n]?.click(), group++, pick);
    } else {
      await inputs[field]?.click({ count: 3 });
      await inputs[field++]?.type(right ? answerOf(part) : '12345.6');
    }
  }
}

const verdict = (page: Page) => page.$eval('.verdict', (e) => (e as HTMLElement).innerText);
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('math-4d') ?? '{}'));

// Each test has its own browser and server, so they can run side by side.
describe('learning', { concurrency: 2 }, () => {
  test('answer a question: writing mistakes, a retry, hints and the solution', async () => {
    const { page, errors, open, close } = await start();
    try {
      await open('practice/laplace-linear');
      await press(page, 'Check answer');
      assert.match(await page.$eval('[role=status]', (e) => e.textContent ?? ''), /every answer/);

      const input = await page.$('.field input');
      await input?.type('1/(s+');
      await press(page, 'Check answer');
      assert.equal((await saved(page)).skills, undefined, 'a writing mistake is not a try');
      assert.ok(await page.$('.field .error'));

      await answer(page, 0, false);
      await press(page, 'Check answer');
      assert.match(await verdict(page), /one more try/);
      await press(page, 'Try again');
      await press(page, 'Hint');
      assert.ok(await page.$('.hint'));
      await answer(page);
      await press(page, 'Check answer');
      assert.match(await verdict(page), /second try/);
      assert.deepEqual((await saved(page)).skills['laplace-linear'].recent, [0], 'the first try counts');

      await press(page, 'Next question');
      await answer(page);
      await press(page, 'Check answer');
      assert.match(await verdict(page), /^Correct\.$/);
      await press(page, 'Show the solution');
      assert.ok(await page.$('.steps li'));
      assert.deepEqual((await saved(page)).skills['laplace-linear'].recent, [0, 1]);

      await page.reload();
      await page.waitForSelector('.dots .on');
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  test('finish a lesson and step through a worked example', async () => {
    const { page, errors, open, close } = await start();
    try {
      await open('lesson/taylor');
      const steps = () => page.$$eval('.steps li', (all) => all.length);
      assert.equal(await steps(), 1);
      await press(page, 'Next step');
      assert.equal(await steps(), 2);
      await press(page, 'Previous step');
      assert.equal(await steps(), 1);
      await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.pager button')].at(-1)?.click());
      await settle(page);
      assert.match(await page.evaluate(() => location.hash), /lesson\/norms/);
      assert.ok((await saved(page)).lessons.taylor);
      await open('');
      assert.match(await page.$eval('h1', (e) => e.textContent ?? ''), /Welcome back/);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  test('take a mock exam', async () => {
    const { page, errors, open, close } = await start();
    try {
      await open('exam');
      await press(page, 'Start');
      assert.equal((await page.$$('[data-question]')).length, 5);
      for (let i = 0; i < 4; i++) await answer(page, i);
      // A reload in the middle of an exam loses nothing.
      await page.reload();
      await page.waitForSelector('[role=timer]');
      assert.match(await page.$eval('.exam-bar', (e) => (e as HTMLElement).innerText), /4 of 5 answered/);
      await press(page, 'Hand in');
      await press(page, 'Hand in now');
      assert.match(await page.$eval('h1', (e) => e.textContent ?? ''), /^4 of 5 points/);
      assert.deepEqual([...(await flaws(page)), ...errors], []);
      assert.equal((await saved(page)).exams.length, 1);
    } finally {
      await close();
    }
  });

  test('menu, theme and dragging on a phone', async () => {
    const { page, errors, open, close } = await start(PHONE);
    try {
      const visible = () => page.$eval('.sidebar', (e) => getComputedStyle(e).visibility);
      assert.equal(await visible(), 'hidden');
      await page.click('.topbar button');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.sidebar') as Element).visibility === 'visible');
      const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
      const before = await theme();
      await page.evaluate(() => document.querySelector<HTMLElement>('.sidebar footer button')?.click());
      assert.notEqual(await theme(), before);
      await page.evaluate(() => document.querySelector<HTMLElement>('.sidebar a[href="#/topic/series"]')?.click());
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.sidebar') as Element).visibility === 'hidden');
      assert.equal(await page.$eval('h1', (e) => e.textContent), 'Fourier series');

      await open('figures/vectors');
      const handle = await page.$('.grab .ring');
      const box = await handle?.boundingBox();
      assert.ok(box);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + 40, box.y + 30, { steps: 4 });
      await page.mouse.up();
      const moved = await (await page.$('.grab .ring'))?.boundingBox();
      assert.ok(moved && Math.abs(moved.x - box.x) > 15, 'the point follows the pointer');
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});
