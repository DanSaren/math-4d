import { evaluate, type Node, nodeToTex, ParseError, parse, type Scope, toTex } from '../math/expr.ts';
import type { Part } from './types.ts';

export type Verdict = { ok: boolean; message?: string };

/** All combinations of the sample values. */
export function scopes(samples: Record<string, number[]>): Scope[] {
  let list: Scope[] = [{}];
  for (const [name, values] of Object.entries(samples)) {
    list = list.flatMap((scope) => values.map((value) => ({ ...scope, [name]: value })));
  }
  return list;
}

const TOLERANCE = 1e-3;

/** Two formulas count as equal when they agree at every sample point, so any correct form is accepted. */
export function sameFormula(a: Node, b: Node, samples: Record<string, number[]>): boolean {
  const points = scopes(samples);
  const expected = points.map((p) => evaluate(b, p));
  // Values near zero are compared with the typical size of the function. The median is used because
  // the largest value of something like e^{6t} would hide errors at small t.
  const sizes = expected.map(Math.abs).sort((x, y) => x - y);
  const typical = sizes[Math.floor(sizes.length / 2)] || (sizes.at(-1) as number) || 1;
  return points.every((p, i) => {
    const target = expected[i] as number;
    const got = evaluate(a, p);
    return Number.isFinite(got) && Math.abs(got - target) <= TOLERANCE * Math.max(Math.abs(target), 1e-2 * typical);
  });
}

/** Grades one typed answer. Mistakes in how it is written are explained and not counted as wrong. */
export function grade(part: Part, input: string): Verdict {
  if (part.type === 'choice') return { ok: Number(input) === part.correct };
  try {
    if (part.type === 'expr') return { ok: sameFormula(parse(input, part.vars), parse(part.expr, part.vars), part.samples) };
    const value = evaluate(parse(input));
    if (!Number.isFinite(value)) return { ok: false, message: 'That does not give a finite number' };
    if (part.integer) return { ok: Math.abs(value - part.value) < 1e-9 };
    const allowed = Math.abs(part.value) < 1e-9 ? 5e-4 : (part.tol ?? 5e-3) * Math.abs(part.value);
    return { ok: Math.abs(value - part.value) <= allowed };
  } catch (error) {
    if (error instanceof ParseError) return { ok: false, message: error.message };
    throw error;
  }
}

/** Typesets what someone is typing, or says what is wrong with it. */
export function preview(part: Part, input: string): { tex: string } | { error: string } | null {
  if (part.type === 'choice' || input.trim() === '') return null;
  try {
    return { tex: nodeToTex(parse(input, part.type === 'expr' ? part.vars : [])) };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

/** The correct answer as text with TeX. */
export function solutionOf(part: Part): string {
  if (part.type === 'choice') return part.options[part.correct] as string;
  if (part.type === 'expr') return `$${toTex(part.expr, part.vars)}$`;
  return `$${part.integer ? part.value : Number(part.value.toPrecision(6))}$`;
}
