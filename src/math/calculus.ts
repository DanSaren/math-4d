export type Fn = (x: number) => number;

const GAUSS5: readonly (readonly [number, number])[] = [
  [0, 0.5688888888888889],
  [0.5384693101056831, 0.47862867049936647],
  [-0.5384693101056831, 0.47862867049936647],
  [0.906179845938664, 0.23692688505618908],
  [-0.906179845938664, 0.23692688505618908],
];

/** Reference integration: composite five-point Gauss–Legendre. Accurate far beyond what is displayed. */
export function integrate(f: Fn, a: number, b: number, pieces = 200): number {
  const h = (b - a) / pieces;
  let sum = 0;
  for (let i = 0; i < pieces; i++) {
    const mid = a + (i + 0.5) * h;
    for (const [t, w] of GAUSS5) sum += w * f(mid + (t * h) / 2);
  }
  return (sum * h) / 2;
}

/** Fourth-order central difference. */
export function derivative(f: Fn, x: number, h = 1e-3): number {
  return (-f(x + 2 * h) + 8 * f(x + h) - 8 * f(x - h) + f(x - 2 * h)) / (12 * h);
}

/** Numerical Laplace transform. `breaks` are points where f jumps. */
export function laplace(f: Fn, s: number, breaks: readonly number[] = [], end = 60 / s): number {
  const points = [0, ...breaks.filter((b) => b > 0 && b < end), end];
  let sum = 0;
  for (let i = 1; i < points.length; i++) {
    sum += integrate((t) => f(t) * Math.exp(-s * t), points[i - 1] as number, points[i] as number, 600);
  }
  return sum;
}

export const trapezoid = (f: Fn, a: number, b: number, n: number): number => {
  const h = (b - a) / n;
  let sum = (f(a) + f(b)) / 2;
  for (let i = 1; i < n; i++) sum += f(a + i * h);
  return sum * h;
};

/** Composite Simpson; n must be even. */
export const simpson = (f: Fn, a: number, b: number, n: number): number => {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2);
  return (sum * h) / 3;
};

const root = Math.sqrt(3 / 5);
export const GAUSS_RULES: Record<2 | 3, { nodes: number[]; weights: number[] }> = {
  2: { nodes: [-1 / Math.sqrt(3), 1 / Math.sqrt(3)], weights: [1, 1] },
  3: { nodes: [-root, 0, root], weights: [5 / 9, 8 / 9, 5 / 9] },
};

/** Composite Gauss–Legendre with 2 or 3 nodes on each of n equal pieces. */
export const gauss = (f: Fn, a: number, b: number, points: 2 | 3, n = 1): number => {
  const { nodes, weights } = GAUSS_RULES[points];
  const h = (b - a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const mid = a + (i + 0.5) * h;
    nodes.forEach((t, k) => {
      sum += (weights[k] as number) * f(mid + (t * h) / 2);
    });
  }
  return (sum * h) / 2;
};
