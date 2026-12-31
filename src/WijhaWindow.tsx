import { useRef, useState } from 'react';
import { LockKeyhole, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import './wijha-window.css';
import { useLang } from './lang';

const titlesAr: Record<string, string> = {
  'operations-view': 'نظرة على العمليات',
  'layer-configuration': 'ضبط الطبقات',
  'work-assignment': 'تكليف المهمة',
  'assignment-decision': 'قرار التكليف',
};

const screens = {
  'operations-view': ['Operations overview', 1800, 1455],
  'layer-configuration': ['Layer configuration', 1800, 1554],
  'work-assignment': ['Work assignment', 1800, 1688],
  'assignment-decision': ['Assignment decision', 1788, 2000],
} as const;

export type ScreenName = keyof typeof screens;
type Props = { file: ScreenName; alt?: string };

function Screen({ name, alt }: { name: ScreenName; alt: string }) {
  const [, width, height] = screens[name];
  const needsNavigation = name === 'operations-view' || name === 'assignment-decision';
  return <span className="wijha-screen" data-screen={name}>
    <img src={`/case/wijha/${name}.webp`} width={width} height={height} alt={alt} loading="lazy"/>
    {needsNavigation && <span aria-hidden="true" className="wijha-shell">
      <span className="wijha-header"/>
      <span className="wijha-sidebar"/>
      <span className="wijha-links"/>
      <span className="wijha-selected"/>
      <span className="wijha-chat"/>
    </span>}
  </span>;
}

export default function WijhaWindow({ file, alt }: Props) {
  const name = file;
  const ar = useLang() === 'ar';
  const [titleEn, width, height] = screens[name];
  const title = ar ? titlesAr[name] : titleEn;
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const description = alt || 'Wijha · ' + title;
  return <>
    <button type="button" className="wijha-window" aria-haspopup="dialog" aria-label={ar ? `تكبير ${title}` : `Enlarge ${title}`}
      style={{'--screen-ratio':width / height} as React.CSSProperties}
      onClick={() => dialog.current?.showModal()}>
      <span className="wijha-bar" aria-hidden="true">
        <span className="wijha-lights"><i/><i/><i/></span>
        <span className="wijha-address"><LockKeyhole/>Wijha <span>/</span> {title}</span>
        <Maximize2/>
      </span>
      <Screen name={name} alt={description}/>
    </button>
    <dialog className="wijha-viewer" aria-label={title} ref={dialog} onClose={() => setZoom(false)}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="wijha-actions">
        <strong>{title}</strong>
        <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? (ar ? 'ملاءمة العرض' : 'Fit to width') : (ar ? 'الحجم الفعلي' : 'Actual size')}>
          {zoom ? <ZoomOut/> : <ZoomIn/>}{zoom ? (ar ? 'ملاءمة' : 'Fit') : '100%'}
        </button>
        <button type="button" aria-label={ar ? 'إغلاق المعاينة' : 'Close preview'} onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div className="wijha-pan" tabIndex={0} dir="rtl" data-zoom={zoom}>
        <Screen name={name} alt={description}/>
      </div>
    </dialog>
  </>;
}
