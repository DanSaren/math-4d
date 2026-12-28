import { type Dispatch, type RefObject, type SetStateAction, useCallback, useEffect, useRef, useState } from 'react';

/** State that starts from a prop and follows it when a solution step changes the prop. */
export function useSynced<T>(value: T): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState(value);
  const [seen, setSeen] = useState(value);
  // Arrays from content are compared by value, so a re-render does not reset the figure.
  if (JSON.stringify(seen) !== JSON.stringify(value)) {
    setSeen(value);
    setState(value);
  }
  return [state, setState];
}

export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls `tick` with the seconds since the last frame while `playing`. */
export function useFrames(playing: boolean, tick: (seconds: number) => void): void {
  const latest = useRef(tick);
  latest.current = tick;
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      // The first frame may carry a time from before `performance.now()`, and time must not run backwards.
      latest.current(Math.min(0.1, Math.max(0, now - last) / 1000));
      last = now;
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
}

/**
 * Numbers that follow a prop by gliding, so that a solution step animates the figure.
 * Values set by the reader (dragging, sliders) apply at once.
 */
export function useGuidedList(target: readonly number[], seconds = 0.7): [readonly number[], (next: readonly number[]) => void] {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  const frame = useRef(0);
  const key = JSON.stringify(target);
  const set = useCallback((next: readonly number[]) => {
    current.current = next;
    setValue(next);
  }, []);
  useEffect(() => {
    const goal = JSON.parse(key) as number[];
    const from = current.current;
    if (JSON.stringify(from) === key) return;
    if (calm() || from.length !== goal.length) return set(goal);
    const start = performance.now();
    frame.current = requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, (now - start) / 1000 / seconds));
      const eased = p * p * (3 - 2 * p);
      set(p === 1 ? goal : goal.map((g, i) => (from[i] as number) + (g - (from[i] as number)) * eased));
      if (p < 1) frame.current = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame.current);
  }, [key, seconds, set]);
  const take = useCallback(
    (next: readonly number[]) => {
      cancelAnimationFrame(frame.current);
      set(next);
    },
    [set],
  );
  return [value, take];
}

export function useGuided(target: number, seconds?: number): [number, (next: number) => void] {
  const [list, setList] = useGuidedList([target], seconds);
  return [list[0] as number, (next) => setList([next])];
}

/** Glides towards a number that is computed from other state, such as the number of terms. */
export const useGlide = (target: number, seconds = 0.45): number => useGuided(target, seconds)[0];

/** A time that runs from its value to `end` while playing, and starts again from `start` when it is at the end. */
export function usePlayback(
  value: number,
  set: (v: number) => void,
  { start = 0, end, speed = 1 }: { start?: number; end: number; speed?: number },
) {
  const [playing, setPlaying] = useState(false);
  useFrames(playing, (seconds) => {
    const next = Math.min(end, value + seconds * speed);
    set(next);
    if (next >= end) setPlaying(false);
  });
  const toggle = () => {
    // A slider with rounded steps may stop just before the end.
    if (!playing && value >= end - 0.01 * (end - start)) set(start);
    setPlaying(!playing);
  };
  return { playing, toggle, stop: () => setPlaying(false) };
}

/** The width of an element in pixels. */
export function useWidth(ref: RefObject<HTMLElement | null>, initial = 560): number {
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}
