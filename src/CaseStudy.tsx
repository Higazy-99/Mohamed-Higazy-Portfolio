import { useLang } from './lang';
import { RtlTag } from './RtlTag';
import CaseCover from './CaseCover';
import { CaseSummary, useFoldList } from './MobileCase';
import WijhaWindow, { type ScreenName } from './WijhaWindow';
import CaseJourney from './CaseJourney';
import { ArrowLeft, ArrowUpRight, ClipboardList, Eye, FileCheck, Hand, Maximize2, Percent, RefreshCw, SlidersHorizontal, ChevronDown, ToggleRight, UserX, X, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useDrawing, type Part } from './useDrawing';
import './wijha-mobile.css';
import './wijha-flow.css';
import './case-layers.css';

/* PoC: Wijha, a dispatch engine (PoC delivered).
   Copy is adapted from the original write-up; sector-specific wording is generalized. */

const BASE = '/case/wijha';

const meta = [
  { label: 'Project', value: 'Wijha – Dispatch Engine UX Design' },
  { label: 'Year', value: '2026' },
  { label: 'Role', value: 'UX Designer' },
  { label: 'Sector', value: 'Service Ops' },
  { label: 'Status', value: 'Delivered, not yet tested' },
];

const summary = [
  { label: 'The problem', text: "Deciding who should handle each work item once it enters the system, and why them." },
  { label: 'What I did', text: "UX flows, screen specification and interface design." },
  { label: 'Outcome', text: "Proof of concept delivered. Not yet tested in real operational scenarios." },
];

const toc = [
  ['overview', 'Problem'],
  ['users', 'Users'],
  ['impact', 'Scale'],
  ['requirements', 'Requirements'],
  ['process', 'Process'],
  ['decisions', 'Decisions'],
  ['screens', 'Screens'],
];

const problem = [
  { label: 'Project', text: 'Wijha is a dispatch engine designed to structure how work is assigned to the right resource. It evaluates eligibility, ranks suitable candidates, and supports the final assignment decision through configurable rules and an explainable decision record.' },
  { label: 'Context', text: 'The assignment step sits between incoming work and the people responsible for handling it. In the existing workflow, supervisors may need to consider operational rules, specialist availability, workload, and work-item requirements before deciding where work should go. The challenge was to turn that judgment into a structured process without removing human control.' },
  { label: 'The real question', text: 'The challenge was not simply choosing a specialist. It was making the assignment logic explicit: who is eligible, how candidates are ranked, what dispatch mode should be used, and why the final decision was made.' },
  { label: 'Users', text: 'The primary user is the distribution supervisor responsible for reviewing candidate recommendations and making or approving the final assignment decision. Administrators also need to configure the rules that shape how those recommendations are generated.' },
  { label: 'Design focus', text: 'The design focused on three things: making assignment reasoning visible, giving operations control over the rules that shape recommendations, and keeping a human decision point when the workflow requires it.' },
];

const responsibilities = [
  { title: 'Work assignment and routing', text: 'Registers incoming work items and routes them to the appropriate specialized team.' },
  { title: 'Evaluating resource fit', text: 'Assesses specialized experience, current active workload, past performance speed, and skill match.' },
  { title: 'Exceptions and redistribution', text: 'Coordinates overrides due to sudden unavailability, leaves of absence, or potential conflicts of interest.' },
  { title: 'Monitoring availability', text: 'Tracks active leaves, specialized training schedules, temporary transfers, and current field presence.' },
];

const pains = [
  { title: 'No consistent mechanism', text: 'Assignment decisions relied on manual judgment rather than a shared, structured mechanism.' },
  { title: 'Limited traceability', text: 'The reasoning behind candidate selection was difficult to review consistently.' },
  { title: 'Uneven workload', text: 'Availability and current workload could affect assignment decisions across resources.' },
];

const workflow = [
  { title: 'Review the work', text: 'Understand the incoming work item and its requirements.' },
  { title: 'Evaluate options', text: 'Review eligible candidates, ranking, and recommendation reasoning.' },
  { title: 'Make the decision', text: 'Accept, override, and record the final assignment decision.' },
];

const stats = [
  { value: '100+', title: 'Regions nationwide', text: 'Branches spread across more than 100 regions, each with varying specialization levels.' },
  { value: '80%', title: 'Core work type', text: 'Most of the distribution workload is tied to one work type, which defined the scope of the first phase.' },
  { value: '0', title: 'Unified mechanisms', text: 'No standardized distribution rules existed. Every assignment relied entirely on personal judgment.' },
  { value: '18×', title: 'Duration variance', text: 'The gap between the shortest and longest work item is 18-fold, making workload prediction nearly impossible without a system.' },
];

const demonstrates = [
  { title: 'Document the decision', text: 'Every assignment carries a reason. The concept shows how the interface can capture accountability without slowing down the supervisor.' },
  { title: 'Make evaluation visible', text: 'Who was considered, who was excluded, and why, shown together on one screen.' },
  { title: 'Configure the rules', text: 'Eligibility criteria, ranking weights, and dispatch modes live in one screen that operations leads can tune without engineering.' },
  { title: 'Keep human control', text: 'The system recommends. The supervisor decides. The record captures both, so the interface supports trust, not blind automation.' },
];

const requirements: { icon: LucideIcon; text: string }[] = [
  { icon: Eye, text: 'See the reasoning behind a recommendation before acting on it' },
  { icon: ClipboardList, text: 'Turn a manual judgment call into a structured, documented decision' },
  { icon: UserX, text: 'Know who was excluded from consideration, and why' },
  { icon: SlidersHorizontal, text: 'Let operations leads tune the rules that shape dispatch, without engineering support' },
  { icon: ToggleRight, text: 'Keep a way to override a recommendation without leaving the flow' },
  { icon: Hand, text: 'Keep a human decision point where the workflow requires it' },
  { icon: RefreshCw, text: 'Use outcomes to inform future tuning of the decision logic' },
];

const stages = [
  { title: 'Align with product', text: 'Aligned directly with the product team to understand the concept, scope, and intended role of Wijha before shaping the UX direction.' },
  { title: 'Explicit decision logic', text: 'Reviewed stakeholder questions and operational context to clarify the assignment problem and identify what the experience needed to make explicit.' },
  { title: 'AI-assisted exploration', text: 'Used AI-assisted tools to rapidly explore early structures, interaction directions, and alternative ways to represent the dispatch concept.' },
  { title: 'Shape the initial concept', text: 'Synthesized the explored directions into a preliminary concept, expressed through four PoC screens rather than a final production design.' },
];

const decisions: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Eye, title: 'Exclusions stay visible next to the shortlist', text: 'Deleting rejected candidates would delete the evidence for the decision, so they stay on screen, in their own list, with the rule that excluded them.' },
  { icon: Percent, title: 'Ranking weights must visibly sum to 100%', text: 'Administrators should never wonder whether their changes still add up, so the total stays on screen while sliders move.' },
  { icon: SlidersHorizontal, title: 'Four dispatch modes, one dial', text: "Auto-Assign, Recommend, Offer and Batch Optimize are framed as one control: the human's role shrinks or grows, but it's never designed out." },
  { icon: FileCheck, title: "A decision can't submit without a reason", text: 'The reason field is required, so every assignment keeps the reason behind it.' },
];

const stack = [
  { title: 'New work items', text: 'Entry point for incoming work' },
  { title: 'Client system', text: 'Initial intake via the client system' },
  { title: 'Wijha', text: 'Core processing platform', accent: true },
  { title: 'Apply eligibility', text: 'Determine eligibility criteria' },
  { title: 'Rank candidates', text: 'Evaluate and rank available resources' },
  { title: 'Assignment method', text: 'Auto-Assign or Recommend', accent: true },
  { title: 'Assign', text: 'Finalize the assignment' },
  { title: 'Record decision', text: 'Log the assignment outcome' },
  { title: 'Return result', text: 'Output the final assignment result' },
];

type Screen = { id: string; title: string; subtitle: string; file: ScreenName; alt: string; points: { title: string; text: string }[] };

const screens: Screen[] = [
  {
    id: 'operations',
    title: 'Operations view',
    subtitle: 'The full picture before any action.',
    file: 'operations-view',
    alt: 'Wijha operations overview: summary tiles, assignment charts, latest decisions and available resources',
    points: [
      { title: 'How work items are assigned', text: 'The ring chart compares automatic assignments with recommendations. The bars show how many work items each region handles.' },
      { title: 'Specialist availability', text: 'Supervisors can check specialization, city and current workload before assigning another work item.' },
      { title: 'Outcomes sit next to volume', text: 'Recent decisions sit next to the active workload, so supervisors can check what the system decided, not only how much work it holds.' },
    ],
  },
  {
    id: 'layers',
    title: 'Layer configuration',
    subtitle: 'Where judgment becomes configuration.',
    file: 'layer-configuration',
    alt: 'Wijha dispatch rules and layer configuration: eligibility rules, ranking weights, dispatch mode and decision layers',
    points: [
      { title: 'Mandatory gates are locked, not just labeled', text: "Conflict-of-interest exclusion isn't a toggle anyone can quietly switch off." },
      { title: 'Preview before save', text: 'A rule change previews its effect before it touches a single live work item.' },
      { title: 'One screen, not a settings maze', text: "Eligibility, ranking, and dispatch mode live together because they're one decision, not three." },
    ],
  },
  {
    id: 'assignment',
    title: 'Work assignment',
    subtitle: "See who qualifies, who ranks highest, and who didn't make it.",
    file: 'work-assignment',
    alt: 'Wijha work assignment: ranked eligible candidates, the top candidate profile and excluded candidates',
    points: [
      { title: 'The top candidate gets a full profile card', text: 'The supervisor sees fit, workload, seniority and location before assigning.' },
      { title: 'Excluded candidates stay visible', text: 'Excluded candidates stay on screen with the rule that removed them, so the supervisor can check the logic.' },
      { title: 'Match score sits next to workload', text: "Each candidate's match score sits beside their active work items, so fit is read together with capacity." },
    ],
  },
  {
    id: 'decision',
    title: 'Assignment decision',
    subtitle: 'The moment a supervisor commits, and the record begins.',
    file: 'assignment-decision',
    alt: 'Wijha assignment decision: recommendation, alternatives, decision summary, decision record and required reason field',
    points: [
      { title: 'Reason is required, not optional', text: "A decision can't be submitted without a stated reason attached to it." },
      { title: 'Alternatives stay one click away', text: 'Overriding the recommendation should never feel like leaving the flow.' },
      { title: 'The summary reads like a record', text: 'It sets out the chosen person, the alternatives and the reason, so the decision can be reviewed later.' },
    ],
  },
];


type FlowNode = { x: number; y: number; w: number; h: number; title: string[]; desc: string[]; tone?: 'accent' | 'hex' | 'end' };

const flowNodes: FlowNode[] = [
  { x: 24, y: 142, w: 112, h: 96, title: ['New work', 'items'], desc: ['Entry point', 'for incoming work'] },
  { x: 170, y: 142, w: 112, h: 96, title: ['Client', 'system'], desc: ['Initial intake', 'via client system'] },
  { x: 316, y: 142, w: 112, h: 96, title: ['Wijha'], desc: ['Core processing', 'platform'], tone: 'accent' },
  { x: 462, y: 142, w: 112, h: 96, title: ['Apply', 'eligibility'], desc: ['Determine', 'eligibility criteria'] },
  { x: 608, y: 142, w: 112, h: 96, title: ['Rank', 'candidates'], desc: ['Evaluate and rank', 'available resources'] },
  { x: 754, y: 138, w: 112, h: 104, title: ['Assignment', 'method'], desc: [], tone: 'hex' },
  { x: 900, y: 46, w: 112, h: 88, title: ['Auto-Assign'], desc: ['System automatically', 'allocates the work'] },
  { x: 900, y: 246, w: 112, h: 88, title: ['Recommend'], desc: ['System provides', 'recommendations'] },
  { x: 1046, y: 142, w: 112, h: 96, title: ['Assign'], desc: ['Finalize the', 'assignment'] },
  { x: 1192, y: 142, w: 112, h: 96, title: ['Record', 'decision'], desc: ['Log the', 'assignment outcome'] },
  { x: 1338, y: 142, w: 112, h: 96, title: ['Return', 'result'], desc: ['Output the final', 'assignment result'], tone: 'end' },
];

/* The flow plays once when it is reached: work moves through the boxes, splits into the two methods and comes back together.
   --at is each box's turn; a line shares the turn of the box it leads to. The timing is in wijha-flow.css. */
const turnOf = (x: number) => Math.round((x - 24) / 146);
const turn = (n: number) => ({ '--at': n }) as CSSProperties;
// on phones the drawing is too small to follow, so it stays still and the list under it plays instead
const flowParts = (root: Element): Part[] => (window.matchMedia('(max-width: 767px)').matches ? [] : [{ name: 'flow', at: () => root, line: 0.74, gap: 0 }]);

function FlowDiagram() {
  const ref = useRef<SVGSVGElement>(null);
  useDrawing(ref, flowParts, 3400);
  const line = 16;
  return (
    <svg ref={ref} className="fd" viewBox="0 0 1480 420" role="img" aria-label="User flow: new work items enter through the client system, Wijha applies eligibility, ranks candidates and applies the assignment method (auto-assign or recommend), then the work is assigned, the decision is recorded and the result is returned to the client system.">
      <defs>
        <marker id="fd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="fd-arrowhead" />
        </marker>
      </defs>

      {/* straight connectors */}
      {[[136, 170], [282, 316], [428, 462], [574, 608], [720, 754], [1158, 1192], [1304, 1338]].map(([a, b]) => (
        <path key={a} style={turn(turnOf(b))} d={`M${a} 190 L${b - 2} 190`} className="fd-line" markerEnd="url(#fd-arrow)" />
      ))}
      <path style={turn(1)} d="M136 190 L168 190" className="fd-line" markerEnd="url(#fd-arrow)" />
      {/* branch */}
      <path style={turn(6)} d="M866 190 C 886 190, 880 90, 898 90" className="fd-line" markerEnd="url(#fd-arrow)" />
      <path style={turn(6)} d="M866 190 C 886 190, 880 290, 898 290" className="fd-line" markerEnd="url(#fd-arrow)" />
      <path style={turn(7)} d="M1012 90 C 1032 90, 1026 190, 1044 190" className="fd-line" markerEnd="url(#fd-arrow)" />
      <path style={turn(7)} d="M1012 290 C 1032 290, 1026 190, 1044 190" className="fd-line" markerEnd="url(#fd-arrow)" />
      {/* factors */}
      <g className="fd-step" style={turn(2)}>
      <path d="M372 238 L372 278" className="fd-line fd-dash" />
      <rect x="316" y="278" width="112" height="72" rx="14" className="fd-node fd-soft" />
      <text x="372" y="304" className="fd-title fd-small">Factors</text>
      <text x="372" y="324" className="fd-desc">Eligibility · Ranking</text>
      <text x="372" y="339" className="fd-desc">Dispatch · Decision</text>
      </g>

      {flowNodes.map((node) => {
        const cx = node.x + node.w / 2;
        const cy = node.y + node.h / 2;
        const total = node.title.length + node.desc.length;
        const top = cy - (total * line) / 2 + 12 - (node.desc.length ? 0 : 0);
        const dark = node.tone === 'accent' || node.tone === 'hex';
        const hexPoints = [[cx - 56, cy], [cx - 28, cy - 52], [cx + 28, cy - 52], [cx + 56, cy], [cx + 28, cy + 52], [cx - 28, cy + 52]].map((p) => p.join(',')).join(' ');
        return (
          <g key={node.title.join('')} className="fd-step" style={turn(turnOf(node.x))}>
            {node.tone === 'hex' ? (
              <polygon points={hexPoints} className="fd-hex" />
            ) : (
              <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="14" className={`fd-node${node.tone === 'accent' ? ' is-dark' : ''}${node.tone === 'end' ? ' is-end' : ''}`} />
            )}
            {node.title.map((text, i) => <text key={text} x={cx} y={top + i * line} className={`fd-title${dark ? ' on-dark' : ''}`}>{text}</text>)}
            {node.desc.map((text, i) => <text key={text} x={cx} y={top + (node.title.length + i) * line + 4} className={`fd-desc${dark ? ' on-dark' : ''}`}>{text}</text>)}
          </g>
        );
      })}
    </svg>
  );
}

/* The same flow as a vertical stepper for phones. Built from flowNodes (the diagram's own data),
   in diagram order; the two branch nodes are listed under the decision they belong to. */
const flowText = (parts: string[]) => parts.join(' ');
const isBranch = (node: FlowNode) => node.y !== 142 && node.tone !== 'hex';
const flowBranches = flowNodes.filter(isBranch);
const flowSteps = flowNodes.filter((node) => !isBranch(node));

/* On phones the same flow is a list: each step lights up when it is reached, and the line above it leads there. */
const stepParts = (root: Element): Part[] => Array.from(root.children, (step, i) => ({ name: `s${i + 1}`, at: () => step.querySelector('.ps-num'), line: 0.8, gap: i ? 180 : 0 }));

function FlowStepper() {
  const ref = useRef<HTMLOListElement>(null);
  useDrawing(ref, stepParts);
  return (
    <ol className="process-stepper" role="list" ref={ref}>
      {flowSteps.map((node, index) => {
        const title = flowText(node.title);
        const text = node.desc.length ? flowText(node.desc) : stack.find((item) => item.title === title)?.text;
        return (
          <li key={title} className={node.tone === 'accent' ? 'is-accent' : node.tone ? `is-${node.tone}` : undefined}>
            <div className="ps-rail"><span className="ps-num" aria-hidden="true">{index + 1}</span></div>
            <div className="ps-body">
              <h3>{title}</h3>
              {text && <p>{text}</p>}
              {node.tone === 'accent' && <p className="ps-extra"><b>Factors:</b> Eligibility · Ranking · Dispatch · Decision</p>}
              {node.tone === 'hex' && (
                <ul className="ps-options" role="list">
                  {flowBranches.map((branch) => <li key={flowText(branch.title)}><b>{flowText(branch.title)}</b> {flowText(branch.desc)}</li>)}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Image that loads eagerly and shows a readable fallback (with a direct link) if the file cannot be loaded. */
export function SafeImg({ src, alt, width, height, className, loading }: { src: string; alt: string; width: number; height: number; className?: string; loading?: 'lazy' | 'eager' }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="cs-img-fallback" role="img" aria-label={alt}>
        <span>Image could not be loaded</span>
        <a href={src} target="_blank" rel="noopener noreferrer">Open {src.split('/').pop()}</a>
      </span>
    );
  }
  return <img className={className} src={src} alt={alt} width={width} height={height} decoding="async" loading={loading} onError={() => setFailed(true)} />;
}

export function Zoomable({ src, alt, w, h, className }: { src: string; alt: string; w: number; h: number; className?: string }) {
  const ar = useLang() === 'ar';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button type="button" className={`cs-zoom ${className ?? ''}`} onClick={() => setOpen(true)} data-cursor="view" aria-haspopup="dialog" aria-label={ar ? `تكبير الصورة: ${alt}` : `Enlarge image: ${alt}`}>
        <SafeImg src={src} alt={alt} width={w} height={h} loading="lazy" />
        <span className="cs-zoom-hint" aria-hidden="true"><Maximize2 size={15} strokeWidth={1.6} /> {ar ? 'تكبير' : 'Enlarge'}</span>
      </button>
      <dialog ref={dialogRef} className="cs-dialog" aria-label={ar ? 'صورة مكبّرة' : 'Enlarged image'} onClose={() => setOpen(false)} onClick={(event) => event.target === dialogRef.current && setOpen(false)}>
        <button type="button" className="cs-dialog-close" onClick={() => setOpen(false)} aria-label={ar ? 'إغلاق الصورة المكبّرة' : 'Close enlarged image'}><X size={18} strokeWidth={1.6} /></button>
        {open && <img src={src} alt={alt} />}
      </dialog>
    </>
  );
}

/* Wijha in two layers: the story stays open, the original sections fold under "Full process". */

const mkToc = [
  ['context', 'Context'],
  ['role', 'My role'],
  ['decisions-key', 'Decisions'],
  ['flow', 'The flow'],
  ['outcome', 'Outcome'],
  ['process', 'Full process'],
];

type Pin = { x: number; y: number; note: string };
type DecShot = { n: string; title: string; text: string; why: string; screen: ScreenName; label: string; pins: Pin[] };

/* The four decisions, shown on the screens where they live. Decisions 02 and 03 share the layer configuration screen. */
const decShots: DecShot[] = [
  {
    n: '01', title: decisions[0].title, text: decisions[0].text, why: demonstrates[1].text,
    screen: 'work-assignment', label: 'Work assignment · ' + screens[2].subtitle,
    pins: [
      { x: 2.4, y: 44.8, note: screens[2].points[0].title },
      { x: 23, y: 77.6, note: 'Excluded candidates stay on screen with the rule that removed them' },
      { x: 55, y: 38.4, note: 'Active work items sit next to the match score' },
    ],
  },
  {
    n: '02 · 03', title: 'Rules operations can tune, inside limits they can see', text: `${decisions[1].text} ${decisions[2].text}`, why: demonstrates[2].text,
    screen: 'layer-configuration', label: 'Layer configuration · ' + screens[1].subtitle,
    pins: [
      { x: 2.4, y: 23.7, note: decisions[1].title },
      { x: 2.4, y: 64, note: 'The dispatch mode is set here: Recommend is on, Auto-Assign is shown as unavailable' },
      { x: 40.5, y: 77.2, note: 'The eligibility layer carries a lock; conflict of interest is marked mandatory' },
    ],
  },
  {
    n: '04', title: decisions[3].title, text: decisions[3].text, why: demonstrates[0].text,
    screen: 'assignment-decision', label: 'Assignment decision · ' + screens[3].subtitle,
    pins: [
      { x: 91.6, y: 87.2, note: screens[3].points[0].title },
      { x: 2.4, y: 38, note: screens[3].points[1].title },
      { x: 91.6, y: 49.4, note: screens[3].points[2].title },
    ],
  },
];

const fold = [
  { id: 'fp-problem', label: 'The problem and the people behind the decision', meta: 'Overview · persona · 4 responsibilities · 3 pain points · 3-step workflow' },
  { id: 'fp-trust', label: 'What the concept demonstrates and what had to be true', meta: '4 promises of the concept · 7 requirements' },
  { id: 'fp-process', label: 'From concept to first UX direction', meta: '4 stages, from product alignment to the PoC screens' },
  { id: 'fp-decisions', label: 'All four decisions', meta: 'The decisions as written, without the screens' },
  { id: 'fp-stack', label: 'Designing within the stack', meta: '9 steps · upstream and side by side' },
  { id: 'fp-screens', label: 'Walkthrough and the four screens', meta: 'Guided walkthrough · 4 screens with 12 design notes' },
];

export default function CaseStudy({ onBack }: { onBack: () => void }) {
  const dutyFold = useFoldList('wj-duty');
  const painFold = useFoldList('wj-pain');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const setFold = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));
  const allOpen = fold.every((f) => open[f.id]);
  const reveal = (id: string) => {
    setFold(id, true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById(id)?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible', 'in', 'revealed'));
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }));
  };
  const More = ({ to, children }: { to: string; children: string }) => (
    <button type="button" className="stc-more mk-more" onClick={() => reveal(to)} data-magnetic>{children} <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" /></button>
  );
  const mkMeta = meta.filter((m) => ['Year', 'Role', 'Team', 'Status'].includes(m.label));
  return (
    <article className="cs wijha mk" aria-labelledby="cs-title">
      <header className="cs-hero">
        <p className="eyebrow">PoC · Dispatch engine · B2B SaaS</p>
        <h1 id="cs-title">Wijha</h1>
        <p className="case-subtitle">Turning operational decisions into explainable assignments.</p>
        <p className="cs-lead">Wijha is an AI-powered dispatch engine that determines who should handle each work item. The AI ranks candidates on eligibility, fit, cost and balance, using the rules and weights that operations configure, while the final decision stays traceable and human-controlled.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta">
          {mkMeta.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="wijha"/>
        <dl className="mk-tldr" aria-label="In short">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="In this PoC">
          {mkToc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">The story reads in about 5 minutes. The full process is folded at the end.</p>
      </header>

      <section className="cs-section" id="context" aria-labelledby="wj-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · Context</span>
          <h2 id="wj-context">Who should handle this, <em>and why them?</em></h2>
          <div className="mk-head-aside">
            <p>{problem[1].text}</p>
            <p className="mk-small">{problem[2].text}</p>
          </div>
        </header>
        <ul className="cs-stats mk-stats">
          {stats.map((item, index) => (
            <li key={item.title} data-reveal style={{ transitionDelay: `${index * 80}ms` }}>
              <strong>{item.value}</strong><h3>{item.title}</h3><p>{item.text}</p>
            </li>
          ))}
        </ul>
        <div className="mk-foot" data-reveal>
          <p>The figures are approximate and reflect the project context. The supervisor reviews the recommendation and makes the final call; administrators configure the rules behind it.</p>
          <More to="fp-problem">See the users and their pain points</More>
        </div>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="wj-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · My role</span>
          <h2 id="wj-role">From a product concept <em>to four PoC screens</em></h2>
          <div className="mk-head-aside">
            <p>I aligned with the product team, framed the problem from stakeholder input, explored early directions with AI-assisted tools and shaped the first concept. I did the UX flows, the screen specification and the interface design.</p>
            <More to="fp-process">See the four stages</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="From concept to screens">
          {[['4', 'Stages', 'concept to first direction'], ['7', 'Requirements', 'that could not be traded away'], ['4', 'Design decisions', 'from how the engine works'], ['4', 'PoC screens', 'one slice of the flow each']].map(([n, l, sub]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{sub}</small></li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-decs" id="decisions-key" aria-labelledby="wj-decs">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · Key decisions</span>
          <h2 id="wj-decs">Four decisions that shaped <em>the core experience</em></h2>
          <div className="mk-head-aside">
            <p>Each decision came from the way the dispatch engine works, not from a UI convention. The screens show where each one lives.</p>
            <More to="fp-trust">See the seven requirements</More>
          </div>
        </header>
        <ol className="mk-dec">
          {decShots.map((d, index) => (
            <li key={d.n} className={`mk-find${index % 2 ? ' is-flip' : ''}`}>
              <div className="mk-dec-txt" data-reveal>
                <span className="mk-dec-n">{d.n}</span>
                <h3>{d.title}</h3>
                <p className="mk-we">{d.text}</p>
                <dl className="mk-why"><div><dt>What it gives the team</dt><dd>{d.why}</dd></div></dl>
              </div>
              <div className="mk-stage is-one" data-reveal>
                <figure>
                  <figcaption className="mk-shot-label">{d.label}</figcaption>
                  <div className="mk-wwin">
                    <WijhaWindow file={d.screen} alt={screens.find((s) => s.file === d.screen)!.alt}/>
                    <span className="mk-wpins" aria-hidden="true">
                      {d.pins.map((p, i) => <i key={p.note} className="mk-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }}>{i + 1}</i>)}
                    </span>
                  </div>
                  <ol className="mk-pin-notes">
                    {d.pins.map((p, i) => <li key={p.note}><b aria-hidden="true">{i + 1}</b>{p.note}</li>)}
                  </ol>
                </figure>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="cs-section" id="flow" aria-labelledby="wj-flow">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · The flow</span>
          <h2 id="wj-flow">A decision layer <em>inside the existing stack</em></h2>
          <div className="mk-head-aside">
            <p>The client system stays the system of record. Wijha adds the step that decides who handles each work item and why, then returns the result.</p>
            <More to="fp-screens">Walk through the four screens</More>
          </div>
        </header>
        <div className="cs-flow" tabIndex={0} role="region" aria-label="User flow diagram, scrolls sideways"><FlowDiagram /></div>
        <p className="cs-note" data-reveal>The flow shows two of the four dispatch modes, Auto-Assign and Recommend.</p>
        <FlowStepper />
      </section>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · Outcome</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">Where it stands</span>
          <p>Delivered as a proof of concept: UX flows, screen specification and interface design that turn a decision engine into an operational flow, where supervisors can review recommendations, override when needed and leave a traceable decision. It has not been tested in real operational scenarios yet.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">What I'd take forward</span>
          <p>The next step would be to validate the decision flow with real operational scenarios, especially edge cases where eligibility rules remove the entire shortlist or require an alternative path.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="wj-process">
        <header className="section-head">
          <span className="eyebrow">Full process</span>
          <h2 id="wj-process">Everything behind <em>the story</em></h2>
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
              {f.id === 'fp-problem' && (<>
                <section className="cs-section" id="overview" aria-labelledby="cs-problem">
                  <div className="cs-two">
                    <div className="cs-left">
                      <header data-reveal>
                        <h2 id="cs-problem">The <em>problem</em></h2>
                        <p className="cs-sub">Once a work item enters the system, the difficult question is no longer what it is. It is who should handle it, and why them.</p>
                      </header>
                      <figure className="cs-map">
                        <SafeImg src={`${BASE}/map.webp`} alt="Illustrative map showing five operating regions: north, central, east, west and south" width={890} height={745} />
                        <figcaption className="cs-note">Illustrative map. The regions don't show the real coverage.</figcaption>
                      </figure>
                    </div>
                    <dl className="cs-facts" data-reveal>
                      {problem.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
                    </dl>
                  </div>
                </section>
                <section className="cs-section" id="users" aria-labelledby="cs-users">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-users">The operational role behind <em>the decision</em></h2>
                    <p>Wijha is designed around the people responsible for evaluating recommendations, configuring the rules, and making the final assignment decision.</p>
                  </header>
                  <div className="cs-users">
                    <figure className="cs-persona" data-reveal>
                      <SafeImg src={`${BASE}/persona.webp`} alt="Portrait of the fictional distribution supervisor persona" width={900} height={607} />
                      <figcaption>
                        <strong>Distribution Supervisor</strong>
                        <p>Reviews ranked candidates, evaluates the recommendation, and approves or overrides the final assignment decision. The role is responsible for making sure each assignment follows the configured rules and is recorded with a clear reason.</p>
                        <small>Fictional persona created for this concept.</small>
                      </figcaption>
                    </figure>
                    <div className="cs-users-main" data-reveal>
                      <h3>Daily responsibilities</h3>
                      <p className="cs-muted">The core functions this role manages on a day-to-day basis.</p>
                      <ul className="cs-cards">
                        {responsibilities.map((item, index) => (
                          <li key={item.title}><span>{String(index + 1).padStart(2, '0')}</span>{dutyFold.head(index, item.title, 'h4')}<div {...dutyFold.body(index)}><p>{item.text}</p></div></li>
                        ))}
                      </ul>
                    </div>
                    <div className="cs-panel" data-reveal>
                      <h3>Key pain points</h3>
                      <ul className="cs-pains">
                        {pains.map((item, index) => <li key={item.title}>{painFold.head(index, item.title, 'h4')}<div {...painFold.body(index)}><p>{item.text}</p></div></li>)}
                      </ul>
                    </div>
                    <div className="cs-panel" data-reveal>
                      <h3>The 3-step workflow with Wijha</h3>
                      <p className="cs-muted">How the supervisor makes an explainable and reliable assignment using the decision engine.</p>
                      <ol className="cs-flow3">
                        {workflow.map((item, index) => <li key={item.title}><b>{index + 1}</b><div><h4>{item.title}</h4><p>{item.text}</p></div></li>)}
                      </ol>
                    </div>
                  </div>
                </section>
              </>)}
              {f.id === 'fp-trust' && (<>
                <section className="cs-band" aria-labelledby="cs-demo">
                  <div className="cs-band-inner">
                    <h2 id="cs-demo" data-reveal>One flow. Every decision explainable.</h2>
                    <p className="cs-band-sub" data-reveal>This PoC demonstrates that a transparent, traceable assignment process can be designed end to end without disrupting the existing workflow.</p>
                    <ul className="cs-band-list">
                      {demonstrates.map((item, index) => (
                        <li key={item.title} data-reveal><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.text}</p></li>
                      ))}
                    </ul>
                  </div>
                </section>
                <section className="cs-section" id="requirements" aria-labelledby="cs-req">
                  <div className="cs-two">
                    <header data-reveal>
                      <h2 id="cs-req">The requirements that <em>couldn't be traded away</em></h2>
                      <p className="cs-sub">These were the constraints that shaped every screen. They were not feature requests. They were the minimum conditions required for trust.</p>
                    </header>
                    <ul className="cs-req">
                      {requirements.map(({ icon: Icon, text }) => (
                        <li key={text} data-reveal><span className="cs-req-icon"><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></span><p>{text}</p></li>
                      ))}
                    </ul>
                  </div>
                </section>
              </>)}
              {f.id === 'fp-process' && (
                <section className="cs-section" id="process-stages" aria-labelledby="cs-process">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-process">How the product concept became <em>a first UX direction</em></h2>
                    <p>Before designing the screens, I worked through four stages: aligning with the product team, framing the problem from stakeholder input, exploring early directions with AI-assisted tools, and shaping the first concept for the PoC.</p>
                  </header>
                  <ol className="cs-stages">
                    {stages.map((item, index) => (
                      <li key={item.title} data-reveal><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.text}</p></li>
                    ))}
                  </ol>
                </section>
              )}
              {f.id === 'fp-decisions' && (
                <section className="cs-section" id="decisions" aria-labelledby="cs-decisions">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-decisions">Four decisions that shaped <em>the core experience</em></h2>
                    <p>Each decision came directly from the way the dispatch engine works, rather than being imposed as a UI convention.</p>
                  </header>
                  <ul className="cs-decisions">
                    {decisions.map(({ icon: Icon, title, text }, index) => (
                      <li key={title} data-reveal>
                        <div className="cs-dec-top"><span className="cs-dec-icon"><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></span><b>{String(index + 1).padStart(2, '0')}</b></div>
                        <h3>{title}</h3><p>{text}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {f.id === 'fp-stack' && (
                <section className="cs-section" aria-labelledby="cs-stack">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-stack">Wijha had to fit the existing operational stack, <em>not compete with it</em></h2>
                    <p>The end-to-end flow, from the moment a work item arrives to the moment the result returns to the client system.</p>
                  </header>
                  <ol className="cs-stack" data-reveal tabIndex={0} aria-label="How Wijha routes a work item, scrolls sideways">
                    {stack.map((item, index) => (
                      <li key={item.title} className={item.accent ? 'is-accent' : undefined}><span>{index + 1}</span><h4>{item.title}</h4><p>{item.text}</p></li>
                    ))}
                  </ol>
                  <div className="cs-two-cols" data-reveal>
                    <div><h3>Upstream</h3><p>The client system provides the work item and available context Wijha needs, so supervisors do not have to re-enter information already captured upstream.</p></div>
                    <div><h3>Side by side</h3><p>Existing client systems remain the systems of record. Wijha adds the decision layer that determines who should handle each work item and why.</p></div>
                  </div>
                </section>
              )}
              {f.id === 'fp-screens' && open[f.id] && (<>
                <CaseJourney project="wijha"/>
                <div className="cs-screens">
                  {screens.map((screen, index) => (
                    <section key={screen.id} className={`cs-screen${index % 2 ? ' is-inverted' : ''}`} aria-labelledby={`cs-${screen.id}`}>
                      <div className="cs-screen-inner">
                        <div className="cs-screen-text" data-reveal>
                          <span>{String(index + 1).padStart(2, '0')} / 04</span>
                          <h3 id={`cs-${screen.id}`}>{screen.title}</h3>
                          <p className="cs-screen-sub">{screen.subtitle}</p>
                          <RtlTag/>
                          <ul className="cs-points">
                            {screen.points.map((point) => <li key={point.title}><h4>{point.title}</h4><p>{point.text}</p></li>)}
                          </ul>
                        </div>
                        <div className="cs-screen-shot"><WijhaWindow file={screen.file} alt={screen.alt}/></div>
                      </div>
                    </section>
                  ))}
                </div>
              </>)}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow">Wijha · The Dispatch Engine</span>
        <h2 data-reveal>From rules to <em>decisions.</em></h2>
        <p data-reveal>Wijha makes the logic behind assignment visible, giving operations teams a clearer way to review, control, and record each decision.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" /> Back to portfolio</button>
          <a className="btn btn-line" href="#contact" data-magnetic>Let's talk <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">A delivered proof of concept. Names and sector-specific details are generalized, and the persona is fictional.</p>
      </section>
    </article>
  );
}
