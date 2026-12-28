import { useEffect, useMemo, useState } from 'react';
import { AnswerField, WritingHelp } from '../components/AnswerField.tsx';
import { Icon } from '../components/icons.tsx';
import { Rich } from '../components/Rich.tsx';
import { StepPlayer } from '../components/StepPlayer.tsx';
import { generator } from '../content/questions/index.ts';
import { topic } from '../content/topics/index.ts';
import { link } from '../router.ts';
import {
  answerExam,
  finishExam,
  type Item,
  LENGTHS,
  type Length,
  leaveExam,
  type Paper,
  questionOf,
  type Score,
  scoreOf,
  startExam,
  useExam,
} from '../state/exam.ts';
import { useProgress } from '../state/progress.ts';

export function Exam() {
  const paper = useExam();
  if (!paper) return <Start />;
  return paper.finished ? <Result paper={paper} /> : <Running paper={paper} />;
}

const CHOICES: { id: Length; name: string; note: string }[] = [
  { id: 'short', name: 'Short', note: 'About three quarters of an hour' },
  { id: 'medium', name: 'One from every topic', note: 'An hour or two' },
  { id: 'full', name: 'Full length', note: 'Two to three hours, like the real thing' },
];

function Start() {
  const { exams } = useProgress();
  return (
    <>
      <header className="page-head">
        <h1>Mock exam</h1>
        <p className="muted">
          A new paper every time, drawn from the skills that can come on the exam. No hints, and the answers come at the end. Use pen and
          paper.
        </p>
      </header>
      <div className="stack">
        <div className="grid">
          {CHOICES.map((c) => (
            <section key={c.id} className="card stack">
              <div>
                <h2>{c.name}</h2>
                <p className="muted small">
                  {LENGTHS[c.id]} questions. {c.note}.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => {
                    startExam(c.id);
                    scrollTo(0, 0);
                  }}
                >
                  Start
                </button>
              </div>
            </section>
          ))}
        </div>
        {exams.length > 0 && (
          <section className="card">
            <h2>Earlier results</h2>
            <div className="skill-list">
              {[...exams].reverse().map((e) => (
                <div key={e.date} className="skill">
                  <span>
                    {new Date(e.date).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span>
                    {Number(e.score.toFixed(1))} of {e.total} points
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function useNow(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function Clock({ paper }: { paper: Paper }) {
  const left = Math.round(paper.minutes * 60 - (useNow() - paper.started) / 1000);
  const [h, m, s] = [Math.floor(Math.abs(left) / 3600), Math.floor(Math.abs(left) / 60) % 60, Math.abs(left) % 60];
  const text = `${h > 0 ? `${h}:` : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  // Time that runs out does not end the exam: seeing how long you need is also useful.
  return (
    <span className="timer" role="timer">
      {left >= 0 ? `${text} left` : `${text} over time`}
    </span>
  );
}

function Running({ paper }: { paper: Paper }) {
  const [sure, setSure] = useState(false);
  const answered = paper.items.filter((item) => item.answers.every((a) => a.trim() !== '')).length;
  return (
    <>
      <h1 className="visually-hidden">Mock exam</h1>
      <div className="exam-bar row spread">
        <Clock paper={paper} />
        <span className="muted small">
          {answered} of {paper.items.length} answered
        </span>
        {sure ? (
          <span className="row">
            <button type="button" className="button" onClick={() => setSure(false)}>
              Keep working
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                finishExam();
                scrollTo(0, 0);
              }}
            >
              Hand in now
            </button>
          </span>
        ) : (
          <button type="button" className="button" onClick={() => setSure(true)}>
            Hand in
          </button>
        )}
      </div>
      <div className="stack">
        {paper.items.map((item, i) => (
          <ExamQuestion key={i} item={item} index={i} />
        ))}
        <WritingHelp />
      </div>
    </>
  );
}

function ExamQuestion({ item, index, score }: { item: Item; index: number; score?: Score }) {
  const { skill, seed } = item;
  const question = useMemo(() => questionOf({ skill, seed, answers: [] }), [skill, seed]);
  const [open, setOpen] = useState(false);
  const { title, topic: topicId, lesson } = generator(skill);
  return (
    <section className="card question" data-question={skill} data-seed={seed}>
      <div className="row spread">
        <h2>
          {index + 1}. {title}
        </h2>
        {score ? (
          <span className={score.points === 1 ? 'tag good' : 'tag'}>{Number(score.points.toFixed(2))} of 1 point</span>
        ) : (
          <span className="muted small">{topic(topicId).short}</span>
        )}
      </div>
      <div>
        <Rich>{question.prompt}</Rich>
      </div>
      <div className="fields">
        {question.parts.map((part, i) => (
          <AnswerField
            key={i}
            part={part}
            value={item.answers[i] ?? ''}
            mark={score ? (score.parts[i] ? 'right' : 'wrong') : undefined}
            reveal={score !== undefined}
            onChange={(v) => answerExam(index, i, v)}
          />
        ))}
      </div>
      {score && !open && (
        <div className="row">
          <button type="button" className="button" onClick={() => setOpen(true)}>
            Show the solution
          </button>
          {score.points < 1 && <a href={link.lesson(lesson)}>Go to the lesson</a>}
        </div>
      )}
      {open && <StepPlayer steps={question.steps} />}
    </section>
  );
}

function Result({ paper }: { paper: Paper }) {
  const scores = useMemo(() => paper.items.map(scoreOf), [paper]);
  const points = scores.reduce((sum, s) => sum + s.points, 0);
  const share = points / scores.length;
  const minutes = Math.max(1, Math.round(((paper.finished as number) - paper.started) / 60000));
  return (
    <>
      <header className="page-head">
        <h1>
          {Number(points.toFixed(1))} of {scores.length} points
        </h1>
        <p className="muted">
          That is {Math.round(share * 100)} %, in {minutes} min of the {paper.minutes} min available.{' '}
          {share < 1 && 'Go through the solutions of the ones you missed. They now come up more often in mixed practice.'}
        </p>
        <div className="row" style={{ marginTop: '0.6rem' }}>
          <button type="button" className="button primary" onClick={leaveExam}>
            <Icon name="restart" size={18} />
            New exam
          </button>
          <a className="button" href={link.practice('mixed')}>
            Mixed practice
          </a>
        </div>
      </header>
      <div className="stack">
        {paper.items.map((item, i) => (
          <ExamQuestion key={i} item={item} index={i} score={scores[i]} />
        ))}
      </div>
    </>
  );
}
