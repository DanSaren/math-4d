import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade } from '../src/content/grade.ts';
import { formula, num } from '../src/content/questions/helpers.ts';
import { compile, evaluate, ParseError, parse, toTex } from '../src/math/expr.ts';
import { dec, fixed, plain, q } from '../src/math/format.ts';
import { dft } from '../src/math/fourier.ts';
import { chebyshev, dividedDifferences, lagrange } from '../src/math/interpolation.ts';
import { orderOf, realStabilityLimit, stabilityPolynomial, TABLEAUX } from '../src/math/ode.ts';
import { close } from './helpers.ts';

const value = (source: string, scope = {}) => evaluate(parse(source, Object.keys(scope)), scope);

test('formulas: precedence and implicit multiplication', () => {
  assert.equal(value('2+3*4^2'), 50);
  assert.equal(value('-2^2'), -4);
  assert.equal(value('2^3^2'), 512);
  assert.equal(value('2^-1'), 0.5);
  assert.equal(value('6/2(1+2)'), 9);
  assert.equal(value('3t(t-1)', { t: 4 }), 36);
  assert.equal(value('t e^(2t)', { t: 1 }), Math.E ** 2);
  assert.equal(value('u(t-2) + u', { t: 3, u: 5 }) > 0, true);
  assert.equal(value('0,5'), 0.5);
  assert.equal(value('5e-4'), 5e-4);
  assert.equal(value('2e', {}), 2 * Math.E);
  close(value('sin(pi/6)'), 0.5, 1e-15, 'sin');
});

test('formulas: mistakes are explained', () => {
  for (const bad of ['', '2+', '(1+2', '3)', 'sin 2', 'foo', '2 $ 3', '*3']) assert.throws(() => parse(bad), ParseError, bad);
});

test('formulas: TeX', () => {
  assert.equal(toTex('1*x + 0', ['x']), 'x');
  assert.equal(toTex('3 - (-2)*x', ['x']), '3 + 2x');
  assert.equal(toTex('(-3/4)*x', ['x']), '-\\frac{3}{4} x');
  assert.equal(toTex('exp(-2*t)', ['t']), 'e^{-2t}');
  assert.equal(toTex('2 - (x - 1)', ['x']), '2 - \\left(x - 1\\right)');
});

test('grading accepts every correct form and explains mistakes in writing', () => {
  const part = formula('y', '2*exp(-t) - exp(-2*t)', 't');
  for (const same of ['2e^(-t) - e^(-2t)', 'exp(-t)(2 - exp(-t))', '-exp(-2t)+2/exp(t)']) assert.ok(grade(part, same).ok, same);
  assert.ok(!grade(part, '2exp(-t) + exp(-2t)').ok);
  assert.match(grade(part, 'sin t').message ?? '', /parentheses/);
  assert.ok(grade(num('x', 1 / 3), '0.333').ok);
  assert.ok(grade(num('x', 1 / 3), '1/3').ok);
  assert.ok(!grade(num('x', 0.00356), '0.0031').ok, 'small numbers are compared relatively');
  assert.ok(!grade(formula('y', 'exp(6*t)/2 + 1/2', 't'), 'exp(6t)/2 + 3/2').ok, 'a wrong constant is seen next to a large exponential');
});

test('numbers are written well', () => {
  assert.equal(q(6, -8), '(-3/4)');
  assert.equal(q(4, 2), '2');
  assert.equal(dec(0.00012345), '1.234\\cdot 10^{-4}');
  assert.equal(dec(2.5), '2.5');
});

test('all tableaux have the order they claim, also in practice', () => {
  for (const [id, method] of Object.entries(TABLEAUX)) {
    assert.equal(orderOf(method), method.order, id);
    method.c.forEach((c, i) =>
      close(
        (method.a[i] as number[]).reduce((s, a) => s + a, 0),
        c,
        1e-14,
        `${id}: row sum ${i}`,
      ),
    );
  }
});

test('stability limits on the real axis', () => {
  close(realStabilityLimit(stabilityPolynomial(TABLEAUX.euler)), 2, 1e-9, 'Euler');
  close(realStabilityLimit(stabilityPolynomial(TABLEAUX.heun)), 2, 1e-9, 'Heun');
  close(realStabilityLimit(stabilityPolynomial(TABLEAUX.ralston3)), 2.5127453266, 1e-9, 'third order');
  close(realStabilityLimit(stabilityPolynomial(TABLEAUX.rk4)), 2.7852935634, 1e-9, 'RK4');
});

test('interpolation and DFT', () => {
  const points = [
    [-1, 1 / 81],
    [0, 1 / 3],
    [1, 1],
    [2, 1 / 3],
  ] as const;
  close(dividedDifferences(points)[3]?.[0] as number, -68 / 243, 1e-14, 'third difference');
  close(lagrange(points)(2), 1 / 3, 1e-14, 'node');
  close(chebyshev(3)[0] as number, Math.sqrt(3) / 2, 1e-14, 'Chebyshev');
  assert.deepEqual(
    dft([1, 0, -1, 0]).map((z) => Math.round(z.re)),
    [0, 2, 0, 2],
  );
  close(compile('x^2', 'x')(3), 9, 0, 'compile');
});

test('numbers as plain text', () => {
  assert.equal(plain(-0.04378), '−0.0438');
  assert.equal(plain(0.0000271), '2.71·10⁻⁵');
  assert.equal(plain(0), '0');
  assert.equal(fixed(-0.0001, 2), '0.00');
  assert.equal(fixed(-1.234, 1), '−1.2');
});
