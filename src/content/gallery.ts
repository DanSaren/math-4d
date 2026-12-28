import { TOPICS } from './topics/index.ts';
import type { Lesson, Topic } from './types.ts';
import type { VisualSpec } from './visuals.ts';

export type Exhibit = { visual: VisualSpec; title: string; body: string; topic: Topic; lesson: Lesson };

/** Every figure once, as the lessons introduce it. */
export const GALLERY: readonly Exhibit[] = TOPICS.flatMap((topic) =>
  topic.lessons.flatMap((lesson) =>
    lesson.blocks.flatMap((block) =>
      block.kind === 'visual' ? [{ visual: block.visual, title: block.title, body: block.body, topic, lesson }] : [],
    ),
  ),
).filter((exhibit, i, all) => all.findIndex((other) => other.visual.id === exhibit.visual.id) === i);
