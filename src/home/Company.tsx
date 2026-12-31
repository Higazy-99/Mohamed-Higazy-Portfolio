import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import Arrow from './Arrow';
import { clamp, isStill, onScroll, SLIM } from './scroll';
import { useMedia } from './useMedia';
import './home-section.css';
import './company.css';

/* The recommendations word for word. Each is cut around the sentence that stands out; `size` lets a longer one sit smaller. */
const voices: { name: string; role: string; relation: string; size: number; before?: string; key: string; after?: string }[] = [
  {
    name: 'Rawan Adel', role: 'Senior Product Designer, TETCO', relation: 'Worked together for nearly three years on PoCs, UX audits and design systems', size: 34,
    before: "Throughout our collaboration, we worked together across the end-to-end UX process—from analyzing complex problems and identifying usability issues to exploring solutions and translating insights into thoughtful user experiences.",
    key: "Mohamed consistently demonstrated strong UX knowledge, analytical thinking, and the ability to approach challenges from both user and business perspectives.",
  },
  {
    name: 'Salaheddine Ogontayo', role: 'Senior Product Design Engineer', relation: 'Worked together on the same team', size: 27,
    before: "Working with Mohamed from 2023 to 2026 on high-end UX/UI projects for the Saudi Government was an absolute privilege. As a UX & CX expert, he has a rare talent for translating complex user needs into seamless experiences, helping us deliver over 25 Proof of Concepts and drive major product enhancements. But beyond his impressive professional skills, Mohamed’s greatest asset is his character. He leads with empathy, listens actively, and brings a collaborative, positive energy to every room.",
    key: "He doesn't just design for users; he cares for his team just as deeply.",
    after: " Any organization would be lucky to have his talent and his heart.",
  },
  {
    name: 'Muhammed M. Elsayed', role: 'Senior UX Designer', relation: 'Managed Mohamed as an associate UX instructor', size: 40,
    before: "As an associate UX instructor, Mohamed's passion for teaching and mentoring shines through in every class he leads.",
    key: "He has a unique talent for breaking down complex concepts into understandable parts",
    after: ", making the learning process engaging and enjoyable for our students.",
  },
  {
    name: 'Raneem Alnamlah', role: 'Product Designer', relation: 'Worked together at the same company', size: 38,
    key: "His strong CX background and ability to see the user journey end-to-end always brought valuable perspective to our work.",
    after: " I also admire his genuine curiosity around AI and the way he continuously explores how it can improve both our design process and the overall user experience.",
  },
];

/* In good company: one voice in focus. On phones the four follow one another and each comes into focus as it is reached. */
export default function Company({ linkedin }: { linkedin: string }) {
  const [voice, setVoice] = useState(0);
  const [full, setFull] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const slim = useMedia(SLIM);
  const quotes = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  useEffect(() => setReady(true), []);

  useLayoutEffect(() => {
    if (!slim || isStill()) return;
    const figures = [...quotes.current!.children] as HTMLElement[];
    const stop = onScroll(() => figures.forEach(figure => {
      const box = figure.getBoundingClientRect();
      if (box.top > innerHeight || box.bottom < 0) return;
      const sharp = clamp((innerHeight * .94 - box.top) / (innerHeight * .24));
      figure.style.setProperty('--haze', sharp < 1 ? `${((1 - sharp) * 7).toFixed(1)}px` : '0');
      figure.style.opacity = (.25 + .75 * sharp).toFixed(2);
    }));
    return () => { stop(); figures.forEach(figure => { figure.style.removeProperty('--haze'); figure.style.opacity = ''; }); };
  }, [slim]);

  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (voice + step + voices.length) % voices.length;
    setVoice(next);
    names.current!.querySelectorAll('button')[next].focus();
  };

  return (
    <section id="testimonials" className="hs co" aria-labelledby="testimonials-title">
      <h2 id="testimonials-title" className="hs-title">In good company</h2>
      <div className="co-quotes" ref={quotes}>
        {voices.map(({ name, role, relation, size, before, key, after }, i) => {
          const open = full.includes(i);
          return (
            <figure key={name} className={[i === voice && 'is-on', open && 'is-open'].filter(Boolean).join(' ') || undefined} style={{ '--f': size } as CSSProperties} inert={ready && !slim && i !== voice}>
              <blockquote>{before && <span className="co-rest">{before} </span>}<b>{key}</b>{after && <span className="co-rest">{after}</span>}</blockquote>
              {(before || after) && <button type="button" className="co-more" aria-expanded={open} onClick={() => setFull(list => (open ? list.filter(n => n !== i) : [...list, i]))}>{open ? 'Show less' : 'Read the full recommendation'}<span className="sr-only"> from {name}</span></button>}
              <figcaption><strong>{name}</strong><span>{role}</span><span>{relation}</span></figcaption>
            </figure>
          );
        })}
      </div>
      <div className="co-names" ref={names} role="group" aria-label="Choose a recommendation" style={{ '--at': voice } as CSSProperties} onKeyDown={onKey}>
        {voices.map(({ name, role, relation }, i) => <button key={name} type="button" aria-pressed={i === voice} onClick={() => setVoice(i)}><strong>{name}</strong><span>{role}</span><span>{relation}</span></button>)}
        <i aria-hidden="true"/>
      </div>
      <a className="hs-go" href={linkedin}>View on LinkedIn <Arrow/></a>
    </section>
  );
}
