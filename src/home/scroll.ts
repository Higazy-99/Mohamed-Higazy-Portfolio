/* Small pieces shared by the home page's scroll-driven sections. */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Phones and portrait tablets: the same query the stylesheets use. */
export const SLIM = '(max-width: 760px), (max-width: 1024px) and (orientation: portrait)';
export const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls `paint` once per frame while the page scrolls or changes size, and once at the start. Returns the clean-up. */
export function onScroll(paint: () => void) {
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  paint();
  return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
}
