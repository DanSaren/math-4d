export type Field = (t: number, y: number) => number;
export type VectorField = (t: number, y: readonly number[]) => number[];

/** An explicit Runge–Kutta method. Row i of `a` holds the i coefficients left of the diagonal. */
export type Tableau = { name: string; a: number[][]; b: number[]; c: number[]; order: number };

export const TABLEAUX = {
  euler: { name: 'Euler', a: [[]], b: [1], c: [0], order: 1 },
  heun: { name: 'Heun (improved Euler)', a: [[], [1]], b: [1 / 2, 1 / 2], c: [0, 1], order: 2 },
  midpoint: { name: 'Explicit midpoint', a: [[], [1 / 2]], b: [0, 1], c: [0, 1 / 2], order: 2 },
  heun3: { name: 'Heun, third order', a: [[], [1 / 3], [0, 2 / 3]], b: [1 / 4, 0, 3 / 4], c: [0, 1 / 3, 2 / 3], order: 3 },
  kutta3: { name: 'Kutta, third order', a: [[], [1 / 2], [-1, 2]], b: [1 / 6, 4 / 6, 1 / 6], c: [0, 1 / 2, 1], order: 3 },
  ralston3: { name: 'Ralston, third order', a: [[], [1 / 2], [0, 3 / 4]], b: [2 / 9, 1 / 3, 4 / 9], c: [0, 1 / 2, 3 / 4], order: 3 },
  bogacki: {
    name: 'Bogacki–Shampine (embedded)',
    a: [[], [1 / 2], [0, 3 / 4], [2 / 9, 1 / 3, 4 / 9]],
    b: [7 / 24, 1 / 4, 1 / 3, 1 / 8],
    c: [0, 1 / 2, 3 / 4, 1],
    order: 2,
  },
  rk4: {
    name: 'Classical RK4',
    a: [[], [1 / 2], [0, 1 / 2], [0, 0, 1]],
    b: [1 / 6, 1 / 3, 1 / 3, 1 / 6],
    c: [0, 1 / 2, 1 / 2, 1],
    order: 4,
  },
  threeEighths: {
    name: 'The 3/8 rule',
    a: [[], [1 / 3], [-1 / 3, 1], [1, -1, 1]],
    b: [1 / 8, 3 / 8, 3 / 8, 1 / 8],
    c: [0, 1 / 3, 2 / 3, 1],
    order: 4,
  },
} satisfies Record<string, Tableau>;
export type MethodId = keyof typeof TABLEAUX;

export function rkStep(method: Tableau, f: Field, t: number, y: number, h: number): { y: number; k: number[] } {
  const k: number[] = [];
  method.b.forEach((_, i) => {
    const row = method.a[i] as number[];
    const inner = row.reduce((sum, a, j) => sum + a * (k[j] as number), 0);
    k.push(f(t + (method.c[i] as number) * h, y + h * inner));
  });
  return { y: y + h * method.b.reduce((sum, b, i) => sum + b * (k[i] as number), 0), k };
}

export function rkStepVector(method: Tableau, f: VectorField, t: number, y: readonly number[], h: number): number[] {
  const k: number[][] = [];
  const combine = (weights: number[]) =>
    y.map((yi, d) => yi + h * weights.reduce((s, w, j) => s + w * ((k[j] as number[])[d] as number), 0));
  method.b.forEach((_, i) => {
    k.push(f(t + (method.c[i] as number) * h, combine(method.a[i] as number[])));
  });
  return combine(method.b);
}

export function solve(method: Tableau, f: Field, t0: number, y0: number, h: number, steps: number): { t: number; y: number }[] {
  const trail = [{ t: t0, y: y0 }];
  for (let n = 0; n < steps; n++) {
    const { t, y } = trail[n] as { t: number; y: number };
    trail.push({ t: t0 + (n + 1) * h, y: rkStep(method, f, t, y, h).y });
  }
  return trail;
}

/**
 * Coefficients of the stability polynomial R(z) = 1 + z·Σbᵢ + z²·Σbᵢaᵢⱼ + …,
 * found by running the method on y' = λy with polynomials in z.
 */
export function stabilityPolynomial({ a, b }: Pick<Tableau, 'a' | 'b'>): number[] {
  const size = b.length + 1;
  const stages: number[][] = [];
  const add = (weights: number[]) => {
    const out = new Array<number>(size).fill(0);
    out[0] = 1;
    weights.forEach((w, j) => {
      (stages[j] as number[]).forEach((coefficient, power) => {
        if (power + 1 < size) out[power + 1] = (out[power + 1] as number) + w * coefficient;
      });
    });
    return out;
  };
  for (const row of a) stages.push(add(row));
  return add(b);
}

/** |R(x + iy)| */
export function amplification(coefficients: readonly number[], x: number, y: number): number {
  let [re, im] = [0, 0];
  for (let i = coefficients.length - 1; i >= 0; i--) {
    [re, im] = [re * x - im * y + (coefficients[i] as number), re * y + im * x];
  }
  return Math.hypot(re, im);
}

/** The left end of the stability interval on the real axis: the largest r with |R(z)| ≤ 1 for −r ≤ z ≤ 0. */
export function realStabilityLimit(coefficients: readonly number[]): number {
  const stable = (r: number) => amplification(coefficients, -r, 0) <= 1 + 1e-12;
  let r = 0.01;
  while (stable(r) && r < 100) r += 0.01;
  let [lo, hi] = [r - 0.01, r];
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (stable(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

export type Condition = { order: number; tex: string; left: number; right: number };

/** The order conditions up to order 4 (Kutta's conditions), evaluated for a method. */
export function orderConditions({ a, b, c }: Pick<Tableau, 'a' | 'b' | 'c'>): Condition[] {
  const B = (g: (i: number) => number) => b.reduce((s, bi, i) => s + bi * g(i), 0);
  const A = (i: number, g: (j: number) => number) => (a[i] as number[]).reduce((s, aij, j) => s + aij * g(j), 0);
  const C = (i: number) => c[i] as number;
  return [
    { order: 1, tex: '\\sum b_i = 1', left: B(() => 1), right: 1 },
    { order: 2, tex: '\\sum b_i c_i = \\tfrac12', left: B(C), right: 1 / 2 },
    { order: 3, tex: '\\sum b_i c_i^2 = \\tfrac13', left: B((i) => C(i) ** 2), right: 1 / 3 },
    { order: 3, tex: '\\sum b_i a_{ij} c_j = \\tfrac16', left: B((i) => A(i, C)), right: 1 / 6 },
    { order: 4, tex: '\\sum b_i c_i^3 = \\tfrac14', left: B((i) => C(i) ** 3), right: 1 / 4 },
    { order: 4, tex: '\\sum b_i c_i a_{ij} c_j = \\tfrac18', left: B((i) => C(i) * A(i, C)), right: 1 / 8 },
    { order: 4, tex: '\\sum b_i a_{ij} c_j^2 = \\tfrac1{12}', left: B((i) => A(i, (j) => C(j) ** 2)), right: 1 / 12 },
    { order: 4, tex: '\\sum b_i a_{ij} a_{jk} c_k = \\tfrac1{24}', left: B((i) => A(i, (j) => A(j, C))), right: 1 / 24 },
  ];
}

/** The order of a method with at most four stages (such methods cannot exceed order 4). */
export function orderOf(method: Pick<Tableau, 'a' | 'b' | 'c'>): number {
  const conditions = orderConditions(method);
  for (let p = 1; p <= 4; p++) {
    if (conditions.some((k) => k.order === p && Math.abs(k.left - k.right) > 1e-10)) return p - 1;
  }
  return 4;
}
