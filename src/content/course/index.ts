import type { Correction, CourseProblem, TopicId } from '../types.ts';
import { sheets1to4 } from './sheets1to4.ts';
import { sheets5to8 } from './sheets5to8.ts';
import { sheets9to12 } from './sheets9to12.ts';

export const COURSE: readonly CourseProblem[] = [...sheets1to4, ...sheets5to8, ...sheets9to12];
export const SHEETS = Array.from({ length: 12 }, (_, i) => i + 1);

export const problemsOf = (topic: TopicId): CourseProblem[] => COURSE.filter((p) => p.topic === topic);

export type Erratum = { problem: CourseProblem; label: string; correction: Correction };
/** Every place where the official solution sheet has a mistake. */
export const ERRATA: readonly Erratum[] = COURSE.flatMap((problem) =>
  problem.parts.flatMap((part) => (part.correction ? [{ problem, label: part.label, correction: part.correction }] : [])),
);
