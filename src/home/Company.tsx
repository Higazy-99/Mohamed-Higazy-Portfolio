import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import Arrow from './Arrow';
import { clamp, isStill, onScroll, SLIM } from './scroll';
import { useMedia } from './useMedia';
import './home-section.css';
import './company.css';
import { useLang, useT } from '../lang';

/* The recommendations word for word. Each is cut around the sentence that stands out; `size` lets a longer one sit smaller. */
type Voice = { name: string; role: string; relation: string; size: number; before?: string; key: string; after?: string };
/* Arabic: the same four recommendations, written in Arabic from their meaning. The writers' own gender is not stated, so their titles are worded by field. */
const voicesAr: Omit<Voice, 'size'>[] = [
  {
    name: 'روان عادل', role: 'مصمم منتجات أول، TETCO', relation: 'عملنا معًا قرابة ثلاث سنوات على نماذج إثبات المفهوم وتقييمات تجربة المستخدم وأنظمة التصميم',
    before: 'عملتُ مع محمد في كل مراحل تجربة المستخدم، من تحليل المشكلات المعقّدة وكشف ما يعيق الاستخدام، إلى استكشاف الحلول وتحويل النتائج إلى تجارب مدروسة.',
    key: 'فهمه لتجربة المستخدم قوي دائمًا، وتفكيره تحليلي، ويرى المشكلة بعين المستخدم وعين العمل معًا.',
  },
  {
    name: 'صلاح الدين أوغونتايو', role: 'مهندس تصميم منتجات أول', relation: 'عملنا معًا في الفريق نفسه',
    before: 'عملتُ مع محمد من 2023 إلى 2026 على مشاريع متقدّمة في تجربة المستخدم والواجهات للحكومة السعودية، وكان ذلك شرفًا كبيرًا لي. وهو خبير في تجربة المستخدم وتجربة العملاء، وله موهبة نادرة في تحويل احتياجات المستخدمين المعقّدة إلى تجارب سهلة، وبهذا ساعدنا على تسليم أكثر من 25 نموذجًا لإثبات المفهوم وتحسين منتجاتنا تحسينًا كبيرًا. وأجمل ما في محمد، بعد مهاراته المهنية اللافتة، أخلاقه: يقود بالتعاطف، ويُنصت باهتمام، ويحمل روح التعاون والإيجابية إلى كل مكان يكون فيه.',
    key: 'لا يصمّم للمستخدمين فقط، بل يهتمّ بفريقه بالقدر نفسه.',
    after: ' وأي مؤسسة ستكون محظوظة بموهبته وطيبة قلبه.',
  },
  {
    name: 'محمد م. السيد', role: 'مصمم تجربة مستخدم أول', relation: 'كان محمد مدرّبًا مساعدًا لتجربة المستخدم تحت إشرافي',
    before: 'في كل محاضرة يقدّمها، يظهر شغف محمد بالتدريس والإرشاد.',
    key: 'لديه قدرة نادرة على تقسيم المفاهيم المعقّدة إلى أجزاء سهلة الفهم',
    after: '، فيصبح التعلّم ممتعًا ومشوّقًا لطلابنا.',
  },
  {
    name: 'رنيم النملة', role: 'مصمم منتجات', relation: 'عملنا معًا في الشركة نفسها',
    key: 'خلفيته القوية في تجربة العملاء، ورؤيته لرحلة المستخدم من أولها إلى آخرها، أضافتا دائمًا زاوية نظر قيّمة إلى عملنا.',
    after: ' ويعجبني أيضًا فضوله الصادق تجاه الذكاء الاصطناعي، وبحثه الدائم عن طرق يحسّن بها طريقة تصميمنا وتجربة المستخدم كلها.',
  },
];
const voices: Voice[] = [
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
  const ar = useLang() === 'ar', t = useT();
  const list = ar ? voices.map((voice, i) => ({ ...voice, ...voicesAr[i] })) : voices;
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
    const step = (ar ? { ArrowRight: -1, ArrowLeft: 1 } : { ArrowRight: 1, ArrowLeft: -1 })[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (voice + step + list.length) % list.length;
    setVoice(next);
    names.current!.querySelectorAll('button')[next].focus();
  };

  return (
    <section id="testimonials" className="hs co" aria-labelledby="testimonials-title">
      <h2 id="testimonials-title" className="hs-title">{t('In good company', 'قالوا عن العمل معي')}</h2>
      <div className="co-quotes" ref={quotes}>
        {list.map(({ name, role, relation, size, before, key, after }, i) => {
          const open = full.includes(i);
          return (
            <figure key={name} lang={ar ? undefined : 'en'} className={[i === voice && 'is-on', open && 'is-open'].filter(Boolean).join(' ') || undefined} style={{ '--f': size } as CSSProperties} inert={ready && !slim && i !== voice}>
              <blockquote>{before && <span className="co-rest">{before} </span>}<b>{key}</b>{after && <span className="co-rest">{after}</span>}</blockquote>
              {(before || after) && <button type="button" className="co-more" aria-expanded={open} onClick={() => setFull(list => (open ? list.filter(n => n !== i) : [...list, i]))}>{open ? t('Show less', 'عرض أقل') : t('Read the full recommendation', 'قراءة التوصية كاملة')}<span className="sr-only"> {t('from', 'من')} {name}</span></button>}
              <figcaption><strong>{name}</strong><span>{role}</span><span>{relation}</span></figcaption>
            </figure>
          );
        })}
      </div>
      <div className="co-names" ref={names} role="group" aria-label={t('Choose a recommendation', 'اختيار توصية')} style={{ '--at': voice } as CSSProperties} onKeyDown={onKey}>
        {list.map(({ name, role, relation }, i) => <button key={name} type="button" aria-pressed={i === voice} onClick={() => setVoice(i)}><strong>{name}</strong><span>{role}</span><span>{relation}</span></button>)}
        <i aria-hidden="true"/>
      </div>
      {ar && <p className="co-note">التوصيات مترجمة من الإنجليزية</p>}
      <a className="hs-go" href={linkedin}>{t('View on LinkedIn', 'عرض النصوص الأصلية على LinkedIn')} <Arrow/></a>
    </section>
  );
}
