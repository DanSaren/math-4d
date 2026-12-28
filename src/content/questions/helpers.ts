import { toTex } from '../../math/expr.ts';
import type { ChoicePart, ExprPart, NumberPart } from '../types.ts';

const SAMPLES: Record<string, number[]> = {
  t: [0.13, 0.4, 0.9, 1.35, 2.1],
  s: [6.3, 7.1, 8.7, 11.2],
  x: [-0.83, 0.27, 0.61, 1.43, 2.2],
  y: [0.31, 0.77, 1.6],
  n: [1, 2, 3, 4, 5, 6, 7, 8],
  w: [0.37, 0.9, 1.7, 2.6],
  z: [-1.3, -0.4, 0.5, 1.2],
};

export const VARS = ['t', 's', 'x', 'y', 'n', 'w', 'z'];
/** Typesets a formula inside running text. */
export const T = (expr: string): string => toTex(expr, VARS);

export const num = (label: string, value: number, tol?: number): NumberPart => ({ type: 'number', label, value, ...(tol ? { tol } : {}) });
export const int = (label: string, value: number): NumberPart => ({ type: 'number', label, value, integer: true });

/** A formula answer in the variables given as one string, such as "t" or "x t". */
export function formula(label: string, expr: string, variables: string, samples: Record<string, number[]> = {}): ExprPart {
  const vars = variables.split(' ');
  return { type: 'expr', label, vars, expr, samples: Object.fromEntries(vars.map((v) => [v, samples[v] ?? (SAMPLES[v] as number[])])) };
}

/** A choice whose correct option is listed first; the order is shuffled with the question's own dice. */
export function choice(shuffle: <T>(items: readonly T[]) => T[], label: string, [right, ...wrong]: string[]): ChoicePart {
  const options = shuffle([right as string, ...new Set(wrong.filter((w) => w !== right))]);
  return { type: 'choice', label, options, correct: options.indexOf(right as string) };
}
