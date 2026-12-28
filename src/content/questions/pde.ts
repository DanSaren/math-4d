import { fracTex, q } from '../../math/format.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, formula, num, T } from './helpers.ts';

const co = (n: number) => (n === 1 ? '' : n === -1 ? '-' : String(n));
const arg = (n: number) => (n === 1 ? 'x' : `${n}*x`);

export const pde: Generator[] = [
  {
    id: 'classify-pde',
    topic: 'pde',
    title: 'Classify a PDE',
    level: 1,
    minutes: 2,
    lesson: 'pde-basics',
    make: (rng) => {
      const [tex, linear, homogeneous, why] = rng.pick([
        ['u_t = 3u_{xx}', 1, 1, 'Every term contains $u$ or a derivative of it, to the first power.'],
        ['u_{xx}+u_{yy} = 4', 1, 0, 'The constant 4 does not contain $u$.'],
        ['u_t+u\\,u_x = 0', 0, 1, 'The product $u\\,u_x$ is not linear.'],
        ['u_t+u_x+xu^2 = 0', 0, 1, 'The term $xu^2$ is not linear. $u=0$ is still a solution.'],
        ['u_x+u^2 = x', 0, 0, '$u^2$ is not linear, and $x$ does not contain $u$.'],
        ['u_{tt} = c^2u_{xx}', 1, 1, 'This is the wave equation.'],
        ['u_t-x^2u_{xx} = 0', 1, 1, 'A coefficient may depend on $x$. The equation is still linear in $u$.'],
        ['u_t-u_{xx} = \\sin(2\\pi x)', 1, 0, 'The source term $\\sin(2\\pi x)$ does not contain $u$.'],
        ['u_{xxxx}+8u_{xxyy}+u_{yyyy} = 0', 1, 1, 'High order does not make an equation nonlinear.'],
        ['u_t = (u_x)^2+e^x', 0, 0, '$(u_x)^2$ is not linear, and $e^x$ does not contain $u$.'],
      ] as [string, number, number, string][]);
      const name = (l: number, h: number) => `${l ? 'Linear' : 'Nonlinear'}, ${h ? 'homogeneous' : 'inhomogeneous'}`;
      const all = [name(1, 1), name(1, 0), name(0, 1), name(0, 0)];
      return {
        prompt: r`Classify $$${tex}$$`,
        parts: [choice((l) => rng.shuffle(l), 'Type', [name(linear, homogeneous), ...all])],
        hints: [
          '**Linear:** $u$ and its derivatives only appear to the first power, and are not multiplied together.',
          '**Homogeneous:** every term contains $u$ or a derivative of it, so $u=0$ solves the equation.',
        ],
        steps: [
          { text: why },
          {
            text: `**${name(linear, homogeneous)}.**`,
            why: linear && homogeneous ? 'Superposition works: sums of solutions are solutions.' : 'Superposition does not hold directly.',
          },
        ],
        given: { tex, linear, homogeneous },
      };
    },
  },
  {
    id: 'pde-parameter',
    topic: 'pde',
    title: 'Fit a solution',
    level: 2,
    minutes: 5,
    lesson: 'pde-basics',
    make: (rng) => {
      const [c, k, K] = [rng.int(1, 5), rng.int(1, 4), rng.int(1, 6)];
      const kind = rng.pick(['decay', 'steady'] as const);
      if (kind === 'decay') {
        return {
          prompt: r`For which $\alpha$ does $u(x,t) = e^{\alpha t}\sin(${co(k)}x)$ solve $u_t = ${co(c)}u_{xx}$?`,
          parts: [num(r`\alpha`, -c * k * k)],
          hints: [r`Compute $u_t$ and $u_{xx}$, insert them, and cancel the common factor.`],
          steps: [
            { text: r`$u_t = \alpha u$ and $u_{xx} = -${k * k}u$.` },
            {
              text: r`$\alpha u = -${c}\cdot ${k * k}\,u$ for all $x,t$, so $\alpha = ${-c * k * k}$.`,
              why: 'A faster oscillation decays much faster: the rate grows like the square of the frequency.',
            },
          ],
          given: { kind, c, k, K },
        };
      }
      return {
        prompt: r`For which $\alpha$ does the steady function $u(x) = \alpha\sin(${co(k)}x)$ solve $u_t-${co(c)}u_{xx} = ${co(K)}\sin(${co(k)}x)$?`,
        parts: [num(r`\alpha`, K / (c * k * k))],
        hints: [r`$u_t = 0$ for a steady solution.`],
        steps: [
          { text: r`$u_t = 0$ and $u_{xx} = -${k * k}\alpha\sin(${co(k)}x)$.` },
          { text: r`$${c * k * k}\,\alpha = ${K}$, so $\alpha = ${fracTex(K, c * k * k)}$.` },
        ],
        given: { kind, c, k, K },
      };
    },
  },
  {
    id: 'heat-modes',
    topic: 'pde',
    title: 'Heat equation: initial value as a sum of sines',
    level: 2,
    minutes: 6,
    lesson: 'heat-equation',
    make: (rng) => {
      const [c, A, B] = [rng.int(1, 4), rng.int(-4, 5, 0), rng.int(-4, 5, 0)];
      const m = rng.int(1, 3);
      const n = m + rng.int(1, 3);
      const f = `${q(A)}*sin(${arg(m)}) + ${q(B)}*sin(${arg(n)})`;
      const u = `${q(A)}*exp(-${c * m * m}*t)*sin(${arg(m)}) + ${q(B)}*exp(-${c * n * n}*t)*sin(${arg(n)})`;
      return {
        prompt: r`Solve $u_t = ${co(c)}u_{xx}$ for $0<x<\pi$ with $u(0,t) = u(\pi,t) = 0$ and $u(x,0) = ${T(f)}$.`,
        parts: [formula('u(x,t)', u, 'x t', { x: [0.4, 1.1, 2.3], t: [0, 0.05, 0.11, 0.2] })],
        hints: [
          r`The solutions of the form $F(x)G(t)$ are $e^{-${co(c)}n^2t}\sin nx$.`,
          'The initial value is already a sine series. No integration is needed.',
        ],
        steps: [
          {
            text: r`Separation of variables gives $u_n = B_ne^{-${co(c)}n^2t}\sin nx$.`,
            visual: { id: 'heat', props: { initial: 'mixed', t: 0 } },
          },
          { text: r`At $t=0$, $\sum B_n\sin nx$ must equal $${T(f)}$. So $B_{${m}} = ${A}$ and $B_{${n}} = ${B}$, and the rest are 0.` },
          {
            text: r`Let each mode decay at its own rate: $$u(x,t) = ${T(u)}$$`,
            visual: { id: 'heat', props: { initial: 'mixed', t: 0.15 } },
          },
        ],
        given: { u, f, c },
      };
    },
  },
  {
    id: 'heat-coefficients',
    topic: 'pde',
    title: 'Heat equation: find the coefficients',
    level: 3,
    minutes: 12,
    lesson: 'heat-equation',
    make: (rng) => {
      const c = rng.int(1, 4);
      const k = rng.int(1, 5);
      const item = rng.pick([
        { f: `${k}`, B: `${2 * k}*(1 - (-1)^n)/(n*pi)`, how: r`\frac{2\cdot ${k}}{\pi}\left[-\frac{\cos nx}{n}\right]_0^\pi` },
        { f: `${k}*x`, B: `${-2 * k}*(-1)^n/n`, how: r`\frac{2\cdot ${k}}{\pi}\left[-\frac{x\cos nx}{n}+\frac{\sin nx}{n^2}\right]_0^\pi` },
        {
          f: `${k}*x*(pi - x)`,
          B: `${4 * k}*(1 - (-1)^n)/(n^3*pi)`,
          how: r`\frac{2\cdot ${k}}{\pi}\left[-\frac{(\pi x-x^2)\cos nx}{n}+\frac{(\pi-2x)\sin nx}{n^2}-\frac{2\cos nx}{n^3}\right]_0^\pi`,
        },
      ]);
      return {
        prompt: r`The solution of $u_t = ${co(c)}u_{xx}$, $u(0,t) = u(\pi,t) = 0$, $u(x,0) = ${T(item.f)}$ is $u = \sum_{n=1}^\infty B_ne^{-\lambda_nt}\sin nx$. Find $\lambda_n$ and $B_n$.`,
        parts: [formula(r`\lambda_n`, `${c}*n^2`, 'n'), formula('B_n', item.B, 'n')],
        hints: [r`$B_n = \dfrac2\pi\displaystyle\int_0^\pi u(x,0)\sin nx\,dx$.`, r`$\cos n\pi = (-1)^n$ and $\sin n\pi = 0$.`],
        steps: [
          { text: r`Insert $e^{-\lambda t}\sin nx$ in the PDE: $-\lambda = -${co(c)}n^2$, so $\lambda_n = ${co(c)}n^2$.` },
          {
            text: r`At $t=0$ this is a Fourier sine series, so $$B_n = \frac2\pi\int_0^\pi ${T(item.f)}\,\sin nx\,dx = ${item.how}$$`,
            visual: { id: 'heat', props: { initial: item.f.includes('pi') ? 'course' : 'constant', t: 0 } },
          },
          {
            text: r`$$B_n = ${T(item.B)}$$`,
            visual: { id: 'heat', props: { initial: item.f.includes('pi') ? 'course' : 'constant', t: 0.2 } },
          },
        ],
        given: { f: item.f, c },
      };
    },
  },
  {
    id: 'separate-variables',
    topic: 'pde',
    title: 'Separate the variables',
    level: 2,
    minutes: 5,
    lesson: 'heat-equation',
    make: (rng) => {
      const [c, L, n] = [rng.int(1, 5), rng.int(1, 4), rng.int(1, 4)];
      return {
        prompt: r`For $u_t = ${co(c)}u_{xx}$ on $0<x<${L}$ with $u(0,t) = u(${L},t) = 0$, set $u = F(x)G(t)$. This gives $F'' = -\mu F$ and $G' = -${co(c)}\mu G$. Find $\mu$ and the decay rate for mode $n = ${n}$.`,
        parts: [num(r`\mu_{${n}}`, ((n * Math.PI) / L) ** 2), num(r`${co(c)}\mu_{${n}}`, c * ((n * Math.PI) / L) ** 2)],
        hints: [r`$F(0) = 0$ gives $F = \sin(\sqrt\mu\,x)$. What does $F(${L}) = 0$ require?`],
        steps: [
          {
            text: r`$F'' = -\mu F$ with $F(0) = 0$ gives $F(x) = \sin(\sqrt\mu\,x)$.`,
            why: r`For $\mu\le0$ only $F=0$ satisfies both boundary conditions.`,
          },
          { text: r`$F(${L}) = 0$ requires $\sqrt\mu\cdot ${L} = n\pi$, so $\mu_n = \left(\frac{n\pi}{${L}}\right)^2$.` },
          {
            text: r`For $n = ${n}$: $\mu = ${(((n * Math.PI) / L) ** 2).toFixed(4)}$, and the mode decays like $e^{-${(c * ((n * Math.PI) / L) ** 2).toFixed(4)}t}$.`,
          },
        ],
        given: { c, L, n },
      };
    },
  },
  {
    id: 'heat-fourier',
    topic: 'pde',
    title: 'Heat equation on the whole line',
    level: 3,
    minutes: 6,
    lesson: 'heat-line',
    make: (rng) => {
      const c = rng.int(1, 4);
      const a = rng.int(1, 3);
      const F = `exp(-w^2/${4 * a})/sqrt(${2 * a})`;
      const u = `exp(-w^2/${4 * a} - ${c}*w^2*t)/sqrt(${2 * a})`;
      return {
        prompt: r`Let $u_t = ${co(c)}u_{xx}$ for $x\in\mathbb R$, with $u(x,0) = e^{-${co(a)}x^2}$. Find the Fourier transform $\hat u(\omega,t)$ in $x$. (Write $\omega$ as \`w\`. Recall $\mathcal F(e^{-ax^2}) = \frac1{\sqrt{2a}}e^{-\omega^2/4a}$.)`,
        parts: [formula(r`\hat u(\omega,t)`, u, 'w t', { w: [0.3, 0.8, 1.4], t: [0, 0.1, 0.4] })],
        hints: [r`$\mathcal F(u_{xx}) = -\omega^2\hat u$, so the PDE becomes an ODE in $t$ for each $\omega$.`],
        steps: [
          { text: r`Transform the PDE: $\hat u_t = -${co(c)}\omega^2\hat u$.` },
          { text: r`Solve for each $\omega$: $\hat u(\omega,t) = \hat f(\omega)e^{-${co(c)}\omega^2t}$.` },
          {
            text: r`With $\hat f = ${T(F)}$: $$\hat u(\omega,t) = ${T(u)}$$`,
            why: r`The solution is again a Gaussian that becomes wider and lower.`,
            visual: { id: 'kernel', props: { initial: 'peak', t: 0.3 } },
          },
        ],
        given: { c, a },
      };
    },
  },
  {
    id: 'wave-modes',
    topic: 'pde',
    title: 'Wave equation: string at rest',
    level: 2,
    minutes: 6,
    lesson: 'wave-equation',
    extra: true,
    make: (rng) => {
      const [c, A, B] = [rng.int(1, 3), rng.int(-3, 4, 0), rng.int(-3, 4, 0)];
      const m = rng.int(1, 3);
      const n = m + rng.int(1, 2);
      const f = `${q(A)}*sin(${arg(m)}) + ${q(B)}*sin(${arg(n)})`;
      const mode = (k: number) => `cos(${c * k === 1 ? '' : `${c * k}*`}t)*sin(${arg(k)})`;
      const u = `${q(A)}*${mode(m)} + ${q(B)}*${mode(n)}`;
      return {
        prompt: r`A string satisfies $u_{tt} = ${co(c * c)}u_{xx}$ for $0<x<\pi$, with $u(0,t) = u(\pi,t) = 0$. It is released from rest ($u_t(x,0) = 0$) with $u(x,0) = ${T(f)}$. Find $u(x,t)$.`,
        parts: [formula('u(x,t)', u, 'x t', { x: [0.4, 1.1, 2.3], t: [0, 0.3, 0.8, 1.7] })],
        hints: [r`The modes are $(B_n\cos ${co(c)}nt+B_n^*\sin ${co(c)}nt)\sin nx$. Rest gives $B_n^* = 0$.`],
        steps: [
          {
            text: r`Separation gives $u_n = (B_n\cos ${co(c)}nt+B_n^*\sin ${co(c)}nt)\sin nx$.`,
            visual: { id: 'wave', props: { view: 'standing', mode: m } },
          },
          { text: r`$u_t(x,0) = 0$ gives $B_n^* = 0$. The initial shape gives $B_{${m}} = ${A}$ and $B_{${n}} = ${B}$.` },
          { text: r`$$u(x,t) = ${T(u)}$$`, why: 'The modes oscillate and never decay. Compare with the heat equation.' },
        ],
        given: { u, f, c },
      };
    },
  },
];
