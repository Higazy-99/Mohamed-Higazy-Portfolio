import { useLang } from './lang';

/* Marks a screenshot of an Arabic, right-to-left interface, so "in Arabic and English" has visible evidence. */
export function RtlTag() {
  const ar = useLang() === 'ar';
  return <span className="rtl-tag">{ar ? 'واجهة عربية' : 'Arabic RTL screen'}</span>;
}
