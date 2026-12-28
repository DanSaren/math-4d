import type { Generator, TopicId } from '../types.ts';
import { foundations } from './foundations.ts';
import { interpolation } from './interpolation.ts';
import { laplace } from './laplace.ts';
import { odes } from './odes.ts';
import { pde } from './pde.ts';
import { quadrature } from './quadrature.ts';
import { roots } from './roots.ts';
import { series } from './series.ts';
import { transform } from './transform.ts';

export const GENERATORS: readonly Generator[] = [
  ...foundations,
  ...interpolation,
  ...quadrature,
  ...roots,
  ...laplace,
  ...odes,
  ...series,
  ...transform,
  ...pde,
];

const byId = new Map(GENERATORS.map((g) => [g.id, g]));

export function generator(id: string): Generator {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown question generator: ${id}`);
  return found;
}

export const generatorsOf = (topic: TopicId): Generator[] => GENERATORS.filter((g) => g.topic === topic);
