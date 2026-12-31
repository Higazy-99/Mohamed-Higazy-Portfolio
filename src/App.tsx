import { Lettering } from './Signal';
import Opening, { markVisit } from './Opening';
import ScrollThread from './ScrollThread';
import { WIJHA_PATH, FANID_PATH, FILM_PATH, STC_PATH, BOOKFAIR_PATH } from './selection';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { ChevronDown, ArrowLeft, ArrowUpRight, Menu, ArrowUp, X } from 'lucide-react';
import { useEffect, useRef, useState, type RefObject } from 'react';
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
  const time = (timeZone: string) => (now ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(now) : '--:--');
  return (
    <p className="clocks">
      <span>Cairo <time>{time('Africa/Cairo')}</time></span>
    </p>
  );
}



function useRoute(initialPath?: string) {
  const clean = () => (typeof window === 'undefined' ? '/' : window.location.pathname).replace(/\/$/, '') || '/';
  // the server renders the route it is given; the browser reads the address bar (the same value, so hydration matches)
  const [path, setPath] = useState(() => (initialPath !== undefined ? initialPath.replace(/\/$/, '') || '/' : clean()));
  const homeScroll = useRef(0);
  const current = useRef(path);
  useEffect(() => {
    const sync = () => {
      const next = clean();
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
    if (to === window.location.pathname) return;
    if (window.location.pathname === '/') homeScroll.current = window.scrollY;
    window.history.pushState({}, '', to);
    current.current = to.replace(/\/$/, '') || '/';
    flushSync(() => setPath(current.current));
    window.scrollTo({ top: to === '/' ? homeScroll.current : 0, behavior: 'instant' });
    // keyboard and screen-reader users land on the new page, not on <body>
    window.requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  };
  return [path, navigate] as const;
}

/* One list for the header, the floating bar and the drawer, in the order the sections appear on the page. */
const homeSections = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'process', label: 'How I work' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
];

function FloatingNav({ openMenu }: { openMenu: () => void }) {
  const [section, setSection] = useState('');
  const dock = useRef<HTMLElement>(null);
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
  return <nav ref={dock} aria-label="Quick navigation" className="dock" inert={!section}>
    <a href="#top" aria-label="Back to top"><HMark/></a>
    {homeSections.map(({ id, label }) => <a key={id} href={'#'+id} aria-current={section === id ? 'location' : undefined}>{label}</a>)}
    <button onClick={openMenu} aria-label="Open navigation"><Menu size={20}/></button>
  </nav>;
}


/* Client logos as a slow, single-colour band under the hero. The second copy only makes the loop seamless and is hidden from assistive tech.
   It pauses on hover and on keyboard focus, and stands still for reduced motion. */
function LogoMarquee() {
  const row = (copy: boolean) => <ul className="logo-marquee-row" aria-hidden={copy || undefined}>{clients.map(client =>
    <li key={client.name} style={{'--logo-h': Math.min(48, Math.round(Math.sqrt(3200 * client.h / client.w)))} as React.CSSProperties}>
      <img loading="lazy" src={client.src} alt={copy ? '' : client.name} width={client.w} height={client.h}/>
    </li>)}</ul>;
  return <section className="logo-marquee" aria-labelledby="logo-marquee-title">
    <div className="logo-marquee-head">
      <h2 id="logo-marquee-title">Clients I’ve designed for</h2>
    </div>
    <div className="logo-marquee-viewport"><div className="logo-marquee-track">{row(false)}{row(true)}</div></div>
  </section>;
}

function Home({ navigate }: { navigate: (path: string) => void }) {
  const menu = useRef<HTMLDialogElement>(null);
  const openCase = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const to = event.currentTarget.pathname;
    const art = event.currentTarget.closest('[data-project]')?.querySelector<HTMLElement>('[data-art]');
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(to);
      return;
    }
    if (art) art.style.viewTransitionName = 'project-cover';
    document.startViewTransition(() => navigate(to));
  };
  const links = <>
    <a href="#top">Home</a>{homeSections.map(({ id, label }) => <a key={id} href={'#'+id}>{label}</a>)}
  </>;
  return (
    <main id="main" tabIndex={-1} className="studio">
      <Opening/>
      <ScrollThread/>
      <FloatingNav openMenu={() => menu.current?.showModal()}/>
      <GazeHero openMenu={() => menu.current?.showModal()} linkedin={LINKEDIN} behance={BEHANCE}/>
      <dialog className="drawer gz-drawer" ref={menu} aria-label="Navigation" onClick={() => menu.current?.close()}>
        <button aria-label="Close menu"><X /></button>
        <nav>{links}<a href="/cv.pdf?v=3" target="_blank" rel="noreferrer">Resume <span aria-hidden="true">↗</span></a></nav>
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
  return (
    <footer id="contact" className="studio-contact">
      {home ? <ContactOpening email={EMAIL} linkedin={LINKEDIN} behance={BEHANCE}/> : <>
        <div>
          <h2 data-reveal><Lettering text="Let’s talk."/></h2>
          <p className="availability">Open to UX roles in Egypt and Saudi Arabia, remote or hybrid.</p>
          <a href={`mailto:${EMAIL}`}>{EMAIL} <ArrowUpRight/></a>
        </div>
        <nav aria-label="Contact links">
          <a href={LINKEDIN}>LinkedIn <ArrowUpRight/></a>
          <a href={BEHANCE}>Behance <ArrowUpRight/></a>
          <a href="/cv.pdf?v=3" target="_blank" rel="noreferrer">Resume <ArrowUpRight/></a>
        </nav>
      </>}
      <div className="closing-name" aria-hidden="true">Higazy.</div>
      <div className="signature">
        <a className="wordmark" href="#top" aria-label="Higazy home"><HMark/>IGAZY<span>.</span></a>
        <Clocks/>
        <a href="#top">Back to top <ArrowUp/></a>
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
  return <span className="chapter-picker" ref={picker}>
    <span className="chapter-name" aria-hidden="true">{index >= 0 ? links[index].label : 'Introduction'}</span>
    <span className="chapter-count" aria-hidden="true">{index >= 0 ? `${index + 1}/${links.length}` : ''}</span>
    <ChevronDown size={16} aria-hidden="true"/>
    <i className="chapter-read" aria-hidden="true"/>
    <select aria-label="Jump to chapter" value={chapter} onChange={event => {
    const id = event.target.value;
    document.getElementById(id || 'main')?.scrollIntoView({behavior:'instant'});
  }}>
    <option value="">Introduction</option>
    {links.map(({id,label}) => <option key={id} value={id}>{label}</option>)}
  </select></span>;
}

function App({ initialPath }: { initialPath?: string } = {}) {
  const [path, navigate] = useRoute(initialPath);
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
    applyRouteHead(path);
  }, [path]);
  useReveal([path]);
  // false on the server and on the first render; true only for a fine pointer without reduced motion
  const pointerEffects = useMotionAllowed() === true;
  useSpotlight(pointerEffects);
  const navRef = useRef<HTMLElement>(null);
  useNavAutoHide(navRef, isCase);
  useStepAsideAtFooter(navRef, isCase);
  // Runs after the opening screen has read the last visit, so it plays at most once per visit.
  useEffect(() => { markVisit(); }, [path]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {isCase && <>
        {pointerEffects && <Cursor />}
        <ScrollProgress />
        <header className="nav-wrap" ref={navRef}>
          <nav className="nav-pill" aria-label="Main navigation">
            <a href="/#work" onClick={event => { event.preventDefault(); goWork(); }} data-magnetic><ArrowLeft size={16}/> Work</a>
            <CaseMenu key={path}/>
            <a href="#contact" data-magnetic>Contact</a>
          </nav>
        </header>
      </>}
      {isCase ? (
        <main id="main" tabIndex={-1} className="case-page" key={path}>
          <div id="top"/>
          {isFanId ? <FanIdCase onBack={goWork} /> : isFilm ? <FilmSaudiCase onBack={goWork} /> : isStc ? <StcInspectorCase onBack={goWork} /> : isBookFair ? <BookFairCase onBack={goWork} /> : <CaseStudy onBack={goWork} />}
          <RelatedCaseStudies currentPath={path} onNavigate={navigate} />
        </main>
      ) : (
        <Home navigate={navigate} />
      )}
      <HomeFooter key={`footer-${path}`} home={!isCase}/>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
