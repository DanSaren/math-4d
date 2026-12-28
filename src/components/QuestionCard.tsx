import { type FormEvent, useMemo, useRef, useState } from 'react';
import { grade } from '../content/grade.ts';
import { generator } from '../content/questions/index.ts';
import type { Question } from '../content/types.ts';
import { Rng } from '../math/rng.ts';
import { recordAnswer } from '../state/progress.ts';
import { AnswerField, type Mark, WritingHelp } from './AnswerField.tsx';
import { Icon } from './icons.tsx';
import { Rich } from './Rich.tsx';
import { StepPlayer } from './StepPlayer.tsx';

export const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

const TRIES = 2;

/** A question with new numbers every time: answer, get hints, try again, and see the solution. */
export function QuestionCard({
  id,
  heading = true,
  onNext,
}: {
  id: string;
  heading?: boolean /** Goes on to another skill, in place of new numbers for the same one. */;
  onNext?: () => void;
}) {
  const [seed, setSeed] = useState(newSeed);
  const onNew = () => setSeed(newSeed());
  return <Attempt key={`${id} ${seed}`} id={id} seed={seed} heading={heading} onNew={onNew} onNext={onNext ?? onNew} />;
}

function Attempt({
  id,
  seed,
  heading,
  onNew,
  onNext,
}: {
  id: string;
  seed: number;
  heading: boolean;
  onNew: () => void;
  onNext: () => void;
}) {
  const { title: name, make } = generator(id);
  const question = useMemo<Question>(() => make(new Rng(seed)), [make, seed]);
  const [answers, setAnswers] = useState<string[]>(() => question.parts.map(() => ''));
  const [marks, setMarks] = useState<Mark[]>([]);
  const [errors, setErrors] = useState<(string | undefined)[]>([]);
  const [message, setMessage] = useState('');
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(0);
  const [solution, setSolution] = useState(false);
  const recorded = useRef(false);
  const right = marks.length > 0 && marks.every((m) => m === 'right');
  const over = right || solution || tries >= TRIES;

  const record = (ok: boolean) => {
    // Only the first result counts, so that a retry cannot turn a miss into a hit.
    if (recorded.current) return;
    recorded.current = true;
    recordAnswer(id, ok);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (over) return;
    if (answers.some((a) => a.trim() === '')) return setMessage('Fill in every answer first.');
    const verdicts = question.parts.map((part, i) => grade(part, answers[i] as string));
    setErrors(verdicts.map((v) => v.message));
    if (verdicts.some((v) => v.message)) return setMessage('One of the answers cannot be read yet. This does not count as a try.');
    const ok = verdicts.every((v) => v.ok);
    setMessage('');
    setMarks(verdicts.map((v) => (v.ok ? 'right' : 'wrong')));
    setTries(tries + 1);
    record(ok);
  };

  const change = (i: number, value: string) => {
    setAnswers(answers.map((a, j) => (j === i ? value : a)));
    setErrors([]);
    setMessage('');
  };

  return (
    <form className="card question" onSubmit={submit} data-question={id} data-seed={seed} noValidate>
      <div className="row spread">
        <h3 className={heading ? undefined : 'visually-hidden'}>{name}</h3>
        <button type="button" className="button quiet" style={{ marginLeft: 'auto' }} onClick={onNew}>
          <Icon name="restart" size={18} />
          New numbers
        </button>
      </div>
      <div>
        <Rich>{question.prompt}</Rich>
      </div>
      <div className="fields">
        {question.parts.map((part, i) => (
          <AnswerField
            key={i}
            part={part}
            value={answers[i] as string}
            mark={marks[i]}
            reveal={over}
            error={errors[i]}
            onChange={(v) => change(i, v)}
          />
        ))}
      </div>
      {question.hints.slice(0, hints).map((hint) => (
        <div key={hint} className="hint enter">
          <Rich>{hint}</Rich>
        </div>
      ))}
      <div role="status">
        {message && <p className="small">{message}</p>}
        {marks.length > 0 && (
          <p className={`verdict ${right ? 'right' : 'wrong'}`}>
            {right
              ? tries === 1
                ? 'Correct.'
                : 'Correct on the second try.'
              : over
                ? 'Not correct. Go through the solution, then try new numbers.'
                : 'Not correct yet. You have one more try.'}
          </p>
        )}
      </div>
      <div className="row">
        {!over && marks.length === 0 && (
          <button type="submit" className="button primary">
            Check answer
          </button>
        )}
        {!over && marks.length > 0 && (
          <button type="button" className="button primary" onClick={() => setMarks([])}>
            Try again
          </button>
        )}
        {over && (
          <button type="button" className="button primary" onClick={onNext}>
            Next question
          </button>
        )}
        {!over && hints < question.hints.length && (
          <button type="button" className="button" onClick={() => setHints(hints + 1)}>
            {hints === 0 ? 'Hint' : 'Another hint'}
          </button>
        )}
        {!solution && (
          <button
            type="button"
            className="button"
            onClick={() => {
              record(false);
              setSolution(true);
              setMarks(question.parts.map((part, i) => (answers[i]?.trim() && grade(part, answers[i] as string).ok ? 'right' : 'wrong')));
            }}
          >
            {over ? 'Show the solution' : 'Give up and see the solution'}
          </button>
        )}
      </div>
      {solution && (
        <div className="stack enter">
          <h3>Solution</h3>
          <StepPlayer steps={question.steps} />
        </div>
      )}
      {question.parts.some((p) => p.type !== 'choice') && <WritingHelp />}
    </form>
  );
}
