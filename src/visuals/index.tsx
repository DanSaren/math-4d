import { type ComponentType, lazy, Suspense } from 'react';
import { Boundary } from '../components/Boundary.tsx';
import type { VisualId, VisualProps, VisualSpec } from '../content/visuals.ts';

/**
 * Connects the visuals that content refers to by id with the components that draw them.
 * Each file of figures is loaded when a page first needs it.
 */
type Registry = { [K in VisualId]: ComponentType<VisualProps[K]> };

/** Lazy components for the exports of one file. */
function figures<M extends Record<string, unknown>, K extends keyof M>(load: () => Promise<M>, name: K): M[K] {
  return lazy(async () => ({ default: (await load())[name] as ComponentType<object> })) as unknown as M[K];
}

const foundations = () => import('./foundations.tsx');
const interpolation = () => import('./interpolation.tsx');
const roots = () => import('./roots.tsx');
const laplace = () => import('./laplace.tsx');
const odes = () => import('./odes.tsx');
const series = () => import('./series.tsx');
const transform = () => import('./transform.tsx');
const pde = () => import('./pde.tsx');

const REGISTRY: Registry = {
  taylor: figures(foundations, 'Taylor'),
  slices: figures(foundations, 'Slices'),
  vectors: figures(foundations, 'Vectors'),
  interpolation: figures(interpolation, 'Interpolation'),
  runge: figures(interpolation, 'Runge'),
  quadrature: figures(() => import('./quadrature.tsx'), 'Quadrature'),
  bisection: figures(roots, 'Bisection'),
  newton: figures(roots, 'Newton'),
  cobweb: figures(roots, 'Cobweb'),
  laplace: figures(laplace, 'Laplace'),
  forcing: figures(laplace, 'Forcing'),
  convolution: figures(laplace, 'Convolution'),
  stages: figures(odes, 'Stages'),
  methods: figures(odes, 'Methods'),
  stability: figures(odes, 'Stability'),
  pendulum: figures(odes, 'Pendulum'),
  fourier: figures(series, 'Fourier'),
  extension: figures(series, 'Extension'),
  symmetry: figures(series, 'Symmetry'),
  transform: figures(transform, 'Transform'),
  dft: figures(transform, 'Dft'),
  heat: figures(pde, 'Heat'),
  wave: figures(pde, 'Wave'),
  kernel: figures(pde, 'Kernel'),
};

export const VISUAL_IDS = Object.keys(REGISTRY) as VisualId[];

export function Visual({ spec }: { spec: VisualSpec }) {
  const Component = REGISTRY[spec.id] as ComponentType<object>;
  return (
    <div data-visual={spec.id}>
      <Boundary what="figure">
        <Suspense fallback={<div className="figure-loading" role="status" aria-label="Loading the figure" />}>
          <Component {...spec.props} />
        </Suspense>
      </Boundary>
    </div>
  );
}
