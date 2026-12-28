import { Rich } from '../components/Rich.tsx';
import { type Exhibit, GALLERY } from '../content/gallery.ts';
import { TOPICS } from '../content/topics/index.ts';
import { link } from '../router.ts';
import { Visual } from '../visuals/index.tsx';

export const Figures = () => (
  <>
    <header className="page-head">
      <h1>Figures</h1>
      <p className="muted">All the interactive figures in one place. Drag, slide and press play.</p>
    </header>
    <div className="stack" style={{ gap: '1.8rem' }}>
      {TOPICS.map((topic) => (
        <section key={topic.id} className="stack">
          <h2>{topic.title}</h2>
          <div className="grid">
            {GALLERY.filter((e) => e.topic === topic).map((e) => (
              <a key={e.visual.id} className="card" href={link.figure(e.visual.id)}>
                <h3>
                  <Rich>{e.title}</Rich>
                </h3>
                <p className="muted small">{e.lesson.title}</p>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  </>
);

export const FigurePage = ({ exhibit: { visual, title, body, lesson } }: { exhibit: Exhibit }) => (
  <>
    <header className="page-head">
      <p className="crumbs">
        <a href={link.figure()}>Figures</a>
      </p>
      <h1>
        <Rich>{title}</Rich>
      </h1>
      <p className="muted">
        <Rich>{body}</Rich>
      </p>
      <p className="small">
        <a href={link.lesson(lesson.id)}>Lesson: {lesson.title}</a>
      </p>
    </header>
    <section className="card">
      <Visual spec={visual} />
    </section>
  </>
);
