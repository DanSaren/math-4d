import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Boundary } from './components/Boundary.tsx';
import { Icon } from './components/icons.tsx';
import { SHEETS } from './content/course/index.ts';
import { GALLERY } from './content/gallery.ts';
import { GENERATORS } from './content/questions/index.ts';
import { findLesson, TOPICS } from './content/topics/index.ts';
import { Exam } from './pages/Exam.tsx';
import { Errata, Exercises, Sheet } from './pages/Exercises.tsx';
import { FigurePage, Figures } from './pages/Figures.tsx';
import { Formulas } from './pages/Formulas.tsx';
import { Home } from './pages/Home.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { MixedPractice, PracticeOverview, PracticeSkill } from './pages/Practice.tsx';
import { TopicPage } from './pages/TopicPage.tsx';
import { link, type Route, useRoute } from './router.ts';
import { useTheme } from './state/theme.ts';

type Page = { title: string /** The link in the menu that belongs to this page. */; menu: string; body: ReactNode };

function resolve({ path: [section, id], query }: Route): Page {
  switch (section) {
    case undefined:
      return { title: 'Overview', menu: link.home, body: <Home /> };
    case 'topic': {
      const topic = TOPICS.find((t) => t.id === id);
      if (topic) return { title: topic.title, menu: link.topic(topic.id), body: <TopicPage topic={topic} /> };
      break;
    }
    case 'lesson': {
      const place = findLesson(id ?? '');
      if (place) return { title: place.lesson.title, menu: link.topic(place.topic.id), body: <LessonPage key={id} place={place} /> };
      break;
    }
    case 'practice': {
      if (!id) return { title: 'Practice', menu: link.practice(), body: <PracticeOverview /> };
      const topicId = query.get('topic');
      if (id === 'mixed')
        return { title: 'Mixed practice', menu: link.practice(), body: <MixedPractice key={topicId} topicId={topicId} /> };
      const skill = GENERATORS.find((g) => g.id === id);
      if (skill) return { title: skill.title, menu: link.practice(), body: <PracticeSkill skill={skill} /> };
      break;
    }
    case 'exercises': {
      if (!id) return { title: 'Exercise sheets', menu: link.exercises(), body: <Exercises /> };
      const sheet = Number(id);
      if (SHEETS.includes(sheet)) return { title: `Sheet ${sheet}`, menu: link.exercises(), body: <Sheet key={sheet} sheet={sheet} /> };
      break;
    }
    case 'figures': {
      if (!id) return { title: 'Figures', menu: link.figure(), body: <Figures /> };
      const exhibit = GALLERY.find((e) => e.visual.id === id);
      if (exhibit) return { title: exhibit.title, menu: link.figure(), body: <FigurePage key={id} exhibit={exhibit} /> };
      break;
    }
    case 'exam':
      return { title: 'Mock exam', menu: link.exam, body: <Exam /> };
    case 'formulas':
      return { title: 'Formula sheet', menu: link.formulas, body: <Formulas /> };
    case 'errata':
      return { title: 'Mistakes in the solution sheets', menu: link.errata, body: <Errata /> };
  }
  return {
    title: 'Page not found',
    menu: '',
    body: (
      <header className="page-head">
        <h1>This page does not exist</h1>
        <p>
          <a href={link.home}>Go to the overview</a>
        </p>
      </header>
    ),
  };
}

const MENU = [
  {
    title: 'Study',
    items: [
      { href: link.home, name: 'Overview' },
      { href: link.practice(), name: 'Practice' },
      { href: link.exam, name: 'Mock exam' },
    ],
  },
  { title: 'Topics', items: TOPICS.map((t) => ({ href: link.topic(t.id), name: t.short })) },
  {
    title: 'Reference',
    items: [
      { href: link.exercises(), name: 'Exercise sheets' },
      { href: link.figure(), name: 'Figures' },
      { href: link.formulas, name: 'Formula sheet' },
      { href: link.errata, name: 'Mistakes in the sheets' },
    ],
  },
];

const Brand = () => (
  <a className="brand" href={link.home}>
    <img src="./icon.svg" alt="" />
    <span>
      Math 4D
      <small>TMA4135, NTNU</small>
    </span>
  </a>
);

export function App() {
  const route = useRoute();
  const page = resolve(route);
  const [open, setOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const main = useRef<HTMLElement>(null);
  const address = route.path.join('/') + route.query;
  const first = useRef(true);

  // A new page starts at the top, and is announced to screen readers.
  useEffect(() => {
    setOpen(false);
    if (first.current) {
      first.current = false;
      return;
    }
    scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [address]);
  useEffect(() => {
    document.title = `${page.title} · Math 4D`;
  }, [page.title]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  }, [open]);

  return (
    <div className="shell">
      <div className="topbar">
        <Brand />
        <button type="button" className="button icon" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Icon name="menu" />
        </button>
      </div>
      {open && <button type="button" className="scrim" aria-label="Close the menu" onClick={() => setOpen(false)} />}
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <Brand />
        {MENU.map((group) => (
          <nav key={group.title} className="nav" aria-label={group.title}>
            <h2>{group.title}</h2>
            {group.items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={item.href === page.menu ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <span>{item.name}</span>
              </a>
            ))}
          </nav>
        ))}
        <footer>
          <button type="button" className="button quiet" onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </footer>
      </aside>
      <main ref={main} tabIndex={-1}>
        <Boundary key={address} what="page">
          {page.body}
        </Boundary>
      </main>
    </div>
  );
}
