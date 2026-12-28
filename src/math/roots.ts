import type { Fn } from './calculus.ts';

export type Bracket = { a: number; b: number; c: number };

/** Every bisection step: the interval [a, b] and its midpoint c. */
export function bisection(f: Fn, a: number, b: number, steps: number): Bracket[] {
  const trail: Bracket[] = [];
  let [lo, hi] = [a, b];
  for (let i = 0; i <= steps; i++) {
    const c = (lo + hi) / 2;
    trail.push({ a: lo, b: hi, c });
    if (f(lo) * f(c) <= 0) hi = c;
    else lo = c;
  }
  return trail;
}

export function iterate(g: Fn, x0: number, steps: number): number[] {
  const trail = [x0];
  for (let i = 0; i < steps; i++) {
    const next = g(trail[i] as number);
    trail.push(next);
    if (!Number.isFinite(next) || Math.abs(next) > 1e6) break;
  }
  return trail;
}

export const newton = (f: Fn, df: Fn, x0: number, steps: number): number[] => iterate((x) => x - f(x) / df(x), x0, steps);
