import { useLang } from '../lang';

export default function Arrow() {
  const ar = useLang() === 'ar';
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={ar ? 'M14 14 4 4M12 4H4v8' : 'M4 14 14 4M6 4h8v8'}/></svg>;
}
