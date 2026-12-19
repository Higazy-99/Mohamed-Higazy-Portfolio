import { Expand } from 'lucide-react';
import WijhaWindow, { type ScreenName } from './WijhaWindow';
import { useLayoutEffect, useRef, useState } from 'react';

const tours = {
  'stc-inspector': [
    ['m-home', 'Find the assignment', 'The inspector starts with the assigned visits on their phone.'],
    ['m-inspection', 'Check the site', 'Each item on the inspection form corresponds to a hospitality requirement.'],
    ['m-violation-sent', 'Confirm submission', 'A confirmation lets the inspector know the violation reached the team.'],
    ['a-dashboard', 'Review activity', 'The admin monitors inspections from the desktop dashboard.'],
  ],
  'fan-id': [
    ['phone-home', 'Plan a match day', 'The concept brings tournament services together before the fan reaches the stadium.'],
    ['phone-booking', 'Book a match', 'Fans can move from the schedule to a ticket booking.'],
    ['phone-seats', 'Pick a seat', 'A stadium map gives fans a spatial reference when choosing seats.'],
    ['phone-pass', 'Show the pass', 'The digital Fan-ID is the last step at the gate.'],
  ],
  'film-saudi': [
    ['hero', 'Find a starting point', 'The audit starts on the archived homepage. The header and hero compete for attention.'],
    ['incentive', 'Explore incentives', 'A filmmaker needs to understand which programme fits the production before applying.'],
    ['locations', 'Scout a location', 'I followed the path from the locations catalogue to an individual listing.'],
    ['daw', 'Cross to another service', 'An external service can interrupt the journey. I recommended a persistent route back.'],
  ],
  'wijha': [
    ['operations-view', 'See the workload', 'The operations view brings available resources and recent assignments together.'],
    ['layer-configuration', 'Define the rules', 'Teams configure how eligibility, fit, cost and balance shape the recommendation.'],
    ['work-assignment', 'Assign the work', 'The supervisor reviews the suggested match before handing over the task.'],
    ['assignment-decision', 'Trace a decision', 'The decision record makes it possible to revisit the reasons behind an assignment.'],
  ],
  'book-fair': [
    ['entry-point', 'Enter the fair', 'The visitor starts at the entrance with a QR scan.'],
    ['phone-crowd-map', 'Find a quieter route', 'Crowd levels help visitors plan their next stop.'],
    ['phone-signing-request', 'Join a signing', 'Readers book a time slot for a signing from their phone.'],
    ['dashboard', 'Monitor the venue', 'Organisers see the wider picture across the fair from the dashboard.'],
  ],
};

export default function CaseJourney({ project }: { project: keyof typeof tours }) {
  const steps = tours[project];
  const viewer = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const root = track.current!;
    const frames = root.querySelectorAll<HTMLElement>('figure');
    let previous = 0;
    const update = () => {
      const rect = root.getBoundingClientRect();
      const travel = rect.height - root.firstElementChild!.clientHeight;
      if (!root.classList.contains('is-pinned') || travel <= 0) return;
      const position = Math.max(0, Math.min(1, -rect.top / travel)) * steps.length;
      const index = Math.min(steps.length - 1, Math.floor(position));
      if (previous !== index && rect.top <= 0 && rect.bottom >= innerHeight) window.dispatchEvent(new Event('portfolio-step'));
      previous = index;
      setActive(index);
      root.style.setProperty('--completion', String(position / steps.length));
      frames.forEach((frame, i) => {
        frame.inert = index !== i;
        const offset = i + .5 - Math.max(.5, Math.min(steps.length - .5, position));
        frame.style.setProperty('--presence', String(Math.max(0, Math.min(1, (.7 - Math.abs(offset)) / .4))));
        frame.style.setProperty('--offset', String(offset));
      });
    };
    const query = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 620px) and (min-width: 350px)');
    const sync = () => {
      root.classList.toggle('is-pinned', query.matches);
      if (!query.matches) frames.forEach(frame => { frame.inert = false; });
      update();
    };
    sync();
    query.addEventListener('change', sync);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      query.removeEventListener('change', sync);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
    };
  }, [steps]);

  function jump(index: number) {
    const root = track.current!;
    const distance = root.offsetHeight - root.firstElementChild!.clientHeight;
    window.scrollTo({ top: scrollY + root.getBoundingClientRect().top + distance * (index + .5) / steps.length, behavior: 'smooth' });
  }

  return <section ref={track} className="journey" data-project={project} id="walkthrough" aria-label="Product walkthrough">
    <div className="journey-inner">
      <div className="journey-index">
        <span>{project === 'film-saudi' ? 'Audit walkthrough' : 'Product walkthrough'}</span>
        <div>{steps.map(([, title], i) => <button key={title} onClick={() => jump(i)} aria-label={title} aria-pressed={active === i}>0{i+1}<span>{title}</span></button>)}</div>
      </div>
      <div className="journey-scenes">
        {steps.map(([file, title, text], i) => <figure key={file} data-screen={file} data-active={active === i}>
          <figcaption><span className="eyebrow">0{i + 1} / 0{steps.length}</span><h2>{title}</h2><p>{text}</p></figcaption>
          <div>{project === 'wijha' ? <WijhaWindow file={file as ScreenName}/> :
            <button className="screen-preview" aria-label={`Enlarge ${title}`} onClick={event => {
              const dialog = viewer.current!;
              const target = dialog.querySelector('img')!;
              target.src = event.currentTarget.querySelector('img')!.src;
              target.alt = title;
              dialog.showModal();
              dialog.scrollTop = 0;
            }}>
              <img src={`/case/${project}/${file}.webp`} alt={title} loading="lazy"/>
              <span aria-hidden="true"><Expand size={20}/></span>
            </button>}</div>
        </figure>)}
      </div>
    </div>
    <dialog className="screen-detail" ref={viewer} aria-label="Full screen design" onClick={e => {
      if (e.target === e.currentTarget) viewer.current?.close();
    }}>
      <button onClick={() => viewer.current?.close()}>Close ×</button>
      <img alt=""/>
    </dialog>
  </section>;
}
