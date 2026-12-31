import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { BOOKFAIR_PATH, FANID_PATH, FILM_PATH, highlights, STC_PATH, WIJHA_PATH } from '../selection';
import Arrow from './Arrow';
import { clamp, isStill, smooth } from './scroll';
import { wordmarks } from './wordmarks';
import './home-section.css';
import './work-pile.css';
import { caseHref, useLang, useT } from '../lang';

/* One line and one cover per project. The art is the project's own cover, whole; Fan-ID shows the pass itself. */
const cards: Record<string, { line: string; state: string; ar: [string, string, string, string]; mark?: keyof typeof wordmarks; art: { src?: string; w: number; h: number; alt: string } }> = {
  [STC_PATH]: {
    line: 'From assignment to final report, the inspector and the admin follow the same ticket.', state: 'Launched', mark: 'stc',
    ar: ['تذكرة واحدة يتابعها المفتّش والمسؤول، من التكليف حتى التقرير النهائي.', 'أُطلق', 'منتج أولي للتفتيش الميداني', 'غلاف STC Inspector: منصة تجمع المفتّش في الميدان والمسؤول في المكتب على تذكرة واحدة'],
    art: { w: 1600, h: 1200, alt: 'STC Inspector cover: one workflow for the inspector on site and the admin behind the desk' },
  },
  [FANID_PATH]: {
    line: 'Four tournaments compared. One fan journey, from registration to the stadium gate.', state: 'Proof of concept delivered',
    ar: ['مقارنة بين أربع بطولات، ثم رحلة واحدة للمشجّع من التسجيل حتى بوابة الملعب.', 'سُلّم نموذج إثبات المفهوم', 'كأس آسيا', 'بطاقة المشجّع، ويُمسح رمزها عند بوابة الملعب'],
    art: { src: '/case/fan-id/pass-card.webp', w: 952, h: 2002, alt: 'The fan pass, with the code scanned at the gate' },
  },
  [FILM_PATH]: {
    line: 'Three platforms, ten usability findings, ranked by what blocks filmmakers most.', state: 'Audit delivered', mark: 'film',
    ar: ['تقييم ثلاث منصات، وعشر ملاحظات على سهولة الاستخدام مرتّبة بحسب ما يعيق صنّاع الأفلام أولًا.', 'سُلّم التقييم', 'تقييم تجربة المنصة', 'غلاف Film Saudi: أين تتعثّر رحلة صانع الأفلام، وكيف تُعالَج'],
    art: { w: 1600, h: 1200, alt: 'Film Saudi cover: where the filmmaker’s journey breaks, and how to fix it' },
  },
  [WIJHA_PATH]: {
    line: 'AI suggests who should take the work. The supervisor has the final say.', state: 'PoC delivered', mark: 'wijha',
    ar: ['يقترح الذكاء الاصطناعي مَن يتولّى المهمة، ويبقى القرار الأخير للمشرف.', 'سُلّم نموذج إثبات المفهوم', 'مفهوم لتوزيع المهام بالذكاء الاصطناعي', 'غلاف Wijha: لوحة التحكم على حاسوب محمول'],
    art: { w: 1656, h: 980, alt: 'Wijha cover: the dashboard on a laptop' },
  },
  [BOOKFAIR_PATH]: {
    line: 'Visitors find their way and their signing queue. Organizers see where the crowd builds.', state: 'Concept delivered May 2025', mark: 'fair',
    ar: ['يصل الزائر إلى وجهته وإلى طابور التوقيع، ويرى المنظّمون مواضع الازدحام.', 'سُلّم المفهوم في مايو 2025', 'تجربة الزائر', 'غلاف Smart Book Fair: زائر يستخدم شاشة لمس في المعرض'],
    art: { w: 1400, h: 1400, alt: 'Smart Book Fair cover: a visitor using a touch screen at the fair' },
  },
};

const COUNT = highlights.length;
/** How much of a step a card needs to land; the rest of the step it lies still. */
const LANDS = .74;
/* The turn each card arrives with, and the turn and shift it settles into once another card lies on it. */
const ARRIVES = [0, 5, -4.5, 4, -5];
const LIES = [-2.5, 1.9, -1.4, 2.6, 0];
const SHIFTS = [-10, 8, -6, 10, 0];
/** The pile follows the scroll with a little weight: 22% of the way per frame at 60 frames a second. */
const WEIGHT = -Math.log(1 - .22) * 60;

/* Selected work: five cards. Scrolling lays each one on the last, and the light About sheet is the final one down. */
export default function WorkPile({ openCase, behance }: { openCase: (event: MouseEvent<HTMLAnchorElement>) => void; behance: string }) {
  const run = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const ar = useLang() === 'ar', t = useT(), sign = ar ? -1 : 1;

  /* the last screen of the run is the one About slides over */
  const span = () => run.current!.offsetHeight - 2 * room.current!.offsetHeight;
  /* a press glides there; the keyboard's focus goes straight, so the next Tab finds everything in place */
  const go = (i: number, atOnce = isStill()) => scrollTo({
    top: scrollY + run.current!.getBoundingClientRect().top + span() * (i ? (i - .1) / (COUNT - 1) : 0),
    behavior: atOnce ? 'instant' : 'smooth',
  });

  useLayoutEffect(() => {
    const items = [...pile.current!.children] as HTMLElement[];
    let raf = 0;
    let last = 0;
    let at = -1;
    const lay = (v: number) => {
      const height = room.current!.clientHeight;
      const still = isStill();
      const landed = items.map((_, i) => (i ? smooth(clamp((v * (COUNT - 1) - (i - 1)) / LANDS)) : 1));
      let on = 0;
      items.forEach((card, i) => {
        const e = landed[i];
        const over = i < COUNT - 1 ? landed[i + 1] : 0;
        const deep = landed.slice(i + 2).reduce((a, b) => a + b, 0);
        if (e > .5) on = i;
        /* with reduced motion the cards change places instead of travelling */
        card.style.opacity = still && e <= .5 ? '0' : '';
        card.style.transform = still ? 'none' : `translate3d(0,${((1 - e) * height * 1.02).toFixed(1)}px,0) rotate(${(sign * ((1 - e) * ARRIVES[i] + over * LIES[i])).toFixed(3)}deg) translate(${(sign * over * SHIFTS[i]).toFixed(1)}px,0)`;
        card.style.setProperty('--d', Math.min(.72, over * .42 + deep * .1).toFixed(3));
      });
      setTop(on);
    };
    const step = (now: number) => {
      raf = 0;
      const box = run.current!.getBoundingClientRect();
      const goal = clamp(-box.top / Math.max(1, span()));
      const far = box.bottom < -innerHeight * .6 || box.top > innerHeight * 1.6;
      const dt = Math.min(.05, (now - last) / 1000 || .016);
      last = now;
      let next = at < 0 || far || isStill() ? goal : at + (goal - at) * (1 - Math.exp(-dt * WEIGHT));
      if (Math.abs(goal - next) < .0004) next = goal;
      if (next !== at) lay(at = next);
      if (next !== goal) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const again = () => { at = -1; wake(); };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    step(0);
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', again);
    motion.addEventListener('change', again);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', wake);
      removeEventListener('resize', again);
      motion.removeEventListener('change', again);
    };
  }, []);

  return (
    <section id="work" className="hs pw" aria-labelledby="work-title">
      <h2 id="work-title" className="hs-title">{t('Selected work', 'أعمال مختارة')}</h2>
      <div className="pw-run" ref={run}>
        <div className="pw-room" ref={room}>
          <div className="pw-foot">
            <ol className="pw-index">
              {highlights.map(({ path, title }, i) => <li key={path}><button type="button" aria-current={i === top || undefined} onClick={() => go(i)}>{title}</button></li>)}
            </ol>
            <a className="hs-go" href={behance}>{t('More work on Behance', 'أعمال أخرى على Behance')} <Arrow/></a>
          </div>
          <div className="pw-pile" ref={pile}>
            {highlights.map(({ path, title, detail, project }, i) => {
              const { mark, art } = cards[path], [line, state, info, alt] = ar ? cards[path].ar : [cards[path].line, cards[path].state, detail, art.alt];
              const slug = path.split('/').pop();
              const picture = <img data-art={path === WIJHA_PATH ? undefined : ''} src={art.src ?? project.cover} width={art.w} height={art.h} alt={alt} loading="lazy" decoding="async"/>;
              return (
                <article key={path} className="pw-card" data-project={slug} data-top={i === top || undefined}
                  onFocus={event => { if (i !== top && event.target.matches(':focus-visible')) go(i, true); }}>
                  <h3>
                    {mark
                      ? <><span className="pw-name">{title}</span><svg className="pw-mark" viewBox={wordmarks[mark].box} fill="currentColor" aria-hidden="true"><path d={wordmarks[mark].path}/></svg></>
                      : title.split('-').map((part, n) => <Fragment key={part}>{n > 0 && <span className="pw-hyphen">-</span>}<span>{part}</span></Fragment>)}
                  </h3>
                  <div className="pw-art">{path === WIJHA_PATH
                    /* the small patch puts the product's current name on the laptop screen, as CoverArt.tsx does */
                    ? <span className="wijha-art" data-art>{picture}<span className="wijha-word" aria-hidden="true"/></span>
                    : picture}</div>
                  <div className="pw-info">
                    <p className="pw-line">{line}</p>
                    <p className="pw-meta">{info}. {state}</p>
                    <a className="hs-go" href={caseHref(path, ar)} onClick={openCase}>{t('View case study', 'عرض دراسة الحالة')}<span className="sr-only">: {title}</span> <Arrow/></a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
