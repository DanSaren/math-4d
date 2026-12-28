import type { Lesson, Topic, TopicId } from '../types.ts';
import { foundations, interpolation, odes, quadrature, roots } from './numerics.ts';
import { laplace, pde, series, transform } from './transforms.ts';

/** In the order of the course. */
export const TOPICS: readonly Topic[] = [foundations, interpolation, quadrature, roots, laplace, odes, series, transform, pde];

export function topic(id: TopicId): Topic {
  return TOPICS.find((t) => t.id === id) as Topic;
}

export type Place = { topic: Topic; lesson: Lesson; previous?: Lesson; next?: Lesson };
const LESSONS = TOPICS.flatMap((t) => t.lessons.map((lesson) => ({ topic: t, lesson })));
export const LESSON_COUNT = LESSONS.length;

export function findLesson(id: string): Place | undefined {
  const at = LESSONS.findIndex((l) => l.lesson.id === id);
  const here = LESSONS[at];
  if (!here) return undefined;
  const [previous, next] = [LESSONS[at - 1]?.lesson, LESSONS[at + 1]?.lesson];
  return { ...here, ...(previous ? { previous } : {}), ...(next ? { next } : {}) };
}
