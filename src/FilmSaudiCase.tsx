import CaseCover from './CaseCover';
import { SeeAll } from './SeeAll';
import { CaseSummary, useFoldList } from './MobileCase';
import CaseJourney from './CaseJourney';
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgePercent, Building2, ChevronDown, ChevronLeft, ChevronRight, FileCheck2, MapPin, MoveHorizontal, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { FlowDiagram, FlowList, IaDiagram, IaList, JourneyMap, flowDeltas, flowFacts, iaToBe } from './FilmDiagrams';
import './film.css';
import './case-layers.css';

/* UX audit case study: Film Saudi. Heuristic evaluation of film.sa and its connected platforms (Daw, Abde'a). */

const BASE = '/case/film-saudi';

/* Which sides of a horizontal scroller still hide content. Read after mount only (the page is prerendered). */
function useScrollEdges(ref: RefObject<HTMLElement | null>, dep?: unknown) {
  const [edges, setEdges] = useState({ start: false, end: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const max = el.scrollWidth - el.clientWidth;
      const start = el.scrollLeft > 4;
      const end = max - el.scrollLeft > 4;
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(read) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      ro?.disconnect();
    };
  }, [ref, dep]);
  return edges;
}

/* A wide diagram in a horizontal scroller: a visible hint and an edge fade show that there is more to the side. */
function ScrollFigure({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(ref);
  const hintId = useId();
  return (
    <div className="fs-fig-wrap" data-more-start={edges.start ? '' : undefined} data-more-end={edges.end ? '' : undefined}>
      <p className="fs-swipe" id={hintId}><MoveHorizontal size={16} strokeWidth={1.8} aria-hidden="true" />Swipe or scroll sideways to see the whole diagram.</p>
      <div className="fs-fig-box">
        <div className="fs-fig-scroll" ref={ref} tabIndex={0} role="region" aria-label={label} aria-describedby={hintId}>
          {children}
        </div>
      </div>
    </div>
  );
}

const meta = [
  { label: 'Client', value: 'Film Saudi' },
  { label: 'Year', value: '2025' },
  { label: 'Role', value: 'UX Designer' },
  { label: 'Team', value: 'With a Product Designer' },
  { label: 'Scope', value: 'Heuristic evaluation, journey, flows, IA' },
  { label: 'Tools', value: 'Miro' },
  { label: 'Status', value: 'Delivered, not yet tested' },
];

const summary = [
  { label: 'The problem', text: "Where filmmakers get stuck across Film Saudi, Daw and Abde'a." },
  { label: 'What I did', text: "A heuristic evaluation of four areas, every issue rated by severity, and how the journey, flows and structure should work." },
  { label: 'Outcome', text: "Audit delivered: ten findings, four of them High. Not yet tested with users." },
];

const stats = [
  { value: '10', label: 'Findings' },
  { value: '4', label: 'High severity' },
  { value: '6', label: 'Medium severity' },
  { value: '4', label: 'Areas reviewed' },
  { value: '4', label: 'Task scenarios' },
];

const toc = [
  ['context', 'Context'],
  ['method', 'Method'],
  ['as-is', 'Journey and flows today'],
  ['findings', 'Findings'],
  ['to-be', 'To-be'],
  ['ia', 'Structure'],
  ['next', 'Recommendations'],
];

const story = [
  { label: 'The situation', text: 'To use a film incentive in Saudi Arabia, a filmmaker moves across three platforms: Film Saudi, Daw and Abde\'a.' },
  { label: 'What I found', text: '10 usability issues in four areas. Four are High: they can stop a user from finishing a task.' },
  { label: 'What I propose', text: 'A five-stage improved journey, six flows with four redrawn and one new, a nine-tab structure, and a fix order that starts with the four High findings.' },
];

const goals = [
  { icon: BadgePercent, title: 'Get the incentive', text: 'Learn about the cash rebate and apply to a program.' },
  { icon: MapPin, title: 'Scout a location', text: 'Find the right place to shoot.' },
  { icon: Building2, title: 'Find a service provider', text: 'Find the companies and crew to work with.' },
  { icon: FileCheck2, title: 'Get the permits', text: 'Obtain permits and licenses, through Abde\'a.' },
];

type Severity = 'High' | 'Medium';
type Area = 'Navigation' | 'Incentive Program' | 'Discovery' | 'Forms';
const areas: Area[] = ['Navigation', 'Incentive Program', 'Discovery', 'Forms'];

type Shot = { src: string; w: number; h: number; alt: string; caption: string };
type Callout = { id: number; x: number; y: number; w: number; h: number; label: string; rec: number; shot?: number };
type Finding = { n: number; title: string; area: Area; severity: Severity; heuristics: string[]; issue: string; impact: string; rec: string[]; shots: Shot[]; callouts?: Callout[] };

const findings: Finding[] = [
  {
    n: 1, title: 'The header and hero compete with the content', area: 'Navigation', severity: 'High',
    heuristics: ['Aesthetic and minimalist design', 'Visibility of system status'],
    issue: 'The header takes a lot of vertical space, and three important links (About Us, FAQ and the language toggle) sit in a small utility row above the main navigation. In the hero, the headline and the value proposition are small and overpowered by the background image.',
    impact: 'Key links are easy to miss, and the page does not state its purpose or invite action at first glance.',
    rec: ['Move About Us, FAQ and the language toggle (AR/EN) into the main navigation, to reduce the height of the header.', 'Enlarge the headline and the value proposition and raise their contrast, so the text is the focal point over the image and states the purpose of the site right away.'],
    shots: [{ src: 'hero.webp', w: 1440, h: 834, alt: 'The Film Saudi home page: a small utility row above the main navigation, and a small headline over a large photo', caption: 'Home page, November 2025 (archived copy)' }],
    callouts: [
      { id: 1, x: 79.3, y: 1.9, w: 13.6, h: 3.4, label: 'Utility row: About Us, FAQ and the language toggle', rec: 0 },
      { id: 2, x: 31.7, y: 51.1, w: 36.7, h: 13.2, label: 'Headline and value proposition', rec: 1 },
    ],
  },
  {
    n: 2, title: 'FAQ: no search or filter', area: 'Discovery', severity: 'Medium',
    heuristics: ['Flexibility and efficiency of use'],
    issue: 'The FAQ page has no search or filter.',
    impact: 'The page is long and has many questions, so users have to scan it all by hand, which lowers efficiency.',
    rec: ['Add a search bar at the top that filters the questions in real time as the user types.', 'Add broad category filters, such as "Incentive Program", "Permits" and "Locations", to narrow the list quickly.'],
    shots: [{ src: 'faq.webp', w: 1440, h: 1100, alt: 'The FAQ page: a long list of questions grouped by topic, without a search field', caption: 'Frequently Asked Questions' }],
    callouts: [
      { id: 1, x: 19.3, y: 19.5, w: 61, h: 8, label: 'Where a search bar is missing', rec: 0 },
      { id: 2, x: 19.3, y: 27.5, w: 16, h: 4.6, label: 'Category headings that could become filters', rec: 1 },
    ],
  },
  {
    n: 3, title: 'Incentive pages: weak hierarchy in dense text blocks', area: 'Incentive Program', severity: 'Medium',
    heuristics: ['Aesthetic and minimalist design', 'Consistency and standards'],
    issue: 'On the Incentive Program page, the bold red heading and the body text are not clearly separated. On the Daw Feature Film Track page, the description, the requirements and the conditions all look the same, in a plain white block on a black page.',
    impact: 'Users have to read every line to find the key rules, which causes fatigue and slows them down. The Daw page also does not match the look of the main site.',
    rec: ['Increase the heading size and weight, and use a lighter gray for the body text, to build a clear hierarchy.', 'Align the Daw pages with the dark look and the color palette of the main site.', 'Use bolder headings and the accent colors for key numbers and rules, with more padding around the text.'],
    shots: [
      { src: 'incentive.webp', w: 1440, h: 1000, alt: 'The Incentive Program page with a red heading, a large text block and an image', caption: 'Incentive Program page' },
      { src: 'feature-track.webp', w: 452, h: 250, alt: 'The Feature Film Track terms in a white block on a black page', caption: 'Daw, Feature Film Track' },
    ],
    callouts: [
      { id: 1, x: 19.3, y: 19.5, w: 62, h: 18.5, label: 'Heading and body text run together', rec: 0 },
      { id: 2, x: 14.7, y: 29, w: 70.6, h: 62, label: 'White block on a black page', rec: 1, shot: 1 },
      { id: 3, x: 52, y: 60, w: 29, h: 19, label: 'Key figures inside plain bullets', rec: 2 },
    ],
  },
  {
    n: 4, title: 'CashBack: the Apply button is easy to miss', area: 'Incentive Program', severity: 'Medium',
    heuristics: ['Visibility of system status', 'Flexibility and efficiency of use'],
    issue: 'The "Apply for CashBack Program" button is an outlined secondary button, and the content around it is dense.',
    impact: 'The action has no visual priority. Users read through the descriptive text to find the core value, which takes longer and lowers efficiency.',
    rec: ['Make the button a primary element (solid color, larger), so it draws the eye and supports quick conversion.', 'Above the main description, add a bulleted or boxed list of the key benefits, such as "Up to 40% cash rebate".'],
    shots: [{ src: 'cashback.webp', w: 419, h: 223, alt: 'The CashBack Program page with an outlined Apply button', caption: 'CashBack Program page' }],
    callouts: [
      { id: 1, x: 65.2, y: 10, w: 19.8, h: 9.5, label: 'Outlined Apply button', rec: 0 },
      { id: 2, x: 49, y: 63.5, w: 32, h: 19, label: 'Key benefits buried in the text', rec: 1 },
    ],
  },
  {
    n: 5, title: 'Filters have no reset and take too much space', area: 'Discovery', severity: 'Medium',
    heuristics: ['User control and freedom', 'Flexibility and efficiency of use'],
    issue: 'On Scout locations and Find Service Providers, the filters have no Reset button. They sit in a sidebar, and the results show only one or two items per row.',
    impact: 'Without a reset, users must undo each filter by hand. The sidebar and the low density lead to poor visibility and too much vertical scrolling.',
    rec: ['Add a clear "Reset filters" button that restores the defaults instantly.', 'Move the primary filter controls to the top of the content area.', 'Increase the listing density to at least three locations per row, for example in a grid, to reduce scrolling.'],
    shots: [
      { src: 'locations.webp', w: 1440, h: 1300, alt: 'Scout locations: a sidebar filter and two cards per row', caption: 'Scout locations' },
      { src: 'providers.webp', w: 1440, h: 1300, alt: 'Find Service Providers: a sidebar filter and one card per row', caption: 'Find Service Providers' },
    ],
    callouts: [
      { id: 1, x: 66.5, y: 58.8, w: 7.6, h: 4, label: 'Filter button, no Reset', rec: 0 },
      { id: 2, x: 64.8, y: 32.5, w: 28.2, h: 33.5, label: 'Filters in a sidebar', rec: 1 },
      { id: 3, x: 7.2, y: 31.9, w: 55.6, h: 29.2, label: 'Two cards per row', rec: 2 },
      { id: 1, x: 66.5, y: 62.7, w: 8.5, h: 4.3, label: 'Filter button, no Reset', rec: 0, shot: 1 },
      { id: 2, x: 64.9, y: 41.2, w: 28.1, h: 28, label: 'Filters in a sidebar', rec: 1, shot: 1 },
      { id: 3, x: 7.2, y: 41.1, w: 55.6, h: 27, label: 'One card per row', rec: 2, shot: 1 },
    ],
  },
  {
    n: 6, title: 'Location detail: text and images are not shown together', area: 'Discovery', severity: 'Medium',
    heuristics: ['Flexibility and efficiency of use'],
    issue: 'On a location page, users have to scroll repeatedly to match the description with its images.',
    impact: 'This high-friction interaction increases cognitive load and lowers the efficiency of use.',
    rec: ['Redesign the location page to present the content and all its images in one cohesive section.', 'Add a horizontal image gallery or carousel linked to the content area, so users can browse the visuals without leaving the text.'],
    shots: [{ src: 'location-detail.webp', w: 630, h: 377, alt: 'A location detail page with a large photo, a description and related locations', caption: 'Location detail page' }],
    callouts: [
      { id: 1, x: 31.5, y: 63, w: 66, h: 17, label: 'Description text, far from the photos', rec: 0 },
      { id: 2, x: 0.5, y: 10, w: 70, h: 57, label: 'Large photo, separate from the text', rec: 1 },
    ],
  },
  {
    n: 7, title: 'External platforms open without a way back', area: 'Navigation', severity: 'High',
    heuristics: ['Consistency and standards'],
    issue: 'Choosing Daw in the Incentive Program menu, or Licenses & Permits in the main navigation, takes the user to a different platform (Daw, and Abde\'a) with its own look and its own navigation. There is no persistent link back to Film Saudi.',
    impact: 'The sudden change breaks the user\'s mental model, and people may feel trapped or unsure how to return. This raises the risk of abandoning the task.',
    rec: ['Open external platforms in a new browser tab, so Film Saudi stays one click away.', 'If they have to open in the same tab, add a prominent, permanent "Back to Film Saudi" link to the navigation of Daw and Abde\'a.'],
    shots: [
      { src: 'daw.webp', w: 1440, h: 900, alt: 'The Daw platform, visually different from Film Saudi, with no link back', caption: 'Daw, opened from the Incentive Program menu' },
      { src: 'abdea.webp', w: 447, h: 288, alt: 'The Abde\'a platform opened from Licenses and Permits', caption: 'Abde\'a, opened from Licenses & Permits' },
    ],
    callouts: [
      { id: 2, x: 6, y: 2, w: 88, h: 9, label: 'Daw navigation, with no link back to Film Saudi', rec: 1 },
      { id: 2, x: 1, y: 1.5, w: 98, h: 9.5, label: 'Abde\'a navigation, with no link back', rec: 1, shot: 1 },
    ],
  },
  {
    n: 8, title: 'The Arabic language switch fails in some browsers', area: 'Navigation', severity: 'High',
    heuristics: ['Consistency and standards'],
    issue: 'On the Abde\'a platform, switching to Arabic fails in some browsers, such as Chrome, and shows a display or technical error instead of the localized content.',
    impact: 'Language switching is a basic feature that users expect to work everywhere. When it fails, they see the platform as broken or unreliable, which costs trust and can end the task.',
    rec: ['Run thorough cross-browser testing, so critical features, especially language switching, work on all officially supported browsers and devices before release.'],
    shots: [{ src: 'abdea-ar.webp', w: 448, h: 256, alt: 'The Abde\'a platform in Arabic', caption: 'Abde\'a in Arabic, the expected result' }],
  },
  {
    n: 9, title: 'No confirmation after sending the Contact form', area: 'Forms', severity: 'High',
    heuristics: ['Visibility of system status', 'Help users recognize, diagnose and recover from errors'],
    issue: 'After the user presses Send on the Contact Us form, the system gives no confirmation or feedback.',
    impact: 'The user is left unsure whether the message was received.',
    rec: ['Show a clear, brief success message, such as a toast or inline text above the form, once the message is sent.', 'For high-value forms, send the user to a dedicated "Thank you" page that says what happens next, for example "We will reply within 48 hours".'],
    shots: [{ src: 'contact.webp', w: 659, h: 325, alt: 'The Contact Us form with a Send button and no confirmation state', caption: 'Contact Us form (personal details blurred)' }],
    callouts: [
      { id: 1, x: 6, y: 14, w: 40, h: 6, label: 'Where a success message would appear', rec: 0 },
      { id: 2, x: 81.5, y: 90.5, w: 8.6, h: 7.5, label: 'Send button, with no feedback', rec: 1 },
    ],
  },
  {
    n: 10, title: 'The login form sits in the bottom-right corner', area: 'Forms', severity: 'Medium',
    heuristics: ['Aesthetic and minimalist design', 'User control and freedom'],
    issue: 'The login form is anchored to the bottom-right of the page.',
    impact: 'The position goes against common web patterns, adds to the cognitive load and breaks the expected flow.',
    rec: ['Center the form vertically and horizontally in the main viewport.'],
    shots: [{ src: 'login.webp', w: 1440, h: 900, alt: 'The login page with the form in the bottom-right corner over a full-page photo', caption: 'Login page' }],
    callouts: [
      { id: 1, x: 66.5, y: 42, w: 26.8, h: 58, label: 'Login form in the bottom-right corner', rec: 0 },
    ],
  },
];

const chapters = [
  { id: 'a', stage: 1, label: 'Stage 1', title: 'Arriving on the platform', story: 'First impressions decide whether users find their way. The header and the hero do not say what the site is for, and the FAQ, where users go for answers, has no search.', ids: [1, 2] },
  { id: 'b', stage: 2, label: 'Stage 2', title: 'Choosing a program', story: 'Users compare the incentive programs and check the conditions. The pages that should make this easy are dense, and the main action is easy to miss.', ids: [3, 4] },
  { id: 'c', stage: 3, label: 'Stage 3', title: 'Finding locations and providers', story: 'Scouting is a browsing task. Filters that cannot be reset, and pages that split the text from the images, make it slow.', ids: [5, 6] },
  { id: 'd', stage: 4, label: 'Stage 4', title: 'Moving to permits and other platforms', story: 'Daw and Abde\'a are separate platforms. Users are sent there with no way back, and on Abde\'a the Arabic switch fails in some browsers.', ids: [7, 8] },
  { id: 'e', stage: 0, label: 'All stages', title: 'Forms and feedback', story: 'Across the platform, forms do not talk back: nothing confirms that a message was sent, and the login form sits where users do not expect it.', ids: [9, 10] },
];


const scope = [
  { area: 'Navigation', pages: 'Header navigation, dropdowns, footer, language toggle (AR/EN)', goal: 'Assess consistency in navigation, the clarity of internal versus external links, and the accessibility of core tools.' },
  { area: 'Incentive Program', pages: 'The Incentive Program page, Cashback, and the Daw pages (terms, application button)', goal: 'Assess how clearly the offer and the application step are organized and presented.' },
  { area: 'Discovery', pages: 'Scout locations and Find Service Providers', goal: 'Assess the efficiency and usability of search and filtering, and the clarity of the results.' },
  { area: 'Forms', pages: 'Contact Us form, login and registration', goal: 'Evaluate how the system handles input and data, and how it guides the user when errors occur.' },
];

const tasks = [
  { title: 'Cashback eligibility', steps: ['From the home page, go to the Incentive Program section.', 'Open the Cashback page.', 'Find the maximum cash rebate percentage.', 'Locate the first three core eligibility requirements.'] },
  { title: 'Searching for a specific location', steps: ['Go to Scout locations.', 'Use the filters to select the category "Mountain Environments" and "Accessibility".', 'Select one location from the results.'] },
  { title: 'Finding a service provider in a city', steps: ['Go to Find Service Providers.', 'Search for "company".', 'Apply the city filter "Jeddah" to narrow the results.', 'Try the text search instead of the filters.'] },
  { title: 'Registration and error handling', steps: ['Attempt to register or log in.', 'Enter an invalid email format (for example "test@test").', 'Try to submit the Contact Us form with a required field empty.'] },
];

const scale = [
  { level: 'High', text: 'Prevents the user from fulfilling one or more tasks.' },
  { level: 'Medium', text: 'Requires effort from the user and impacts performance.' },
];

const themes = [
  { title: 'Several platforms, no continuity', refs: [7, 8], text: 'Users move between Film Saudi, Daw and Abde\'a as if between separate sites: there is no way back, and features such as language switching do not behave the same in every browser.' },
  { title: 'Feedback and forms', refs: [9, 10], text: 'The system stays silent after key actions, and the login form sits away from where users expect it.' },
  { title: 'Hierarchy and readability', refs: [1, 3, 4], text: 'Headings, body text and actions are not clearly separated, so users read more than they need to before they can act.' },
  { title: 'Discovery efficiency', refs: [2, 5, 6], text: 'Filters, image galleries and the FAQ make users scan and scroll by hand instead of narrowing down quickly.' },
];

const roadmap = [
  { label: 'Fix first', tone: 'High', items: ['Open external platforms in a new tab, or add a permanent way back (07)', 'Confirm every form submission clearly (09)', 'Test the language switch across browsers (08)', 'Rework the header and the hero (01)'] },
  { label: 'Then', tone: 'Medium', items: ['Give headings, body text and primary actions a clear hierarchy (03, 04)', 'Add Reset, top-placed filters and denser listings (05)', 'Add search and categories to the FAQ (02)', 'Show location text and images together (06)', 'Center the login form (10)'] },
  { label: 'Validate', tone: 'Low', items: ['Prioritize the fixes by severity and effort', 'Create design mockups of the recommended changes', 'Implement the High fixes first', 'Schedule the Medium improvements for the next development cycle', 'Run usability testing after implementation'] },
];

const refsOf = (text: string) => (text.match(/\((\d{2}(?:, \d{2})*)\)\s*$/)?.[1] ?? '').split(', ').filter(Boolean).map(Number);
const plan = themes.map((theme) => ({
  ...theme,
  fixes: roadmap
    .filter((col) => col.tone !== 'Low')
    .flatMap((col) => col.items.filter((text) => refsOf(text).some((n) => theme.refs.includes(n))).map((text) => ({ text, tone: col.tone as 'High' | 'Medium' }))),
}));
const validate = roadmap[roadmap.length - 1];

type View = 'journey' | 'flows';

/** One section holds the journey map and the flows; this switches between the two. */
function ViewSwitch({ label, value, onChange, ids }: { label: string; value: View; onChange: (view: View) => void; ids: [string, string] }) {
  return (
    <div className="fs-seg" role="group" aria-label={label}>
      <button type="button" aria-pressed={value === 'journey'} aria-controls={ids[0]} onClick={() => onChange('journey')} data-magnetic>Journey map</button>
      <button type="button" aria-pressed={value === 'flows'} aria-controls={ids[1]} onClick={() => onChange('flows')} data-magnetic>User flows</button>
    </div>
  );
}

function Sev({ level }: { level: 'High' | 'Medium' | 'Low' }) {
  return <span className={`fs-sev is-${level.toLowerCase()}`}>{level}</span>;
}

function Badge({ mode }: { mode: 'asis' | 'tobe' }) {
  return <span className={`fs-badge is-${mode}`}>{mode === 'asis' ? 'As-is' : 'To-be'}</span>;
}

const stageShort: Record<string, string> = { a: 'Arriving', b: 'Programs', c: 'Locations', d: 'Platforms', e: 'Forms' };
const stageOf = (n: number) => chapters.find((c) => c.ids.includes(n))!;
const firstShot = (f: Finding) => f.shots[0];

type OpenFn = (n: number, from?: HTMLElement | null) => void;
const findingName = (f: Finding) => `Finding ${f.n}, ${f.severity} severity, ${f.area}: ${f.title}`;

function FindingsMap({ onOpen }: { onOpen: OpenFn }) {
  return (
    <div className="fs-heat" role="table" aria-label="Findings by area and severity">
      <div className="fs-heat-row is-head" role="row"><span role="columnheader"><span className="sr-only">Area</span></span><span role="columnheader"><Sev level="High" /></span><span role="columnheader"><Sev level="Medium" /></span></div>
      {areas.map((area) => (
        <div key={area} className="fs-heat-row" role="row">
          <span className="fs-heat-area" role="rowheader">{area}</span>
          {(['High', 'Medium'] as const).map((level) => (
            <span key={level} className="fs-heat-cell" role="cell">
              {findings.filter((f) => f.area === area && f.severity === level).map((f) => (
                <button key={f.n} type="button" onClick={(e) => onOpen(f.n, e.currentTarget)} className={`fs-dot is-${level.toLowerCase()}`} aria-haspopup="dialog" aria-label={findingName(f)} data-magnetic>{f.n}</button>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function FindingsCarousel({ onOpen }: { onOpen: OpenFn }) {
  const [stage, setStage] = useState<string>('all');
  const track = useRef<HTMLUListElement>(null);
  const list = findings.filter((f) => stage === 'all' || stageOf(f.n).id === stage);
  const chapter = chapters.find((c) => c.id === stage);
  useEffect(() => { track.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior }); }, [stage]);
  const edges = useScrollEdges(track, stage);
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.8), behavior: reduced ? 'auto' : 'smooth' });
  };
  return (
    <div className="fk">
      <div className="fk-top">
        <div className="fid-filter" role="group" aria-label="Filter findings by journey stage">
          <button type="button" aria-pressed={stage === 'all'} onClick={() => setStage('all')} data-magnetic>All stages<b>{findings.length}</b></button>
          {chapters.map((c) => (
            <button key={c.id} type="button" aria-pressed={stage === c.id} onClick={() => setStage(c.id)} data-magnetic>{c.stage ? `${c.stage} · ` : ''}{stageShort[c.id]}<b>{c.ids.length}</b></button>
          ))}
        </div>
        <div className="fk-arrows">
          <button type="button" onClick={() => step(-1)} aria-label="Previous findings" aria-disabled={!edges.start} data-magnetic><ChevronLeft size={20} strokeWidth={1.6} aria-hidden="true" /></button>
          <button type="button" onClick={() => step(1)} aria-label="Next findings" aria-disabled={!edges.end} data-magnetic><ChevronRight size={20} strokeWidth={1.6} aria-hidden="true" /></button>
        </div>
      </div>
      {chapter && <p className="fk-story"><b>{chapter.title}.</b> {chapter.story}</p>}
      <ul className="fk-track" ref={track} tabIndex={0} aria-label="Findings, scroll sideways" data-more-start={edges.start ? '' : undefined} data-more-end={edges.end ? '' : undefined}>
        {list.map((f) => {
          const shot = firstShot(f);
          return (
            <li key={f.n}>
              <button type="button" className={`fk-card is-${f.severity.toLowerCase()}`} onClick={(e) => onOpen(f.n, e.currentTarget)} data-cursor="view" aria-haspopup="dialog" aria-label={`${findingName(f)}. Read the finding`}>
                <span className={`fk-thumb${shot.w < 700 ? ' is-small' : ''}`}><img src={`${BASE}/${shot.src}`} alt="" loading="lazy" /></span>
                <span className="fk-meta"><span className="fk-num">{String(f.n).padStart(2, '0')}</span><Sev level={f.severity} /><span className="fk-area">{f.area}</span></span>
                <span className="fk-title">{f.title}</span>
                <span className="fk-more">Read the finding <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" /></span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FindingDialog({ n, onClose, onStep, returnTo }: { n: number | null; onClose: () => void; onStep: (dir: 1 | -1) => void; returnTo: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const last = useRef<number | null>(null);
  if (n !== null) last.current = n;
  const f = findings.find((x) => x.n === (n ?? last.current));
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    /* the close event arrives a frame late: ignore it if the dialog has been opened again since */
    const handle = () => { if (!d.open) closeRef.current(); };
    d.addEventListener('close', handle);
    return () => d.removeEventListener('close', handle);
  });
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (n !== null && !d.open) d.showModal();
    if (n === null && d.open) {
      d.close();
      /* back to the control that opened the finding, without moving the page */
      returnTo.current?.focus({ preventScroll: true });
    }
    document.documentElement.classList.toggle('is-modal', n !== null);
    return () => document.documentElement.classList.remove('is-modal');
  }, [n, returnTo]);
  useEffect(() => {
    if (n === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, onStep]);
  useEffect(() => {
    const d = ref.current;
    if (n === null || !d) return;
    d.querySelector<HTMLElement>('.fsd-scroll')?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (!d.contains(document.activeElement)) d.querySelector<HTMLElement>('.fsd-close')?.focus({ preventScroll: true });
  }, [n]);
  if (!f) return <dialog ref={ref} className="fsd" aria-hidden="true" />;
  const ch = stageOf(f.n);
  return (
    <dialog ref={ref} className="fsd" aria-labelledby="fsd-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="fsd-card">
        <header className="fsd-bar">
          <div className="fsd-nav">
            <button type="button" onClick={() => onStep(-1)} aria-label="Previous finding" data-magnetic><ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" /></button>
            <span aria-live="polite" aria-atomic="true">{f.n} of {findings.length}<span className="sr-only">: {f.title}, {f.severity} severity</span></span>
            <button type="button" onClick={() => onStep(1)} aria-label="Next finding" data-magnetic><ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" /></button>
          </div>
          <span className="fsd-stage">{ch.stage ? `Stage ${ch.stage} · ${ch.title}` : ch.title}</span>
          <button type="button" className="fsd-close" onClick={onClose} aria-label="Close finding" data-magnetic><X size={18} strokeWidth={1.6} aria-hidden="true" /></button>
        </header>
        <div className="fsd-scroll">
          <div className={`fsd-media${f.shots.length > 1 ? ' is-multi' : ''}`}>
            {f.shots.map((s, si) => {
              const marks = f.callouts?.filter((c) => (c.shot ?? 0) === si);
              const alt = marks?.length ? `${s.alt}. Marked areas: ${marks.map((c) => `${c.id}, ${c.label}`).join('; ')}.` : s.alt;
              return (
                <figure key={s.src} className={s.w < 700 ? 'is-small' : undefined}>
                  <div className={`fsd-shot is-${f.severity.toLowerCase()}`}>
                    <img src={`${BASE}/${s.src}`} alt={alt} width={s.w} height={s.h} />
                    {marks?.length ? (
                      <div className="fsd-marks" aria-hidden="true">
                        {marks.map((c) => <span key={c.id} className="fsd-co" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, height: `${c.h}%` }}><b>{c.id}</b></span>)}
                      </div>
                    ) : null}
                  </div>
                  <figcaption>{s.caption}</figcaption>
                </figure>
              );
            })}
          </div>
          <div className="fsd-body">
            <div className="fs-finding-top"><span className="fs-num">{String(f.n).padStart(2, '0')}</span><Sev level={f.severity} /><span className="fid-g">{f.area}</span></div>
            <h2 id="fsd-title">{f.title}</h2>
            <ul className="fs-chips" aria-label="Heuristics">{f.heuristics.map((h) => <li key={h}>{h}</li>)}</ul>
            <dl className="fsd-cols">
              <div><dt>Issue</dt><dd>{f.issue}</dd></div>
              <div><dt>Why it matters</dt><dd>{f.impact}</dd></div>
              <div className="fs-rec"><dt>Recommendation</dt><dd><ul>{f.rec.map((r, ri) => {
                const mark = f.callouts?.find((c) => c.rec === ri);
                return <li key={r}>{mark && <b className={`fsd-rn is-${f.severity.toLowerCase()}`} aria-label={`Marked area ${mark.id}`}>{mark.id}</b>}{r}</li>;
              })}</ul></dd></div>
            </dl>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function FlowLegend() {
  return (
    <ul className="fs-flowkey" aria-label="Legend">
      <li><i className="k-term" />Start or end</li>
      <li><i className="k-step" />Step</li>
      <li><i className="k-decision" />Decision</li>
      <li><i className="k-changed" />New or changed step</li>
      <li><i className="k-removed" />Removed or replaced in the to-be</li>
      <li><i className="k-redundant" />Redundant step</li>
    </ul>
  );
}

/* Film Saudi in two layers: the story stays open, the original sections fold under "Full process". */

const mkToc = [
  ['context', 'Context'],
  ['role', 'My role'],
  ['findings-key', 'Key findings'],
  ['fix-order', 'Fix order'],
  ['outcome', 'Outcome'],
  ['process', 'Full process'],
];

const keyIds = [1, 7, 9];

const fold = [
  { id: 'fp-context', label: 'The case in three steps and the audit facts', meta: 'Situation, findings, proposal · when and how the audit ran' },
  { id: 'fp-method', label: 'Method: scope, tasks and severity', meta: '4 areas · 4 task scenarios · 2 severity levels' },
  { id: 'fp-asis', label: 'Walkthrough, journey and flows today', meta: 'Audit walkthrough · as-is journey map · 5 current paths, 1 missing' },
  { id: 'fp-findings', label: 'All ten findings', meta: '4 High · 6 Medium, by area and journey stage, with screens' },
  { id: 'fp-tobe', label: 'How it should work', meta: 'Improved journey with a fifth stage · 6 paths, 4 redrawn and 1 new' },
  { id: 'fp-ia', label: 'Proposed structure', meta: '9 main tabs, with a clear exit to Abde\'a' },
  { id: 'fp-themes', label: 'Themes and recommendations', meta: '4 patterns behind the findings · validation steps' },
];

export default function FilmSaudiCase({ onBack }: { onBack: () => void }) {
  const planFold = useFoldList('fs-plan');
  const [asisView, setAsisView] = useState<View>('journey');
  const [tobeView, setTobeView] = useState<View>('journey');
  const [openFinding, setOpenFinding] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openF: OpenFn = (n, from) => { opener.current = from ?? (document.activeElement as HTMLElement | null); setOpenFinding(n); };
  const closeF = () => setOpenFinding(null);
  const stepF = (dir: 1 | -1) => setOpenFinding((cur) => (cur === null ? cur : ((cur - 1 + dir + findings.length) % findings.length) + 1));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const setFold = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));
  const allOpen = fold.every((f) => open[f.id]);
  const reveal = (id: string) => {
    setFold(id, true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById(id)?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }));
  };
  const More = ({ to, children }: { to: string; children: string }) => (
    <button type="button" className="stc-more mk-more" onClick={() => reveal(to)} data-magnetic>{children} <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" /></button>
  );
  const mkMeta = meta.filter((m) => ['Year', 'Role', 'Team', 'Status'].includes(m.label));
  const keyFindings = keyIds.map((n) => findings.find((f) => f.n === n)!);
  return (
    <article className="cs film mk" aria-labelledby="fs-title">
      <header className="cs-hero">
        <p className="eyebrow">UX audit · Heuristic evaluation · Film industry platform</p>
        <h1 id="fs-title">Film Saudi</h1>
        <p className="case-subtitle">Where the filmmaker's journey breaks, and how to fix it.</p>
        <p className="cs-lead">A heuristic evaluation of the Film Saudi platform and the services it connects to, Daw and Abde'a. I reviewed four areas against Nielsen's usability heuristics, rated every issue by severity, and mapped how the journey, the flows and the structure should work.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta fs-meta">
          {mkMeta.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="film-saudi"/>
        <dl className="mk-tldr" aria-label="In short">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="In this case study">
          {mkToc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">The story reads in about 5 minutes. The full audit is folded at the end.</p>
      </header>

      <section className="cs-section" id="context" aria-labelledby="fs-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · Context</span>
          <h2 id="fs-context">Four things a filmmaker <em>comes here to do</em></h2>
          <div className="mk-head-aside">
            <p>Film Saudi is an initiative of the Saudi Film Commission that supports local and international productions in Saudi Arabia. It brings together the incentive programs, filming locations and service providers, and it links out to Daw and to Abde'a, the platform for cultural licenses and permits.</p>
          </div>
        </header>
        <ol className="fs-goals mk-goals" data-reveal>
          {goals.map((g, i) => (
            <li key={g.title}>
              <span className="fs-goal-icon" aria-hidden="true"><g.icon size={22} strokeWidth={1.5} /></span>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <h3>{g.title}</h3>
              <p>{g.text}</p>
            </li>
          ))}
        </ol>
        <div className="mk-foot" data-reveal>
          <p>These four goals are the spine of this case study. The journey, the flows and the findings all follow them.</p>
          <More to="fp-context">See the audit facts</More>
        </div>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="fs-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · My role</span>
          <h2 id="fs-role">Four areas, four tasks, <em>one usability checklist</em></h2>
          <div className="mk-head-aside">
            <p>I led the heuristic evaluation, rated the issues and wrote the recommendations. A Product Designer worked with me on the evaluation.</p>
            <p className="mk-small">I walked through the product against Jakob Nielsen's ten usability principles and recorded every place where the design breaks one. Each finding is a hypothesis to validate.</p>
            <More to="fp-method">See the scope, tasks and scale</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="From review to findings">
          {[['4', 'Areas reviewed', 'navigation to forms'], ['4', 'Task scenarios', 'walked through end to end'], ['10', 'Findings', 'each rated by severity'], ['4', 'High severity', 'they can stop a task']].map(([n, l, sub]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{sub}</small></li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-decs" id="findings-key" aria-labelledby="fs-key">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · Key findings</span>
          <h2 id="fs-key">Ten places where the journey breaks, <em>four that stop the task</em></h2>
          <div className="mk-head-aside">
            <p>Three of the four High findings, with their screens. Finding 08 and the six Medium findings are in the full list below.</p>
            <More to="fp-findings">See all ten findings</More>
          </div>
        </header>
        <div className="mk-heat" data-reveal>
          <p className="mk-heat-cap">All ten findings by area and severity. Select a number to open the finding.</p>
          <FindingsMap onOpen={openF} />
        </div>
        <ol className="mk-dec">
          {keyFindings.map((f, index) => {
            const shot = f.shots[0];
            const pins = (f.callouts ?? []).filter((c) => (c.shot ?? 0) === 0);
            return (
              <li key={f.n} className={`mk-find${index % 2 ? ' is-flip' : ''}`}>
                <div className="mk-dec-txt" data-reveal>
                  <span className="mk-dec-n">{String(f.n).padStart(2, '0')}</span>
                  <h3>{f.title}</h3>
                  <p className="mk-tags"><Sev level={f.severity} /><span>{f.area}</span><span>{stageOf(f.n).title}</span></p>
                  <p className="mk-we">{f.issue}</p>
                  <dl className="mk-why">
                    <div><dt>Why it matters</dt><dd>{f.impact}</dd></div>
                    <div><dt>Recommendation</dt><dd>{f.rec[0]}</dd></div>
                  </dl>
                  <button type="button" className="stc-more mk-more" onClick={(e) => openF(f.n, e.currentTarget)} data-magnetic>Open the full finding<span className="sr-only">: {f.title}</span> <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" /></button>
                </div>
                <div className="mk-stage is-one" data-reveal>
                  <figure>
                    <figcaption className="mk-shot-label">{shot.caption}</figcaption>
                    <div className="mk-frame is-web">
                      <img src={`${BASE}/${shot.src}`} alt={shot.alt} width={shot.w} height={shot.h} loading="lazy" />
                      {pins.map((c, i) => <span key={`${c.id}-${c.x}`} className="mk-box" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, height: `${c.h}%` }} aria-hidden="true"><i className="mk-pin">{i + 1}</i></span>)}
                    </div>
                    <ol className="mk-pin-notes">
                      {pins.map((c, i) => <li key={`${c.id}-${c.label}`}><b aria-hidden="true">{i + 1}</b>{c.label}</li>)}
                    </ol>
                  </figure>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="cs-section" id="fix-order" aria-labelledby="fs-fix">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · Fix order</span>
          <h2 id="fs-fix">High findings first, <em>then validate with users</em></h2>
          <div className="mk-head-aside">
            <p>High findings first, because they stop users from completing a task. Medium improvements follow, and every change should be validated with users. The numbers point back to the findings.</p>
            <More to="fp-tobe">See how it should work</More>
          </div>
        </header>
        <ol className="mk-road" data-reveal>
          {roadmap.map((col, i) => (
            <li key={col.label} className={`is-${col.tone.toLowerCase()}`}>
              <div className="mk-road-head"><span className="mk-road-n">{String(i + 1).padStart(2, '0')}</span><h3>{col.label}</h3>{col.tone !== 'Low' && <Sev level={col.tone as 'High' | 'Medium'} />}</div>
              <ul>{col.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </li>
          ))}
        </ol>
      </section>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · Outcome</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">Where it stands</span>
          <p>Delivered as an audit report with severity-rated findings, recommendations and next steps. It is an expert review, and the improvements have not yet been tested with users.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">What I'd take forward</span>
          <p>Fix the four High findings first, then test the changes with filmmakers on the four task scenarios, to confirm that the friction is gone.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="fs-process">
        <header className="section-head">
          <span className="eyebrow">Full process</span>
          <h2 id="fs-process">The full audit, <em>as it was</em></h2>
          <p>The original sections, unchanged. Open what you want to check.</p>
          <button type="button" className="btn btn-line mk-all" onClick={() => setOpen(Object.fromEntries(fold.map((f) => [f.id, !allOpen])))} data-magnetic>{allOpen ? 'Close all' : 'Open all'}</button>
        </header>
        {fold.map((f, i) => (
          <details key={f.id} id={f.id} className="mk-fold" open={!!open[f.id]} onToggle={(e) => setFold(f.id, (e.currentTarget as HTMLDetailsElement).open)}>
            <summary>
              <span className="mk-letter">{String.fromCharCode(65 + i)}</span>
              <span className="mk-sum"><b>{f.label}</b><small>{f.meta}</small></span>
              <span className="mk-plus" aria-hidden="true">+</span>
            </summary>
            <div className="mk-in">
              {f.id === 'fp-context' && (<>
                <ol className="fs-glance" aria-label="The case study in three steps">
                  {story.map((item, k) => (
                    <li key={item.label}><span>{String(k + 1).padStart(2, '0')}</span><h3>{item.label}</h3><p>{item.text}</p></li>
                  ))}
                </ol>
                <dl className="cs-facts fs-facts2">
                  <div><dt>The audit</dt><dd>Carried out in November 2025, as an expert review of the Film Saudi website and the connected platforms.</dd></div>
                  <div><dt>My role</dt><dd>UX Designer. I led the heuristic evaluation, rated the issues and wrote the recommendations. A Product Designer worked with me on the evaluation.</dd></div>
                </dl>
              </>)}
              {f.id === 'fp-method' && (<>
                <h3 className="fs-sub">What I reviewed</h3>
                <ol className="fs-scope is-compact">
                  {scope.map((item, index) => (
                    <li key={item.area}><span>{String(index + 1).padStart(2, '0')}</span><h4>{item.area}</h4><p className="fs-pages">{item.pages}</p><p>{item.goal}</p></li>
                  ))}
                </ol>
                <h3 className="fs-sub">Four tasks I walked through</h3>
                <ol className="fs-tasks is-compact">
                  {tasks.map((task, index) => (
                    <li key={task.title}>
                      <details>
                        <summary><span>{String(index + 1).padStart(2, '0')}</span><h4>{task.title}</h4><small>{task.steps.length} steps</small><ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" /></summary>
                        <ol>{task.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                      </details>
                    </li>
                  ))}
                </ol>
                <h3 className="fs-sub">How I rated severity</h3>
                <ul className="fs-scale is-compact">
                  {scale.map((item) => <li key={item.level}><Sev level={item.level as 'High' | 'Medium' | 'Low'} /><p>{item.text}</p></li>)}
                </ul>
              </>)}
              {f.id === 'fp-asis' && (<>
                {open[f.id] && <CaseJourney project="film-saudi"/>}
                <div className="fs-view-top">
                  <span className="eyebrow"><Badge mode="asis" /> How it works today</span>
                  <ViewSwitch label="As-is view" value={asisView} onChange={setAsisView} ids={['journey-today', 'flows-today']} />
                </div>
                <div id="journey-today" hidden={asisView !== 'journey'}>
                  <header className="section-head">
                    <h2 id="fs-jt">What filmmakers do today, <em>and what blocks them</em></h2>
                    <p>Mapping the journey shows where the friction is. The first two stages carry nine of the thirteen blockers recorded. And there is no stage for what happens after a request is submitted: users cannot follow it from account settings.</p>
                  </header>
                  <JourneyMap mode="asis" />
                  <p className="cs-note">The emotion line follows the feelings row of the audit board: confused, confused, overwhelmed, confused.</p>
                </div>
                <div id="flows-today" hidden={asisView !== 'flows'}>
                  <header className="section-head">
                    <h2 id="fs-ft">Five paths that work today, <em>and one that is missing</em></h2>
                    <p>Every path starts on the home page and ends with a check on whether the task was completed. Two things stand out: the program path asks users to apply twice, and there is no path at all for changing account details.</p>
                  </header>
                  <FlowLegend />
                  <figure className="fs-figure">
                    <ScrollFigure label="Current user flow, scrolls horizontally"><FlowDiagram mode="asis" /></ScrollFigure>
                    <FlowList mode="asis" />
                    <figcaption>Five paths run in parallel from the home page. In the program path, users without an account first create one, upload files and verify their data, then log in.</figcaption>
                  </figure>
                </div>
              </>)}
              {f.id === 'fp-findings' && (<>
                <p className="mk-note">Findings are grouped by the journey stage where they appear. Open any card to read the full finding: the issue, why it matters, the recommendation, the heuristics it breaks, and the screen.</p>
                <div className="fs-overview">
                  <FindingsMap onOpen={openF} />
                  <p className="fs-overview-note">Navigation carries three of the four High findings, and the fourth is in Forms. The Incentive Program and Discovery areas have Medium findings only.</p>
                </div>
                <FindingsCarousel onOpen={openF} />
              </>)}
              {f.id === 'fp-tobe' && (<>
                <div className="fs-view-top">
                  <span className="eyebrow"><Badge mode="tobe" /> How it should work</span>
                  <ViewSwitch label="To-be view" value={tobeView} onChange={setTobeView} ids={['journey-tobe', 'flows-tobe']} />
                </div>
                <div id="journey-tobe" hidden={tobeView !== 'journey'}>
                  <header className="section-head">
                    <h2 id="fs-jb">After users apply, <em>the journey should not stop</em></h2>
                    <p>The four stages stay, and a fifth is added: following requests and managing the account, so users are not left guessing after they submit. Each stage ends with one opportunity, a concrete improvement to design.</p>
                  </header>
                  <JourneyMap mode="tobe" />
                  <p className="cs-note">On the audit board every stage of the improved journey shows the same relieved face. The line here separates the stages that still carry a pain point (2, 3 and 4, relieved but with some effort) from those that do not (1 and 5).</p>
                </div>
                <div id="flows-tobe" hidden={tobeView !== 'flows'}>
                  <header className="section-head">
                    <h2 id="fs-fb">Ten steps change, <em>and one path is new</em></h2>
                    <p>The paths keep the same structure, so users are not asked to relearn the platform. {flowFacts.changed} steps are new or changed, the repeated Apply is removed, and a new path lets users edit their details. What changes is listed under the diagram.</p>
                  </header>
                  <FlowLegend />
                  <figure className="fs-figure">
                    <ScrollFigure label="To-be user flow, scrolls horizontally"><FlowDiagram mode="tobe" /></ScrollFigure>
                    <FlowList mode="tobe" />
                    <figcaption>Same layout as the current flow, so each path can be read against its before. Scroll sideways on smaller screens to see the end of the flow.</figcaption>
                  </figure>
                  <ul className="fs-deltas">{flowDeltas.map((d) => <li key={d.goal}><b>{d.goal}</b><span>{d.text}</span></li>)}</ul>
                </div>
              </>)}
              {f.id === 'fp-ia' && (<>
                <p className="mk-note">The proposed information architecture organizes the platform into nine main tabs, with the sections and sub pages under each. Daw comes inside as a sub page, and Abde'a stays external but clearly marked, so users always know when they are leaving the platform.</p>
                <ul className="fs-legend" aria-label="Legend"><li className="is-page">Main page (tab in the navigation)</li><li className="is-sub">Sub page</li><li className="is-section">Section</li><li className="is-external">External link</li></ul>
                <figure className="fs-figure fs-ia-fig">
                  <ScrollFigure label="Proposed structure, scrolls horizontally"><IaDiagram data={iaToBe} label="The proposed structure: the home page and its sections, above nine main tabs with their sections and sub pages" /></ScrollFigure>
                  <IaList data={iaToBe} />
                </figure>
              </>)}
              {f.id === 'fp-themes' && (<>
                <ol className="fs-plan">
                  {plan.map((item, index) => (
                    <li key={item.title}>
                      <div className="fs-plan-head"><span>{String(index + 1).padStart(2, '0')}</span>{planFold.head(index, item.title)}</div>
                      <div {...planFold.body(index)}>
                        <p>{item.text}</p>
                        <h4>What to do</h4>
                        <ul>{item.fixes.map((fix) => <li key={fix.text}><Sev level={fix.tone} /><span>{fix.text}</span></li>)}</ul>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="fs-validate"><h3>{validate.label}</h3><ol>{validate.items.map((item) => <li key={item}>{item}</li>)}</ol></div>
              </>)}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow">Film Saudi · UX audit</span>
        <h2 data-reveal>From a heuristic review to <em>a clear fix list.</em></h2>
        <p data-reveal>Ten findings, rated and explained, with a path from the first fix to the final test.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" /> Back to portfolio</button>
          <a className="btn btn-line" href="#contact" data-magnetic>Let's talk <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">UX work only. Film Saudi and its logo belong to their owners and are shown to explain the audit.</p>
      </section>
      <FindingDialog n={openFinding} onClose={closeF} onStep={stepF} returnTo={opener} />
    </article>
  );
}
