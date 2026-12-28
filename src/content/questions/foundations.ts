import { dec, fracTex, q } from '../../math/format.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { formula, num, T } from './helpers.ts';

/** Integer matrices with a small determinant, so that the inverse is easy and the condition number is large. */
const digits = [1, 2, 3, 4, 5, 6, 7];
const NEARLY_SINGULAR = digits
  .flatMap((a) => digits.flatMap((b) => digits.flatMap((c) => digits.map((d) => [a, b, c, d] as const))))
  .filter(([a, b, c, d]) => [1, 2, -1].includes(a * d - b * c) && a + b + c + d > 9);

export const foundations: Generator[] = [
  {
    id: 'partial-derivative',
    topic: 'foundations',
    title: 'Partial derivatives',
    level: 1,
    minutes: 4,
    lesson: 'partial-derivatives',
    make: (rng) => {
      const [a, b] = [rng.int(2, 5), rng.int(2, 4)];
      const [m, n] = [rng.int(2, 4), rng.int(2, 3)];
      const f = `${a}*x^${m}*y^${n} + sin(${b}*x*y)`;
      return {
        prompt: r`Let $u(x,y) = ${T(f)}$. Find $u_x$ and the mixed derivative $u_{xy}$.`,
        parts: [
          formula('u_x', `${a * m}*x^${m - 1}*y^${n} + ${b}*y*cos(${b}*x*y)`, 'x y'),
          formula('u_{xy}', `${a * m * n}*x^${m - 1}*y^${n - 1} + ${b}*cos(${b}*x*y) - ${b * b}*x*y*sin(${b}*x*y)`, 'x y'),
        ],
        hints: [
          'For $u_x$, treat $y$ as a constant number.',
          'For $u_{xy}$, differentiate $u_x$ with respect to $y$. The sine term needs the product rule.',
        ],
        steps: [
          {
            text: r`Hold $y$ fixed. The power term gives $${a}\cdot ${m}\,x^{${m - 1}}y^{${n}}$, and the chain rule on the sine gives the factor $\partial_x(${b}xy) = ${b}y$.`,
          },
          { text: r`So $u_x = ${T(`${a * m}*x^${m - 1}*y^${n} + ${b}*y*cos(${b}*x*y)`)}$.` },
          {
            text: r`Now differentiate with respect to $y$. The second term is the product $${b}y\cdot\cos(${b}xy)$, so it gives $${b}\cos(${b}xy) - ${b}y\cdot ${b}x\sin(${b}xy)$.`,
            why: 'Both factors contain $y$.',
          },
          {
            text: r`$$u_{xy} = ${T(`${a * m * n}*x^${m - 1}*y^${n - 1} + ${b}*cos(${b}*x*y) - ${b * b}*x*y*sin(${b}*x*y)`)}$$`,
            why: r`By Schwarz' theorem $u_{yx}$ is the same, which makes a good check.`,
          },
        ],
        given: { f },
      };
    },
  },
  {
    id: 'taylor-polynomial',
    topic: 'foundations',
    title: 'Taylor polynomials',
    level: 1,
    minutes: 5,
    lesson: 'taylor',
    make: (rng) => {
      const a = rng.int(2, 4);
      const kind = rng.pick(['exp', 'ln', 'poly'] as const);
      const x0 = kind === 'exp' ? rng.pick([0, 1]) : kind === 'ln' ? 1 : rng.int(-1, 2, 0);
      const [c3, c2, c0] = [rng.int(1, 3), rng.int(-3, 3, 0), rng.int(-4, 4)];
      const data = {
        exp: { f: `exp(${a}*x - ${a * x0})`, d: [1, a, a * a], derivs: r`f' = ${a}f,\quad f'' = ${a * a}f` },
        ln: {
          f: `ln(${a}*x - ${a - 1})`,
          d: [0, a, -a * a],
          derivs: r`f' = \frac{${a}}{${a}x-${a - 1}},\quad f'' = -\frac{${a * a}}{(${a}x-${a - 1})^2}`,
        },
        poly: {
          f: `${c3}*x^3 + ${q(c2)}*x^2 + ${q(c0)}`,
          d: [c3 * x0 ** 3 + c2 * x0 ** 2 + c0, 3 * c3 * x0 ** 2 + 2 * c2 * x0, 6 * c3 * x0 + 2 * c2],
          derivs: r`f' = ${T(`${3 * c3}*x^2 + ${q(2 * c2)}*x`)},\quad f'' = ${T(`${6 * c3}*x + ${q(2 * c2)}`)}`,
        },
      }[kind];
      const [d0, d1, d2] = data.d as [number, number, number];
      const X = x0 === 0 ? 'x' : `(x - ${q(x0)})`;
      const answer = `${q(d0)} + ${q(d1)}*${X} + ${q(d2, 2)}*${X}^2`;
      return {
        prompt: r`Find the Taylor polynomial of degree 2 of $f(x) = ${T(data.f)}$ around $x_0 = ${x0}$.`,
        parts: [formula('P_2(x)', answer, 'x')],
        hints: [
          r`$P_2(x) = f(x_0) + f'(x_0)(x-x_0) + \dfrac{f''(x_0)}{2!}(x-x_0)^2$.`,
          r`Do not forget to divide the last term by $2! = 2$.`,
        ],
        steps: [
          { text: r`Differentiate twice: $${data.derivs}$.` },
          { text: r`Evaluate at $x_0 = ${x0}$: $f = ${d0}$, $f' = ${d1}$, $f'' = ${d2}$.` },
          { text: r`Divide by the factorials $0!,\,1!,\,2!$: the coefficients are $${d0},\ ${d1},\ ${fracTex(d2, 2)}$.` },
          { text: r`$$P_2(x) = ${T(answer)}$$`, why: r`The error is $O(h^3)$ with $h = x - x_0$.` },
        ],
        given: { f: data.f, x0 },
      };
    },
  },
  {
    id: 'condition-number',
    topic: 'foundations',
    title: 'Condition number and error bound',
    level: 2,
    minutes: 6,
    lesson: 'norms',
    make: (rng) => {
      const [a, b, c, d] = rng.pick(NEARLY_SINGULAR);
      const det = a * d - b * c;
      const m = [a, b, c, d] as const;
      const row = (x: number, y: number) => Math.abs(x) + Math.abs(y);
      const norm = Math.max(row(a, b), row(c, d));
      const inv = Math.max(row(d, b), row(c, a)) / Math.abs(det);
      const rel = rng.pick([0.001, 0.002, 0.01]);
      return {
        prompt: r`Let $A = \begin{pmatrix} ${a} & ${b} \\ ${c} & ${d} \end{pmatrix}$. Use the row-sum norm $\|\cdot\|_\infty$. Find $\kappa(A)$. A computed solution $\tilde x$ of $Ax=b$ has relative residual $\|r\|/\|b\| = ${rel}$. What bound does this give on the relative error?`,
        parts: [num(r`\kappa_\infty(A)`, norm * inv), num(r`\|x-\tilde x\|/\|x\| \le`, norm * inv * rel)],
        hints: [
          r`$\kappa(A) = \|A\|\cdot\|A^{-1}\|$, and $\|A\|_\infty$ is the largest row sum of absolute values.`,
          r`For a $2\times2$ matrix, $A^{-1} = \frac{1}{\det A}\begin{pmatrix} d & -b \\ -c & a\end{pmatrix}$.`,
        ],
        steps: [
          { text: r`Row sums of $A$: $${dec(row(a, b))}$ and $${dec(row(c, d))}$, so $\|A\|_\infty = ${dec(norm)}$.` },
          {
            text: r`$A^{-1} = \frac{1}{${det}}\begin{pmatrix} ${d} & ${-b} \\ ${-c} & ${a}\end{pmatrix}$ has largest row sum $\|A^{-1}\|_\infty = ${dec(inv)}$.`,
          },
          { text: r`$\kappa_\infty(A) = ${dec(norm)}\cdot ${dec(inv)} = ${dec(norm * inv)}$.` },
          {
            text: r`$$\frac{\|x-\tilde x\|}{\|x\|} \le \kappa(A)\frac{\|r\|}{\|b\|} = ${dec(norm * inv)}\cdot ${rel} = ${dec(norm * inv * rel)}$$`,
            why: 'A small residual only guarantees a small error when the condition number is small.',
          },
        ],
        given: { m: [...m], rel },
      };
    },
  },
  {
    id: 'cauchy-schwarz',
    topic: 'foundations',
    title: 'Gram matrix and Cauchy–Schwarz',
    level: 2,
    minutes: 5,
    lesson: 'norms',
    make: (rng) => {
      const v = [rng.int(-3, 3), rng.int(1, 3), rng.int(-2, 2)] as const;
      const w = [rng.int(1, 3), rng.int(-3, 3), rng.int(-2, 3)] as const;
      const dot = (p: readonly number[], s: readonly number[]) => p.reduce((sum, x, i) => sum + x * (s[i] as number), 0);
      const [vv, ww, vw] = [dot(v, v), dot(w, w), dot(v, w)];
      const g = vv * ww - vw * vw;
      return {
        prompt: r`Let $v = (${v.join(',')})$ and $w = (${w.join(',')})$ with the usual inner product. Find the entries of the Gram matrix $G$ of $\{v,w\}$, and its determinant.`,
        parts: [num(r`\langle v,v\rangle`, vv), num(r`\langle v,w\rangle`, vw), num(r`\langle w,w\rangle`, ww), num(r`\det G`, g)],
        hints: [r`$G = \begin{pmatrix} \langle v,v\rangle & \langle v,w\rangle \\ \langle w,v\rangle & \langle w,w\rangle\end{pmatrix}$.`],
        steps: [
          {
            text: r`Compute the three inner products: $\langle v,v\rangle = ${vv}$, $\langle v,w\rangle = ${vw}$, $\langle w,w\rangle = ${ww}$.`,
            visual: { id: 'vectors' },
          },
          { text: r`$\det G = \|v\|^2\|w\|^2 - \langle v,w\rangle^2 = ${vv}\cdot ${ww} - (${vw})^2 = ${g}$.` },
          {
            text:
              g === 0
                ? r`The determinant is zero, so $v$ and $w$ are parallel (equality in Cauchy–Schwarz).`
                : r`Cauchy–Schwarz says this is never negative. It is positive here, so $v$ and $w$ are linearly independent and $G$ is positive definite.`,
          },
        ],
        given: { v: [...v], w: [...w] },
      };
    },
  },
];
