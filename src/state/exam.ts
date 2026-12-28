import { useSyncExternalStore } from 'react';
import { grade } from '../content/grade.ts';
import { generator } from '../content/questions/index.ts';
import { TOPICS } from '../content/topics/index.ts';
import type { Question } from '../content/types.ts';
import { Rng } from '../math/rng.ts';
import { EXAM_SKILLS } from './advice.ts';
import { recordAnswer, recordExam } from './progress.ts';

/** A mock exam. Questions are stored as skill and seed, and rebuilt from them. */
export type Item = { skill: string; seed: number; answers: string[] };
export type Paper = { items: Item[]; started: number; minutes: number; finished?: number };

export const LENGTHS = { short: 5, medium: 9, full: 14 } as const;
export type Length = keyof typeof LENGTHS;

export const questionOf = (item: Item): Question => generator(item.skill).make(new Rng(item.seed));

/** Draws skills from as many topics as possible, and avoids the easiest ones. */
export function compose(length: Length, rng: Rng): Item[] {
  const pools = rng.shuffle(
    TOPICS.map((t) =>
      rng.shuffle(EXAM_SKILLS.filter((g) => g.topic === t.id)).sort((a, b) => Number(a.level === 1) - Number(b.level === 1)),
    ),
  );
  const chosen = Array.from({ length: LENGTHS[length] }, (_, i) => pools[i % pools.length]?.[Math.floor(i / pools.length)]).filter(
    (g) => g !== undefined,
  );
  // In the order of the course, like a real paper.
  const order = TOPICS.map((t) => t.id);
  return chosen
    .sort((a, b) => order.indexOf(a.topic) - order.indexOf(b.topic))
    .map((g) => {
      const item = { skill: g.id, seed: rng.int(1, 2 ** 31 - 1), answers: [] };
      return { ...item, answers: questionOf(item).parts.map(() => '') };
    });
}

export type Score = { parts: boolean[]; points: number };
export function scoreOf(item: Item): Score {
  const parts = questionOf(item).parts.map((part, i) => {
    const input = item.answers[i] ?? '';
    return input.trim() !== '' && grade(part, input).ok;
  });
  return { parts, points: parts.filter(Boolean).length / parts.length };
}

const KEY = 'math-4d-exam';
function load(): Paper | null {
  try {
    const paper = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Paper | null;
    // A skill may have been renamed since the paper was made.
    paper?.items.forEach((item) => generator(item.skill));
    return paper;
  } catch {
    return null;
  }
}

let paper = load();
const listeners = new Set<() => void>();
function update(next: Paper | null): void {
  paper = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // The exam then lasts as long as the page.
  }
  for (const listener of listeners) listener();
}

export const useExam = (): Paper | null =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => paper,
  );

export function startExam(length: Length): void {
  const items = compose(length, new Rng(Date.now() % 2 ** 31));
  // A little more than the typical time, because nobody knows the paper in advance.
  const minutes = Math.round((items.reduce((sum, item) => sum + generator(item.skill).minutes, 0) * 1.25) / 5) * 5;
  update({ items, started: Date.now(), minutes });
}

export function answerExam(index: number, part: number, value: string): void {
  if (!paper || paper.finished) return;
  const items = paper.items.map((item, i) =>
    i === index ? { ...item, answers: item.answers.map((a, j) => (j === part ? value : a)) } : item,
  );
  update({ ...paper, items });
}

export function finishExam(): void {
  if (!paper || paper.finished) return;
  const scores = paper.items.map(scoreOf);
  paper.items.forEach((item, i) => recordAnswer(item.skill, (scores[i] as Score).points === 1));
  recordExam(
    scores.reduce((sum, s) => sum + s.points, 0),
    scores.length,
  );
  update({ ...paper, finished: Date.now() });
}

export const leaveExam = (): void => update(null);
