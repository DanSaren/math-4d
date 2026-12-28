import assert from 'node:assert/strict';
import { test } from 'node:test';
import { derivative, type Fn, integrate, laplace, trapezoid } from '../src/math/calculus.ts';
import {
  CONVOLUTIONS,
  dAlembert,
  everywhere,
  extend,
  HALF_RANGE,
  HEAT,
  heatSolution,
  INTEGRALS,
  impulse,
  LAPLACE_PAIRS,
  lineHeat,
  PERIODIC,
  PULSE_LENGTH,
  pluck,
  pulse,
  SIGNALS,
  SMOOTH_ROOTS,
  seriesOf,
  TAYLOR,
  TRANSFORMS,
  taylorCoefficients,
} from '../src/math/examples.ts';
import { dft, partialSum } from '../src/math/fourier.ts';

const close = (a: number, b: number, tolerance: number, what: string) => assert.ok(Math.abs(a - b) <= tolerance, `${what}: ${a} and ${b}`);
const second = (f: Fn, x: number, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

test('derivatives behind the Taylor figure', () => {
  for (const [id, f] of Object.entries(TAYLOR)) {
    for (const x of [0.4, 0.9]) {
      for (let n = 0; n < 6; n++)
        close(
          derivative((t) => f.d(n, t), x),
          f.d(n + 1, x),
          1e-6 * Math.max(1, Math.abs(f.d(n + 1, x))),
          `${id}, derivative ${n + 1}`,
        );
    }
  }
  assert.deepEqual(taylorCoefficients(TAYLOR.quartic, 0, 5), [1, -3, 2, -1, 2, 0]);
});

test('exact integrals and derivatives', () => {
  for (const [id, { f, a, b, exact }] of Object.entries(INTEGRALS)) close(integrate(f, a, b), exact, 1e-9, id);
  for (const [id, { f, df }] of Object.entries(SMOOTH_ROOTS)) close(derivative(f, 0.7), df(0.7), 1e-8, id);
  const { f, a, b, exact } = INTEGRALS.bump;
  close((exact - trapezoid(f, a, b, 8)) / (exact - trapezoid(f, a, b, 16)), 4, 0.1, 'the error falls by 4');
});

test('Laplace pairs', () => {
  for (const [id, { f, F }] of Object.entries(LAPLACE_PAIRS)) for (const s of [0.5, 1.3]) close(laplace(f, s), F(s), 1e-6, id);
});

test('forced oscillators satisfy their equations', () => {
  for (const damping of [0, 0.4, 1]) {
    const at = 1.3;
    const hit = impulse(at, damping).y;
    const push = pulse(at, damping).y;
    for (const t of [0.6, 2.1, 4.4]) {
      close(second(hit, t) + 2 * damping * derivative(hit, t) + 4 * hit(t), 0, 1e-5, 'impulse');
      const force = t >= at && t < at + PULSE_LENGTH ? 3 : 0;
      close(second(push, t) + 2 * damping * derivative(push, t) + 5 * push(t), force, 1e-5, 'pulse');
    }
    const h = 1e-6;
    close((hit(h) - hit(0)) / h, 1, 1e-4, 'initial velocity');
    close((hit(at + h) - hit(at)) / h - (hit(at) - hit(at - h)) / h, 1, 1e-4, 'the velocity jumps by 1');
  }
  close(impulse(Math.PI, 0).y(4), Math.sin(8), 1e-12, 'in phase: sin 2t');
  close(impulse(Math.PI / 2, 0).y(4), 0, 1e-12, 'out of phase: at rest');
});

test('convolutions', () => {
  for (const [id, { f, g, result, causal }] of Object.entries(CONVOLUTIONS)) {
    for (const t of [0.35, 1, 1.6]) {
      const [a, b] = causal ? [0, t] : [-8, 8];
      close(
        integrate((p) => f(p) * g(t - p), a, b, 4000),
        result(t),
        1e-3,
        `${id} at ${t}`,
      );
    }
  }
});

test('Fourier examples: listed jumps are the only jumps, and the series converges', () => {
  const extended = Object.values(HALF_RANGE).flatMap((h) => (['even', 'odd', 'periodic'] as const).map((k) => extend(h, k)));
  for (const p of [...Object.values(PERIODIC), ...extended]) {
    const f = everywhere(p);
    for (let i = 0; i < 40; i++) {
      const x = -p.L + (i * p.L) / 20;
      const jumps = Math.abs(f(x + 1e-7) - f(x - 1e-7)) > 1e-3;
      const listed = p.jumps.some((j) => Math.abs(Math.abs(x) - j) < 1e-9 && (j === p.L || Math.abs(x - j) < 1e-9));
      assert.equal(jumps, listed, `${p.tex} at ${x}`);
    }
    const sum = partialSum(seriesOf(p, 80), p.L, 80);
    close(sum(0.371 * p.L), f(0.371 * p.L), 0.05, p.tex);
  }
  close(partialSum(seriesOf(PERIODIC.gibbs, 200), 1, 200)(1 / 200), 1.179, 0.01, 'Gibbs peak');
});

test('Fourier transforms and the sampled signals', () => {
  for (const [id, { f, F }] of Object.entries(TRANSFORMS)) {
    for (const a of [0.7, 1.6]) {
      for (const w of [0, 0.8, 2.3]) {
        const g: Fn = (x) => f(x, a) * Math.cos(w * x);
        const half = id === 'box' ? integrate(g, 0, a) : integrate(g, 0, 40, 2000);
        close((2 * half) / Math.sqrt(2 * Math.PI), F(w, a), 1e-6, id);
      }
    }
  }
  const { f, N } = SIGNALS.course;
  const sizes = dft(Array.from({ length: N }, (_, k) => f(k / N))).map((c) => Math.hypot(c.re, c.im));
  assert.deepEqual(
    sizes.flatMap((s, n) => (s > 1e-9 && n <= N / 2 ? [n] : [])),
    [0, 2, 6],
  );
});

test('heat and wave equation', () => {
  for (const [id, p] of Object.entries(HEAT)) {
    for (const n of [1, 2, 3, 6])
      close((2 / Math.PI) * integrate((x) => p.f(x) * Math.sin(n * x), 0, Math.PI), p.B(n), 1e-9, `${id} B${n}`);
    const [x, t] = [0.9, 0.2];
    close(
      derivative((s) => heatSolution(p, s)(x), t),
      p.c2 * second(heatSolution(p, t), x),
      1e-4,
      `${id} PDE`,
    );
    close(heatSolution(p, 1e-3)(1), p.f(1), 0.05, `${id} starts at f`);
  }
  for (const initial of ['peak', 'box'] as const) {
    close(
      derivative((s) => lineHeat(initial, s)(0.6), 0.3),
      second(lineHeat(initial, 0.3), 0.6),
      1e-4,
      initial,
    );
    close(integrate(lineHeat(initial, 0.3), -12, 12), initial === 'peak' ? 1 : 2, 1e-6, 'heat is conserved');
  }
  const u = (x: number, t: number) => dAlembert(pluck, t).right(x) + dAlembert(pluck, t).left(x);
  close(
    second((t) => u(1.4, t), 0.5),
    second((x) => u(x, 0.5), 1.4),
    1e-3,
    'wave equation',
  );
  for (const t of [0.3, 2, 5]) for (const x of [0, Math.PI]) close(u(x, t), 0, 1e-6, 'fixed ends');
});
