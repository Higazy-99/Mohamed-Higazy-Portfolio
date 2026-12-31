/* Mobile-first helpers shared by the five case studies.
   Everything here only changes the page at 760px and below; the desktop layout stays as it was. */
import { useState, useSyncExternalStore, type ElementType, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import './mobile-case.css';
import { useT } from './lang';

export const MOBILE_QUERY = '(max-width: 760px)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** True on phones. The prerendered HTML and the first client render use the desktop layout. */
export function useMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE_QUERY).matches, () => false);
}

export type SummaryItem = { label: string; text: string };

/** Pattern 1: the problem, the work and the outcome in one card under the lead. Shown on phones only. */
export function CaseSummary({ items }: { items: SummaryItem[] }) {
  const t = useT();
  return (
    <dl className="m-summary" aria-label={t('Case study summary', 'ملخص دراسة الحالة')}>
      {items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
    </dl>
  );
}

/** Pattern 3: turns each item of a list into an accordion row on phones.
    On larger screens the heading stays a plain heading and every body stays open. */
export function useFoldList(prefix: string) {
  const mobile = useMobile();
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set());
  const toggle = (i: number) => setOpen((prev) => {
    const next = new Set(prev);
    if (next.has(i)) next.delete(i); else next.add(i);
    return next;
  });
  const bodyId = (i: number) => `${prefix}-fold-${i}`;
  return {
    head(i: number, children: ReactNode, As: ElementType = 'h3', className?: string) {
      if (!mobile) return <As className={className}>{children}</As>;
      const expanded = open.has(i);
      return (
        <As className={className ? `fold-h ${className}` : 'fold-h'}>
          <button type="button" className="fold-btn" aria-expanded={expanded} aria-controls={bodyId(i)} onClick={() => toggle(i)}>
            <span>{children}</span>
            <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </As>
      );
    },
    body(i: number) {
      return { id: bodyId(i), className: 'fold-body', hidden: mobile && !open.has(i) ? true : undefined };
    },
  };
}
