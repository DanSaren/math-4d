import type { Block, Worked } from '../content/types.ts';
import { Visual } from '../visuals/index.tsx';
import { Icon } from './icons.tsx';
import { QuestionCard } from './QuestionCard.tsx';
import { Rich } from './Rich.tsx';
import { StepPlayer } from './StepPlayer.tsx';

export const WorkedExample = ({ worked }: { worked: Worked }) => (
  <section className="card stack">
    <div>
      <p className="small muted">Worked example</p>
      <h2>
        <Rich>{worked.title}</Rich>
      </h2>
    </div>
    <div>
      <Rich>{worked.problem}</Rich>
    </div>
    <StepPlayer steps={worked.steps} answer={worked.answer} />
  </section>
);

/** One block of a lesson. New kinds of blocks are added here and in content/types.ts. */
export function LessonBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case 'text':
      return (
        <div className="prose">
          <Rich>{block.body}</Rich>
        </div>
      );
    case 'formula':
      return (
        <section className="formula">
          <h3>
            <Rich>{block.title}</Rich>
          </h3>
          <div>
            <Rich>{block.body}</Rich>
          </div>
          {block.note && (
            <p className="small">
              <Rich>{block.note}</Rich>
            </p>
          )}
        </section>
      );
    case 'recipe':
      return (
        <section className="card recipe">
          <h2>
            <Rich>{block.title}</Rich>
          </h2>
          <ol>
            {block.steps.map((step) => (
              <li key={step}>
                <div>
                  <Rich>{step}</Rich>
                </div>
              </li>
            ))}
          </ol>
        </section>
      );
    case 'visual':
      return (
        <section className="card stack">
          <div>
            <h2>
              <Rich>{block.title}</Rich>
            </h2>
            <p className="muted">
              <Rich>{block.body}</Rich>
            </p>
          </div>
          <Visual spec={block.visual} />
        </section>
      );
    case 'example':
      return <WorkedExample worked={block.worked} />;
    case 'warning':
      return (
        <div className="warning">
          <Icon name="alert" />
          <div>
            <Rich>{block.body}</Rich>
          </div>
        </div>
      );
    case 'check':
      return <QuestionCard id={block.generator} />;
  }
}
