import { useEffect, type RefObject } from 'react';

/* Plays a line drawing once, in the order its story is told, when the visitor reaches it.
   The finished drawing is always the starting point: it is what the HTML holds, what shows without scripts, in print and with
   reduced motion, and what is left when the playing ends. While it waits, the parts not reached yet are named in data-wait;
   while it plays, data-draw turns the transitions on. Both go when it is done, so the page is back to the plain drawing. */

export type Part = {
  name: string;
  /** What has to be reached before this part starts. */
  at: (root: Element) => Element | null;
  /** How far down the screen that may sit: 0.7 means its middle is in the top 70%. */
  line: number;
  /** Shortest wait after the part before it, in ms. */
  gap: number;
};

export function useDrawing(ref: RefObject<Element | null>, partsOf: (root: Element) => Part[], settle = 1500 /* longer than any one part takes */) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // already on screen when the page opens: leave it finished, so nothing the visitor is looking at disappears
    if (root.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    const parts = partsOf(root);
    if (!parts.length) return;
    const waiting = parts.map((part) => part.name);
    const mark = () => root.setAttribute('data-wait', waiting.join(' '));
    let frame = 0;
    let timer = 0;
    let last = -Infinity;
    mark();

    const step = () => {
      frame = 0;
      window.clearTimeout(timer);
      while (waiting.length) {
        const part = parts[parts.length - waiting.length];
        const target = part.at(root);
        const box = target?.getBoundingClientRect();
        if (box && box.top + box.height / 2 > window.innerHeight * part.line) return; // not reached yet: the next scroll looks again
        const now = performance.now();
        const passed = !box || box.bottom < 0; // scrolled past in a hurry: catch up
        const due = passed ? now : last + part.gap;
        if (due > now) { timer = window.setTimeout(step, due - now); return; }
        if (!root.hasAttribute('data-draw')) {
          root.setAttribute('data-draw', '');
          void root.getBoundingClientRect(); // the transitions have to be on before the first part changes
        }
        last = now;
        waiting.shift();
        mark();
      }
      stop();
      timer = window.setTimeout(clear, settle);
    };
    const ask = () => { if (!frame) frame = window.requestAnimationFrame(step); };
    const stop = () => {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
    const clear = () => { root.removeAttribute('data-wait'); root.removeAttribute('data-draw'); };

    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      stop();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      clear();
    };
  }, [ref, partsOf, settle]);
}
