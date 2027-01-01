import { createContext, useContext } from 'react';

/* The site in English or Arabic. English pages keep their addresses; each Arabic page sits under /ar (/ar, /ar/work/<slug>). */
export type Lang = 'en' | 'ar';
export const LangContext = createContext<Lang>('en');
export const useLang = () => useContext(LangContext);
/** Picks the English or the Arabic text for the current language. */
export const useT = () => {
  const lang = useLang();
  return <T,>(en: T, ar: T): T => (lang === 'ar' ? ar : en);
};
/** The switch, given to the hero, the floating bar, the menu and the case bar: the same page in the other language. */
export const SwitchContext = createContext<() => void>(() => {});
export const useSwitch = () => useContext(SwitchContext);

const clean = (path: string) => path.replace(/\/+$/, '') || '/';
/** The language an address is in. */
export const langOf = (pathname: string): Lang => (/^\/ar(\/|$)/.test(clean(pathname)) ? 'ar' : 'en');
/** The page an address shows, without its language: /ar/work/wijha and /work/wijha are both /work/wijha. */
export const basePath = (pathname: string) => {
  const path = clean(pathname);
  return path === '/ar' ? '/' : path.startsWith('/ar/') ? path.slice(3) : path;
};
/** The address of a page in a language. */
export const pageHref = (path: string, lang: Lang) => (lang === 'ar' ? (clean(path) === '/' ? '/ar' : `/ar${clean(path)}`) : clean(path));
/** A case study link in the reader's language. */
export const caseHref = (path: string, ar: boolean) => pageHref(path, ar ? 'ar' : 'en');
/** The page a link points to, without its language. */
export const linkPath = (a: HTMLAnchorElement) => basePath(a.pathname);
export const CV = '/cv.pdf?v=3';
/** A heading word drawn with a kashida: screen readers and search get the plain spelling. */
export const Kash = ({ show, say }: { show: string; say: string }) => <><span aria-hidden="true">{show}</span><span className="sr-only">{say}</span></>;
/** Short Arabic headings in the case studies that carry one kashida (same word, same place, on every page). */
const KASH: Record<string, string> = {
  'المشكلة': 'المشكـــلة', 'توثيق القرار': 'توثيق القـــرار', 'إظهار التقييم': 'إظهار التقييـــم', 'ضبط القواعد': 'ضبط القـــواعد',
  'إبقاء القرار للإنسان': 'إبقاء القرار للإنســـان', 'المفتّش': 'المفتّـــش', 'المسؤول': 'المســـؤول',
  'تحديد المهمة': 'تحديد المهـــمة', 'فحص الموقع': 'فحص الموقـــع', 'تأكيد الإرسال': 'تأكيد الإرســـال', 'متابعة النشاط': 'متابعة النشـــاط',
  'المشجّع المسافر': 'المشجّع المســـافر', 'نظام المكافآت': 'نظام المكـــافآت',
};
/** The heading with its kashida where it has one, plain otherwise. */
export const kash = (text: string) => KASH[text] ? <Kash show={KASH[text]} say={text}/> : text;
