import { useState } from 'react';
import { Dots } from '../components/Progress.tsx';
import { QuestionCard } from '../components/QuestionCard.tsx';
import { GENERATORS, generatorsOf } from '../content/questions/index.ts';
import { findLesson, TOPICS } from '../content/topics/index.ts';
import type { Generator } from '../content/types.ts';
import { link } from '../router.ts';
import { EXAM_SKILLS, pickSkill } from '../state/advice.ts';
import { useProgress } from '../state/progress.ts';

export function PracticeOverview() {
  const progress = useProgress();
  return (
    <>
      <header className="page-head">
        <h1>Practice</h1>
        <p className="muted">
          Every question has new numbers each time. The dots show your last five answers. A skill counts as mastered when your latest
          answers, at least three, are all right.
        </p>
        <div className="row" style={{ marginTop: '0.6rem' }}>
          <a className="button primary" href={link.practice('mixed')}>
            Mixed practice, weakest first
          </a>
        </div>
      </header>
      <div className="stack">
        {TOPICS.map((topic) => (
          <section key={topic.id} className="card">
            <div className="row spread">
              <h2>{topic.title}</h2>
              <a href={`${link.practice('mixed')}?topic=${topic.id}`}>Practise all</a>
            </div>
            <div className="skill-list">
              {generatorsOf(topic.id).map((g) => (
                <a key={g.id} href={link.practice(g.id)}>
                  <span>
                    {g.title} {g.extra && <span className="tag">Textbook only</span>}
                  </span>
                  <Dots record={progress.skills[g.id]} />
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

const LEVELS = { 1: 'Basic', 2: 'Medium', 3: 'Exam level' } as const;

function SkillInfo({ skill }: { skill: Generator }) {
  const progress = useProgress();
  return (
    <p className="row small muted">
      <Dots record={progress.skills[skill.id]} />
      <span>{LEVELS[skill.level]}</span>
      <span>About {skill.minutes} min on an exam</span>
      <a href={link.lesson(skill.lesson)}>Lesson: {findLesson(skill.lesson)?.lesson.title}</a>
    </p>
  );
}

export const PracticeSkill = ({ skill }: { skill: Generator }) => (
  <>
    <header className="page-head">
      <p className="crumbs">
        <a href={link.practice()}>Practice</a>
      </p>
      <h1>{skill.title}</h1>
      <SkillInfo skill={skill} />
    </header>
    <QuestionCard id={skill.id} heading={false} />
  </>
);

/** Draws one skill after another. With a topic, only from that topic. */
export function MixedPractice({ topicId }: { topicId: string | null }) {
  const progress = useProgress();
  const topic = TOPICS.find((t) => t.id === topicId);
  const among = topic ? GENERATORS.filter((g) => g.topic === topic.id) : EXAM_SKILLS;
  const [skill, setSkill] = useState(() => pickSkill(progress, among));
  const [round, setRound] = useState(0);
  return (
    <>
      <header className="page-head">
        <p className="crumbs">
          <a href={link.practice()}>Practice</a>
        </p>
        <h1>{topic ? topic.title : 'Mixed practice'}</h1>
        <p className="muted">Skills you have not mastered come up more often.</p>
        <SkillInfo skill={skill} />
      </header>
      <QuestionCard
        key={round}
        id={skill.id}
        onNext={() => {
          setSkill(pickSkill(progress, among, skill.id));
          setRound(round + 1);
        }}
      />
    </>
  );
}
