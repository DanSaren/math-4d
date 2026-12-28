import { type Fn, integrate } from './calculus.ts';

export type Coefficients = { a0: number; a: number[]; b: number[] };

/**
 * Fourier coefficients with the convention of the course: f ~ a₀ + Σ aₙcos(nπx/L) + bₙsin(nπx/L),
 * so a₀ is the mean value. a[0] and b[0] belong to n = 1. `breaks` are the points where f is not smooth.
 */
export function coefficients(f: Fn, L: number, count: number, breaks: readonly number[] = []): Coefficients {
  const points = [-L, ...breaks.filter((x) => x > -L && x < L), L];
  const over = (g: Fn) => points.slice(1).reduce((sum, end, i) => sum + integrate(g, points[i] as number, end, 60 + 2 * count), 0);
  const w = Math.PI / L;
  const range = Array.from({ length: count }, (_, i) => i + 1);
  return {
    a0: over(f) / (2 * L),
    a: range.map((n) => over((x) => f(x) * Math.cos(n * w * x)) / L),
    b: range.map((n) => over((x) => f(x) * Math.sin(n * w * x)) / L),
  };
}

export const partialSum =
  ({ a0, a, b }: Coefficients, L: number, N: number): Fn =>
  (x) => {
    let sum = a0;
    for (let n = 1; n <= N; n++) {
      const angle = (n * Math.PI * x) / L;
      sum += (a[n - 1] ?? 0) * Math.cos(angle) + (b[n - 1] ?? 0) * Math.sin(angle);
    }
    return sum;
  };

export type Complex = { re: number; im: number };

/** f̂ₙ = Σ fₖ e^{−2πink/N}: the convention of Kreyszig (18), without the factor 1/N. */
export function dft(signal: readonly number[]): Complex[] {
  const N = signal.length;
  return signal.map((_, n) => {
    let [re, im] = [0, 0];
    signal.forEach((value, k) => {
      const angle = (-2 * Math.PI * ((n * k) % N)) / N;
      re += value * Math.cos(angle);
      im += value * Math.sin(angle);
    });
    return { re, im };
  });
}

/** Wraps x into [−L, L), to extend a function periodically. */
export const wrapPeriod = (x: number, L: number): number => ((((x + L) % (2 * L)) + 2 * L) % (2 * L)) - L;
