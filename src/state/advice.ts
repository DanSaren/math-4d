import { GENERATORS, generatorsOf } from '../content/questions/index.ts';
import { TOPICS } from '../content/topics/index.ts';
import type { Generator, Lesson, Topic } from '../content/types.ts';
import { mastery, type Progress } from './progress.ts';

/** Skills that can come on the exam. */
export const EXAM_SKILLS: readonly Generator[] = GENERATORS.filter((g) => !g.extra);

const examSkillsOf = (topic: Topic) => generatorsOf(topic.id).filter((g) => !g.extra);

/** How well a topic is known, from 0 to 1: the average over its skills. */
export function topicMastery(progress: Progress, topic: Topic): number {
  const skills = examSkillsOf(topic);
  return skills.reduce((sum, g) => sum + mastery(progress.skills[g.id]), 0) / skills.length;
}

export const lessonsDone = (progress: Progress, topic: Topic): number => topic.lessons.filter((l) => progress.lessons[l.id]).length;

export function nextLesson(progress: Progress): { topic: Topic; lesson: Lesson } | undefined {
  for (const topic of TOPICS) {
    const lesson = topic.lessons.find((l) => !l.extra && !progress.lessons[l.id]);
    if (lesson) return { topic, lesson };
  }
  return undefined;
}

/** Practised skills with the most to gain, weakest first; of equals, the one that has waited longest. */
export function weakest(progress: Progress, count: number): Generator[] {
  return EXAM_SKILLS.filter((g) => progress.skills[g.id] && mastery(progress.skills[g.id]) < 1)
    .sort(
      (a, b) =>
        mastery(progress.skills[a.id]) - mastery(progress.skills[b.id]) ||
        (progress.skills[a.id]?.last ?? 0) - (progress.skills[b.id]?.last ?? 0),
    )
    .slice(0, count);
}

/** The skill to train next in mixed practice: mostly weak ones, and not the same twice in a row. */
export function pickSkill(progress: Progress, among: readonly Generator[], previous?: string, random = Math.random): Generator {
  const options = among.length > 1 ? among.filter((g) => g.id !== previous) : among;
  const weights = options.map((g) => 1.15 - mastery(progress.skills[g.id]));
  let left = random() * weights.reduce((a, b) => a + b, 0);
  for (const [i, option] of options.entries()) {
    left -= weights[i] as number;
    if (left <= 0) return option;
  }
  return options.at(-1) as Generator;
}
