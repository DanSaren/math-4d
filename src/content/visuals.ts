import type { MethodId } from '../math/ode.ts';

/** Every interactive figure and what it accepts. The components live in src/visuals. */
export type VisualProps = {
  taylor: { fn?: 'sin' | 'exp' | 'ln' | 'quartic' | 'exp3'; x0?: number; degree?: number };
  slices: { x?: number; y?: number };
  vectors: { a?: [number, number]; b?: [number, number] };
  interpolation: { points?: [number, number][]; show?: 'sum' | 'cardinals' };
  runge: { n?: number; nodes?: 'equal' | 'chebyshev' };
  quadrature: { fn?: 'logsq' | 'expx' | 'line' | 'bump'; rule?: 'trapezoid' | 'simpson' | 'gauss2' | 'gauss3'; n?: number };
  bisection: { fn?: 'course' | 'cubic'; step?: number };
  newton: { fn?: 'omega' | 'sqrt2' | 'arctan'; x0?: number; step?: number };
  cobweb: { g?: 'g1' | 'g2' | 'g3' | 'omega' | 'cos'; x0?: number; steps?: number };
  laplace: { fn?: 'one' | 'exp' | 'sin' | 't'; s?: number };
  forcing: { kind?: 'impulse' | 'pulse'; at?: number; damping?: number };
  convolution: { pair?: 'box' | 'exp' | 'gauss'; at?: number };
  stages: { method?: MethodId; stage?: number; h?: number };
  methods: { h?: number };
  stability: { method?: MethodId; z?: number };
  pendulum: { h?: number };
  fourier: { fn?: FourierFn; N?: number };
  extension: { fn?: 'bump' | 'ramp' | 'exp'; kind?: 'even' | 'odd' | 'periodic'; N?: number };
  symmetry: { fn?: 'odd' | 'even' | 'mixed' };
  transform: { fn?: 'box' | 'exp' | 'gauss'; a?: number };
  dft: { signal?: 'alternating' | 'mix' | 'course'; cutoff?: number };
  heat: { initial?: 'course' | 'mixed' | 'constant'; t?: number };
  wave: { view?: 'standing' | 'travelling'; mode?: number };
  kernel: { t?: number; initial?: 'peak' | 'box' };
};

export type FourierFn = 'square' | 'sawtooth' | 'abssin' | 'parabola' | 'ramp' | 'tent' | 'triangle' | 'quarter' | 'gibbs';

export type VisualId = keyof VisualProps;
export type VisualSpec = { [K in VisualId]: { id: K; props?: VisualProps[K] } }[VisualId];
