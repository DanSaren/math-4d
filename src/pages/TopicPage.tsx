import { Icon } from '../components/icons.tsx';
import { Dots } from '../components/Progress.tsx';
import { Rich } from '../components/Rich.tsx';
import { generatorsOf } from '../content/questions/index.ts';
import type { Topic } from '../content/types.ts';
import { link } from '../router.ts';
import { useProgress } from '../state/progress.ts';

export function TopicPage({ topic }: { topic: Topic }) {
  const progress = useProgress();
  return (
    <>
      <header className="page-head">
        <h1>{topic.title}</h1>
        <p className="muted">
          <Rich>{topic.blurb}</Rich>
        </p>
      </header>
      <div className="stack" style={{ gap: '1.6rem' }}>
        <section className="card">
          <h2>Lessons</h2>
          <div className="skill-list">
            {topic.lessons.map((lesson) => (
              <a key={lesson.id} href={link.lesson(lesson.id)}>
                <span>
                  {lesson.title}
                  <span className="muted small" style={{ display: 'block' }}>
                    <Rich>{lesson.goal}</Rich>
                  </span>
                </span>
                <span className="row small muted">
                  {lesson.extra && <span className="tag">Textbook only</span>}
                  {progress.lessons[lesson.id] ? (
                    <span className="tag good">
                      <Icon name="check" size={13} /> Done
                    </span>
                  ) : (
                    `${lesson.minutes} min`
                  )}
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="card">
          <div className="row spread">
            <h2>Skills</h2>
            <a className="button" href={`${link.practice('mixed')}?topic=${topic.id}`}>
              Practise all
            </a>
          </div>
          <div className="skill-list">
            {generatorsOf(topic.id).map((g) => (
              <a key={g.id} href={link.practice(g.id)}>
                <span>{g.title}</span>
                <Dots record={progress.skills[g.id]} />
              </a>
            ))}
          </div>
        </section>
        <section className="card">
          <h2>Formulas</h2>
          <div className="formula-list">
            {topic.formulas.map((f) => (
              <div key={f.title}>
                <span className="muted small">
                  <Rich>{f.title}</Rich>
                </span>
                <div>
                  <Rich>{f.body}</Rich>
                </div>
              </div>
            ))}
          </div>
        </section>
        <p>
          Exercise sheets on this topic:{' '}
          {topic.sheets.map((s, i) => (
            <span key={s}>
              {i > 0 && ', '}
              <a href={link.exercises(s)}>sheet {s}</a>
            </span>
          ))}
        </p>
      </div>
    </>
  );
}
