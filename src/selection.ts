import projects from './projects.json';

export const WIJHA_PATH = '/work/wijha';
export const FANID_PATH = '/work/fan-id';
export const FILM_PATH = '/work/film-saudi';
export const STC_PATH = '/work/stc-inspector';
export const BOOKFAIR_PATH = '/work/smart-book-fair';

export const highlights = [
  { path: STC_PATH, title: 'STC Inspector', detail: 'Field inspection MVP' },
  { path: FANID_PATH, title: 'Fan-ID', detail: 'AFC Asian Cup' },
  { path: FILM_PATH, title: 'Film Saudi', detail: 'Platform UX audit' },
  { path: WIJHA_PATH, title: 'Wijha', detail: 'AI dispatch concept' },
  { path: BOOKFAIR_PATH, title: 'Smart Book Fair', detail: 'Visitor experience' },
].map(item => {
  const project = projects.find(project => project.url === item.path)!;
  return { ...item, project };
});
