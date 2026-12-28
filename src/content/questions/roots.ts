import { compile } from '../../math/expr.ts';
import { dec } from '../../math/format.ts';
import { bisection, newton } from '../../math/roots.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, int, num, T } from './helpers.ts';

export const roots: Generator[] = [
  {
    id: 'bisection-count',
    topic: 'roots',
    title: 'Bisection: number of iterations',
    level: 1,
    minutes: 4,
    lesson: 'bisection',
    make: (rng) => {
      const a = rng.int(-4, 0);
      const b = rng.int(1, 5);
      const p = rng.int(2, 6);
      let n = 0;
      while ((b - a) / 2 ** (n + 1) >= 10 ** -p) n++;
      return {
        prompt: r`Bisection starts on $[${a},${b}]$. After $n$ iterations the midpoint of the remaining interval is used as the approximation. How many iterations guarantee an error smaller than $10^{-${p}}$?`,
        parts: [int('n', n)],
        hints: [
          r`After $n$ iterations the interval has length $\frac{b-a}{2^n}$. How far can the root be from its midpoint?`,
          r`Solve $\frac{b-a}{2^{n+1}} < 10^{-${p}}$.`,
        ],
        steps: [
          {
            text: r`The midpoint is at most half an interval away from the root: $|\tilde x - x^*|\le\dfrac{${b - a}}{2^{n+1}}$.`,
            visual: { id: 'bisection' },
          },
          {
            text: r`We need $2^{n+1} > ${b - a}\cdot 10^{${p}}$, that is $n+1 > \log_2(${b - a}\cdot10^{${p}}) = ${dec(Math.log2((b - a) * 10 ** p))}$.`,
          },
          { text: r`The smallest integer is $n = ${n}$.` },
        ],
        given: { a, b, p },
      };
    },
  },
  {
    id: 'bisection-steps',
    topic: 'roots',
    title: 'Bisection by hand',
    level: 1,
    minutes: 6,
    lesson: 'bisection',
    make: (rng) => {
      const [f, a, b] = rng.pick([
        ['x^3 - x - 2', 1, 2],
        ['exp(-x) - x', 0, 1],
        ['x^2 - 3', 1, 2],
        ['cos(x) - x', 0, 1],
        ['x^3 - 5', 1, 2],
      ] as const);
      const F = compile(f, 'x');
      const trail = bisection(F, a, b, 3);
      const last = trail[3] as { a: number; b: number; c: number };
      return {
        prompt: r`Do 3 iterations of bisection for $f(x) = ${T(f)}$ on $[${a},${b}]$. Give the interval $[a_3,b_3]$ and the error bound of its midpoint.`,
        parts: [num('a_3', last.a, 1e-4), num('b_3', last.b, 1e-4), num(r`|\tilde x-x^*|\le`, (last.b - last.a) / 2, 1e-3)],
        hints: [
          'Check the sign at the midpoint and keep the half where the sign changes.',
          'After 3 iterations the length is $\\frac{b-a}{8}$.',
        ],
        steps: [
          ...trail.slice(0, 3).map(({ a: lo, b: hi, c }, i) => ({
            text: r`**Iteration ${i + 1}.** The midpoint is $c = ${c}$ with $f(c) = ${dec(F(c), 4)}$, which has ${F(c) * F(lo) > 0 ? 'the same sign as' : 'the opposite sign of'} $f(${lo})$. Keep $[${F(c) * F(lo) > 0 ? `${c},${hi}` : `${lo},${c}`}]$.`,
          })),
          { text: r`So $[a_3,b_3] = [${last.a},${last.b}]$. The midpoint is $${last.c}$, with error at most $${(last.b - last.a) / 2}$.` },
        ],
        given: { f, a, b },
      };
    },
  },
  {
    id: 'newton-steps',
    topic: 'roots',
    title: 'Newton’s method by hand',
    level: 1,
    minutes: 5,
    lesson: 'newton',
    make: (rng) => {
      const [f, df, x0] = rng.pick([
        ['x - exp(-x)', '1 + exp(-x)', 0],
        ['x - exp(-x)', '1 + exp(-x)', 1],
        ['x^3 - x - 2', '3x^2 - 1', 2],
        ['x^2 - 7', '2x', 3],
        ['cos(x) - x', '-sin(x) - 1', 1],
        ['x^3 + 2x - 5', '3x^2 + 2', 1],
        ['exp(x) - 3x^2', 'exp(x) - 6x', 1],
      ] as const);
      const [F, D] = [compile(f, 'x'), compile(df, 'x')];
      const x = newton(F, D, x0, 2) as [number, number, number];
      return {
        prompt: r`Do two steps of Newton's method for $f(x) = ${T(f)} = 0$, starting at $x_0 = ${x0}$.`,
        parts: [num('x_1', x[1], 5e-4), num('x_2', x[2], 5e-4)],
        hints: [r`$x_{k+1} = x_k - \dfrac{f(x_k)}{f'(x_k)}$.`, r`Here $f'(x) = ${T(df)}$.`],
        steps: [
          { text: r`$f'(x) = ${T(df)}$.` },
          ...[0, 1].map((k) => ({
            text: r`$$x_${k + 1} = ${dec(x[k] as number, 6)} - \frac{${dec(F(x[k] as number), 6)}}{${dec(D(x[k] as number), 6)}} = ${dec(x[k + 1] as number, 6)}$$`,
            ...(k === 0 ? { why: 'Geometrically: follow the tangent down to the axis.' } : {}),
          })),
        ],
        given: { f, x0 },
      };
    },
  },
  {
    id: 'fixed-point-convergence',
    topic: 'roots',
    title: 'Does the fixed-point iteration converge?',
    level: 2,
    minutes: 6,
    lesson: 'fixed-point',
    make: (rng) => {
      // x² − (p+s)x + p·s = 0 with the fixed point p, rewritten in three ways.
      const p = rng.int(2, 4);
      const s = rng.pick([-1, 1]);
      const [S, P] = [p + s, p * s];
      const minus = P < 0 ? `+ ${-P}` : `- ${P}`;
      const form = rng.pick([
        { g: `(x^2 ${P < 0 ? '-' : '+'} ${Math.abs(P)})/${S}`, d: (2 * p) / S, dg: `2*x/${S}` },
        { g: `${S} ${minus}/x`, d: P / p ** 2, dg: `${P < 0 ? '-' : ''}${Math.abs(P)}/x^2` },
        { g: `sqrt(${S}*x ${minus})`, d: S / (2 * p), dg: `${S}/(2*sqrt(${S}*x ${minus}))` },
      ]);
      const converges = Math.abs(form.d) < 1;
      return {
        prompt: r`The equation $x^2 - ${S === 1 ? '' : S}x ${P < 0 ? '-' : '+'} ${Math.abs(P)} = 0$ has the root $x^* = ${p}$. It is rewritten as $x = g(x)$ with $g(x) = ${T(form.g)}$. Find $|g'(x^*)|$. What happens when the iteration $x_{k+1} = g(x_k)$ starts close to $x^*$?`,
        parts: [
          num(r`|g'(${p})|`, Math.abs(form.d)),
          choice(
            (l) => rng.shuffle(l),
            'The iteration',
            converges
              ? ['converges to $x^*$', 'moves away from $x^*$', "cannot be decided from $g'$"]
              : ['moves away from $x^*$', 'converges to $x^*$', "cannot be decided from $g'$"],
          ),
        ],
        hints: [r`Close to the fixed point, the error is multiplied by about $g'(x^*)$ in each step.`, r`$g'(x) = ${T(form.dg)}$.`],
        steps: [
          { text: r`Check that it is a fixed point: $g(${p}) = ${p}$.` },
          { text: r`$g'(x) = ${T(form.dg)}$, so $|g'(${p})| = ${dec(Math.abs(form.d))}$.` },
          {
            text: converges
              ? r`This is **less than 1**, so errors shrink and the iteration converges, linearly with factor $${dec(Math.abs(form.d), 3)}$.`
              : r`This is **greater than 1**, so errors grow and the iteration moves away.`,
            visual: { id: 'cobweb', props: { g: converges ? 'cos' : 'g1' } },
          },
        ],
        given: { g: form.g, p },
      };
    },
  },
  {
    id: 'contraction-bound',
    topic: 'roots',
    title: 'Error bound for a contraction',
    level: 3,
    minutes: 6,
    lesson: 'fixed-point',
    make: (rng) => {
      const L = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
      const e = rng.pick([1, 2, 5]);
      const p = rng.int(3, 6);
      const delta = e * 10 ** -p;
      return {
        prompt: r`A fixed-point iteration $x_{k+1} = g(x_k)$ stays in an interval where $|g'(x)|\le ${L}$. It is stopped when $|x_{k+1}-x_k| = ${e}\cdot10^{-${p}}$. Find an upper bound for $|x_{k+1}-x^*|$.`,
        parts: [num(r`|x_{k+1}-x^*|\le`, (L / (1 - L)) * delta)],
        hints: [r`$|x_{k+1}-x^*| \le L|x_k - x^*|$, and $|x_k-x^*|\le|x_k-x_{k+1}|+|x_{k+1}-x^*|$.`],
        steps: [
          { text: r`By the mean value theorem $|x_{k+1}-x^*| = |g(x_k)-g(x^*)|\le L|x_k-x^*|$ with $L = ${L}$.` },
          { text: r`The triangle inequality gives $|x_k-x^*|\le|x_{k+1}-x_k|+|x_{k+1}-x^*|$.` },
          {
            text: r`Combine and solve: $$|x_{k+1}-x^*|\le\frac{L}{1-L}|x_{k+1}-x_k| = ${dec(L / (1 - L))}\cdot ${e}\cdot10^{-${p}} = ${dec((L / (1 - L)) * delta)}$$`,
            why: r`For $L>\frac12$ the true error can be larger than the last step.`,
          },
        ],
        given: { L, delta },
      };
    },
  },
  {
    id: 'newton-system',
    topic: 'roots',
    title: 'Newton’s method for a system',
    level: 3,
    minutes: 10,
    lesson: 'newton-systems',
    make: (rng) => {
      const [al, be, de] = [rng.int(2, 4), 1, 1];
      // al = ga = 2 would make the Jacobian singular at (1, 1).
      const ga = al === 2 ? rng.int(3, 5) : rng.int(2, 4);
      const [x, y] = [rng.pick([1, ga + 1]), rng.pick([1, al + 1])];
      const F = [al * x - be * x * y, de * x * y - ga * y] as const;
      const J = [al - be * y, -be * x, de * y, de * x - ga] as const;
      const det = J[0] * J[3] - J[1] * J[2];
      const dx = (-F[0] * J[3] + F[1] * J[1]) / det;
      const dy = (-J[0] * F[1] + J[2] * F[0]) / det;
      return {
        prompt: r`Consider $$\begin{aligned}${al}x-xy&=0\\ xy-${ga}y&=0\end{aligned}$$ Do one step of Newton's method from $(x_0,y_0) = (${x},${y})$.`,
        parts: [num(r`\det J`, det), num('x_1', x + dx), num('y_1', y + dy)],
        hints: [
          r`$J = \begin{pmatrix} ${al}-y & -x\\ y & x-${ga}\end{pmatrix}$.`,
          r`Solve $J\,\Delta = -F$, then add $\Delta$ to $(x_0,y_0)$.`,
        ],
        steps: [
          {
            text: r`$F(${x},${y}) = (${F[0]},\ ${F[1]})$ and $J = \begin{pmatrix} ${J[0]} & ${J[1]}\\ ${J[2]} & ${J[3]}\end{pmatrix}$ with $\det J = ${det}$.`,
          },
          { text: r`Solve $J\Delta = -F$: $\Delta = (${dec(dx)},\ ${dec(dy)})$.` },
          { text: r`$$(x_1,y_1) = (${dec(x + dx)},\ ${dec(y + dy)})$$`, why: r`The exact solutions are $(0,0)$ and $(${ga},${al})$.` },
        ],
        given: { al, ga, x, y },
      };
    },
  },
];
