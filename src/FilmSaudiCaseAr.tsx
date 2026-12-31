// the styles come with the English case, which is always loaded
import CaseCover from './CaseCover';
import { SeeAll } from './SeeAll';
import { CaseSummary, useFoldList } from './MobileCase';
import CaseJourney from './CaseJourney';
import { ArrowLeft, ArrowRight, ArrowUpLeft, BadgePercent, Building2, ChevronDown, ChevronLeft, ChevronRight, FileCheck2, MapPin, MoveHorizontal, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { FlowDiagram, FlowList, IaDiagram, IaList, JourneyMap, flowDeltas, flowFacts, iaToBe } from './FilmDiagramsAr';

/* UX audit case study: Film Saudi. Heuristic evaluation of film.sa and its connected platforms (Daw, Abde'a). */

const BASE = '/case/film-saudi';

/* Which sides of a horizontal scroller still hide content. Read after mount only (the page is prerendered). */
function useScrollEdges(ref: RefObject<HTMLElement | null>, dep?: unknown) {
  const [edges, setEdges] = useState({ start: false, end: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const max = el.scrollWidth - el.clientWidth;
      const start = Math.abs(el.scrollLeft) > 4;
      const end = max - Math.abs(el.scrollLeft) > 4;
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(read) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      ro?.disconnect();
    };
  }, [ref, dep]);
  return edges;
}

/* A wide diagram in a horizontal scroller: a visible hint and an edge fade show that there is more to the side. */
function ScrollFigure({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(ref);
  const hintId = useId();
  return (
    <div className="fs-fig-wrap" data-more-start={edges.start ? '' : undefined} data-more-end={edges.end ? '' : undefined}>
      <p className="fs-swipe" id={hintId}><MoveHorizontal size={16} strokeWidth={1.8} aria-hidden="true" />اسحب أو مرّر جانبيًا لرؤية المخطط كاملًا.</p>
      <div className="fs-fig-box">
        <div className="fs-fig-scroll" ref={ref} tabIndex={0} role="region" aria-label={label} aria-describedby={hintId}>
          {children}
        </div>
      </div>
    </div>
  );
}

const meta = [
  { label: 'العميل', value: 'Film Saudi' },
  { label: 'السنة', value: '2025' },
  { label: 'الدور', value: 'مصمّم تجربة المستخدم' },
  { label: 'الفريق', value: 'مع مصمّم منتجات' },
  { label: 'النطاق', value: 'تقييم وفق مبادئ قابلية الاستخدام، ورحلة، ومسارات، وهيكلة للمحتوى' },
  { label: 'الأدوات', value: 'Miro' },
  { label: 'الحالة', value: 'سُلّم، ولم يُختبر بعد' },
];

const summary = [
  { label: 'المشكلة', text: "صانع الأفلام يتنقّل بين Film Saudi وضوء وإبداع، ويتعثّر في الطريق." },
  { label: 'ما قمتُ به', text: "تقييم أربعة مجالات وفق مبادئ قابلية الاستخدام، ودرجة خطورة لكل مشكلة، وتصوّر للرحلة والمسارات والهيكل بعد الإصلاح." },
  { label: 'النتيجة', text: "سُلّم التقييم بعشر ملاحظات، أربع منها عالية الخطورة. ولم تُجرَّب الحلول مع المستخدمين بعد." },
];

const stats = [
  { value: '10', label: 'الملاحظات' },
  { value: '4', label: 'خطورة عالية' },
  { value: '6', label: 'خطورة متوسطة' },
  { value: '4', label: 'المجالات التي قُيّمت' },
  { value: '4', label: 'سيناريوهات المهام' },
];

const toc = [
  ['context', 'السياق'],
  ['method', 'المنهجية'],
  ['as-is', 'الرحلة والمسارات الحالية'],
  ['findings', 'الملاحظات'],
  ['to-be', 'المقترح'],
  ['ia', 'الهيكل'],
  ['next', 'التوصيات'],
];

const story = [
  { label: 'الوضع', text: 'ليحصل صانع الأفلام على حوافز التصوير في السعودية، عليه أن يتنقّل بين ثلاث منصات: Film Saudi وضوء وإبداع.' },
  { label: 'ما وجدتُه', text: '10 مشكلات في أربعة مجالات، أربع منها عالية الخطورة لأنها قد توقف المستخدم قبل أن يُتمّ مهمته.' },
  { label: 'ما أقترحه', text: 'رحلة من خمس مراحل بدل أربع، وستة مسارات أُعيد رسم أربعة منها وأُضيف واحد، وهيكل من تسعة تبويبات، وخطة إصلاح تبدأ بالمشكلات الأربع عالية الخطورة.' },
];

const goals = [
  { icon: BadgePercent, title: 'الحصول على الحافز', text: 'التعرّف على الاسترداد النقدي والتقديم على أحد البرامج.' },
  { icon: MapPin, title: 'استكشاف موقع للتصوير', text: 'العثور على المكان المناسب للتصوير.' },
  { icon: Building2, title: 'العثور على مزوّد خدمات', text: 'العثور على الشركات وطواقم العمل المناسبة.' },
  { icon: FileCheck2, title: 'الحصول على التصاريح', text: 'استخراج التصاريح والتراخيص عبر منصة إبداع.' },
];

type Severity = 'High' | 'Medium';
type Area = 'التنقّل' | 'برنامج الحوافز' | 'الاستكشاف' | 'النماذج';
const areas: Area[] = ['التنقّل', 'برنامج الحوافز', 'الاستكشاف', 'النماذج'];

type Shot = { src: string; w: number; h: number; alt: string; caption: string };
type Callout = { id: number; x: number; y: number; w: number; h: number; label: string; rec: number; shot?: number };
type Finding = { n: number; title: string; area: Area; severity: Severity; heuristics: string[]; issue: string; impact: string; rec: string[]; shots: Shot[]; callouts?: Callout[] };

const findings: Finding[] = [
  {
    n: 1, title: 'الترويسة والواجهة الرئيسية تنافسان المحتوى', area: 'التنقّل', severity: 'High',
    heuristics: ['التصميم الجمالي والبسيط', 'وضوح حالة النظام'],
    issue: 'تشغل الترويسة مساحة رأسية كبيرة، وتقع ثلاثة روابط مهمة (من نحن، والأسئلة الشائعة، وتبديل اللغة) في صف صغير فوق التنقّل الرئيسي. وفي الواجهة الرئيسية، العنوان وعرض القيمة صغيران، وتطغى عليهما صورة الخلفية.',
    impact: 'يسهل أن تفوت الروابط الأساسية، ومن النظرة الأولى لا يفهم الزائر غرض الموقع ولا ما المطلوب منه.',
    rec: ['نقل «من نحن» و«الأسئلة الشائعة» وتبديل اللغة (AR/EN) إلى التنقّل الرئيسي، لتقليل ارتفاع الترويسة.', 'تكبير العنوان وعرض القيمة ورفع تباينهما، ليكون النص محور الانتباه فوق الصورة ويوضّح غرض الموقع فورًا.'],
    shots: [{ src: 'hero.webp', w: 1440, h: 834, alt: 'الصفحة الرئيسية لـ Film Saudi: صف صغير فوق التنقّل الرئيسي، وعنوان صغير فوق صورة كبيرة', caption: 'الصفحة الرئيسية، نوفمبر 2025 (نسخة مؤرشفة)' }],
    callouts: [
      { id: 1, x: 79.3, y: 1.9, w: 13.6, h: 3.4, label: 'الصف العلوي: من نحن، والأسئلة الشائعة، وتبديل اللغة', rec: 0 },
      { id: 2, x: 31.7, y: 51.1, w: 36.7, h: 13.2, label: 'العنوان وعرض القيمة', rec: 1 },
    ],
  },
  {
    n: 2, title: 'الأسئلة الشائعة: لا بحث ولا تصفية', area: 'الاستكشاف', severity: 'Medium',
    heuristics: ['المرونة وكفاءة الاستخدام'],
    issue: 'لا تحتوي صفحة الأسئلة الشائعة على بحث أو تصفية.',
    impact: 'الصفحة طويلة وأسئلتها كثيرة، فيقرأ المستخدم القائمة كلها ليجد سؤاله.',
    rec: ['إضافة شريط بحث في أعلى الصفحة يصفّي الأسئلة لحظيًا أثناء الكتابة.', 'إضافة عوامل تصفية بحسب الفئات العامة، مثل «برنامج الحوافز» و«التصاريح» و«المواقع»، لتضييق القائمة بسرعة.'],
    shots: [{ src: 'faq.webp', w: 1440, h: 1100, alt: 'صفحة الأسئلة الشائعة: قائمة طويلة من الأسئلة مجمّعة بحسب الموضوع، دون حقل بحث', caption: 'الأسئلة الشائعة' }],
    callouts: [
      { id: 1, x: 19.3, y: 19.5, w: 61, h: 8, label: 'موضع شريط البحث الغائب', rec: 0 },
      { id: 2, x: 19.3, y: 27.5, w: 16, h: 4.6, label: 'عناوين فئات يمكن أن تصبح عوامل تصفية', rec: 1 },
    ],
  },
  {
    n: 3, title: 'صفحات الحوافز: تسلسل بصري ضعيف في كتل نص كثيفة', area: 'برنامج الحوافز', severity: 'Medium',
    heuristics: ['التصميم الجمالي والبسيط', 'الاتّساق والمعايير'],
    issue: 'في صفحة برنامج الحوافز، لا يتمايز العنوان الأحمر العريض عن النص بوضوح. وفي صفحة مسار الأفلام الروائية الطويلة في ضوء، يبدو الوصف والمتطلبات والشروط متشابهة، في كتلة بيضاء على صفحة سوداء.',
    impact: 'يضطر المستخدم إلى قراءة كل سطر ليجد القواعد الأساسية، فيتعب ويتباطأ. ولا تتّسق صفحة ضوء أيضًا مع شكل الموقع الرئيسي.',
    rec: ['تكبير العناوين وزيادة سمكها، واستخدام رمادي أفتح لنص المتن، لبناء تسلسل بصري واضح.', 'مواءمة صفحات ضوء مع الشكل الداكن ولوحة ألوان الموقع الرئيسي.', 'عناوين أعرض، وألوان مميّزة للأرقام والقواعد الأساسية، ومساحات أوسع حول النص.'],
    shots: [
      { src: 'incentive.webp', w: 1440, h: 1000, alt: 'صفحة برنامج الحوافز بعنوان أحمر وكتلة نص كبيرة وصورة', caption: 'صفحة برنامج الحوافز' },
      { src: 'feature-track.webp', w: 452, h: 250, alt: 'شروط مسار الأفلام الروائية الطويلة في كتلة بيضاء على صفحة سوداء', caption: 'ضوء، مسار الأفلام الروائية الطويلة' },
    ],
    callouts: [
      { id: 1, x: 19.3, y: 19.5, w: 62, h: 18.5, label: 'العنوان والمتن متداخلان', rec: 0 },
      { id: 2, x: 14.7, y: 29, w: 70.6, h: 62, label: 'كتلة بيضاء على صفحة سوداء', rec: 1, shot: 1 },
      { id: 3, x: 52, y: 60, w: 29, h: 19, label: 'الأرقام الأساسية داخل نقاط عادية', rec: 2 },
    ],
  },
  {
    n: 4, title: 'الاسترداد النقدي: زر التقديم يسهل أن يفوت', area: 'برنامج الحوافز', severity: 'Medium',
    heuristics: ['وضوح حالة النظام', 'المرونة وكفاءة الاستخدام'],
    issue: 'زر «التقديم على برنامج الاسترداد النقدي» زر ثانوي بإطار فقط، والمحتوى حوله كثيف.',
    impact: 'الزر لا يلفت النظر، والمستخدم يقرأ الوصف كله قبل أن يصل إلى القيمة الأساسية.',
    rec: ['تحويل الزر إلى عنصر أساسي (لون مصمت وحجم أكبر)، ليلفت النظر ويصل إليه المستخدم بسرعة.', 'إضافة قائمة نقطية أو مربّع بالمزايا الأساسية فوق الوصف الرئيسي، مثل «استرداد نقدي حتى 40%».'],
    shots: [{ src: 'cashback.webp', w: 419, h: 223, alt: 'صفحة برنامج الاسترداد النقدي بزر تقديم بإطار فقط', caption: 'صفحة برنامج الاسترداد النقدي' }],
    callouts: [
      { id: 1, x: 65.2, y: 10, w: 19.8, h: 9.5, label: 'زر التقديم بإطار فقط', rec: 0 },
      { id: 2, x: 49, y: 63.5, w: 32, h: 19, label: 'المزايا الأساسية مدفونة في النص', rec: 1 },
    ],
  },
  {
    n: 5, title: 'عوامل التصفية بلا إعادة ضبط وتشغل مساحة كبيرة', area: 'الاستكشاف', severity: 'Medium',
    heuristics: ['تحكّم المستخدم وحريته', 'المرونة وكفاءة الاستخدام'],
    issue: 'في صفحتي استكشاف المواقع والعثور على مزوّدي الخدمات، لا يوجد زر لإعادة ضبط عوامل التصفية. وهي في شريط جانبي، والنتائج لا تعرض إلا عنصرًا أو عنصرين في كل صف.',
    impact: 'دون إعادة ضبط، يلغي المستخدم كل عامل تصفية يدويًا. والشريط الجانبي مع قلّة النتائج في كل صف يُكثران التمرير.',
    rec: ['إضافة زر واضح «إعادة ضبط التصفية» يعيد القيم الافتراضية فورًا.', 'نقل عوامل التصفية الأساسية إلى أعلى منطقة المحتوى.', 'زيادة كثافة القائمة إلى ثلاثة مواقع في الصف على الأقل، في شبكة مثلًا، لتقليل التمرير.'],
    shots: [
      { src: 'locations.webp', w: 1440, h: 1300, alt: 'استكشاف المواقع: تصفية في شريط جانبي وبطاقتان في كل صف', caption: 'استكشاف المواقع' },
      { src: 'providers.webp', w: 1440, h: 1300, alt: 'العثور على مزوّدي الخدمات: تصفية في شريط جانبي وبطاقة واحدة في كل صف', caption: 'العثور على مزوّدي الخدمات' },
    ],
    callouts: [
      { id: 1, x: 66.5, y: 58.8, w: 7.6, h: 4, label: 'زر التصفية، دون إعادة ضبط', rec: 0 },
      { id: 2, x: 64.8, y: 32.5, w: 28.2, h: 33.5, label: 'عوامل التصفية في شريط جانبي', rec: 1 },
      { id: 3, x: 7.2, y: 31.9, w: 55.6, h: 29.2, label: 'بطاقتان في كل صف', rec: 2 },
      { id: 1, x: 66.5, y: 62.7, w: 8.5, h: 4.3, label: 'زر التصفية، دون إعادة ضبط', rec: 0, shot: 1 },
      { id: 2, x: 64.9, y: 41.2, w: 28.1, h: 28, label: 'عوامل التصفية في شريط جانبي', rec: 1, shot: 1 },
      { id: 3, x: 7.2, y: 41.1, w: 55.6, h: 27, label: 'بطاقة واحدة في كل صف', rec: 2, shot: 1 },
    ],
  },
  {
    n: 6, title: 'تفاصيل الموقع: النص والصور لا يظهران معًا', area: 'الاستكشاف', severity: 'Medium',
    heuristics: ['المرونة وكفاءة الاستخدام'],
    issue: 'في صفحة الموقع، يضطر المستخدم إلى التمرير مرارًا ليطابق الوصف بصوره.',
    impact: 'الذهاب والإياب بين النص والصور يُتعب المستخدم ويبطئه.',
    rec: ['إعادة تصميم صفحة الموقع لتعرض المحتوى وكل صوره في قسم واحد متماسك.', 'إضافة معرض صور أفقي أو شريط متحرّك مرتبط بمنطقة المحتوى، ليتصفّح المستخدم الصور دون أن يترك النص.'],
    shots: [{ src: 'location-detail.webp', w: 630, h: 377, alt: 'صفحة تفاصيل موقع بصورة كبيرة ووصف ومواقع ذات صلة', caption: 'صفحة تفاصيل الموقع' }],
    callouts: [
      { id: 1, x: 31.5, y: 63, w: 66, h: 17, label: 'نص الوصف بعيد عن الصور', rec: 0 },
      { id: 2, x: 0.5, y: 10, w: 70, h: 57, label: 'صورة كبيرة منفصلة عن النص', rec: 1 },
    ],
  },
  {
    n: 7, title: 'المنصات الخارجية تُفتح دون طريق للعودة', area: 'التنقّل', severity: 'High',
    heuristics: ['الاتّساق والمعايير'],
    issue: 'اختيار ضوء من قائمة برنامج الحوافز، أو التراخيص والتصاريح من التنقّل الرئيسي، ينقل المستخدم إلى منصة أخرى (ضوء، وإبداع) بشكلها وتنقّلها الخاصّين. ولا يوجد رابط ثابت للعودة إلى Film Saudi.',
    impact: 'يتغيّر الشكل فجأة، فلا يعرف المستخدم أين هو ولا كيف يعود، وقد يترك المهمة.',
    rec: ['فتح المنصات الخارجية في تبويب جديد في المتصفح، ليبقى Film Saudi على بُعد نقرة.', 'وإذا لزم فتحها في التبويب نفسه، فإضافة رابط بارز ودائم «العودة إلى Film Saudi» في تنقّل ضوء وإبداع.'],
    shots: [
      { src: 'daw.webp', w: 1440, h: 900, alt: 'منصة ضوء، مختلفة بصريًا عن Film Saudi، دون رابط للعودة', caption: 'ضوء، مفتوحة من قائمة برنامج الحوافز' },
      { src: 'abdea.webp', w: 447, h: 288, alt: 'منصة إبداع مفتوحة من التراخيص والتصاريح', caption: 'إبداع، مفتوحة من التراخيص والتصاريح' },
    ],
    callouts: [
      { id: 2, x: 6, y: 2, w: 88, h: 9, label: 'تنقّل ضوء، دون رابط للعودة إلى Film Saudi', rec: 1 },
      { id: 2, x: 1, y: 1.5, w: 98, h: 9.5, label: 'تنقّل إبداع، دون رابط للعودة', rec: 1, shot: 1 },
    ],
  },
  {
    n: 8, title: 'التبديل إلى العربية يتعطّل في بعض المتصفحات', area: 'التنقّل', severity: 'High',
    heuristics: ['الاتّساق والمعايير'],
    issue: 'في منصة إبداع، يتعطّل التبديل إلى العربية في بعض المتصفحات مثل Chrome، ويظهر خلل في العرض أو خطأ تقني بدل المحتوى العربي.',
    impact: 'يتوقّع المستخدم أن يعمل تبديل اللغة في كل مكان. وحين يتعطّل، تبدو المنصة كلها غير موثوقة، وقد يترك المهمة.',
    rec: ['إجراء اختبار شامل على المتصفحات المختلفة، لتعمل المزايا الحرجة، ولا سيما تبديل اللغة، على كل المتصفحات والأجهزة المدعومة رسميًا قبل الإطلاق.'],
    shots: [{ src: 'abdea-ar.webp', w: 448, h: 256, alt: 'منصة إبداع بالعربية', caption: 'إبداع بالعربية، النتيجة المتوقّعة' }],
  },
  {
    n: 9, title: 'لا تأكيد بعد إرسال نموذج التواصل', area: 'النماذج', severity: 'High',
    heuristics: ['وضوح حالة النظام', 'مساعدة المستخدم على التعرّف على الأخطاء وفهمها والتعافي منها'],
    issue: 'بعد ضغط زر الإرسال في نموذج «تواصل معنا»، لا يقدّم النظام أي تأكيد أو استجابة.',
    impact: 'يبقى المستخدم غير متأكد من وصول رسالته.',
    rec: ['إظهار رسالة نجاح واضحة وقصيرة، مثل إشعار منبثق أو نص فوق النموذج، بعد إرسال الرسالة.', 'وللنماذج المهمة، نقل المستخدم إلى صفحة «شكرًا» مخصّصة توضّح ما سيحدث بعد ذلك، مثل «سنردّ خلال 48 ساعة».'],
    shots: [{ src: 'contact.webp', w: 659, h: 325, alt: 'نموذج «تواصل معنا» بزر إرسال ودون حالة تأكيد', caption: 'نموذج «تواصل معنا» (البيانات الشخصية مموّهة)' }],
    callouts: [
      { id: 1, x: 6, y: 14, w: 40, h: 6, label: 'موضع رسالة النجاح المقترحة', rec: 0 },
      { id: 2, x: 81.5, y: 90.5, w: 8.6, h: 7.5, label: 'زر الإرسال، دون أي استجابة', rec: 1 },
    ],
  },
  {
    n: 10, title: 'نموذج الدخول في الزاوية السفلية اليمنى', area: 'النماذج', severity: 'Medium',
    heuristics: ['التصميم الجمالي والبسيط', 'تحكّم المستخدم وحريته'],
    issue: 'نموذج الدخول مثبّت في أسفل يمين الصفحة.',
    impact: 'اعتاد المستخدم أن يجد نموذج الدخول في موضع آخر في أغلب المواقع، فيبحث عنه ويتوقّف.',
    rec: ['توسيط النموذج رأسيًا وأفقيًا في منطقة العرض الرئيسية.'],
    shots: [{ src: 'login.webp', w: 1440, h: 900, alt: 'صفحة الدخول بالنموذج في الزاوية السفلية اليمنى فوق صورة تملأ الصفحة', caption: 'صفحة الدخول' }],
    callouts: [
      { id: 1, x: 66.5, y: 42, w: 26.8, h: 58, label: 'نموذج الدخول في الزاوية السفلية اليمنى', rec: 0 },
    ],
  },
];

const chapters = [
  { id: 'a', stage: 1, label: 'المرحلة 1', title: 'الوصول إلى المنصة', story: 'الانطباع الأول يحدّد هل يجد المستخدم طريقه. والترويسة والواجهة الرئيسية لا توضّحان غرض الموقع، وصفحة الأسئلة الشائعة، حيث يبحث المستخدم عن إجابات، بلا بحث.', ids: [1, 2] },
  { id: 'b', stage: 2, label: 'المرحلة 2', title: 'اختيار برنامج', story: 'يقارن المستخدم برامج الحوافز ويتحقّق من الشروط. والصفحات التي يُفترض أن تسهّل ذلك كثيفة، والإجراء الأساسي يسهل أن يفوت.', ids: [3, 4] },
  { id: 'c', stage: 3, label: 'المرحلة 3', title: 'العثور على المواقع والمزوّدين', story: 'الاستكشاف مهمة تصفّح. وعوامل التصفية التي لا يُعاد ضبطها، والصفحات التي تفصل النص عن الصور، تجعلها بطيئة.', ids: [5, 6] },
  { id: 'd', stage: 4, label: 'المرحلة 4', title: 'الانتقال إلى التصاريح والمنصات الأخرى', story: 'ضوء وإبداع منصتان منفصلتان. يُنقل المستخدم إليهما دون طريق للعودة، ويتعطّل التبديل إلى العربية في إبداع على بعض المتصفحات.', ids: [7, 8] },
  { id: 'e', stage: 0, label: 'كل المراحل', title: 'النماذج والاستجابة', story: 'في أنحاء المنصة، لا تتجاوب النماذج مع المستخدم: لا شيء يؤكد إرسال الرسالة، ونموذج الدخول في موضع لا يتوقّعه المستخدم.', ids: [9, 10] },
];


const scope = [
  { area: 'التنقّل', pages: 'تنقّل الترويسة، والقوائم المنسدلة، والتذييل، وتبديل اللغة (AR/EN)', goal: 'تقييم اتّساق التنقّل، ووضوح الروابط الداخلية مقابل الخارجية، وسهولة الوصول إلى الأدوات الأساسية.' },
  { area: 'برنامج الحوافز', pages: 'صفحة برنامج الحوافز، والاسترداد النقدي، وصفحات ضوء (الشروط، وزر التقديم)', goal: 'تقييم وضوح تنظيم العرض وخطوة التقديم وطريقة عرضهما.' },
  { area: 'الاستكشاف', pages: 'استكشاف المواقع والعثور على مزوّدي الخدمات', goal: 'تقييم كفاءة البحث والتصفية وسهولة استخدامهما، ووضوح النتائج.' },
  { area: 'النماذج', pages: 'نموذج «تواصل معنا»، والدخول والتسجيل', goal: 'تقييم تعامل النظام مع المدخلات والبيانات، وطريقة إرشاده للمستخدم عند حدوث خطأ.' },
];

const tasks = [
  { title: 'أهلية الاسترداد النقدي', steps: ['من الصفحة الرئيسية، الانتقال إلى قسم برنامج الحوافز.', 'فتح صفحة الاسترداد النقدي.', 'العثور على أعلى نسبة للاسترداد النقدي.', 'تحديد أول ثلاثة شروط أساسية للأهلية.'] },
  { title: 'البحث عن موقع محدّد', steps: ['الانتقال إلى استكشاف المواقع.', 'استخدام عوامل التصفية لاختيار فئة «البيئات الجبلية» و«سهولة الوصول».', 'اختيار موقع واحد من النتائج.'] },
  { title: 'العثور على مزوّد خدمات في مدينة', steps: ['الانتقال إلى العثور على مزوّدي الخدمات.', 'البحث عن «شركة».', 'تطبيق تصفية المدينة «جدة» لتضييق النتائج.', 'تجربة البحث النصي بدل عوامل التصفية.'] },
  { title: 'التسجيل والتعامل مع الأخطاء', steps: ['محاولة التسجيل أو الدخول.', 'إدخال بريد إلكتروني بصيغة غير صحيحة (مثل «test@test»).', 'محاولة إرسال نموذج «تواصل معنا» مع ترك حقل مطلوب فارغًا.'] },
];

const scale = [
  { level: 'High', text: 'تمنع المستخدم من إتمام مهمة أو أكثر.' },
  { level: 'Medium', text: 'تتطلّب جهدًا من المستخدم وتؤثّر في الأداء.' },
];

const themes = [
  { title: 'منصات عدة دون استمرارية', refs: [7, 8], text: 'يتنقّل المستخدم بين Film Saudi وضوء وإبداع كأنها مواقع منفصلة: لا طريق للعودة، ومزايا مثل تبديل اللغة لا تعمل بالطريقة نفسها في كل المتصفحات.' },
  { title: 'الاستجابة والنماذج', refs: [9, 10], text: 'يصمت النظام بعد الإجراءات الأساسية، ونموذج الدخول بعيد عن الموضع الذي يتوقّعه المستخدم.' },
  { title: 'التسلسل البصري وسهولة القراءة', refs: [1, 3, 4], text: 'العناوين والمتن والإجراءات غير متمايزة بوضوح، فيقرأ المستخدم أكثر مما يحتاج قبل أن يتصرّف.' },
  { title: 'كفاءة الاستكشاف', refs: [2, 5, 6], text: 'عوامل التصفية ومعارض الصور والأسئلة الشائعة تجعل المستخدم يمسح ويمرّر يدويًا بدل أن يضيّق النتائج بسرعة.' },
];

const roadmap = [
  { label: 'تُصلح أولًا', tone: 'High', items: ['فتح المنصات الخارجية في تبويب جديد، أو إضافة طريق دائم للعودة (07)', 'تأكيد كل إرسال لنموذج بوضوح (09)', 'اختبار تبديل اللغة على المتصفحات المختلفة (08)', 'إعادة تصميم الترويسة والواجهة الرئيسية (01)'] },
  { label: 'بعد ذلك', tone: 'Medium', items: ['تسلسل بصري واضح للعناوين والمتن والإجراءات الأساسية (03، 04)', 'إعادة الضبط، وعوامل تصفية في الأعلى، وقوائم أكثف (05)', 'بحث وفئات في الأسئلة الشائعة (02)', 'عرض نص الموقع وصوره معًا (06)', 'توسيط نموذج الدخول (10)'] },
  { label: 'التحقّق', tone: 'Low', items: ['ترتيب الإصلاحات بحسب الخطورة والجهد', 'إعداد نماذج تصميم للتغييرات المقترحة', 'تنفيذ إصلاحات الخطورة العالية أولًا', 'جدولة تحسينات الخطورة المتوسطة في دورة التطوير التالية', 'إجراء اختبار قابلية الاستخدام بعد التنفيذ'] },
];

const refsOf = (text: string) => (text.match(/\((\d{2}(?:, \d{2})*)\)\s*$/)?.[1] ?? '').split(', ').filter(Boolean).map(Number);
const plan = themes.map((theme) => ({
  ...theme,
  fixes: roadmap
    .filter((col) => col.tone !== 'Low')
    .flatMap((col) => col.items.filter((text) => refsOf(text).some((n) => theme.refs.includes(n))).map((text) => ({ text, tone: col.tone as 'High' | 'Medium' }))),
}));
const validate = roadmap[roadmap.length - 1];

type View = 'journey' | 'flows';

/** One section holds the journey map and the flows; this switches between the two. */
function ViewSwitch({ label, value, onChange, ids }: { label: string; value: View; onChange: (view: View) => void; ids: [string, string] }) {
  return (
    <div className="fs-seg" role="group" aria-label={label}>
      <button type="button" aria-pressed={value === 'journey'} aria-controls={ids[0]} onClick={() => onChange('journey')} data-magnetic>خريطة الرحلة</button>
      <button type="button" aria-pressed={value === 'flows'} aria-controls={ids[1]} onClick={() => onChange('flows')} data-magnetic>مسارات المستخدم</button>
    </div>
  );
}

function Sev({ level }: { level: 'High' | 'Medium' | 'Low' }) {
  return <span className={`fs-sev is-${level.toLowerCase()}`}>{level === 'High' ? 'عالية' : level === 'Medium' ? 'متوسطة' : 'منخفضة'}</span>;
}

function Badge({ mode }: { mode: 'asis' | 'tobe' }) {
  return <span className={`fs-badge is-${mode}`}>{mode === 'asis' ? 'الحالي' : 'المقترح'}</span>;
}

const stageShort: Record<string, string> = { a: 'الوصول', b: 'البرامج', c: 'المواقع', d: 'المنصات', e: 'النماذج' };
const stageOf = (n: number) => chapters.find((c) => c.ids.includes(n))!;
const firstShot = (f: Finding) => f.shots[0];

type OpenFn = (n: number, from?: HTMLElement | null) => void;
const findingName = (f: Finding) => `الملاحظة ${f.n}، خطورة ${f.severity === 'High' ? 'عالية' : 'متوسطة'}، ${f.area}: ${f.title}`;

function FindingsMap({ onOpen }: { onOpen: OpenFn }) {
  return (
    <div className="fs-heat" role="table" aria-label="الملاحظات بحسب المجال والخطورة">
      <div className="fs-heat-row is-head" role="row"><span role="columnheader"><span className="sr-only">المجال</span></span><span role="columnheader"><Sev level="High" /></span><span role="columnheader"><Sev level="Medium" /></span></div>
      {areas.map((area) => (
        <div key={area} className="fs-heat-row" role="row">
          <span className="fs-heat-area" role="rowheader">{area}</span>
          {(['High', 'Medium'] as const).map((level) => (
            <span key={level} className="fs-heat-cell" role="cell">
              {findings.filter((f) => f.area === area && f.severity === level).map((f) => (
                <button key={f.n} type="button" onClick={(e) => onOpen(f.n, e.currentTarget)} className={`fs-dot is-${level.toLowerCase()}`} aria-haspopup="dialog" aria-label={findingName(f)} data-magnetic>{f.n}</button>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function FindingsCarousel({ onOpen }: { onOpen: OpenFn }) {
  const [stage, setStage] = useState<string>('all');
  const track = useRef<HTMLUListElement>(null);
  const list = findings.filter((f) => stage === 'all' || stageOf(f.n).id === stage);
  const chapter = chapters.find((c) => c.id === stage);
  useEffect(() => { track.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior }); }, [stage]);
  const edges = useScrollEdges(track, stage);
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: -dir * Math.max(320, el.clientWidth * 0.8), behavior: reduced ? 'auto' : 'smooth' });
  };
  return (
    <div className="fk">
      <div className="fk-top">
        <div className="fid-filter" role="group" aria-label="تصفية الملاحظات بحسب مرحلة الرحلة">
          <button type="button" aria-pressed={stage === 'all'} onClick={() => setStage('all')} data-magnetic>كل المراحل<b>{findings.length}</b></button>
          {chapters.map((c) => (
            <button key={c.id} type="button" aria-pressed={stage === c.id} onClick={() => setStage(c.id)} data-magnetic>{c.stage ? `${c.stage} · ` : ''}{stageShort[c.id]}<b>{c.ids.length}</b></button>
          ))}
        </div>
        <div className="fk-arrows">
          <button type="button" onClick={() => step(-1)} aria-label="الملاحظات السابقة" aria-disabled={!edges.start} data-magnetic><ChevronRight size={20} strokeWidth={1.6} aria-hidden="true" /></button>
          <button type="button" onClick={() => step(1)} aria-label="الملاحظات التالية" aria-disabled={!edges.end} data-magnetic><ChevronLeft size={20} strokeWidth={1.6} aria-hidden="true" /></button>
        </div>
      </div>
      {chapter && <p className="fk-story"><b>{chapter.title}.</b> {chapter.story}</p>}
      <ul className="fk-track" ref={track} tabIndex={0} aria-label="الملاحظات، تتحرّك جانبيًا" data-more-start={edges.start ? '' : undefined} data-more-end={edges.end ? '' : undefined}>
        {list.map((f) => {
          const shot = firstShot(f);
          return (
            <li key={f.n}>
              <button type="button" className={`fk-card is-${f.severity.toLowerCase()}`} onClick={(e) => onOpen(f.n, e.currentTarget)} data-cursor="view" aria-haspopup="dialog" aria-label={`${findingName(f)}. قراءة الملاحظة`}>
                <span className={`fk-thumb${shot.w < 700 ? ' is-small' : ''}`}><img src={`${BASE}/${shot.src}`} alt="" loading="lazy" /></span>
                <span className="fk-meta"><span className="fk-num">{String(f.n).padStart(2, '0')}</span><Sev level={f.severity} /><span className="fk-area">{f.area}</span></span>
                <span className="fk-title">{f.title}</span>
                <span className="fk-more">قراءة الملاحظة <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" /></span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FindingDialog({ n, onClose, onStep, returnTo }: { n: number | null; onClose: () => void; onStep: (dir: 1 | -1) => void; returnTo: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const last = useRef<number | null>(null);
  if (n !== null) last.current = n;
  const f = findings.find((x) => x.n === (n ?? last.current));
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    /* the close event arrives a frame late: ignore it if the dialog has been opened again since */
    const handle = () => { if (!d.open) closeRef.current(); };
    d.addEventListener('close', handle);
    return () => d.removeEventListener('close', handle);
  });
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (n !== null && !d.open) d.showModal();
    if (n === null && d.open) {
      d.close();
      /* back to the control that opened the finding, without moving the page */
      returnTo.current?.focus({ preventScroll: true });
    }
    document.documentElement.classList.toggle('is-modal', n !== null);
    return () => document.documentElement.classList.remove('is-modal');
  }, [n, returnTo]);
  useEffect(() => {
    if (n === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') onStep(1);
      if (e.key === 'ArrowRight') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, onStep]);
  useEffect(() => {
    const d = ref.current;
    if (n === null || !d) return;
    d.querySelector<HTMLElement>('.fsd-scroll')?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (!d.contains(document.activeElement)) d.querySelector<HTMLElement>('.fsd-close')?.focus({ preventScroll: true });
  }, [n]);
  if (!f) return <dialog ref={ref} className="fsd" aria-hidden="true" />;
  const ch = stageOf(f.n);
  return (
    <dialog ref={ref} className="fsd" aria-labelledby="fsd-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="fsd-card">
        <header className="fsd-bar">
          <div className="fsd-nav">
            <button type="button" onClick={() => onStep(-1)} aria-label="الملاحظة السابقة" data-magnetic><ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" /></button>
            <span aria-live="polite" aria-atomic="true">{f.n} من {findings.length}<span className="sr-only">: {f.title}، خطورة {f.severity === 'High' ? 'عالية' : 'متوسطة'}</span></span>
            <button type="button" onClick={() => onStep(1)} aria-label="الملاحظة التالية" data-magnetic><ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" /></button>
          </div>
          <span className="fsd-stage">{ch.stage ? `المرحلة ${ch.stage} · ${ch.title}` : ch.title}</span>
          <button type="button" className="fsd-close" onClick={onClose} aria-label="إغلاق الملاحظة" data-magnetic><X size={18} strokeWidth={1.6} aria-hidden="true" /></button>
        </header>
        <div className="fsd-scroll">
          <div className={`fsd-media${f.shots.length > 1 ? ' is-multi' : ''}`}>
            {f.shots.map((s, si) => {
              const marks = f.callouts?.filter((c) => (c.shot ?? 0) === si);
              const alt = marks?.length ? `${s.alt}. المناطق المحدّدة: ${marks.map((c) => `${c.id}, ${c.label}`).join('؛ ')}.` : s.alt;
              return (
                <figure key={s.src} className={s.w < 700 ? 'is-small' : undefined}>
                  <div className={`fsd-shot is-${f.severity.toLowerCase()}`}>
                    <img src={`${BASE}/${s.src}`} alt={alt} width={s.w} height={s.h} />
                    {marks?.length ? (
                      <div className="fsd-marks" aria-hidden="true">
                        {marks.map((c) => <span key={c.id} className="fsd-co" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, height: `${c.h}%` }}><b>{c.id}</b></span>)}
                      </div>
                    ) : null}
                  </div>
                  <figcaption>{s.caption}</figcaption>
                </figure>
              );
            })}
          </div>
          <div className="fsd-body">
            <div className="fs-finding-top"><span className="fs-num">{String(f.n).padStart(2, '0')}</span><Sev level={f.severity} /><span className="fid-g">{f.area}</span></div>
            <h2 id="fsd-title">{f.title}</h2>
            <ul className="fs-chips" aria-label="المبادئ">{f.heuristics.map((h) => <li key={h}>{h}</li>)}</ul>
            <dl className="fsd-cols">
              <div><dt>المشكلة</dt><dd>{f.issue}</dd></div>
              <div><dt>أهميتها</dt><dd>{f.impact}</dd></div>
              <div className="fs-rec"><dt>التوصية</dt><dd><ul>{f.rec.map((r, ri) => {
                const mark = f.callouts?.find((c) => c.rec === ri);
                return <li key={r}>{mark && <b className={`fsd-rn is-${f.severity.toLowerCase()}`} aria-label={`المنطقة المحدّدة ${mark.id}`}>{mark.id}</b>}{r}</li>;
              })}</ul></dd></div>
            </dl>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function FlowLegend() {
  return (
    <ul className="fs-flowkey" aria-label="دليل الرموز">
      <li><i className="k-term" />البداية أو النهاية</li>
      <li><i className="k-step" />الخطوة</li>
      <li><i className="k-decision" />القرار</li>
      <li><i className="k-changed" />خطوة جديدة أو معدّلة</li>
      <li><i className="k-removed" />محذوفة أو مستبدلة في المقترح</li>
      <li><i className="k-redundant" />خطوة مكرّرة</li>
    </ul>
  );
}

/* Film Saudi in two layers: the story stays open, the original sections fold under "العملية كاملة". */

const mkToc = [
  ['context', 'السياق'],
  ['role', 'دوري'],
  ['findings-key', 'أبرز الملاحظات'],
  ['fix-order', 'ترتيب الإصلاح'],
  ['outcome', 'النتيجة'],
  ['process', 'العملية كاملة'],
];

const keyIds = [1, 7, 9];

const fold = [
  { id: 'fp-context', label: 'دراسة الحالة في ثلاث خطوات، وحقائق التقييم', meta: 'الوضع، والملاحظات، والمقترح · متى جرى التقييم وكيف' },
  { id: 'fp-method', label: 'المنهجية: النطاق والمهام والخطورة', meta: '4 مجالات · 4 سيناريوهات مهام · مستويان للخطورة' },
  { id: 'fp-asis', label: 'جولة، ورحلة ومسارات حالية', meta: 'جولة في التقييم · خريطة الرحلة الحالية · 5 مسارات حالية، وواحد غائب' },
  { id: 'fp-findings', label: 'الملاحظات العشر كلها', meta: '4 عالية · 6 متوسطة، بحسب المجال ومرحلة الرحلة، مع الشاشات' },
  { id: 'fp-tobe', label: 'كيف يجب أن تعمل', meta: 'رحلة محسّنة بمرحلة خامسة · 6 مسارات، 4 منها أُعيد رسمها وواحد جديد' },
  { id: 'fp-ia', label: 'الهيكل المقترح', meta: '9 تبويبات رئيسية، مع خروج واضح إلى إبداع' },
  { id: 'fp-themes', label: 'المحاور والتوصيات', meta: '4 أنماط وراء الملاحظات · خطوات التحقّق' },
];

export default function FilmSaudiCaseAr({ onBack }: { onBack: () => void }) {
  const planFold = useFoldList('fs-plan');
  const [asisView, setAsisView] = useState<View>('journey');
  const [tobeView, setTobeView] = useState<View>('journey');
  const [openFinding, setOpenFinding] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openF: OpenFn = (n, from) => { opener.current = from ?? (document.activeElement as HTMLElement | null); setOpenFinding(n); };
  const closeF = () => setOpenFinding(null);
  const stepF = (dir: 1 | -1) => setOpenFinding((cur) => (cur === null ? cur : ((cur - 1 + dir + findings.length) % findings.length) + 1));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const setFold = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));
  const allOpen = fold.every((f) => open[f.id]);
  const reveal = (id: string) => {
    setFold(id, true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById(id)?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }));
  };
  const More = ({ to, children }: { to: string; children: string }) => (
    <button type="button" className="stc-more mk-more" onClick={() => reveal(to)} data-magnetic>{children} <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" /></button>
  );
  const mkMeta = meta.filter((m) => ['السنة', 'الدور', 'الفريق', 'الحالة'].includes(m.label));
  const keyFindings = keyIds.map((n) => findings.find((f) => f.n === n)!);
  return (
    <article className="cs film mk" aria-labelledby="fs-title">
      <header className="cs-hero">
        <p className="eyebrow">تقييم تجربة المستخدم · مبادئ قابلية الاستخدام · منصة لقطاع الأفلام</p>
        <h1 id="fs-title">Film Saudi</h1>
        <p className="case-subtitle">أين يتعثّر صانع الأفلام في المنصة، وكيف يُعالَج ذلك.</p>
        <p className="cs-lead">قيّمتُ منصة Film Saudi والمنصتين المرتبطتين بها، ضوء وإبداع، في أربعة مجالات وفق مبادئ Nielsen لقابلية الاستخدام. أعطيتُ كل مشكلة درجة خطورة، ورسمتُ الرحلة والمسارات والهيكل كما يجب أن تكون.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta fs-meta">
          {mkMeta.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="film-saudi"/>
        <dl className="mk-tldr" aria-label="باختصار">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="في دراسة الحالة هذه">
          {mkToc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">تُقرأ القصة في نحو 5 دقائق، والتقييم كاملًا مطويّ في آخر الصفحة.</p>
      </header>

      <section className="cs-section" id="context" aria-labelledby="fs-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · السياق</span>
          <h2 id="fs-context">أربعة أمور يأتي <em>صانع الأفلام من أجلها</em></h2>
          <div className="mk-head-aside">
            <p>Film Saudi مبادرة من هيئة الأفلام لدعم الإنتاج المحلي والدولي في السعودية. فيها برامج الحوافز ومواقع التصوير ومزوّدو الخدمات، ومنها ينتقل المستخدم إلى منصة ضوء، وإلى منصة إبداع للتراخيص والتصاريح الثقافية.</p>
          </div>
        </header>
        <ol className="fs-goals mk-goals" data-reveal>
          {goals.map((g, i) => (
            <li key={g.title}>
              <span className="fs-goal-icon" aria-hidden="true"><g.icon size={22} strokeWidth={1.5} /></span>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <h3>{g.title}</h3>
              <p>{g.text}</p>
            </li>
          ))}
        </ol>
        <div className="mk-foot" data-reveal>
          <p>على هذه الأهداف الأربعة بُنيت الدراسة كلها: الرحلة والمسارات والملاحظات.</p>
          <More to="fp-context">عرض حقائق التقييم</More>
        </div>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="fs-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · دوري</span>
          <h2 id="fs-role">أربعة مجالات، وأربع مهام، <em>وقائمة واحدة لقابلية الاستخدام</em></h2>
          <div className="mk-head-aside">
            <p>قدتُ التقييم، وقدّرتُ خطورة كل مشكلة، وكتبتُ التوصيات، بمشاركة مصمّم منتجات.</p>
            <p className="mk-small">مررتُ على المنصة بمبادئ Jakob Nielsen العشرة، وسجّلتُ كل موضع يخالف فيه التصميم أحدها. وتبقى كل ملاحظة فرضية حتى تُختبر مع المستخدمين.</p>
            <More to="fp-method">عرض النطاق والمهام ومقياس الخطورة</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="من المراجعة إلى الملاحظات">
          {[['4', 'المجالات التي قُيّمت', 'من التنقّل إلى النماذج'], ['4', 'سيناريوهات المهام', 'جولة كاملة من البداية إلى النهاية'], ['10', 'الملاحظات', 'لكل منها درجة خطورة'], ['4', 'خطورة عالية', 'قد توقف المهمة']].map(([n, l, sub]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{sub}</small></li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-decs" id="findings-key" aria-labelledby="fs-key">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · أبرز الملاحظات</span>
          <h2 id="fs-key">عشر مشكلات في الرحلة، <em>أربع منها توقف المستخدم</em></h2>
          <div className="mk-head-aside">
            <p>هنا ثلاث من المشكلات الأربع عالية الخطورة مع شاشاتها. وتجد الملاحظة 08 والملاحظات الست المتوسطة في القائمة الكاملة أدناه.</p>
            <More to="fp-findings">عرض الملاحظات العشر كلها</More>
          </div>
        </header>
        <div className="mk-heat" data-reveal>
          <p className="mk-heat-cap">الملاحظات العشر كلها بحسب المجال والخطورة. اختر رقمًا لفتح الملاحظة.</p>
          <FindingsMap onOpen={openF} />
        </div>
        <ol className="mk-dec">
          {keyFindings.map((f, index) => {
            const shot = f.shots[0];
            const pins = (f.callouts ?? []).filter((c) => (c.shot ?? 0) === 0);
            return (
              <li key={f.n} className={`mk-find${index % 2 ? ' is-flip' : ''}`}>
                <div className="mk-dec-txt" data-reveal>
                  <span className="mk-dec-n">{String(f.n).padStart(2, '0')}</span>
                  <h3>{f.title}</h3>
                  <p className="mk-tags"><Sev level={f.severity} /><span>{f.area}</span><span>{stageOf(f.n).title}</span></p>
                  <p className="mk-we">{f.issue}</p>
                  <dl className="mk-why">
                    <div><dt>أهميتها</dt><dd>{f.impact}</dd></div>
                    <div><dt>التوصية</dt><dd>{f.rec[0]}</dd></div>
                  </dl>
                  <button type="button" className="stc-more mk-more" onClick={(e) => openF(f.n, e.currentTarget)} data-magnetic>فتح الملاحظة كاملة<span className="sr-only">: {f.title}</span> <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" /></button>
                </div>
                <div className="mk-stage is-one" data-reveal>
                  <figure>
                    <figcaption className="mk-shot-label">{shot.caption}</figcaption>
                    <div className="mk-frame is-web">
                      <img src={`${BASE}/${shot.src}`} alt={shot.alt} width={shot.w} height={shot.h} loading="lazy" />
                      {pins.map((c, i) => <span key={`${c.id}-${c.x}`} className="mk-box" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, height: `${c.h}%` }} aria-hidden="true"><i className="mk-pin">{i + 1}</i></span>)}
                    </div>
                    <ol className="mk-pin-notes">
                      {pins.map((c, i) => <li key={`${c.id}-${c.label}`}><b aria-hidden="true">{i + 1}</b>{c.label}</li>)}
                    </ol>
                  </figure>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="cs-section" id="fix-order" aria-labelledby="fs-fix">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · ترتيب الإصلاح</span>
          <h2 id="fs-fix">الخطورة العالية أولًا، <em>ثم التحقّق مع المستخدمين</em></h2>
          <div className="mk-head-aside">
            <p>تبدأ الخطة بالمشكلات عالية الخطورة لأنها توقف المستخدم، ثم التحسينات المتوسطة، ويُختبر كل تغيير مع المستخدمين. والأرقام بين القوسين أرقام الملاحظات.</p>
            <More to="fp-tobe">عرض كيف يجب أن تعمل</More>
          </div>
        </header>
        <ol className="mk-road" data-reveal>
          {roadmap.map((col, i) => (
            <li key={col.label} className={`is-${col.tone.toLowerCase()}`}>
              <div className="mk-road-head"><span className="mk-road-n">{String(i + 1).padStart(2, '0')}</span><h3>{col.label}</h3>{col.tone !== 'Low' && <Sev level={col.tone as 'High' | 'Medium'} />}</div>
              <ul>{col.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </li>
          ))}
        </ol>
      </section>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · النتيجة</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">أين يقف المشروع اليوم</span>
          <p>سُلّم تقرير التقييم بملاحظاته المرتّبة بحسب الخطورة، وتوصياته، وخطواته التالية. وهو تقييم خبير، ولم تُجرَّب التحسينات مع المستخدمين بعد.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">الخطوة التالية</span>
          <p>أقترح إصلاح المشكلات الأربع عالية الخطورة أولًا، ثم اختبار التغييرات مع صنّاع أفلام على سيناريوهات المهام الأربعة، للتأكّد من زوال العوائق.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="fs-process">
        <header className="section-head">
          <span className="eyebrow">العملية كاملة</span>
          <h2 id="fs-process">التقييم كاملًا، <em>كما كان</em></h2>
          <p>تفاصيل التقييم كلها هنا، كما سُلّمت. يُفتح كل قسم وحده.</p>
          <button type="button" className="btn btn-line mk-all" onClick={() => setOpen(Object.fromEntries(fold.map((f) => [f.id, !allOpen])))} data-magnetic>{allOpen ? 'إغلاق الكل' : 'فتح الكل'}</button>
        </header>
        {fold.map((f, i) => (
          <details key={f.id} id={f.id} className="mk-fold" open={!!open[f.id]} onToggle={(e) => setFold(f.id, (e.currentTarget as HTMLDetailsElement).open)}>
            <summary>
              <span className="mk-letter">{'أبجدهوزحطي'[i]}</span>
              <span className="mk-sum"><b>{f.label}</b><small>{f.meta}</small></span>
              <span className="mk-plus" aria-hidden="true">+</span>
            </summary>
            <div className="mk-in">
              {f.id === 'fp-context' && (<>
                <ol className="fs-glance" aria-label="دراسة الحالة في ثلاث خطوات">
                  {story.map((item, k) => (
                    <li key={item.label}><span>{String(k + 1).padStart(2, '0')}</span><h3>{item.label}</h3><p>{item.text}</p></li>
                  ))}
                </ol>
                <dl className="cs-facts fs-facts2">
                  <div><dt>التقييم</dt><dd>أُجري في نوفمبر 2025، تقييمًا خبيرًا لموقع Film Saudi والمنصات المرتبطة به.</dd></div>
                  <div><dt>دوري</dt><dd>مصمّم تجربة المستخدم. قدتُ التقييم، وقدّرتُ خطورة كل مشكلة، وكتبتُ التوصيات، بمشاركة مصمّم منتجات.</dd></div>
                </dl>
              </>)}
              {f.id === 'fp-method' && (<>
                <h3 className="fs-sub">ما قيّمتُه</h3>
                <ol className="fs-scope is-compact">
                  {scope.map((item, index) => (
                    <li key={item.area}><span>{String(index + 1).padStart(2, '0')}</span><h4>{item.area}</h4><p className="fs-pages">{item.pages}</p><p>{item.goal}</p></li>
                  ))}
                </ol>
                <h3 className="fs-sub">أربع مهام مررتُ بها</h3>
                <ol className="fs-tasks is-compact">
                  {tasks.map((task, index) => (
                    <li key={task.title}>
                      <details>
                        <summary><span>{String(index + 1).padStart(2, '0')}</span><h4>{task.title}</h4><small>{task.steps.length} خطوات</small><ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" /></summary>
                        <ol>{task.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                      </details>
                    </li>
                  ))}
                </ol>
                <h3 className="fs-sub">كيف حدّدتُ الخطورة</h3>
                <ul className="fs-scale is-compact">
                  {scale.map((item) => <li key={item.level}><Sev level={item.level as 'High' | 'Medium' | 'Low'} /><p>{item.text}</p></li>)}
                </ul>
              </>)}
              {f.id === 'fp-asis' && (<>
                {open[f.id] && <CaseJourney project="film-saudi"/>}
                <div className="fs-view-top">
                  <span className="eyebrow"><Badge mode="asis" /> كيف تعمل اليوم</span>
                  <ViewSwitch label="العرض الحالي" value={asisView} onChange={setAsisView} ids={['journey-today', 'flows-today']} />
                </div>
                <div id="journey-today" hidden={asisView !== 'journey'}>
                  <header className="section-head">
                    <h2 id="fs-jt">ما يفعله صنّاع الأفلام اليوم، <em>وما يعيقهم</em></h2>
                    <p>رسم الرحلة يكشف أين تتجمّع العوائق: تسعة من ثلاثة عشر عائقًا في المرحلتين الأوليين. ولا مرحلة لما بعد تقديم الطلب، فالمستخدم لا يستطيع متابعته من إعدادات حسابه.</p>
                  </header>
                  <JourneyMap mode="asis" />
                  <p className="cs-note">يتبع خط المشاعر صف المشاعر في لوحة التقييم: ارتباك، ارتباك، إرهاق، ارتباك.</p>
                </div>
                <div id="flows-today" hidden={asisView !== 'flows'}>
                  <header className="section-head">
                    <h2 id="fs-ft">خمسة مسارات تعمل اليوم، <em>وواحد غائب</em></h2>
                    <p>يبدأ كل مسار من الصفحة الرئيسية وينتهي بالتحقّق من إتمام المهمة. ويبرز أمران: مسار البرنامج يطلب من المستخدم التقديم مرتين، ولا يوجد أي مسار لتعديل بيانات الحساب.</p>
                  </header>
                  <FlowLegend />
                  <figure className="fs-figure">
                    <ScrollFigure label="مسار المستخدم الحالي، يتحرّك أفقيًا"><FlowDiagram mode="asis" /></ScrollFigure>
                    <FlowList mode="asis" />
                    <figcaption>تسير خمسة مسارات متوازية من الصفحة الرئيسية. وفي مسار البرنامج، ينشئ من لا حساب له حسابًا أولًا، ويرفع الملفات، ويتحقّق من بياناته، ثم يدخل.</figcaption>
                  </figure>
                </div>
              </>)}
              {f.id === 'fp-findings' && (<>
                <p className="mk-note">الملاحظات مجمّعة بحسب مرحلة الرحلة التي تظهر فيها. وتفتح كل بطاقة الملاحظة كاملة: المشكلة، وأهميتها، والتوصية، والمبادئ التي تخالفها، والشاشة.</p>
                <div className="fs-overview">
                  <FindingsMap onOpen={openF} />
                  <p className="fs-overview-note">يحمل التنقّل ثلاثًا من الملاحظات الأربع عالية الخطورة، والرابعة في النماذج. ولا يحمل مجالا برنامج الحوافز والاستكشاف إلا ملاحظات متوسطة.</p>
                </div>
                <FindingsCarousel onOpen={openF} />
              </>)}
              {f.id === 'fp-tobe' && (<>
                <div className="fs-view-top">
                  <span className="eyebrow"><Badge mode="tobe" /> كيف يجب أن تعمل</span>
                  <ViewSwitch label="العرض المقترح" value={tobeView} onChange={setTobeView} ids={['journey-tobe', 'flows-tobe']} />
                </div>
                <div id="journey-tobe" hidden={tobeView !== 'journey'}>
                  <header className="section-head">
                    <h2 id="fs-jb">بعد أن يقدّم المستخدم، <em>يجب ألا تتوقّف الرحلة</em></h2>
                    <p>المراحل الأربع باقية، وتُضاف خامسة لمتابعة الطلبات وإدارة الحساب، فيعرف المستخدم ما حدث لطلبه بعد التقديم. وفي آخر كل مرحلة تحسين واحد محدّد للتصميم.</p>
                  </header>
                  <JourneyMap mode="tobe" />
                  <p className="cs-note">في لوحة التقييم، تُظهر كل مراحل الرحلة المحسّنة الوجه المرتاح نفسه. ويفصل الخط هنا بين المراحل التي ما زالت تحمل نقطة ألم (2 و3 و4، ارتياح مع بعض الجهد) والتي لا تحملها (1 و5).</p>
                </div>
                <div id="flows-tobe" hidden={tobeView !== 'flows'}>
                  <header className="section-head">
                    <h2 id="fs-fb">عشر خطوات تتغيّر، <em>ومسار واحد جديد</em></h2>
                    <p>تحافظ المسارات على البنية نفسها، فلا يُطلب من المستخدم إعادة تعلّم المنصة. {flowFacts.changed} خطوات جديدة أو معدّلة، ويُحذف التقديم المكرّر، ويُتيح مسار جديد للمستخدم تعديل بياناته. والتغييرات مسرودة تحت المخطط.</p>
                  </header>
                  <FlowLegend />
                  <figure className="fs-figure">
                    <ScrollFigure label="مسار المستخدم المقترح، يتحرّك أفقيًا"><FlowDiagram mode="tobe" /></ScrollFigure>
                    <FlowList mode="tobe" />
                    <figcaption>التخطيط نفسه للمسار الحالي، لتُقرأ كل خطوة مقابل ما كانت عليه. ويتحرّك المخطط جانبيًا على الشاشات الأصغر لرؤية نهايته.</figcaption>
                  </figure>
                  <ul className="fs-deltas">{flowDeltas.map((d) => <li key={d.goal}><b>{d.goal}</b><span>{d.text}</span></li>)}</ul>
                </div>
              </>)}
              {f.id === 'fp-ia' && (<>
                <p className="mk-note">تنظّم هيكلة المحتوى المقترحة المنصة في تسعة تبويبات رئيسية، تحت كل منها أقسامه وصفحاته الفرعية. وتدخل ضوء صفحةً فرعية، وتبقى إبداع خارجية لكن بعلامة واضحة، فيعرف المستخدم دائمًا متى يغادر المنصة.</p>
                <ul className="fs-legend" aria-label="دليل الرموز"><li className="is-page">صفحة رئيسية (تبويب في التنقّل)</li><li className="is-sub">صفحة فرعية</li><li className="is-section">القسم</li><li className="is-external">رابط خارجي</li></ul>
                <figure className="fs-figure fs-ia-fig">
                  <ScrollFigure label="الهيكل المقترح، يتحرّك أفقيًا"><IaDiagram data={iaToBe} label="الهيكل المقترح: الصفحة الرئيسية وأقسامها، فوق تسعة تبويبات رئيسية بأقسامها وصفحاتها الفرعية" /></ScrollFigure>
                  <IaList data={iaToBe} />
                </figure>
              </>)}
              {f.id === 'fp-themes' && (<>
                <ol className="fs-plan">
                  {plan.map((item, index) => (
                    <li key={item.title}>
                      <div className="fs-plan-head"><span>{String(index + 1).padStart(2, '0')}</span>{planFold.head(index, item.title)}</div>
                      <div {...planFold.body(index)}>
                        <p>{item.text}</p>
                        <h4>ما يجب فعله</h4>
                        <ul>{item.fixes.map((fix) => <li key={fix.text}><Sev level={fix.tone} /><span>{fix.text}</span></li>)}</ul>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="fs-validate"><h3>{validate.label}</h3><ol>{validate.items.map((item) => <li key={item}>{item}</li>)}</ol></div>
              </>)}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow">Film Saudi · تقييم تجربة المستخدم</span>
        <h2 data-reveal>من تقييم وفق المبادئ <em>إلى قائمة إصلاح واضحة</em></h2>
        <p data-reveal>عشر مشكلات مشروحة ومرتّبة بحسب خطورتها، وخطة من أول إصلاح حتى آخر اختبار.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" /> العودة إلى الأعمال</button>
          <a className="btn btn-line" href="#contact" data-magnetic>التواصل معي <ArrowUpLeft size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">يقتصر عملي هنا على تجربة المستخدم. اسم Film Saudi وشعارها ملك لأصحابهما، ويُعرضان لشرح التقييم.</p>
      </section>
      <FindingDialog n={openFinding} onClose={closeF} onStep={stepF} returnTo={opener} />
    </article>
  );
}
