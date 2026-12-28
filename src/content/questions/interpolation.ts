import { dec, fracTex, q, shift } from '../../math/format.ts';
import { chebyshev, dividedDifferences, type Point } from '../../math/interpolation.ts';
import type { Rng } from '../../math/rng.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { formula, num, T } from './helpers.ts';

function nodes(rng: Rng): [number, number, number] {
  const a = rng.int(-3, 0);
  const b = a + rng.int(1, 2);
  return [a, b, b + rng.int(1, 3)];
}
const factor = (node: number) => (node === 0 ? 'x' : `(x - ${q(node)})`);
const factorTex = (node: number) => (node === 0 ? 'x' : `(${shift('x', node)})`);

export const interpolation: Generator[] = [
  {
    id: 'cardinal-function',
    topic: 'interpolation',
    title: 'Lagrange cardinal functions',
    level: 1,
    minutes: 4,
    lesson: 'lagrange',
    make: (rng) => {
      const x = nodes(rng);
      const i = rng.int(0, 2);
      const others = x.filter((_, j) => j !== i) as [number, number];
      const bottom = others.reduce((p, xj) => p * ((x[i] as number) - xj), 1);
      const answer = `${factor(others[0])}*${factor(others[1])}/${q(bottom)}`;
      return {
        prompt: r`For the nodes $x_0 = ${x[0]},\ x_1 = ${x[1]},\ x_2 = ${x[2]}$, find the cardinal function $\ell_{${i}}(x)$.`,
        parts: [formula(r`\ell_{${i}}(x)`, answer, 'x')],
        hints: [
          r`$\ell_i$ must be zero at every **other** node. That gives you the factors on top.`,
          r`The denominator is the numerator evaluated at $x_{${i}} = ${x[i]}$, so that $\ell_{${i}}(x_{${i}}) = 1$.`,
        ],
        steps: [
          {
            text: r`$\ell_{${i}}$ must vanish at $${others[0]}$ and $${others[1]}$, so the numerator is $${factorTex(others[0])}${factorTex(others[1])}$.`,
            visual: { id: 'interpolation', props: { points: x.map((v, j) => [v, j === i ? 1 : 0]), show: 'cardinals' } },
          },
          { text: r`Evaluate the numerator at $x_{${i}} = ${x[i]}$: this gives $${bottom}$.` },
          {
            text: r`$$\ell_{${i}}(x) = \frac{${factorTex(others[0])}${factorTex(others[1])}}{${bottom}}$$`,
            why: r`Check: it is 1 at $x_{${i}}$ and 0 at the other two nodes.`,
          },
        ],
        given: { x, i },
      };
    },
  },
  {
    id: 'divided-differences',
    topic: 'interpolation',
    title: 'Newton’s divided differences',
    level: 2,
    minutes: 8,
    lesson: 'newton-interpolation',
    make: (rng) => {
      const x = nodes(rng);
      const y = [rng.int(-4, 6), rng.int(-4, 6), rng.int(-4, 6)] as const;
      const [h1, h2, h3] = [x[1] - x[0], x[2] - x[1], x[2] - x[0]];
      const [n1, n2] = [y[1] - y[0], y[2] - y[1]];
      const top = n2 * h1 - n1 * h2;
      const points = x.map((v, i) => [v, y[i] as number] as Point);
      const answer = `${q(y[0])} + ${q(n1, h1)}*${factor(x[0])} + ${q(top, h1 * h2 * h3)}*${factor(x[0])}*${factor(x[1])}`;
      const table = dividedDifferences(points);
      return {
        prompt: r`Set up the divided differences for the points $${points.map(([a, b]) => `(${a},${b})`).join(',\\ ')}$, and find the interpolating polynomial.`,
        parts: [
          num('f[x_0,x_1]', (table[1] as number[])[0] as number),
          num('f[x_1,x_2]', (table[1] as number[])[1] as number),
          num('f[x_0,x_1,x_2]', (table[2] as number[])[0] as number),
          formula('p(x)', answer, 'x'),
        ],
        hints: [
          r`$f[x_i,x_{i+1}] = \dfrac{f[x_{i+1}] - f[x_i]}{x_{i+1}-x_i}$, and the next column divides by $x_2 - x_0$.`,
          'You may leave $p$ in Newton form.',
        ],
        steps: [
          {
            text: r`First column: $f[x_0,x_1] = \frac{${y[1]} - (${y[0]})}{${h1}} = ${fracTex(n1, h1)}$ and $f[x_1,x_2] = \frac{${y[2]} - (${y[1]})}{${h2}} = ${fracTex(n2, h2)}$.`,
            visual: { id: 'interpolation', props: { points: points.map((p) => [p[0], p[1]]) } },
          },
          {
            text: r`Second column: $f[x_0,x_1,x_2] = \dfrac{${fracTex(n2, h2)} - \left(${fracTex(n1, h1)}\right)}{${x[2]} - (${x[0]})} = ${fracTex(top, h1 * h2 * h3)}$.`,
            why: 'The denominator always spans all the nodes that take part.',
          },
          { text: r`Newton form: $p(x) = f[x_0] + f[x_0,x_1](x-x_0) + f[x_0,x_1,x_2](x-x_0)(x-x_1)$.` },
          { text: r`$$p(x) = ${T(answer)}$$`, why: 'Lagrange interpolation gives the same polynomial, because it is unique.' },
        ],
        given: { x, y: [...y] },
      };
    },
  },
  {
    id: 'interpolate-quadratic',
    topic: 'interpolation',
    title: 'Interpolating polynomial',
    level: 2,
    minutes: 7,
    lesson: 'lagrange',
    make: (rng) => {
      const x = nodes(rng);
      const [a, b, c] = [rng.int(-2, 2, 0), rng.int(-3, 3), rng.int(-3, 3)];
      const p = (v: number) => a * v * v + b * v + c;
      const y = x.map(p);
      const answer = `${q(a)}*x^2 + ${q(b)}*x + ${q(c)}`;
      return {
        prompt: r`Find the polynomial of lowest degree through $${x.map((v, i) => `(${v},${y[i]})`).join(',\\ ')}$.`,
        parts: [formula('p(x)', answer, 'x')],
        hints: [
          r`$p(x) = \sum y_i\,\ell_i(x)$, or use divided differences.`,
          'Any correct form is accepted, so you do not have to multiply out.',
        ],
        steps: [
          {
            text: r`Write $p(x) = ${y.map((v, i) => `(${v})\\,\\ell_${i}(x)`).join(' + ')}$.`,
            visual: { id: 'interpolation', props: { points: x.map((v, i) => [v, y[i] as number]) } },
          },
          {
            text: r`The cardinal functions are ${x
              .map((xi, i) => {
                const o = x.filter((_, j) => j !== i) as [number, number];
                return r`$\ell_${i} = \frac{${factorTex(o[0])}${factorTex(o[1])}}{${(xi - o[0]) * (xi - o[1])}}$`;
              })
              .join(', ')}.`,
          },
          { text: r`Multiply out and collect powers of $x$: $$p(x) = ${T(answer)}$$`, why: `Check a point: $p(${x[0]}) = ${y[0]}$.` },
        ],
        given: { x, y },
      };
    },
  },
  {
    id: 'trig-interpolation',
    topic: 'interpolation',
    title: 'Trigonometric interpolation',
    level: 2,
    minutes: 7,
    lesson: 'trig-interpolation',
    make: (rng) => {
      const [a0, a1, a2] = [rng.int(-2, 4), rng.int(-3, 3, 0), rng.int(-3, 3, 0)];
      const y = [a0 + a1 + a2, a0 - a2, a0 - a1 + a2] as const;
      return {
        prompt: r`Find $\alpha_0,\alpha_1,\alpha_2$ so that $p(x) = \alpha_0 + \alpha_1\cos x + \alpha_2\cos 2x$ satisfies $p(0) = ${y[0]}$, $p(\pi/2) = ${y[1]}$ and $p(\pi) = ${y[2]}$.`,
        parts: [num(r`\alpha_0`, a0), num(r`\alpha_1`, a1), num(r`\alpha_2`, a2)],
        hints: ['Insert each node to get three linear equations.', r`$\cos\frac{\pi}{2} = 0$ and $\cos\pi = -1$.`],
        steps: [
          {
            text: r`Inserting the nodes gives $$\begin{aligned}\alpha_0+\alpha_1+\alpha_2 &= ${y[0]}\\ \alpha_0-\alpha_2 &= ${y[1]}\\ \alpha_0-\alpha_1+\alpha_2 &= ${y[2]}\end{aligned}$$`,
          },
          { text: r`Subtract the third from the first: $2\alpha_1 = ${y[0] - y[2]}$, so $\alpha_1 = ${a1}$.` },
          {
            text: r`Add them: $\alpha_0 + \alpha_2 = ${(y[0] + y[2]) / 2}$. With $\alpha_0 - \alpha_2 = ${y[1]}$ this gives $\alpha_0 = ${a0}$ and $\alpha_2 = ${a2}$.`,
          },
        ],
        given: { y: [...y] },
      };
    },
  },
  {
    id: 'chebyshev-nodes',
    topic: 'interpolation',
    title: 'Chebyshev nodes and error bound',
    level: 2,
    minutes: 6,
    lesson: 'interpolation-error',
    make: (rng) => {
      const a = rng.int(-3, 1);
      const b = a + rng.int(2, 6);
      const k = rng.int(1, 2);
      const x = chebyshev(3, a, b);
      const M = k ** 3;
      const bound = ((b - a) ** 3 / (2 ** 5 * 6)) * M;
      return {
        prompt: r`Find the three Chebyshev nodes (first kind) on $[${a},${b}]$. Then bound the error when $f(x) = \sin(${k === 1 ? '' : k}x)$ is interpolated in them, using $|f'''|\le ${M}$.`,
        parts: [num('x_0', x[0] as number), num('x_1', x[1] as number), num('x_2', x[2] as number), num(r`|f-p_2|\le`, bound, 0.01)],
        hints: [
          r`On $[-1,1]$: $z_k = \cos\frac{(2k+1)\pi}{2n}$ with $n=3$, that is $\cos\frac{\pi}{6},\ 0,\ \cos\frac{5\pi}{6}$.`,
          r`$|f(x)-p_{n-1}(x)|\le\dfrac{(b-a)^n}{2^{2n-1}\,n!}\max|f^{(n)}|$.`,
        ],
        steps: [
          {
            text: r`Reference nodes: $z_0 = \frac{\sqrt3}{2}\approx 0.8660,\ z_1 = 0,\ z_2 = -\frac{\sqrt3}{2}$.`,
            visual: { id: 'runge', props: { n: 3, nodes: 'chebyshev' } },
          },
          {
            text: r`Map them with $x_k = \frac{a+b}{2}+\frac{b-a}{2}z_k = ${dec((a + b) / 2)} + ${dec((b - a) / 2)}\,z_k$, which gives $${x.map((v) => dec(v)).join(',\\ ')}$.`,
            why: 'The order counts from right to left, because the cosine decreases.',
          },
          { text: r`With $n = 3$: $$|f-p_2| \le \frac{${b - a}^3}{2^5\cdot 3!}\cdot ${M} = ${dec(bound)}$$` },
        ],
        given: { a, b, k },
      };
    },
  },
];
