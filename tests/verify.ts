/**
 * Independent checks of the question generators.
 *
 * Each check recomputes the answer from the question's `given` numbers by a different route than the
 * generator used: numerical integration, finite differences, observed convergence or direct substitution.
 */
import assert from 'node:assert/strict';
import type { ChoicePart, ExprPart, NumberPart, Question } from '../src/content/types.ts';
import { derivative, integrate, laplace as transformOf } from '../src/math/calculus.ts';
import { compile, evaluate, parse } from '../src/math/expr.ts';
import { coefficients } from '../src/math/fourier.ts';
import { amplification, rkStep, stabilityPolynomial, TABLEAUX, type Tableau } from '../src/math/ode.ts';
import { close } from './helpers.ts';

type Check = (q: Question) => void;
const nums = (q: Question) => q.parts.filter((p): p is NumberPart => p.type === 'number').map((p) => p.value);
const expr = (q: Question, i = 0) => q.parts.filter((p): p is ExprPart => p.type === 'expr')[i] as ExprPart;
const fn = (q: Question, variable: string, i = 0) => compile(expr(q, i).expr, variable);
const chosen = (q: Question) => {
  const part = q.parts.find((p): p is ChoicePart => p.type === 'choice') as ChoicePart;
  return part.options[part.correct] as string;
};
const n = (q: Question, key: string) => q.given[key] as number;
const s = (q: Question, key: string) => q.given[key] as string;
const list = (q: Question, key: string) => q.given[key] as number[];
const at = (source: string, scope: Record<string, number>) => evaluate(parse(source, Object.keys(scope)), scope);

/** f and F must be a Laplace pair: compare F(s) with the integral. */
const laplacePair =
  (breaks: string[] = []): Check =>
  (q) => {
    const f = compile(s(q, 'f'), 't');
    const F = compile(s(q, 'F'), 's');
    for (const point of [6.5, 8])
      close(
        transformOf(
          f,
          point,
          breaks.map((b) => n(q, b)),
        ),
        F(point),
        1e-6,
        'Laplace integral',
      );
  };

/** Solves y'' + p y' + c y = rhs numerically with small RK4 steps. */
function integrateIvp(
  p: number,
  c: number,
  rhs: (t: number) => number,
  y0: number,
  v0: number,
  end: number,
  kick?: { at: number; size: number },
): number {
  const steps = 4000;
  const h = end / steps;
  let [y, v] = [y0, v0];
  const acc = (t: number, a: number, b: number) => rhs(t) - p * b - c * a;
  let kicked = false;
  for (let i = 0; i < steps; i++) {
    const t = i * h;
    if (kick && !kicked && t >= kick.at - h / 2) {
      v += kick.size;
      kicked = true;
    }
    const [k1, l1] = [v, acc(t, y, v)];
    const [k2, l2] = [v + (h / 2) * l1, acc(t + h / 2, y + (h / 2) * k1, v + (h / 2) * l1)];
    const [k3, l3] = [v + (h / 2) * l2, acc(t + h / 2, y + (h / 2) * k2, v + (h / 2) * l2)];
    const [k4, l4] = [v + h * l3, acc(t + h, y + h * k3, v + h * l3)];
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    v += (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4);
  }
  return y;
}

/** Order seen when the step is halved, for two very different problems. The lowest one counts. */
function observedOrder(method: Pick<Tableau, 'a' | 'b' | 'c'>): number {
  const problems = [
    { f: (t: number, y: number) => -2 * t * y + Math.cos(3 * t), y0: 1 },
    { f: (t: number, y: number) => Math.sin(y) + t * y * 0.7, y0: 0.8 },
    { f: (t: number, y: number) => -y * y + t, y0: 1.1 },
  ];
  const full = { name: '', order: 0, ...method };
  const run = (m: Tableau, f: (t: number, y: number) => number, y0: number, steps: number) => {
    let y = y0;
    for (let i = 0; i < steps; i++) y = rkStep(m, f, i / steps, y, 1 / steps).y;
    return y;
  };
  return Math.min(
    ...problems.map(({ f, y0 }) => {
      const exact = run(TABLEAUX.rk4, f, y0, 4000);
      const [e1, e2] = [run(full, f, y0, 40) - exact, run(full, f, y0, 80) - exact];
      return Math.log2(Math.abs(e1 / e2));
    }),
  );
}

const heatSolves = (q: Question, order: 1 | 2) => {
  const tree = parse(s(q, 'u'), ['x', 't']);
  const u = (x: number, t: number) => evaluate(tree, { x, t });
  const speed = order === 1 ? n(q, 'c') : n(q, 'c') ** 2;
  for (const [x, t] of [
    [0.7, 0.1],
    [2.1, 0.25],
  ] as const) {
    const h = 1e-3;
    const second = (g: (z: number) => number, z: number) => (g(z + h) - 2 * g(z) + g(z - h)) / h ** 2;
    const uxx = second((z) => u(z, t), x);
    const left = order === 1 ? derivative((z) => u(x, z), t, 1e-4) : second((z) => u(x, z), t);
    close(left, speed * uxx, 2e-3, 'PDE');
    close(u(x, 0), compile(s(q, 'f'), 'x')(x), 1e-9, 'initial value');
    close(u(0, t), 0, 1e-9, 'left boundary');
    close(u(Math.PI, t), 0, 1e-9, 'right boundary');
  }
};

export const CHECKS: Record<string, Check> = {
  'partial-derivative': (q) => {
    const f = parse(s(q, 'f'), ['x', 'y']);
    const u = (x: number, y: number) => evaluate(f, { x, y });
    const [x, y] = [0.7, 1.2];
    const ux = (b: number) => derivative((a) => u(a, b), x);
    close(at(expr(q).expr, { x, y }), ux(y), 1e-6, 'u_x');
    close(at(expr(q, 1).expr, { x, y }), derivative(ux, y), 1e-5, 'u_xy');
  },
  'taylor-polynomial': (q) => {
    const f = compile(s(q, 'f'), 'x');
    const P = fn(q, 'x');
    const x0 = n(q, 'x0');
    // A correct second-order polynomial leaves an error that shrinks like h³.
    const [e1, e2] = [0.02, 0.01].map((h) => Math.abs(f(x0 + h) - P(x0 + h))) as [number, number];
    close(Math.log2(e1 / e2), 3, 0.08, 'order of the remainder');
  },
  'condition-number': (q) => {
    const [a, b, c, d] = list(q, 'm') as [number, number, number, number];
    const ends = [
      [1, 1],
      [1, -1],
    ] as const;
    const norm = (m: readonly number[]) =>
      Math.max(
        ...ends.flatMap(([u, v]) => [
          Math.abs((m[0] as number) * u + (m[1] as number) * v),
          Math.abs((m[2] as number) * u + (m[3] as number) * v),
        ]),
      );
    const det = a * d - b * c;
    const kappa = norm([a, b, c, d]) * norm([d / det, -b / det, -c / det, a / det]);
    close(nums(q)[0] as number, kappa, 1e-9, 'kappa');
    close(nums(q)[1] as number, kappa * n(q, 'rel'), 1e-9, 'bound');
  },
  'cauchy-schwarz': (q) => {
    const [v, w] = [list(q, 'v'), list(q, 'w')] as [number[], number[]];
    const [x, y, z] = v as [number, number, number];
    const [a, b, c] = w as [number, number, number];
    // Lagrange's identity: the Gram determinant is the squared length of the cross product.
    close(nums(q)[3] as number, (y * c - z * b) ** 2 + (z * a - x * c) ** 2 + (x * b - y * a) ** 2, 1e-12, 'det G');
  },
  'cardinal-function': (q) => list(q, 'x').forEach((x, j) => close(fn(q, 'x')(x), j === n(q, 'i') ? 1 : 0, 1e-12, `node ${j}`)),
  'divided-differences': (q) => {
    const [x, y] = [list(q, 'x'), list(q, 'y')] as [number[], number[]];
    const p = fn(q, 'x');
    x.forEach((xi, i) => close(p(xi), y[i] as number, 1e-10, `node ${i}`));
    close(nums(q)[2] as number, (p(1) - 2 * p(0) + p(-1)) / 2, 1e-9, 'leading coefficient');
    close(nums(q)[0] as number, ((y[1] as number) - (y[0] as number)) / ((x[1] as number) - (x[0] as number)), 1e-12, 'first difference');
    close(nums(q)[1] as number, ((y[2] as number) - (y[1] as number)) / ((x[2] as number) - (x[1] as number)), 1e-12, 'second difference');
  },
  'interpolate-quadratic': (q) => list(q, 'x').forEach((x, i) => close(fn(q, 'x')(x), list(q, 'y')[i] as number, 1e-12, `node ${i}`)),
  'trig-interpolation': (q) => {
    const [a, b, c] = nums(q) as [number, number, number];
    [0, Math.PI / 2, Math.PI].forEach((x, i) =>
      close(a + b * Math.cos(x) + c * Math.cos(2 * x), list(q, 'y')[i] as number, 1e-12, `node ${i}`),
    );
  },
  'chebyshev-nodes': (q) => {
    const [x0, x1, x2, bound] = nums(q) as [number, number, number, number];
    const [a, b, k] = [n(q, 'a'), n(q, 'b'), n(q, 'k')];
    // The nodes are the zeros of T₃(z) = 4z³ − 3z.
    for (const x of [x0, x1, x2]) {
      const z = (2 * x - a - b) / (b - a);
      close(4 * z ** 3 - 3 * z, 0, 1e-12, 'zero of T3');
    }
    let largest = 0;
    for (let i = 0; i <= 2000; i++) {
      const x = a + ((b - a) * i) / 2000;
      largest = Math.max(largest, Math.abs((x - x0) * (x - x1) * (x - x2)));
    }
    close(bound, (largest / 6) * k ** 3, 1e-5, 'bound from the node polynomial');
  },
  'composite-trapezoid': (q) => {
    const f = compile(s(q, 'f'), 'x');
    const [a, b, m] = [n(q, 'a'), n(q, 'b'), n(q, 'n')];
    // Integrate the piecewise linear interpolant.
    const h = (b - a) / m;
    let area = 0;
    for (let i = 0; i < m; i++)
      area += integrate((x) => f(a + i * h) + ((x - a - i * h) / h) * (f(a + (i + 1) * h) - f(a + i * h)), a + i * h, a + (i + 1) * h, 2);
    close(nums(q)[0] as number, area, 1e-10, 'area of trapezoids');
  },
  'trapezoid-intervals': (q) => {
    const [b, k, p, m] = [n(q, 'b'), n(q, 'k'), n(q, 'p'), nums(q)[0] as number];
    const bound = (i: number) => (b ** 3 * k * k) / (12 * i * i);
    assert.ok(bound(m) <= 10 ** -p * (1 + 1e-9) && bound(m - 1) > 10 ** -p, 'smallest n');
  },
  'gauss-legendre': (q) => {
    const f = compile(s(q, 'f'), 'x');
    const [a, b, points] = [n(q, 'a'), n(q, 'b'), n(q, 'points')];
    // The Gauss error constants: (b−a)⁵/4320·f⁗ and (b−a)⁷/2016000·f⁽⁶⁾, with |derivatives| ≤ 720 for these functions.
    const limit = points === 2 ? ((b - a) ** 5 / 4320) * 24 : ((b - a) ** 7 / 2016000) * 720;
    assert.ok(Math.abs((nums(q)[1] as number) - integrate(f, a, b)) <= limit + 1e-12, 'within the error bound');
    const z = (2 * (nums(q)[0] as number) - a - b) / (b - a);
    close(points === 2 ? 3 * z * z - 1 : 5 * z ** 3 - 3 * z, 0, 1e-12, 'node is a zero of the Legendre polynomial');
  },
  'error-estimate': (q) => {
    const [e1, e2] = nums(q) as [number, number];
    close(n(q, 'one') + e1, n(q, 'two') + e2, 1e-12, 'both estimates give the same integral');
    close(e1 / e2, 2 ** n(q, 'order'), 1e-9, 'ratio');
  },
  'difference-weights': (q) => {
    const [a1, a2, a3, order] = nums(q) as [number, number, number, number];
    const error = (h: number) =>
      Math.abs((a1 * Math.exp(0.3) + a2 * Math.exp(0.3 + n(q, 'p') * h) + a3 * Math.exp(0.3 + n(q, 's') * h)) / h ** 2 - Math.exp(0.3));
    close(Math.log2(error(0.02) / error(0.01)), order, 0.05, 'observed order');
  },
  'difference-order': (q) => {
    const f = compile(s(q, 'f'), 'x');
    const [x, h] = [n(q, 'x'), n(q, 'h')];
    const D = (step: number) => (-3 * f(x) + 4 * f(x + step) - f(x + 2 * step)) / (2 * step);
    close(nums(q)[0] as number, D(h), 1e-12, 'value');
    const error = (step: number) => Math.abs(D(step) - derivative(f, x));
    close(error(0.002) / error(0.001), 4, 0.05, 'factor');
    assert.equal(chosen(q), '4');
  },
  'bisection-count': (q) => {
    const [width, tolerance, m] = [n(q, 'b') - n(q, 'a'), 10 ** -n(q, 'p'), nums(q)[0] as number];
    assert.ok(width / 2 ** m / 2 < tolerance && width / 2 ** (m - 1) / 2 >= tolerance);
  },
  'bisection-steps': (q) => {
    const f = compile(s(q, 'f'), 'x');
    const [a, b, bound] = nums(q) as [number, number, number];
    assert.ok(f(a) * f(b) <= 0, 'sign change');
    close(b - a, (n(q, 'b') - n(q, 'a')) / 8, 1e-12, 'length');
    close(bound, (b - a) / 2, 1e-12, 'bound');
  },
  'newton-steps': (q) => {
    const f = compile(s(q, 'f'), 'x');
    const [x1, x2] = nums(q) as [number, number];
    const next = (x: number) => x - f(x) / derivative(f, x, 1e-4);
    close(x1, next(n(q, 'x0')), 1e-7, 'x1');
    close(x2, next(x1), 1e-7, 'x2');
  },
  'fixed-point-convergence': (q) => {
    const g = compile(s(q, 'g'), 'x');
    const p = n(q, 'p');
    close(g(p), p, 1e-12, 'fixed point');
    close(nums(q)[0] as number, Math.abs(derivative(g, p)), 1e-7, 'slope');
    let x = p + 1e-4;
    for (let i = 0; i < 3; i++) x = g(x);
    assert.equal(chosen(q).startsWith('converges'), Math.abs(x - p) < 1e-4);
  },
  'contraction-bound': (q) => {
    // The worst case is linear: errors e, Le, L²e, … The bound must be attained when the errors keep their sign.
    const [L, delta] = [n(q, 'L'), n(q, 'delta')];
    const before = delta / (1 - L);
    close((nums(q)[0] as number) / delta, (L * before) / delta, 1e-9, 'worst case');
  },
  'newton-system': (q) => {
    const [al, ga, x, y] = [n(q, 'al'), n(q, 'ga'), n(q, 'x'), n(q, 'y')];
    const F = (a: number, b: number) => [al * a - a * b, a * b - ga * b] as const;
    const [det, x1, y1] = nums(q) as [number, number, number];
    const [dx, dy] = [x1 - x, y1 - y];
    for (const i of [0, 1] as const) {
      const [fx, fy] = [derivative((v) => F(v, y)[i], x), derivative((v) => F(x, v)[i], y)];
      close(F(x, y)[i] + fx * dx + fy * dy, 0, 1e-8, `linearised equation ${i + 1}`);
    }
    assert.notEqual(det, 0);
  },
  'laplace-linear': laplacePair(),
  'laplace-s-shift': laplacePair(),
  'laplace-t-multiply': laplacePair(),
  'inverse-distinct': laplacePair(),
  'inverse-double': laplacePair(),
  'inverse-square': laplacePair(),
  'inverse-log': laplacePair(),
  'step-functions': (q) => {
    const kinks = [n(q, 'a'), n(q, 'b')];
    const f = compile(s(q, 'f'), 't');
    for (const point of [0.5, 1.2]) close(transformOf(f, point, kinks), fn(q, 's')(point), 1e-6, 'Laplace integral');
  },
  'ivp-real': (q) => {
    const y = fn(q, 't', 1);
    for (const t of [0.5, 1])
      close(
        y(t),
        integrateIvp(n(q, 'p'), n(q, 'c'), () => 0, n(q, 'y0'), n(q, 'v0'), t),
        1e-7,
        `y(${t})`,
      );
    close(transformOf(y, 6), fn(q, 's')(6), 1e-6, 'Y(s)');
  },
  'ivp-forced': (q) => {
    const rhs = compile(s(q, 'rhs'), 't');
    for (const t of [0.5, 1.5]) close(fn(q, 't')(t), integrateIvp(n(q, 'p'), n(q, 'c'), rhs, 0, n(q, 'v0'), t), 1e-7, `y(${t})`);
  },
  'ivp-impulse': (q) => {
    const w = n(q, 'w');
    for (const t of [0.5, 4])
      close(
        fn(q, 't')(t),
        integrateIvp(0, w * w, () => 0, 0, n(q, 'v0'), t, { at: n(q, 'a'), size: n(q, 'K') }),
        1e-6,
        `y(${t})`,
      );
  },
  convolution: (q) => {
    const [f, g] = [compile(s(q, 'f'), 't'), compile(s(q, 'g'), 't')];
    for (const t of [0.6, 1.7])
      close(
        fn(q, 't')(t),
        integrate((p) => f(p) * g(t - p), 0, t),
        1e-9,
        'integral',
      );
  },
  volterra: (q) => {
    const [y, kernel, rhs] = [fn(q, 't'), compile(s(q, 'kernel'), 'x'), compile(s(q, 'rhs'), 't')];
    for (const t of [0.4, 1.3]) close(y(t) - n(q, 'c') * integrate((p) => y(p) * kernel(t - p), 0, t), rhs(t), 1e-8, 'equation');
  },
  'laplace-system': (q) => {
    const [y1, y2] = [fn(q, 't'), fn(q, 't', 1)];
    close(y1(0), n(q, 'k'), 1e-12, 'y1(0)');
    close(y2(0), 0, 1e-12, 'y2(0)');
    for (const t of [0.4, 1.1]) {
      close(derivative(y1, t), -n(q, 'a') * y1(t) + n(q, 'b') * y2(t), 1e-7, 'first equation');
      close(derivative(y2, t), n(q, 'c') * y1(t) - n(q, 'd') * y2(t), 1e-7, 'second equation');
    }
  },
  'laplace-properties': (q) => {
    // Try the rule on f(t) = t e^{-t}, g(t) = e^{-2t}, c = 1.5.
    const [c, S0] = [1.5, 4];
    const f = (t: number) => t * Math.exp(-t);
    const F = (z: number) => 1 / (z + 1) ** 2;
    const tests: Record<string, [left: number, right: number]> = {
      'e^{ct}f(t)': [transformOf((t) => Math.exp(c * t) * f(t), S0), F(S0 - c)],
      'f(t-c)\\,u(t-c)': [transformOf((t) => (t < c ? 0 : f(t - c)), S0, [c]), Math.exp(-c * S0) * F(S0)],
      't\\,f(t)': [transformOf((t) => t * f(t), S0), -derivative(F, S0)],
      "f''(t)": [transformOf((t) => (t - 2) * Math.exp(-t), S0), S0 ** 2 * F(S0) - 0 - 1],
      '\\int_0^t f(\\tau)\\,d\\tau': [transformOf((t) => 1 - (1 + t) * Math.exp(-t), S0), F(S0) / S0],
      'f(t)/t': [transformOf((t) => Math.exp(-t), S0), 1 / (S0 + 1)],
      '(f*g)(t)': [transformOf((t) => integrate((p) => f(p) * Math.exp(-2 * (t - p)), 0, t, 6), S0), F(S0) / (S0 + 2)],
      '\\delta(t-c)': [transformOf((t) => (Math.abs(t - c) < 5e-4 ? 1000 : 0), S0, [c - 5e-4, c + 5e-4]), Math.exp(-c * S0)],
    };
    const pair = tests[s(q, 'ask')];
    assert.ok(pair, `no test for ${s(q, 'ask')}`);
    close(pair[0], pair[1], 1e-5, s(q, 'ask'));
    assert.equal(chosen(q), s(q, 'right'));
  },
  'euler-steps': (q) => {
    const h = n(q, 'h');
    const f = (t: number, y: number) => at(s(q, 'f'), { t, y });
    const [y1, y2] = nums(q) as [number, number];
    close((y1 - n(q, 'y0')) / h, f(n(q, 't0'), n(q, 'y0')), 1e-10, 'first slope');
    close((y2 - y1) / h, f(n(q, 't0') + h, y1), 1e-10, 'second slope');
  },
  'heun-step': (q) => {
    const h = n(q, 'h');
    const f = (t: number, y: number) => at(s(q, 'f'), { t, y });
    const [k1, k2, y1] = nums(q) as [number, number, number];
    const euler = n(q, 'y0') + h * f(n(q, 't0'), n(q, 'y0'));
    close(k1, f(n(q, 't0'), n(q, 'y0')), 1e-12, 'k1');
    close(k2, f(n(q, 't0') + h, euler), 1e-12, 'k2');
    close(y1, n(q, 'y0') + (h * (k1 + k2)) / 2, 1e-12, 'y1');
  },
  'rk-tableau-step': (q) => {
    const h = n(q, 'h');
    const [t0, y0] = [n(q, 't0'), n(q, 'y0')];
    const f = (t: number, y: number) => at(s(q, 'f'), { t, y });
    const got = nums(q);
    const k1 = f(t0, y0);
    // The formulas as printed in the exercise sheets, written out by hand.
    const byHand = {
      kutta3: () => {
        const k2 = f(t0 + h / 2, y0 + (h / 2) * k1);
        const k3 = f(t0 + h, y0 - h * k1 + 2 * h * k2);
        return [k1, k2, k3, y0 + (h / 6) * (k1 + 4 * k2 + k3)];
      },
      heun3: () => {
        const k2 = f(t0 + h / 3, y0 + (h / 3) * k1);
        const k3 = f(t0 + (2 * h) / 3, y0 + ((2 * h) / 3) * k2);
        return [k1, k2, k3, y0 + (h / 4) * (k1 + 3 * k3)];
      },
      ralston3: () => {
        const k2 = f(t0 + h / 2, y0 + (h / 2) * k1);
        const k3 = f(t0 + (3 * h) / 4, y0 + ((3 * h) / 4) * k2);
        return [k1, k2, k3, y0 + h * ((2 / 9) * k1 + (1 / 3) * k2 + (4 / 9) * k3)];
      },
    }[s(q, 'id') as 'kutta3']();
    byHand.forEach((value, i) => close(got[i] as number, value, 1e-12, `value ${i}`));
  },
  'rk-order': (q) => {
    const [b, c, flat] = [list(q, 'b'), list(q, 'c'), list(q, 'a')];
    const a = b.map((_, i) => flat.slice(i * b.length, i * b.length + i));
    close(observedOrder({ a, b, c }), nums(q)[0] as number, 0.12, 'observed convergence order');
  },
  'stability-function': (q) => {
    const method = TABLEAUX[s(q, 'id') as 'heun'];
    const R = fn(q, 'z');
    for (const z of [-1.7, 0.6]) close(R(z), rkStep(method, (_, y) => z * y, 0, 1, 1).y, 1e-12, 'one step on y′ = zy');
    const h = nums(q)[0] as number;
    const grows = (step: number) => {
      let y = 1;
      for (let i = 0; i < 4000; i++) y = rkStep(method, (_, v) => -n(q, 'lambda') * v, 0, y, step).y;
      return Math.abs(y) > 1.001;
    };
    assert.ok(!grows(h * 0.999) && grows(h * 1.001), 'limit seen in the numerical solution');
    assert.ok(amplification(stabilityPolynomial(method), -n(q, 'lambda') * h, 0) <= 1 + 1e-9);
  },
  'adaptive-step': (q) => {
    // With error C·h^{p+1}, the new step without the safety factor hits the tolerance exactly.
    const [p, h, tol, est] = [n(q, 'p'), n(q, 'h'), n(q, 'tol'), n(q, 'est')];
    const C = est / h ** (p + 1);
    close((C * ((nums(q)[0] as number) / 0.9) ** (p + 1)) / tol, 1, 1e-9, 'tolerance');
    assert.equal(chosen(q), est <= tol ? 'accepted' : 'rejected');
  },
  'system-euler': (q) => {
    const [slope, u1, u2] = nums(q) as [number, number, number];
    close(slope + n(q, 'p') * n(q, 'v0') + n(q, 'c') * n(q, 'y0'), n(q, 'k'), 1e-12, 'ODE at t = 0');
    close(u1, n(q, 'y0') + n(q, 'h') * n(q, 'v0'), 1e-12, 'u1');
    close(u2, n(q, 'v0') + n(q, 'h') * slope, 1e-12, 'u2');
  },
  lipschitz: (q) => {
    let largest = 0;
    for (let t = -40; t <= 40; t += 0.5)
      for (let y = -40; y <= 40; y += 0.25) largest = Math.max(largest, Math.abs(at(s(q, 'g'), { t, y })));
    if (n(q, 'L') > 0) close(largest, n(q, 'L'), 0.01, 'largest slope');
    else assert.ok(largest > 50, `unbounded, got ${largest}`);
    assert.equal(chosen(q).startsWith('Yes'), n(q, 'L') > 0);
  },
  periods: (q) => {
    const waves = list(q, 'waves');
    const T = nums(q)[0] as number;
    const f = (x: number) =>
      waves.length === 1
        ? Math.cos((waves[0] as number) * Math.PI * x + 1)
        : Math.cos((waves[0] as number) * Math.PI * x) + Math.sin((waves[1] as number) * Math.PI * x);
    const periodic = (p: number) => [0.1, 0.7, 1.9, 3.3].every((x) => Math.abs(f(x + p) - f(x)) < 1e-9);
    assert.ok(periodic(T), 'is a period');
    for (let k = 2; k <= 60; k++) assert.ok(!periodic(T / k), `T/${k} is not a period`);
  },
  'even-odd': (q) => {
    const c = coefficients(compile(s(q, 'f'), 'x'), Math.PI, 5, [0]);
    const zeroA = [c.a0, ...c.a].every((v) => Math.abs(v) < 1e-9);
    const zeroB = c.b.every((v) => Math.abs(v) < 1e-9);
    assert.equal(s(q, 'kind'), zeroA ? 'odd' : zeroB ? 'even' : 'neither');
  },
  'fourier-linear': (q) => {
    const c = coefficients(compile(s(q, 'f'), 'x'), n(q, 'L'), 6);
    close(nums(q)[0] as number, c.a0, 1e-10, 'a0');
    c.b.forEach((b, i) => close(fn(q, 'n')(i + 1), b, 1e-9, `b${i + 1}`));
    c.a.forEach((a) => close(a, 0, 1e-9, 'an'));
  },
  'half-range': (q) => {
    const [f, L] = [compile(s(q, 'f'), 'x'), n(q, 'L')];
    const odd = s(q, 'kind') === 'sine';
    const c = coefficients((x) => (x >= 0 ? f(x) : odd ? -f(-x) : f(-x)), L, 6, [0]);
    (odd ? c.b : c.a).forEach((v, i) => close(fn(q, 'n')(i + 1), v, 1e-9, `coefficient ${i + 1}`));
  },
  'trig-polynomial': (q) => {
    const c = coefficients(compile(s(q, 'f'), 'x'), Math.PI, 8);
    const [a0, a, b] = nums(q) as [number, number, number];
    close(a0, c.a0, 1e-9, 'a0');
    close(a, c.a[2 * n(q, 'm') - 1] as number, 1e-9, 'a');
    close(b, c.b[n(q, 'other') - 1] as number, 1e-9, 'b');
  },
  'jump-value': (q) => {
    const [p, slope, L] = [n(q, 'p'), n(q, 's'), n(q, 'L')];
    const N = 400;
    const S = (x: number) => {
      let sum = p;
      for (let k = 1; k <= N; k++) sum += ((-2 * slope * L * (-1) ** k) / (k * Math.PI)) * Math.sin((k * Math.PI * x) / L);
      return sum;
    };
    close(S(L), nums(q)[0] as number, 1e-9, 'value at the jump');
    let top = -Infinity;
    for (let i = 1; i < 60; i++) top = Math.max(top, S(L - (i * L) / (N * 15)));
    close((top - (p + slope * L)) / (2 * slope * L), (nums(q)[1] as number) / (2 * slope * L), 0.004, 'overshoot');
  },
  'decay-rate': (q) => {
    const pi = Math.PI;
    const bump = (x: number) => x * (pi - x);
    const f: Record<string, (x: number) => number> = {
      sawtooth: (x) => x,
      square: Math.sign,
      tent: Math.abs,
      abssin: (x) => Math.abs(Math.sin(x)),
      even: (x) => bump(Math.abs(x)),
      odd: (x) => Math.sign(x) * bump(Math.abs(x)),
      square2: (x) => x * x,
    };
    const c = coefficients(f[s(q, 'id')] as (x: number) => number, pi, 44, [0]);
    const size = (from: number) => Math.max(...c.a.slice(from, from + 4).map(Math.abs), ...c.b.slice(from, from + 4).map(Math.abs));
    close(Math.log(size(9) / size(39)) / Math.log(4), n(q, 'p'), 0.12, 'observed decay');
    assert.equal(chosen(q), ['$O(1/n)$', '$O(1/n^2)$', '$O(1/n^3)$'][n(q, 'p') - 1]);
  },
  parseval: (q) => {
    const f = compile(s(q, 'f'), 'x');
    const [a, b] = [-Math.PI, Math.PI];
    close(nums(q)[0] as number, integrate((x) => f(x) ** 2, a, b) / Math.PI, 1e-9, 'integral of f²');
    const c = coefficients(f, Math.PI, 2);
    const S2 = (x: number) =>
      c.a0 + [1, 2].reduce((sum, k) => sum + (c.a[k - 1] as number) * Math.cos(k * x) + (c.b[k - 1] as number) * Math.sin(k * x), 0);
    close(
      nums(q)[1] as number,
      integrate((x) => (f(x) - S2(x)) ** 2, a, b),
      1e-9,
      'square error',
    );
  },
  'fourier-pairs': (q) => {
    const [a, c] = [n(q, 'a'), n(q, 'c')];
    const f = { box: () => c, exp: (x: number) => c * Math.exp(-a * Math.abs(x)), gauss: (x: number) => c * Math.exp(-a * x * x) }[
      s(q, 'id') as 'box'
    ] as (x: number) => number;
    const end = s(q, 'id') === 'box' ? a : 30;
    for (const w of [0.7, 1.9])
      close(fn(q, 'w')(w), (2 * integrate((x) => f(x) * Math.cos(w * x), 0, end, 800)) / Math.sqrt(2 * Math.PI), 1e-8, 'integral');
  },
  'gaussian-convolution': (q) => {
    for (const x of [0, 0.9])
      close(
        fn(q, 'x')(x),
        integrate((p) => Math.exp(-n(q, 'a') * p * p - n(q, 'b') * (x - p) ** 2), -12, 12, 400),
        1e-9,
        'integral',
      );
  },
  'box-convolution': (q) => {
    const [a, b] = [n(q, 'a'), n(q, 'b')];
    list(q, 'xs').forEach((x, i) => {
      const m = 40000;
      let sum = 0;
      for (let k = 0; k < m; k++) {
        const p = ((k + 0.5) * a) / m;
        if (x - p > 0 && x - p < b) sum += a / m;
      }
      close(nums(q)[i] as number, sum, 2e-4, `x = ${x}`);
    });
  },
  'dft-four': (q) => {
    // Invert by hand: f = (1/4)·conj(F₄)·f̂, with f̂₃ the conjugate of f̂₁.
    const [F0, re, im, F2] = nums(q) as [number, number, number, number];
    const back = [F0 + F2 + 2 * re, F0 - F2 - 2 * im, F0 + F2 - 2 * re, F0 - F2 + 2 * im].map((v) => v / 4);
    list(q, 'f').forEach((v, i) => close(back[i] as number, v, 1e-12, `f${i}`));
  },
  'dft-frequency': (q) => {
    const [f, top] = nums(q) as [number, number];
    const period = 1 / f;
    close((n(q, 'N') * n(q, 'dt')) / period, n(q, 'n'), 1e-9, 'whole periods in the window');
    close(1 / top / n(q, 'dt'), 2, 1e-9, 'two samples per period');
  },
  'transform-rules': (q) => {
    // Try the rules on f = e^{−x²/2}, whose transform is e^{−w²/2}.
    const w = 0.8;
    const f = (x: number) => Math.exp((-x * x) / 2);
    const F = f(w);
    const hat = (g: (x: number) => number) => {
      const part = (trig: (x: number) => number) => integrate((x) => g(x) * trig(w * x), -14, 14, 400) / Math.sqrt(2 * Math.PI);
      return { re: part(Math.cos), im: -part(Math.sin) };
    };
    const a = 1.3;
    const tests: Record<string, [{ re: number; im: number }, { re: number; im: number }]> = {
      "f'(x)": [hat((x) => -x * f(x)), { re: 0, im: w * F }],
      "f''(x)": [hat((x) => (x * x - 1) * f(x)), { re: -w * w * F, im: 0 }],
      'x\\,f(x)': [hat((x) => x * f(x)), { re: 0, im: -w * F }],
      '(f*g)(x)': [hat((x) => Math.sqrt(Math.PI) * Math.exp((-x * x) / 4)), { re: Math.sqrt(2 * Math.PI) * F * F, im: 0 }],
      'f(x-a)': [hat((x) => f(x - a)), { re: Math.cos(w * a) * F, im: -Math.sin(w * a) * F }],
    };
    const pair = tests[s(q, 'ask')];
    assert.ok(pair, `no test for ${s(q, 'ask')}`);
    close(pair[0].re, pair[1].re, 1e-9, 'real part');
    close(pair[0].im, pair[1].im, 1e-9, 'imaginary part');
    assert.equal(chosen(q), s(q, 'right'));
  },
  'classify-pde': (q) => {
    // Classified again from the formula itself.
    const tex = s(q, 'tex');
    const nonlinear = /u\^2|\(u_x\)\^2|u\\,u_x/.test(tex);
    const source = /= 4|\\sin|= x$|e\^x/.test(tex);
    assert.equal(chosen(q), `${nonlinear ? 'Nonlinear' : 'Linear'}, ${source ? 'inhomogeneous' : 'homogeneous'}`);
  },
  'pde-parameter': (q) => {
    const [c, k, K, alpha] = [n(q, 'c'), n(q, 'k'), n(q, 'K'), nums(q)[0] as number];
    const x = 0.37;
    const second = (g: (z: number) => number) => (g(x + 1e-3) - 2 * g(x) + g(x - 1e-3)) / 1e-6;
    if (s(q, 'kind') === 'decay') {
      const u = (z: number, t: number) => Math.exp(alpha * t) * Math.sin(k * z);
      close(derivative((t) => u(x, t), 0.01, 1e-4) / (c * second((z) => u(z, 0.01))), 1, 1e-4, 'u_t = c u_xx');
    } else close(-c * second((z) => alpha * Math.sin(k * z)), K * Math.sin(k * x), 1e-4, 'steady equation');
  },
  'heat-modes': (q) => heatSolves(q, 1),
  'wave-modes': (q) => {
    heatSolves(q, 2);
    close(
      derivative((t) => at(s(q, 'u'), { x: 0.9, t }), 0, 1e-3),
      0,
      1e-6,
      'released from rest',
    );
  },
  'heat-coefficients': (q) => {
    const f = compile(s(q, 'f'), 'x');
    for (let k = 1; k <= 5; k++)
      close(fn(q, 'n', 1)(k), (2 / Math.PI) * integrate((x) => f(x) * Math.sin(k * x), 0, Math.PI), 1e-9, `B${k}`);
    const rate = fn(q, 'n')(3);
    close(rate, 9 * n(q, 'c'), 1e-12, 'decay rate');
  },
  'separate-variables': (q) => {
    const [mu, rate] = nums(q) as [number, number];
    close(Math.sin(Math.sqrt(mu) * n(q, 'L')), 0, 1e-9, 'boundary condition');
    close((Math.sqrt(mu) * n(q, 'L')) / Math.PI, n(q, 'n'), 1e-9, 'number of half waves');
    close(rate / mu, n(q, 'c'), 1e-12, 'rate');
  },
  'heat-fourier': (q) => {
    // Compare with the transform of the known solution (1 + 4act)^{-1/2} exp(−ax²/(1 + 4act)).
    const [a, c] = [n(q, 'a'), n(q, 'c')];
    for (const t of [0, 0.3]) {
      const width = 1 + 4 * a * c * t;
      const w = 0.9;
      const hat =
        (2 * integrate((x) => (Math.exp((-a * x * x) / width) / Math.sqrt(width)) * Math.cos(w * x), 0, 60, 900)) / Math.sqrt(2 * Math.PI);
      close(at(expr(q).expr, { w, t }), hat, 1e-8, `t = ${t}`);
    }
  },
};
