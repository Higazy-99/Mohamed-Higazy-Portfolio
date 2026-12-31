import { useLayoutEffect, useRef } from 'react';
import Arrow from './Arrow';
import { clamp, isStill, onScroll, SLIM, smooth } from './scroll';
import './home-section.css';
import './contact-opening.css';
import { CV, useLang, useT } from '../lang';

/* The top of the footer on the home page. The lime line that runs down the side of the page ends here, under the address. */
export default function ContactOpening({ email, linkedin, behance }: { email: string; linkedin: string; behance: string }) {
  const block = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const mail = useRef<HTMLAnchorElement>(null);
  const ar = useLang() === 'ar', t = useT();
  useLayoutEffect(() => {
    const line = path.current!;
    let length = 0;
    const draw = () => {
      const p = isStill() ? 1 : smooth(clamp((innerHeight * 1.12 - mail.current!.getBoundingClientRect().bottom) / (innerHeight * .5)));
      line.style.strokeDashoffset = String(length * (1 - p));
      const end = line.getPointAtLength(length * p);
      dot.current!.setAttribute('cx', String(end.x));
      dot.current!.setAttribute('cy', String(end.y));
      line.ownerSVGElement!.style.visibility = p ? 'visible' : 'hidden';
    };
    const route = () => {
      const box = block.current!.getBoundingClientRect(), word = mail.current!.getBoundingClientRect(), slim = matchMedia(SLIM).matches;
      /* right to left the line is drawn mirrored (contact-opening.css), so it is measured from the other edge */
      const y = word.bottom - box.top - (slim ? 1 : 4), left = ar ? box.right - word.right : word.left - box.left, right = ar ? box.right - word.left : word.right - box.left, middle = left * .55;
      const k = slim ? .5 : 1, x = slim ? -10 : innerWidth * .036;
      line.setAttribute('d', slim && left < 90
        ? `M-12 ${y - 80}C20 ${y - 63} 86 ${y - 58} 86 ${y - 88}C86 ${y - 112} 45 ${y - 117} 26 ${y - 92}C6 ${y - 65} 6 ${y} 44 ${y}H${right}`
        : `M${x} ${slim ? y - 150 : 0}C${x} ${y * .45} ${x + 20} ${y - 150 * k} ${middle} ${y - 96 * k}C${middle + 96 * k} ${y - 66 * k} ${middle + 70 * k} ${y - 172 * k} ${middle + 12 * k} ${y - 128 * k}C${middle - 34 * k} ${y - 90 * k} ${middle + 20 * k} ${y} ${left + 10} ${y}H${right}`);
      length = line.getTotalLength();
      line.style.strokeDasharray = String(length);
      draw();
    };
    route();
    const stop = onScroll(draw);
    /* fires again once the headline and text faces are in */
    const observer = new ResizeObserver(route);
    observer.observe(block.current!);
    observer.observe(mail.current!);
    return () => { stop(); observer.disconnect(); };
  }, []);
  return (
    <div className="hs ct" ref={block}>
      <h2 className="hs-title">{t('Let’s talk.', 'للتواصل')}</h2>
      <p>{t('Open to UX roles in Egypt and Saudi Arabia, remote or hybrid.', 'متاح لوظائف تجربة المستخدم في مصر والسعودية، عن بُعد أو بنظام هجين.')}</p>
      <svg className="ct-line" aria-hidden="true"><path ref={path}/><circle ref={dot} r="5"/></svg>
      <a className="ct-mail" ref={mail} dir="ltr" lang="en" href={`mailto:${email}`}>{email}</a>
      <nav aria-label={t('Contact links', 'روابط التواصل')}>
        <a href={linkedin}>LinkedIn <Arrow/></a>
        <a href={behance}>Behance <Arrow/></a>
        <a href={CV} target="_blank" rel="noreferrer">{t('Resume', 'السيرة الذاتية')} <Arrow/></a>
      </nav>
    </div>
  );
}
