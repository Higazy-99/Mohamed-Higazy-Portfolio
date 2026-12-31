import { lazy, Suspense, type ComponentType } from 'react';
import { WIJHA_PATH, FANID_PATH, FILM_PATH, STC_PATH, BOOKFAIR_PATH } from './selection';

/* The Arabic case studies load on their own, so English pages don't carry them.
   Each one is loaded before it is first shown (the prerender, a direct visit, the switch), so it renders at once
   and the prerendered HTML hydrates as it is. If one is ever shown before it has loaded, it fills in when ready. */
type Props = { onBack: () => void };
type Load = () => Promise<{ default: ComponentType<Props> }>;

function arabic(load: Load) {
  let Ready: ComponentType<Props> | null = null;
  let pending: Promise<void> | null = null;
  const preload = () => (pending ??= load().then(module => { Ready = module.default; }));
  const Lazy = lazy(load);
  const View = (props: Props) => (Ready ? <Ready {...props}/> : <Suspense fallback={null}><Lazy {...props}/></Suspense>);
  return { View, preload };
}

const cases: Record<string, ReturnType<typeof arabic>> = {
  [WIJHA_PATH]: arabic(() => import('./WijhaCaseAr')),
  [STC_PATH]: arabic(() => import('./StcInspectorCaseAr')),
  [FANID_PATH]: arabic(() => import('./FanIdCaseAr')),
  [FILM_PATH]: arabic(() => import('./FilmSaudiCaseAr')),
  [BOOKFAIR_PATH]: arabic(() => import('./BookFairCaseAr')),
};

export const ArabicCase = ({ path, onBack }: { path: string; onBack: () => void }) => {
  const one = cases[path] ?? cases[WIJHA_PATH];
  return <one.View onBack={onBack}/>;
};
/** Loads the Arabic version of one case study; resolves at once for any other page. */
export const preloadArabicCase = (path: string) => cases[path]?.preload() ?? Promise.resolve();
/** Loads them all: used before the prerender, and once an Arabic page has settled. */
export const preloadArabicCases = () => Promise.all(Object.values(cases).map(one => one.preload())).then(() => {});
