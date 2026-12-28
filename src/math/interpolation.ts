import type { Fn } from './calculus.ts';

export type Point = readonly [x: number, y: number];

/** The cardinal function ℓᵢ: one at node i, zero at the other nodes. */
export const cardinal = (nodes: readonly number[], i: number, x: number): number =>
  nodes.reduce((product, xj, j) => (j === i ? product : (product * (x - xj)) / ((nodes[i] as number) - xj)), 1);

export const lagrange =
  (points: readonly Point[]): Fn =>
  (x) => {
    const nodes = points.map((p) => p[0]);
    return points.reduce((sum, [, y], i) => sum + y * cardinal(nodes, i, x), 0);
  };

/** Table of divided differences: table[k][i] = f[xᵢ, …, xᵢ₊ₖ]. */
export function dividedDifferences(points: readonly Point[]): number[][] {
  const table: number[][] = [points.map((p) => p[1])];
  for (let k = 1; k < points.length; k++) {
    const above = table[k - 1] as number[];
    table.push(above.slice(1).map((value, i) => (value - (above[i] as number)) / ((points[i + k] as Point)[0] - (points[i] as Point)[0])));
  }
  return table;
}

/** Chebyshev nodes of the first kind on [a, b]. */
export const chebyshev = (n: number, a = -1, b = 1): number[] =>
  Array.from({ length: n }, (_, k) => (a + b) / 2 + ((b - a) / 2) * Math.cos(((2 * k + 1) * Math.PI) / (2 * n)));

export const equispaced = (n: number, a: number, b: number): number[] =>
  Array.from({ length: n }, (_, k) => (n === 1 ? (a + b) / 2 : a + ((b - a) * k) / (n - 1)));
