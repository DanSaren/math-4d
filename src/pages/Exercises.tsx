import { useState } from 'react';
import { Icon } from '../components/icons.tsx';
import { Rich } from '../components/Rich.tsx';
import { StepPlayer } from '../components/StepPlayer.tsx';
import { COURSE, ERRATA, SHEETS } from '../content/course/index.ts';
import { topic } from '../content/topics/index.ts';
import type { Correction, CoursePart, CourseProblem, ProblemStatus } from '../content/types.ts';
import { link } from '../router.ts';
import { toggleSolved, useProgress } from '../state/progress.ts';

const STATUS: Record<ProblemStatus, string | null> = {
  core: null,
  optional: 'Optional',
  programming: 'Programming, not on the exam',
  '4N': 'Only in the 4N course',
};

export const CorrectionNote = ({ correction }: { correction: Correction }) => (
  <div className="correction">
    <strong>The official solution sheet has a mistake here.</strong>
    <div>
      Sheet: <Rich>{correction.sheet}</Rich>
    </div>
    <div>
      Correct: <Rich>{correction.correct}</Rich>
    </div>
    <div>
      <Rich>{correction.why}</Rich>
    </div>
  </div>
);

function Part({ part }: { part: CoursePart }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="part">
      <div>
        <strong>{part.label}) </strong>
        <Rich>{part.ask}</Rich>
      </div>
      {open ? (
        <>
          <StepPlayer steps={part.steps} answer={part.answer} />
          {part.correction && <CorrectionNote correction={part.correction} />}
        </>
      ) : (
        <div>
          <button type="button" className="button" onClick={() => setOpen(true)}>
            <Icon name="play" size={16} />
            Show the solution
          </button>
        </div>
      )}
    </div>
  );
}

function Problem({ problem }: { problem: CourseProblem }) {
  const [open, setOpen] = useState(false);
  const solved = useProgress().solved[problem.id] === true;
  const status = STATUS[problem.status];
  return (
    <details className="card problem" id={problem.id} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="chevron">
          <Icon name="next" size={18} />
        </span>
        <h2>
          {problem.sheet}.{problem.number} <Rich>{problem.title}</Rich>
        </h2>
        <span className="row">
          {status && <span className="tag">{status}</span>}
          {problem.parts.some((p) => p.correction) && <span className="tag warn">Corrected</span>}
          {solved && <span className="tag good">Solved</span>}
        </span>
      </summary>
      {open && (
        <div className="stack" style={{ marginTop: '1rem' }}>
          {problem.intro && (
            <div>
              <Rich>{problem.intro}</Rich>
            </div>
          )}
          {problem.parts.map((part) => (
            <Part key={part.label} part={part} />
          ))}
          <div className="row spread">
            <button type="button" className="button" aria-pressed={solved} onClick={() => toggleSolved(problem.id)}>
              <Icon name={solved ? 'cross' : 'check'} size={18} />
              {solved ? 'Mark as not solved' : 'I have solved this'}
            </button>
            <a href={link.topic(problem.topic)}>{topic(problem.topic).title}</a>
          </div>
        </div>
      )}
    </details>
  );
}

export function Exercises() {
  const { solved } = useProgress();
  return (
    <>
      <header className="page-head">
        <h1>Exercise sheets</h1>
        <p className="muted">The twelve sheets of the course, with solutions that unfold step by step. Try each problem on paper first.</p>
      </header>
      <div className="grid">
        {SHEETS.map((sheet) => {
          const problems = COURSE.filter((p) => p.sheet === sheet);
          const names = [...new Set(problems.map((p) => topic(p.topic).short))];
          return (
            <a key={sheet} className="card" href={link.exercises(sheet)}>
              <h2>Sheet {sheet}</h2>
              <p className="muted small">{names.join(', ')}</p>
              <span className="muted small">
                {problems.filter((p) => solved[p.id]).length} of {problems.length} solved
              </span>
            </a>
          );
        })}
      </div>
    </>
  );
}

export const Sheet = ({ sheet }: { sheet: number }) => (
  <>
    <header className="page-head">
      <p className="crumbs">
        <a href={link.exercises()}>Exercise sheets</a>
      </p>
      <h1>Sheet {sheet}</h1>
    </header>
    <div className="stack">
      {COURSE.filter((p) => p.sheet === sheet).map((p) => (
        <Problem key={p.id} problem={p} />
      ))}
      <nav className="pager" aria-label="Sheets">
        {sheet > 1 ? (
          <a className="button" href={link.exercises(sheet - 1)}>
            <Icon name="previous" size={18} /> Sheet {sheet - 1}
          </a>
        ) : (
          <span />
        )}
        {sheet < SHEETS.length && (
          <a className="button" href={link.exercises(sheet + 1)}>
            Sheet {sheet + 1} <Icon name="next" size={18} />
          </a>
        )}
      </nav>
    </div>
  </>
);

export const Errata = () => (
  <>
    <header className="page-head">
      <h1>Mistakes in the solution sheets</h1>
      <p className="muted">
        {ERRATA.length} answers in the official solutions were found to be wrong when every result was computed again. If your own answer
        differs from the sheet, look here first. If you think a correction is wrong, ask the teaching assistant.
      </p>
    </header>
    <div className="stack">
      {ERRATA.map(({ problem, label, correction }) => (
        <section key={`${problem.id} ${label}`} className="card stack">
          <div className="row spread">
            <h2>
              {problem.sheet}.{problem.number} {label}) <Rich>{problem.title}</Rich>
            </h2>
            <a href={link.exercises(problem.sheet)}>Go to sheet {problem.sheet}</a>
          </div>
          <CorrectionNote correction={correction} />
        </section>
      ))}
    </div>
  </>
);
