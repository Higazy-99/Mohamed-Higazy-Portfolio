import { useRef } from 'react';
import { useLang } from './lang';
import { useLines, type Line } from './StcDeskResearch';
import { useDrawing, type Part } from './useDrawing';
import './book-fair-fan.css';

/* Smart Book Fair, 02 · My role, under the numbers: one QR at the entrance fans out to the five features,
   each with the problem it answers. It plays once: the code is read, then the features follow one by one. Real text on a CSS grid; only the lines are measured, and they are decoration. */

const copy = {
  en: {
    label: 'Five features, each with the problem it solves',
    features: 'Five features', problems: 'The problem each one solves', solves: 'Solves: ',
    qr: 'One QR at the entrance', qrReads: 'Everything starts from one QR at the entrance. ',
    rows: [
      ['Live map and AR wayfinding', 'Navigation difficulty'],
      ['Rewards system', 'Passive visitors'],
      ['Book signing', 'Crowding and queues'],
      ['Crowd management', 'Crowding and queues'],
      ['Micro-ratings and exit survey', 'Limited data for organizers'],
    ],
  },
  ar: {
    label: 'الميزات الخمس، ومع كل منها المشكلة التي تعالجها',
    features: 'الميزات الخمس', problems: 'المشكلة التي تعالجها', solves: 'تعالج: ',
    qr: 'رمز QR واحد عند المدخل', qrReads: 'يبدأ كل شيء من رمز QR واحد عند المدخل. ',
    rows: [
      ['الخريطة الحية والتوجيه بالواقع المعزّز', 'صعوبة التنقّل'],
      ['نظام المكافآت', 'زائر متفرّج'],
      ['توقيع الكتب', 'الازدحام والطوابير'],
      ['إدارة الحشود', 'الازدحام والطوابير'],
      ['التقييمات المصغّرة واستبيان الخروج', 'بيانات محدودة لدى المنظّمين'],
    ],
  },
};

function measureFan(root: HTMLElement): Line[] {
  const box = root.getBoundingClientRect();
  const hub = root.querySelector('.ff-hub-dot')!.getBoundingClientRect();
  const cx = hub.left + hub.width / 2 - box.left;
  const cy = hub.top + hub.height / 2 - box.top;
  const r = hub.width / 2;
  const n = (v: number) => Math.round(v * 10) / 10;
  return Array.from(root.querySelectorAll<HTMLElement>('.ff-dot')).map((dot) => {
    const d = dot.getBoundingClientRect();
    const x1 = d.left + d.width / 2 - box.left;
    const y1 = d.top + d.height / 2 - box.top;
    // out of the hub's near edge, level with its centre, then across to each feature
    const x0 = x1 < cx ? cx - r : cx + r;
    const m = x0 + (x1 - x0) * 0.42;
    return { lit: true, d: `M${n(x0)} ${n(cy)}C${n(m)} ${n(cy)} ${n(m)} ${n(y1)} ${n(x1)} ${n(y1)}` };
  });
}

/** A QR code drawn as an idea, not a working code. It reads the same in both languages. */
const Qr = () => {
  const cell = (x: number, y: number, w = 1, h = 1) => <rect key={`${x}-${y}-${w}`} x={x} y={y} width={w} height={h} />;
  const eyes = [[0, 0], [7, 0], [0, 7]].flatMap(([a, b]) => [
    cell(a, b, 4, 4),
    <rect key={`e${a}${b}`} x={a + 0.9} y={b + 0.9} width={2.2} height={2.2} className="ff-qr-gap" />,
    cell(a + 1.45, b + 1.45, 1.1, 1.1),
  ]);
  const bits = [[5, 0], [5, 2], [4.9, 5], [6, 4], [7, 5], [9, 5], [0, 5], [2, 5], [7, 7], [9, 8], [8, 9], [10, 10], [7, 10], [5, 7], [5, 9], [10, 7]].map(([a, b]) => cell(a, b));
  return <svg className="ff-qr" viewBox="0 0 11 11" aria-hidden="true" focusable="false">{eyes}{bits}</svg>;
};

/* The QR first, then the features from the top down. */
function fanParts(root: Element): Part[] {
  const rows = Array.from(root.querySelectorAll('.ff-list li'));
  return [
    { name: 'hub', at: () => root.querySelector('.ff-hub-dot'), line: 0.72, gap: 0 },
    ...rows.map((row, i) => ({ name: `row${i + 1}`, at: () => row, line: 1, gap: i ? 170 : 420 })),
  ];
}

export default function BookFairFan() {
  const t = copy[useLang() === 'ar' ? 'ar' : 'en'];
  const ref = useRef<HTMLDivElement>(null);
  const lines = useLines(ref, measureFan);
  useDrawing(ref, fanParts);
  return (
    <div className="ff" ref={ref}>
      <div className="ff-hub">
        <span className="ff-hub-dot"><Qr /></span>
        <p><span className="sr-only">{t.qrReads}</span><span aria-hidden="true">{t.qr}</span></p>
      </div>
      <div className="ff-head" aria-hidden="true"><span>{t.features}</span><span>{t.problems}</span></div>
      <ul className="ff-list" aria-label={t.label}>
        {t.rows.map(([feature, problem]) => (
          <li key={feature}>
            <span className="ff-dot" aria-hidden="true" />
            <b>{feature}</b>
            <i className="ff-rule" aria-hidden="true" />
            <span className="ff-prob"><span className="sr-only">{t.solves}</span>{problem}</span>
          </li>
        ))}
      </ul>
      <svg className="ff-lines" aria-hidden="true" focusable="false">
        {lines.map((l) => <path key={l.d} d={l.d} pathLength={1} />)}
      </svg>
    </div>
  );
}
