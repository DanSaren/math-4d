import { useId } from 'react';
import { preview, solutionOf } from '../content/grade.ts';
import type { Part } from '../content/types.ts';
import { Icon } from './icons.tsx';
import { Rich, Tex } from './Rich.tsx';

export type Mark = 'right' | 'wrong' | undefined;

/** "k_1" becomes "k₁ =", and a label that ends with its own relation, such as "error ≤", keeps it. */
function labelOf({ label }: Part): string {
  const tex = label.includes('$') ? label : `$${label}$`;
  return /\\(le|ge|approx)\s*\$$/.test(tex) ? tex : `${tex} =`;
}

/** One answer: a formula or number with a live preview, or a choice. */
export function AnswerField({
  part,
  value,
  mark,
  reveal,
  error,
  onChange,
}: {
  part: Part;
  value: string;
  mark?: Mark;
  reveal?: boolean;
  error?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  if (part.type === 'choice') {
    return (
      <fieldset className="options" disabled={mark !== undefined}>
        <legend className={part.label ? undefined : 'visually-hidden'} style={{ padding: 0, marginBottom: '0.5rem' }}>
          <Rich>{part.label || 'Choose an answer'}</Rich>
        </legend>
        {part.options.map((option, i) => {
          const chosen = value === String(i);
          const state = mark === undefined ? '' : i === part.correct && (chosen || reveal) ? ' right' : chosen ? ' wrong' : '';
          return (
            <label key={option} className={`option${state}`}>
              <input type="radio" name={id} checked={chosen} onChange={() => onChange(String(i))} />
              <span>
                <Rich>{option}</Rich>
              </span>
            </label>
          );
        })}
      </fieldset>
    );
  }
  const shown = preview(part, value);
  return (
    <div className="field">
      <div className="field-row">
        <label htmlFor={id}>
          <Rich>{labelOf(part)}</Rich>
        </label>
        <input
          id={id}
          className={mark}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          readOnly={mark !== undefined}
          aria-describedby={`${id}-note`}
          aria-invalid={mark === 'wrong' || error !== undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className={`mark ${mark ?? ''}`} role="img" aria-label={mark === 'right' ? 'Correct' : mark === 'wrong' ? 'Not correct' : ''}>
          {mark && <Icon name={mark === 'right' ? 'check' : 'cross'} />}
        </span>
      </div>
      <div className="preview" id={`${id}-note`}>
        {error ? (
          <span className="error">{error}</span>
        ) : mark === 'wrong' && reveal ? (
          <span>
            Correct: <Rich>{solutionOf(part)}</Rich>
          </span>
        ) : shown && 'tex' in shown ? (
          <Tex tex={shown.tex} />
        ) : shown ? (
          <span className="muted">{shown.error}</span>
        ) : null}
      </div>
    </div>
  );
}

/** How to type formulas. */
export const WritingHelp = () => (
  <details className="small">
    <summary>How to write formulas</summary>
    <div className="stack" style={{ gap: '0.4rem', marginTop: '0.5rem' }}>
      <p>
        <code>3/4</code>, <code>x^2</code>, <code>2*x</code> or <code>2x</code>, <code>sqrt(x)</code>, <code>exp(-2t)</code> or{' '}
        <code>e^(-2t)</code>, <code>pi</code>
      </p>
      <p>
        <code>sin(3t)</code>, <code>cos</code>, <code>ln</code>, <code>sinh</code>, <code>cosh</code>, <code>abs</code>, and{' '}
        <code>u(t-2)</code> for a unit step
      </p>
      <p>Any correct form is accepted. A mistake in the writing is explained, and does not count as a wrong answer.</p>
    </div>
  </details>
);
