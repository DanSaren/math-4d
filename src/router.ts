import { useSyncExternalStore } from 'react';

/** Hash routes work on any static host, without server rules. "#/lesson/taylor" → ['lesson', 'taylor']. */
export type Route = { path: string[]; query: URLSearchParams };

const read = (): string => location.hash.replace(/^#\/?/, '');
const subscribe = (listener: () => void) => {
  addEventListener('hashchange', listener);
  return () => removeEventListener('hashchange', listener);
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, read);
  const [path = '', query = ''] = hash.split('?');
  return { path: path.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(query) };
}

export const link = {
  home: '#/',
  topic: (id: string) => `#/topic/${id}`,
  lesson: (id: string) => `#/lesson/${id}`,
  practice: (skill?: string) => (skill ? `#/practice/${skill}` : '#/practice'),
  exercises: (sheet?: number) => (sheet ? `#/exercises/${sheet}` : '#/exercises'),
  exam: '#/exam',
  figure: (id?: string) => (id ? `#/figures/${id}` : '#/figures'),
  formulas: '#/formulas',
  errata: '#/errata',
};
