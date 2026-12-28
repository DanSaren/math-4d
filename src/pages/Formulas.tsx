import { Rich } from '../components/Rich.tsx';
import { TOPICS } from '../content/topics/index.ts';

export const Formulas = () => (
  <>
    <header className="page-head">
      <h1>Formula sheet</h1>
      <p className="muted">Everything on one page, also for printing. Check which aids are allowed on your exam.</p>
      <div>
        <button type="button" className="button" onClick={() => print()}>
          Print
        </button>
      </div>
    </header>
    <div className="stack">
      {TOPICS.map((topic) => (
        <section key={topic.id} className="card">
          <h2>{topic.title}</h2>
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
      ))}
    </div>
  </>
);
