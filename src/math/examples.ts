import { type Fn, integrate } from './calculus.ts';
import { type Coefficients, coefficients, wrapPeriod } from './fourier.ts';

/**
 * The example functions behind the figures, with their exact derivatives, integrals and solutions.
 * They live here, and not in the components, so that tests/examples.test.ts can check them.
 */

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

// ——— Taylor expansion ———

export type Smooth = { tex: string /** Derivative number n at x. */; d: (n: number, x: number) => number };
const QUARTIC = [1, -3, 2, -1, 2];
export const TAYLOR = {
  sin: { tex: '\\sin x', d: (n, x) => Math.sin(x + (n * Math.PI) / 2) },
  exp: { tex: 'e^x', d: (_, x) => Math.exp(x) },
  ln: { tex: '\\ln x', d: (n, x) => (n === 0 ? Math.log(x) : ((-1) ** (n - 1) * factorial(n - 1)) / x ** n) },
  quartic: {
    tex: '2x^4-x^3+2x^2-3x+1',
    d: (n, x) => QUARTIC.reduce((sum, a, p) => (p < n ? sum : sum + ((a * factorial(p)) / factorial(p - n)) * x ** (p - n)), 0),
  },
  exp3: { tex: 'e^{3x-1}', d: (n, x) => 3 ** n * Math.exp(3 * x - 1) },
} satisfies Record<string, Smooth>;

/** Coefficients cₙ = f⁽ⁿ⁾(x₀)/n!. */
export const taylorCoefficients = (f: Smooth, x0: number, degree: number): number[] =>
  Array.from({ length: degree + 1 }, (_, n) => f.d(n, x0) / factorial(n));

// ——— Quadrature ———

export type Integral = { tex: string; f: Fn; a: number; b: number; exact: number };
export const INTEGRALS = {
  logsq: { tex: '(\\ln x)^2', f: (x) => Math.log(x) ** 2, a: 1 / Math.E, b: Math.E, exact: Math.E - 5 / Math.E },
  expx: { tex: 'e^x/x', f: (x) => Math.exp(x) / x, a: 1, b: 2, exact: integrate((x) => Math.exp(x) / x, 1, 2) },
  line: { tex: '2-2x', f: (x) => 2 - 2 * x, a: 0, b: 1, exact: 1 },
  bump: { tex: '1+\\sin 2x', f: (x) => 1 + Math.sin(2 * x), a: 0, b: 3, exact: 3 + (1 - Math.cos(6)) / 2 },
} satisfies Record<string, Integral>;

// ——— Roots ———

export const SMOOTH_ROOTS = {
  omega: { tex: 'x-e^{-x}', f: (x: number) => x - Math.exp(-x), df: (x: number) => 1 + Math.exp(-x) },
  sqrt2: { tex: 'x^2-2', f: (x: number) => x * x - 2, df: (x: number) => 2 * x },
  arctan: { tex: '\\arctan x', f: Math.atan, df: (x: number) => 1 / (1 + x * x) },
};

export const BRACKETED = {
  course: { tex: '2(x-2)^2(1-3^x)', f: (x: number) => 2 * (x - 2) ** 2 * (1 - 3 ** x), a: -2, b: 3 },
  cubic: { tex: 'x^3-x-1', f: (x: number) => x ** 3 - x - 1, a: 1, b: 2 },
};

export const FIXED_POINT = {
  cos: { tex: '\\cos x', g: Math.cos },
  omega: { tex: '\\tfrac35e^{e^{-x}}', g: (x: number) => 0.6 * Math.exp(Math.exp(-x)) },
  g1: { tex: '\\frac{x^3+2}3', g: (x: number) => (x ** 3 + 2) / 3 },
  g2: { tex: '\\sqrt[3]{3x-2}', g: (x: number) => Math.cbrt(3 * x - 2) },
  g3: { tex: '\\frac{4x-2}{x^2+1}', g: (x: number) => (4 * x - 2) / (x * x + 1) },
};

// ——— Laplace transform ———

export const LAPLACE_PAIRS = {
  one: { tex: '1', image: '\\frac1s', f: () => 1, F: (s: number) => 1 / s },
  t: { tex: 't', image: '\\frac1{s^2}', f: (t: number) => t, F: (s: number) => 1 / s ** 2 },
  exp: { tex: 'e^{-t}', image: '\\frac1{s+1}', f: (t: number) => Math.exp(-t), F: (s: number) => 1 / (s + 1) },
  sin: { tex: '\\sin 2t', image: '\\frac2{s^2+4}', f: (t: number) => Math.sin(2 * t), F: (s: number) => 2 / (s * s + 4) },
};

/** Response of y'' + 2γy' + w²y = δ(t), from rest. */
const impulseResponse =
  (w2: number, damping: number): Fn =>
  (t) => {
    const wd = Math.sqrt(w2 - damping ** 2);
    return t < 0 ? 0 : (Math.exp(-damping * t) * Math.sin(wd * t)) / wd;
  };

/** Response of y'' + 2γy' + w²y = k switched on at t = 0, from rest. */
const stepResponse =
  (w2: number, damping: number, k: number): Fn =>
  (t) => {
    const wd = Math.sqrt(w2 - damping ** 2);
    return t < 0 ? 0 : (k / w2) * (1 - Math.exp(-damping * t) * (Math.cos(wd * t) + (damping / wd) * Math.sin(wd * t)));
  };

export const PULSE_LENGTH = 2;
export type Forced = { y: Fn /** The same oscillator without the force. */; free: Fn };
/** y'' + 2γy' + 4y = δ(t − a), y(0) = 0, y'(0) = 1. */
export function impulse(at: number, damping: number): Forced {
  const g = impulseResponse(4, damping);
  return { y: (t) => g(t) + g(t - at), free: g };
}
/** y'' + 2γy' + 5y = 3 for a ≤ t < a + 2 and 0 otherwise, from rest. */
export function pulse(at: number, damping: number): Forced {
  const q = stepResponse(5, damping, 3);
  return { y: (t) => q(t - at) - q(t - at - PULSE_LENGTH), free: () => 0 };
}

// ——— Convolution ———

const box = (x: number) => (x >= 0 && x <= 1 ? 1 : 0);
export type Pair = { f: Fn; g: Fn; fTex: string; gTex: string; result: Fn; causal: boolean };
export const CONVOLUTIONS = {
  box: {
    f: box,
    g: box,
    fTex: '1\\text{ on }[0,1]',
    gTex: '1\\text{ on }[0,1]',
    result: (t) => Math.max(0, 1 - Math.abs(t - 1)),
    causal: true,
  },
  exp: {
    f: (t) => (t < 0 ? 0 : Math.sin(3 * t)),
    g: (t) => (t < 0 ? 0 : Math.exp(-t)),
    fTex: '\\sin3t',
    gTex: 'e^{-t}',
    result: (t) => (t < 0 ? 0 : (3 * Math.exp(-t) + Math.sin(3 * t) - 3 * Math.cos(3 * t)) / 10),
    causal: true,
  },
  gauss: {
    f: (x) => Math.exp(-x * x),
    g: (x) => Math.exp(-3 * x * x),
    fTex: 'e^{-x^2}',
    gTex: 'e^{-3x^2}',
    result: (x) => (Math.sqrt(Math.PI) / 2) * Math.exp((-3 * x * x) / 4),
    causal: false,
  },
} satisfies Record<string, Pair>;

// ——— Fourier series ———

/** One period, on [−L, L). `breaks` are the points where the function jumps or has a corner; `jumps` includes ±L if it jumps there. */
export type Periodic = { tex: string; f: Fn; L: number; breaks: number[]; jumps: number[] };
const { PI } = Math;
export const PERIODIC = {
  square: { tex: '\\pm1', f: (x) => (x < 0 ? -1 : 1), L: PI, breaks: [0], jumps: [0, PI] },
  sawtooth: { tex: 'x', f: (x) => x, L: PI, breaks: [], jumps: [PI] },
  triangle: {
    tex: '\\text{triangle wave}',
    f: (x) => (Math.abs(x) < PI / 2 ? x : Math.sign(x) * PI - x),
    L: PI,
    breaks: [-PI / 2, PI / 2],
    jumps: [],
  },
  tent: { tex: '\\text{tent}', f: (x) => (x < 0 ? 0 : Math.min(x, PI - x)), L: PI, breaks: [0, PI / 2], jumps: [] },
  quarter: { tex: 'x\\text{ on }[0,\\frac\\pi2]', f: (x) => (x >= 0 && x <= PI / 2 ? x : 0), L: PI, breaks: [0, PI / 2], jumps: [PI / 2] },
  abssin: { tex: '|\\sin x|', f: (x) => Math.abs(Math.sin(x)), L: PI / 2, breaks: [0], jumps: [] },
  parabola: { tex: 'x^2-x', f: (x) => x * x - x, L: 1, breaks: [], jumps: [1] },
  ramp: { tex: '1-x', f: (x) => 1 - x, L: 1, breaks: [], jumps: [1] },
  gibbs: { tex: '1-x\\text{ (odd)}', f: (x) => (x < 0 ? -1 - x : 1 - x), L: 1, breaks: [0], jumps: [0] },
} satisfies Record<string, Periodic>;

export const seriesOf = ({ f, L, breaks }: Periodic, count: number): Coefficients => coefficients(f, L, count, breaks);

export type Half = { tex: string; f: Fn; L: number };
export const HALF_RANGE = {
  bump: { tex: 'x(\\pi-x)', f: (x) => x * (PI - x), L: PI },
  ramp: { tex: 'x', f: (x) => x, L: 1 },
  exp: { tex: 'e^x', f: (x) => Math.exp(x), L: 1 },
} satisfies Record<string, Half>;

/** Continues a function on [0, L] to the whole line. */
export function extend({ f, L }: Half, kind: 'even' | 'odd' | 'periodic'): Periodic {
  const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  if (kind === 'periodic') {
    const half = L / 2;
    const inside: Fn = (x) => f(x < 0 ? x + L : x);
    return { tex: '', f: inside, L: half, breaks: [0], jumps: same(f(0), f(L)) ? [] : [0] };
  }
  const sign = kind === 'even' ? 1 : -1;
  const jumps = kind === 'even' ? [] : [...(same(f(0), 0) ? [] : [0]), ...(same(f(L), 0) ? [] : [L])];
  return { tex: '', f: (x) => (x < 0 ? sign * f(-x) : f(x)), L, breaks: [0], jumps };
}

export const everywhere =
  ({ f, L }: Periodic): Fn =>
  (x) =>
    f(wrapPeriod(x, L));

export const SYMMETRIC = {
  odd: { tex: 'x^3-2x', f: (x: number) => x ** 3 - 2 * x },
  even: { tex: 'x^4-2x^2', f: (x: number) => x ** 4 - 2 * x * x },
  mixed: { tex: 'x^2+x-1', f: (x: number) => x * x + x - 1 },
};

// ——— Fourier transform ———

const root2pi = Math.sqrt(2 / PI);
export const TRANSFORMS = {
  box: {
    tex: '1\\text{ for }|x|\\le a',
    image: '\\sqrt{\\tfrac2\\pi}\\,\\tfrac{\\sin a\\omega}\\omega',
    f: (x: number, a: number) => (Math.abs(x) <= a ? 1 : 0),
    F: (w: number, a: number) => root2pi * (Math.abs(w) < 1e-9 ? a : Math.sin(a * w) / w),
  },
  exp: {
    tex: 'e^{-a|x|}',
    image: '\\sqrt{\\tfrac2\\pi}\\,\\tfrac a{a^2+\\omega^2}',
    f: (x: number, a: number) => Math.exp(-a * Math.abs(x)),
    F: (w: number, a: number) => (root2pi * a) / (a * a + w * w),
  },
  gauss: {
    tex: 'e^{-ax^2}',
    image: '\\tfrac1{\\sqrt{2a}}e^{-\\omega^2/4a}',
    f: (x: number, a: number) => Math.exp(-a * x * x),
    F: (w: number, a: number) => Math.exp((-w * w) / (4 * a)) / Math.sqrt(2 * a),
  },
};

export type Signal = { tex: string; f: Fn; N: number };
/** Sampled at t = k/N for k = 0, …, N − 1. */
export const SIGNALS = {
  alternating: { tex: '\\cos2\\pi t', f: (t) => Math.cos(2 * PI * t), N: 4 },
  mix: { tex: '\\sin2\\pi t+\\tfrac12\\sin10\\pi t', f: (t) => Math.sin(2 * PI * t) + 0.5 * Math.sin(10 * PI * t), N: 16 },
  course: {
    tex: '\\sin^2(2\\pi t)+\\cos(4\\pi t)\\sin(8\\pi t)',
    f: (t) => Math.sin(2 * PI * t) ** 2 + Math.cos(4 * PI * t) * Math.sin(8 * PI * t),
    N: 32,
  },
} satisfies Record<string, Signal>;

// ——— Partial differential equations ———

/** u_t = c²u_xx on [0, π], zero at both ends. `B` gives the coefficient of sin nx. */
export type HeatProblem = { tex: string; f: Fn; c2: number; B: (n: number) => number };
export const HEAT = {
  course: { tex: 'x(x-\\pi)', f: (x) => x * (x - PI), c2: 3, B: (n) => (4 * ((-1) ** n - 1)) / (n ** 3 * PI) },
  mixed: {
    tex: '\\sin x+\\tfrac45\\sin3x-\\tfrac12\\sin6x',
    f: (x) => Math.sin(x) + 0.8 * Math.sin(3 * x) - 0.5 * Math.sin(6 * x),
    c2: 1,
    B: (n) => ({ 1: 1, 3: 0.8, 6: -0.5 })[n] ?? 0,
  },
  constant: { tex: '1', f: () => 1, c2: 1, B: (n) => (2 * (1 - (-1) ** n)) / (n * PI) },
} satisfies Record<string, HeatProblem>;

export const heatSolution =
  ({ f, c2, B }: HeatProblem, t: number): Fn =>
  (x) => {
    if (t <= 0) return f(x);
    let sum = 0;
    // Modes beyond this are smaller than e^{-30}.
    const last = Math.min(300, Math.ceil(Math.sqrt(30 / (c2 * t))));
    for (let n = 1; n <= last; n++) sum += B(n) * Math.exp(-c2 * n * n * t) * Math.sin(n * x);
    return sum;
  };

/** u_t = u_xx on the whole line, for a unit of heat at 0 or temperature 1 on [−1, 1]. */
export const lineHeat = (initial: 'peak' | 'box', t: number): Fn => {
  const kernel: Fn = (x) => Math.exp((-x * x) / (4 * t)) / Math.sqrt(4 * PI * t);
  return initial === 'peak' ? kernel : (x) => integrate((y) => kernel(x - y), -1, 1, 40);
};

/** Released from rest on [0, π] with speed 1: d'Alembert with the odd extension of the initial shape. */
export const dAlembert = (shape: Fn, t: number): { right: Fn; left: Fn } => {
  const odd: Fn = (x) => {
    const w = wrapPeriod(x, PI);
    return w < 0 ? -shape(-w) : shape(w);
  };
  return { right: (x) => odd(x - t) / 2, left: (x) => odd(x + t) / 2 };
};
/** A narrow smooth bump, for watching travelling waves. */
export const pluck: Fn = (x) => Math.exp(-(((x - 1.1) / 0.22) ** 2));
