import { useLayoutEffect, useRef } from 'react';

export default function ScrollThread() {
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = ref.current!;
    const host = svg.parentElement!;
    const path = svg.querySelector('path')!;
    const dot = svg.querySelector('circle')!;
    let raf = 0;
    let length = 0;
    let start = 0;
    let travel = 1;
    const paint = () => {
      raf = 0;
      const progress = Math.max(0, Math.min(1, (innerHeight * .72 - host.getBoundingClientRect().top - start) / travel));
      svg.style.visibility = progress ? 'visible' : 'hidden';
      path.style.strokeDashoffset = String(length * (1 - progress));
      const point = path.getPointAtLength(length * progress);
      dot.setAttribute('cx', String(point.x));
      dot.setAttribute('cy', String(point.y));
    };
    const scroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const resize = () => {
      const w = host.clientWidth;
      const h = host.offsetHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      start = host.querySelector<HTMLElement>('.hero-sequence')!.offsetHeight + 30;
      travel = Math.max(1, h - start - 40);
      const x = w * .036;
      const segments = Math.max(1, Math.round(travel / 680));
      const step = travel / segments;
      let d = `M ${x} ${start}`;
      for (let i = 0; i < segments; i++) {
        const y = start + i * step;
        const r = Math.min(30, x * .68) * (i % 2 ? -1 : 1);
        d += ` C ${x + r} ${y + step * .24}, ${x - r} ${y + step * .33}, ${x} ${y + step * .5}
          c ${r * 1.5} ${step * .14}, ${r * 1.5} ${-step * .11}, 0 0
          Q ${x - r * 1.6} ${y + step * .68}, ${x} ${y + step}`;
      }
      path.setAttribute('d', d);
      length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      /* only from How I work down: the pile of cards and the About sheet fill the page to its edges */
      const process = host.querySelector<HTMLElement>('#process');
      svg.style.clipPath = process ? `inset(${process.offsetTop}px 0 0 0)` : '';
      paint();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    resize();
    return () => { observer.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize); };
  }, []);
  return <svg ref={ref} className="scroll-thread" aria-hidden="true"><path fill="none"/><circle r="4"/></svg>;
}
