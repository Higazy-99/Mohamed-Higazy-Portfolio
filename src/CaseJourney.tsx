import { Expand } from 'lucide-react';
import WijhaWindow, { type ScreenName } from './WijhaWindow';
import { useLayoutEffect, useRef, useState } from 'react';
import { kash, useLang } from './lang';

/* The Arabic walkthroughs. The screens stay as delivered; only the words around them change. */
const toursAr: Partial<Record<string, string[][]>> = {
  'stc-inspector': [
    ['m-home', 'تحديد المهمة', 'يبدأ المفتّش بالزيارات المكلّف بها، على هاتفه.', 'الشاشة الرئيسية لتطبيق المفتّش: عدّادات التذاكر الجديدة والمكتملة والمعلّقة، ثم قائمة التذاكر الجديدة مع أولوية كل تذكرة.'],
    ['m-inspection', 'فحص الموقع', 'يقابل كل بند في نموذج التفتيش متطلبًا من متطلبات قطاع الضيافة.', 'نموذج التفتيش لفندق Golden Sands: مؤشر تقدّم عند 13%، وتبويبات للفئات، وخانات اختيار وحقول، وزرّا الإبلاغ عن مخالفة والانتقال إلى التالي.'],
    ['m-violation-sent', 'تأكيد الإرسال', 'تؤكد رسالة واضحة للمفتّش أن المخالفة وصلت إلى الفريق.', 'رسالة تأكيد: أُرسلت المخالفة VM-0014 إلى المسؤول، مع زر الإغلاق.'],
    ['a-dashboard', 'متابعة النشاط', 'يتابع المسؤول عمليات التفتيش من لوحة المتابعة على الحاسوب.', 'لوحة متابعة المسؤول: أربع بطاقات للمؤشرات، ورسم بياني لاتجاه الالتزام، وخريطة للمناطق، وجدول بأحدث عمليات التفتيش.'],
  ],
  'film-saudi': [
    ['hero', 'نقطة البداية', 'يبدأ التقييم من الصفحة الرئيسية المؤرشفة، حيث تتنافس الترويسة والواجهة الرئيسية على الانتباه.', 'الصفحة الرئيسية لـ Film Saudi: صف صغير فوق التنقّل الرئيسي، وعنوان صغير فوق صورة كبيرة.'],
    ['incentive', 'استكشاف الحوافز', 'يحتاج صانع الأفلام إلى معرفة البرنامج المناسب لإنتاجه قبل التقديم.', 'صفحة برنامج الحوافز بعنوان أحمر وكتلة نص كبيرة وصورة.'],
    ['locations', 'استكشاف موقع للتصوير', 'تتبّعتُ المسار من قائمة المواقع حتى صفحة موقع واحد.', 'قائمة المواقع: شريط تصفية جانبي، وبطاقتان للمواقع في كل صف.'],
    ['daw', 'الانتقال إلى منصة أخرى', 'قد تقطع منصة خارجية الرحلة، فأوصيتُ بطريق دائم للعودة.', 'منصة ضوء، بشكل مختلف عن Film Saudi ودون رابط للعودة.'],
  ],
  'fan-id': [
    ['phone-home', 'التخطيط ليوم المباراة', 'يجمع المفهوم خدمات البطولة قبل أن يصل المشجّع إلى الملعب.', 'الشاشة الرئيسية لتطبيق المشجّع: شريط التواريخ، وبطاقة مباراة بموعد الانطلاق وزر الحجز الآن، ثم أحدث الأخبار.'],
    ['phone-booking', 'حجز مباراة', 'ينتقل المشجّع من الجدول إلى حجز التذكرة.', 'شاشة الحجز: حقل بحث، وعوامل تصفية للرياضات، وقائمة مباريات كأس آسيا بحسب التاريخ.'],
    ['phone-seats', 'اختيار المقعد', 'تمنح خريطة الملعب المشجّع مرجعًا مكانيًا عند اختيار المقعد.', 'اختيار المقعد: خريطة للملعب بالمقاعد المتاحة، ثم ثلاثة خيارات للمنصّات بأسعارها.'],
    ['phone-pass', 'إظهار التصريح', 'هوية Fan-ID الرقمية هي الخطوة الأخيرة عند البوابة.', 'تصريح Fan-ID الرقمي باسم المشجّع، ورمز QR، ورقم التصريح، وشارة Super fan.'],
  ],
  'wijha': [
    ['operations-view', 'رؤية حجم العمل', 'تجمع شاشة العمليات الموارد المتاحة وأحدث التكليفات في مكان واحد.', 'نظرة عامة على عمليات Wijha: بطاقات ملخّصة، ورسوم للتكليفات، وأحدث القرارات، والموارد المتاحة.'],
    ['layer-configuration', 'تحديد القواعد', 'تضبط الفرق كيف تؤثّر الأهلية والملاءمة والتكلفة والتوازن في الترشيح.', 'إعدادات القواعد في Wijha: قواعد الأهلية، وأوزان الترتيب، ونمط التوزيع، وطبقات القرار.'],
    ['work-assignment', 'تكليف المهمة', 'يراجع المشرف المرشّح المقترح قبل أن يسلّم المهمة.', 'تكليف المهام في Wijha: المرشّحون مرتّبين، وملف المرشّح الأول، والمرشّحون المستبعدون.'],
    ['assignment-decision', 'تتبّع القرار', 'يتيح سجل القرار الرجوع إلى أسباب أي تكليف لاحقًا.', 'قرار التكليف في Wijha: الترشيح، والبدائل، وملخّص القرار، وسجل القرار، وحقل سبب إلزامي.'],
  ],
  'book-fair': [
    ['entry-point', 'دخول المعرض', 'يبدأ الزائر عند المدخل بمسح رمز QR.', 'زائر يرفع هاتفه أمام جهاز مكتوب عليه «امسح هنا» بشاشة لمس، بجوار رفوف الكتب.'],
    ['phone-crowd-map', 'طريق أهدأ', 'مستويات الازدحام تساعد الزائر على اختيار محطته التالية.', 'خريطة المعرض على الهاتف: أجنحة الدول بأعلامها، ومسار محدّد إلى المحطة التالية.'],
    ['phone-signing-request', 'حضور توقيع', 'يحجز القارئ موعدًا لتوقيع كتاب من هاتفه.', 'ملف مؤلف بالعربية فيه صورة، وتقييم 4.5، ونبذة قصيرة، وزر لطلب توقيع.'],
    ['dashboard', 'متابعة المعرض', 'يرى المنظّمون الصورة الكاملة للمعرض من لوحة التحكم.', 'لوحة المنظّمين: أربعة أرقام ملخّصة فوق مخطط أرض المعرض، مع خريطة حرارية للمناطق المزدحمة.'],
  ],
};

const tours = {
  'stc-inspector': [
    ['m-home', 'Find the assignment', 'The inspector starts with the assigned visits on their phone.', "Inspector app home: counters for new, completed and pending tickets, then a list of new tickets with priority labels."],
    ['m-inspection', 'Check the site', 'Each item on the inspection form corresponds to a hospitality requirement.', "Inspection form for Golden Sands Hotel with a 13 percent progress ring, category tabs, checkboxes and fields, and Report violation and Next buttons."],
    ['m-violation-sent', 'Confirm submission', 'A confirmation lets the inspector know the violation reached the team.', "Confirmation sheet: violation VM-0014 has been sent to the admin, with a Dismiss button."],
    ['a-dashboard', 'Review activity', 'The admin monitors inspections from the desktop dashboard.', "Admin dashboard: four summary cards, a compliance trend chart, a map of regions and a table of the latest inspections."],
  ],
  'fan-id': [
    ['phone-home', 'Plan a match day', 'The concept brings tournament services together before the fan reaches the stadium.', "Fan app home: a date strip, a match card with kick-off time and a Book now button, then the latest news."],
    ['phone-booking', 'Book a match', 'Fans can move from the schedule to a ticket booking.', "Booking screen: a search field, sport filters and a list of AFC Asian Cup matches by date."],
    ['phone-seats', 'Pick a seat', 'A stadium map gives fans a spatial reference when choosing seats.', "Seat selection: a stadium map with available seats, then three stand options with their prices."],
    ['phone-pass', 'Show the pass', 'The digital Fan-ID is the last step at the gate.', "Digital Fan-ID pass with the fan's name, a QR code, a pass number and a Super fan badge."],
  ],
  'film-saudi': [
    ['hero', 'Find a starting point', 'The audit starts on the archived homepage. The header and hero compete for attention.', "The Film Saudi home page: a small utility row above the main navigation, and a small headline over a large photo."],
    ['incentive', 'Explore incentives', 'A filmmaker needs to understand which program fits the production before applying.', "The Incentive Program page with a red heading, a large block of text and an image."],
    ['locations', 'Scout a location', 'I followed the path from the locations catalog to an individual listing.', "The locations catalog: a filter sidebar and location cards, two per row."],
    ['daw', 'Cross to another service', 'An external service can interrupt the journey. I recommended a persistent route back.', "The Daw platform, which looks different from Film Saudi and has no link back."],
  ],
  'wijha': [
    ['operations-view', 'See the workload', 'The operations view brings available resources and recent assignments together.', "Wijha operations overview: summary tiles, assignment charts, latest decisions and available resources."],
    ['layer-configuration', 'Define the rules', 'Teams configure how eligibility, fit, cost and balance shape the recommendation.', "Wijha rule settings: eligibility rules, ranking weights, dispatch mode and decision layers."],
    ['work-assignment', 'Assign the work', 'The supervisor reviews the suggested match before handing over the task.', "Wijha work assignment: ranked candidates, the top candidate's profile and the excluded candidates."],
    ['assignment-decision', 'Trace a decision', 'The decision record makes it possible to revisit the reasons behind an assignment.', "Wijha assignment decision: the recommendation, alternatives, a decision summary, the decision record and a required reason field."],
  ],
  'book-fair': [
    ['entry-point', 'Enter the fair', 'The visitor starts at the entrance with a QR scan.', "A visitor holds a phone in front of a \"Scan here\" kiosk with a touch screen, next to shelves of books."],
    ['phone-crowd-map', 'Find a quieter route', 'Crowd levels help visitors plan their next stop.', "Venue map on a phone: country pavilions marked with flags and a highlighted route to the next stop."],
    ['phone-signing-request', 'Join a signing', 'Readers book a time slot for a signing from their phone.', "Author profile in Arabic with a photo, a 4.5 rating, a short bio and a button to request a signing."],
    ['dashboard', 'Monitor the venue', 'Organizers see the wider picture across the fair from the dashboard.', "Organizer dashboard: four summary figures above a floor plan of the fair, with a heat map of crowded areas."],
  ],
};

export default function CaseJourney({ project }: { project: keyof typeof tours }) {
  const ar = useLang() === 'ar';
  const steps = (ar && toursAr[project]) || tours[project];
  const viewer = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const root = track.current!;
    const frames = root.querySelectorAll<HTMLElement>('figure');
    let previous = 0;
    const update = () => {
      const rect = root.getBoundingClientRect();
      const travel = rect.height - root.firstElementChild!.clientHeight;
      if (!root.classList.contains('is-pinned') || travel <= 0) return;
      const position = Math.max(0, Math.min(1, -rect.top / travel)) * steps.length;
      const index = Math.min(steps.length - 1, Math.floor(position));
      if (previous !== index && rect.top <= 0 && rect.bottom >= innerHeight) window.dispatchEvent(new Event('portfolio-step'));
      previous = index;
      setActive(index);
      root.style.setProperty('--completion', String(position / steps.length));
      frames.forEach((frame, i) => {
        frame.inert = index !== i;
        const offset = i + .5 - Math.max(.5, Math.min(steps.length - .5, position));
        frame.style.setProperty('--presence', String(Math.max(0, Math.min(1, (.7 - Math.abs(offset)) / .4))));
        frame.style.setProperty('--offset', String(offset));
      });
    };
    const query = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 620px) and (min-width: 350px)');
    const sync = () => {
      root.classList.toggle('is-pinned', query.matches);
      if (!query.matches) frames.forEach(frame => { frame.inert = false; });
      update();
    };
    sync();
    query.addEventListener('change', sync);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      query.removeEventListener('change', sync);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
    };
  }, [steps]);

  function jump(index: number) {
    const root = track.current!;
    const distance = root.offsetHeight - root.firstElementChild!.clientHeight;
    window.scrollTo({ top: scrollY + root.getBoundingClientRect().top + distance * (index + .5) / steps.length, behavior: 'smooth' });
  }

  return <section ref={track} className="journey" data-project={project} id="walkthrough" aria-label={ar ? 'جولة في المنتج' : 'Product walkthrough'}>
    <div className="journey-inner">
      <div className="journey-index">
        <span>{ar ? (project === 'film-saudi' ? 'جولة في التقييم' : 'جولة في المنتج') : project === 'film-saudi' ? 'Audit walkthrough' : 'Product walkthrough'}</span>
        <div>{steps.map(([, title], i) => <button key={title} onClick={() => jump(i)} aria-label={title} aria-pressed={active === i}>0{i+1}<span>{title}</span></button>)}</div>
      </div>
      <div className="journey-scenes">
        {steps.map(([file, title, text, alt], i) => <figure key={file} data-screen={file} data-active={active === i}>
          <figcaption><span className="eyebrow">0{i + 1} / 0{steps.length}</span><h3>{ar ? kash(title) : title}</h3><p>{text}</p></figcaption>
          <div>{project === 'wijha' ? <WijhaWindow file={file as ScreenName} alt={alt}/> :
            <button className="screen-preview" aria-label={ar ? `تكبير: ${title}` : `Enlarge ${title}`} onClick={event => {
              const dialog = viewer.current!;
              const target = dialog.querySelector('img')!;
              target.src = event.currentTarget.querySelector('img')!.src;
              target.alt = alt;
              dialog.showModal();
              dialog.scrollTop = 0;
            }}>
              <img src={`/case/${project}/${file}.webp${file === 'phone-booking' || file === 'phone-home' ? '?v=2' : ''}`} alt={alt} loading="lazy"/>
              <span aria-hidden="true"><Expand size={20}/></span>
            </button>}</div>
        </figure>)}
      </div>
    </div>
    <dialog className="screen-detail" ref={viewer}  aria-label={ar ? 'التصميم بالحجم الكامل' : 'Full screen design'} onClick={e => {
      if (e.target === e.currentTarget) viewer.current?.close();
    }}>
      <button onClick={() => viewer.current?.close()}>{ar ? 'إغلاق ×' : 'Close ×'}</button>
      <img alt=""/>
    </dialog>
  </section>;
}
