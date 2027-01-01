import { useLayoutEffect, useRef } from 'react';
import { startPhone } from './phone';
import './home-section.css';
import './about-phone.css';
import { CV, useLang } from '../lang';

const intro = 'I’m Mohamed, a UX Designer based in Giza. I’ve spent over three years designing complex digital products for government and enterprise teams, from early research to products that went live.';
const shift = 'Before I designed for users, I listened to them every day in customer experience. So I start every design with what they’re trying to get done.';
const method = 'I do that through research, service blueprints and interactive prototypes, working with product and engineering teams.';
/* About numbers show depth (the hero shows scale), biggest first. FLOWS is one value for both languages; the Arabic label takes the singular accusative after 11 to 99 and the plain singular after 100. */
const FLOWS = '75+';
const flowsAr = parseInt(FLOWS) >= 100 ? 'مسار للمستخدمين' : 'مسارًا للمستخدمين';
const numbers = [['User flows', FLOWS], ['Customer journeys', '20+'], ['Products launched', '5']];
const numbersAr = [[flowsAr, FLOWS], ['رحلة عميل', '20+'], ['منتجات أُطلقت', '5']];
const Numbers = ({ ar }: { ar: boolean }) => <>{(ar ? numbersAr : numbers).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</>;
const AR = {
  intro: 'أنا محمد، مصمم تجربة مستخدم مقيم في الجيزة. أعمل منذ أكثر من ثلاث سنوات على تصميم منتجات رقمية معقّدة للجهات الحكومية والشركات، من مرحلة البحث حتى منتجات أُطلقت فعلًا.',
  shift: 'قبل أن أصمّم للمستخدمين، كنتُ أستمع إليهم كل يوم في تجربة العملاء. لذلك أبدأ كل تصميم بما يريد المستخدم إنجازه.',
  method: 'أعتمد في ذلك على البحث ومخططات الخدمة والنماذج التفاعلية، بالتعاون مع فرق المنتج والهندسة.',
};

/* About me: the light sheet that lands on the pile of cards. A telephone turns with the scroll and its cord leads from one thought to the next.
   The words on the stage come and go, so screen readers get the whole text once, in order, ahead of them. */
export default function AboutPhone() {
  const stage = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ar = useLang() === 'ar';
  const [i1, t1, m1] = ar ? [AR.intro, AR.shift, AR.method] : [intro, shift, method];
  useLayoutEffect(() => startPhone(stage.current!, room.current!, canvas.current!), []);
  /* the link waits, unseen, for the last scene: a keyboard brings that scene on */
  const showEnd = () => {
    const { top, height } = stage.current!.getBoundingClientRect();
    if (!stage.current!.classList.contains('is-flat')) scrollTo({ top: scrollY + top + height - room.current!.offsetHeight, behavior: 'instant' });
  };
  return (
    <section id="about" className="hs ab" ref={stage} aria-labelledby="about-title">
      <div className="sr-only">
        <h2 id="about-title">{ar ? 'نبذة عنّي' : 'About me'}</h2>
        <p>{i1}</p>
        <p>{t1} {ar ? 'لماذا توقّف المستخدم هنا؟ وما الذي يساعده على المتابعة؟' : 'Where does the next step become unclear? Who takes over when something goes wrong?'}</p>
        <p>{m1}</p>
        <dl aria-label={ar ? 'عملي بالأرقام' : 'Work in numbers'}><Numbers ar={ar}/></dl>
      </div>
      <div className="ab-room" ref={room}>
        <p className="ab-title hs-title" data-words="title" aria-hidden="true">{ar ? <><span>نبـــذة</span> <span>عنّي</span></> : <><span>About</span> <span>me</span></>}</p>
        <canvas ref={canvas} aria-hidden="true"/>
        <p className="ab-lead ab-intro" data-words="intro" aria-hidden="true">{i1}</p>
        <p className="ab-lead ab-shift" data-words="shift" aria-hidden="true">{t1}</p>
        <p className="ab-ask hs-title" data-words="ask1" aria-hidden="true">{ar ? <><span>لماذا توقّف</span><span>المستخدم</span><span>هنا؟</span></> : <><span>Where does</span><span>the next</span><span>step become</span><span>unclear?</span></>}</p>
        <p className="ab-ask is-second hs-title" data-words="ask2" aria-hidden="true">{ar ? <><span>وما الذي</span><span>يساعده</span><span>على المتابعة؟</span></> : <><span>Who takes</span><span>over when</span><span>something</span><span>goes wrong?</span></>}</p>
        <p className="ab-lead ab-method" data-words="method" aria-hidden="true">{m1}</p>
        <div className="ab-numbers" data-words="numbers">
          <dl aria-hidden="true"><Numbers ar={ar}/></dl>
          <a className="hs-go" href={CV} target="_blank" rel="noreferrer" onFocus={event => { if (event.target.matches(':focus-visible')) showEnd(); }}>{ar ? 'تنزيل السيرة الذاتية' : 'Download resume'} <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M9 3v8m-3.5-3L9 11.5 12.5 8M3 15h12"/></svg></a>
        </div>
      </div>
    </section>
  );
}
