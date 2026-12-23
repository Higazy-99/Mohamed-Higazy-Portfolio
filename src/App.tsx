import { Lettering } from './Signal';
import Opening, { markVisit } from './Opening';
import CoverArt from './CoverArt';
import ScrollThread from './ScrollThread';
import { highlights, WIJHA_PATH, FANID_PATH, FILM_PATH, STC_PATH, BOOKFAIR_PATH } from './selection';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { ChevronDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Download, MapPin, Menu, Plus, ArrowUp, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useId, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import projects from './projects.json';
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
import { HeroSequence, NightSky, PracticeShape } from './StudioMotion';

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
  { name: 'TAM', src: '/logos/tam.webp', w: 230, h: 80 },
  { name: 'Diriyah Company', src: '/logos/diriyah.webp', w: 144, h: 144 },
  { name: 'Golf Saudi', src: '/logos/golf-saudi.webp', w: 163, h: 120 },
  { name: 'Misk Foundation', src: '/logos/misk.webp', w: 230, h: 116 },
  { name: 'Tarjim Initiative', src: '/logos/tarjim.webp', w: 380, h: 140 },
  { name: 'King Salman Foundation', src: '/logos/king-salman-foundation.webp', w: 160, h: 132 },
  { name: 'Literature, Publishing & Translation Commission', src: '/logos/lptc.webp', w: 267, h: 112 },
  { name: 'Film Commission', src: '/logos/film-commission.webp', w: 328, h: 66 },
  { name: 'Jameel Finance', src: '/logos/jameel-finance.webp', w: 156, h: 128 },
  { name: 'Hawi', src: '/logos/hawi.webp', w: 339, h: 88 },
  { name: 'innovaDigits', src: '/logos/innovadigits.webp', w: 414, h: 68 },
];


const testimonials = [
  {
    quote: "Throughout our collaboration, we worked together across the end-to-end UX process—from analyzing complex problems and identifying usability issues to exploring solutions and translating insights into thoughtful user experiences. Mohamed consistently demonstrated strong UX knowledge, analytical thinking, and the ability to approach challenges from both user and business perspectives.",
    name: "Rawan Adel",
    role: "Senior Product Designer, TETCO",
    relation: "Worked together for nearly three years on POCs, UX audits and design systems",
  },
  {
    quote: "Working with Mohamed from 2023 to 2026 on high-end UX/UI projects for the Saudi Government was an absolute privilege. As a UX & CX expert, he has a rare talent for translating complex user needs into seamless experiences, helping us deliver over 25 Proof of Concepts and drive major product enhancements. But beyond his impressive professional skills, Mohamed’s greatest asset is his character. He leads with empathy, listens actively, and brings a collaborative, positive energy to every room. He doesn't just design for users; he cares for his team just as deeply. Any organization would be lucky to have his talent and his heart.",
    name: "Salaheddine Ogontayo",
    role: "Senior Product Design Engineer",
    relation: "Worked together on the same team",
  },
  {
    quote: "As an associate UX instructor, Mohamed's passion for teaching and mentoring shines through in every class he leads. He has a unique talent for breaking down complex concepts into understandable parts, making the learning process engaging and enjoyable for our students.",
    name: "Muhammed M. Elsayed",
    role: "Senior UX Designer",
    relation: "Managed Mohamed as an associate UX instructor",
  },
  {
    quote: "His strong CX background and ability to see the user journey end-to-end always brought valuable perspective to our work. I also admire his genuine curiosity around AI and the way he continuously explores how it can improve both our design process and the overall user experience.",
    name: "Raneem Alnamlah",
    role: "Product Designer",
    relation: "Worked together at TAM",
  },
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

/**
 * Phones (<= 720px): the nav slides away while scrolling down and comes back on any scroll up.
 * It is always shown near the top of the page and while keyboard focus is inside it.
 * Only transform / opacity change (see home-a11y.css), so nothing in the page moves.
 */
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

function useNavAutoHide(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const nav = ref.current;
    if (!enabled || !nav) return;
    const small = window.matchMedia('(max-width: 720px)');
    const TOP = 80; // always visible above this scroll position
    const SLOP = 6; // ignore jitter smaller than this
    let last = window.scrollY;
    let raf = 0;
    let keyboardInside = false;

    const show = () => nav.removeAttribute('data-hidden');
    const hide = () => nav.setAttribute('data-hidden', 'true');

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (!small.matches || y < TOP || keyboardInside) {
        show();
        last = y;
        return;
      }
      if (Math.abs(y - last) < SLOP) return;
      if (y > last) hide();
      else show();
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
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
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    small.addEventListener('change', onScroll);
    nav.addEventListener('focusin', onFocusIn);
    nav.addEventListener('focusout', onFocusOut);
    return () => {
      cancelAnimationFrame(raf);
      show();
      window.removeEventListener('scroll', onScroll);
      small.removeEventListener('change', onScroll);
      nav.removeEventListener('focusin', onFocusIn);
      nav.removeEventListener('focusout', onFocusOut);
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
function TestiQuote({ text, who, limit = 400 }: { text: string; who: string; limit?: number }) {
  const [open, setOpen] = useState(false);
  const quoteId = useId();
  const long = text.length > limit;
  return (
    <>
      <blockquote id={quoteId} className={long && !open ? 'is-clamped' : undefined}><p>{text}</p></blockquote>
      {long && (
        <button type="button" className="testi-more" aria-expanded={open} aria-controls={quoteId} onClick={() => setOpen((value) => !value)}>
          {open ? 'Show less' : 'Read more'}<span className="sr-only"> of {who}’s recommendation</span>
        </button>
      )}
    </>
  );
}

/* Phones (and portrait tablets) stack the four recommendations instead of sliding them, matching the layout query in studio.css. */
const STACKED_TESTIMONIALS = '(max-width: 760px), (max-width: 1024px) and (orientation: portrait)';
function useStackedTestimonials() {
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(STACKED_TESTIMONIALS);
    const sync = () => setStacked(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return stacked;
}

function Testimonials() {
  const [active, setActive] = useState(0);
  const stacked = useStackedTestimonials();
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const move = (direction: number) => {
    const rail = track.current!;
    const target = rail.children[(active + direction + testimonials.length) % testimonials.length] as HTMLElement;
    rail.scrollTo({left: target.offsetLeft});
  };
  return (
    <>
      <div data-reveal>
        <h2 id="testimonials-title"><Lettering text="In good company"/></h2>
        <div className="pager">
          <button aria-label="Previous testimonial" onClick={() => move(-1)}><ArrowLeft/></button>
          <button aria-label="Next testimonial" onClick={() => move(1)}><ArrowRight/></button>
        </div>
        <p className="recommendations-context">A few words from the people I’ve designed, built and taught alongside.</p>
        <div className="recommendations-progress" role="status" aria-live="polite" aria-atomic="true">
          <span className="sr-only">Recommendation {active+1} of {testimonials.length}</span>
          <span aria-hidden="true">0{active+1}</span><i aria-hidden="true"><b style={{width: (active+1)*100/testimonials.length+'%'}}/></i><span aria-hidden="true">0{testimonials.length}</span>
        </div>
        <a href={LINKEDIN}>View on LinkedIn <ArrowUpRight size={16}/></a>
      </div>
      <div className="quotes" data-stacked={stacked || undefined} onKeyDown={e => {
          if (!stacked && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault();
            move(e.key === 'ArrowLeft' ? -1 : 1);
          }
        }} ref={track} tabIndex={stacked ? undefined : 0} aria-label="Professional recommendations" role="group" aria-roledescription={stacked ? undefined : 'carousel'}
        onScroll={e => {
          const rail = e.currentTarget;
          if (stacked) return;
          setActive(Math.round(rail.scrollLeft / (rail.children[1] as HTMLElement).offsetLeft));
        }}
        onPointerDown={e => {
          if (stacked || e.pointerType !== 'mouse' || e.button || (e.target as HTMLElement).closest('button')) return;
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={e => {
          if (drag.current !== null && Math.abs(drag.current - e.clientX) > 40) move(Math.sign(drag.current - e.clientX));
          drag.current = null;
        }}
        onPointerCancel={() => drag.current = null}>
        {testimonials.map((item,i) => <figure key={item.name} data-current={stacked || active===i} inert={!stacked && active!==i} aria-roledescription={stacked ? undefined : 'slide'} aria-label={stacked ? undefined : `${i+1} of ${testimonials.length}`}>
          <div className="voice-head"><span aria-hidden="true">“</span><small>0{i+1} / 0{testimonials.length}</small></div>
          <TestiQuote text={item.quote} who={item.name} limit={stacked ? 220 : 400}/>
          <figcaption><strong>{item.name}</strong>{item.role}<p className="recommendation-relation">{item.relation}</p></figcaption>
        </figure>)}
      </div>
    </>
  );
}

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

const stories: Record<string, string> = {
  [STC_PATH]: 'I mapped how a field inspector and an admin share one ticket, from assignment to the final report.',
  [FANID_PATH]: 'I compared four tournaments to design a fan journey from registration to the stadium gate.',
  [FILM_PATH]: 'I traced where filmmakers get stuck across three platforms and prioritized ten usability findings.',
  [WIJHA_PATH]: 'I explored how supervisors could review an AI recommendation before assigning work.',
  [BOOKFAIR_PATH]: 'I connected visitor wayfinding and signing queues with the organizer’s view of crowd levels.',
};

const practice = [
  {name: 'Research & benchmarking', path: FANID_PATH, text: 'I compare how existing products handle a task. For Fan-ID, I looked at how tickets, identity checks and transport worked together across four tournaments.'},
  {name: 'Journey mapping & service design', path: BOOKFAIR_PATH, text: 'I map what a visitor needs alongside the work behind the scenes. At the book fair, that meant connecting a visitor’s route with live crowd information for organizers.'},
  {name: 'Workflow design', path: STC_PATH, text: 'I turn business requirements into user stories and workflows. For STC, I wrote 44 user stories for two roles, inspector and admin, and mapped how one ticket moves between them across 15 screens.'},
  {name: 'UX audits', path: FILM_PATH, text: 'I trace a task across the service, rate blockers by severity and propose fixes. For Film Saudi, four high-severity issues shaped the first round of recommendations.'},
  {name: 'Concept design', path: WIJHA_PATH, text: 'I shape early product and service ideas into concepts and PoC screens a client can react to. For Wijha, a dispatch engine idea became four PoC screens.'},
  {name: 'AI-assisted prototyping', path: '', text: 'I turn proofs of concept into interactive prototypes with AI-assisted coding. I can try a flow, change how it responds to input and review the next version before handoff.'},
];

type OpenCase = (event: React.MouseEvent<HTMLAnchorElement>) => void;

function WorkGallery({ openCase }: { openCase: OpenCase }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const count = highlights.length;
  useEffect(() => { if (pinned) window.dispatchEvent(new Event('portfolio-step')); }, [active,pinned]);
  useLayoutEffect(() => {
    /* Phones (720px wide or less) get the five projects stacked, with their status, instead of a pinned scroll. */
    const query = matchMedia('(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference), (min-width: 721px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setPinned(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  useLayoutEffect(() => {
    const node = track.current;
    if (!pinned || !node) return;
    const cards = node.querySelectorAll<HTMLElement>('.slide');
    const update = () => {
      const distance = node.offsetHeight - node.firstElementChild!.clientHeight;
      const progress = -node.getBoundingClientRect().top / Math.max(1, distance);
      const position = Math.max(0, Math.min(1, progress)) * count;
      setActive(Math.min(count - 1, Math.floor(position)));
      node.style.setProperty('--fraction', String(position / count));
      cards.forEach((card, i) => {
        const offset = i + .5 - Math.max(.5, Math.min(count - .5, position));
        card.style.setProperty('--presence', String(Math.max(0, Math.min(1, (.7 - Math.abs(offset)) / .4))));
        card.style.setProperty('--reveal', String(Math.max(0, Math.min(1, (offset - .3) / .4))));
        card.style.setProperty('--fade', String(Math.min(1, Math.abs(offset))));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pinned, count]);

  function jump(i: number) {
    const node = track.current!;
    const start = window.scrollY + node.getBoundingClientRect().top;
    window.scrollTo({top: start + (node.offsetHeight - node.firstElementChild!.clientHeight) * (i + .5) / count, behavior: 'smooth'});
  }

  return (
    <div ref={track} className={pinned ? 'work-track pinned' : 'work-track'} style={pinned ? {height: (100 + count * 70) + 'svh'} : undefined}>
      <div className="gallery-frame">
        <div className="gallery-heading">
          <h2>Selected work</h2>
          <span>{pinned && <b>0{active+1} / </b>}0{count}{!pinned && ' projects'}</span>
        </div>
        <div className="slides">
          {highlights.map(({ project, title, detail, path }, i) =>
            <a className="slide" key={path} href={path} onClick={openCase} inert={pinned && active !== i}>
              <div className="artwork" style={{backgroundImage: `url(${project.cover})`}} data-project={path.split("/").pop()}>
                <CoverArt src={project.cover}/>
              </div>
              <div className="story">
                <small>{detail}</small>
                <h3>{title}</h3>
                <p>{stories[path]}</p>
                <span>{project.preview?.facts.find(([label]) => label === 'Status')?.[1]}</span>
                <strong>View case study <ArrowUpRight size={19}/></strong>
              </div>
            </a>)}
        </div>
        {pinned && <div className="chapters">
          {highlights.map(({ title }, i) =>
            <button key={title} aria-pressed={i === active} aria-label={title} onClick={() => jump(i)}>0{i+1}<span> &nbsp; {title}</span></button>)}
        </div>}
      </div>
      {/* Snap points, one per project, at the scroll position where that project is fully in view (the same spot jump() uses). */}
      {pinned && highlights.map(({ path }, i) => <span key={path} className="snap-mark" aria-hidden="true" style={{top: `calc((100% - 100svh) * ${(i + .5) / count})`}}/>)}
    </div>
  );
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
  /* the same hide-on-scroll-down as the case pages, so the bar never sits over the text on a phone */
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
      <h2 id="logo-marquee-title">Teams I’ve worked with</h2>
    </div>
    <div className="logo-marquee-viewport"><div className="logo-marquee-track">{row(false)}{row(true)}</div></div>
  </section>;
}

/* The hero strip starts one project in, so the first project is not shown twice in a row (strip, then Selected work). */
const featured = [...highlights.slice(1), highlights[0]];

function Home({ navigate }: { navigate: (path: string) => void }) {
  const [index, setIndex] = useState(0);
  const [method, setMethod] = useState(0);
  const current = featured[index];
  const menu = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const move = (direction: number) => setIndex(i => (i + direction + featured.length) % featured.length);
  const openCase = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const to = event.currentTarget.pathname;
    const art = event.currentTarget.querySelector<HTMLElement>('.artwork, picture');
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
      <HeroSequence>
      <section className="stage" aria-labelledby="intro-title">
        <aside className="rail">
          <button aria-label="Open menu" onClick={() => menu.current?.showModal()}><Menu size={26} /></button>
          <a href={LINKEDIN}>LinkedIn</a>
          <a href={BEHANCE}>Behance</a>
        </aside>
        <dialog className="drawer" ref={menu} aria-label="Navigation" onClick={() => menu.current?.close()}>
          <button aria-label="Close menu"><X /></button>
          <nav>{links}<a href="/cv.pdf?v=3" target="_blank" rel="noreferrer">Resume <span aria-hidden="true">↗</span></a></nav>
        </dialog>
        <header className="mast">
          <a className="wordmark" href="#top" aria-label="Higazy home"><HMark />IGAZY<span>.</span></a>
          <nav aria-label="Main navigation">{links}</nav>
          <a className="resume-link" href="/cv.pdf?v=3" target="_blank" rel="noreferrer">Resume <ArrowUpRight size={17}/></a>
        </header>
        <div className="scene">
          <NightSky/>
          <div className="hero-proof" aria-hidden="true">
            <span className="role">My work in numbers</span>
            <div><strong>25+</strong> Proofs of concept</div>
            <div><strong>5</strong> Advanced to live products</div>
            <div><strong>10+</strong> UX audits</div>
          </div>
          <div className="hero-lab" aria-hidden="true">
            <span className="role">Interactive prototyping</span>
            <strong>From PoC to <br/>prototype.</strong>
            <svg viewBox="0 0 290 80" fill="none" stroke="currentColor">
              <rect x="2" y="6" width="80" height="64" rx="6"/><path d="M12 19h59M12 29h33v29H12zM51 32h19M51 40h14"/>
              <path className="link-flow" d="M92 38h92m-8-7 8 7-8 7" strokeWidth="2"/>
              <rect x="194" y="6" width="92" height="64" rx="6"/><path d="M206 19h68M206 30h43"/>
              <rect x="206" y="43" width="36" height="14" rx="7" fill="currentColor"/>
              <path className="lab-pointer" fill="#0b0c0d" strokeWidth="2" d="m233 49 8 22 4-10 11-2z"/>
            </svg>
          </div>
          <div className="identity">
            <span className="role">UX Designer</span>
            <h1 id="intro-title"><span>Mohamed</span> <span>Higazy.</span></h1>
            <p><MapPin size={16}/> Giza, Egypt</p>
          </div>
          <div className="portrait">
            <img
              src="/portrait.webp"
              width={1672}
              height={941}
              alt="Portrait of Mohamed Higazy"
              fetchPriority="high"
              draggable={false}
            />
          </div>
          <div className="pitch">
            <h2>Making complex<br/>services simple.</h2>
            <p>Many users. Strict rules. Long journeys. I&nbsp;turn complex government and enterprise services into one clear experience.</p>
            <a href="#work">View selected work <ArrowDownRight size={19}/></a>
          </div>
        </div>
        <div className="strip" role="group" aria-label="Featured projects" aria-roledescription="carousel"
          onTouchStart={event => start.current = event.touches[0].clientX}
          onTouchEnd={event => {
            if (start.current === null) return;
            const dx = start.current - event.changedTouches[0].clientX;
            if (Math.abs(dx) > 55) move(Math.sign(dx));
            start.current = null;
          }}>
          <div className="paging">
            <span>Featured work</span>
            <div><b>0{index+1}</b><i><em style={{width: (index+1)*100/featured.length + '%'}}/></i>{String(featured.length).padStart(2, '0')}</div>
          </div>
          <a className="spot" href={current.path} onClick={openCase} aria-live="polite">
            <picture key={current.path}>
              <CoverArt src={current.project.cover} priority/>
            </picture>
            <div key={current.title}><strong>{current.title} <ArrowUpRight size={19}/></strong>{current.detail}</div>
          </a>
          <div className="pager">
            <button aria-label="Previous project" onClick={() => move(-1)}><ArrowLeft/></button>
            <button aria-label="Next project" onClick={() => move(1)}><ArrowRight/></button>
          </div>
        </div>
      </section>
      </HeroSequence>
      <LogoMarquee/>
      <section id="work" className="collection">
        <WorkGallery openCase={openCase}/>
        <details className="archive"><summary>More work on Behance <Plus/></summary>
          {projects.filter(project => project.url.startsWith('https')).map(project =>
            <a key={project.id} href={project.url} target="_blank" rel="noreferrer">
              {project.title}<img loading="lazy" src={`/archive/${project.id}.webp`} alt=""/><ArrowUpRight/>
            </a>)}
        </details>
      </section>
      <section id="about" className="bio">
        <div data-reveal>
          <h2><Lettering text="About me"/></h2>
          <img className="bio-photo" src="/frames/center.webp" loading="lazy" alt=""/>
          <a href="/cv.pdf?v=3" download>Download resume <Download size={16}/></a>
        </div>
        <div data-reveal>
          <p className="reading">{"I’m Mohamed, a UX Designer based in Giza. I’ve spent over three years designing complex services for government and enterprise teams, from early research to products that went live.".split(' ').map((word, i, words) =>
            <span key={i} style={{ animationRange: `entry 0% cover ${24 + 34 * i / words.length}%` }}>{word} </span>)}</p>
          <p>At Tabby, I helped customers resolve payment issues across three countries. That experience shaped the questions I asked at TAM. Where does the next step become unclear? Who takes over when something goes wrong?</p>
          <p>I use research, service blueprints and interactive prototypes to work through those questions with product and engineering teams.</p>
          <dl className="track-record" aria-label="Work in numbers">
            <div><dt>Proofs of concept designed</dt><dd>25+</dd></div>
            <div><dt>Advanced to live products</dt><dd>5</dd></div>
            <div><dt>Live products audited</dt><dd>10+</dd></div>
          </dl>
        </div>
        <div className="partners">
          <h3>Teams I’ve worked with</h3>
          <ul data-reveal>{clients.map((client, i) =>
            <li key={client.name} style={{transitionDelay: (i % 7) * 65 + "ms", '--logo-h': Math.min(58, Math.round(Math.sqrt(2300 * client.h / client.w)))} as React.CSSProperties}><img loading="lazy" src={client.src} alt={client.name} width={client.w} height={client.h}/></li>)}</ul>
        </div>
      </section>
      <section id="process" className="practice">
        <div className="method-visual">
          <h2 data-reveal><Lettering text="How I work"/></h2>
          <PracticeShape index={method}/>
        </div>
        <div data-reveal>
          {practice.map(({ name, text, path }, i) =>
            <details name="practice" key={name} open={i === method} onToggle={event => { if (event.currentTarget.open) setMethod(i); }}>
              <summary>{name} <Plus/></summary>
              <p>{text}</p>
              {path && <a href={path} onClick={openCase}>Explore {highlights.find(item => item.path === path)?.title} <ArrowUpRight size={17}/></a>}
            </details>)}
        </div>
      </section>
      <section id="testimonials" aria-labelledby="testimonials-title">
        <Testimonials/>
      </section>
    </main>
  );
}

function HomeFooter() {
  return (
    <footer id="contact" className="studio-contact">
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
      <HomeFooter key={`footer-${path}`}/>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
