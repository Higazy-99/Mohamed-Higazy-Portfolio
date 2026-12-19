import { useLayoutEffect, useState } from 'react';

export default function Opening() {
  const [progress, setProgress] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (location.hash || scrollY || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { if (sessionStorage.getItem('mh-opened')) return; } catch { /* Private browsing */ }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      if (elapsed > 3650) {
        setProgress(null);
        try { sessionStorage.setItem('mh-opened', '1'); } catch { /* Optional */ }
        return;
      }
      setProgress(Math.min(100, Math.floor(elapsed / 32)));
      frame = requestAnimationFrame(tick);
    };
    setProgress(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  if (progress === null) return null;
  return <div aria-hidden="true" className={'opening' + (progress === 100 ? ' finished' : '')}>
    <span>{progress}%</span>
    <svg className="loading-vector" viewBox="0 0 240 240" focusable="false">
      <circle className="loading-track" cx="120" cy="120" r="94"/>
      <circle className="loading-progress" cx="120" cy="120" r="94" pathLength="100" style={{strokeDashoffset: 100-progress}}/>
      <g className="loading-shape">
        <path d="M120 55 181 90 181 150 120 185 59 150 59 90Z"/>
        <path d="m59 90 61 35 61-35M120 125v60M120 55v70M59 150l61-25 61 25"/>
        <circle cx="120" cy="55" r="4"/><circle cx="181" cy="90" r="4"/>
        <circle cx="181" cy="150" r="4"/><circle cx="120" cy="185" r="4"/>
        <circle cx="59" cy="150" r="4"/><circle cx="59" cy="90" r="4"/>
      </g>
    </svg>
    <strong>{['Research', 'Design', 'Higazy.'].map(word => <i key={word}>{word}</i>)}</strong>
  </div>;
}
