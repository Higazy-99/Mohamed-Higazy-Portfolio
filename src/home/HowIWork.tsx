import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { BOOKFAIR_PATH, FANID_PATH, FILM_PATH, highlights, STC_PATH, WIJHA_PATH } from '../selection';
import Arrow from './Arrow';
import PracticeDrawing, { drawingLines } from './PracticeDrawing';
import { clamp, onScroll } from './scroll';
import { useMedia } from './useMedia';
import './home-section.css';
import './how-i-work.css';

const skills = [
  { name: 'Research & benchmarking', path: FANID_PATH, text: <>How do others already handle it? For <span className="hw-keep">Fan-ID</span>, that meant comparing tickets, identity checks and transport across four tournaments.</> },
  { name: 'Journey mapping & service design', path: BOOKFAIR_PATH, text: 'What the visitor needs, next to the work behind the scenes. At the book fair, a visitor’s route met live crowd information for organizers.' },
  { name: 'Workflow design', path: STC_PATH, text: 'Business requirements become user stories and workflows. For STC: 44 user stories, two roles, and one ticket mapped across 15 screens.' },
  { name: 'UX audits', path: FILM_PATH, text: 'Follow one task across the product, rate what blocks it, then propose the fix. For Film Saudi, four high-severity issues shaped the first recommendations.' },
  { name: 'Concept design', path: WIJHA_PATH, text: 'An early idea becomes something a client can react to. For Wijha, a dispatch engine idea became four PoC screens.' },
  { name: 'AI-assisted prototyping', path: '', text: 'Proofs of concept become interactive prototypes with AI-assisted coding, so a flow can be tried and changed before handoff.' },
];
const COUNT = skills.length;

/* How I work: the list stays on the screen while the scroll opens one skill after another, each with its drawing. */
export default function HowIWork({ openCase }: { openCase: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const stage = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const drawings = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(-1);
  const [away, setAway] = useState(false);
  /* a drawing is alive once it has drawn itself, and a moment longer while it leaves */
  const [alive, setAlive] = useState<number[]>([]);
  /* with reduced motion, or in a very low window, everything is simply open */
  const still = useMedia('(prefers-reduced-motion: reduce), (max-height: 519px)');

  const span = () => stage.current!.offsetHeight - room.current!.offsetHeight;
  /* a press glides there; the keyboard's focus goes straight, so the next Tab finds the open skill's link */
  const visit = (i: number, atOnce = false) => scrollTo({ top: scrollY + stage.current!.getBoundingClientRect().top + span() * (i + .4) / COUNT, behavior: atOnce ? 'instant' : 'smooth' });

  useLayoutEffect(() => {
    if (still) return;
    return onScroll(() => {
      const box = stage.current!.getBoundingClientRect();
      setAway(box.bottom < 0 || box.top > innerHeight);
      if (box.bottom < -50 || box.top > innerHeight * 1.2) return;
      const at = clamp(-box.top / Math.max(1, span())) * COUNT;
      const i = box.top > innerHeight * .6 ? -1 : Math.min(COUNT - 1, Math.floor(at));
      if (i >= 0) (drawings.current!.children[i] as SVGElement).style.setProperty('--z', (.95 + .12 * clamp(at - i)).toFixed(3));
      setOpen(i);
    });
  }, [still]);

  useEffect(() => {
    const rest = setTimeout(() => setAlive(list => list.filter(i => i === open)), 600);
    const wake = open < 0 ? 0 : setTimeout(() => setAlive(list => [...list, open]), 1000 + 80 * drawingLines[open]);
    return () => { clearTimeout(rest); clearTimeout(wake); };
  }, [open]);

  return (
    <section id="process" className={`hs hw${still ? ' is-still' : ''}${away ? ' is-away' : ''}`} ref={stage} aria-labelledby="process-title">
      <div className="hw-room" ref={room}>
        <h2 id="process-title" className="hs-title">How I work</h2>
        <div className="hw-drawings" ref={drawings} aria-hidden="true">
          {skills.map(({ name }, i) => <PracticeDrawing key={name} index={i} className={[i === open && 'is-on', i < open && 'is-past', alive.includes(i) && 'is-alive'].filter(Boolean).join(' ')}/>)}
        </div>
        <ul className="hw-list">
          {skills.map(({ name, path, text }, i) => <li key={name} className={i === open ? 'is-on' : undefined}>
            <button type="button" aria-expanded={still || i === open} tabIndex={still ? -1 : undefined}
              onClick={() => { if (!still) visit(i); }}
              onFocus={event => { if (!still && i !== open && event.target.matches(':focus-visible')) visit(i, true); }}>{name}</button>
            <div className="hw-body"><div>
              <PracticeDrawing index={i} className="hw-own"/>
              <p>{text}</p>
              {path && <a className="hs-go" href={path} onClick={openCase}>Explore {highlights.find(item => item.path === path)?.title} <Arrow/></a>}
            </div></div>
          </li>)}
        </ul>
        <div className="hw-dots" role="group" aria-label="Jump to a skill">
          {skills.map(({ name }, i) => <button key={name} type="button" aria-label={name} aria-current={i === open || undefined} onClick={() => visit(i)}/>)}
        </div>
      </div>
    </section>
  );
}
