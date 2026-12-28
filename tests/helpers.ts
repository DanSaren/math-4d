import assert from 'node:assert/strict';
import katex from 'katex';
import type { VisualSpec } from '../src/content/visuals.ts';

export function close(got: number, want: number, tolerance: number, message: string): void {
  assert.ok(Math.abs(got - want) <= tolerance * Math.max(1, Math.abs(want)), `${message}: got ${got}, expected ${want}`);
}

/** Every TeX fragment in a text, checked the way the app will typeset it. */
export function checkText(text: string, where: string): void {
  assert.ok(!/undefined|NaN|Infinity|\[object/.test(text), `${where}: ${text}`);
  assert.equal((text.match(/\$\$/g) ?? []).length % 2, 0, `${where}: unbalanced $$ in ${text}`);
  const inline = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
    katexOk(tex, true, where);
    return ' ';
  });
  assert.equal((inline.match(/\$/g) ?? []).length % 2, 0, `${where}: unbalanced $ in ${text}`);
  const rest = inline.replace(/\$([^$]*)\$/g, (_, tex) => {
    katexOk(tex, false, where);
    return ' ';
  });
  assert.ok(!rest.includes('\\'), `${where}: TeX outside $…$ in: ${rest}`);
  assert.equal((rest.match(/\*\*/g) ?? []).length % 2, 0, `${where}: unbalanced ** in ${rest}`);
}

export function katexOk(tex: string, displayMode: boolean, where: string): void {
  try {
    katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'error' });
  } catch (error) {
    assert.fail(`${where}: ${(error as Error).message}\n  in ${tex}`);
  }
}

export const checkSteps = (steps: { text: string; why?: string; visual?: VisualSpec }[], where: string): void =>
  steps.forEach((step, i) => {
    checkText(step.text, `${where} step ${i + 1}`);
    if (step.why) checkText(step.why, `${where} step ${i + 1} (why)`);
  });
