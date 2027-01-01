import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import './stc-desk-research.css';
import { useLang } from './lang';
import { useDrawing, type Part } from './useDrawing';

/* Desk research, inside 01 · Context of the STC Inspector case.
   A line drawing: the five problems the concept's research found, on the hotel's side and the inspector's side,
   all lead into one central system, and the MVP started from there with the inspector app.
   It draws itself once in that order; the words are there from the start.
   Everything is real text on a CSS grid. Only the connecting lines are measured, and they are decoration.
   The lines are measured from where the boxes really sit, so right to left needs no mirroring. */

type Answer = { title: string; text: string; reads: string };

/** What the concept planned for each side. The drawing shows the centre; the rest sits in the fold so nothing is lost. */
export const deskAnswers = {
  en: {
    hotelPhase: 'Hotel tools, left for a later phase',
    inspectorPhase: 'Where the MVP started',
    hotel: [
      { title: 'A self-assessment with a score', text: 'The concept let hotels find and fix issues before the visit.', reads: 'For operational disruptions and low compliance rates' },
      { title: 'Staff training and an offline document center', text: 'With current regulations, guidelines and best practices.', reads: 'For outdated information' },
    ] as Answer[],
    inspector: [
      { title: 'A mobile app for inspectors', text: 'To record findings, upload evidence and submit reports.', reads: 'For manual inspection processes' },
      { title: 'One central system', text: 'For all the compliance data.', reads: 'For fragmented documentation' },
    ] as Answer[],
  },
  ar: {
    hotelPhase: 'أدوات الفنادق، مؤجّلة إلى مرحلة لاحقة',
    inspectorPhase: 'من هنا بدأ المنتج الأولي',
    hotel: [
      { title: 'تقييم ذاتي بنتيجة', text: 'أتاح المفهوم للفنادق اكتشاف المشكلات ومعالجتها قبل الزيارة.', reads: 'لتعطّل سير العمل وانخفاض معدلات الالتزام' },
      { title: 'تدريب الموظفين ومركز وثائق يعمل دون اتصال', text: 'يضم الأنظمة والإرشادات وأفضل الممارسات المحدّثة.', reads: 'لقِدم المعلومات' },
    ] as Answer[],
    inspector: [
      { title: 'تطبيق جوال للمفتّشين', text: 'لتسجيل النتائج، ورفع الأدلة، وإرسال التقارير.', reads: 'لإجراءات التفتيش اليدوية' },
      { title: 'نظام مركزي واحد', text: 'لجميع بيانات الالتزام.', reads: 'للتوثيق المتفرّق' },
    ] as Answer[],
  },
};

/** The two groups of answers, for the fold. */
export function DeskAnswers() {
  const t = deskAnswers[useLang() === 'ar' ? 'ar' : 'en'];
  const group = (phase: string, items: Answer[], lit: boolean) => (
    <div className={`dr-plan-group${lit ? ' is-lit' : ''}`}>
      <p className="dr-plan-phase">{phase}</p>
      <ul>
        {items.map((a) => (
          <li key={a.title}><small>{a.reads}</small><h4>{a.title}</h4><p>{a.text}</p></li>
        ))}
      </ul>
    </div>
  );
  return <div className="dr-plan">{group(t.inspectorPhase, t.inspector, true)}{group(t.hotelPhase, t.hotel, false)}</div>;
}

export type Line = { d: string; lit: boolean };
const n = (v: number) => Math.round(v * 10) / 10;

/** Redraws the connecting lines whenever the drawing changes size, an image loads or its fonts arrive. */
export function useLines(ref: RefObject<HTMLElement | null>, measure: (root: HTMLElement) => Line[]) {
  const [lines, setLines] = useState<Line[]>([]);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let alive = true;
    const draw = () => {
      if (!alive) return;
      const next = measure(root);
      setLines((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    const imgs = Array.from(root.querySelectorAll('img'));
    imgs.forEach((img) => img.addEventListener('load', draw));
    document.fonts?.addEventListener('loadingdone', draw);
    draw();
    return () => {
      alive = false;
      observer.disconnect();
      imgs.forEach((img) => img.removeEventListener('load', draw));
      document.fonts?.removeEventListener('loadingdone', draw);
    };
  }, [ref, measure]);
  return lines;
}

function measureStc(root: HTMLElement): Line[] {
  const box = root.getBoundingClientRect();
  const hub = root.querySelector('.cv-hub-dot')!.getBoundingClientRect();
  const cx = hub.left + hub.width / 2 - box.left;
  const cy = hub.top + hub.height / 2 - box.top;
  const r = hub.width / 2;
  const ring = parseFloat(getComputedStyle(root).getPropertyValue('--cv-ring')) || 0;
  const stacked = getComputedStyle(root).getPropertyValue('--cv-stacked').trim() === '1';
  const out: Line[] = [];
  root.querySelectorAll<HTMLElement>('.cv-item').forEach((item) => {
    const lit = item.classList.contains('is-lit');
    const dot = item.querySelector('.cv-dot')!.getBoundingClientRect();
    const x0 = dot.left + dot.width / 2 - box.left;
    const y0 = dot.top + dot.height / 2 - box.top;
    if (!stacked) {
      // across: every line meets the hub's near edge, level with its centre
      const x1 = x0 < cx ? cx - r - ring : cx + r + ring;
      const m = (x0 + x1) / 2;
      out.push({ lit, d: `M${n(x0)} ${n(y0)}C${n(m)} ${n(y0)} ${n(m)} ${n(cy)} ${n(x1)} ${n(cy)}` });
      return;
    }
    // down: the hotel's lines meet at the top of the hub, the inspector's come in from its sides
    if (!lit) {
      const y1 = cy - r;
      out.push({ lit, d: `M${n(x0)} ${n(y0)}C${n(x0)} ${n(y0 + (y1 - y0) * 0.34)} ${n(cx)} ${n(y0 + (y1 - y0) * 0.19)} ${n(cx)} ${n(y1)}` });
      return;
    }
    const side = x0 < cx ? -1 : 1;
    const x1 = cx + side * r * Math.cos(Math.PI / 5);
    const y1 = cy - r * Math.sin(Math.PI / 5);
    out.push({ lit, d: `M${n(x0)} ${n(y0)}C${n(x0)} ${n(y1)} ${n(x1 + side * Math.min(40, Math.abs(x0 - x1) * 0.5))} ${n(y1)} ${n(x1)} ${n(y1)}` });
  });
  return out;
}

const copy = {
  en: {
    kind: 'Desk research', from: 'From team reports, the client, and similar platforms', title: 'Five problems, on both sides of the inspection',
    hotelSide: 'The hotel’s side', inspectorSide: 'The inspector’s side',
    hotel: [['Operational disruptions', 'during inspections'], ['Low compliance rates', 'due to lack of understanding'], ['Outdated information', '']],
    inspector: [['Manual inspection processes', ''], ['Fragmented documentation', '']],
    hub: 'One central system', hubReads: 'The concept’s answer to all five: ',
    found: 'Found in the research', answer: 'The concept’s answer', mvp: 'The MVP started with the inspector',
    alt: 'The inspector app’s inspection form for a hotel: overview tab with facility details, checkboxes and a photo upload, with Report violation and Next buttons.',
  },
  ar: {
    kind: 'بحث مكتبي', from: 'من تقارير الفرق، وما ذكره العميل، والمنصات المشابهة', title: 'خمس مشكلات على جانبي عملية التفتيش',
    hotelSide: 'جانب الفندق', inspectorSide: 'جانب المفتّش',
    hotel: [['تعطّل سير العمل', 'أثناء التفتيش'], ['انخفاض معدلات الالتزام', 'بسبب ضعف فهم المتطلبات'], ['قِدم المعلومات', '']],
    inspector: [['إجراءات التفتيش اليدوية', ''], ['التوثيق المتفرّق', '']],
    hub: 'نظام مركزي واحد', hubReads: 'ما قدّمه المفهوم للمشكلات الخمس: ',
    found: 'ما كشفه البحث', answer: 'ما قدّمه المفهوم', mvp: 'بدأ المنتج الأولي بالمفتّش',
    alt: 'نموذج التفتيش في تطبيق المفتّش لأحد الفنادق: تبويب النظرة العامة ببيانات المنشأة، وخانات الاختيار، ورفع الصور، مع زرّي الإبلاغ عن مخالفة والتالي.',
  },
};

/* Problems, then the system, then the app. Across, the whole drawing fits a screen, so it starts when the centre is well in view.
   Stacked it is taller than a phone, so each part waits until it is reached. */
function stcParts(root: Element): Part[] {
  const stacked = getComputedStyle(root).getPropertyValue('--cv-stacked').trim() === '1';
  const el = (selector: string) => () => root.querySelector(selector);
  return [
    { name: 'hotel', at: el(stacked ? '.is-hotel .cv-dot' : '.cv-hub-dot'), line: stacked ? 0.62 : 0.72, gap: 0 },
    { name: 'inspector', at: el('.is-inspector .cv-dot'), line: stacked ? 0.72 : 1, gap: 380 },
    { name: 'hub', at: el('.cv-hub-dot'), line: stacked ? 0.82 : 1, gap: 800 },
    { name: 'arrow', at: el('.cv-arrow'), line: stacked ? 0.88 : 1, gap: 320 },
    { name: 'app', at: el(stacked ? '.cv-cap-mvp' : '.cv-screen'), line: stacked ? 0.88 : 1, gap: 260 },
  ];
}

export default function StcDeskResearch({ children }: { children?: ReactNode }) {
  const ar = useLang() === 'ar';
  const t = copy[ar ? 'ar' : 'en'];
  const ref = useRef<HTMLDivElement>(null);
  const lines = useLines(ref, measureStc);
  useDrawing(ref, stcParts);

  const item = ([main, sub]: string[], lit: boolean) => (
    <li key={main} className={`cv-item${lit ? ' is-lit' : ''}`}>
      <span className="cv-text"><b>{main}</b>{sub && <span className="cv-sub"> {sub}</span>}</span>
      <span className="cv-dot" aria-hidden="true" />
    </li>
  );

  return (
    <div className="dr">
      <div className="dr-top" data-reveal>
        <p className="dr-kind">{t.kind}</p>
        <p className="dr-from">{t.from}</p>
        <h3>{t.title}</h3>
      </div>
      <div className="cv" ref={ref}>
        <div className="cv-group is-hotel">
          <h4>{t.hotelSide}</h4>
          <ul>{t.hotel.map((p) => item(p, false))}</ul>
        </div>
        <div className="cv-group is-inspector">
          <h4>{t.inspectorSide}</h4>
          <ul>{t.inspector.map((p) => item(p, true))}</ul>
        </div>
        <p className="cv-cap cv-cap-found">{t.found}</p>
        <div className="cv-hub">
          <span className="cv-hub-dot"><span className="sr-only">{t.hubReads}</span>{t.hub}</span>
        </div>
        <p className="cv-cap cv-cap-answer">{t.answer}</p>
        <svg className="cv-arrow" viewBox="0 0 130 24" aria-hidden="true" focusable="false"><path d="M1 12H127M115 3L127 12L115 21" /></svg>
        <p className="cv-cap cv-cap-mvp">{t.mvp}</p>
        <figure className="cv-screen"><img src="/case/stc-inspector/m-inspection.webp" alt={t.alt} loading="lazy" width="616" height="1333" /></figure>
        <svg className="cv-lines" aria-hidden="true" focusable="false">
          {lines.map((l) => <path key={l.d} d={l.d} pathLength={1} className={l.lit ? 'is-lit' : undefined} />)}
        </svg>
      </div>
      {children && <div className="dr-end" data-reveal>{children}</div>}
    </div>
  );
}
