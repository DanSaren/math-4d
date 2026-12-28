import { Icon } from '../components/icons.tsx';
import { LessonBlock } from '../components/LessonBlock.tsx';
import { Rich } from '../components/Rich.tsx';
import type { Place } from '../content/topics/index.ts';
import { link } from '../router.ts';
import { finishLesson, useProgress } from '../state/progress.ts';

export function LessonPage({ place: { topic, lesson, previous, next } }: { place: Place }) {
  const done = useProgress().lessons[lesson.id] !== undefined;
  const finish = () => {
    finishLesson(lesson.id);
    location.hash = next ? link.lesson(next.id) : link.home;
  };
  return (
    <article>
      <header className="page-head">
        <p className="crumbs">
          <a href={link.topic(topic.id)}>{topic.title}</a>
        </p>
        <h1>{lesson.title}</h1>
        <p className="muted">
          <Rich>{lesson.goal}</Rich>
        </p>
        <p className="row small muted">
          <span>About {lesson.minutes} min</span>
          {lesson.book && <span>Kreyszig {lesson.book}</span>}
          {lesson.extra && <span className="tag">In the textbook, but not in the exercise sheets</span>}
          {done && (
            <span className="tag good">
              <Icon name="check" size={13} /> Done
            </span>
          )}
        </p>
      </header>
      <div className="lesson">
        {lesson.blocks.map((block, i) => (
          <LessonBlock key={i} block={block} />
        ))}
        <nav className="pager" aria-label="Lessons">
          {previous ? (
            <a className="button" href={link.lesson(previous.id)}>
              <Icon name="previous" size={18} />
              {previous.title}
            </a>
          ) : (
            <span />
          )}
          <button type="button" className="button primary" onClick={finish}>
            {next ? `Finish, and go on to: ${next.title}` : 'Finish'}
            <Icon name="next" size={18} />
          </button>
        </nav>
      </div>
    </article>
  );
}
