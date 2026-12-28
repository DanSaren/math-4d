import type { Rng } from '../math/rng.ts';
import type { VisualSpec } from './visuals.ts';

/**
 * The content model. Everything in src/content is plain data: no browser, no React.
 * Text is written with $inline$ and $$display$$ TeX, **bold** and `code`.
 */

export type TopicId = 'foundations' | 'interpolation' | 'quadrature' | 'roots' | 'laplace' | 'odes' | 'series' | 'transform' | 'pde';

/** One line of a solution. When it names a visual, that visual stays until another step replaces it. */
export type Step = { text: string; why?: string; visual?: VisualSpec };

export type Worked = { title: string; problem: string; steps: Step[]; answer: string };

export type Block =
  | { kind: 'text'; body: string }
  | { kind: 'formula'; title: string; body: string; note?: string }
  | { kind: 'recipe'; title: string; steps: string[] }
  | { kind: 'visual'; visual: VisualSpec; title: string; body: string }
  | { kind: 'example'; worked: Worked }
  | { kind: 'warning'; body: string }
  | { kind: 'check'; generator: string };

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  /** What the reader can do afterwards. */
  goal: string;
  /** Section in Kreyszig, 10th edition. */
  book?: string;
  /** In the textbook but not in the exercise sheets. */
  extra?: boolean;
  blocks: Block[];
};

export type Topic = {
  id: TopicId;
  title: string;
  short: string;
  blurb: string;
  /** Exercise sheets that train this topic. */
  sheets: number[];
  lessons: Lesson[];
  formulas: { title: string; body: string }[];
};

// ——— Questions ———

export type NumberPart = {
  type: 'number';
  label: string;
  value: number /** Relative tolerance; 0.005 when omitted. */;
  tol?: number;
  integer?: boolean;
};
export type ExprPart = {
  type: 'expr';
  label: string;
  vars: string[];
  /** The correct answer in the formula language of math/expr.ts. */
  expr: string;
  /** Values tried for each variable when grading. */
  samples: Record<string, number[]>;
};
export type ChoicePart = { type: 'choice'; label: string; options: string[]; correct: number };
export type Part = NumberPart | ExprPart | ChoicePart;

export type Question = {
  prompt: string;
  parts: Part[];
  hints: string[];
  steps: Step[];
  /** The numbers behind the question, for the independent checks in tests/. */
  given: Record<string, number | string | number[]>;
};

export type Generator = {
  id: string;
  topic: TopicId;
  title: string;
  level: 1 | 2 | 3;
  /** Typical minutes on an exam. */
  minutes: number;
  /** Lesson that teaches this. */
  lesson: string;
  /** Not in the exercise sheets; left out of mock exams. */
  extra?: boolean;
  make: (rng: Rng) => Question;
};

// ——— The course's own exercises ———

export type ProblemStatus = 'core' | 'optional' | 'programming' | '4N';
export type Correction = { sheet: string; correct: string; why: string };
export type CoursePart = { label: string; ask: string; steps: Step[]; answer: string; correction?: Correction };
export type CourseProblem = {
  id: string;
  sheet: number;
  number: string;
  title: string;
  topic: TopicId;
  status: ProblemStatus;
  intro?: string;
  parts: CoursePart[];
};
