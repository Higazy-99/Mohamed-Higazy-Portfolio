import { useLayoutEffect, useRef } from 'react';
import { startPhone } from './phone';
import './home-section.css';
import './about-phone.css';

const intro = 'I’m Mohamed, a UX Designer based in Giza. I’ve spent over three years designing complex digital products for government and enterprise teams, from early research to products that went live.';
const tabby = 'At Tabby, I helped customers resolve payment issues across three countries. That experience shaped the questions I asked at TAM.';
const method = 'I use research, service blueprints and interactive prototypes to work through those questions with product and engineering teams.';
const numbers = [['Proofs of concept designed', '25+'], ['Advanced to live products', '5'], ['Live products audited', '10+']];
const Numbers = () => <>{numbers.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</>;

/* About me: the light sheet that lands on the pile of cards. A telephone turns with the scroll and its cord leads from one thought to the next.
   The words on the stage come and go, so screen readers get the whole text once, in order, ahead of them. */
export default function AboutPhone() {
  const stage = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => startPhone(stage.current!, room.current!, canvas.current!), []);
  /* the link waits, unseen, for the last scene: a keyboard brings that scene on */
  const showEnd = () => {
    const { top, height } = stage.current!.getBoundingClientRect();
    if (!stage.current!.classList.contains('is-flat')) scrollTo({ top: scrollY + top + height - room.current!.offsetHeight, behavior: 'instant' });
  };
  return (
    <section id="about" className="hs ab" ref={stage} aria-labelledby="about-title">
      <div className="sr-only">
        <h2 id="about-title">About me</h2>
        <p>{intro}</p>
        <p>{tabby} Where does the next step become unclear? Who takes over when something goes wrong?</p>
        <p>{method}</p>
        <dl aria-label="Work in numbers"><Numbers/></dl>
      </div>
      <div className="ab-room" ref={room}>
        <p className="ab-title hs-title" data-words="title" aria-hidden="true"><span>About</span> <span>me</span></p>
        <canvas ref={canvas} aria-hidden="true"/>
        <p className="ab-lead ab-intro" data-words="intro" aria-hidden="true">{intro}</p>
        <p className="ab-lead ab-tabby" data-words="tabby" aria-hidden="true">{tabby}</p>
        <p className="ab-ask hs-title" data-words="ask1" aria-hidden="true"><span>Where does</span><span>the next</span><span>step become</span><span>unclear?</span></p>
        <p className="ab-ask is-second hs-title" data-words="ask2" aria-hidden="true"><span>Who takes</span><span>over when</span><span>something</span><span>goes wrong?</span></p>
        <p className="ab-lead ab-method" data-words="method" aria-hidden="true">{method}</p>
        <div className="ab-numbers" data-words="numbers">
          <dl aria-hidden="true"><Numbers/></dl>
          <a className="hs-go" href="/cv.pdf?v=3" download onFocus={event => { if (event.target.matches(':focus-visible')) showEnd(); }}>Download resume <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M9 3v8m-3.5-3L9 11.5 12.5 8M3 15h12"/></svg></a>
        </div>
      </div>
    </section>
  );
}
