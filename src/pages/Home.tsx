import { Dots, Meter } from '../components/Progress.tsx';
import { ERRATA } from '../content/course/index.ts';
import { LESSON_COUNT, TOPICS } from '../content/topics/index.ts';
import { link } from '../router.ts';
import { EXAM_SKILLS, lessonsDone, nextLesson, topicMastery, weakest } from '../state/advice.ts';
import { mastery, useProgress } from '../state/progress.ts';

export function Home() {
  const progress = useProgress();
  const next = nextLesson(progress);
  const weak = weakest(progress, 4);
  const started = Object.keys(progress.lessons).length + Object.keys(progress.skills).length > 0;
  const mastered = EXAM_SKILLS.filter((g) => mastery(progress.skills[g.id]) === 1).length;
  const best = progress.exams.reduce((max, e) => Math.max(max, e.score / e.total), 0);
  return (
    <>
      <header className="page-head">
        <h1>{started ? 'Welcome back' : 'Learn Matematikk 4D by seeing and doing'}</h1>
        <p className="muted">
          {started
            ? 'Continue where you left off, or train the skills that need it most.'
            : 'Short lessons with figures you can move, solutions that unfold step by step, and questions with new numbers every time. All of it follows the exercise sheets of TMA4135.'}
        </p>
        <div className="row" style={{ marginTop: '0.6rem' }}>
          {next ? (
            <a className="button primary" href={link.lesson(next.lesson.id)}>
              {started ? 'Continue' : 'Start'}: {next.lesson.title}
            </a>
          ) : (
            <a className="button primary" href={link.exam}>
              Take a mock exam
            </a>
          )}
          <a className="button" href={link.practice('mixed')}>
            Mixed practice
          </a>
        </div>
      </header>

      <div className="stack" style={{ gap: '2rem' }}>
        {started && (
          <section className="card stats" aria-label="Your progress">
            <div>
              <strong>
                {Object.keys(progress.lessons).length}/{LESSON_COUNT}
              </strong>
              <span className="muted small">lessons finished</span>
            </div>
            <div>
              <strong>
                {mastered}/{EXAM_SKILLS.length}
              </strong>
              <span className="muted small">skills mastered</span>
            </div>
            <div>
              <strong>{progress.exams.length > 0 ? `${Math.round(best * 100)} %` : '–'}</strong>
              <span className="muted small">best mock exam</span>
            </div>
          </section>
        )}

        {weak.length > 0 && (
          <section className="card">
            <h2>Train these next</h2>
            <div className="skill-list">
              {weak.map((g) => (
                <a key={g.id} href={link.practice(g.id)}>
                  <span>{g.title}</span>
                  <Dots record={progress.skills[g.id]} />
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="stack">
          <h2>Topics</h2>
          <div className="grid">
            {TOPICS.map((topic) => {
              const done = lessonsDone(progress, topic);
              return (
                <a key={topic.id} className="card" href={link.topic(topic.id)}>
                  <h3>{topic.title}</h3>
                  <p className="muted small">{topic.blurb}</p>
                  <Meter value={topicMastery(progress, topic)} label={`${topic.title}: mastery`} />
                  <span className="muted small">
                    {done} of {topic.lessons.length} lessons
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="card stack">
          <h2>What to expect on the exam</h2>
          <p className="prose">
            There will be no programming exercise and no problem on numerical methods for PDEs. Everything in the practice and the mock
            exams is therefore something you can do with pen, paper and a calculator.
          </p>
          <p className="prose">
            The official solution sheets contain {ERRATA.length} mistakes. <a href={link.errata}>See the list</a> before you compare your
            own answers with them.
          </p>
        </section>
      </div>
    </>
  );
}
