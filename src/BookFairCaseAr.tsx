// the styles come with the English case, which is always loaded
import { RtlTag } from './RtlTag';
import BookFairFan from './BookFairFan';
import { SeeAll } from './SeeAll';
import CaseCover from './CaseCover';
import { CaseSummary, useFoldList } from './MobileCase';
import CaseJourney from './CaseJourney';
import { ArrowRight, ArrowUpLeft, BarChart3, Bell, CalendarCheck, Check, CircleCheck, ClipboardList, Compass, DoorOpen, Gift, HeartHandshake, LayoutDashboard, Lightbulb, MapPin, MessageSquareText, Minus, Navigation, PenLine, QrCode, Search, Smartphone, Sparkles, Star, Target, Ticket, Trophy, UserCheck, Users, X, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Zoomable } from './CaseStudy';
import { kash } from './lang';

/* Experience design case: Smart Book Fair, an end-to-end concept for the digital visitor experience (concept delivered May 2025).
   One chain runs through the page: problem -> objective -> feature -> measure. A concept: no results, targets or decisions are claimed.
   Text in [square brackets] is a placeholder the owner still has to fill in. */

const BASE = '/case/book-fair';

const meta = [
  { label: 'Project', value: 'Smart Book Fair' },
  { label: 'Year', value: '2025' },
  { label: 'Role', value: 'مصمّم تجربة المستخدم' },
  { label: 'Team', value: 'مع مصمّم منتجات (واجهات)' },
  { label: 'Scope', value: 'استراتيجية التجربة، ورحلة الزائر، والميزات، ولوحة التحكم' },
  { label: 'Status', value: 'سُلّم، ولم يُختبر بعد' },
];

const summary = [
  { label: 'المشكلة', text: 'احتاج الزائر إلى تجربة واحدة من مسح رمز QR عند المدخل حتى استبيان الخروج، وفيها إدارة الحشود.' },
  { label: 'ما قمتُ به', text: 'استراتيجية التجربة، ورحلة الزائر بمراحلها الأربع، ومجموعة الميزات، ووحدات لوحة التحكم. وصمّم الواجهات مصمّم منتجات.' },
  { label: 'النتيجة', text: 'سُلّم المفهوم إلى الهيئة في مايو 2025، ولم يُختبر مع الزوّار بعد.' },
];

const stats = [
  { value: '4', label: 'مراحل الرحلة' },
  { value: '5', label: 'الميزات الأساسية' },
  { value: '6', label: 'وحدات لوحة التحكم' },
  { value: '4', label: 'المشكلات الأساسية' },
];

const toc = [
  ['overview', 'نظرة عامة'],
  ['challenge', 'التحدّي'],
  ['start', 'نقطة البداية'],
  ['decisions', 'القرارات'],
  ['journey', 'الرحلة'],
  ['features', 'الميزات والمقاييس'],
  ['risks', 'المخاطر'],
];

const objectives = [
  { icon: Sparkles, title: 'تجربة أسهل للزائر', text: 'أدوات رقمية بسيطة تساعد الزائر على التنقّل والاستكشاف وحجز الفعاليات.' },
  { icon: Users, title: 'إدارة الحشود', text: 'توجيه حركة الزوّار وتخفيف الازدحام بالخريطة الحية والتنبيهات ومواعيد التوقيع المحدّدة.' },
  { icon: Trophy, title: 'مشاركة أكبر', text: 'نقاط وتحدّيات ومكافآت تجعل الزائر مشاركًا لا متفرّجًا.' },
  { icon: BarChart3, title: 'تنظيم يقوم على البيانات', text: 'بيانات حية عن التفاعل والرضا وسلوك الزوّار، في لوحة تحكم تساعد على القرار السريع.' },
];

const challenges = [
  { icon: Compass, title: 'صعوبة التنقّل', objective: 'تجربة أسهل للزائر', text: 'يجد الزائر، خاصة في زيارته الأولى، صعوبة في فهم توزيع الأجنحة، ومعرفة أماكن الفعاليات المهمة، وأسرع طريق إليها.' },
  { icon: Users, title: 'الازدحام والطوابير', objective: 'إدارة الحشود', text: 'تزدحم بعض مناطق المعرض وتتكوّن فيها اختناقات، وينتظر الزوّار طويلًا في طوابير فعاليات مثل توقيع الكتب.' },
  { icon: Target, title: 'زائر متفرّج', objective: 'مشاركة أكبر', text: 'يتلقّى الزائر التجربة ولا يشارك فيها.' },
  { icon: BarChart3, title: 'بيانات محدودة لدى المنظّمين', objective: 'تنظيم يقوم على البيانات', text: 'يحتاج المنظّمون إلى بيانات حية عن التفاعل والرضا وأوقات الذروة وحركة الحشود، ليقرّروا كيف ينظّمون المعرض ويوزّعونه.' },
];

type Mark = 'yes' | 'no' | 'partial';
const capabilities = ['الخريطة الحية', 'التوجيه بالواقع المعزّز', 'نظام المكافآت', 'إدارة الحشود', 'حجز الفعاليات', 'الاستبيانات الفورية'];
/* Checked against each product's own public pages (October 2026). "Partial" means an add-on, or only part of the capability. */
const matrix: { app: string; kind: string; ours?: boolean; cells: [Mark, string?][] }[] = [
  { app: 'Whova', kind: 'المؤتمرات', cells: [['yes'], ['no'], ['yes'], ['no'], ['yes'], ['yes']] },
  { app: 'Swapcard', kind: 'المعارض التجارية', cells: [['yes'], ['no'], ['partial', 'إضافة مدفوعة'], ['no'], ['yes'], ['yes']] },
  { app: 'PheedLoop', kind: 'الفعاليات', cells: [['yes'], ['no'], ['yes'], ['no'], ['yes'], ['yes']] },
  { app: 'Cvent', kind: 'المؤتمرات الكبيرة', cells: [['yes'], ['no'], ['yes'], ['partial'], ['yes'], ['yes']] },
  { app: 'Navigine', kind: 'التنقّل داخل المباني', cells: [['yes'], ['yes'], ['no'], ['partial', 'الخرائط الحرارية'], ['no'], ['no']] },
  { app: 'Smart Book Fair', kind: 'مفهومنا', ours: true, cells: [['yes'], ['yes', 'المرحلة 3'], ['yes'], ['yes'], ['yes'], ['yes']] },
];

const research = [
  { text: 'استقبل معرض الرياض الدولي للكتاب نحو 500,000 زائر في عشرة أيام عام 2016، واحتاج إلى أنظمة للطوابير ولوحات إرشادية وإجراءات لإدارة الحشود داخل المكان وخارجه.', source: 'Crowd Dynamics', href: 'https://crowddynamics.com/riyadh-international-book-fair' },
  { text: 'سجّل معرض القاهرة الدولي للكتاب 445,029 زائرًا في يوم واحد عام 2025.', source: 'ماسبيرو، الهيئة الوطنية للإعلام', href: 'https://www.maspero.eg/art-and-culture/2025/01/26/838326/445-%D8%A3%D9%84%D9%81-%D8%B2%D8%A7%D8%A6%D8%B1-%D8%AE%D9%84%D8%A7%D9%84-%D8%A7%D9%84%D9%8A%D9%88%D9%85-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A-%D9%84%D9%85%D8%B9%D8%B1%D8%B6-%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9-%D8%A7%D9%84%D8%AF%D9%88%D9%84%D9%8A-%D9%84%D9%84%D9%83%D8%AA%D8%A7%D8%A8' },
  { text: 'وجدت دراسة لنظام توجيه بالواقع المعزّز في المعارض أن الزوّار في وضع اللعب التزموا بالمسار المقصود أكثر من غيرهم.', source: 'Applied Sciences (MDPI)، 2022', href: 'https://www.mdpi.com/2076-3417/12/6/2969' },
];

const assumptions = [
  { assumption: 'الزائر الجديد يجد صعوبة في الوصول إلى الأجنحة', test: 'ملاحظة المدخل، وإجراء 6–8 مقابلات سريعة مع الزوّار، وقياس الوقت اللازم للوصول إلى أول جناح.' },
  { assumption: 'طوابير التوقيع أشدّ نقاط الألم', test: 'قياس طول الطابور ومدة الانتظار في 3 جلسات توقيع.' },
  { assumption: 'الزائر سيفتح التطبيق عند البوابة', test: 'نسبة حاملي التذاكر الذين يفتحون التطبيق في اليوم الأول.' },
  { assumption: 'المكافآت تستطيع نقل الزوّار إلى مناطق أهدأ', test: 'اختبار A/B لتنبيهات الازدحام، مع مكافأة ودونها.' },
  { assumption: 'الزائر سيقيّم الفعالية إن كفته نقرة واحدة', test: 'نسبة الإكمال، مع حدّ أقصى لطلبات التقييم في الزيارة الواحدة.' },
];

const decisions = [
  { icon: QrCode, title: 'رمز QR واحد هو العمود الفقري', text: 'رمز QR هو الدخول إلى التطبيق وبداية الرحلة.', tradeoff: 'يعتمد على الهاتف، لذلك يعمل الرمز دون اتصال، ومطبوعًا على الورق أيضًا.' },
  { icon: CalendarCheck, title: 'مواعيد توقيع محدّدة بدل الطابور', text: 'يحصل الزائر على موعد، لا على مكان في طابور طويل.', tradeoff: 'من لا يحضر: يُحرَّر الموعد بعد 10 دقائق لقائمة انتظار قصيرة.' },
  { icon: MapPin, title: 'خريطة حية ثنائية الأبعاد أولًا، والواقع المعزّز فوقها', text: 'الخريطة الحية أساس التوجيه وتنبيهات الازدحام.', tradeoff: 'تحديد الموقع داخل المبنى يحتاج إلى أجهزة إشارة وتجهيز للمكان، لذلك يأتي الواقع المعزّز طبقة لاحقة، لا أساسًا.' },
  { icon: Gift, title: 'المكافآت أداة لتوجيه الحشود، لا لعبة فقط', text: 'يستطيع المنظّمون ربط مكافأة بمنطقة أهدأ.', tradeoff: 'المكافأة قد تجمع الناس في مكان واحد، لذلك تحتاج المكافآت إلى حدود (انظر المخاطر).' },
  { icon: MessageSquareText, title: 'لمستان خفيفتان بدل استبيان طويل', text: 'تقييم بنقرة واحدة بعد الفعالية، واستبيان قصير واحد عند الخروج، وكلاهما يغذّي لوحة التحكم لحظيًا.', tradeoff: 'النقاط قد ترفع التقييمات، لذلك تُمنح النقاط على إكمال التقييم، لا على الدرجة المعطاة.' },
];

const stageNo = (index: number) => String(index + 1).padStart(2, '0');

const journey = [
  {
    icon: QrCode,
    title: 'نقطة الدخول',
    tag: 'مسح رمز QR',
    does: ['يمسح رمز QR الذي وصله مع التذكرة.', 'يختار دار نشر من القائمة، ويتبع الخطوات للوصول إليها.'],
    app: ['يفتح التطبيق، وإن لم يكن مثبّتًا ينقل الزائر إلى تنزيله.', 'يرسل رسالة ترحيب بأبرز فعاليات اليوم.', 'يقترح فعاليات بناءً على ما يضيفه الزائر وما يزوره من أجنحة (المرحلة 3).', 'يفتح الخريطة الحية بمسار إلى الجناح (والتوجيه بالواقع المعزّز فوقها من المرحلة 3).'],
    touchpoints: ['رمز QR', 'التطبيق', 'الخريطة الحية', 'التوجيه بالواقع المعزّز (المرحلة 3)'],
    points: 'يُسجَّل تلقائيًا في نظام المكافآت، وتبدأ النقاط مع مسح الرمز (من المرحلة 2).',
    organizer: 'يعطي مسح الرمز وتحديد الموقع نقطة بداية للتتبّع: أوقات الذروة وحركة الحشود لحظيًا.',
  },
  {
    icon: CalendarCheck,
    title: 'التفاعل مع الفعاليات',
    tag: 'جدول حي',
    does: ['يضيف الفعاليات التي يريد حضورها إلى جدوله الشخصي.', 'يزور الأجنحة ويستكشف المعرض.', 'يشارك في المسابقات وورش العمل والمنافسات المتعلقة بالكتب.', 'يقيّم الفعالية بنقرة واحدة بعد انتهائها (من المرحلة 2).'],
    app: ['يعرض جدولًا متغيّرًا يتحدّث لحظيًا مع كل تحديث أو تغيّر في التوفّر.', 'يرسل إشعارًا قبل كل فعالية.', 'يستخدم بيانات حركة مجهولة الهوية لتشجيع الزائر على استكشاف مناطق مختلفة من المعرض.', 'يطلب تقييمًا مصغّرًا بنقرة واحدة بعد الفعالية، لا بعد كل جناح.'],
    touchpoints: ['الجدول', 'الإشعارات', 'الأجنحة', 'الخريطة الحية', 'التقييم المصغّر (المرحلة 2)'],
    points: 'نقاط على زيارة الأجنحة والتفاعل معها، وعلى الأنشطة التفاعلية، وعلى تقييم الفعالية (من المرحلة 2).',
    organizer: 'تعرض الخريطة الحية كثافة الحشود، فيُوجَّه الزائر إلى مناطق أقل ازدحامًا.',
  },
  {
    icon: PenLine,
    title: 'توقيع الكتب وورش العمل',
    tag: 'بحجز مسبق',
    does: ['يحجز موعد توقيع مسبقًا، ويسجّل حضوره عند جناح المؤلف في موعده.', 'يشارك في ورش العمل، مثل كتابة الكتب أو نصائح النشر.'],
    app: ['يرسل إشعارًا حين يحين موعده.', 'يرشده إلى الجناح.', 'يحرّر الموعد غير المستخدم بعد 10 دقائق لقائمة انتظار قصيرة.'],
    touchpoints: ['التذكرة الرقمية', 'الإشعار', 'جناح المؤلف', 'ورش العمل'],
    points: 'نقاط إضافية لورش العمل. والورش الحصرية والفعاليات الخاصة تفتح مكافآت أعلى قيمة: كتب موقّعة، ودعوات لفعاليات خاصة، أو تذاكر لفعاليات قادمة (من المرحلة 2).',
    organizer: 'يحدّد سعة كل فعالية، ببيانات حقيقية عن الاهتمامات والحضور المتوقّع.',
  },
  {
    icon: DoorOpen,
    title: 'الخروج والاستبيان',
    tag: 'النهاية',
    does: ['يملأ استبيان خروج قصيرًا عن الفعاليات وسهولة التنقّل والأدوات الرقمية.', 'يستبدل النقاط بمكافآت.'],
    app: ['يعرض النقاط المتاحة والمكافآت المعروضة.', 'يرسل رسالة شكر فيها ملخّص اليوم، والنقاط المجمّعة، والمكافآت المستبدلة.', 'يقدّم خصومات للمعرض القادم، أو عروضًا خاصة من مكتبات شريكة.'],
    touchpoints: ['استبيان الخروج', 'المكافآت', 'رسالة الشكر'],
    points: 'تُستبدل النقاط بمكافآت من خلال التطبيق (من المرحلة 2).',
    organizer: 'تُجمع بيانات استبيان الخروج وتقييمات الفعاليات لحظيًا وتُحلَّل، فيصل إلى المنظّمين رأي الزوّار فورًا.',
  },
];

const shots = {
  ar: { src: 'vr-navigation.webp', w: 900, h: 1949, alt: 'شاشة في التطبيق: عرض من الكاميرا لقاعة المعرض، وعلى الأرض مسار من الأسهم، وتعليمات «انعطف يسارًا، 50 م»، ووسم للجناح المصري يشير إلى أنه مزدحم (مفهوم المرحلة 3)' },
  home: { src: 'home-2.webp', w: 900, h: 2422, alt: 'الشاشة الرئيسية للتطبيق: ترحيب، وحقل بحث، وتصنيف المسابقات مع مجموع النقاط، وتصفّح حسب الدولة بالأعلام، وأبرز الكتب المختارة، وفوقها شريط تنقّل سفلي' },
  request: { src: 'signing-request.webp', w: 900, h: 1948, alt: 'شاشة في التطبيق: صفحة مؤلفة فيها صورتها واسمها، وتقييم 4.5 من 5، ونبذة عنها، وزرّان: طلب توقيع، ومشاركة' },
  checkin: { src: 'signing-checkin-2.webp', w: 900, h: 1948, alt: 'شاشة في التطبيق: صفحة مؤلف فيها صورته واسمه، وتقييم 4.5 من 5، وعدّاد تنازلي 03:47 حتى موعد الزائر، والرقم 14 بجوار كلمة «أمامك»، ونبذة عنه، وزرّان: تسجيل الحضور، وإلغاء الطلب' },
  survey: { src: 'survey.webp', w: 900, h: 1948, alt: 'شاشة في التطبيق، استبيان الخروج: تقييم بالنجوم للفعاليات، وسؤال بثلاثة خيارات عن سهولة التنقّل في المعرض، وسؤال بثلاثة خيارات عن الرضا عن الأدوات الرقمية، وملاحظة قصيرة اختيارية، وشريط عن نقاط إضافية لإكمال الاستبيان، وزر إرسال التقييم' },
  map: { src: 'crowd-map.webp', w: 900, h: 2050, alt: 'شاشة في التطبيق: خريطة المعرض وعليها أجنحة الدول بأعلامها، ومسار محدّد من موقع الزائر إلى وجهته' },
};

const wayfinding = {
  solves: 'تعالج المشكلة 01 · صعوبة التنقّل',
  problem: 'الزائر الجديد لا يفهم توزيع الأجنحة، ولا يجد أسرع طريق.',
  solution: 'خريطة حية ثنائية الأبعاد تُفتح مباشرة بعد مسح رمز QR عند المدخل. وفي المرحلة 3 يُضاف فوقها التوجيه بالواقع المعزّز: عرض من الكاميرا وأسهم على الأرض.',
  can: ['معاينة مخطط المعرض، واتّباع المسار إلى قاعة أو فعالية.', 'في المرحلة 3، اتّباع أسهم الواقع المعزّز على الأرض حتى الجناح المختار.'],
  steps: ['مسح الرمز', 'اختيار دار النشر من القائمة', 'اتّباع المسار'],
  visitor: 'شعور أكبر بالتحكّم في الزيارة: بداية موجّهة إلى الجناح الذي اختاره مباشرة، دون تجوال عشوائي.',
  organizer: 'الهدف تقليل طلبات المساعدة، وتوزيع الحركة على القاعات توزيعًا أعدل.',
  kpi: 'الوقت اللازم للوصول إلى أول جناح مختار',
};

const rewards = {
  solves: 'تعالج المشكلة 03 · زائر متفرّج',
  cards: [
    { icon: Star, title: 'النقاط', text: 'يكسب الزائر نقاطًا حين يحضر الفعاليات، ويزور الأجنحة، ويشارك في التحدّيات.' },
    { icon: Target, title: 'التحدّيات', text: 'تحدّيات ميدانية داخل التطبيق: حضور لقاء مع مؤلف وتوثيق الحضور، أو زيارة عدد محدّد من الأجنحة في وقت محدّد، أو التقاط صورة في مكان مميّز مثل ركن الأطفال أو معروض نادر. والمسابقات والمنافسات المتعلقة بالكتب وورش العمل تُحسب تحدّيات أيضًا: للورش نقاط إضافية، والحصرية منها تفتح مكافآت أعلى قيمة.' },
    { icon: Gift, title: 'المكافآت', text: 'تُستبدل النقاط بمكافآت رقمية (مثل الكتب الإلكترونية أو الخصومات)، أو بمكافآت مثل الكتب الموقّعة أو القسائم.' },
    { icon: MapPin, title: 'مكافآت تحرّك الناس', text: 'يستطيع المنظّمون ربط مكافأة بمنطقة أهدأ، مثل خصم على كتاب أو فعالية حصرية في القاعة X.' },
  ],
  later: 'لوحات المتصدّرين مؤجّلة إلى المرحلة 3.',
  visitor: 'متعة واندماج: النقاط على زيارة الأجنحة والمشاركة في الأنشطة تجعل الزائر مشاركًا فعليًا.',
  organizer: 'أداة تشجّع الزوّار على زيارة الأجنحة الأقل ازدحامًا، ومصدر بيانات عن الاهتمامات وأقوى نقاط التفاعل.',
  kpi: 'نسبة الزوّار الذين يُكملون تحدّيًا أو مسابقة أو ورشة واحدة على الأقل',
};

const flowPhases: { phase: string; steps: { icon: LucideIcon; title: string; text: string }[] }[] = [
  { phase: 'الاستكشاف', steps: [
    { icon: Search, title: 'البحث', text: 'البحث باسم المؤلف أو عنوان الكتاب' },
    { icon: ClipboardList, title: 'التفاصيل', text: 'عرض ملف المؤلف، ومواعيد التوقيع، والأماكن المتبقية' },
  ] },
  { phase: 'الحجز', steps: [
    { icon: Ticket, title: 'الحجز', text: 'اختيار موعد، وتأكيد الحجز' },
    { icon: Smartphone, title: 'التذكرة', text: 'استلام تذكرة رقمية برمز QR وموعد' },
  ] },
  { phase: 'التوجيه', steps: [
    { icon: Bell, title: 'التذكير', text: 'إشعار قبل الموعد' },
    { icon: Navigation, title: 'التوجيه', text: 'الضغط على «بدء التوجيه» واتّباع المسار إلى الجناح (بأسهم الواقع المعزّز من المرحلة 3)' },
  ] },
  { phase: 'الحضور', steps: [
    { icon: CircleCheck, title: 'تسجيل الحضور', text: 'تسجيل الحضور عند الجناح. ويُحرَّر الموعد إن لم يُستخدم خلال 10 دقائق' },
    { icon: Star, title: 'التقييم', text: 'تقييم الجلسة بنقرة واحدة، وكسب النقاط' },
  ] },
];

const compact = [
  { id: 'book', icon: PenLine, title: 'توقيع الكتب', solves: 'تعالج المشكلة 02 · الازدحام والطوابير', badge: 'المرحلة 1', shots: ['request', 'checkin'] as const, text: 'يحجز الزائر من التطبيق موعدًا محدّدًا لجلسة توقيع، ويستلم تذكرة رقمية. يصله تذكير قبل الموعد، ويسجّل حضوره عند وصوله. والموعد الذي لا يُستخدم يُحرَّر بعد 10 دقائق لقائمة انتظار قصيرة.', visitor: 'لا طابور طويل: تسجيل حضور قصير ومنظّم داخل الموعد', organizer: 'سعة محدّدة لكل جلسة توقيع، ببيانات حقيقية عن الحضور المتوقّع', kpi: 'متوسّط الانتظار في جلسات التوقيع', note: 'في المفهوم، كل موعد توقيع نافذة من 15 دقيقة تتشاركها مجموعة صغيرة تصل إلى 20 زائرًا. وفي شاشة تسجيل الحضور، العدّاد هو الوقت المتبقّي حتى يبدأ موعد الزائر، والرقم بجواره ترتيبه في تسجيل حضور المجموعة.' },
  { id: 'crowd', icon: Users, title: 'إدارة الحشود', solves: 'تعالج المشكلة 02 · الازدحام والطوابير', badge: 'المرحلة 1', shots: ['map'] as const, text: 'تعرض الخريطة الحية كثافة الحشود لحظيًا. وحين تزدحم منطقة، ينبّه التطبيق الزوّار ويقترح طريقًا أهدأ أو فعالية قريبة أقل ازدحامًا.', visitor: 'يتجنّب الازدحام، ويقرّر أسرع', organizer: 'حركة حشود أفضل، واختناقات أقل', kpi: 'نسبة الزوّار الذين يتّبعون تنبيه تغيير المسار' },
  { id: 'survey', icon: MessageSquareText, title: 'التقييمات المصغّرة واستبيان الخروج', solves: 'تعالج المشكلة 04 · بيانات محدودة لدى المنظّمين', shots: ['survey'] as const, text: 'لمستان خفيفتان بدل نموذج طويل: تقييم مصغّر بنقرة واحدة بعد الفعالية، لا بعد كل جناح، واستبيان قصير واحد عند الخروج. وكلاهما يغذّي لوحة التحكم لحظيًا، فيعدّل المنظّمون المواعيد أو الأماكن.', visitor: 'يُسمع رأيه في نقرات قليلة', organizer: 'قرارات مبنية على تقييمات حقيقية', kpi: 'نسبة إكمال الاستبيان', badge: 'المرحلة 2', note: 'شاشة استبيان الخروج رُسمت لهذه الدراسة بأسلوب التطبيق البصري.' },
];

const dashboard = [
  { title: 'متابعة الحضور والازدحام لحظيًا', feeds: 'تغذّيها الميزتان 01 و04', lead: 'خريطة حية للمكان تعرض:', items: ['عدد الزوّار في كل منطقة.', 'إشارات ضوئية للازدحام.', 'إمكانية إرسال تنبيهات للزوّار، لتوزيعهم على المناطق الأقل ازدحامًا.'] },
  { title: 'متابعة حجوزات التذاكر والفعاليات', feeds: 'تغذّيها الميزة 03', items: ['عدد التذاكر المحجوزة، والتذاكر اليومية.', 'جدول فعاليات محدّث، مع نسبة الحضور في كل فعالية.', 'إشعارات حين تكتمل الحجوزات، أو حين يكون الحضور المتوقّع منخفضًا.'] },
  { title: 'إدارة نظام المكافآت', feeds: 'تغذّيها الميزة 02 (المرحلة 2)', items: ['عدد المشاركين في التحدّيات والمسابقات وورش العمل.', 'التحكّم في بدء تحدّيات جديدة، أو إغلاقها عند الحاجة.'] },
  { title: 'إدارة التقييمات والاستبيانات', feeds: 'تغذّيها الميزة 05 (المرحلة 2)', items: ['لوحة تعرض التقييمات المصغّرة ونتائج استبيان الخروج وتصنّفها (رضا عام، اقتراحات، شكاوى).', 'تنبيهات فورية بالتقييمات السلبية.', 'تصفية النتائج حسب التاريخ أو نوع الفعالية.'] },
  { title: 'الإحصاءات والتحليلات', feeds: 'تغذّيها الميزات الخمس كلها', items: ['إجمالي الزوّار حسب اليوم والساعة.', 'أنشط المناطق داخل المعرض.', 'متوسّط بقاء الزائر داخل المعرض.', 'نسبة مشاركة الزوّار في الفعاليات والتحدّيات.'] },
  { title: 'إرسال الإشعارات والتنبيهات للزوّار', feeds: 'تغذّيها الميزتان 03 و04', lead: 'لوحة لإرسال تنبيهات فورية لكل الزوّار أو لمجموعة محدّدة:', items: ['تغيّر مكان فعالية.', 'تنبيه بالازدحام.', 'إشعار ببدء فعالية أو جلسة توقيع.'] },
];

const risks = [
  { title: 'الخصوصية', text: 'تتبّع الحركة يحتاج إلى موافقة صريحة، وبيانات مجهولة الهوية ومجمّعة، وفق نظام حماية البيانات الشخصية في السعودية.' },
  { title: 'لا هاتف ذكي، أو بطارية فارغة', text: 'رموز QR مطبوعة، وأجهزة خدمة ذاتية، ونقاط مساعدة فيها موظّفون.' },
  { title: 'ضغط الشبكة في قاعة ممتلئة', text: 'تذاكر تعمل دون اتصال، وخرائط محفوظة على الجهاز.' },
  { title: 'دقّة تحديد الموقع داخل المبنى', text: 'نظام GPS لا يعمل بدقّة داخل المباني، والخريطة الحية والتوجيه بالواقع المعزّز كلاهما يعتمد على معرفة موقع الزائر. خريطة الحشود تحتاج فقط إلى إظهار ازدحام المنطقة، أما الواقع المعزّز فيحتاج إلى دقّة أعلى بكثير. الحل أجهزة إشارة BLE أو تحديد الموقع عبر Wi-Fi، تُجرَّب في قاعة واحدة قبل التوسّع. ولهذا أُجّل التوجيه بالواقع المعزّز إلى المرحلة 3.' },
  { title: 'آثار جانبية للتلعيب', text: 'التحدّيات قد تصنع حشودًا جديدة، والنقاط قد يُتحايَل عليها، لذلك تتوزّع التحدّيات على المناطق ولها حدود.' },
  { title: 'إرهاق الاستبيانات وانحياز الحوافز', text: 'النقاط على التقييم قد ترفع الدرجات، لذلك تُمنح النقاط على إكمال التقييم لا على الدرجة، ويقتصر التقييم المصغّر على مرة واحدة لكل فعالية، ويبقى استبيان الخروج النموذج الأطول الوحيد.' },
  { title: 'إتاحة الوصول', text: 'مسارات بلا درج على الخريطة، ودعم قارئات الشاشة، والعربية والإنجليزية.' },
];

const measures = [
  { problem: 'صعوبة التنقّل', feature: 'الخريطة الحية والتوجيه بالواقع المعزّز', kpi: 'الوقت اللازم للوصول إلى أول جناح مختار' },
  { problem: 'الازدحام والطوابير', feature: 'توقيع الكتب وتنبيهات الازدحام', kpi: 'متوسّط الانتظار في جلسات التوقيع، ونسبة الزوّار الذين يتّبعون تنبيه تغيير المسار.' },
  { problem: 'زائر متفرّج', feature: 'نظام المكافآت', kpi: 'نسبة الزوّار الذين يُكملون تحدّيًا أو مسابقة أو ورشة واحدة على الأقل' },
  { problem: 'بيانات محدودة لدى المنظّمين', feature: 'التقييمات المصغّرة واستبيان الخروج ولوحة التحكم', kpi: 'نسبة إكمال الاستبيان، والوقت من تنبيه الازدحام حتى التصرّف.' },
];

const phases = [
  { title: 'المرحلة 1', text: 'تذكرة QR، وتوقيع الكتب، وخريطة حية ثنائية الأبعاد بتنبيهات الازدحام، ولوحة التحكم الأساسية (الوحدات 01 و02 و05 و06).' },
  { title: 'المرحلة 2', text: 'نظام المكافآت (النقاط والتحدّيات والمكافآت) والتقييمات المصغّرة، مع وحدتي لوحة التحكم 03 و04.' },
  { title: 'المرحلة 3', text: 'التوجيه بالواقع المعزّز، ولوحات المتصدّرين، والاقتراحات المخصّصة.' },
];

const num = (index: number) => String(index + 1).padStart(2, '0');

type Shot = { src: string; w: number; h: number; alt: string };

/** A screen inside a phone frame. The screens were designed by the Product Designer on the team. */
function Device({ shot, className }: { shot: Shot; className?: string }) {
  return (
    <div className={`bf-device${className ? ` ${className}` : ''}`}>
      <Zoomable src={`${BASE}/${shot.src}`} alt={shot.alt} w={shot.w} h={shot.h} />
      <RtlTag/>
    </div>
  );
}

function Value({ visitor, organizer, kpi }: { visitor: string; organizer: string; kpi?: string }) {
  return (
    <dl className={`bf-value${kpi ? ' has-kpi' : ''}`} aria-label={kpi ? 'القيمة المضافة ومقياس النجاح' : 'القيمة المضافة'}>
      <div><dt><Users size={14} strokeWidth={2} aria-hidden="true" /> للزائر</dt><dd>{visitor}</dd></div>
      <div><dt><LayoutDashboard size={14} strokeWidth={2} aria-hidden="true" /> للمنظّم</dt><dd>{organizer}</dd></div>
      {kpi && <div className="is-kpi"><dt><Target size={14} strokeWidth={2} aria-hidden="true" /> مقياس النجاح</dt><dd>{kpi}</dd></div>}
    </dl>
  );
}

function FeatureHead({ index, id, title, lead, solves, badge, onDark }: { index: number; id: string; title: string; lead: string; solves: string; badge?: string; onDark?: boolean }) {
  return (
    <header className="bf-fhead">
      <span>الميزة {num(index)}</span>
      <h3 id={id}>{kash(title)}</h3>
      {badge && (onDark ? <ol className="bf-chips" aria-label="يصل في"><li>{badge}</li></ol> : <ul className="bf-jm-tags" aria-label="يصل في"><li>{badge}</li></ul>)}
      <p>{lead}</p>
      <p className="bf-solves">{solves}</p>
    </header>
  );
}

/* Smart Book Fair in two layers: the story stays open, the original sections fold under "المفهوم كاملًا". */

const mkToc = [
  ['context', 'السياق'],
  ['role', 'دوري'],
  ['decisions-key', 'القرارات'],
  ['measures', 'المقاييس'],
  ['outcome', 'النتيجة'],
  ['process', 'المفهوم كاملًا'],
];

type BfPin = { x: number; y: number; note: string };
type BfShot = { key: keyof typeof shots; label: string; top?: boolean; pin: BfPin };
type BfStage =
  | { kind: 'web'; label: string; src: string; alt: string; w: number; h: number; pins: BfPin[] }
  | { kind: 'pair'; shots: BfShot[] }
  | { kind: 'solo'; key: keyof typeof shots; label: string; top?: boolean; pins: BfPin[] };

/* Each decision with the problem it answers and the screens where it shows. */
const decStages: { solves: string; stage: BfStage }[] = [
  { solves: 'مرحلة الرحلة 01 · نقطة الدخول', stage: { kind: 'web', label: 'نقطة الدخول', src: 'entry-point.webp', w: 2000, h: 1125, alt: 'زائر يرفع هاتفه أمام جهاز مكتوب عليه «امسح هنا» بشاشة لمس، بجوار رفوف الكتب.', pins: [
    { x: 36, y: 50, note: 'عند الوصول يمسح الزائر رمز QR، فتبدأ التجربة الرقمية.' },
    { x: 61, y: 66, note: 'جهاز «امسح هنا» عند المدخل.' },
  ] } },
  { solves: compact[0].solves, stage: { kind: 'pair', shots: [
    { key: 'request', label: 'طلب توقيع', pin: { x: 48, y: 92, note: 'يحجز الزائر من التطبيق موعدًا محدّدًا لجلسة توقيع، ويستلم تذكرة رقمية.' } },
    { key: 'checkin', label: 'تسجيل الحضور في الموعد', pin: { x: 66, y: 54.6, note: 'العدّاد هو الوقت المتبقّي حتى يبدأ موعد الزائر، والرقم بجواره ترتيبه في تسجيل حضور المجموعة.' } },
  ] } },
  { solves: wayfinding.solves, stage: { kind: 'pair', shots: [
    { key: 'map', label: 'الخريطة الحية', pin: { x: 66, y: 79, note: 'تعرض الخريطة الحية الأجنحة بأعلامها، ومسارًا من مكان الزائر إلى الجناح المختار.' } },
    { key: 'ar', label: 'التوجيه بالواقع المعزّز · المرحلة 3', pin: { x: 16, y: 51.6, note: 'في المرحلة 3 يُضاف التوجيه بالواقع المعزّز: عرض من الكاميرا وأسهم على الأرض.' } },
  ] } },
  { solves: rewards.solves, stage: { kind: 'solo', key: 'home', label: 'الرئيسية · النقاط والمسابقات', top: true, pins: [
    { x: 95, y: 39, note: 'مستوى الزائر ومجموع نقاطه.' },
    { x: 50, y: 33.9, note: 'المسابقات في الشاشة الرئيسية، بجوار النقاط.' },
  ] } },
  { solves: compact[2].solves, stage: { kind: 'solo', key: 'survey', label: 'استبيان الخروج · المرحلة 2', top: true, pins: [
    { x: 9, y: 28, note: 'تقييم بالنجوم للفعاليات، وخياران سريعان، وملاحظة اختيارية، كلها في شاشة واحدة.' },
    { x: 9, y: 75, note: 'نقاط إضافية لإكمال الاستبيان، تُضاف إلى رصيد الزائر.' },
  ] } },
];

const fold = [
  { id: 'fp-overview', label: 'نظرة عامة، والسياق، والأهداف', meta: 'الطلب · 4 أهداف · هدف ثانوي للولاء' },
  { id: 'fp-start', label: 'نقطة البداية: المنافسون والمصادر والافتراضات', meta: '5 تطبيقات × 6 قدرات · 3 مصادر عامة · 5 افتراضات تحتاج إلى تحقّق' },
  { id: 'fp-journey', label: 'جولة إرشادية، ورحلة الزائر، ومسار المستخدم', meta: 'جولة إرشادية · رحلة من 4 مراحل · مسار التوقيع في 8 خطوات' },
  { id: 'fp-features', label: 'الميزات الخمس بالتفصيل', meta: 'لكل ميزة شاشاتها، وقيمتها للزائر والمنظّم، ومقياسها' },
  { id: 'fp-dashboard', label: 'لوحة التحكم', meta: '6 وحدات، تغذّي كلًّا منها ميزة' },
  { id: 'fp-phasing', label: 'المراحل', meta: '3 مراحل، من تذكرة QR إلى التوجيه بالواقع المعزّز' },
  { id: 'fp-risks', label: 'المخاطر والأسئلة المفتوحة', meta: '7 أمور قد تسوء، ولكلٍّ منها حل' },
];

function BookFairCase({ onBack }: { onBack: () => void }) {
  const riskFold = useFoldList('bf-risk');
  const [view, setView] = useState<'journey' | 'flow'>('journey');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const setFold = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));
  const allOpen = fold.every((f) => open[f.id]);
  const reveal = (id: string) => {
    setFold(id, true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById(id)?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible', 'in', 'revealed'));
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }));
  };
  const More = ({ to, children }: { to: string; children: string }) => (
    <button type="button" className="stc-more mk-more" onClick={() => reveal(to)} data-magnetic>{children} <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" /></button>
  );
  const mkMeta = meta.filter((m) => ['Year', 'Role', 'Team', 'Status'].includes(m.label));
  const phone = (key: keyof typeof shots, top: boolean | undefined, pins: BfPin[], start: number) => {
    const s = shots[key];
    return (
      <div className={`mk-frame${top ? ' is-top' : ''}`}>
        <img src={`${BASE}/${s.src}`} alt={s.alt} width={s.w} height={s.h} loading="lazy" />
        {pins.map((p, i) => <span key={p.note} className="mk-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">{start + i}</span>)}
      </div>
    );
  };
  return (
    <article className="cs bf mk" aria-labelledby="bf-title">
      <header className="cs-hero">
        <p className="eyebrow">تصميم التجربة · تجربة الزائر الرقمية · الفعاليات الثقافية</p>
        <h1 id="bf-title">Smart Book Fair</h1>
        <p className="case-subtitle">مفهوم متكامل لتجربة الزائر الرقمية، من أولها إلى آخرها.</p>
        <p className="cs-lead">لهيئة الأدب والنشر والترجمة، رسمتُ كيف يتنقّل الزائر في المعرض، من مسح رمز QR عند المدخل حتى استبيان الخروج، وكيف يدير المنظّمون الحشود والمكافآت من لوحة تحكم واحدة.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta">
          {mkMeta.map((item) => <div key={item.label}><dt>{({ Year: 'السنة', Role: 'الدور', Team: 'الفريق', Scope: 'النطاق', Status: 'الحالة', Project: 'المشروع' } as Record<string, string>)[item.label] ?? item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="book-fair"/>
        <dl className="mk-tldr" aria-label="باختصار">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="في هذه الدراسة">
          {mkToc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">تُقرأ القصة في نحو 5 دقائق، والمفهوم كاملًا مطويّ في آخر الصفحة.</p>
      </header>

      <section className="cs-section" id="context" aria-labelledby="bf-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · السياق</span>
          <h2 id="bf-context">أربع مشكلات، <em>وتجربة واحدة للزائر</em></h2>
          <div className="mk-head-aside">
            <p>مفهوم طوّرته لهيئة الأدب والنشر والترجمة وسلّمته في مايو 2025. كان الهدف أن تجتمع الهيئة على تجربة زائر واحدة متكاملة قبل أي تصميم تفصيلي أو بناء.</p>
            <p className="mk-small">تبدأ التجربة بمسح رمز QR عند المدخل، وتستمر حتى استبيان الخروج.</p>
          </div>
        </header>
        <ol className="mk-probs" data-reveal>
          {challenges.map((item, index) => (
            <li key={item.title}>
              <span className="bf-ico" aria-hidden="true"><item.icon size={22} strokeWidth={1.6} /></span>
              <b>{num(index)}</b>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <p className="mk-obj"><small>الهدف</small>{item.objective}</p>
            </li>
          ))}
        </ol>
        <div className="mk-foot" data-reveal>
          <p>خيط واحد يجمع المفهوم: لكل مشكلة هدف، وميزة تعالجها، ومقياس لنجاحها.</p>
          <More to="fp-start">عرض ما هو موجود اليوم</More>
        </div>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="bf-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · دوري</span>
          <h2 id="bf-role">استراتيجية التجربة، <em>من أولها إلى آخرها</em></h2>
          <div className="mk-head-aside">
            <p>وضعتُ استراتيجية التجربة، ورحلة الزائر بمراحلها الأربع، ومجموعة الميزات، ووحدات لوحة التحكم الست. وتقسيم المراحل توصيتي، ولم يكن في الطلب الأصلي.</p>
            <p className="mk-small">صمّم واجهات الشاشات مصمّم المنتجات في الفريق.</p>
            <More to="fp-journey">عرض رحلة الزائر</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="من الرحلة إلى المراحل">
          {[['4', 'مراحل الرحلة', 'من مسح الرمز إلى استبيان الخروج'], ['5', 'الميزات الأساسية', 'لكلٍّ منها مقياس'], ['6', 'وحدات لوحة التحكم', 'تغذّيها الميزات'], ['3', 'مراحل', 'توصيتي']].map(([n, l, sub]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{sub}</small></li>
          ))}
        </ol>
        <BookFairFan />
      </section>

      <section className="cs-section mk-decs" id="decisions-key" aria-labelledby="bf-decs">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · القرارات الأساسية</span>
          <h2 id="bf-decs">خمسة قرارات، <em>وثمن كل قرار</em></h2>
          <div className="mk-head-aside">
            <p>لكل قرار ثمن مذكور معه، والشاشات تُظهر أين استقرّ كل قرار.</p>
            <More to="fp-features">عرض الميزات الخمس بالتفصيل</More>
          </div>
        </header>
        <ol className="mk-dec">
          {decisions.map((item, index) => {
            const { solves, stage } = decStages[index];
            return (
              <li key={item.title} className={`mk-find${index % 2 ? ' is-flip' : ''}`}>
                <div className="mk-dec-txt" data-reveal>
                  <span className="mk-dec-n">{num(index)}</span>
                  <h3>{item.title}</h3>
                  <p className="mk-tags"><span>{solves}</span></p>
                  <p className="mk-we">{item.text}</p>
                  <dl className="mk-why"><div><dt>الثمن</dt><dd>{item.tradeoff}</dd></div></dl>
                </div>
                {stage.kind === 'web' && (
                  <div className="mk-stage is-one" data-reveal>
                    <figure>
                      <figcaption className="mk-shot-label">{stage.label}</figcaption>
                      <div className="mk-frame is-web">
                        <img src={`${BASE}/${stage.src}`} alt={stage.alt} width={stage.w} height={stage.h} loading="lazy" />
                        {stage.pins.map((p, i) => <span key={p.note} className="mk-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">{i + 1}</span>)}
                      </div>
                      <ol className="mk-pin-notes">{stage.pins.map((p, i) => <li key={p.note}><b aria-hidden="true">{i + 1}</b>{p.note}</li>)}</ol>
                    </figure>
                  </div>
                )}
                {stage.kind === 'pair' && (
                  <div className="mk-stage is-phone" data-reveal>
                    {stage.shots.map((shot, si) => (
                      <figure key={shot.key}>
                        <figcaption className="mk-shot-label">{shot.label}</figcaption>
                        {phone(shot.key, shot.top, [shot.pin], si + 1)}
                        <p className="mk-shot-note"><b aria-hidden="true">{si + 1}</b>{shot.pin.note}</p>
                      </figure>
                    ))}
                  </div>
                )}
                {stage.kind === 'solo' && (
                  <div className="mk-stage is-phone is-solo" data-reveal>
                    <figure>
                      <figcaption className="mk-shot-label">{stage.label}</figcaption>
                      {phone(stage.key, stage.top, stage.pins, 1)}
                    </figure>
                    <ol className="mk-pin-notes">{stage.pins.map((p, i) => <li key={p.note}><b aria-hidden="true">{i + 1}</b>{p.note}</li>)}</ol>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="cs-section" id="measures" aria-labelledby="bf-measures">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · المقاييس</span>
          <h2 id="bf-measures">أربع مشكلات، <em>أربع مجموعات من المقاييس</em></h2>
          <div className="mk-head-aside">
            <p>تتابع لوحة التحكم التجربة كلها لحظيًا، فيتّخذ فريق إدارة المعرض قرارات سريعة مبنية على بيانات حقيقية.</p>
            <p className="mk-small">المقاييس مقترحة، ولا تُحدَّد أهداف قبل قياس خط أساس في الموقع.</p>
            <More to="fp-dashboard">عرض وحدات لوحة التحكم الست</More>
          </div>
        </header>
        <figure className="bf-dash mk-dash" data-reveal>
          <Zoomable src={`${BASE}/dashboard.webp`} alt="لوحة التحكم: أربعة أرقام ملخّصة بخطوط اتجاه، فوق مخطط أرض المعرض، مع خريطة حرارية تُبرز المناطق المزدحمة بالأحمر والأصفر" w={2000} h={1203} />
          <RtlTag/>
        </figure>
        <div className="bf-matrix-scroll bf-table-wrap" data-reveal>
          <table className="bf-table is-three">
            <caption className="sr-only">كل مشكلة، والميزة التي تعالجها، والمقياس المقترح</caption>
            <thead><tr><th scope="col">المشكلة</th><th scope="col">الميزة</th><th scope="col">المقياس المقترح</th></tr></thead>
            <tbody>
              {measures.map((row) => (
                <tr key={row.problem}>
                  <th scope="row">{row.problem}</th>
                  <td data-label="الميزة">{row.feature}</td>
                  <td data-label="المقياس المقترح">{row.kpi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · النتيجة</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">أين يقف المشروع</span>
          <p>سُلّم إلى الهيئة في مايو 2025 مفهومًا متكاملًا: رحلة زائر من أربع مراحل، وخمس ميزات، ولوحة تحكم، وخطة على مراحل، جاهزًا للانتقال إلى التصميم التفصيلي. ولم يُختبر مع الزوّار بعد. وأول ما أقترحه: التحقّق في الموقع من أخطر الافتراضات، بدءًا بطوابير التوقيع والدخول، قبل أي بناء.</p>
          <p className="fid-gap">ما زال خارج هذه الدراسة: اختبار قابلية الاستخدام، ونسخة إنجليزية من الشاشات من اليسار إلى اليمين، ومسارات الموافقة، وجانب المؤلف في تجربة التوقيع.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">الخطوة التالية</span>
          <p>إدارة الحشود والمكافآت تنجح نظامًا واحدًا، لا ميزتين منفصلتين: فكل مكافأة طريقة لتحريك الناس أيضًا. وفي المشروع القادم، سأبني المفهوم على يوم من الملاحظة الميدانية في معرض قبل أن أعرضه.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="bf-process">
        <header className="section-head">
          <span className="eyebrow">المفهوم كاملًا</span>
          <h2 id="bf-process">المفهوم كاملًا، <em>كما سُلّم</em></h2>
          <p>تفاصيل المفهوم كلها هنا، كما سُلّمت. افتح ما تريد مراجعته.</p>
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
              {f.id === 'fp-overview' && (<>
                <p className="bf-overview-text">أدوات رقمية تسهّل على الزائر الوصول والتنقّل والتفاعل مع المعرض، وفيها المكافآت وإدارة الحشود. تبدأ التجربة بمسح رمز QR عند المدخل، وتستمر حتى استبيان الخروج.</p>
                <h3 className="bf-sub">السياق</h3>
                <p className="bf-context">مفهوم طوّرته لهيئة الأدب والنشر والترجمة وسلّمته في مايو 2025. كان الهدف أن تجتمع الهيئة على تجربة زائر واحدة متكاملة قبل أي تصميم تفصيلي أو بناء. وتقسيم المراحل توصيتي، ولم يكن في الطلب الأصلي.</p>
                <h3 className="bf-sub">أربعة أهداف</h3>
                <ol className="bf-objectives is-four">
                  {objectives.map((item, index) => (
                    <li key={item.title} data-reveal>
                      <span className="bf-ico" aria-hidden="true"><item.icon size={22} strokeWidth={1.6} /></span>
                      <b>{num(index)}</b>
                      <h4>{item.title}</h4>
                      <p>{item.text}</p>
                    </li>
                  ))}
                </ol>
                <p className="bf-note"><HeartHandshake size={16} strokeWidth={1.8} aria-hidden="true" /><span>هدف ثانوي، هو تعزيز الولاء للمعارض، مرتبط بنقطة تواصل واحدة فقط: العروض عند الخروج، مثل خصومات المعرض القادم أو عروض المكتبات الشريكة.</span></p>
              </>)}
              {f.id === 'fp-start' && (<>
                <h3 className="bf-sub bf-sub-first">تحليل المنافسين: خمسة تطبيقات للفعاليات والمعارض</h3>
                <p className="bf-insight"><Lightbulb size={18} strokeWidth={1.8} aria-hidden="true" /><span>لا توجد منصة واحدة تغطي القدرات الست كلها. تطبيقات الفعاليات مثل Whova وPheedLoop وCvent تغطي الخريطة الحية والمكافآت والحجز والاستبيانات، لكن أيًّا منها لا يقدّم التوجيه بالواقع المعزّز، وإدارة الحشود فيها جزئية في أحسن الأحوال. ويغطي Navigine التنقّل داخل المباني، لا جانب الفعاليات. أما Smart Book Fair فيجمع القدرات الست في تجربة واحدة صُمّمت لمعارض الكتب، ويصل الواقع المعزّز في المرحلة 3.</span></p>
                <SeeAll label="عرض المقارنة كاملة">
                  <p className="bf-scroll-hint" id="bf-matrix-hint">اسحب أفقيًا لترى القدرات الست.</p>
                  <div className="bf-matrix-scroll" role="region" aria-label="مقارنة ميزات المنافسين، تُمرَّر أفقيًا على الشاشات الصغيرة" aria-describedby="bf-matrix-hint" tabIndex={0}>
                    <table className="bf-matrix">
                      <caption className="sr-only">مقارنة ست قدرات في خمسة تطبيقات للفعاليات والمعارض وفي Smart Book Fair</caption>
                      <thead>
                        <tr><th scope="col">التطبيق</th>{capabilities.map((name) => <th key={name} scope="col">{name}</th>)}</tr>
                      </thead>
                      <tbody>
                        {matrix.map((row) => (
                          <tr key={row.app} className={row.ours ? 'is-ours' : undefined}>
                            <th scope="row"><b>{row.app}</b><small>{row.kind}</small></th>
                            {row.cells.map(([mark, note], ci) => (
                              <td key={capabilities[ci]} data-label={capabilities[ci]}>
                                <span className={`bf-m is-${mark}`}>
                                  {mark === 'yes' ? <Check size={15} strokeWidth={2.6} aria-hidden="true" /> : mark === 'no' ? <X size={15} strokeWidth={2.6} aria-hidden="true" /> : <Minus size={15} strokeWidth={2.6} aria-hidden="true" />}
                                  <span className={note || mark === 'partial' ? undefined : 'sr-only'}>{note ?? (mark === 'yes' ? 'نعم' : mark === 'no' ? 'لا' : 'جزئيًا')}</span>
                                </span>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <small className="bf-compact-note">مقارنة الميزات كما في مايو 2025، من المواقع العامة لكل منتج.</small>
                </SeeAll>
                <h3 className="bf-sub">مصادر عامة</h3>
                <ol className="bf-research">
                  {research.map((item, index) => (
                    <li key={item.source} data-reveal>
                      <span>{num(index)}</span>
                      <p>{item.text}</p>
                      <a href={item.href} target="_blank" rel="noopener noreferrer">المصدر: {item.source}<span className="sr-only"> (يُفتح في تبويب جديد)</span> <ArrowUpLeft size={13} strokeWidth={1.8} aria-hidden="true" /></a>
                    </li>
                  ))}
                </ol>
                <h3 className="bf-sub">الافتراضات، وكيف أتحقّق منها</h3>
                <div className="bf-matrix-scroll bf-table-wrap">
                  <table className="bf-table">
                    <caption className="sr-only">خمسة افتراضات يقوم عليها المفهوم، وطريقة التحقّق من كلٍّ منها</caption>
                    <thead><tr><th scope="col">الافتراض</th><th scope="col">كيف أتحقّق منه</th></tr></thead>
                    <tbody>
                      {assumptions.map((row) => (
                        <tr key={row.assumption}><th scope="row">{row.assumption}</th><td data-label="كيف أتحقّق منه">{row.test}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>)}
              {f.id === 'fp-journey' && open[f.id] && (<>
                <CaseJourney project="book-fair"/>
                <p className="cs-muted">تعرض الرحلة المفهوم كاملًا في مراحله الثلاث، والميزات التي تأتي لاحقًا معلَّمة بمرحلتها.</p>
                <div className="bf-seg" role="group" aria-label="عرض الرحلة">
                  <button type="button" aria-pressed={view === 'journey'} aria-controls="bf-view-journey" onClick={() => setView('journey')} data-magnetic>خريطة الرحلة</button>
                  <button type="button" aria-pressed={view === 'flow'} aria-controls="bf-view-flow" onClick={() => setView('flow')} data-magnetic>مسار المستخدم: حجز جلسة توقيع</button>
                </div>
                <div id="bf-view-journey" hidden={view !== 'journey'}>
                  <div className="bf-jm-scroll" role="region" aria-label="خريطة رحلة الزائر، تُمرَّر أفقيًا على الشاشات الصغيرة" tabIndex={0}>
                    <div className="bf-jm" role="table" aria-label="خريطة رحلة الزائر: أربع مراحل من مسح الرمز إلى الخروج">
                      <div className="bf-jm-row" role="row">
                        <div className="bf-jm-label" role="columnheader">المرحلة</div>
                        {journey.map((stage, index) => (
                          <div key={stage.title} className={`bf-jm-cell bf-jm-stage is-s${index + 1}`} role="columnheader">
                            <span className="bf-jm-ico" aria-hidden="true"><stage.icon size={20} strokeWidth={1.7} /></span>
                            <small>{stageNo(index)} · {stage.tag}</small>
                            <h3>{stage.title}</h3>
                          </div>
                        ))}
                      </div>
                      <div className="bf-jm-row" role="row">
                        <div className="bf-jm-label" role="rowheader">الزائر</div>
                        {journey.map((stage) => <div key={stage.title} className="bf-jm-cell" role="cell"><ul>{stage.does.map((item) => <li key={item}>{item}</li>)}</ul></div>)}
                      </div>
                      <div className="bf-jm-row" role="row">
                        <div className="bf-jm-label" role="rowheader">التطبيق</div>
                        {journey.map((stage) => <div key={stage.title} className="bf-jm-cell" role="cell"><ul>{stage.app.map((item) => <li key={item}>{item}</li>)}</ul></div>)}
                      </div>
                      <div className="bf-jm-row" role="row">
                        <div className="bf-jm-label" role="rowheader">نقاط التواصل</div>
                        {journey.map((stage) => <div key={stage.title} className="bf-jm-cell" role="cell"><ul className="bf-jm-tags">{stage.touchpoints.map((item) => <li key={item}>{item}</li>)}</ul></div>)}
                      </div>
                      <div className="bf-jm-row" role="row">
                        <div className="bf-jm-label" role="rowheader">النقاط والمكافآت</div>
                        {journey.map((stage) => <div key={stage.title} className="bf-jm-cell is-points" role="cell"><p>{stage.points}</p></div>)}
                      </div>
                      <div className="bf-jm-row" role="row">
                        <div className="bf-jm-label" role="rowheader">للمنظّم</div>
                        {journey.map((stage) => <div key={stage.title} className="bf-jm-cell is-org" role="cell"><p>{stage.organizer}</p></div>)}
                      </div>
                    </div>
                  </div>
                  <ol className="bf-jm-cards">
                    {journey.map((stage, index) => (
                      <li key={stage.title} className={`is-s${index + 1}`}>
                        <div className="bf-jm-cardhead"><span className="bf-jm-ico" aria-hidden="true"><stage.icon size={20} strokeWidth={1.7} /></span><div><small>{stageNo(index)} · {stage.tag}</small><h3>{stage.title}</h3></div></div>
                        <dl>
                          <div><dt>الزائر</dt><dd><ul>{stage.does.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>
                          <div><dt>التطبيق</dt><dd><ul>{stage.app.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>
                          <div><dt>نقاط التواصل</dt><dd>{stage.touchpoints.join(' · ')}</dd></div>
                          <div><dt>النقاط والمكافآت</dt><dd>{stage.points}</dd></div>
                          <div><dt>للمنظّم</dt><dd>{stage.organizer}</dd></div>
                        </dl>
                      </li>
                    ))}
                  </ol>
                </div>
                <div id="bf-view-flow" hidden={view !== 'flow'}>
                  <div className="bf-phases-scroll" role="region" aria-label="مسار المستخدم لحجز جلسة توقيع، يُمرَّر أفقيًا على الشاشات الصغيرة" tabIndex={0}>
                    <ol className="bf-phases">
                      {flowPhases.map((phase, p) => (
                        <li key={phase.phase} className={`is-s${p + 1}`}>
                          <span className="bf-phase-name">{p + 1} · {phase.phase}</span>
                          <ol>
                            {phase.steps.map((step, si) => (
                              <li key={step.title}>
                                <span className="bf-step-ico" aria-hidden="true"><step.icon size={24} strokeWidth={1.7} /></span>
                                <small>Step {p * 2 + si + 1}</small>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                              </li>
                            ))}
                          </ol>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <p className="bf-insight"><Lightbulb size={18} strokeWidth={1.8} aria-hidden="true" /><span>مسار واحد يربط أربعة أجزاء من المفهوم: توقيع الكتب، والخريطة الحية، ونظام المكافآت، والتقييمات المصغّرة. وهذا ما يجعل التجربة نظامًا واحدًا، لا ميزات متفرّقة.</span></p>
                </div>
              </>)}
              {f.id === 'fp-features' && (<>
                <article className="bf-vr" aria-labelledby="bf-f-ar">
                  <div className="bf-vr-text">
                    <FeatureHead index={0} id="bf-f-ar" title="الخريطة الحية والتوجيه بالواقع المعزّز" lead="مسح واحد يفتح مسارًا موجّهًا إلى أول جناح." solves={wayfinding.solves} badge="الخريطة: المرحلة 1 · الواقع المعزّز: المرحلة 3" onDark />
                    <div className="bf-vr-pair">
                      <div><h4>المشكلة</h4><p>{wayfinding.problem}</p></div>
                      <div><h4>الحل</h4><p>{wayfinding.solution}</p><ul>{wayfinding.can.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    </div>
                    <ol className="bf-chips" aria-label="خطوات الوصول إلى دار نشر">
                      {wayfinding.steps.map((step, si) => <li key={step}><b>{si + 1}</b>{step}</li>)}
                    </ol>
                  </div>
                  <Device shot={shots.ar} className="is-hero" />
                </article>
                <Value visitor={wayfinding.visitor} organizer={wayfinding.organizer} kpi={wayfinding.kpi} />
                <article className="bf-game" aria-labelledby="bf-f-game">
                  <div>
                    <FeatureHead index={1} id="bf-f-game" title="نظام المكافآت" lead="نقاط وتحدّيات ومكافآت تجعل الزائر مشاركًا." solves={rewards.solves} badge="المرحلة 2" />
                    <ul className="bf-game-grid">
                      {rewards.cards.map((card) => (
                        <li key={card.title}><span className="bf-ico" aria-hidden="true"><card.icon size={20} strokeWidth={1.6} /></span><h4>{card.title}</h4><p>{card.text}</p></li>
                      ))}
                    </ul>
                    <p className="bf-note"><Star size={16} strokeWidth={1.8} aria-hidden="true" /> {rewards.later}</p>
                  </div>
                  <Device shot={shots.home} className="is-tall" />
                </article>
                <Value visitor={rewards.visitor} organizer={rewards.organizer} kpi={rewards.kpi} />
                <ul className="bf-compact">
                  {compact.map((item, index) => (
                    <li key={item.id} data-reveal>
                      <div className={`bf-compact-shots${item.shots.length > 1 ? ' has-two' : ''}`}>
                        {item.shots.map((key) => <Device key={key} shot={shots[key]} />)}
                      </div>
                      <div className="bf-compact-body">
                        <span className="bf-compact-no">الميزة {num(index + 2)}</span>
                        <h3><item.icon size={20} strokeWidth={1.7} aria-hidden="true" /> {item.title}</h3>
                        {item.badge && <ul className="bf-jm-tags" aria-label="يصل في"><li>{item.badge}</li></ul>}
                        <p className="bf-solves">{item.solves}</p>
                        <p>{item.text}</p>
                        <ul className="bf-tags" aria-label="القيمة المضافة ومقياس النجاح">
                          <li><b>الزائر</b>{item.visitor}</li>
                          <li className="is-org"><b>المنظّم</b>{item.organizer}</li>
                          <li className="is-kpi"><b>المقياس</b>{item.kpi}</li>
                        </ul>
                        {item.note && <small className="bf-compact-note">{item.note}</small>}
                      </div>
                    </li>
                  ))}
                </ul>
                <figure className="bf-entry">
                  <Zoomable src={`${BASE}/entry-point.webp`} alt='زائر يرفع هاتفه أمام جهاز مكتوب عليه «امسح هنا» بشاشة لمس، بجوار رفوف الكتب. وعلى الجدار شعارا هيئة الأدب والنشر والترجمة ومعرض الرياض الدولي للكتاب.' w={2000} h={1125} />
                  <figcaption><QrCode size={16} strokeWidth={1.8} aria-hidden="true" /> نقطة الدخول: عند الوصول يمسح الزائر رمز QR، فتبدأ التجربة الرقمية.</figcaption>
                </figure>
              </>)}
              {f.id === 'fp-dashboard' && (<>
                <p className="bf-context">تمكين فريق إدارة المعرض من متابعة كل تفاصيل التجربة الرقمية لحظيًا، واتّخاذ قرارات سريعة مبنية على بيانات حقيقية تحسّن التنظيم والتفاعل.</p>
                <ol className="bf-modules">
                  {dashboard.map((item, index) => (
                    <li key={item.title} data-reveal>
                      <span>{num(index)}</span>
                      <h3>{item.title}</h3>
                      <p className="bf-feeds">{item.feeds}</p>
                      {item.lead && <p>{item.lead}</p>}
                      <ul>{item.items.map((text) => <li key={text}>{text}</li>)}</ul>
                    </li>
                  ))}
                </ol>
                <Value visitor="لا يراها الزائر مباشرة، لكن أثرها عليه كبير: تنظيم أفضل، واستجابة أسرع، وتجربة أكثر سلاسة." organizer="واجهة واحدة لمتابعة كل شيء: أعداد الزوّار، ونقاط الازدحام، ومستوى التفاعل، والتقييمات وغيرها، فيتّخذ فريق التنظيم قرارات سريعة ويحسّن الأداء لحظيًا." />
              </>)}
              {f.id === 'fp-phasing' && (
                <ol className="bf-next">
                  {phases.map((item, index) => (
                    <li key={item.title} data-reveal><span>{index + 1}</span><div><h3>{item.title}</h3><p>{item.text}</p></div></li>
                  ))}
                </ol>
              )}
              {f.id === 'fp-risks' && (
                <ol className="bf-next">
                  {risks.map((item, index) => (
                    <li key={item.title} data-reveal>
                      <span>{num(index)}</span>
                      <div>
                        {riskFold.head(index, item.title)}
                        <div {...riskFold.body(index)}><p>{item.text}</p></div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow">Smart Book Fair · تجربة الزائر الرقمية</span>
        <h2 data-reveal>من مسح رمز QR <em>إلى معرض تُدار حركته.</em></h2>
        <p data-reveal>تجربة واحدة توجّه الزائر، وتعطي المنظّمين صورة حية عن المعرض.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" /> العودة إلى الأعمال</button>
          <a className="btn btn-line" href="#contact" data-magnetic>تواصل معي <ArrowUpLeft size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">مفهوم لم يُختبر مع الزوّار بعد، وهو عمل في تصميم التجربة. صمّم شاشات التطبيق ولوحة التحكم مصمّم المنتجات في الفريق، عدا شاشة استبيان الخروج التي رُسمت لهذه الدراسة، ووسمًا واحدًا في شاشة تسجيل الحضور عُدّل ليطابق المفهوم. واسم هيئة الأدب والنشر والترجمة وشعارها ملك لأصحابهما.</p>
      </section>
    </article>
  );
}

export default BookFairCase;
