import { gauss, trapezoid } from '../../math/calculus.ts';
import { compile } from '../../math/expr.ts';
import { dec, fracTex } from '../../math/format.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, int, num, T } from './helpers.ts';

export const quadrature: Generator[] = [
  {
    id: 'composite-trapezoid',
    topic: 'quadrature',
    title: 'Composite trapezoidal rule',
    level: 1,
    minutes: 6,
    lesson: 'trapezoid',
    make: (rng) => {
      const [a, n] = [rng.int(0, 2), rng.pick([2, 4])];
      const b = a + 2;
      const f = rng.pick(['1/(1+x)', 'exp(-x)', 'x^3', 'ln(1+x)', '1/(1+x^2)']);
      const F = compile(f, 'x');
      const h = (b - a) / n;
      const xs = Array.from({ length: n + 1 }, (_, i) => a + i * h);
      const T_ = trapezoid(F, a, b, n);
      return {
        prompt: r`Approximate $\displaystyle\int_{${a}}^{${b}} ${T(f)}\,dx$ with the composite trapezoidal rule and $n = ${n}$ intervals.`,
        parts: [num(`T_{${n}}`, T_, 2e-3)],
        hints: [
          r`$h = \frac{b-a}{n} = ${h}$. The end points count half.`,
          r`$T_n = \frac h2\big(f(x_0)+f(x_n)\big) + h\sum_{i=1}^{n-1} f(x_i)$.`,
        ],
        steps: [
          { text: r`$h = ${h}$, with nodes $${xs.join(',\\ ')}$.`, visual: { id: 'quadrature', props: { rule: 'trapezoid', n } } },
          { text: r`Function values: $${xs.map((x) => dec(F(x))).join(',\\ ')}$.` },
          {
            text: r`$$T_{${n}} = \frac{${h}}{2}(${dec(F(a))}+${dec(F(b))}) + ${h}(${xs
              .slice(1, -1)
              .map((x) => dec(F(x)))
              .join('+')}) = ${dec(T_, 6)}$$`,
          },
        ],
        given: { f, a, b, n },
      };
    },
  },
  {
    id: 'trapezoid-intervals',
    topic: 'quadrature',
    title: 'How many intervals are enough?',
    level: 2,
    minutes: 7,
    lesson: 'trapezoid',
    make: (rng) => {
      const k = rng.int(1, 3);
      const b = rng.int(1, 3);
      const p = rng.int(3, 5);
      const exact = Math.sqrt((b ** 3 * k * k * 10 ** p) / 12);
      return {
        prompt: r`How many intervals $n$ does the error bound of the composite trapezoidal rule require for $\displaystyle\int_0^{${b}} \sin(${k === 1 ? '' : k}x)\,dx$ to have an error of at most $10^{-${p}}$? Use $|f''|\le ${k * k}$.`,
        parts: [int('n', Math.ceil(exact - 1e-9))],
        hints: [r`$|I - T_n| \le \dfrac{(b-a)^3}{12n^2}\max|f''|$.`, 'Solve for $n$ and round **up**.'],
        steps: [
          { text: r`The bound is $\dfrac{${b}^3\cdot ${k * k}}{12n^2} = \dfrac{${b ** 3 * k * k}}{12 n^2}$.` },
          { text: r`Require this to be $\le 10^{-${p}}$, so $n^2\ge \dfrac{${b ** 3 * k * k}\cdot 10^{${p}}}{12}$.` },
          {
            text: r`$$n \ge ${dec(exact, 6)}\quad\Rightarrow\quad n = ${Math.ceil(exact - 1e-9)}$$`,
            why: 'This is what the bound guarantees. The real error may be small enough earlier.',
          },
        ],
        given: { k, b, p },
      };
    },
  },
  {
    id: 'gauss-legendre',
    topic: 'quadrature',
    title: 'Gauss–Legendre quadrature',
    level: 2,
    minutes: 7,
    lesson: 'gauss',
    make: (rng) => {
      const points = rng.pick([2, 3] as const);
      const a = rng.int(0, 2);
      const b = a + rng.pick([1, 2, 4]);
      const f = rng.pick(['exp(-x)', '1/(1+x)', 'x^4', 'cos(x)']);
      const F = compile(f, 'x');
      const G = gauss(F, a, b, points);
      const mid = (a + b) / 2;
      const half = (b - a) / 2;
      const z = points === 2 ? 1 / Math.sqrt(3) : Math.sqrt(3 / 5);
      const rule =
        points === 2 ? r`t = \pm\frac{1}{\sqrt3},\quad w = 1,\,1` : r`t = 0,\,\pm\sqrt{\tfrac35},\quad w = \tfrac89,\,\tfrac59,\,\tfrac59`;
      return {
        prompt: r`Use the ${points}-point Gauss–Legendre rule on $\displaystyle\int_{${a}}^{${b}} ${T(f)}\,dx$. On $[-1,1]$ the rule has $${rule}$.`,
        parts: [num('x_{\\text{left}}', mid - half * z), num('G', G, 2e-3)],
        hints: [r`Move the nodes with $x = \frac{b-a}{2}t+\frac{a+b}{2}$.`, r`Remember the factor $\frac{b-a}{2}$ in front of the sum.`],
        steps: [
          {
            text: r`The map is $x = ${half}\,t + ${mid}$, and $dx = ${half}\,dt$.`,
            visual: { id: 'quadrature', props: { rule: points === 2 ? 'gauss2' : 'gauss3', n: 1 } },
          },
          {
            text:
              points === 2
                ? r`The nodes become $x = ${dec(mid - half * z)}$ and $x = ${dec(mid + half * z)}$.`
                : r`The nodes become $x = ${dec(mid - half * z)},\ ${mid},\ ${dec(mid + half * z)}$.`,
          },
          {
            text:
              points === 2
                ? r`$$G = ${half}\,\big(${dec(F(mid - half * z))} + ${dec(F(mid + half * z))}\big) = ${dec(G, 6)}$$`
                : r`$$G = ${half}\left(\tfrac59\cdot ${dec(F(mid - half * z))} + \tfrac89\cdot ${dec(F(mid))} + \tfrac59\cdot ${dec(F(mid + half * z))}\right) = ${dec(G, 6)}$$`,
            why: `With ${points} points the rule is exact for polynomials up to degree ${2 * points - 1}.`,
          },
        ],
        given: { f, a, b, points },
      };
    },
  },
  {
    id: 'error-estimate',
    topic: 'quadrature',
    title: 'Error estimate from two approximations',
    level: 2,
    minutes: 5,
    lesson: 'error-estimates',
    make: (rng) => {
      const rule = rng.pick([
        { name: 'trapezoidal rule', order: 2, s: 'T' },
        { name: 'three-point Gauss–Legendre rule', order: 6, s: 'G' },
      ]);
      const one = rng.int(1200, 3400) / 1000;
      const two = Math.round((one + (rng.pick([-1, 1]) * rng.int(12, 90)) / 1000) * 1000) / 1000;
      const f = 2 ** rule.order;
      const e2 = (two - one) / (f - 1);
      return {
        prompt: r`The composite ${rule.name} has error proportional to $m^{-${rule.order}}$, where $m$ is the number of intervals. It gives $${rule.s}_1 = ${one}$ with one interval and $${rule.s}_2 = ${two}$ with two. Estimate the errors $E_1 = I - ${rule.s}_1$ and $E_2 = I - ${rule.s}_2$, with their signs.`,
        parts: [num('E_1', f * e2), num('E_2', e2)],
        hints: [
          r`Halving the interval divides the error by $2^{${rule.order}} = ${f}$, so $E_1\approx ${f}E_2$.`,
          r`Subtract: $E_1 - E_2 = ${rule.s}_2 - ${rule.s}_1$.`,
        ],
        steps: [
          { text: r`Since $E\sim m^{-${rule.order}}$, we have $E_1\approx ${f}\,E_2$.` },
          {
            text: r`The unknown $I$ disappears in $E_1 - E_2 = (I-${rule.s}_1)-(I-${rule.s}_2) = ${rule.s}_2-${rule.s}_1 = ${dec(two - one)}$.`,
          },
          {
            text: r`So $${f - 1}E_2 \approx ${dec(two - one)}$, and $$E_2\approx ${dec(e2)},\qquad E_1\approx \tfrac{${f}}{${f - 1}}(${rule.s}_2-${rule.s}_1) = ${dec(f * e2)}$$`,
          },
        ],
        given: { one, two, order: rule.order },
      };
    },
  },
  {
    id: 'difference-weights',
    topic: 'quadrature',
    title: 'Derive a difference formula',
    level: 3,
    minutes: 9,
    lesson: 'differentiation',
    make: (rng) => {
      // Offsets p and q in units of h, for u''(x) from u(x), u(x+ph), u(x+qh).
      const [p, s] = rng.pick([
        [1, 2],
        [-1, -2],
        [1, -1],
        [1, 3],
        [-1, 2],
        [1, -2],
      ] as const);
      // a2·p + a3·s = 0 and a2·p² + a3·s² = 2.
      const a2 = 2 / (p * (p - s));
      const a3 = 2 / (s * (s - p));
      const at = (k: number) => (k === 1 ? 'x+h' : k === -1 ? 'x-h' : k > 0 ? `x+${k}h` : `x-${-k}h`);
      const den = p * (p - s);
      const den3 = s * (s - p);
      const symmetric = p + s === 0;
      return {
        prompt: r`Find $a_1,a_2,a_3$ so that $$u''(x)\approx\frac{1}{h^2}\big(a_1u(x)+a_2u(${at(p)})+a_3u(${at(s)})\big)$$ is as accurate as possible. What is the order of the formula?`,
        parts: [num('a_1', -a2 - a3), num('a_2', a2), num('a_3', a3), int(r`\text{order}`, symmetric ? 2 : 1)],
        hints: [
          r`Expand each term with Taylor: $u(x+kh) = u + khu' + \frac{k^2h^2}{2}u'' + \frac{k^3h^3}{6}u''' + \dots$`,
          r`The coefficients of $u$ and $u'$ must be 0, and the coefficient of $u''$ must be 1.`,
        ],
        steps: [
          {
            text: r`Match the coefficients: $$\begin{aligned}u:&\quad a_1+a_2+a_3 = 0\\ u':&\quad ${p}\,a_2 ${s < 0 ? '-' : '+'} ${Math.abs(s)}\,a_3 = 0\\ u'':&\quad \tfrac{${p * p}}{2}a_2+\tfrac{${s * s}}{2}a_3 = 1\end{aligned}$$`,
          },
          {
            text: r`The last two give $a_2 = ${fracTex(2, den)}$ and $a_3 = ${fracTex(2, den3)}$. Then $a_1 = -a_2-a_3 = ${fracTex(-2 * (den3 + den), den * den3)}$.`,
          },
          {
            text: r`The next term is $\frac{h}{6}(${p ** 3}\,a_2 ${s < 0 ? '-' : '+'} ${Math.abs(s ** 3)}\,a_3)u''' = ${fracTex(p + s, 3)}\,h\,u'''$.`,
            why: symmetric ? 'It vanishes because the points are symmetric about $x$.' : 'It does not vanish, so the error is $O(h)$.',
          },
          { text: symmetric ? r`The first error term is $\frac{h^2}{12}u''''$, so the order is **2**.` : 'The order is **1**.' },
        ],
        given: { p, s },
      };
    },
  },
  {
    id: 'difference-order',
    topic: 'quadrature',
    title: 'Use a difference formula',
    level: 1,
    minutes: 5,
    lesson: 'differentiation',
    make: (rng) => {
      const f = rng.pick(['exp(x)', 'sin(x)', 'exp(x)*sin(x)', 'x*exp(-x)', 'ln(1+x)']);
      const x = rng.pick([0.5, 1, 1.5]);
      const h = rng.pick([0.1, 0.05]);
      const F = compile(f, 'x');
      const value = (-3 * F(x) + 4 * F(x + h) - F(x + 2 * h)) / (2 * h);
      return {
        prompt: r`Use $u'(x)\approx\dfrac{-3u(x)+4u(x+h)-u(x+2h)}{2h}$ with $h = ${h}$ to approximate $u'(${x})$ for $u(x) = ${T(f)}$. By which factor does the error shrink, roughly, when $h$ is halved?`,
        parts: [num(`u'(${x})\\approx`, value, 5e-4), choice((l) => rng.shuffle(l), 'Factor', ['4', '2', '8', '16'])],
        hints: ['Keep at least 7 digits: numbers of almost the same size are subtracted.', r`The error is $\frac13h^2u'''(x)+\dots$`],
        steps: [
          {
            text: r`$u(${x}) = ${dec(F(x), 9)}$, $u(${dec(x + h)}) = ${dec(F(x + h), 9)}$, $u(${dec(x + 2 * h)}) = ${dec(F(x + 2 * h), 9)}$.`,
          },
          { text: r`Insert them: $u'(${x})\approx ${dec(value, 7)}$.` },
          { text: r`The error is proportional to $h^2$, so halving $h$ divides it by $2^2 = 4$.`, why: 'The formula is of second order.' },
        ],
        given: { f, x, h },
      };
    },
  },
];
