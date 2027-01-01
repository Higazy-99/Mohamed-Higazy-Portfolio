import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import './fanid-route.css';
import { useLang } from './lang';

/* The Arabic words for the same screens. */
const screensAr: Record<string, [string, string, string]> = {
  flight: ['حجز الرحلة', 'المسار والتواريخ ودرجة السفر في نموذج واحد.', 'نموذج رحلة من مطار لندن هيثرو إلى الرياض، مغادرة الجمعة 31 يناير وعودة الجمعة 7 فبراير، مع زر البحث عن رحلات'],
  eligibility: ['تأخّر التأشيرات', 'تُفحص الأهلية أولًا، قبل تقديم الطلب.', 'فحص أهلية تأشيرة الدخول، الخطوة 1 من 4، يسأل عن الجنسية والإقامة'],
  evisa: ['قبول التأشيرة الإلكترونية', 'زر واحد يفتح التأشيرة الإلكترونية في التطبيق.', 'تأكيد بقبول التأشيرة، مع زر My e-visa'],
  seats: ['الالتباس في التذاكر', 'تعرض كل منصّة سعرها وما تشمله.', 'خريطة الملعب بمقاعد ملوّنة، والمنصّات مدرجة بأسعارها وما تشمله كل منها'],
  ticket: ['اختناقات عند المداخل', 'رمز QR والبلوك والصف والمقعد في شاشة واحدة.', 'تذكرة مباراة السعودية واليابان برمز QR، والتاريخ، والبلوك B، والصف 15، والمقعد 33'],
  parking: ['وضوح اللوحات الإرشادية', 'أسهم على عرض الكاميرا تقود إلى موقف السيارات.', 'عرض كاميرا لموقف سيارات بأسهم على الأرض، والمسافة، ورقم الموقف'],
  assistant: ['الدعم في محادثة واحدة', 'خط المساعدة، والمفقودات، ومشكلات التذاكر.', 'مساعد الدعم باختصارات لخط المساعدة، والمفقودات، ومشكلات حجز التذاكر'],
};

/* Fan-ID, section 04: eight stages on one line, with the proof-of-concept screens on it.
   Wide pages: the line turns inside the page through three rows. Phones: it runs down the page. Both draw with the scroll.
   On wide pages the finished line is plain CSS borders; only when it can be drawn (scripts, motion allowed) does the measured one take its place. */

const BASE = '/case/fan-id';

type StageText = { name: string; feeling: string };
type Screen = {
  src: string; w: number; h: number; alt: string;
  title: string; note: string;
  /* Phones show only the part that matters: from and to, in the screen's own 375-wide pixels. */
  from: number; to: number;
  /* 'hang' hangs from the line, the rest stand on it. */
  hang?: boolean; seats?: boolean;
};

const screens = {
  flight: { src: 'journey-flight.webp', w: 750, h: 1624, from: 0, to: 552, title: 'Book the flight', note: 'Route, dates and cabin class sit in one form.', alt: 'Flight form from London Heathrow to Riyadh, leaving Friday 31 January and returning Friday 7 February, with a Find flights button' },
  eligibility: { src: 'journey-eligibility.webp', w: 750, h: 1624, from: 0, to: 366, title: 'Visa delays', note: 'Eligibility is checked first, before the application.', alt: 'Entry visa eligibility check, step 1 of 4, asking for nationality and residency' },
  evisa: { src: 'journey-evisa.webp', w: 750, h: 1624, from: 400, to: 812, hang: true, title: 'E-visa approved', note: 'One button opens the e\u2011visa in the app.', alt: 'Confirmation that the visa is approved, with a My e-visa button' },
  seats: { src: 'poc-4-seats.webp', w: 863, h: 2000, from: 0, to: 640, seats: true, title: 'Ticketing confusion', note: 'Every stand shows its price and what it includes.', alt: 'Stadium map with color-coded seats, and stands listed with their price and what each includes' },
  ticket: { src: 'journey-ticket.webp', w: 750, h: 1624, from: 0, to: 677, title: 'Entry bottlenecks', note: 'QR code, block, row and seat on one screen.', alt: 'Match ticket for Saudi Arabia against Japan with a QR code, date, block B, row 15 and seat 33' },
  parking: { src: 'journey-parking.webp', w: 750, h: 1624, from: 0, to: 455, title: 'Signage clarity', note: 'Arrows on the camera view lead to the parking lot.', alt: 'Camera view of a car park with arrows on the floor, the distance and the parking lot number' },
  assistant: { src: 'journey-assistant.webp', w: 750, h: 1624, from: 0, to: 572, title: 'Support in one chat', note: 'Helpline, lost and found, and ticket issues.', alt: 'Support assistant with shortcuts to the helpline, lost and found, and ticket booking issues' },
} satisfies Record<string, Screen>;

function Shot({ screen: en }: { screen: Screen }) {
  const ar = useLang() === 'ar';
  const key = (Object.keys(screens) as (keyof typeof screens)[]).find((k) => screens[k] === en)!;
  const screen = ar ? { ...en, title: screensAr[key][0], note: screensAr[key][1], alt: screensAr[key][2] } : en;
  const cut = { '--from': screen.from, '--to': screen.to } as CSSProperties;
  return (
    <figure className="fr-unit">
      <div className={`fr-shot${screen.hang ? ' is-hang' : ''}${screen.seats ? ' is-seats' : ''}`} data-turn={screen.hang ? 'top' : 'bottom'} style={cut}>
        <img src={`${BASE}/${screen.src}`} alt={screen.alt} width={screen.w} height={screen.h} loading="lazy" decoding="async" />
      </div>
      <figcaption><h4>{screen.title}</h4><p>{screen.note}</p></figcaption>
    </figure>
  );
}

/* Builds the line from where the stages and screens really are, then draws it with the scroll. */
function useRoute() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    const back = el?.querySelector<SVGPathElement>('.fr-route-back');
    const line = el?.querySelector<SVGPathElement>('.fr-route-line');
    if (!el || !back || !line) return;
    const phone = window.matchMedia('(max-width: 900px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dots = Array.from(el.querySelectorAll<HTMLElement>('.fr-dot'));
    const marks = Array.from(el.querySelectorAll<HTMLElement>('.fr-dot, .fr-arrow')); // on wide pages the arrows light up too
    const EDGE = 14, BEND = 24, STEPS = 600;
    type Point = [number, number];
    let length = 0, drawn = 0, frame = 0, heights: number[] = [];

    const near = (from: Point, to: Point): Point => {
      const x = to[0] - from[0], y = to[1] - from[1], l = Math.hypot(x, y) || 1;
      const by = Math.min(BEND, l / 2);
      return [from[0] + (x / l) * by, from[1] + (y / l) * by];
    };
    /* Wide pages: the same path as the CSS line, read from its own boxes. Each row is drawn while it crosses the window,
       so the tip moves with the visitor instead of jumping a whole row at once. */
    let marksAt: number[] = [], pace: [number, number][] = [];
    const buildWide = () => {
      const box = el.getBoundingClientRect(), mirrored = getComputedStyle(el).direction === 'rtl';
      const rect = (selector: string) => {
        const r = el.querySelector(selector)!.getBoundingClientRect();
        return { from: mirrored ? box.right - r.right : r.left - box.left, to: mirrored ? box.right - r.left : r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top };
      };
      const half = parseFloat(getComputedStyle(el.querySelector('.fr-line')!).borderTopWidth) / 2;
      const bend = parseFloat(getComputedStyle(el.querySelector('.fr-down')!).borderTopRightRadius || '0') || parseFloat(getComputedStyle(el.querySelector('.fr-down')!).borderTopLeftRadius);
      const first = rect('.fr-row.is-first > .fr-line'), mid = rect('.fr-mid > .fr-line'), down = rect('.fr-down');
      const r = Math.max(bend - half, 0), right = first.to - half, left = mid.from + half;
      const y = [first.top + half, mid.top + half, down.top + half, down.bottom - half];
      const bendTo = (x: number, yy: number) => `A${r} ${r} 0 0 ${x} ${yy}`;
      const parts = [
        `M${first.from} ${y[0]} H${right - r}`,
        `${bendTo(1, right)} ${y[0] + r} V${y[1] - r}`,
        `${bendTo(1, right - r)} ${y[1]} H${left + r}`,
        `${bendTo(0, left)} ${y[1] + r} V${y[2] - r}`,
        `${bendTo(0, left + r)} ${y[2]} H${right - r}`,
        `${bendTo(1, right)} ${y[2] + r} V${y[3] - r}`,
        `${bendTo(1, right - r)} ${y[3]} H${down.from}`,
      ];
      const ends = parts.map((_, i) => { line.setAttribute('d', parts.slice(0, i + 1).join(' ')); return line.getTotalLength(); });
      back.setAttribute('d', line.getAttribute('d')!);
      length = ends[6];
      // scroll position (the row's height in the window) to drawn length: a row starts low in the window and ends near its middle
      const view = window.innerHeight; let free = -Infinity; pace = [];
      y.forEach((row, i) => {
        const start = Math.max(row - view * 0.82, free), end = Math.max(row - view * 0.5, start + view * 0.22);
        pace.push([start, i ? ends[i * 2 - 1] : 0], [end, ends[i * 2]]);
        free = end + view * 0.06;
      });
      const near = (x: number, yy: number) => {
        let best = 0, gap = Infinity;
        for (let i = 0; i <= STEPS; i += 1) { const p = line.getPointAtLength((length * i) / STEPS), g = Math.hypot(p.x - x, p.y - yy); if (g < gap) { gap = g; best = (length * i) / STEPS; } }
        return best;
      };
      marksAt = marks.map((mark) => { const m = mark.getBoundingClientRect(), x = m.left + m.width / 2; return near(mirrored ? box.right - x : x - box.left, m.top + m.height / 2 - box.top); });
    };
    const build = () => {
      length = 0;
      el.toggleAttribute('data-live', !phone.matches && !still.matches && el.offsetWidth > 0);
      if (!phone.matches) { marks.forEach((mark) => mark.classList.remove('is-ahead')); if (el.hasAttribute('data-live')) buildWide(); return; }
      if (!el.offsetWidth) return;
      const top = el.getBoundingClientRect().top, right = el.offsetWidth - EDGE;
      const points: Point[] = [];
      let side = EDGE, last = 0;
      el.querySelectorAll<HTMLElement>('.fr-stage, [data-turn]').forEach((item) => {
        const box = item.getBoundingClientRect();
        if (item.classList.contains('fr-stage')) {
          last = box.top - top + 13.5;
          if (!points.length) points.push([EDGE, last]);
          return;
        }
        const turn = item.dataset.turn;
        const y = (turn === 'top' ? box.top : turn === 'middle' ? box.top + box.height / 2 : box.bottom) - top;
        points.push([side, y]);
        side = side === EDGE ? right : EDGE;
        points.push([side, y]);
      });
      points.push([EDGE, last]);
      let d = `M${points[0]}`;
      for (let i = 1; i < points.length - 1; i += 1) d += ` L${near(points[i], points[i - 1])} Q${points[i]} ${near(points[i], points[i + 1])}`;
      d += ` L${points[points.length - 1]}`;
      back.setAttribute('d', d);
      line.setAttribute('d', d);
      length = line.getTotalLength();
      heights = Array.from({ length: STEPS + 1 }, (_, i) => line.getPointAtLength((length * i) / STEPS).y);
    };
    /* The tip of the line stays a little below the middle of the window. */
    const goal = () => {
      if (still.matches) return length;
      if (!phone.matches) {
        const at = -el.getBoundingClientRect().top;
        let i = 0;
        while (i < pace.length && pace[i][0] <= at) i += 1;
        if (!i) return 0;
        if (i === pace.length) return length;
        const [a, from] = pace[i - 1], [b, to] = pace[i];
        return from + ((to - from) * (at - a)) / (b - a);
      }
      const y = window.innerHeight * 0.72 - el.getBoundingClientRect().top;
      let i = -1;
      while (i < STEPS && heights[i + 1] <= y) i += 1;
      return i < 0 ? 0 : (length * i) / STEPS;
    };
    const paint = () => {
      if (!length) { dots.forEach((dot) => dot.classList.remove('is-ahead')); return; }
      line.style.strokeDasharray = `${drawn} ${length + 9}`;
      if (!phone.matches) { marks.forEach((mark, i) => mark.classList.toggle('is-ahead', drawn < marksAt[i] - 4)); return; }
      const tip = line.getPointAtLength(drawn).y, top = el.getBoundingClientRect().top;
      dots.forEach((dot) => {
        const box = dot.getBoundingClientRect();
        dot.classList.toggle('is-ahead', box.top + box.height / 2 - top > tip + 2);
      });
    };
    const tick = () => {
      const to = goal();
      drawn += (to - drawn) * 0.14;
      if (Math.abs(to - drawn) < 0.5) drawn = to;
      paint();
      frame = drawn === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame && length) frame = requestAnimationFrame(tick); };
    const reset = () => { build(); drawn = length ? goal() : 0; paint(); };

    reset();
    const size = new ResizeObserver(reset);
    size.observe(el);
    phone.addEventListener('change', reset);
    still.addEventListener('change', reset);
    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      size.disconnect();
      phone.removeEventListener('change', reset);
      still.removeEventListener('change', reset);
      window.removeEventListener('scroll', wake);
      cancelAnimationFrame(frame);
      el.removeAttribute('data-live');
    };
  }, []);
  return root;
}

export default function FanIdRoute({ stages, onTable }: { stages: StageText[]; onTable: () => void }) {
  const root = useRoute();
  const ar = useLang() === 'ar';
  const stage = (n: number) => (
    <div className="fr-stage">
      <i className="fr-dot" aria-hidden="true" />
      <span className="fr-n">{String(n).padStart(2, '0')}</span>
      <h3>{stages[n - 1].name.split(':')[0]}</h3>
      <p>{stages[n - 1].feeling}</p>
    </div>
  );
  return (
    <div className="fr" ref={root}>
      <svg className="fr-route" aria-hidden="true" focusable="false"><path className="fr-route-back" /><path className="fr-route-line" /></svg>
      <div className="fr-row is-first">
        <div className="fr-line" aria-hidden="true"><i className="fr-arrow" /></div>
        {stage(1)}
        <Shot screen={screens.flight} />
        <Shot screen={screens.eligibility} />
        <Shot screen={screens.evisa} />
        <Shot screen={screens.seats} />
      </div>
      <div className="fr-mid">
        <div className="fr-line" aria-hidden="true"><i className="fr-arrow" /></div>
        {stage(2)}
        {stage(3)}
        {stage(4)}
        {stage(5)}
      </div>
      <div className="fr-row is-second">
        <div className="fr-line" aria-hidden="true" />
        <div className="fr-down" aria-hidden="true"><i className="fr-arrow" /></div>
        {stage(6)}
        <Shot screen={screens.ticket} />
        <Shot screen={screens.parking} />
        {stage(7)}
        <Shot screen={screens.assistant} />
      </div>
      <div className="fr-end">
        <div className="fr-turn" data-turn="middle" aria-hidden="true" />
        {stage(8)}
        <div className="fr-foot">
          <p>{ar ? 'صمّم الشاشات مصمّم المنتجات. نموذج لإثبات المفهوم، لم يُختبر مع المستخدمين بعد.' : 'Screens designed by the Product Designer. Proof of concept, not yet tested with users.'}</p>
          <button type="button" className="stc-more mk-more" onClick={onTable} data-magnetic>{ar ? 'عرض جدول الرحلة كاملًا' : 'See the full journey table'} <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}
