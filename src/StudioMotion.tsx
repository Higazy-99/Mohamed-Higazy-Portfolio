import { useLayoutEffect, useRef, type ReactNode } from 'react';
import './studio-motion.css';

export function HeroSequence({children}: {children: ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = ref.current!;
    const stage = host.querySelector<HTMLElement>('.stage')!;
    let phase = 0;
    const sync = () => {
      const travel = host.offsetHeight - stage.offsetHeight;
      const progress = travel > 0 ? Math.min(1, Math.max(0,-host.getBoundingClientRect().top / travel)) : 0;
      host.style.setProperty('--zoom-step', String(Math.min(1, progress*1.65)));
      host.style.setProperty('--swap', String(Math.min(1, Math.max(0, (progress - .06) / .39))));
      host.style.setProperty('--lab', String(Math.max(0, Math.min(1,(progress-.57)/.33))));
      const next = progress < .26 ? 0 : progress < .74 ? 1 : 2;
      if (phase !== next) window.dispatchEvent(new Event('portfolio-step'));
      phase = next;
    };
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    window.addEventListener('scroll', sync, {passive:true});
    sync();
    return () => { observer.disconnect(); window.removeEventListener('scroll', sync); };
  }, []);
  return <div ref={ref} className="hero-sequence" id="top">{children}</div>;
}

export function NightSky() {
  return <>
    <div className="orbit"><svg viewBox="0 0 400 400" aria-hidden="true" fill="none">
      <g className="orbit-wheel">
        <circle cx="200" cy="200" r="183" stroke="currentColor" strokeWidth="7" strokeDasharray="2 10"/>
        <circle cx="200" cy="200" r="166" stroke="currentColor" strokeWidth=".7"/>
        {[0,77,156,219,321].map(a => <g key={a} transform={`rotate(${a} 200 200)`}>
          <path d="M200 23 202 32 211 34 202 36 200 45 198 36 189 34 198 32Z" fill="#d6ff3c"/>
        </g>)}
      </g>
      <g className="orbit-inner">
        <circle cx="200" cy="200" r="148" stroke="currentColor" strokeDasharray="38 12 2 12"/>
        <path d="M52 200 73 124 133 68 200 52" stroke="currentColor"/>
        {[[52,200],[73,124],[133,68],[200,52]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill="#d6ff3c"/>)}
      </g>
    </svg></div>
    <svg className="night-sky" viewBox="0 0 1400 700" preserveAspectRatio="none" aria-hidden="true">
    {[0,1,2].map(layer => <g key={layer}>
      {Array.from({length:68}, (_,i) => {
        const n = i + layer * 68 + 1;
        return <circle key={i} cx={700 + Math.sin(n * 572.71)*690} cy={(n*137.43)%700}
          r={.6 + layer*.38} opacity={.24+(n%7)*.09}/>;
      })}
    </g>)}
    <g className="sky-lines">
      <path pathLength="1" d="M42 125 112 51 182 89 272 34 331 71 M1065 575 1144 625 1251 563 1310 606 1372 518"/>
      {[[42,125],[112,51],[182,89],[272,34],[331,71],[1065,575],[1144,625],[1251,563],[1310,606],[1372,518]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3"/>)}
    </g>
  </svg></>;
}

export function PracticeShape({index}: {index:number}) {
  return <svg key={index} className="practice-shape" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    {index === 4 && <g>
      <rect x="16" y="30" width="168" height="140" rx="12"/>
      <path d="M16 54H184"/>
      {[[28,66,36,92],[76,66,96,40],[76,116,44,42],[128,116,44,42]].map(([x,y,width,height],i) =>
        <rect className="build-piece" key={i} x={x} y={y} width={width} height={height} rx="5" style={{animationDelay:i*.35+'s'}}/>)}
    </g>}
    {index === 5 && <g>
      <rect x="16" y="38" width="168" height="124" rx="12"/>
      <path d="M16 63H184M29 51h5m6 0h5m6 0h5"/>
      <path className="code-path" pathLength="1" strokeWidth="3" d="m74 88-26 23 26 23m37-55-21 64m37-55 26 23-26 23"/>
    </g>}
    {index === 0 && [74,54,32].map((r,i) => <circle className="pulse-ring" key={r} cx="100" cy="100" r={r} style={{animationDelay:i*-.6+'s'}}/>)}
    {index === 1 && <g className="box-turn">
      <path d="M28 61 100 21 172 61 172 139 100 179 28 139Z M28 61 100 101 172 61 M100 101V179"/>
      <g className="inner-box"><path fill="#0b0c0d" d="M61 79 100 57 139 79 139 121 100 143 61 121Z M61 79 100 101 139 79 M100 101V143"/></g>
    </g>}
    {index === 2 && [[21,27,54,43],[82,27,96,43],[21,77,50,96],[78,77,48,45],[78,129,48,44],[133,77,45,96]].map(([x,y,width,height],i)=>
      <rect className="flow-cell" key={i} x={x} y={y} width={width} height={height} style={{animationDelay:i*-.47+'s'}}/>)}
    {index === 3 && <g className="fold-mark">
      <path d="M23 58 63 35 85 74 157 32 177 67 177 112 63 178 23 104Z M23 58 63 133 177 67 M63 133V178 M23 104 63 81 85 120V74 M63 81V35 M157 32V77L177 112"/>
      <path className="check-line" pathLength="1" d="M23 58 63 133 177 67" strokeWidth="4"/>
    </g>}
  </svg>;
}
