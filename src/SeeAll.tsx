import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { useT } from './lang';

/* Keeps a long table, map or list collapsed until the reader asks for it. The summary around it stays visible. */
export function SeeAll({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const t = useT();
  return (
    <div className="see-all">
      <button type="button" className="see-all-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} data-magnetic>
        {open ? t('Show less', 'عرض أقل') : label}
        <ChevronDown size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <div id={id} className="see-all-body" hidden={!open}>{children}</div>
    </div>
  );
}
