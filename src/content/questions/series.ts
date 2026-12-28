import { dec, fracTex, gcd, lcm, q } from '../../math/format.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, formula, int, num, T } from './helpers.ts';

const co = (n: number) => (n === 1 ? '' : n === -1 ? '-' : String(n));

export const series: Generator[] = [
  {
    id: 'periods',
    topic: 'series',
    title: 'Fundamental period',
    level: 1,
    minutes: 2,
    lesson: 'periodic',
    make: (rng) => {
      const single = rng.next() < 0.5;
      const [a, b] = [rng.int(2, 6), rng.int(2, 6)];
      const c = b === a ? a + 1 : b;
      if (single) {
        return {
          prompt: r`Find the fundamental period of $f(x) = \cos\!\left(\frac{${a}\pi}{${c}}x + 1\right)$.`,
          parts: [num('T', (2 * c) / a)],
          hints: [r`$\cos(kx+\varphi)$ has period $2\pi/k$. The phase $\varphi$ does not matter.`],
          steps: [{ text: r`$k = \frac{${a}\pi}{${c}}$, so $T = \dfrac{2\pi}{k} = ${fracTex(2 * c, a)}$.` }],
          given: { waves: [a / c], T: (2 * c) / a },
        };
      }
      const period = 2 * lcm(a, c);
      return {
        prompt: r`Find the fundamental period of $f(x) = \cos\!\left(\frac{\pi x}{${a}}\right)+\sin\!\left(\frac{\pi x}{${c}}\right)$.`,
        parts: [int('T', period)],
        hints: [r`The periods of the terms are $${2 * a}$ and $${2 * c}$. Find the smallest common multiple.`],
        steps: [
          { text: r`$\cos\frac{\pi x}{${a}}$ has period $${2 * a}$, and $\sin\frac{\pi x}{${c}}$ has period $${2 * c}$.` },
          {
            text: r`The smallest number that is a multiple of both is $T = \operatorname{lcm}(${2 * a},${2 * c}) = ${period}$.`,
            why:
              gcd(a, c) > 1
                ? `The product formula $2\\cdot ${a}\\cdot ${c} = ${2 * a * c}$ would be too large, because ${a} and ${c} have a common factor.`
                : 'Here 2 is the only common factor of the two periods.',
          },
        ],
        given: { waves: [1 / a, 1 / c], T: period },
      };
    },
  },
  {
    id: 'even-odd',
    topic: 'series',
    title: 'Even, odd and vanishing coefficients',
    level: 1,
    minutes: 2,
    lesson: 'symmetry',
    make: (rng) => {
      const n = rng.int(1, 2);
      const item = rng.pick([
        { f: `x^${2 * n + 1}*cos(x)`, kind: 'odd' },
        { f: `x^${2 * n}*cos(2x)`, kind: 'even' },
        { f: `x^${2 * n}*sin(x)`, kind: 'odd' },
        { f: 'x*sin(3x)', kind: 'even' },
        { f: `x^${2 * n} + x`, kind: 'neither' },
        { f: 'exp(x)', kind: 'neither' },
        { f: 'abs(x) + 1', kind: 'even' },
        { f: 'sin(x)^3', kind: 'odd' },
        { f: 'x/(1 + x^2)', kind: 'odd' },
        { f: 'cos(x) + sin(x)', kind: 'neither' },
      ] as const);
      const text = { even: 'All $b_n = 0$', odd: '$a_0 = 0$ and all $a_n = 0$', neither: 'Neither set has to vanish' };
      const rest = (['even', 'odd', 'neither'] as const).filter((k) => k !== item.kind).map((k) => text[k]);
      return {
        prompt: r`$f(x) = ${T(item.f)}$ on $[-\pi,\pi]$ is extended with period $2\pi$. What does symmetry say about its Fourier coefficients?`,
        parts: [choice((l) => rng.shuffle(l), 'Coefficients', [text[item.kind], ...rest])],
        hints: ['Insert $-x$. Do you get $f(x)$, $-f(x)$, or something else?', 'even·even = even, odd·odd = even, even·odd = odd.'],
        steps: [
          {
            text:
              item.kind === 'neither'
                ? r`$f(-x)$ is neither $f(x)$ nor $-f(x)$, so symmetry gives nothing.`
                : r`$f(-x) = ${item.kind === 'odd' ? '-' : ''}f(x)$, so $f$ is **${item.kind}**.`,
            visual: { id: 'symmetry', props: { fn: item.kind === 'neither' ? 'mixed' : item.kind } },
          },
          {
            text: `${text[item.kind]}.`,
            why: {
              even: 'The integrand $f(x)\\sin nx$ is odd, and integrates to zero over a symmetric interval.',
              odd: 'The integrand $f(x)\\cos nx$ is odd, and integrates to zero over a symmetric interval.',
              neither: 'You have to compute both integrals.',
            }[item.kind],
          },
        ],
        given: { f: item.f, kind: item.kind },
      };
    },
  },
  {
    id: 'fourier-linear',
    topic: 'series',
    title: 'Fourier series of a line',
    level: 2,
    minutes: 8,
    lesson: 'fourier-coefficients',
    make: (rng) => {
      const [m, c, L] = [rng.int(-3, 3, 0), rng.int(-3, 3), rng.pick([1, 2, 3])];
      const f = `${q(m)}*x + ${q(c)}`;
      const b = `${q(-2 * m * L)}*(-1)^n/(n*pi)`;
      return {
        prompt: r`Let $f(x) = ${T(f)}$ for $-${L} < x < ${L}$, with period $${2 * L}$. Find its Fourier coefficients. (Write $(-1)^n$ as \`(-1)^n\`.)`,
        parts: [num('a_0', c), num('a_n\\ (n\\ge1)', 0), formula('b_n', b, 'n')],
        hints: [
          r`Split $f$ into an odd part $${co(m)}x$ and an even part $${c}$.`,
          r`$\int x\sin(kx)\,dx = -\dfrac{x\cos kx}{k}+\dfrac{\sin kx}{k^2}$.`,
        ],
        steps: [
          { text: r`The constant $${c}$ is the mean value, so $a_0 = ${c}$. The rest, $${co(m)}x$, is odd, so $a_n = 0$.` },
          {
            text: r`$$b_n = \frac1{${L}}\int_{-${L}}^{${L}} ${co(m)}x\sin\frac{n\pi x}{${L}}dx = \frac{2\cdot(${m})}{${L}}\int_0^{${L}} x\sin\frac{n\pi x}{${L}}dx$$`,
            why: 'odd·odd = even, so integrate over half the interval and double.',
          },
          {
            text: r`Integrate by parts. At $x=${L}$: $-\dfrac{${L}\cos n\pi}{n\pi/${L}} = -\dfrac{${L * L}(-1)^n}{n\pi}$. The sine terms vanish.`,
          },
          { text: r`$$b_n = ${T(b)}$$`, visual: { id: 'fourier', props: { fn: 'sawtooth', N: 5 } } },
        ],
        given: { f, L },
      };
    },
  },
  {
    id: 'half-range',
    topic: 'series',
    title: 'Half-range expansions',
    level: 2,
    minutes: 9,
    lesson: 'half-range',
    make: (rng) => {
      const kind = rng.pick(['sine-constant', 'sine-x', 'cosine-x', 'sine-down'] as const);
      const k = rng.int(1, 4);
      const L = rng.pick([1, 2]);
      const data = {
        'sine-constant': { f: `${k}`, coefficient: `${2 * k}*(1 - (-1)^n)/(n*pi)` },
        'sine-x': { f: `${k}*x`, coefficient: `${q(-2 * k * L)}*(-1)^n/(n*pi)` },
        'sine-down': { f: `${k}*(${L} - x)`, coefficient: `${2 * k * L}/(n*pi)` },
        'cosine-x': { f: `${k}*x`, coefficient: `${2 * k * L}*((-1)^n - 1)/(n^2*pi^2)` },
      }[kind];
      const sine = kind !== 'cosine-x';
      const trig = sine ? '\\sin' : '\\cos';
      return {
        prompt: r`Expand $f(x) = ${T(data.f)}$, $0<x<${L}$, in a ${sine ? 'Fourier **sine**' : 'Fourier **cosine**'} series. Find $${sine ? 'b' : 'a'}_n$ for $n\ge1$.`,
        parts: [formula(sine ? 'b_n' : 'a_n', data.coefficient, 'n')],
        hints: [
          r`$${sine ? 'b' : 'a'}_n = \dfrac2{${L}}\int_0^{${L}} f(x)${trig}\dfrac{n\pi x}{${L}}\,dx$.`,
          r`$\cos n\pi = (-1)^n$ and $\sin n\pi = 0$.`,
        ],
        steps: [
          {
            text: r`Extend $f$ to an ${sine ? 'odd' : 'even'} function on $[-${L},${L}]$. Then only ${sine ? 'sines' : 'cosines'} remain.`,
            visual: { id: 'extension', props: { fn: 'ramp', kind: sine ? 'odd' : 'even' } },
          },
          { text: r`$$${sine ? 'b' : 'a'}_n = \frac{2}{${L}}\int_0^{${L}} ${T(data.f)}\,${trig}\frac{n\pi x}{${L}}\,dx$$` },
          {
            text: r`Integrate${kind === 'sine-constant' ? '' : ' by parts'} and insert the limits, with $\cos n\pi = (-1)^n$ and $\sin n\pi = 0$: $$${sine ? 'b' : 'a'}_n = ${T(data.coefficient)}$$`,
          },
        ],
        given: { f: data.f, L, kind: sine ? 'sine' : 'cosine' },
      };
    },
  },
  {
    id: 'trig-polynomial',
    topic: 'series',
    title: 'Read off the coefficients',
    level: 1,
    minutes: 3,
    lesson: 'fourier-coefficients',
    make: (rng) => {
      const [a, b, m, k] = [rng.int(-3, 4), rng.int(1, 5) * 2, rng.int(1, 3), rng.int(-4, 4, 0)];
      const kind = rng.pick(['sin', 'cos'] as const);
      const other = 2 * m + 1;
      const arg = m === 1 ? 'x' : `${m}x`;
      const f = `${q(a)} + ${b}*${kind}(${arg})^2 + ${q(k)}*sin(${other}x)`;
      const a2 = ((kind === 'sin' ? -1 : 1) * b) / 2;
      return {
        prompt: r`$f(x) = ${T(f)}$ has period $2\pi$. Find $a_0$, $a_{${2 * m}}$ and $b_{${other}}$ **without integrating**.`,
        parts: [num('a_0', a + b / 2), num(`a_{${2 * m}}`, a2), num(`b_{${other}}`, k)],
        hints: [r`$\sin^2\theta = \frac{1-\cos2\theta}{2}$ and $\cos^2\theta = \frac{1+\cos2\theta}{2}$.`],
        steps: [
          { text: r`Rewrite the square: $${b}${`\\${kind}`}^2(${arg}) = ${b / 2} ${kind === 'sin' ? '-' : '+'} ${b / 2}\cos(${2 * m}x)$.` },
          {
            text: r`So $f(x) = ${T(`${q(a + b / 2)} + ${q(a2)}*cos(${2 * m}x) + ${q(k)}*sin(${other}x)`)}$. This **is** the Fourier series.`,
            why: 'Fourier coefficients are unique, so a trigonometric polynomial is its own Fourier series.',
          },
        ],
        given: { f, m, other },
      };
    },
  },
  {
    id: 'jump-value',
    topic: 'series',
    title: 'Convergence at a jump',
    level: 2,
    minutes: 3,
    lesson: 'convergence',
    make: (rng) => {
      const [p, s, L] = [rng.int(-3, 3), rng.int(1, 4), rng.int(1, 3)];
      // f = p + s·x on (−L, L): the jump is at x = L.
      const jump = 2 * s * L;
      return {
        prompt: r`$f(x) = ${T(`${q(p)} + ${s}*x`)}$ for $-${L}<x<${L}$ has period $${2 * L}$. What does its Fourier series converge to at $x = ${L}$? How far above the higher side does the partial sum $S_N$ overshoot near the jump when $N$ is large?`,
        parts: [num(`S(${L})`, p), num(r`\text{overshoot}`, 0.08949 * jump, 0.02)],
        hints: [
          'At a jump the series converges to the average of the left and right limits.',
          'The Gibbs overshoot is about 8.95 % of the height of the jump.',
        ],
        steps: [
          { text: r`Left limit: $f(${L}^-) = ${p + s * L}$. Right limit, from the periodic extension: $f(-${L}^+) = ${p - s * L}$.` },
          { text: r`The series converges to the average $\frac{${p + s * L} + (${p - s * L})}{2} = ${p}$.` },
          {
            text: r`The jump is $${jump}$, so the overshoot approaches $0.0895\cdot ${jump}\approx ${dec(0.08949 * jump, 3)}$.`,
            why: 'It becomes narrower as $N$ grows, but not lower. This is the Gibbs phenomenon.',
            visual: { id: 'fourier', props: { fn: 'sawtooth', N: 30 } },
          },
        ],
        given: { p, s, L },
      };
    },
  },
  {
    id: 'decay-rate',
    topic: 'series',
    title: 'Smoothness and decay',
    level: 2,
    minutes: 3,
    lesson: 'convergence',
    make: (rng) => {
      const item = rng.pick([
        { f: r`$x$ on $(-\pi,\pi)$`, p: 1, id: 'sawtooth', why: 'The periodic extension jumps at $x=\\pi$.' },
        {
          f: r`the **odd** extension of $f(x) = 1$ on $(0,\pi)$`,
          p: 1,
          id: 'square',
          why: 'The odd extension jumps from $-1$ to $1$ at $x=0$.',
        },
        { f: r`$|x|$ on $[-\pi,\pi]$`, p: 2, id: 'tent', why: 'The extension is continuous but has corners.' },
        { f: r`$|\sin x|$`, p: 2, id: 'abssin', why: 'It is continuous but has corners where $\\sin x = 0$.' },
        {
          f: r`the **even** extension of $x(\pi-x)$ from $[0,\pi]$`,
          p: 2,
          id: 'even',
          why: 'It is continuous, but the slope jumps from $-\\pi$ to $\\pi$ at $x=0$.',
        },
        {
          f: r`the **odd** extension of $x(\pi-x)$ from $[0,\pi]$`,
          p: 3,
          id: 'odd',
          why: 'Value and slope are both continuous. Only the second derivative jumps.',
        },
        { f: r`$x^2$ on $[-\pi,\pi]$`, p: 2, id: 'square2', why: 'The extension is continuous but has corners at $x=\\pm\\pi$.' },
      ]);
      const options = ['$O(1/n)$', '$O(1/n^2)$', '$O(1/n^3)$'];
      return {
        prompt: r`How fast do the Fourier coefficients of ${item.f} (extended periodically) go to zero?`,
        parts: [choice((l) => rng.shuffle(l), 'Decay', [options[item.p - 1] as string, ...options.filter((_, i) => i !== item.p - 1)])],
        hints: ['Sketch three periods. Is there a jump? A corner?', r`Jump in $f$: $1/n$. Jump in $f'$: $1/n^2$. Jump in $f''$: $1/n^3$.`],
        steps: [
          { text: item.why },
          {
            text: `So the coefficients decay like ${options[item.p - 1]}.`,
            why: 'The smoother the periodic extension, the faster the series converges.',
          },
        ],
        given: { id: item.id, p: item.p },
      };
    },
  },
  {
    id: 'parseval',
    topic: 'series',
    title: 'Parseval’s identity',
    level: 2,
    minutes: 5,
    lesson: 'parseval',
    make: (rng) => {
      const [a0, a1, b2, a3] = [rng.int(-2, 2, 0), rng.int(-3, 3, 0), rng.int(-3, 3, 0), rng.int(-2, 2, 0)];
      const f = `${q(a0)} + ${q(a1)}*cos(x) + ${q(b2)}*sin(2x) + ${q(a3)}*cos(3x)`;
      const mean = 2 * a0 * a0 + a1 * a1 + b2 * b2 + a3 * a3;
      return {
        prompt: r`Let $f(x) = ${T(f)}$. Use Parseval to find $\frac1\pi\int_{-\pi}^{\pi}f(x)^2dx$. What is the square error $E = \int_{-\pi}^\pi (f-S_2)^2dx$ when the series is cut after $N = 2$?`,
        parts: [num(r`\frac1\pi\int f^2`, mean), num('E', Math.PI * a3 * a3)],
        hints: [
          r`$\dfrac1\pi\displaystyle\int_{-\pi}^{\pi}f^2dx = 2a_0^2+\sum(a_n^2+b_n^2)$.`,
          'The error contains only the terms that were cut away.',
        ],
        steps: [
          {
            text: r`$2a_0^2+\sum(a_n^2+b_n^2) = 2\cdot ${a0 * a0}+${a1 * a1}+${b2 * b2}+${a3 * a3} = ${mean}$.`,
            why: 'Note the factor 2 on $a_0^2$.',
          },
          { text: r`$f-S_2 = ${T(`${q(a3)}*cos(3x)`)}$, so $E = \pi\cdot ${a3 * a3} = ${dec(Math.PI * a3 * a3)}$.` },
        ],
        given: { f },
      };
    },
  },
];
