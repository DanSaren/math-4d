import { dec, fracTex, q } from '../../math/format.ts';
import { dft } from '../../math/fourier.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, formula, int, num, T } from './helpers.ts';

export const transform: Generator[] = [
  {
    id: 'fourier-pairs',
    topic: 'transform',
    title: 'Fourier transform of basic functions',
    level: 2,
    minutes: 7,
    lesson: 'fourier-transform',
    make: (rng) => {
      const a = rng.int(1, 4);
      const c = rng.int(2, 5);
      const item = rng.pick([
        {
          f: r`f(x) = ${c}\text{ for }|x|\le ${a},\quad 0\text{ otherwise}`,
          id: 'box',
          F: `${2 * c}*sin(${a}*w)/(sqrt(2pi)*w)`,
          how: r`\int_{-${a}}^{${a}}${c}e^{-i\omega x}dx = ${c}\left[\frac{e^{-i\omega x}}{-i\omega}\right]_{-${a}}^{${a}} = ${2 * c}\frac{\sin ${a === 1 ? '' : a}\omega}{\omega}`,
        },
        {
          f: r`f(x) = ${c}e^{-${a === 1 ? '' : a}|x|}`,
          id: 'exp',
          F: `${2 * a * c}/(sqrt(2pi)*(${a * a} + w^2))`,
          how: r`${c}\left(\frac1{${a}-i\omega}+\frac1{${a}+i\omega}\right) = \frac{${2 * a * c}}{${a * a}+\omega^2}`,
        },
        {
          f: r`f(x) = ${c}e^{-${a === 1 ? '' : a}x^2}`,
          id: 'gauss',
          F: `${c}*exp(-w^2/${4 * a})/sqrt(${2 * a})`,
          how: r`${c}\int_{-\infty}^\infty e^{-${a}x^2-i\omega x}dx = ${c}\sqrt{\frac{\pi}{${a}}}\,e^{-\omega^2/${4 * a}}`,
        },
      ]);
      return {
        prompt: r`Find the Fourier transform $\hat f(\omega) = \frac1{\sqrt{2\pi}}\int_{-\infty}^\infty f(x)e^{-i\omega x}dx$ of $$${item.f}.$$ (Write $\omega$ as \`w\`.)`,
        parts: [formula(r`\hat f(\omega)`, item.F, 'w')],
        hints: [
          'Split the integral where the formula for $f$ changes.',
          r`Remember the factor $\frac{1}{\sqrt{2\pi}}$. For a Gaussian: $\mathcal F(e^{-ax^2}) = \frac{1}{\sqrt{2a}}e^{-\omega^2/4a}$.`,
        ],
        steps: [
          {
            text: r`Compute the integral: $$${item.how}$$`,
            visual: { id: 'transform', props: { fn: item.id as 'box' | 'exp' | 'gauss', a } },
          },
          {
            text: r`Multiply by $\frac1{\sqrt{2\pi}}$: $$\hat f(\omega) = ${T(item.F)}$$`,
            why: '$f$ is real and even, so the transform is real and even as well.',
          },
        ],
        given: { id: item.id, a, c },
      };
    },
  },
  {
    id: 'gaussian-convolution',
    topic: 'transform',
    title: 'Convolution of Gaussians',
    level: 3,
    minutes: 9,
    lesson: 'fourier-convolution',
    make: (rng) => {
      const [a, b] = rng.pick([
        [1, 1],
        [1, 3],
        [2, 2],
        [1, 2],
        [3, 6],
        [2, 6],
        [1, 4],
      ] as const);
      const h = `sqrt(pi/${a + b})*exp(-${q(a * b, a + b)}*x^2)`;
      const co = (n: number) => (n === 1 ? '' : n);
      return {
        prompt: r`Let $f(x) = e^{-${co(a)}x^2}$ and $g(x) = e^{-${co(b)}x^2}$. Use the Fourier transform to find $(f*g)(x) = \int_{-\infty}^\infty f(p)g(x-p)\,dp$.`,
        parts: [formula('(f*g)(x)', h, 'x')],
        hints: [
          r`$\mathcal F(e^{-ax^2}) = \dfrac1{\sqrt{2a}}e^{-\omega^2/4a}$.`,
          r`$\mathcal F(f*g) = \sqrt{2\pi}\,\hat f\hat g$. With this definition the factor $\sqrt{2\pi}$ is needed.`,
        ],
        steps: [
          {
            text: r`$\hat f = \dfrac1{\sqrt{${2 * a}}}e^{-\omega^2/${4 * a}}$ and $\hat g = \dfrac1{\sqrt{${2 * b}}}e^{-\omega^2/${4 * b}}$.`,
          },
          {
            text: r`$$\mathcal F(f*g) = \sqrt{2\pi}\,\hat f\hat g = \frac{\sqrt{2\pi}}{\sqrt{${4 * a * b}}}\,e^{-${fracTex(a + b, 4 * a * b)}\omega^2}$$`,
            why: r`$\frac1{${4 * a}}+\frac1{${4 * b}} = ${fracTex(a + b, 4 * a * b)}$.`,
          },
          {
            text: r`This is a Gaussian $e^{-\omega^2/4c}$ with $\frac1{4c} = ${fracTex(a + b, 4 * a * b)}$, so $c = ${fracTex(a * b, a + b)}$. Its inverse is $\sqrt{2c}\,e^{-cx^2}$.`,
          },
          {
            text: r`$$(f*g)(x) = ${T(h)}$$`,
            why: r`At $x=0$ this must equal $\int e^{-${a + b}p^2}dp = \sqrt{\pi/${a + b}}$ ✓`,
            visual: { id: 'convolution', props: { pair: 'gauss' } },
          },
        ],
        given: { a, b },
      };
    },
  },
  {
    id: 'box-convolution',
    topic: 'transform',
    title: 'Convolution of two boxes',
    level: 2,
    minutes: 5,
    lesson: 'fourier-convolution',
    make: (rng) => {
      const [a, b] = [rng.int(1, 2), rng.int(3, 4)];
      const xs = [a / 2, (a + b) / 2, b + a / 4];
      const value = (x: number) => Math.max(0, Math.min(x, a) - Math.max(0, x - b));
      return {
        prompt: r`Let $f = 1$ on $(0,${a})$ and $g = 1$ on $(0,${b})$, both zero elsewhere. Find $(f*g)(x)$ at $x = ${xs[0]}$, $x = ${xs[1]}$ and $x = ${xs[2]}$.`,
        parts: xs.map((x) => num(`(f*g)(${x})`, value(x))),
        hints: [r`$(f*g)(x) = \int f(p)g(x-p)dp$ is the length of the overlap of $0<p<${a}$ and $x-${b}<p<x$.`],
        steps: [
          {
            text: r`The integrand is 1 where both $0<p<${a}$ and $x-${b}<p<x$ hold, and 0 elsewhere.`,
            visual: { id: 'convolution', props: { pair: 'box', at: 1 } },
          },
          ...xs.map((x) => ({
            text: r`$x = ${x}$: the overlap goes from $${dec(Math.max(0, x - b))}$ to $${dec(Math.min(x, a))}$, with length $${dec(value(x))}$.`,
          })),
          { text: 'The result is a trapezoid: it rises, stays flat, and falls.' },
        ],
        given: { a, b, xs },
      };
    },
  },
  {
    id: 'dft-four',
    topic: 'transform',
    title: 'Discrete Fourier transform, N = 4',
    level: 1,
    minutes: 5,
    lesson: 'dft',
    make: (rng) => {
      const f = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3, 0)] as const;
      const F = dft(f);
      const [f0, f1, f2, f3] = f;
      return {
        prompt: r`Compute $\hat f = F_4f$ for $f = (${f.join(',\\,')})^T$, with $\hat f_n = \sum_k f_ke^{-2\pi ink/4}$.`,
        parts: [
          int(r`\hat f_0`, f0 + f1 + f2 + f3),
          int(r`\operatorname{Re}\hat f_1`, f0 - f2),
          int(r`\operatorname{Im}\hat f_1`, f3 - f1),
          int(r`\hat f_2`, f0 - f1 + f2 - f3),
        ],
        hints: [r`The entries of $F_4$ are powers of $w = e^{-2\pi i/4} = -i$.`, r`Row 1 is $(1,-i,-1,i)$ and row 2 is $(1,-1,1,-1)$.`],
        steps: [
          { text: r`$$F_4 = \begin{pmatrix}1&1&1&1\\1&-i&-1&i\\1&-1&1&-1\\1&i&-1&-i\end{pmatrix}$$` },
          { text: r`$\hat f_0 = ${f.map((v) => `(${v})`).join('+')} = ${f0 + f1 + f2 + f3}$.` },
          { text: r`$\hat f_1 = (${f0})-i(${f1})-(${f2})+i(${f3})$, with real part $${f0 - f2}$ and imaginary part $${f3 - f1}$.` },
          {
            text: r`$\hat f_2 = (${f0})-(${f1})+(${f2})-(${f3}) = ${f0 - f1 + f2 - f3}$.`,
            why: r`For a real signal $\hat f_3 = \overline{\hat f_1}$, so $\hat f_3 = ${F[3]?.re.toFixed(0)}${(F[3]?.im ?? 0) < -0.5 ? '-' : '+'}${Math.abs(F[3]?.im ?? 0).toFixed(0)}i$ comes for free.`,
          },
        ],
        given: { f: [...f] },
      };
    },
  },
  {
    id: 'dft-frequency',
    topic: 'transform',
    title: 'Frequencies in the DFT',
    level: 1,
    minutes: 3,
    lesson: 'dft',
    make: (rng) => {
      const dt = rng.pick([0.002, 0.01, 0.005, 0.02]);
      const N = rng.pick([500, 1000, 200]);
      const n = rng.int(4, 40);
      return {
        prompt: r`A signal is sampled $N = ${N}$ times with $\Delta t = ${dt}$ s. Which frequency (in Hz) belongs to $\hat f_{${n}}$? What is the highest frequency that can be represented (Nyquist)?`,
        parts: [num(`\\text{frequency of }\\hat f_{${n}}`, n / (N * dt)), num(r`f_{\text{max}}`, 1 / (2 * dt))],
        hints: [r`The signal lasts $N\Delta t$ seconds, and $\hat f_n$ counts the waves with $n$ periods in that time.`],
        steps: [
          {
            text: r`The total time is $N\Delta t = ${dec(N * dt)}$ s, so $\hat f_{${n}}$ has frequency $\frac{${n}}{${dec(N * dt)}} = ${dec(n / (N * dt))}$ Hz.`,
          },
          { text: r`At least two samples per period are needed, so $f_{\max} = \frac1{2\Delta t} = ${dec(1 / (2 * dt))}$ Hz.` },
        ],
        given: { dt, N, n },
      };
    },
  },
  {
    id: 'transform-rules',
    topic: 'transform',
    title: 'Rules for the Fourier transform',
    level: 1,
    minutes: 2,
    lesson: 'fourier-transform',
    make: (rng) => {
      const [ask, right, ...wrong] = rng.pick([
        ["f'(x)", '$i\\omega\\hat f(\\omega)$', '$-\\omega\\hat f(\\omega)$', "$\\hat f'(\\omega)$", '$\\hat f(\\omega)/(i\\omega)$'],
        ["f''(x)", '$-\\omega^2\\hat f(\\omega)$', '$\\omega^2\\hat f(\\omega)$', '$i\\omega^2\\hat f(\\omega)$', "$\\hat f''(\\omega)$"],
        ['x\\,f(x)', "$i\\hat f'(\\omega)$", "$-\\hat f'(\\omega)$", '$i\\omega\\hat f(\\omega)$', "$\\hat f'(\\omega)$"],
        [
          '(f*g)(x)',
          '$\\sqrt{2\\pi}\\,\\hat f(\\omega)\\hat g(\\omega)$',
          '$\\hat f(\\omega)\\hat g(\\omega)$',
          '$\\frac1{\\sqrt{2\\pi}}\\hat f(\\omega)\\hat g(\\omega)$',
          '$\\hat f(\\omega)*\\hat g(\\omega)$',
        ],
        ['f(x-a)', '$e^{-i\\omega a}\\hat f(\\omega)$', '$\\hat f(\\omega-a)$', '$e^{i\\omega a}\\hat f(\\omega)$', '$\\hat f(\\omega)-a$'],
      ] as [string, string, ...string[]][]);
      return {
        prompt: r`With $\hat f(\omega) = \frac1{\sqrt{2\pi}}\int f(x)e^{-i\omega x}dx$, what is the Fourier transform of $${ask}$?`,
        parts: [choice((l) => rng.shuffle(l), 'Transform', [right, ...wrong])],
        hints: ['Integrate by parts, or differentiate the definition with respect to $\\omega$.'],
        steps: [{ text: r`$\mathcal F\big(${ask}\big) = $ ${right}.` }],
        given: { ask, right },
      };
    },
  },
];
