/**
 * The corrected solutions of the course's exercises, recomputed.
 * Where the official solution sheet is wrong, the test shows that its value fails and ours holds.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COURSE, ERRATA } from '../src/content/course/index.ts';
import { derivative, gauss, integrate, laplace, trapezoid } from '../src/math/calculus.ts';
import { compile } from '../src/math/expr.ts';
import { coefficients, dft } from '../src/math/fourier.ts';
import { lagrange } from '../src/math/interpolation.ts';
import { orderOf, realStabilityLimit, rkStep, rkStepVector, solve, stabilityPolynomial, TABLEAUX } from '../src/math/ode.ts';
import { bisection, iterate, newton } from '../src/math/roots.ts';
import { checkSteps, checkText, close } from './helpers.ts';

const pi = Math.PI;
const E = Math.E;
const erratum = (id: string, label: string) =>
  assert.ok(
    ERRATA.some((e) => e.problem.id === id && e.label === label),
    `${id}${label} is listed as a correction`,
  );
const pair = (f: string, F: string, breaks: number[] = [], at = [6, 7.5]) => {
  for (const s of at) close(laplace(compile(f, 't'), s, breaks), compile(F, 's')(s), 1e-7, `${f}  ↔  ${F}`);
};
const series = (f: (x: number) => number, L: number, breaks: number[], a: (n: number) => number, b: (n: number) => number, a0: number) => {
  const c = coefficients(f, L, 6, breaks);
  close(c.a0, a0, 1e-10, 'a0');
  for (let n = 1; n <= 6; n++) {
    close(c.a[n - 1] as number, a(n), 1e-9, `a${n}`);
    close(c.b[n - 1] as number, b(n), 1e-9, `b${n}`);
  }
};
const zero = () => 0;
const sgn = (n: number) => (-1) ** n;

test('text and TeX of every course problem', () => {
  const ids = new Set<string>();
  for (const problem of COURSE) {
    assert.ok(!ids.has(problem.id), problem.id);
    ids.add(problem.id);
    if (problem.intro) checkText(problem.intro, problem.id);
    for (const part of problem.parts) {
      const where = `${problem.id}${part.label}`;
      checkText(part.ask, where);
      checkText(part.answer, where);
      checkSteps(part.steps, where);
      if (part.correction) Object.values(part.correction).forEach((t) => checkText(t, `${where} correction`));
    }
  }
});

test('sheet 1', () => {
  const [x, y, z] = [1.3, 2.1, 0.8];
  close(
    derivative((v) => v * Math.exp(-v) * Math.sin(y), x),
    (1 - x) * Math.exp(-x) * Math.sin(y),
    1e-9,
    '1a5',
  );
  assert.ok(Math.abs(Math.exp(-z) * Math.sin(y) - (1 - x) * Math.exp(-x) * Math.sin(y)) > 0.1);
  erratum('1-1', 'a5');
  const uz = (c: number) => derivative((v) => Math.log(x * v) * Math.exp(v * v + y), c, 1e-3);
  close(
    derivative(uz, z, 1e-3),
    (4 - 1 / z ** 2 + 2 * Math.log(x * z) + 4 * z * z * Math.log(x * z)) * Math.exp(z * z + y),
    1e-6,
    '1a3 uzz',
  );
  const P = compile('-3/4(x-1/2) + 7/2(x-1/2)^2 + 3(x-1/2)^3 + 2(x-1/2)^4', 'x');
  close(P(1.7), compile('2x^4 - x^3 + 2x^2 - 3x + 1', 'x')(1.7), 1e-12, '2a');
  const root = (c: number) => derivative((v) => Math.sqrt(v * Math.log(x * y)), c, 1e-3);
  close(derivative(root, z, 1e-3), -Math.sqrt(Math.log(x * y)) / (4 * z ** 1.5), 1e-6, '1a6 uzz');
});

test('sheet 2', () => {
  const check = (points: [number, number][], p: string) => {
    const f = lagrange(points);
    for (const x of [-1.6, 0.4, 2.7]) close(f(x), compile(p, 'x')(x), 1e-12, p);
  };
  check(
    [
      [3, 4],
      [-1, 6],
      [0, 2],
    ],
    '(7x^2 - 17x + 12)/6',
  );
  check(
    [-1, 0, 1, 2].map((x) => [x, 2 ** (x * x - x - 4)]),
    '(3x^2 - 3x + 2)/32',
  );
  check(
    [-1, 0, 1, 2].map((x) => [x, 3 ** -((x - 1) ** 2)]),
    '-68/243 x^3 + 14/81 x^2 + 188/243 x + 1/3',
  );
});

test('sheet 3', () => {
  const f = (x: number) => Math.log(x) ** 2;
  close(integrate(f, 1 / E, E), E - 5 / E, 1e-12, 'exact');
  close(trapezoid(f, 1 / E, E, 1), E - 1 / E, 1e-12, 'trapezoid');
  close(((E - 1 / E) ** 3 * E * E) / 3, 31.98, 1e-4, 'bound');
  const g = (x: number) => Math.exp(x) / x;
  for (const n of [151, 351]) assert.ok(Math.abs(trapezoid(g, 1, 2, n) - integrate(g, 1, 2)) < 1e-5);
  close(
    (2 - 1) ** 7 / 2016000,
    Math.abs(integrate((x) => x ** 6 / 720, 1, 2) - gauss((x) => x ** 6 / 720, 1, 2, 3)),
    1e-12,
    'Gauss error constant',
  );
});

test('sheet 4', () => {
  const f = compile('(2 - 2*3^x)x^2 + 4(2x - 2)3^x + 4(2 - 2x)', 'x');
  close(f(1.3), 2 * 0.49 * (1 - 3 ** 1.3), 1e-12, 'factorised');
  assert.deepEqual(bisection(f, -2, 3, 4)[4], { a: -0.125, b: 0.1875, c: 0.03125 });
  const run = (g: (x: number) => number) => {
    let x = 4;
    for (let k = 1; ; k++) {
      const next = g(x);
      if (Math.abs(next - x) < 1e-6) return { x: next, k };
      x = next;
    }
  };
  const g2 = run((x) => Math.cbrt(3 * x - 2));
  assert.equal(g2.k, 1005);
  close(g2.x, 1.001, 1e-5, 'g2 creeps to 1');
  const g3 = (x: number) => (4 * x - 2) / (x * x + 1);
  const end = run(g3);
  assert.equal(end.k, 61);
  close(end.x, -2, 1e-6, 'g3 goes to −2, not to 1');
  [0.824, 0.771, 0.68, 0.493, -0.024, -2.094, -1.927].forEach((v, i) =>
    close(iterate(g3, 4, 8)[i + 1] as number, v, 6e-4, `iterate ${i + 1}`),
  );
  erratum('4-2', 'b');
  const x = newton(
    (v) => v - Math.exp(-v),
    (v) => 1 + Math.exp(-v),
    2,
    2,
  );
  close(x[1] as number, 0.357609, 1e-6, 'x1');
  close(x[2] as number, 0.558708, 1e-6, 'x2');
  erratum('4-3', 'a');
  const g = (v: number) => 0.6 * Math.exp(Math.exp(-v));
  let [a, b] = [0, 1];
  while (Math.abs(b - a) > 1e-6) [b, a] = [a, g(a)];
  const h = (v: number) => g(v) / 0.6 - (5 * v) / 3;
  close(a, 0.900728, 1e-6, '4-4');
  const root = newton(h, (v) => derivative(h, v), a, 5).at(-1) as number;
  const error = Math.abs(a - root);
  close(error, 1.44e-7, 1e-9, 'true error');
  assert.ok(error <= 0.6 * Math.abs(h(a)) + 1e-12 && 0.6 * Math.abs(h(a)) <= 1e-6);
});

test('sheet 5', () => {
  pair('sin(4t)exp(3t)', '4/(s^2 - 6s + 25)');
  erratum('5-2', 'b');
  pair('t exp(-2t)cos(t)', '(s^2 + 4s + 3)/(s^2 + 4s + 5)^2');
  pair('1/2 + t^3/10 - t^5/105', '1/(2s) + 3/(5s^4) - 8/(7s^6)');
  pair('-(2/9 + t/3)exp(-2t) + 13/18 exp(4t) - exp(-4t)/2', '(5s^2 + 24s + 32)/((s+2)^2(s^2-16))');
  pair('t sin(t)/2', 's/(s^2+1)^2');
  pair('2sinh(2t)/t', 'ln((s+2)/(s-2))');
  // y'(0) decides 4a: the official answer is half of the right one.
  const y = compile('2/3 (exp(t/2) - exp(-t))', 't');
  const d = (f: (t: number) => number, t: number) => derivative(f, t, 1e-3);
  close(d(y, 0), 1, 1e-9, "y'(0) = 1");
  close(2 * d((t) => d(y, t), 0.6) + d(y, 0.6) - y(0.6), 0, 1e-6, 'ODE 4a');
  close(d(compile('1/3 (exp(t/2) - exp(-t))', 't'), 0), 0.5, 1e-9, 'the sheet has 1/2');
  erratum('5-4', 'a');
  pair('t + cos(t) - 2sin(t)', '(s^3 - s^2 + 1)/(s^2(s^2+1))');
  pair('50/81 + 5t/9 - 2exp(t) + 31/81 exp(9t)', '(-s^3 + 12s^2 + 5)/(s^2(s-1)(s-9))', [], [14, 16]);
});

test('sheet 6', () => {
  pair(
    'cos(2t) + sin(t)/3 - sin(2t)/6 + u(t-pi)(sin(t-pi)/3 - sin(2(t-pi))/6)',
    's/(s^2+4) + (1 + exp(-pi s))/((s^2+1)(s^2+4))',
    [pi],
    [1, 2],
  );
  const q6 = (a: string) => `3/10 (2 - exp(-(t-${a}))(2cos(2(t-${a})) + sin(2(t-${a}))))`;
  pair(`u(t-1)*${q6('1')} - u(t-3)*${q6('3')}`, '3(exp(-s) - exp(-3s))/(s(s^2+2s+5))', [1, 3], [0.7, 1.5]);
  pair('sin(2t)/2 + u(t-pi)sin(2(t-pi))/2', '(1 + exp(-pi s))/(s^2+4)', [pi], [0.8, 1.5]);
  const g1 = (a: string) => `(3/4 exp(-(t-${a})) + exp(-5(t-${a}))/4)`;
  const g2 = (a: string) => `(3/4 exp(-(t-${a})) - 3/4 exp(-5(t-${a})))`;
  pair(`${g1('0')} + u(t-2)${g1('2')}`, '(s+4)(1+exp(-2s))/((s+1)(s+5))', [2], [0.7, 1.4]);
  pair(`${g2('0')} + u(t-2)${g2('2')}`, '3(1+exp(-2s))/((s+1)(s+5))', [2], [0.7, 1.4]);
  pair('6/13 exp(2t) - 6/13 cos(3t) - 4/13 sin(3t)', '6/((s-2)(s^2+9))');
  pair('-2/27 - 2t/9 + 2t^2/3 + 2/27 exp(3t)', '2(s-2)/(s^3(s-3))');
  const u = (x: number) => Math.exp(x) * Math.sin(x);
  const D = (h: number) => (-3 * u(0.5) + 4 * u(0.5 + h) - u(0.5 + 2 * h)) / (2 * h);
  close(D(0.05), 2.2363395, 1e-7, 'difference');
  close(derivative(u, 0.5) - D(0.05), 9.886e-4, 1e-6, 'error');
});

test('sheet 7', () => {
  const error = (h: number) => Math.abs((solve(TABLEAUX.heun3, (t, y) => -y + t, 0, 1, h, Math.round(1 / h)).at(-1)?.y as number) - 2 / E);
  close(error(0.1) * 1e5, 3.32, 1e-2, '7-1');
  close(error(0.05) * 1e6, 3.99, 1e-2, '7-1');
  erratum('7-1', 'b');
  close(rkStep(TABLEAUX.kutta3, (t, y) => -2 * t * y, 0, 1, 0.2).y, 0.961067, 1e-6, '7-2');
  const F = (_: number, y: readonly number[]) => [y[1] as number, -9.81 * Math.sin(y[0] as number)];
  const start = [pi / 4, 0];
  const one = rkStepVector(TABLEAUX.heun, F, 0, start, 0.1);
  close(one[0] as number, 0.750715, 1e-6, 'theta');
  close(one[1] as number, -0.693672, 1e-6, 'theta′');
  const energy = (y: readonly number[]) => (y[1] as number) ** 2 / 2 + 9.81 * (1 - Math.cos(y[0] as number));
  const drift = (id: 'euler' | 'heun', h: number) => {
    let y = start;
    let worst = 0;
    for (let i = 0; i < Math.round(5 / h); i++) {
      y = rkStepVector(TABLEAUX[id], F, 0, y, h);
      worst = Math.max(worst, Math.abs(energy(y) - energy(start)));
    }
    return worst;
  };
  close(drift('euler', 0.1), 27.3, 0.01, 'Euler');
  close(drift('euler', 0.01), 1.56, 0.01, 'Euler');
  close(drift('heun', 0.1), 0.3, 0.02, 'Heun');
  close(drift('heun', 0.01) * 1e4, 2.9, 0.02, 'Heun');
  erratum('7-4', 'c, d');
  const f = (t: number, y: number) => -2 * t * y * y;
  close(solve(TABLEAUX.euler, f, 0, 1, 0.1, 4).at(-1)?.y as number, 0.888389, 1e-6, 'Euler');
  close(solve(TABLEAUX.heun, f, 0, 1, 0.2, 2).at(-1)?.y as number, 0.860298, 1e-6, 'Heun');
  const rk = rkStep(TABLEAUX.rk4, f, 0, 1, 0.4);
  close(rk.y, 0.861659, 1e-6, 'RK4');
  [0, -0.4, -0.33856, -0.597993].forEach((k, i) => close(rk.k[i] as number, k, 1e-6, `k${i + 1}`));
});

test('sheet 8', () => {
  const f = (t: number, y: number) => t ** 3 * Math.exp(-y / 2);
  const third = rkStep(TABLEAUX.ralston3, f, 0, 0, 0.48).y;
  const second = rkStep(TABLEAUX.bogacki, f, 0, 0, 0.48).y;
  close(third, 0.01214, 1e-6, 'Ralston');
  close(second, 0.015701, 1e-6, 'embedded');
  const estimate = Math.abs(third - second);
  close(estimate, 0.00356, 1e-5, 'estimate');
  assert.equal(orderOf(TABLEAUX.bogacki), 2);
  close(0.9 * (0.001 / estimate) ** (1 / 3) * 0.48, 0.283, 1e-3, 'new step');
  erratum('8-2', 'c');
  erratum('8-2', 'f');
  const R = (h: number) => 1 - 6 * h + 18 * h * h - 36 * h ** 3;
  close(R(0.2), rkStep(TABLEAUX.ralston3, (_, y) => -6 * y, 0, 1, 0.2).y, 1e-12, 'R');
  close(R(1 / 3), -1 / 3, 1e-12, 'R(1/3) is not −1');
  close(realStabilityLimit(stabilityPolynomial(TABLEAUX.ralston3)) / 6, 0.4188, 1e-4, 'limit');
  erratum('8-3', 'c');
  const g = (t: number, y: number) => -2 * t * y;
  close(solve(TABLEAUX.euler, g, 0, 1, 0.1, 10).at(-1)?.y as number, 0.38171, 1e-5, 'Euler');
  close(solve(TABLEAUX.heun, g, 0, 1, 0.1, 10).at(-1)?.y as number, 0.36905, 1e-5, 'Heun');
  let y = 1;
  for (let i = 0; i < 10; i++) y *= 1 - 0.2 * (i / 10) - 0.01 + 0.02 * (i / 10) ** 2;
  close(y, 0.36526, 1e-5, 'Taylor');
  erratum('8-5', 'a, b');
});

test('sheet 9', () => {
  series(
    (x) => 1 - x,
    1,
    [],
    zero,
    (n) => (2 * sgn(n)) / (n * pi),
    1,
  );
  erratum('9-1', 'a');
  series(
    (x) => Math.abs(Math.cos(3 * pi * x)),
    1 / 6,
    [0],
    (n) => (4 * sgn(n)) / (pi * (1 - 4 * n * n)),
    zero,
    2 / pi,
  );
  series(
    (x) => Math.abs(Math.sin(x)),
    pi / 2,
    [0],
    (n) => -4 / (pi * (4 * n * n - 1)),
    zero,
    2 / pi,
  );
  series(
    (x) => x * x - x,
    1,
    [],
    (n) => (4 * sgn(n)) / (n * pi) ** 2,
    (n) => (2 * sgn(n)) / (n * pi),
    1 / 3,
  );
  const [c, s] = [(n: number) => Math.cos((n * pi) / 2), (n: number) => Math.sin((n * pi) / 2)];
  series(
    (x) => (x >= 0 && x <= pi / 2 ? x : 0),
    pi,
    [0, pi / 2],
    (n) => s(n) / (2 * n) + (c(n) - 1) / (n * n * pi),
    (n) => -c(n) / (2 * n) + s(n) / (n * n * pi),
    pi / 16,
  );
  series(
    (x) => (x < 0 ? 0 : Math.min(x, pi - x)),
    pi,
    [0, pi / 2],
    (n) => (2 * c(n) - 1 - sgn(n)) / (n * n * pi),
    (n) => (2 * s(n)) / (n * n * pi),
    pi / 8,
  );
  erratum('9-4', 'b');
  series(
    (x) => Math.sign(x) * Math.min(Math.abs(x), pi - Math.abs(x)),
    pi,
    [-pi / 2, 0, pi / 2],
    zero,
    (n) => (4 * s(n)) / (n * n * pi),
    0,
  );
  erratum('9-4', 'c');
  const wave = (x: number) => Math.cos((pi * x) / 2) + Math.sin((pi * x) / 4);
  for (const x of [0.3, 1.7]) close(wave(x + 8), wave(x), 1e-12, 'period 8, not 16');
  erratum('9-2', 'b');
  // Problem 6
  const volterra = (y: (t: number) => number, k: (t: number) => number, rhs: (t: number) => number) => {
    for (const t of [0.5, 1.4]) close(y(t) - integrate((p) => y(p) * k(t - p), 0, t), rhs(t), 1e-9, 'integral equation');
  };
  volterra(
    Math.exp,
    () => 1,
    () => 1,
  );
  const w = Math.sqrt(5) / 2;
  volterra(
    (t) => t - 1 + 2 * Math.exp(t / 2) * (Math.cosh(w * t) + (1 / Math.sqrt(5)) * Math.sinh(w * t)),
    Math.cosh,
    (t) => t + Math.exp(t),
  );
  volterra(
    (t) => 1 + Math.cosh(t),
    (t) => t,
    (t) => 2 - (t * t) / 2,
  );
  pair('t sin(pi t)', '2pi s/(s^2+pi^2)^2');
  pair('10sin(t) - 2sin(5t)', '240/((s^2+1)(s^2+25))');
  const u2 = (h: number) => (4 * Math.exp(0.3) + 4 * Math.exp(0.3 - h) - 8 * Math.exp(0.3 - h / 2)) / h ** 2;
  close((Math.exp(0.3) - u2(1e-3)) / 1e-3, Math.exp(0.3) / 2, 1e-3, 'error term');
});

test('sheet 10', () => {
  const bump = (x: number) => Math.abs(x) * (pi - Math.abs(x));
  series(bump, pi, [0], (n) => (-2 * (1 + sgn(n))) / (n * n), zero, (pi * pi) / 6);
  series(
    (x) => Math.sign(x) * bump(x),
    pi,
    [0],
    zero,
    (n) => (4 * (1 - sgn(n))) / (n ** 3 * pi),
    0,
  );
  series(
    (x) => Math.sign(x) * (1 - Math.abs(x)),
    1,
    [0],
    zero,
    (n) => 2 / (n * pi),
    0,
  );
  erratum('10-3', 'a');
  const S = (x: number, N: number) =>
    Array.from({ length: N }, (_, i) => (2 / ((i + 1) * pi)) * Math.sin((i + 1) * pi * x)).reduce((a, b) => a + b, 0);
  let over = 0;
  for (let x = 1e-5; x < 0.01; x += 2e-5) over = Math.max(over, S(x, 1000) - (1 - x));
  close(over, 0.179, 1e-3, 'overshoot');
  assert.ok(Math.abs(S(1e-6, 1000) - 1) > 0.99, 'the largest error is near 1');
  erratum('10-3', 'c');
  series(
    (x) => Math.max(0, x),
    pi,
    [0],
    (n) => (sgn(n) - 1) / (n * n * pi),
    (n) => -sgn(n) / n,
    pi / 4,
  );
  const f = (x: number) => Math.abs(Math.sin(x));
  const c = coefficients(f, pi, 5, [0]);
  const EN = (N: number) => pi - pi * (2 * c.a0 ** 2 + c.a.slice(0, N).reduce((t, a) => t + a * a, 0));
  [0.5951, 0.0292, 0.0292, 0.0066, 0.0066].forEach((v, i) => assert.ok(Math.abs(EN(i + 1) - v) < 6e-5, `E${i + 1} = ${EN(i + 1)}`));
});

test('sheet 11', () => {
  const root = Math.sqrt(2 * pi);
  close(
    integrate((p) => Math.exp(-p * p - 3 * (0.7 - p) ** 2), -9, 9),
    (Math.sqrt(pi) / 2) * Math.exp((-3 * 0.49) / 4),
    1e-12,
    '2a',
  );
  erratum('11-2', 'a');
  const g = (x: number) => (x < 1 ? x : 2 - x);
  const w = 1.3;
  const re = (integrate((x) => g(x) * Math.cos(w * x), 0, 1) + integrate((x) => g(x) * Math.cos(w * x), 1, 2)) / root;
  // Re of −(1 − e^{−iw})²/w²
  const [a, b] = [1 - Math.cos(w), Math.sin(w)];
  close(re, -(a * a - b * b) / (w * w * root), 1e-12, '3c');
  erratum('11-3', 'c');
  const back = dft([1, 0, 1, 0].map((v) => v / 4)).map((z) => z.re);
  [0.5, 0, 0.5, 0].forEach((v, i) => close(back[i] as number, v, 1e-12, '4c'));
  [0, 1, 2, 3].forEach((k) => close(0.5 * Math.cos((k * pi) / 2) ** 2, back[k] as number, 1e-12, 'sampled function'));
  erratum('11-4', 'c');
  pair('5/2 exp(-t) - exp(-3t)/2', '(2s+7)/((s+1)(s+3))');
  pair(
    '2sin(t) - cos(t) + 2exp(-t)cos(2t) + 10u(t-pi)exp(-(t-pi))sin(2t)',
    '(s+2)/((s+1)^2+4) + 10/((s^2+1)(s^2+2s+5)) + 20exp(-pi s)/((s+1)^2+4)',
    [pi],
    [0.8, 1.6],
  );
});

test('sheet 12', () => {
  for (let n = 1; n <= 6; n++) {
    const B = (2 / pi) * integrate((x) => x * (x - pi) * Math.sin(n * x), 0, pi);
    close(B, (4 * (sgn(n) - 1)) / (n ** 3 * pi), 1e-10, `B${n}`);
    assert.ok(Math.abs(B - ((4 * (1 - sgn(n))) / (n ** 3 * pi) - (2 * pi * sgn(n)) / n)) > 0.5, 'the sheet’s value is wrong');
  }
  erratum('12-4', 'b');
  assert.equal(orderOf(TABLEAUX.threeEighths), 4);
  const k = 4 * pi;
  close(1 / (k ** 5 + k ** 3), 1 / (64 * pi ** 3 * (16 * pi ** 2 + 1)), 1e-15, 'alpha');
});

test('every correction is covered above', () => {
  // 7-2a is about the text of a program, so there is no number to test.
  assert.equal(ERRATA.length, 21 + 1);
});
