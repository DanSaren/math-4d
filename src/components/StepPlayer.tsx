import { useEffect, useId, useRef, useState } from 'react';
import type { Step } from '../content/types.ts';
import type { VisualSpec } from '../content/visuals.ts';
import { Visual } from '../visuals/index.tsx';
import { calm } from './hooks.ts';
import { Icon } from './icons.tsx';
import { Rich } from './Rich.tsx';

/** Long enough to read a step while the solution plays by itself. */
const readingTime = (step: Step) => Math.min(9000, 2600 + 32 * (step.text.length + (step.why?.length ?? 0)));

/** A solution that is revealed one step at a time. The figure follows along. */
export function StepPlayer({ steps, answer }: { steps: readonly Step[]; answer?: string }) {
  const [shown, setShown] = useState(1);
  const [playing, setPlaying] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const moved = useRef(false);
  const label = useId();
  const done = shown >= steps.length;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => {
        moved.current = true;
        setShown(shown + 1);
        if (shown + 1 >= steps.length) setPlaying(false);
      },
      readingTime(steps[shown - 1] as Step),
    );
    return () => clearTimeout(timer);
  }, [playing, shown, steps]);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    list.current?.children[shown - 1]?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  }, [shown]);

  const go = (to: number) => {
    setPlaying(false);
    moved.current = true;
    setShown(Math.min(steps.length, Math.max(1, to)));
  };

  let visual: VisualSpec | undefined;
  for (const step of steps.slice(0, shown)) visual = step.visual ?? visual;
  // The space for the figure is there from the start, so the layout does not jump when the first one appears.
  visual ??= steps.find((s) => s.visual)?.visual;

  return (
    <div className={visual ? 'player with-visual' : 'player'}>
      <div className="stack">
        <ol className="steps" ref={list} aria-live="polite" aria-labelledby={label}>
          {steps.slice(0, shown).map((step, i) => (
            <li key={i} className={i === shown - 1 && !done ? 'now enter' : 'enter'}>
              <span aria-hidden="true">{i + 1}</span>
              <div>
                <Rich>{step.text}</Rich>
                {step.why && (
                  <p className="why">
                    <Rich>{step.why}</Rich>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        {done && answer && (
          <div className="answer enter">
            <Rich>{answer}</Rich>
          </div>
        )}
        {steps.length > 1 && (
          <div className="row">
            <button type="button" className="button icon" aria-label="Previous step" disabled={shown <= 1} onClick={() => go(shown - 1)}>
              <Icon name="previous" />
            </button>
            {done ? (
              <button type="button" className="button" onClick={() => go(1)}>
                <Icon name="restart" size={18} />
                From the start
              </button>
            ) : (
              <button type="button" className="button primary" onClick={() => go(shown + 1)}>
                Next step
                <Icon name="next" size={18} />
              </button>
            )}
            {!done && (
              <button type="button" className="button" onClick={() => setPlaying(!playing)}>
                <Icon name={playing ? 'pause' : 'play'} size={18} />
                {playing ? 'Pause' : 'Play'}
              </button>
            )}
            {!done && steps.length > 2 && (
              <button type="button" className="button quiet" onClick={() => go(steps.length)}>
                Show all
              </button>
            )}
            <span className="small muted" id={label}>
              Step {shown} of {steps.length}
            </span>
          </div>
        )}
      </div>
      {visual && (
        <div className="stage">
          <Visual spec={visual} />
        </div>
      )}
    </div>
  );
}
