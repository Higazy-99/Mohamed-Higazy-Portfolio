import { useEffect, useRef, useState, type ReactNode } from 'react';
import './stc-desk-research.css';
import { useLang } from './lang';

/* Desk research, inside 01 · Context of the STC Inspector case.
   The page holds the problems in the words of the concept's own research; beside it (under it below 1201px) is what the concept did about them.
   The text sits on a CSS grid. Only the connector lines are measured, and they are decoration. */

type Phrase = 'disruptions' | 'compliance' | 'information' | 'manual' | 'documentation';
type Answer = { title: string; text: string; to: Phrase[]; reads: string };

const hotelAnswers: Answer[] = [
  { title: 'A self-assessment with a score', text: 'The concept let hotels find and fix issues before the visit.', to: ['disruptions', 'compliance'], reads: 'For operational disruptions and low compliance rates: ' },
  { title: 'Staff training and an offline document center', text: 'With current regulations, guidelines and best practices.', to: ['information'], reads: 'For outdated information: ' },
];

const inspectorAnswers: Answer[] = [
  { title: 'A mobile app for inspectors', text: 'To record findings, upload evidence and submit reports.', to: ['manual'], reads: 'For manual inspection processes: ' },
  { title: 'One central system', text: 'For all the compliance data.', to: ['documentation'], reads: 'For fragmented documentation: ' },
];

const hotelAnswersAr: Answer[] = [
  { title: 'تقييم ذاتي بنتيجة', text: 'أتاح المفهوم للفنادق اكتشاف المشكلات ومعالجتها قبل الزيارة.', to: ['disruptions', 'compliance'], reads: 'لتعطّل سير العمل وانخفاض معدلات الالتزام: ' },
  { title: 'تدريب الموظفين ومركز وثائق يعمل دون اتصال', text: 'يضم الأنظمة والإرشادات وأفضل الممارسات المحدّثة.', to: ['information'], reads: 'لقِدم المعلومات: ' },
];

const inspectorAnswersAr: Answer[] = [
  { title: 'تطبيق جوال للمفتّشين', text: 'لتسجيل النتائج، ورفع الأدلة، وإرسال التقارير.', to: ['manual'], reads: 'لإجراءات التفتيش اليدوية: ' },
  { title: 'نظام مركزي واحد', text: 'لجميع بيانات الالتزام.', to: ['documentation'], reads: 'للتوثيق المتفرّق: ' },
];

const Mark = ({ id, children }: { id: Phrase; children: string }) => <mark data-phrase={id}>{children}</mark>;

const Answers = ({ phase, items }: { phase: string; items: Answer[] }) => (
  <div className="dr-answers">
    <p className="dr-phase">{phase}</p>
    <ul>
      {items.map((item) => (
        <li key={item.title} data-to={item.to.join(' ')}>
          <h5><span className="sr-only">{item.reads}</span>{item.title}</h5>
          <p>{item.text}</p>
        </li>
      ))}
    </ul>
  </div>
);

/** Lines from each marked phrase to its answer. Two columns: out of the page to the right. Stacked: down the left margin. */
function measure(map: HTMLElement): string[] {
  const box = map.getBoundingClientRect();
  // right to left: the same lines are measured from the right edge, and the drawing is mirrored
  const rtl = getComputedStyle(map).direction === 'rtl';
  const L = (r: DOMRect) => (rtl ? box.right - r.right : r.left - box.left);
  const R = (r: DOMRect) => (rtl ? box.right - r.left : r.right - box.left);
  const stacked = getComputedStyle(map).getPropertyValue('--dr-stacked').trim() === '1';
  const n = (value: number) => Math.round(value * 10) / 10;
  const paths: string[] = [];
  map.querySelectorAll<HTMLElement>('.dr-side').forEach((side) => {
    const items = Array.from(side.querySelectorAll<HTMLElement>('li[data-to]'))
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    items.forEach((item, order) => {
      const title = item.querySelector('h5')!;
      const titleBox = title.getBoundingClientRect();
      const line = parseFloat(getComputedStyle(title).lineHeight);
      const endY = titleBox.top - box.top + line / 2;
      const endX = L(titleBox) - (stacked ? 4 : 16);
      item.dataset.to!.split(' ').forEach((id) => {
        const mark = side.querySelector(`mark[data-phrase="${id}"]`)!.getBoundingClientRect();
        const y = mark.top - box.top + mark.height / 2;
        const gap = endY - y;
        if (stacked) {
          // the first answer takes the inner lane, so the lines never cross
          const x = L(titleBox) - (order === 0 ? 12 : 22);
          paths.push(`M${n(L(mark) + 2)} ${n(y)}H${n(x + 6)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + 6)}V${n(endY - 6)}Q${n(x)} ${n(endY)} ${n(x + 6)} ${n(endY)}H${n(endX)}`);
          return;
        }
        const startX = R(mark) + 4;
        if (Math.abs(gap) < 6) {
          paths.push(`M${n(startX)} ${n(y)}H${n(endX)}`);
          return;
        }
        const x = box.width / 2 + 26;
        const turn = 9 * Math.sign(gap);
        paths.push(`M${n(startX)} ${n(y)}H${n(x - 9)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + turn)}V${n(endY - turn)}Q${n(x)} ${n(endY)} ${n(x + 9)} ${n(endY)}H${n(endX)}`);
      });
    });
  });
  return paths;
}

export default function StcDeskResearch({ children }: { children?: ReactNode }) {
  const ar = useLang() === 'ar';
  const mapRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let alive = true;
    const draw = () => {
      if (!alive) return;
      const next = measure(map);
      setLines((prev) => (prev.join() === next.join() ? prev : next));
    };
    const observer = new ResizeObserver(draw);
    observer.observe(map);
    // the serif can arrive after the first draw and change the width of the marks without resizing the map
    document.fonts?.addEventListener('loadingdone', draw);
    return () => { alive = false; observer.disconnect(); document.fonts?.removeEventListener('loadingdone', draw); };
  }, []);

  return (
    <div className="dr">
      <div className="dr-top" data-reveal>
        <p className="dr-kind">{ar ? 'بحث مكتبي' : 'Desk research'}</p>
        <p className="dr-from">{ar ? 'من تقارير الفرق، وما ذكره العميل، والمنصات المشابهة' : 'From team reports, the client, and similar platforms'}</p>
        <h3>{ar ? 'خمس مشكلات على جانبي عملية التفتيش' : 'Five problems, on both sides of the inspection'}</h3>
      </div>
      <div className="dr-map" ref={mapRef} data-reveal>
        <div className="dr-side is-hotel">
          <div className="dr-page">
            <h4>{ar ? 'جانب الفندق' : 'The hotel’s side'}</h4>
            {ar ? <>
            <p>
              <span className="dr-ln"><Mark id="disruptions">تعطّل سير العمل</Mark></span>{' '}
              <span className="dr-ln">أثناء التفتيش.</span>
            </p>
            <p>
              <span className="dr-ln"><Mark id="compliance">انخفاض معدلات الالتزام،</Mark></span>{' '}
              <span className="dr-ln">بسبب ضعف فهم المتطلبات،</span>{' '}
              <br className="dr-br" />
              <span className="dr-ln"><Mark id="information">وقِدم المعلومات،</Mark></span>{' '}
              <span className="dr-ln">ومحدودية الموارد.</span>
            </p>
            </> : <>
            <p>
              <span className="dr-ln"><Mark id="disruptions">Operational disruptions</Mark></span>{' '}
              <span className="dr-ln">during inspections.</span>
            </p>
            <p>
              <span className="dr-ln"><Mark id="compliance">Low compliance rates</Mark></span>{' '}
              <span className="dr-ln">due to lack of understanding,</span>{' '}
              <br className="dr-br" />
              <span className="dr-ln"><Mark id="information">outdated information,</Mark></span>{' '}
              <span className="dr-ln">and resource constraints.</span>
            </p>
            </>}
          </div>
          <Answers phase={ar ? 'أدوات الفنادق، مؤجّلة إلى مرحلة لاحقة' : 'Hotel tools, left for a later phase'} items={ar ? hotelAnswersAr : hotelAnswers} />
        </div>
        <div className="dr-side is-inspector">
          <div className="dr-page">
            <h4>{ar ? 'جانب المفتّش' : 'The inspector’s side'}</h4>
            {ar ? <p>
              <span className="dr-ln"><Mark id="manual">إجراءات التفتيش اليدوية،</Mark></span>{' '}
              <br className="dr-br" />
              <span className="dr-ln"><Mark id="documentation">والتوثيق المتفرّق،</Mark></span>{' '}
              <span className="dr-ln">وتكرار الجهد،</span>{' '}
              <span className="dr-ln">كلها تسبّب التأخير وضعف الكفاءة.</span>
            </p> : <p>
              <span className="dr-ln"><Mark id="manual">Manual inspection processes,</Mark></span>{' '}
              <br className="dr-br" />
              <span className="dr-ln"><Mark id="documentation">fragmented documentation,</Mark></span>{' '}
              <span className="dr-ln">and redundant efforts cause delays</span>{' '}
              <span className="dr-ln">and inefficiencies.</span>
            </p>}
          </div>
          <Answers phase={ar ? 'من هنا بدأ المنتج الأولي' : 'Where the MVP started'} items={ar ? inspectorAnswersAr : inspectorAnswers} />
        </div>
        <svg className="dr-lines" aria-hidden="true" focusable="false" style={ar ? { transform: 'scaleX(-1)' } : undefined}>
          {lines.map((d) => <path key={d} d={d} />)}
        </svg>
      </div>
      {children && <div className="dr-end" data-reveal>{children}</div>}
    </div>
  );
}
