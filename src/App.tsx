import { Lettering } from './Signal';
import Opening, { markVisit } from './Opening';
import ScrollThread from './ScrollThread';
import { WIJHA_PATH, FANID_PATH, FILM_PATH, STC_PATH, BOOKFAIR_PATH } from './selection';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { ChevronDown, ArrowLeft, ArrowRight, ArrowUpRight, ArrowUpLeft, Menu, ArrowUp, X } from 'lucide-react';
import { CV, LangContext, SwitchContext, basePath, langOf, linkPath, pageHref, useLang, useSwitch, useT, type Lang } from './lang';
import { ArabicCase, preloadArabicCase, preloadArabicCases } from './arCases';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useMotionAllowed } from './components/mellow/dither-spotlight';
import CaseStudy from './CaseStudy';
import { HMark } from './HMark';
import { applyRouteHead } from './seo/head';
import FanIdCase from './FanIdCase';
import FilmSaudiCase from './FilmSaudiCase';
import StcInspectorCase from './StcInspectorCase';
import BookFairCase from './BookFairCase';
import RelatedCaseStudies from './RelatedCaseStudies';
// styles.css is also imported by main.tsx; importing it here fixes the order so that home-a11y.css always comes after it
import './styles.css';
import './home-a11y.css';
import './studio.css';
import './journey.css';
import './editorial.css';
import './logo-marquee.css';
import './studio-motion.css';
import GazeHero from './GazeHero';
import WorkPile from './home/WorkPile';
import AboutPhone from './home/AboutPhone';
import HowIWork from './home/HowIWork';
import Company from './home/Company';
import ContactOpening from './home/ContactOpening';
import './ar.css';

const EMAIL = 'eng.mohamedhigazy@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/mohamedhigazy91/';
const BEHANCE = 'https://www.behance.net/mohamedhigazy92';
type Point = { x: number; y: number };

/* ---------- Content ---------- */
/* w and h are each file's own size. Logos are drawn at the same visual area, so a wide wordmark is not smaller than a round emblem. */
const clients = [
  { name: 'Ministry of Culture', src: '/logos/ministry-of-culture.webp', w: 197, h: 124 },
  { name: 'stc', src: '/logos/stc.svg', w: 1000, h: 500 },
  { name: 'Expo 2030 Riyadh', src: '/logos/expo-2030.webp', w: 80, h: 148 },
  { name: 'Diriyah Company', src: '/logos/diriyah.webp', w: 144, h: 144 },
  { name: 'Golf Saudi', src: '/logos/golf-saudi.webp', w: 163, h: 120 },
  { name: 'Misk Foundation', src: '/logos/misk.webp', w: 230, h: 116 },
  { name: 'Tarjim Initiative', src: '/logos/tarjim.webp', w: 380, h: 140 },
  { name: 'King Salman Foundation', src: '/logos/king-salman-foundation.webp', w: 160, h: 132 },
  { name: 'Literature, Publishing & Translation Commission', src: '/logos/lptc.webp', w: 267, h: 112 },
  { name: 'Film Commission', src: '/logos/film-commission.webp', w: 328, h: 66 },
  { name: 'Jameel Finance', src: '/logos/jameel-finance.webp', w: 156, h: 128 },
  { name: 'Hawi', src: '/logos/hawi.webp', w: 339, h: 88 },
];

/* ---------- Custom magnetic cursor (fine pointers only) ---------- */
function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('has-cursor');

    let raf = 0;
    let visible = false;
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pointer };
    let magnet: HTMLElement | null = null;
    let magnetCenter: Point | null = null;

    const resetMagnet = () => {
      if (magnet) magnet.style.translate = '';
      magnet = null;
      magnetCenter = null;
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pointer.x;
        ringPos.y = pointer.y;
        document.documentElement.classList.add('cursor-visible');
      }
      const target = event.target as HTMLElement | null;
      // the process panels keep the plain ring, as they did before they became buttons
      const interactive = target?.closest<HTMLElement>('a, button:not(.ep-trigger)');
      const card = target?.closest<HTMLElement>('[data-cursor="view"]');
      ring.classList.toggle('is-active', !!interactive && !card);
      ring.classList.toggle('is-view', !!card);

      const next = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (next !== magnet) resetMagnet();
      if (next) {
        magnet = next;
        const rect = next.getBoundingClientRect();
        magnetCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        if (!reduced) next.style.translate = `${(pointer.x - magnetCenter.x) * 0.22}px ${(pointer.y - magnetCenter.y) * 0.3}px`;
      }
    };
    const onLeave = () => {
      visible = false;
      document.documentElement.classList.remove('cursor-visible');
      resetMagnet();
    };
    const onDown = () => ring.classList.add('is-pressed');
    const onUp = () => ring.classList.remove('is-pressed');

    const tick = () => {
      const goal = magnetCenter ? { x: pointer.x + (magnetCenter.x - pointer.x) * 0.35, y: pointer.y + (magnetCenter.y - pointer.y) * 0.35 } : pointer;
      ringPos.x += (goal.x - ringPos.x) * (reduced ? 1 : 0.16);
      ringPos.y += (goal.y - ringPos.y) * (reduced ? 1 : 0.16);
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      cancelAnimationFrame(raf);
      resetMagnet();
      document.documentElement.classList.remove('has-cursor', 'cursor-visible');
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div aria-hidden="true">
      <div ref={ringRef} className="cursor-ring"><span>View</span></div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}

/* ---------- Behavior hooks ---------- */
function useReveal(deps: unknown[]) {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    items.forEach((item) => observer.observe(item));
    // Failsafe: anything already at or above the fold after a moment must never stay hidden.
    const failsafe = window.setTimeout(() => {
      items.forEach((item) => {
        if (!item.classList.contains('is-visible') && item.getBoundingClientRect().top < window.innerHeight) item.classList.add('is-visible');
      });
    }, 2500);
    return () => {
      window.clearTimeout(failsafe);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function useSpotlight(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-spot]');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled]);
}

/* Once the footer reaches the top of the screen, a floating bar would sit over its links (LinkedIn, Behance), so it steps aside until the reader scrolls back up. */
function useStepAsideAtFooter(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const bar = ref.current;
    if (!enabled || !bar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const footer = document.querySelector('.studio-contact');
      /* offsetTop and offsetHeight ignore the slide-away transform, so the bar doesn't flicker at the edge */
      const away = !!footer && footer.getBoundingClientRect().top < bar.offsetTop + bar.offsetHeight + 48;
      bar.toggleAttribute('data-footer', away);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      bar.removeAttribute('data-footer');
    };
  }, [ref, enabled]);
}

/* The floating bar hides while the visitor scrolls down and stays out of the way when they stop to read.
   A clear scroll up, the mouse near the top edge, keyboard focus or an open chapter list bring it back. */
function useNavAutoHide(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const nav = ref.current;
    if (!enabled || !nav) return;
    const TOP = 80; // always visible above this scroll position
    const SLOP = 6; // ignore jitter smaller than this
    const EDGE = 48; // how near the top of the window the mouse has to come
    // going back a few lines to reread is not a call for the menu
    const clearUp = () => Math.min(200, Math.max(140, window.innerHeight * 0.18));
    let hidden = false;
    let turn = window.scrollY; // highest point since the bar came out, lowest point since it hid
    let raf = 0;
    let leave = 0;
    let scrolledAt = 0;
    let keyboardInside = false;
    let picking = false; // the chapter list is open
    let peeking = false; // out only because the mouse is near the top

    const show = () => { hidden = false; turn = window.scrollY; nav.removeAttribute('data-hidden'); };
    const hide = () => { hidden = true; peeking = false; turn = window.scrollY; nav.setAttribute('data-hidden', 'true'); };
    const stayOut = () => window.scrollY < TOP || keyboardInside || picking;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (stayOut()) {
        if (hidden) show();
        turn = y;
        if (y < TOP) peeking = false;
      } else if (hidden) {
        turn = Math.max(turn, y);
        if (turn - y >= clearUp()) show();
      } else {
        turn = Math.min(turn, y);
        if (y - turn > SLOP) hide();
      }
    };
    const onScroll = () => {
      scrolledAt = performance.now();
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (event.clientY <= EDGE) {
        window.clearTimeout(leave);
        leave = 0;
        // not while the page is still moving, or the bar would flicker after a press on one of its links
        if (hidden && performance.now() - scrolledAt > 150) { show(); peeking = true; }
      } else if (peeking && !leave && event.clientY > nav.offsetTop + nav.offsetHeight + 24) {
        leave = window.setTimeout(() => {
          leave = 0;
          if (peeking && !stayOut()) hide();
        }, 300);
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      let viaKeyboard = true;
      try {
        viaKeyboard = !!target?.matches(':focus-visible');
      } catch {
        // no :focus-visible support: treat every focus as keyboard focus
      }
      if (!viaKeyboard) return;
      keyboardInside = true;
      show();
    };
    const onFocusOut = () => {
      keyboardInside = false;
      picking = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement | null)?.closest('select')) picking = true;
    };
    const onPicked = () => {
      picking = false;
      keyboardInside = false;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    nav.addEventListener('focusin', onFocusIn);
    nav.addEventListener('focusout', onFocusOut);
    nav.addEventListener('pointerdown', onPointerDown);
    nav.addEventListener('change', onPicked);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(leave);
      nav.removeAttribute('data-hidden');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      nav.removeEventListener('focusin', onFocusIn);
      nav.removeEventListener('focusout', onFocusOut);
      nav.removeEventListener('pointerdown', onPointerDown);
      nav.removeEventListener('change', onPicked);
    };
  }, [ref, enabled]);
}

function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return <div ref={barRef} className="progress" aria-hidden="true" />;
}

/* ---------- Small components ---------- */
function Clocks() {
  // empty until the page is in the browser, so the server HTML and the first browser render are identical
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const t = useT();
  const time = (timeZone: string) => (now ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(now) : '--:--');
  return (
    <p className="clocks">
      <span>{t('Cairo', 'القاهرة')} <time>{time('Africa/Cairo')}</time></span>
    </p>
  );
}



/* The page on screen, without its language (see lang.tsx): / or /work/<slug>. Links keep the reader's language. */
function useRoute(initialPath?: string) {
  const where = () => (typeof window === 'undefined' ? '/' : window.location.pathname);
  // the server renders the route it is given; the browser reads the address bar (the same value, so hydration matches)
  const [path, setPath] = useState(() => basePath(initialPath !== undefined ? initialPath : where()));
  const homeScroll = useRef(0);
  const current = useRef(path);
  useEffect(() => {
    const sync = () => {
      // Back or Forward across a language switch: that page loads whole, with its own styles and language
      if (langOf(where()) !== (document.documentElement.lang === 'ar' ? 'ar' : 'en')) { window.location.reload(); return; }
      const next = basePath(where());
      // a #hash link (about / work / contact) also fires popstate: the path is the same, so leave the scroll to the browser
      const changed = next !== current.current;
      current.current = next;
      setPath(next);
      if (changed && next === '/') {
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => window.scrollTo({ top: homeScroll.current, behavior: 'instant' as ScrollBehavior })));
      }
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const navigate = (to: string) => {
    const target = basePath(to);
    if (target === current.current) return;
    if (current.current === '/') homeScroll.current = window.scrollY;
    window.history.pushState({}, '', pageHref(target, document.documentElement.lang === 'ar' ? 'ar' : 'en'));
    current.current = target;
    flushSync(() => setPath(target));
    window.scrollTo({ top: target === '/' ? homeScroll.current : 0, behavior: 'instant' });
    // keyboard and screen-reader users land on the new page, not on <body>
    window.requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  };
  return [path, navigate] as const;
}

/* One list for the header, the floating bar and the drawer, in the order the sections appear on the page. */
const homeSectionsEn = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'process', label: 'How I work' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
];
const homeSectionsAr = [
  { id: 'work', label: 'أعمالي' },
  { id: 'about', label: 'عنّي' },
  { id: 'process', label: 'منهجية العمل' },
  { id: 'testimonials', label: 'قالوا عنّي' },
  { id: 'contact', label: 'التواصل' },
];
const useSections = () => (useLang() === 'ar' ? homeSectionsAr : homeSectionsEn);

function FloatingNav({ openMenu }: { openMenu: () => void }) {
  const [section, setSection] = useState('');
  const dock = useRef<HTMLElement>(null);
  const homeSections = useSections(), t = useT(), flip = useSwitch(), ar = useLang() === 'ar';
  /* the same hide-on-scroll-down as the case pages, so the bar never sits over the text */
  useNavAutoHide(dock, true);
  useStepAsideAtFooter(dock);
  useEffect(() => {
    const nodes = document.querySelectorAll('.studio > section:not(.stage), .studio-contact');
    const update = () => {
      let id = '';
      nodes.forEach(node => {
        if (node.getBoundingClientRect().top < innerHeight * .45) id = node.id;
      });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) id = 'contact';
      setSection(id);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <nav ref={dock} aria-label={t('Quick navigation', 'تنقّل سريع')} className="dock" inert={!section}>
    <button type="button" className="dock-lang" onClick={flip} lang={ar ? 'en' : 'ar'} >{ar ? 'English' : 'العربية'}</button>
    <a href="#top" aria-label={t('Back to top', 'إلى الأعلى')}><HMark/></a>
    {homeSections.map(({ id, label }) => <a key={id} href={'#'+id} aria-current={section === id ? 'location' : undefined}>{label}</a>)}
    <button onClick={openMenu} aria-label={t('Open navigation', 'فتح القائمة')}><Menu size={20}/></button>
  </nav>;
}


/* Client logos as a slow, single-colour band under the hero. The second copy only makes the loop seamless and is hidden from assistive tech.
   It pauses on hover and on keyboard focus, and stands still for reduced motion. */
function LogoMarquee() {
  const t = useT();
  const row = (copy: boolean) => <ul className="logo-marquee-row" aria-hidden={copy || undefined}>{clients.map(client =>
    <li key={client.name} style={{'--logo-h': Math.min(48, Math.round(Math.sqrt(3200 * client.h / client.w)))} as React.CSSProperties}>
      <img loading="lazy" src={client.src} alt={copy ? '' : client.name} width={client.w} height={client.h}/>
    </li>)}</ul>;
  return <section className="logo-marquee" aria-labelledby="logo-marquee-title">
    <div className="logo-marquee-head">
      <h2 id="logo-marquee-title">{t('Clients I’ve designed for', 'جهات صمّمتُ لها')}</h2>
    </div>
    <div className="logo-marquee-viewport"><div className="logo-marquee-track">{row(false)}{row(true)}</div></div>
  </section>;
}

function Home({ navigate }: { navigate: (path: string) => void }) {
  const menu = useRef<HTMLDialogElement>(null);
  const homeSections = useSections(), t = useT(), flip = useSwitch(), ar = useLang() === 'ar';
  const openCase = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const to = linkPath(event.currentTarget);
    const art = event.currentTarget.closest('[data-project]')?.querySelector<HTMLElement>('[data-art]');
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(to);
      return;
    }
    if (art) art.style.viewTransitionName = 'project-cover';
    document.startViewTransition(() => navigate(to));
  };
  const links = <>
    <a href="#top">{t('Home', 'الرئيسية')}</a>{homeSections.map(({ id, label }) => <a key={id} href={'#'+id}>{label}</a>)}
  </>;
  return (
    <main id="main" tabIndex={-1} className="studio">
      <Opening/>
      <ScrollThread/>
      <FloatingNav openMenu={() => menu.current?.showModal()}/>
      <GazeHero openMenu={() => menu.current?.showModal()} linkedin={LINKEDIN} behance={BEHANCE}/>
      <dialog className="drawer gz-drawer" ref={menu} aria-label={t('Navigation', 'القائمة')} onClick={() => menu.current?.close()}>
        <button aria-label={t('Close menu', 'إغلاق القائمة')}><X /></button>
        <nav>{links}<a href={CV} target="_blank" rel="noreferrer">{t('Resume', 'السيرة الذاتية')} <span aria-hidden="true">{ar ? '↖' : '↗'}</span></a><button type="button" className="drawer-lang" onClick={flip} lang={ar ? 'en' : 'ar'}>{ar ? 'English' : 'العربية'}</button></nav>
      </dialog>
      <LogoMarquee/>
      <WorkPile openCase={openCase} behance={BEHANCE}/>
      <AboutPhone/>
      <HowIWork openCase={openCase}/>
      <Company linkedin={LINKEDIN}/>
    </main>
  );
}

function HomeFooter({ home }: { home: boolean }) {
  const t = useT(), ar = useLang() === 'ar';
  return (
    <footer id="contact" className="studio-contact">
      {home ? <ContactOpening email={EMAIL} linkedin={LINKEDIN} behance={BEHANCE}/> : <>
        <div>
          {/* Arabic letters join, so the Arabic heading is not split into letters */}
          <h2 data-reveal>{ar ? 'للتواصل' : <Lettering text="Let’s talk."/>}</h2>
          <p className="availability">{t('Open to UX roles in Egypt and Saudi Arabia, remote or hybrid.', 'متاح لوظائف تجربة المستخدم في مصر والسعودية، عن بُعد أو بنظام هجين.')}</p>
          {ar ? <a href={`mailto:${EMAIL}`}><span dir="ltr">{EMAIL}</span> <ArrowUpLeft/></a> : <a href={`mailto:${EMAIL}`}>{EMAIL} <ArrowUpRight/></a>}
        </div>
        <nav aria-label={t('Contact links', 'روابط التواصل')}>
          <a href={LINKEDIN}>LinkedIn {ar ? <ArrowUpLeft/> : <ArrowUpRight/>}</a>
          <a href={BEHANCE}>Behance {ar ? <ArrowUpLeft/> : <ArrowUpRight/>}</a>
          <a href="/cv.pdf?v=4" target="_blank" rel="noreferrer">{t('Resume', 'السيرة الذاتية')} {ar ? <ArrowUpLeft/> : <ArrowUpRight/>}</a>
        </nav>
      </>}
      <div className="closing-name" aria-hidden="true" dir="ltr" lang="en">Higazy.</div>
      <div className="signature">
        <a className="wordmark" href="#top" dir="ltr" aria-label={t('Higazy home', 'حجازي، الصفحة الرئيسية')}><HMark/>IGAZY<span>.</span></a>
        <Clocks/>
        <a href="#top">{t('Back to top', 'إلى الأعلى')} <ArrowUp/></a>
      </div>
    </footer>
  );
}

function CaseMenu() {
  const [links, setLinks] = useState<{id:string; label:string}[]>([]);
  const [chapter, setChapter] = useState('');
  const picker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLAnchorElement>('.cs-toc a'))
      .map(link => ({id: link.hash.slice(1), label: link.textContent || link.hash}));
    setLinks(items);
    const update = () => {
      let active = '';
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= innerHeight * .36) active = item.id;
      }
      setChapter(active);
      // how far through the case study the reader is, drawn as the thin line under the chapter name
      const max = document.documentElement.scrollHeight - innerHeight;
      picker.current?.style.setProperty('--read', String(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  const index = links.findIndex(item => item.id === chapter);
  const t = useT();
  const intro = t('Introduction', 'المقدمة');
  return <span className="chapter-picker" ref={picker}>
    <span className="chapter-name" aria-hidden="true">{index >= 0 ? links[index].label : intro}</span>
    <span className="chapter-count" aria-hidden="true">{index >= 0 ? `${index + 1}/${links.length}` : ''}</span>
    <ChevronDown size={16} aria-hidden="true"/>
    <i className="chapter-read" aria-hidden="true"/>
    <select aria-label={t('Jump to chapter', 'الانتقال إلى قسم')} value={chapter} onChange={event => {
    const id = event.target.value;
    document.getElementById(id || 'main')?.scrollIntoView({behavior:'instant'});
  }}>
    <option value="">{intro}</option>
    {links.map(({id,label}) => <option key={id} value={id}>{label}</option>)}
  </select></span>;
}

/* The place on the page is kept across the switch. It is measured as how far through the current section the top of the screen is. */
const PLACES = ['top', 'work', 'about', 'process', 'testimonials', 'contact'];
function placeNow() {
  let at = { id: 'top', f: 0 };
  // a case study keeps its place by its chapters
  const ids = document.querySelector('.case-page') ? ['top', ...Array.from(document.querySelectorAll<HTMLAnchorElement>('.cs-toc a')).map(a => a.hash.slice(1)), 'process', 'contact'] : PLACES;
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + scrollY;
    if (scrollY >= top - 2) at = { id, f: (scrollY - top) / Math.max(1, el.offsetHeight) };
  }
  return at;
}
function placeBack({ id, f }: { id: string; f: number }) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + scrollY;
  scrollTo({ top: top + f * el.offsetHeight, behavior: 'instant' });
}

/* Each language has its own stylesheet; the build names both in every page (scripts/prerender.mjs). The dev server has one, so nothing is swapped there. */
const sheetOf = (lang: Lang) => document.querySelector<HTMLMetaElement>(`meta[name="styles-${lang}"]`)?.content;
const mainSheets = () => Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).filter(link => /\/assets\/[^/]+\.css$/.test(new URL(link.href).pathname));
function stylesFor(lang: Lang) {
  const href = sheetOf(lang);
  if (!href || mainSheets().some(link => link.getAttribute('href') === href)) return Promise.resolve();
  return new Promise<void>(done => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = link.onerror = () => done();
    document.head.appendChild(link);
  });
}
function dropStylesOtherThan(lang: Lang) {
  const href = sheetOf(lang);
  if (href) mainSheets().filter(link => link.getAttribute('href') !== href).forEach(link => link.remove());
}
/** The Arabic faces, before the page turns over, so the words don't jump as they arrive. Never waits long. */
const arabicFaces = () => Promise.race([
  Promise.all(['400', '500', '700'].map(weight => document.fonts.load(`${weight} 20px "Thmanyah Sans"`, 'عربي'))).catch(() => {}),
  new Promise(done => setTimeout(done, 1500)),
]);

function App({ initialPath }: { initialPath?: string } = {}) {
  const [path, navigate] = useRoute(initialPath);
  const [lang, setLang] = useState<Lang>(() => langOf(initialPath !== undefined ? initialPath : typeof window === 'undefined' ? '/' : window.location.pathname));
  const switching = useRef(false);
  /* The switch: the same page in the other language, at the same place. English and Arabic pages have their own styles
     (the Arabic ones mirror the layout and bring the Arabic faces), so those load first, then the page turns over in place. */
  const flip = async () => {
    if (switching.current) return;
    switching.current = true;
    const next: Lang = lang === 'ar' ? 'en' : 'ar';
    try {
      await Promise.all([stylesFor(next), next === 'ar' ? preloadArabicCase(path) : null]);
      if (next === 'ar') await arabicFaces();
    } catch { /* the page still turns over; the styles arrive when they can */ }
    const at = placeNow();
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    history.replaceState(history.state, '', pageHref(path, next) + location.hash);
    flushSync(() => setLang(next));
    dropStylesOtherThan(next);
    switching.current = false;
    // a case study's pictures above the reader would load late and push the page: load them now, then settle the place again as they arrive
    const pics = Array.from(document.querySelectorAll<HTMLImageElement>('.case-page img'));
    pics.forEach(img => { img.loading = 'eager'; });
    placeBack(at);
    // once more after the sections have measured themselves
    requestAnimationFrame(() => placeBack(at));
    if (pics.length) {
      let left = 8;
      const settle = () => { placeBack(at); if (--left > 0 && pics.some(img => !img.complete)) setTimeout(settle, 120); };
      setTimeout(settle, 120);
      Promise.all(pics.map(img => img.decode().catch(() => {}))).then(() => placeBack(at));
    }
  };
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  /* on an Arabic page, the other Arabic case studies load once the page has settled, so moving between them is instant */
  useEffect(() => {
    if (lang !== 'ar') return;
    const id = setTimeout(() => { void preloadArabicCases(); }, 2500);
    return () => clearTimeout(id);
  }, [lang]);
  const isWijha = path === WIJHA_PATH;
  const isFanId = path === FANID_PATH;
  const isFilm = path === FILM_PATH;
  const isStc = path === STC_PATH;
  const isBookFair = path === BOOKFAIR_PATH;
  const isCase = isWijha || isFanId || isFilm || isStc || isBookFair;
  const goWork = () => {
    navigate('/');
    requestAnimationFrame(() => {
      if (window.scrollY < window.innerHeight * .5) document.getElementById('work')?.scrollIntoView({ behavior: 'instant' });
    });
  };
  useEffect(() => {
    applyRouteHead(pageHref(path, lang));
  }, [path, lang]);
  useReveal([path, lang]);
  // false on the server and on the first render; true only for a fine pointer without reduced motion
  const pointerEffects = useMotionAllowed() === true;
  useSpotlight(pointerEffects);
  const navRef = useRef<HTMLElement>(null);
  useNavAutoHide(navRef, isCase);
  useStepAsideAtFooter(navRef, isCase);
  // Runs after the opening screen has read the last visit, so it plays at most once per visit.
  useEffect(() => { markVisit(); }, [path]);

  return (
    <LangContext.Provider value={lang}><SwitchContext.Provider value={flip}>
      <a className="skip-link" href="#main">{lang === 'ar' ? 'انتقال إلى المحتوى' : 'Skip to content'}</a>
      {isCase && <>
        {pointerEffects && <Cursor />}
        <ScrollProgress />
        <header className="nav-wrap" ref={navRef}>
          <nav className="nav-pill" aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}>
            <a href="#work" onClick={event => { event.preventDefault(); goWork(); }} data-magnetic>{lang === 'ar' ? <><ArrowRight size={16}/> الأعمال</> : <><ArrowLeft size={16}/> Work</>}</a>
            <CaseMenu key={path + lang}/>
            <button type="button" className="nav-lang" lang={lang === 'ar' ? 'en' : 'ar'} onClick={flip} data-magnetic>{lang === 'ar' ? 'English' : 'العربية'}</button>
            <a href="#contact" data-magnetic>{lang === 'ar' ? 'التواصل' : 'Contact'}</a>
          </nav>
        </header>
      </>}
      {isCase ? (
        <main id="main" tabIndex={-1} className="case-page" key={path + lang}>
          <div id="top"/>
          {lang === 'ar' ? <ArabicCase path={path} onBack={goWork} /> : isFanId ? <FanIdCase onBack={goWork} /> : isFilm ? <FilmSaudiCase onBack={goWork} /> : isStc ? <StcInspectorCase onBack={goWork} /> : isBookFair ? <BookFairCase onBack={goWork} /> : <CaseStudy onBack={goWork} />}
          <RelatedCaseStudies currentPath={path} onNavigate={navigate} />
        </main>
      ) : (
        <Home key={lang} navigate={navigate} />
      )}
      <HomeFooter key={`footer-${path}-${lang}`} home={!isCase}/>
      <Analytics /><SpeedInsights />
    </SwitchContext.Provider></LangContext.Provider>
  );
}

export default App;
