import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { CV, Kash, useLang, useSwitch, useT } from './lang';
import { HMark } from './HMark';
import './gaze-hero.css';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t*t*(3 - 2*t);
const out = (t: number) => 1 - Math.pow(1 - t, 3);
type Key = [number, number];
/** Eased value at p between hand-placed keys. */
const track = (keys: Key[], p: number) => {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) {
    const [a, x] = keys[i-1], [b, y] = keys[i];
    return x + (y - x)*smooth((p - a)/(b - a));
  }
  return keys[keys.length-1][1];
};

/* The scroll is a camera moving forward. Each line arrives word by word, holds, then grows,
   blurs and passes the viewer. The portrait clears the centre for them and comes back at the end. */
const SINK: Key[] = [[0,0],[.02,0],[.125,1],[.885,1],[.97,0],[1,0]];
const NEAR: Key[] = [[0,0],[.02,0],[.125,.35],[.68,1],[.885,1],[.97,0],[1,0]];
/** the closing portrait: nothing is left in front of it, so it stands larger than it began */
const END: Key[] = [[0,0],[.885,0],[.975,1],[1,1]];
/* [enter from, enter to, leave from, leave to] for each group of words */
const SCENES: Record<string, [number, number, number, number]> = {
  name: [-1, -1, .025, .105], b1: [.09, .137, .18, .236], b2: [.223, .296, .33, .386], b3: [.373, .464, .507, .563],
  count: [.55, .58, .679, .726], n1: [.558, .597, .679, .73], n2: [.584, .623, .679, .73], n3: [.61, .649, .679, .73], proto: [.722, .785, .885, .945],
};
/* how far each group drifts, in board units, while it passes */
const PASS: Record<string, [number, number]> = { name: [0, 150], b1: [0, 70], b2: [0, 70], b3: [0, 70], count: [0, -40], n1: [-200, 40], n2: [0, 40], n3: [200, 40], proto: [0, 40] };

const STORY = ['A request gets stuck.', 'The rules are strict, and nobody knows who takes over.', 'I find that moment in digital products for government and enterprise, and design the way through.'];
const STORY_AR = ['كل شيء يسير، ثم\u00A0يتوقّف المستخدم.', 'رسالة غير مفهومة،\nأو\u00A0خطوة لا\u00A0يعرف ما\u00A0بعدها.', 'عند هذه اللحظة يبدأ عملي في المنتجات الرقمية للجهات الحكومية والشركات.'];

/* a \n in a line marks where it must break, so a short word never hangs at the end of a row */
const Words = ({ text }: { text: string }) => <>{text.split('\n').flatMap((row, r) => [...(r > 0 ? [' ', <br key={'br' + r} className="gz-br"/>] : []), ...row.split(' ').map((word, i, all) => <span key={r + '-' + i} data-w="">{word}{i < all.length - 1 && ' '}</span>)])}</>;

const NOTES: [string, string, number, number, string][] = [['a', 'Pain points', 15, 30, 'نقاط الألم'], ['b', 'Blueprint', 111, 30, 'مخطط الخدمة'], ['c', 'Journey map', 15, 68, 'خريطة الرحلة'], ['d', 'User flow', 111, 68, 'مسار المستخدم']];
/** Notes from the work get sorted into two groups, a concept comes out of them, and the cursor carries it across: it becomes the launch button of a screen that works. */
const Concept = ({ ar = false }: { ar?: boolean }) => <svg className="gz-pt" viewBox="0 0 600 150" fill="none" stroke="currentColor" strokeWidth="1.25">
  <rect className="sketch" x="1" y="1" width="208" height="148" rx="8"/>
  <g className="board"><path className="heads" d="M15 17h38M111 17h50"/>
  {NOTES.map(([id, en, x, y, arText]) => <g key={id} className={'note '+id}>
    <path className="paper" d={`M${x} ${y}h84v20l-8 8h-76z`}/><path d={`M${x+84} ${y+20}h-8v8`} strokeWidth="1"/>
    <text x={x + 7} y={y + 18}>{ar ? arText : en}</text><path className="mark" d={`M${x+11} ${y+10}h48M${x+11} ${y+18}h30`}/>
  </g>)}</g>
  <path pathLength={1} className="way wide" d="M236 75h128m-11-10 11 10-11 10"/><path pathLength={1} className="go wide" strokeWidth="2.2" d="M236 75h128m-11-10 11 10-11 10"/>
  <path pathLength={1} className="way slim" d="M217 75h26m-9-8 9 8-9 8"/><path pathLength={1} className="go slim" strokeWidth="2.4" d="M217 75h26m-9-8 9 8-9 8"/>
  <g className="screen">
    <rect pathLength={1} x="391" y="1" width="208" height="148" rx="8"/>
    <path pathLength={1} d="M392 26h206"/><path className="dots" d="M407 14h.1M418 14h.1M429 14h.1"/><circle className="on" cx="582" cy="14" r="4"/>
    <g className="pic"><rect x="409" y="40" width="76" height="54"/><path d="m418 86 17-21 11 12 10-9 20 18"/><circle cx="470" cy="54" r="5"/></g>
    <path className="copy" d="M501 48h80M501 65h56M501 82h68"/>
    <g className="ok"><circle cx="495" cy="75" r="25"/><path className="tick" pathLength={1} strokeWidth="2.8" d="m484 75 9 9 16-18"/></g>
    <path className="track" d="M447 124h96"/><path className="fill" pathLength={1} strokeWidth="2.6" d="M447 124h96"/>
    <circle className="ring" cx="497" cy="124" r="15"/>
  </g>
  <g className="idea"><rect x="55" y="108" width="100" height="26"/><text className="t1" x="105" y="125.2">{ar ? 'الفكرة' : 'Concept'}</text><text className="t2" x="105" y="125.2">{ar ? 'الإطلاق' : 'Launch'}</text></g>
  <path className="hand" d="m0 0 11.5 29 5.6-13.6 13.6-4z"/>
</svg>;

export default function GazeHero({ linkedin, behance }: { openMenu?: () => void; linkedin: string; behance: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const lang = useLang(), t = useT(), ar = lang === 'ar', flip = useSwitch();
  const story = ar ? STORY_AR : STORY;
  useLayoutEffect(() => {
    const root = ref.current!;
    const stage = root.querySelector<HTMLElement>('.gz-stage')!;
    const desk = root.querySelector<HTMLElement>('.gz-desk')!, bar = root.querySelector<HTMLElement>('.gz-bar i')!;
    const strokes = [...desk.querySelectorAll<SVGElement>('[pathLength]:not(.go,.tick,.fill)')];
    const LOOP = 9000, DONE = .8; let moves: Animation[] = [];
    const groups = Object.entries(SCENES).map(([name, t]) => {
      const el = root.querySelector<HTMLElement>(`[data-s="${name}"]`)!;
      return { name, el, t, words: [...el.querySelectorAll<HTMLElement>('[data-w]')] };
    });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.classList.add('live');

    let now = -1, raf = 0, last = 0;
    const paint = (p: number) => {
      const css = root.style;
      css.setProperty('--sink', track(SINK, p).toFixed(4));
      css.setProperty('--near', track(NEAR, p).toFixed(4));
      css.setProperty('--end', track(END, p).toFixed(4));
      if (p > .006 || p < .003) root.classList.toggle('begun', p > .006); // the scroll sign steps aside once, then stands still
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
      for (const { name, el, t, words } of groups) {
        const [a, b, c, e] = t, n = words.length, on = p > a && p < e;
        el.style.visibility = on ? 'visible' : 'hidden';
        if (!on) continue;
        const enter = a < 0 ? 1 : clamp((p - a)/(b - a)), leave = clamp((p - c)/(e - c));
        words.forEach((word, i) => {
          const s = n > 1 ? i/(n - 1)*.62 : 0;
          const x = a < 0 ? 1 : out(clamp((enter - s)/.38));
          word.style.opacity = x.toFixed(3);
          word.style.transform = `translate3d(0,${((1 - x)*24).toFixed(2)}px,0)`;
        });
        const y = leave*leave*(1.6 - .6*leave);
        el.style.opacity = (1 - smooth(clamp(leave*1.12))).toFixed(3);
        el.style.transform = leave ? `translate3d(calc(${(PASS[name][0]*(ar ? -1 : 1)*y).toFixed(2)}*var(--u)),calc(${(PASS[name][1]*y).toFixed(2)}*var(--u)),0) scale(${(1 + .6*y).toFixed(4)})` : '';
        el.style.filter = leave ? `blur(${(14*y).toFixed(2)}px)` : '';
      }
      strokes.forEach((el, i) => { el.style.strokeDashoffset = String(1 - smooth(clamp((p - .745 - i*.006)/.035))); });
      const run = p > .755 && p < .945;
      if (run !== desk.classList.contains('run')) { desk.classList.toggle('run', run); moves = run ? desk.getAnimations({subtree: true}) : []; }
      // It plays by itself, but a fast scroll pulls it forward so nobody leaves before the screen works.
      const at = Number(moves[0]?.currentTime ?? LOOP), pull = clamp((p - .775)/.11)*DONE*LOOP;
      if (at < pull) moves.forEach(m => { m.currentTime = pull; });
    };
    const target = () => clamp(-root.getBoundingClientRect().top/Math.max(1, root.offsetHeight - stage.offsetHeight));
    const frame = (time: number) => {
      const dt = Math.min(.05, Math.max(.001, (time - last)/1000)); last = time;
      const goal = target();
      now += (goal - now)*(1 - Math.exp(-dt*8.5)); // a soft catch-up behind the wheel
      if (Math.abs(goal - now) < .0003) now = goal;
      paint(now);
      raf = now === goal ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const watch = new IntersectionObserver(([entry]) => root.classList.toggle('off', !entry.isIntersecting));
    watch.observe(stage);
    addEventListener('scroll', wake, {passive: true}); addEventListener('resize', wake);
    paint(now = target());
    return () => { cancelAnimationFrame(raf); watch.disconnect(); removeEventListener('scroll', wake); removeEventListener('resize', wake); };
  }, []);

  /* the hero's direct way to the work: the heading lands clear of the bar, and keyboard focus moves with it */
  const goToWork = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById('work')?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    const heading = document.getElementById('work-title');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  };

  return <div className="hero-sequence gz" id="top" ref={ref}>
    <section className="stage gz-stage" aria-labelledby="intro-title">
      <div className="gz-light" aria-hidden="true"/>
      <header className="gz-top">
        <a className="wordmark" href="#top" dir="ltr" aria-label={t('Higazy home', 'حجازي، الصفحة الرئيسية')}><HMark/><span className="wm-rest">IGAZY<span>.</span></span></a>
        <button type="button" className="gz-lang" onClick={flip} lang={ar ? 'en' : 'ar'}>{ar ? 'English' : 'العربية'}</button>
        <div className="gz-bar" role="group" aria-label={t('Shortcuts', 'اختصارات')}>
          <a href={CV} target="_blank" rel="noreferrer"><span>{ar ? <><span className="gz-cv-long">السيرة الذاتية</span><span className="gz-cv-short">سيرتي</span></> : 'Resume'} {ar ? <ArrowUpLeft size={17}/> : <ArrowUpRight size={17}/>}</span></a>
          <a className="gz-work" href="#work" onClick={goToWork}>{t('Work', 'الأعمال')}</a>
          <i aria-hidden="true"/>
        </div>
      </header>

      <div className="gz-scene gz-name" data-s="name">
        <p className="role" data-w="">{t('UX designer', 'مصمم تجربة المستخدم')}</p>
        <h1 id="intro-title"><span data-w="">{ar ? <Kash show="محـــمد" say="محمد"/> : 'Mohamed'}</span> <span data-w="">{ar ? <Kash show="حجـــازي" say="حجازي"/> : 'Higazy'}<b>.</b></span></h1>
        <p className="line" data-w="">{ar ? <>علّمتني تجربة العملاء أين تتعثّر الأمور، <br/>واليوم أصمّم منتجات رقمية تقلّ فيها العثرات.</> : <>Customer experience showed me what goes wrong. <br/>Now I design digital products so less does.</>}</p>
      </div>
      {story.map((line, i) => <p key={i} className="gz-scene gz-say" data-s={'b'+(i + 1)}><span><Words text={line}/></span></p>)}
      <p className="gz-scene gz-count role" data-s="count" aria-hidden="true"><span data-w="">{t('My work in numbers', 'عملي بالأرقام')}</span></p>
      <p className="gz-scene gz-n n1" data-s="n1" aria-hidden="true"><strong data-w="">25+</strong><span data-w="">{t('Digital projects', 'مشروعًا رقميًا')}</span></p>
      <p className="gz-scene gz-n n2" data-s="n2" aria-hidden="true"><strong data-w="">12+</strong><span data-w="">{t('Clients served', 'جهة صمّمتُ لها')}</span></p>
      <p className="gz-scene gz-n n3" data-s="n3" aria-hidden="true"><strong data-w="">10+</strong><span data-w="">{t('UX audits', 'تقييمًا لتجربة المستخدم')}</span></p>
      <div className="gz-scene gz-proto" data-s="proto" aria-hidden="true">
        <p className="role" data-w="">{t('Apps and digital platforms', 'تطبيقات ومنصات رقمية')}</p>
        <p className="big"><span><Words text={t('From concept', 'من الفكرة')}/></span>{' '}<span><Words text={t('to live product.', 'إلى الإطلاق')}/></span></p>
        <div className="gz-desk" data-w=""><Concept ar={ar}/></div>
      </div>

      <p className="gz-read">{t('My work in numbers: 25+ digital projects, 12+ clients served, 10+ UX audits. Apps and digital platforms: from concept to live product.', 'عملي بالأرقام: أكثر من 25 مشروعًا رقميًا، وأكثر من 12 جهة صمّمتُ لها، وأكثر من 10 تقييمات لتجربة المستخدم. تطبيقات ومنصات رقمية: من الفكرة إلى الإطلاق.')}</p>
      <div className="gz-man"><div>
        <img src="/gaze/rest.webp" width={1181} height={911} alt={t('Portrait of Mohamed Higazy', 'محمد حجازي')} fetchPriority="high" draggable={false}/>
      </div></div>

      <div className="gz-shade" aria-hidden="true"/>
      <p className="gz-cue" aria-hidden="true"><span>{t('Scroll', 'للأسفل')}<ArrowDown size={14} strokeWidth={1.75}/></span></p>
      <nav className="gz-foot" aria-label={t('Profiles', 'الحسابات')}><button type="button" className="gz-lang-foot" onClick={flip} lang={ar ? 'en' : 'ar'}>{ar ? 'English' : 'العربية'}</button><a href={linkedin}>LinkedIn</a><a href={behance}>Behance</a></nav>
    </section>
    <div className="gz-still">
      <p className="tale">{story.join(' ')}</p>
      <dl><div><dt>{t('Digital projects', 'مشروعًا رقميًا')}</dt><dd>25+</dd></div><div><dt>{t('Clients served', 'جهة صمّمتُ لها')}</dt><dd>12+</dd></div><div><dt>{t('UX audits', 'تقييمًا لتجربة المستخدم')}</dt><dd>10+</dd></div></dl>
      <div><p>{t('From concept to live product.', 'من الفكرة إلى الإطلاق')}</p><Concept ar={ar}/></div>
    </div>
  </div>;
}
