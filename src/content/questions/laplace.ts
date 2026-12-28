import { fracTex, q, shift, signed } from '../../math/format.ts';
import { r } from '../tex.ts';
import type { Generator } from '../types.ts';
import { choice, formula, T } from './helpers.ts';

const S = (a: number) => (a === 0 ? 's' : `(s - ${q(a)})`);
const E = (a: number) => (a === 0 ? '1' : a === 1 ? 'exp(t)' : a === -1 ? 'exp(-t)' : `exp(${a}*t)`);
const trig = (fn: 'sin' | 'cos', b: number) => `${fn}(${b === 1 ? '' : `${b}*`}t)`;
const FACT = [1, 1, 2, 6, 24, 120];

export const laplace: Generator[] = [
  {
    id: 'laplace-linear',
    topic: 'laplace',
    title: 'Transform a sum',
    level: 1,
    minutes: 3,
    lesson: 'laplace-basics',
    make: (rng) => {
      const [a, b, c, n, w] = [rng.int(1, 6), rng.int(-5, 5, 0), rng.int(-4, 4, 0), rng.int(2, 4), rng.int(1, 5)];
      const kind = rng.pick(['sin', 'cos'] as const);
      const f = `${a} + ${q(b)}*t^${n} + ${q(c)}*${trig(kind, w)}`;
      const F = `${a}/s + ${q(b * (FACT[n] as number))}/s^${n + 1} + ${kind === 'sin' ? `${q(c * w)}/(s^2 + ${w * w})` : `${q(c)}*s/(s^2 + ${w * w})`}`;
      return {
        prompt: r`Find the Laplace transform of $f(t) = ${T(f)}$.`,
        parts: [formula('F(s)', F, 's')],
        hints: [
          r`$\mathcal L(t^n) = \dfrac{n!}{s^{n+1}}$.`,
          kind === 'sin'
            ? r`$\mathcal L(\sin\omega t) = \dfrac{\omega}{s^2+\omega^2}$.`
            : r`$\mathcal L(\cos\omega t) = \dfrac{s}{s^2+\omega^2}$.`,
        ],
        steps: [
          { text: 'The transform is linear, so take one term at a time.' },
          {
            text: r`$\mathcal L(${a}) = \frac{${a}}{s}$, $\quad\mathcal L(t^${n}) = \frac{${n}!}{s^{${n + 1}}} = \frac{${FACT[n]}}{s^{${n + 1}}}$, $\quad\mathcal L(${T(trig(kind, w))}) = \frac{${kind === 'sin' ? w : 's'}}{s^2+${w * w}}$.`,
          },
          { text: r`$$F(s) = ${T(F)}$$` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'laplace-s-shift',
    topic: 'laplace',
    title: 'First shifting theorem',
    level: 1,
    minutes: 3,
    lesson: 'shifting',
    make: (rng) => {
      const a = rng.int(-4, 4, 0);
      const w = rng.int(1, 5);
      const n = rng.int(1, 4);
      const kind = rng.pick(['sin', 'cos', 'power'] as const);
      const g = kind === 'power' ? (n === 1 ? 't' : `t^${n}`) : trig(kind, w);
      const f = `${E(a)}*${g}`;
      const F = kind === 'power' ? `${FACT[n]}/${S(a)}^${n + 1}` : `${kind === 'sin' ? w : S(a)}/(${S(a)}^2 + ${w * w})`;
      const base = kind === 'power' ? `${FACT[n]}/s^${n + 1}` : `${kind === 'sin' ? w : 's'}/(s^2 + ${w * w})`;
      return {
        prompt: r`Find the Laplace transform of $f(t) = ${T(f)}$.`,
        parts: [formula('F(s)', F, 's')],
        hints: [r`$\mathcal L(e^{at}g(t)) = G(s-a)$.`, r`Transform $${T(g)}$ first.`],
        steps: [
          { text: r`Without the exponential: $G(s) = ${T(base)}$.` },
          {
            text: r`Multiplying by $e^{${a}t}$ replaces **every** $s$ by $${shift('s', a)}$.`,
            why: r`$\int_0^\infty e^{at}g(t)e^{-st}dt = \int_0^\infty g(t)e^{-(s-a)t}dt$.`,
          },
          { text: r`$$F(s) = ${T(F)}$$` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'laplace-t-multiply',
    topic: 'laplace',
    title: 'Multiply by t',
    level: 2,
    minutes: 5,
    lesson: 'transform-calculus',
    make: (rng) => {
      const w = rng.int(1, 4);
      const kind = rng.pick(['sin', 'cos', 'sinh'] as const);
      const f = `t*${kind}(${w === 1 ? '' : `${w}*`}t)`;
      const G = { sin: `${w}/(s^2 + ${w * w})`, cos: `s/(s^2 + ${w * w})`, sinh: `${w}/(s^2 - ${w * w})` }[kind];
      const F = { sin: `${2 * w}*s/(s^2 + ${w * w})^2`, cos: `(s^2 - ${w * w})/(s^2 + ${w * w})^2`, sinh: `${2 * w}*s/(s^2 - ${w * w})^2` }[
        kind
      ];
      return {
        prompt: r`Find the Laplace transform of $f(t) = ${T(f)}$.`,
        parts: [formula('F(s)', F, 's')],
        hints: [r`$\mathcal L(t\,g(t)) = -G'(s)$.`],
        steps: [
          { text: r`$G(s) = \mathcal L(${T(f.slice(2))}) = ${T(G)}$.` },
          { text: r`Use $\mathcal L(t\,g) = -G'(s)$ and differentiate the quotient. Remember the minus sign.` },
          { text: r`$$F(s) = ${T(F)}$$` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'inverse-distinct',
    topic: 'laplace',
    title: 'Inverse transform: distinct roots',
    level: 1,
    minutes: 6,
    lesson: 'partial-fractions',
    make: (rng) => {
      const a = rng.int(-4, 4);
      const b = rng.int(-4, 4, a);
      const [A, B] = [rng.int(-4, 4, 0), rng.int(-4, 4, 0)];
      const top = [A + B, -(A * b + B * a)] as const;
      const F = `(${q(top[0])}*s + ${q(top[1])})/(${S(a)}*${S(b)})`;
      const f = `${q(A)}*${E(a)} + ${q(B)}*${E(b)}`;
      return {
        prompt: r`Find the inverse Laplace transform of $F(s) = ${T(F)}$.`,
        parts: [formula('f(t)', f, 't')],
        hints: [
          r`Write $F(s) = \dfrac{A}{${shift('s', a)}}+\dfrac{B}{${shift('s', b)}}$.`,
          r`Cover-up: for $A$, remove its factor and insert $s = ${a}$.`,
        ],
        steps: [
          { text: r`Split: $F(s) = \dfrac{A}{${shift('s', a)}}+\dfrac{B}{${shift('s', b)}}$.` },
          {
            text: r`Cover up $${a === 0 ? 's' : `(${shift('s', a)})`}$ and insert $s=${a}$: $A = \dfrac{${top[0] * a + top[1]}}{${a - b}} = ${A}$.`,
          },
          {
            text: r`Cover up $${b === 0 ? 's' : `(${shift('s', b)})`}$ and insert $s=${b}$: $B = \dfrac{${top[0] * b + top[1]}}{${b - a}} = ${B}$.`,
          },
          { text: r`Since $\mathcal L^{-1}\frac{1}{s-a} = e^{at}$: $$f(t) = ${T(f)}$$` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'inverse-double',
    topic: 'laplace',
    title: 'Inverse transform: a double root',
    level: 2,
    minutes: 8,
    lesson: 'partial-fractions',
    make: (rng) => {
      const a = rng.int(-3, 3);
      const b = rng.int(-3, 3, a);
      const [A, B, C] = [rng.int(-3, 3, 0), rng.int(-3, 3, 0), rng.int(-3, 3, 0)];
      // A/(s-a) + B/(s-a)² + C/(s-b)
      const c2 = A + C;
      const c1 = -A * (a + b) + B - 2 * C * a;
      const c0 = A * a * b - B * b + C * a * a;
      const F = `(${q(c2)}*s^2 + ${q(c1)}*s + ${q(c0)})/(${S(a)}^2*${S(b)})`;
      const f = `${q(A)}*${E(a)} + ${q(B)}*t*${E(a)} + ${q(C)}*${E(b)}`;
      return {
        prompt: r`Find the inverse Laplace transform of $F(s) = ${T(F)}$.`,
        parts: [formula('f(t)', f, 't')],
        hints: [
          r`A double root needs two terms: $\dfrac{A}{${shift('s', a)}}+\dfrac{B}{(${shift('s', a)})^2}+\dfrac{C}{${shift('s', b)}}$.`,
          r`Cover-up gives $B$ and $C$. Find $A$ from the $s^2$ terms: $A + C = ${c2}$.`,
        ],
        steps: [
          { text: r`Split: $\dfrac{A}{${shift('s', a)}}+\dfrac{B}{(${shift('s', a)})^2}+\dfrac{C}{${shift('s', b)}}$.` },
          { text: r`Insert $s=${a}$ in what is left after covering the double factor: $B = ${fracTex(c2 * a * a + c1 * a + c0, a - b)}$.` },
          {
            text: r`Insert $s=${b}$ after covering $${b === 0 ? 's' : `(${shift('s', b)})`}$: $C = ${fracTex(c2 * b * b + c1 * b + c0, (a - b) ** 2)}$.`,
          },
          { text: r`Compare the coefficients of $s^2$: $A + C = ${c2}$, so $A = ${A}$.` },
          { text: r`$$f(t) = ${T(f)}$$`, why: r`$\mathcal L^{-1}\frac{1}{(s-a)^2} = te^{at}$.` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'inverse-square',
    topic: 'laplace',
    title: 'Inverse transform: complete the square',
    level: 2,
    minutes: 6,
    lesson: 'shifting',
    make: (rng) => {
      const a = rng.int(-3, 3, 0);
      const w = rng.int(1, 4);
      const [A, k] = [rng.int(1, 4), rng.int(-3, 3, 0)];
      const B = k * w;
      const F = `(${A}*s + ${q(B - A * a)})/(s^2 + ${q(-2 * a)}*s + ${a * a + w * w})`;
      const f = `${E(a)}*(${A}*${trig('cos', w)} + ${q(k)}*${trig('sin', w)})`;
      return {
        prompt: r`Find the inverse Laplace transform of $F(s) = ${T(F)}$.`,
        parts: [formula('f(t)', f, 't')],
        hints: [
          r`The denominator is $(${shift('s', a)})^2 + ${w * w}$.`,
          r`Write the numerator with $${shift('s', a)}$ as well: $${A}(${shift('s', a)}) ${signed(B)}$.`,
        ],
        steps: [
          { text: r`Complete the square: $s^2 ${signed(-2 * a)}s + ${a * a + w * w} = (${shift('s', a)})^2 + ${w}^2$.` },
          {
            text: r`Rewrite the numerator: $${T(`${A}*s + ${q(B - A * a)}`)} = ${A}(${shift('s', a)}) ${signed(B)}$.`,
            why: 'Everything must be written in the same shifted variable before the theorem applies.',
          },
          {
            text: r`So $F(s) = ${A}\,\dfrac{${shift('s', a)}}{(${shift('s', a)})^2+${w * w}} ${signed(k)}\,\dfrac{${w}}{(${shift('s', a)})^2+${w * w}}$.`,
          },
          { text: r`$$f(t) = ${T(f)}$$` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'ivp-real',
    topic: 'laplace',
    title: 'Initial value problem',
    level: 2,
    minutes: 10,
    lesson: 'laplace-odes',
    make: (rng) => {
      const a = rng.int(-4, 2);
      const b = rng.int(-4, 2, a);
      const [A, B] = [rng.int(-3, 3, 0), rng.int(-3, 3, 0)];
      const [y0, v0] = [A + B, A * a + B * b];
      const [p, c] = [-(a + b), a * b];
      const y = `${q(A)}*${E(a)} + ${q(B)}*${E(b)}`;
      const terms = `y''${p ? ` ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}y'` : ''}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}y` : ''}`;
      const top = `${q(y0)}*s + ${q(v0 + p * y0)}`;
      return {
        prompt: r`Solve $${terms} = 0$ with $y(0) = ${y0}$ and $y'(0) = ${v0}$, using the Laplace transform.`,
        parts: [formula('Y(s)', `(${top})/(${S(a)}*${S(b)})`, 's'), formula('y(t)', y, 't')],
        hints: [
          r`$\mathcal L(y'') = s^2Y - sy(0) - y'(0)$ and $\mathcal L(y') = sY - y(0)$.`,
          'Collect $Y$, solve for it, and split into partial fractions.',
        ],
        steps: [
          { text: r`Transform: $\big(s^2Y - s\cdot(${y0}) - (${v0})\big) ${signed(p)}\big(sY - (${y0})\big) ${signed(c)}Y = 0$.` },
          {
            text: r`Solve for $Y$: $$Y(s) = ${T(`(${top})/(${S(a)}*${S(b)})`)}$$`,
            why: r`The denominator is the characteristic polynomial $s^2 ${signed(p)}s ${signed(c)}$.`,
          },
          { text: r`Partial fractions: $Y = \dfrac{${A}}{${shift('s', a)}}+\dfrac{${B}}{${shift('s', b)}}$.` },
          { text: r`$$y(t) = ${T(y)}$$`, why: `Check: $y(0) = ${A} + (${B}) = ${y0}$.` },
        ],
        given: { y, p, c, y0, v0 },
      };
    },
  },
  {
    id: 'ivp-forced',
    topic: 'laplace',
    title: 'Initial value problem with a right-hand side',
    level: 3,
    minutes: 13,
    lesson: 'laplace-odes',
    make: (rng) => {
      // y'' + (a+b)y' + ab·y = K e^{ct}, zero initial position, with integer partial fractions.
      const [a, b] = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 4],
      ] as const);
      const c = rng.pick([0, 1, -5]);
      const D = (c + a) * (c + b);
      const K = D * rng.int(1, 2);
      const v0 = rng.int(0, 3);
      const P = K / D;
      // Coefficients at s = -a and s = -b.
      const Aq = [K + v0 * (-a - c), (-a - c) * (b - a)] as const;
      const Bq = [K + v0 * (-b - c), (-b - c) * (a - b)] as const;
      const y = `${q(P)}*${E(c)} + ${q(...Aq)}*${E(-a)} + ${q(...Bq)}*${E(-b)}`;
      const rhs = c === 0 ? `${K}` : `${K}*${E(c)}`;
      return {
        prompt: r`Solve $y'' + ${a + b}y' + ${a * b}y = ${T(rhs)}$ with $y(0) = 0$ and $y'(0) = ${v0}$.`,
        parts: [formula('y(t)', y, 't')],
        hints: [r`$(s^2+${a + b}s+${a * b})Y = ${T(`${K}/${S(c)}`)} + ${v0}$.`, r`$s^2+${a + b}s+${a * b} = (s+${a})(s+${b})$.`],
        steps: [
          { text: r`Transform: $(s^2+${a + b}s+${a * b})Y - ${v0} = ${T(`${K}/${S(c)}`)}$.` },
          {
            text: r`$$Y = \frac{${K} + ${v0}${c === 0 ? 's' : `(${shift('s', c)})`}}{${c === 0 ? 's' : `(${shift('s', c)})`}(s+${a})(s+${b})}$$`,
          },
          {
            text: r`Cover-up: at $s=${c}$ we get $${P}$, at $s=${-a}$ we get $${fracTex(...Aq)}$, and at $s=${-b}$ we get $${fracTex(...Bq)}$.`,
          },
          { text: r`$$y(t) = ${T(y)}$$`, why: 'The numbers must add up to $y(0) = 0$.' },
        ],
        given: { y, p: a + b, c: a * b, y0: 0, v0, rhs },
      };
    },
  },
  {
    id: 'ivp-impulse',
    topic: 'laplace',
    title: 'Response to an impulse',
    level: 2,
    minutes: 9,
    lesson: 'impulses',
    make: (rng) => {
      const w = rng.int(1, 4);
      const a = rng.int(1, 3);
      const K = rng.int(1, 3) * w;
      const v0 = rng.pick([0, w, 2 * w]);
      const y = `${q(v0, w)}*${trig('sin', w)} + ${q(K, w)}*u(t - ${a})*sin(${w}*(t - ${a}))`;
      return {
        prompt: r`Solve $y'' + ${w * w === 1 ? '' : w * w}y = ${K === 1 ? '' : K}\,\delta(t-${a})$ with $y(0) = 0$ and $y'(0) = ${v0}$. Write the unit step as \`u(t-${a})\`.`,
        parts: [formula('y(t)', y, 't', { t: [0.3, 0.7, 1.4, 2.3, 3.2, 4.1] })],
        hints: [
          r`$\mathcal L(\delta(t-a)) = e^{-as}$.`,
          r`$\mathcal L^{-1}\big(e^{-as}G(s)\big) = u(t-a)\,g(t-a)$. The time in $g$ is shifted too.`,
        ],
        steps: [
          { text: r`Transform: $(s^2+${w * w})Y - ${v0} = ${K}e^{-${a}s}$.` },
          { text: r`$$Y = \frac{${v0}}{s^2+${w * w}}+e^{-${a}s}\frac{${K}}{s^2+${w * w}}$$` },
          {
            text: r`$\mathcal L^{-1}\dfrac{1}{s^2+${w * w}} = ${fracTex(1, w)}\sin(${w === 1 ? '' : w}t)$. The factor $e^{-${a}s}$ delays this by $${a}$.`,
            visual: { id: 'forcing', props: { kind: 'impulse', at: a, damping: 0 } },
          },
          { text: r`$$y(t) = ${T(y)}$$`, why: `At $t=${a}$ the velocity jumps by ${K}, while the position is continuous.` },
        ],
        given: { y, w, a, K, v0 },
      };
    },
  },
  {
    id: 'step-functions',
    topic: 'laplace',
    title: 'Second shifting theorem',
    level: 2,
    minutes: 5,
    lesson: 'heaviside',
    make: (rng) => {
      const a = rng.int(1, 3);
      const b = a + rng.int(1, 3);
      const k = rng.int(2, 6);
      const kind = rng.pick(['pulse', 'ramp'] as const);
      const f = kind === 'pulse' ? `${k}*(u(t - ${a}) - u(t - ${b}))` : `${k}*(t - ${a})*u(t - ${a})`;
      const F = kind === 'pulse' ? `${k}*(exp(-${a}*s) - exp(-${b}*s))/s` : `${k}*exp(-${a}*s)/s^2`;
      return {
        prompt:
          kind === 'pulse'
            ? r`A pulse has the value $${k}$ for $${a}\le t<${b}$ and is 0 otherwise. Find its Laplace transform.`
            : r`Find the Laplace transform of $f(t) = ${k}(t-${a})\,u(t-${a})$.`,
        parts: [formula('F(s)', F, 's', { s: [0.4, 0.8, 1.3, 2.1] })],
        hints: [
          r`$\mathcal L\big(g(t-a)u(t-a)\big) = e^{-as}G(s)$.`,
          kind === 'pulse' ? r`Write the pulse as $${k}\big(u(t-${a}) - u(t-${b})\big)$.` : 'The function $g(t) = t$ has $G(s) = 1/s^2$.',
        ],
        steps: [
          { text: r`With step functions: $f(t) = ${T(f)}$.`, visual: { id: 'forcing', props: { kind: 'pulse', at: a } } },
          {
            text:
              kind === 'pulse'
                ? r`$\mathcal L(u(t-a)) = \dfrac{e^{-as}}{s}$.`
                : r`This is $g(t-${a})u(t-${a})$ with $g(t) = ${k}t$, and $G(s) = \dfrac{${k}}{s^2}$.`,
          },
          { text: r`$$F(s) = ${T(F)}$$` },
        ],
        given: { f, F, a, b },
      };
    },
  },
  {
    id: 'convolution',
    topic: 'laplace',
    title: 'Compute a convolution',
    level: 2,
    minutes: 6,
    lesson: 'convolution',
    make: (rng) => {
      const a = rng.int(-3, 3, 0);
      const b = rng.int(-3, 3, 0, a);
      const kind = rng.pick(['exp-exp', 't-exp', 'one-exp'] as const);
      const [f, g, h] = {
        'exp-exp': [E(a), E(b), `(${E(a)} - ${E(b)})/${q(a - b)}`],
        't-exp': ['t', E(a), `(${E(a)} - ${q(a)}*t - 1)/${a * a}`],
        'one-exp': ['1', E(a), `(${E(a)} - 1)/${q(a)}`],
      }[kind] as [string, string, string];
      const inner = { 'exp-exp': `e^{${a}\\tau}e^{${b}(t-\\tau)}`, 't-exp': `\\tau\\,e^{${a}(t-\\tau)}`, 'one-exp': `e^{${a}(t-\\tau)}` }[
        kind
      ];
      const product = {
        'exp-exp': r`\frac{1}{(${shift('s', a)})(${shift('s', b)})}`,
        't-exp': r`\frac{1}{s^2(${shift('s', a)})}`,
        'one-exp': r`\frac{1}{s(${shift('s', a)})}`,
      }[kind];
      return {
        prompt: r`Compute the convolution $(f*g)(t) = \int_0^t f(\tau)g(t-\tau)\,d\tau$ for $f(t) = ${T(f)}$ and $g(t) = ${T(g)}$.`,
        parts: [formula('(f*g)(t)', h, 't')],
        hints: ['You can integrate directly, or multiply the transforms and invert.', r`$\mathcal L(f*g) = F(s)G(s)$.`],
        steps: [
          { text: r`Set up the integral: $\int_0^t ${inner}\,d\tau$.`, visual: { id: 'convolution', props: { pair: 'exp' } } },
          { text: r`Or use the convolution theorem: $F(s)G(s) = ${product}$, and split it into partial fractions.` },
          { text: r`$$(f*g)(t) = ${T(h)}$$`, why: 'A convolution of this type is always 0 at $t=0$.' },
        ],
        given: { f, g, h },
      };
    },
  },
  {
    id: 'volterra',
    topic: 'laplace',
    title: 'Volterra integral equation',
    level: 3,
    minutes: 10,
    lesson: 'convolution',
    make: (rng) => {
      const kind = rng.pick(['exp', 't', 'one'] as const);
      const [a, k] = [rng.int(-2, 3, 0), rng.int(1, 3)];
      // exp: y − k∫y(τ)e^{a(t−τ)}dτ = 1 → Y = (s−a)/(s(s−a−k)); keep a + k ≠ 0.
      const c = a + k === 0 ? k + 1 : k;
      const data = {
        exp: {
          ker: `e^{${a === 1 ? '' : a === -1 ? '-' : a}(t-\\tau)}`,
          c,
          rhs: '1',
          G: r`\frac{1}{${shift('s', a)}}`,
          Y: r`\frac{${shift('s', a)}}{s(${shift('s', a + c)})}`,
          y: `${q(a, a + c)} + ${q(c, a + c)}*${E(a + c)}`,
        },
        t: {
          ker: '(t-\\tau)',
          c: k * k,
          rhs: 't',
          G: r`\frac{1}{s^2}`,
          Y: r`\frac{1}{s^2-${k * k}}`,
          y: `sinh(${k === 1 ? '' : `${k}*`}t)/${k}`,
        },
        one: { ker: '', c: k, rhs: '1', G: r`\frac1s`, Y: r`\frac{1}{s-${k}}`, y: E(k) },
      }[kind];
      const factor = data.c === 1 ? '' : String(data.c);
      return {
        prompt: r`Solve the integral equation $$y(t) - ${factor}\int_0^t y(\tau)\,${data.ker}\,d\tau = ${data.rhs}.$$`,
        parts: [formula('y(t)', data.y, 't')],
        hints: [
          'The integral is a convolution of $y$ with a known function.',
          r`Transform: $Y - ${factor}\,Y\cdot ${data.G} = ${data.rhs === '1' ? '\\frac1s' : '\\frac{1}{s^2}'}$.`,
        ],
        steps: [
          { text: r`The integral is $y * k$, where the kernel has transform $${data.G}$.` },
          { text: r`So $Y\left(1 - ${factor}${data.G}\right) = ${data.rhs === '1' ? '\\frac1s' : '\\frac{1}{s^2}'}$.` },
          { text: r`Solve: $Y(s) = ${data.Y}$.` },
          { text: r`$$y(t) = ${T(data.y)}$$`, why: r`Check $t=0$: the integral vanishes, so $y(0)$ must equal the right-hand side at 0.` },
        ],
        given: { y: data.y, kernel: { exp: `exp(${a}*x)`, t: 'x', one: '1' }[kind], c: data.c, rhs: data.rhs },
      };
    },
  },
  {
    id: 'laplace-system',
    topic: 'laplace',
    title: 'System of ODEs',
    level: 3,
    minutes: 13,
    lesson: 'laplace-systems',
    make: (rng) => {
      // y1' = −a y1 + b y2, y2' = c y1 − d y2 with eigenvalues −1 and −m.
      const { a, b, c, d } = rng.pick([
        { a: 2, b: 1, c: 3, d: 4 },
        { a: 3, b: 2, c: 2, d: 3 },
        { a: 2, b: 1, c: 1, d: 2 },
        { a: 4, b: 3, c: 1, d: 2 },
        { a: 3, b: 1, c: 4, d: 3 },
      ]);
      const m = a + d - 1;
      const k = rng.int(1, 2) * (m - 1);
      const y1 = `${q(k * (d - 1), m - 1)}*exp(-t) + ${q(k * (m - d), m - 1)}*exp(-${m}*t)`;
      const y2 = `${q(k * c, m - 1)}*exp(-t) + ${q(-k * c, m - 1)}*exp(-${m}*t)`;
      const co = (n: number) => (n === 1 ? '' : n);
      return {
        prompt: r`Use the Laplace transform to solve $$\begin{aligned}y_1' &= -${a}y_1 + ${co(b)}y_2\\ y_2' &= ${co(c)}y_1 - ${d}y_2\end{aligned}\qquad y_1(0) = ${k},\ y_2(0) = 0.$$`,
        parts: [formula('y_1(t)', y1, 't'), formula('y_2(t)', y2, 't')],
        hints: [
          r`$(s+${a})Y_1 - ${co(b)}Y_2 = ${k}$ and $-${co(c)}Y_1+(s+${d})Y_2 = 0$.`,
          r`The determinant is $(s+${a})(s+${d})-${b * c} = (s+1)(s+${m})$.`,
        ],
        steps: [
          {
            text: r`Transform both equations: $$\begin{aligned}(s+${a})Y_1 - ${co(b)}Y_2 &= ${k}\\ -${co(c)}Y_1+(s+${d})Y_2 &= 0\end{aligned}$$`,
          },
          { text: r`From the second, $Y_2 = \dfrac{${co(c)}Y_1}{s+${d}}$. Insert it in the first.` },
          {
            text: r`$$Y_1 = \frac{${k}(s+${d})}{(s+1)(s+${m})},\qquad Y_2 = \frac{${k * c}}{(s+1)(s+${m})}$$`,
            why: r`$(s+${a})(s+${d})-${b * c} = s^2+${a + d}s+${m}$.`,
          },
          { text: r`Partial fractions give $$y_1 = ${T(y1)},\qquad y_2 = ${T(y2)}$$` },
        ],
        given: { y1, y2, a, b, c, d, k },
      };
    },
  },
  {
    id: 'inverse-log',
    topic: 'laplace',
    title: 'Inverse transform of a logarithm',
    level: 3,
    minutes: 6,
    lesson: 'transform-calculus',
    make: (rng) => {
      const a = rng.int(-4, 4);
      const b = rng.int(-4, 4, a);
      const F = `ln(${S(a)}/${S(b)})`;
      const f = `(${E(b)} - ${E(a)})/t`;
      return {
        prompt: r`Find the inverse Laplace transform of $F(s) = ${T(F)}$.`,
        parts: [formula('f(t)', f, 't')],
        hints: [r`$\mathcal L(t f(t)) = -F'(s)$, and the derivative of a logarithm is a rational function.`],
        steps: [
          {
            text: r`$F(s) = \ln(${shift('s', a)})-\ln(${shift('s', b)})$, so $F'(s) = \dfrac1{${shift('s', a)}}-\dfrac1{${shift('s', b)}}$.`,
          },
          { text: r`Then $t f(t) = \mathcal L^{-1}(-F') = ${T(`${E(b)} - ${E(a)}`)}$.` },
          { text: r`$$f(t) = ${T(f)}$$` },
        ],
        given: { f, F },
      };
    },
  },
  {
    id: 'laplace-properties',
    topic: 'laplace',
    title: 'Recognise the rule',
    level: 1,
    minutes: 2,
    lesson: 'transform-calculus',
    make: (rng) => {
      const [ask, right, ...wrong] = rng.pick([
        [r`e^{ct}f(t)`, '$F(s-c)$', '$F(s+c)$', '$e^{-cs}F(s)$', '$cF(s)$'],
        [r`f(t-c)\,u(t-c)`, '$e^{-cs}F(s)$', '$F(s-c)$', '$e^{cs}F(s)$', '$F(s)/s$'],
        [r`t\,f(t)`, "$-F'(s)$", "$F'(s)$", '$F(s)/s$', '$sF(s)$'],
        [r`f''(t)`, "$s^2F(s)-sf(0)-f'(0)$", "$s^2F(s)-f(0)-sf'(0)$", '$s^2F(s)$', "$F''(s)$"],
        [r`\int_0^t f(\tau)\,d\tau`, '$F(s)/s$', '$sF(s)$', '$sF(s)-f(0)$', '$\\int_s^\\infty F(\\sigma)\\,d\\sigma$'],
        [r`f(t)/t`, '$\\int_s^\\infty F(\\sigma)\\,d\\sigma$', '$F(s)/s$', "$-F'(s)$", '$\\int_0^s F(\\sigma)\\,d\\sigma$'],
        [r`(f*g)(t)`, '$F(s)G(s)$', '$F(s)*G(s)$', '$F(s)+G(s)$', '$\\sqrt{2\\pi}\\,F(s)G(s)$'],
        [r`\delta(t-c)`, '$e^{-cs}$', '$e^{-cs}/s$', '$1/(s-c)$', '$c$'],
      ] as [string, string, ...string[]][]);
      return {
        prompt: r`$F$ is the Laplace transform of $f$, and $c>0$. What is the Laplace transform of $${ask}$?`,
        parts: [choice((l) => rng.shuffle(l), 'Transform', [right, ...wrong])],
        hints: ['Write down the definition and see what happens to the integral.'],
        steps: [{ text: r`$\mathcal L\big(${ask}\big) = $ ${right}.` }],
        given: { ask, right },
      };
    },
  },
];
