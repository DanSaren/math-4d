import { evaluate, parse } from '../../math/expr.ts';
import { dec } from '../../math/format.ts';
import {
  type Field,
  orderConditions,
  orderOf,
  realStabilityLimit,
  rkStep,
  stabilityPolynomial,
  TABLEAUX,
  type Tableau,
} from '../../math/ode.ts';
import type { Rng } from '../../math/rng.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, formula, int, num, T } from './helpers.ts';

const PROBLEMS = [
  { f: '-2*t*y', t0: 0, y0: 1 },
  { f: 't + y', t0: 0, y0: 1 },
  { f: 'y - t^2', t0: 0, y0: 1 },
  { f: '-y + t', t0: 0, y0: 1 },
  { f: '-2*t*y^2', t0: 0, y0: 1 },
  { f: 't*y', t0: 1, y0: 2 },
  { f: '1 + y^2', t0: 0, y0: 0 },
] as const;

export function field(f: string): Field {
  const tree = parse(f, ['t', 'y']);
  return (t, y) => evaluate(tree, { t, y });
}

const FRACTIONS = [1, 2, 3, 4, 6, 8, 9, 24];
/** Writes a coefficient as a fraction. */
export function coefficient(value: number): string {
  for (const d of FRACTIONS) {
    const n = value * d;
    if (Math.abs(n - Math.round(n)) < 1e-9)
      return d === 1 ? `${Math.round(n)}` : r`${n < 0 ? '-' : ''}\tfrac{${Math.abs(Math.round(n))}}{${d}}`;
  }
  return dec(value, 4);
}

export function tableauTex({ a, b, c }: Pick<Tableau, 'a' | 'b' | 'c'>): string {
  const rows = c.map((ci, i) =>
    [coefficient(ci), ...b.map((_, j) => (j < i ? coefficient((a[i] as number[])[j] as number) : ''))].join(' & '),
  );
  return r`\begin{array}{c|${'c'.repeat(b.length)}} ${rows.join(r` \\[4pt] `)} \\[3pt] \hline & ${b.map(coefficient).join(' & ')} \end{array}`;
}

const pickProblem = (rng: Rng) => {
  const p = rng.pick(PROBLEMS);
  return { ...p, h: rng.pick([0.1, 0.2]), F: field(p.f) };
};

export const odes: Generator[] = [
  {
    id: 'euler-steps',
    topic: 'odes',
    title: 'Euler’s method',
    level: 1,
    minutes: 4,
    lesson: 'euler-heun',
    make: (rng) => {
      const { f, t0, y0, h, F } = pickProblem(rng);
      const y1 = y0 + h * F(t0, y0);
      const y2 = y1 + h * F(t0 + h, y1);
      return {
        prompt: r`Do two steps of Euler's method with $h = ${h}$ for $y' = ${T(f)}$, $y(${t0}) = ${y0}$.`,
        parts: [num('y_1', y1, 5e-4), num('y_2', y2, 5e-4)],
        hints: [r`$y_{n+1} = y_n + h\,f(t_n,y_n)$. In the second step, use $t_1 = ${dec(t0 + h)}$.`],
        steps: [
          {
            text: r`$y_1 = ${y0} + ${h}\cdot f(${t0},\,${y0}) = ${y0} + ${h}\cdot ${dec(F(t0, y0))} = ${dec(y1, 6)}$.`,
            visual: { id: 'stages', props: { method: 'euler' } },
          },
          {
            text: r`$y_2 = ${dec(y1, 6)} + ${h}\cdot f(${dec(t0 + h)},\,${dec(y1, 6)}) = ${dec(y1, 6)} + ${h}\cdot(${dec(F(t0 + h, y1), 6)}) = ${dec(y2, 6)}$.`,
          },
        ],
        given: { f, t0, y0, h },
      };
    },
  },
  {
    id: 'heun-step',
    topic: 'odes',
    title: 'Heun’s method',
    level: 1,
    minutes: 5,
    lesson: 'euler-heun',
    make: (rng) => {
      const { f, t0, y0, h, F } = pickProblem(rng);
      const { y, k } = rkStep(TABLEAUX.heun, F, t0, y0, h);
      const [k1, k2] = k as [number, number];
      return {
        prompt: r`Do one step of Heun's method (improved Euler) with $h = ${h}$ for $y' = ${T(f)}$, $y(${t0}) = ${y0}$.`,
        parts: [num('k_1', k1, 1e-3), num('k_2', k2, 1e-3), num('y_1', y, 5e-4)],
        hints: [r`$k_1 = f(t_n,y_n)$, $k_2 = f(t_n+h,\,y_n+hk_1)$, $y_{n+1} = y_n+\frac h2(k_1+k_2)$.`],
        steps: [
          {
            text: r`$k_1 = f(${t0},${y0}) = ${dec(k1)}$, the slope at the start.`,
            visual: { id: 'stages', props: { method: 'heun', stage: 1 } },
          },
          {
            text: r`$k_2 = f(${dec(t0 + h)},\ ${y0}+${h}\cdot(${dec(k1)})) = f(${dec(t0 + h)},\,${dec(y0 + h * k1, 6)}) = ${dec(k2, 6)}$, the slope at the predicted end.`,
            visual: { id: 'stages', props: { method: 'heun', stage: 2 } },
          },
          {
            text: r`$$y_1 = ${y0}+\tfrac{${h}}{2}(${dec(k1)}+(${dec(k2, 6)})) = ${dec(y, 6)}$$`,
            visual: { id: 'stages', props: { method: 'heun', stage: 3 } },
          },
        ],
        given: { f, t0, y0, h },
      };
    },
  },
  {
    id: 'rk-tableau-step',
    topic: 'odes',
    title: 'A step from a Butcher tableau',
    level: 2,
    minutes: 8,
    lesson: 'runge-kutta',
    make: (rng) => {
      const id = rng.pick(['kutta3', 'heun3', 'ralston3'] as const);
      const method = TABLEAUX[id];
      const { f, t0, y0, h, F } = pickProblem(rng);
      const { y, k } = rkStep(method, F, t0, y0, h);
      return {
        prompt: r`A Runge–Kutta method has the tableau $$${tableauTex(method)}$$ Do one step with $h = ${h}$ for $y' = ${T(f)}$, $y(${t0}) = ${y0}$.`,
        parts: [...k.map((ki, i) => num(`k_${i + 1}`, ki, 1e-3)), num('y_1', y, 5e-4)],
        hints: [
          r`$k_i = f\big(t_n+c_ih,\ y_n+h\sum_j a_{ij}k_j\big)$ and $y_{n+1} = y_n+h\sum_i b_ik_i$.`,
          'The left column is $c$, the block is $A$ and the bottom row is $b$.',
        ],
        steps: [
          ...k.map((ki, i) => {
            const row = method.a[i] as number[];
            const inner = row.reduce((s, a, j) => s + a * (k[j] as number), 0);
            const where = row
              .map((a, j) => (a === 0 ? '' : `${coefficient(a)}k_${j + 1}`))
              .filter(Boolean)
              .join(' + ')
              .replaceAll('+ -', '- ');
            return {
              text: r`$k_${i + 1} = f\big(${dec(t0 + (method.c[i] as number) * h)},\ y_0${where ? `+h(${where})` : ''}\big) = f(${dec(t0 + (method.c[i] as number) * h)},\,${dec(y0 + h * inner, 6)}) = ${dec(ki, 6)}$.`,
              visual: { id: 'stages' as const, props: { method: id, stage: i + 1 } },
            };
          }),
          {
            text: r`$$y_1 = ${y0}+${h}\left(${method.b
              .map((b, i) => (b === 0 ? '' : `${coefficient(b)}k_${i + 1}`))
              .filter(Boolean)
              .join('+')}\right) = ${dec(y, 6)}$$`,
            visual: { id: 'stages', props: { method: id, stage: 4 } },
          },
        ],
        given: { id, f, t0, y0, h },
      };
    },
  },
  {
    id: 'rk-order',
    topic: 'odes',
    title: 'Order of a Runge–Kutta method',
    level: 2,
    minutes: 7,
    lesson: 'order-conditions',
    make: (rng) => {
      const known = rng.pick(['heun', 'midpoint', 'heun3', 'kutta3', 'ralston3', 'bogacki', 'rk4', 'threeEighths'] as const);
      const base = TABLEAUX[known];
      // Sometimes the weights are changed, so the answer cannot be read from the number of stages.
      const spoiled = base.b.length === 3 && rng.next() < 0.5;
      const method = spoiled ? { a: base.a, c: base.c, b: [0, 1, 0] } : base;
      // b = (0,1,0) gives Σbc = c₂.
      const p = orderOf(method);
      const checks = orderConditions(method).filter((c) => c.order <= p + 1 && c.order <= 4);
      return {
        prompt: r`Determine the order of the Runge–Kutta method $$${tableauTex(method)}$$`,
        parts: [int('p', p)],
        hints: [
          r`Order 1: $\sum b_i = 1$. Order 2: $\sum b_ic_i = \frac12$.`,
          r`Order 3: $\sum b_ic_i^2 = \frac13$ and $\sum b_ia_{ij}c_j = \frac16$. Order 4 needs four more.`,
          'The number of stages is only an upper limit for the order.',
        ],
        steps: [
          { text: r`Check the conditions in turn, and stop at the first that fails.` },
          ...checks.map((c) => ({
            text: r`Order ${c.order}: $${c.tex}$. Here the left side is $${coefficient(c.left)}$, which is ${Math.abs(c.left - c.right) < 1e-10 ? '✓ satisfied' : '✗ **not satisfied**'}.`,
          })),
          { text: `So the method has order **${p}**.` },
        ],
        given: {
          a: method.a.flatMap((row, i) => method.b.map((_, j) => (j < i ? (row[j] as number) : 0))),
          b: [...method.b],
          c: [...method.c],
        },
      };
    },
  },
  {
    id: 'stability-function',
    topic: 'odes',
    title: 'Stability function and step size',
    level: 3,
    minutes: 9,
    lesson: 'stability',
    make: (rng) => {
      const id = rng.pick(['euler', 'heun', 'midpoint', 'ralston3', 'kutta3'] as const);
      const method = TABLEAUX[id];
      const lambda = rng.pick([6, 10, 20, 50]);
      const R = stabilityPolynomial(method);
      const limit = realStabilityLimit(R);
      const expr = ['1', 'z', 'z^2/2', 'z^3/6'].slice(0, method.order + 1).join(' + ');
      return {
        prompt: r`${method.name}'s method has the tableau $$${tableauTex(method)}$$ Applied to $y' = \lambda y$ it gives $y_{n+1} = R(z)\,y_n$ with $z = \lambda h$. Find $R(z)$, and the largest stable step size for $y' = -${lambda}y$.`,
        parts: [formula('R(z)', expr, 'z'), num(r`h_{\max}`, limit / lambda, 0.01)],
        hints: [r`Insert $f = \lambda y$ in each stage: $hk_1 = zy_n$, and so on.`, r`Require $|R(z)|\le1$ for $z = -${lambda}h$.`],
        steps: [
          {
            text: r`With $f = \lambda y$, each stage is $y_n$ times a polynomial in $z$: $hk_1 = z\,y_n$${method.b.length > 1 ? r`, $hk_2 = z(1+${coefficient((method.a[1] as number[])[0] as number)}z)\,y_n$` : ''}${method.b.length > 2 ? ', and so on' : ''}.`,
          },
          {
            text: r`Adding them with the weights $b_i$ gives $$R(z) = ${T(expr)}$$`,
            why: r`A method with $s = p\le4$ stages always gives the first terms of $e^z$.`,
          },
          {
            text: r`On the negative real axis, $|R(z)|\le1$ holds for $${dec(-limit, 5)}\le z\le0$.`,
            visual: { id: 'stability', props: { method: id, z: -Math.round(limit * 10) / 10 } },
          },
          { text: r`$$h\le\frac{${dec(limit, 5)}}{${lambda}} = ${dec(limit / lambda, 5)}$$` },
        ],
        given: { id, lambda },
      };
    },
  },
  {
    id: 'adaptive-step',
    topic: 'odes',
    title: 'Step size control',
    level: 2,
    minutes: 5,
    lesson: 'adaptive',
    make: (rng) => {
      const p = rng.int(1, 4);
      const h = rng.pick([0.1, 0.2, 0.25, 0.5]);
      const tol = rng.pick([1e-3, 1e-4]);
      const est = Math.round(rng.int(20, 90)) * tol * rng.pick([0.01, 0.1]);
      const hNew = 0.9 * (tol / est) ** (1 / (p + 1)) * h;
      const ok = est <= tol;
      return {
        prompt: r`An embedded pair of orders $${p}$ and $${p + 1}$ takes a step with $h = ${h}$ and estimates the error to $\hat\epsilon = ${dec(est)}$. The tolerance is $${dec(tol)}$. Is the step accepted? Compute the new step size with safety factor $\gamma = 0.9$.`,
        parts: [
          choice((l) => rng.shuffle(l), 'The step is', ok ? ['accepted', 'rejected'] : ['rejected', 'accepted']),
          num(r`h_{\text{new}}`, hNew),
        ],
        hints: [
          r`$h_{\text{new}} = \gamma\left(\dfrac{\text{tol}}{\hat\epsilon}\right)^{\frac1{p+1}}h$, where $p$ is the **lowest** order of the two.`,
        ],
        steps: [
          {
            text: r`$\hat\epsilon = ${dec(est)}$ is ${ok ? 'at most' : 'greater than'} the tolerance, so the step is **${ok ? 'accepted' : 'rejected'}**${ok ? '' : ' and must be repeated with the smaller step'}.`,
          },
          {
            text: r`The lowest order is $p = ${p}$, so the exponent is $\frac{1}{${p + 1}}$.`,
            why: r`The error of one step behaves like $h^{p+1}$.`,
          },
          { text: r`$$h_{\text{new}} = 0.9\left(\frac{${dec(tol)}}{${dec(est)}}\right)^{1/${p + 1}}\cdot ${h} = ${dec(hNew)}$$` },
        ],
        given: { p, h, tol, est },
      };
    },
  },
  {
    id: 'system-euler',
    topic: 'odes',
    title: 'Second-order ODE as a system',
    level: 2,
    minutes: 6,
    lesson: 'ode-systems',
    make: (rng) => {
      const [p, c, k] = [rng.int(1, 4), rng.int(1, 6), rng.int(-3, 3)];
      const [y0, v0] = [rng.int(-2, 3), rng.int(-2, 4)];
      const h = rng.pick([0.1, 0.2, 0.5, 1]);
      const slope = k - p * v0 - c * y0;
      const co = (n: number) => (n === 1 ? '' : n);
      return {
        prompt: r`Rewrite $y'' + ${co(p)}y' + ${co(c)}y = ${k}$, $y(0) = ${y0}$, $y'(0) = ${v0}$ as a first-order system with $u_1 = y$ and $u_2 = y'$. Then do one step of Euler's method with $h = ${h}$.`,
        parts: [num("u_2'(0)", slope), num('u_1(h)\\approx', y0 + h * v0), num('u_2(h)\\approx', v0 + h * slope)],
        hints: [r`$u_1' = u_2$. Solve the equation for $y''$ to get $u_2'$.`],
        steps: [
          {
            text: r`$$\begin{aligned}u_1' &= u_2\\ u_2' &= ${k} - ${co(c)}u_1 - ${co(p)}u_2\end{aligned}\qquad \begin{pmatrix}u_1(0)\\u_2(0)\end{pmatrix} = \begin{pmatrix}${y0}\\${v0}\end{pmatrix}$$`,
          },
          { text: r`At $t = 0$ the slopes are $u_1' = ${v0}$ and $u_2' = ${k}-${c}\cdot(${y0})-${p}\cdot(${v0}) = ${slope}$.` },
          {
            text: r`$$\begin{pmatrix}${y0}\\${v0}\end{pmatrix}+${h}\begin{pmatrix}${v0}\\${slope}\end{pmatrix} = \begin{pmatrix}${dec(y0 + h * v0)}\\${dec(v0 + h * slope)}\end{pmatrix}$$`,
            why: 'Use the old values in both components.',
          },
        ],
        given: { p, c, k, y0, v0, h },
      };
    },
  },
  {
    id: 'lipschitz',
    topic: 'odes',
    title: 'Lipschitz continuity',
    level: 2,
    minutes: 5,
    lesson: 'lipschitz',
    make: (rng) => {
      const a = rng.int(2, 5);
      const item = rng.pick([
        { f: r`${a}\sin y`, d: r`${a}\cos y`, g: `${a}*cos(y)`, L: a },
        { f: r`\frac{${a}y}{1+t^2}`, d: r`\frac{${a}}{1+t^2}`, g: `${a}/(1+t^2)`, L: a },
        { f: r`${a}\arctan y + t^3`, d: r`\frac{${a}}{1+y^2}`, g: `${a}/(1+y^2)`, L: a },
        { f: r`y^{${a}}`, d: r`${a}y^{${a - 1}}`, g: `${a}*y^${a - 1}`, L: null },
        { f: r`${a}\,t\,y`, d: `${a}t`, g: `${a}*t`, L: null },
        { f: r`e^{-${a}t}\cos y`, d: r`-e^{-${a}t}\sin y`, g: `-exp(-${a}*t)*sin(y)`, L: null },
      ]);
      const yes = `Yes, with $L = ${item.L ?? a}$`;
      const no = 'No, no single constant works';
      return {
        prompt: r`Is $f(t,y) = ${item.f}$ Lipschitz continuous in $y$, with one constant for **all** $t,y\in\mathbb R$?`,
        parts: [
          choice(
            (l) => rng.shuffle(l),
            'Answer',
            item.L ? [yes, no, `Yes, but only with $L = ${2 * a}$ or more`] : [no, yes, 'Yes, with $L = 1$'],
          ),
        ],
        hints: [r`Compute $\partial f/\partial y$. Is it bounded over all $t$ and $y$?`],
        steps: [
          { text: r`$\dfrac{\partial f}{\partial y} = ${item.d}$.` },
          {
            text: item.L
              ? r`Its absolute value is never larger than $${item.L}$, so by the mean value theorem $|f(t,y_1)-f(t,y_2)|\le ${item.L}|y_1-y_2|$.`
              : r`This is unbounded when $t$ and $y$ run over all of $\mathbb R$, so no constant $L$ works everywhere.`,
            ...(item.L ? {} : { why: 'It can still be Lipschitz on a bounded region, which is often enough.' }),
          },
        ],
        given: { g: item.g, L: item.L ?? -1 },
      };
    },
  },
];
