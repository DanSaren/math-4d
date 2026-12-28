import { useSyncExternalStore } from 'react';

/** What the learner has done. Stored in this browser only. */
export type SkillRecord = {
  tries: number;
  right: number /** The latest results, newest last: 1 right, 0 wrong. */;
  recent: number[];
  last: number;
};
export type ExamResult = { date: number; score: number; total: number };
export type Progress = {
  version: 1;
  lessons: Record<string, number>;
  skills: Record<string, SkillRecord>;
  exams: ExamResult[];
  solved: Record<string, true>;
};

const KEY = 'math-4d';
const EMPTY: Progress = { version: 1, lessons: {}, skills: {}, exams: [], solved: {} };

function load(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Progress | null;
    return saved?.version === 1 ? { ...EMPTY, ...saved } : EMPTY;
  } catch {
    return EMPTY;
  }
}

let state = load();
const listeners = new Set<() => void>();

function update(next: Partial<Progress>): void {
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private windows may refuse storage; progress then lasts as long as the page.
  }
  for (const listener of listeners) listener();
}

addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  state = load();
  for (const listener of listeners) listener();
});

export const useProgress = (): Progress =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );

export const finishLesson = (id: string): void => update({ lessons: { ...state.lessons, [id]: Date.now() } });

export function recordAnswer(generator: string, right: boolean): void {
  const old = state.skills[generator] ?? { tries: 0, right: 0, recent: [], last: 0 };
  const record = {
    tries: old.tries + 1,
    right: old.right + (right ? 1 : 0),
    recent: [...old.recent, right ? 1 : 0].slice(-5),
    last: Date.now(),
  };
  update({ skills: { ...state.skills, [generator]: record } });
}

export const recordExam = (score: number, total: number): void =>
  update({ exams: [...state.exams, { date: Date.now(), score, total }].slice(-20) });

export function toggleSolved(id: string): void {
  const { [id]: was, ...rest } = state.solved;
  update({ solved: was ? rest : { ...state.solved, [id]: true } });
}

export const resetProgress = (): void => update(EMPTY);

/** Mastery from 0 to 1: the share of the last five answers that were right. It takes three answers to reach the top. */
export function mastery(record: SkillRecord | undefined): number {
  if (!record) return 0;
  return record.recent.reduce((a, b) => a + b, 0) / Math.max(3, record.recent.length);
}
