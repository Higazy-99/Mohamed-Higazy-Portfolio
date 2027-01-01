// the styles come with the English case, which is always loaded
import CaseCover from './CaseCover';
import { SeeAll } from './SeeAll';
import { CaseSummary, useFoldList } from './MobileCase';
import CaseJourney from './CaseJourney';
import FanIdRoute from './FanIdRoute';
import { ArrowRight, ArrowUpLeft, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Zoomable } from './CaseStudy';
import { kash } from './lang';

/* UX case study: Fan-ID for the AFC Asian Cup 2027. UX work up to the proof of concept; the UI was designed by a Product Designer. */

const BASE = '/case/fan-id';

const meta = [
  { label: 'المشروع', value: 'منصة Fan-ID لكأس آسيا 2027' },
  { label: 'السنة', value: '2025' },
  { label: 'الدور', value: 'مصمّم تجربة المستخدم' },
  { label: 'النطاق', value: 'مقارنة معيارية، وخريطة رحلة، ومبادئ لتجربة المستخدم' },
  { label: 'الفريق', value: 'مع مصمّم منتجات (الواجهات)' },
  { label: 'الأدوات', value: 'Figma وFigJam وMiro' },
  { label: 'الحالة', value: 'سُلّم، ولم يُختبر بعد' },
];

const summary = [
  { label: 'المشكلة', text: "من المطار إلى الفندق ومنطقة المشجّعين والمترو وبوابة الملعب، يحتاج المشجّع إلى هوية واحدة تعمل في كل محطة." },
  { label: 'ما قمتُ به', text: "المقارنة بالبطولات السابقة، ورحلة المشجّع في ثماني مراحل، ومبادئ التجربة. أما الواجهات فمن تصميم مصمّم المنتجات." },
  { label: 'النتيجة', text: "سُلّم نموذجًا لإثبات المفهوم، ولم يُجرَّب مع مشجّعين بعد." },
];

const stats = [
  { value: '4', label: 'بطولات في المقارنة' },
  { value: '14', label: 'معايير المقارنة' },
  { value: '8', label: 'مراحل الرحلة' },
  { value: '5', label: 'مبادئ تجربة المستخدم' },
  { value: '12', label: 'شاشات إثبات المفهوم' },
];

const persona = {
  goals: [
    { text: 'شراء التذاكر والتسجيل في Fan-ID من مكان واحد.', ref: 'المرحلة 01' },
    { text: 'إنهاء إجراءات الجوازات ودخول الملعب بسرعة.', ref: 'المرحلتان 02 و06' },
    { text: 'التخطيط لأيام المباريات ومتابعة كل تغيير.', ref: 'المرحلة 04' },
    { text: 'الاستمتاع بالأجواء، ثم مشاركة الرأي.', ref: 'المرحلتان 05 و08' },
  ],
  needs: [
    { text: 'تحقّق سريع وآمن من الهوية.', ref: 'المعيار 03' },
    { text: 'واجهة متعدّدة اللغات ومتاحة للجميع.', ref: 'المعيار 05' },
    { text: 'معلومات واضحة ولحظية.', ref: 'المعيار 07' },
    { text: 'اطمئنان على البيانات الشخصية.', ref: 'المعيار 08' },
  ],
  frustrations: [
    { text: 'تأخّر التأشيرات والرحلات', ref: 'المرحلة 01' },
    { text: 'طوابير طويلة', ref: 'المرحلتان 02 و05' },
    { text: 'حواجز اللغة', ref: 'المرحلة 02' },
    { text: 'تعقيد القوائم وكثرة المعلومات', ref: 'المرحلة 04' },
    { text: 'أعطال التطبيق وضعف الاتصال', ref: 'المراحل 04 إلى 07' },
  ],
};

const toc = [
  ['context', 'السياق'],
  ['approach', 'البحث'],
  ['criteria', 'المعايير'],
  ['standards', 'الإرشادات'],
  ['persona', 'شخصية المستخدم'],
  ['journey', 'الرحلة'],
  ['principles', 'المبادئ'],
  ['decisions', 'القرارات'],
  ['poc', 'إثبات المفهوم'],
];

const facts = [
  { label: 'العميل', text: 'اللجنة المنظمة المحلية لكأس آسيا 2027.' },
  { label: 'المنصة', text: 'هوية Fan-ID واحدة لكأس آسيا تحت 23 عامًا 2026 وكأس آسيا 2027: تطبيق جوال، وموقع إلكتروني، ونظاما CRM وCMS، مع ربط بأنظمة التذاكر والتأشيرات والهوية الحكومية.' },
  { label: 'الهدف', text: 'نظام آمن وقابل للتوسّع يتمحور حول المشجّع، يحسّن رحلته، ويسهّل دخوله، ويدعم تجربة أكثر خصوصية له، بما يتوافق مع رؤية السعودية 2030.' },
  { label: 'القيود', text: 'نظام تصميم جديد يتبع الهوية البصرية للجنة المنظمة المحلية وشركائها (وزارة الرياضة وهيئة الحكومة الرقمية)، ومعايير الهيئة للخدمات الرقمية المصمّمة للجوال أولًا.' },
  { label: 'دوري', text: 'مصمّم تجربة المستخدم. بنيتُ أساس البحث، ورسمتُ رحلة المشجّع، وتابعتُ عملية التصميم حتى تسليم نموذج إثبات المفهوم. وصمّم الواجهات مصمّم المنتجات.' },
];

const steps = [
  { title: 'مراجعة دراسات الحالة', text: 'أربع بطولات حديثة بأنظمة هوية رقمية أو ورقية للمشجّعين.' },
  { title: 'تحديد المعايير', text: 'مصفوفة مقارنة من 14 معيارًا، مبنية على متطلبات المنصة.' },
  { title: 'المقارنة', text: 'لكل معيار: أفضل ممارسة رُصدت، ومدى صلتها بـ Fan-ID.' },
  { title: 'رسم الرحلة', text: 'ثماني مراحل، من قبل الوصول حتى الولاء بعد البطولة.' },
  { title: 'وضع المبادئ', text: 'خمسة مبادئ لتجربة المستخدم في منصة عالية الأمان وواسعة النطاق.' },
  { title: 'إثبات المفهوم', text: 'سُلّم نموذجًا لإثبات المفهوم، وصمّم الواجهات مصمّم المنتجات.' },
];

const benchmarks = [
  {
    year: '2018',
    title: 'كأس العالم 2018، روسيا',
    img: { src: 'russia-2018.webp', w: 1099, h: 853, alt: 'بطاقة Fan ID لكأس العالم 2018 من الأمام والخلف: بطاقة مغلّفة عليها صورة وبيانات شخصية ورمز شريطي' },
    about: 'قدّم كأس العالم 2018 بطاقة Fan ID، وهي بطاقة هوية مغلّفة وإلزامية تحمل البيانات الشخصية وصورة ورمزًا شريطيًا بتقنية RFID.',
    source: { href: 'https://web.archive.org/web/20191017080514/https://info.viselio.com/visa-vs-fan-id-apply/', label: 'info.viselio.com (نسخة مؤرشفة)' },
    learnings: [
      { label: 'بطاقة واحدة لخدمات كثيرة', text: 'قدّم المشجّعون طلباتهم عبر الإنترنت برقم التذكرة، فمنحتهم بطاقة Fan ID دخول البلاد دون تأشيرة، ودخول الملاعب، وقطارات مجانية بين المدن المستضيفة.' },
      { label: 'إتاحة الوصول', text: 'جهود لخدمة المشجّعين من ذوي الإعاقة، وتواصل بلغات متعدّدة.' },
    ],
  },
  {
    year: '2020',
    title: 'يورو 2020، بطاقة Fan ID (روسيا)',
    img: { src: 'euro-2020.webp', w: 1079, h: 801, alt: 'بطاقة Fan ID لبطولة يورو 2020 في سانت بطرسبرغ، عليها صورة واسم ورسم للملعب' },
    about: 'بُني نظام Fan ID على تجربة كأس العالم 2018، ووُسّع ليدعم إجراءات كوفيد-19 الصحية، بالتحقّق من الحالة الصحية وتتبّع المخالطين.',
    learnings: [
      { label: 'Fan-ID والتذاكر', text: 'دعم لغات متعدّدة وواجهات بسيطة تقلّل العوائق عند التسجيل.' },
      { label: 'الاستدامة', text: 'شُجّع استخدام النقل العام والمشترك لتقليل الأثر البيئي.' },
    ],
  },
  {
    year: '2022',
    title: 'كأس العالم 2022، قطر',
    img: { src: 'qatar-2022.webp', w: 969, h: 685, alt: 'تصريح الدخول «هيّا» لكأس العالم 2022، في التطبيق وبصيغة PDF' },
    about: 'قدّم كأس العالم 2022 بطاقة «هيّا»، وهي هوية رقمية إلزامية للمشجّعين جمعت تصريح دخول قطر ودخول الملاعب لحاملي التذاكر، لأكثر من مليون مشجّع. ومنحت أيضًا استخدامًا مجانيًا للنقل العام (مترو الدوحة والحافلات والترام) طوال البطولة، مع خصومات في المرافق ومناطق المشجّعين.',
    learnings: [
      { label: 'تصريح شامل', text: 'أدّت دور الإعفاء من التأشيرة وتصريح دخول الملاعب معًا، فسهّلت دخول المشجّعين الدوليين وقلّلت العوائق الإدارية.' },
      { label: 'تقنية ذكية', text: 'سرّع التعرّف على الوجه والبطاقات المزوّدة بتقنية RFID الدخول وعزّزا الأمان، ودعمت آلاف الكاميرات إدارة الحشود.' },
      { label: 'مزايا للمشجّعين', text: 'نقل عام مجاني في أيام المباريات، وبرنامج «هيّا معي» لدعوة من لا يحملون تذاكر، وسفر دون تأشيرة إلى دول مجاورة (السعودية والإمارات وعُمان والأردن).' },
    ],
  },
  {
    year: '2024',
    title: 'يورو 2024، ألمانيا',
    img: { src: 'euro-2024.webp', w: 972, h: 708, alt: 'صفحات ملخص يورو 2024 عن حضور المباريات والمشجّعين ومناطق المشجّعين' },
    about: 'أُقيمت يورو 2024 في 10 مدن ألمانية، وحوّلت تذكرة المباراة إلى تصريح: تذكرة جوال شخصية في تطبيق UEFA مسجّلة باسم المشجّع، مع تصريح نقل عام لمدة 36 ساعة في كل مدينة مستضيفة دون كلفة إضافية.',
    source: { href: 'https://www.uefa.com/news-media/news/0286-19407e1254d7-16b5c6fe87dd-1000--public-transport-included-for-uefa-euro-2024-match-ticket-ho/', label: 'uefa.com' },
    learnings: [
      { label: 'التذكرة تصريح', text: 'تذاكر جوال شخصية تُعرض في التطبيق عند البوابة، مع نقل عام مشمول في أيام المباريات.' },
      { label: 'تطبيق المشجّعين', text: 'تطبيق لإدارة الحشود لحظيًا، ونصائح مخصّصة، ولغات متعدّدة.' },
      { label: 'الهوية البصرية', text: 'هوية بصرية شاملة لكل منتخبات UEFA، تعزّز وحدة المشجّعين.' },
      { label: 'إتاحة الوصول والاستدامة', text: 'أوضاع عالية التباين، وتكبير للنص، وخيارات نقل مستدامة.' },
    ],
  },
];

type Group = 'الهوية والدخول' | 'التجربة' | 'الأسس' | 'المستقبل';
const groups: Group[] = ['الهوية والدخول', 'التجربة', 'الأسس', 'المستقبل'];

const criteria: { n: number; group: Group; title: string; covers: string; practice: string; why: string }[] = [
  { n: 1, group: 'الأسس', title: 'أبحاث المستخدمين والشخصيات', covers: 'فهم فئات المشجّعين: المتحمّس، والعابر، والقادم من الخارج، ثم بناء شخصية لكل فئة.', practice: 'مقابلات واستبيانات وملاحظة، وشخصيات يرجع إليها التصميم في سهولة الاستخدام والارتباط العاطفي.', why: 'المشجّعون ليسوا فئة واحدة، والمنصة تحتاج أن تخدم كل فئة بما يناسبها.' },
  { n: 2, group: 'الهوية والدخول', title: 'البدء والتسجيل', covers: 'نموذج على خطوات بأقل إدخال ممكن، مع شريط تقدّم، وتعبئة تلقائية بالذكاء الاصطناعي، ودخول بحسابات التواصل الاجتماعي، وتحقّق من كل حقل لحظة كتابته.', practice: 'كلما قصر التسجيل وامتلأ تلقائيًا قلّت العوائق، وشريط التقدّم يُبقي الخطوات واضحة.', why: 'تسجيل أسهل يعني انسحابًا أقل وبيانات أدق.' },
  { n: 3, group: 'الهوية والدخول', title: 'التحقّق من الهوية', covers: 'ربط بأنظمة الهوية الحكومية والتأشيرات والتذاكر، وتحقّق بالوجه أو البصمة، وحالة تحقّق تتحدّث لحظيًا.', practice: 'تحقّق متعدّد العوامل، وتحقّق بيومتري عند الدخول، وإظهار حالة التحقّق للمشجّع فورًا.', why: 'تحقّق آمن وسريع يراه المشجّع، فتقصر الطوابير ويقلّ الاحتيال.' },
  { n: 4, group: 'التجربة', title: 'الجوال أولًا', covers: 'تصميم للهاتف والجهاز اللوحي، مع مزايا التطبيق الأصلي مثل الإشعارات والتحديث المباشر والتنقّل بالواقع المعزّز، ونسخة ويب متجاوبة بديلة.', practice: 'هيئة الحكومة الرقمية تشترط الجوال أولًا، والتطبيق الأصلي يعطي مزايا أغنى، والويب يضمن الوصول للجميع.', why: 'هوية Fan-ID نفسها تعمل على الهاتف والويب ورمز QR مطبوع.' },
  { n: 5, group: 'التجربة', title: 'إتاحة الوصول واللغات', covers: 'معايير WCAG 2.1: لوحة المفاتيح، وقارئات الشاشة، وتكبير النص، والتباين العالي، وواجهة بالعربية والإنجليزية، وتواريخ وأوقات بصيغة كل بلد.', practice: 'وضع التباين العالي، وتكبير النص، وتعدّد اللغات. والأوامر الصوتية والاستخدام دون اليدين في بدايتهما.', why: 'المنصة لكل المشجّعين، ومنهم الأشخاص ذوو الإعاقة.' },
  { n: 6, group: 'التجربة', title: 'هيكلة المحتوى والتنقّل', covers: 'أقسام واضحة، وتنقّل لا يتجاوز مستويين أو ثلاثة، وشريط سفلي ثابت، ولا تمرير أفقي ولا ازدحام، وتسمية كل حقل فوقه.', practice: 'قوائم بسيطة وتسميات ثابتة، والتذاكر والملف الشخصي والنتائج المباشرة على بُعد لمسة.', why: 'كلما قلّ ما يتذكّره المشجّع، أنجز مهمته أسرع.' },
  { n: 7, group: 'التجربة', title: 'المعلومات اللحظية والتفاعل', covers: 'نتائج مباشرة، وإشعارات، وأخبار النقل والطوابير، واستطلاعات ومكافآت ومشاركة مع الأصدقاء.', practice: 'التحديث يصل في وقته دون إزعاج، والتلعيب والرسائل المخصّصة تُبقي المشجّع متفاعلًا.', why: 'المشجّع الذي يعرف ما يجري ويشارك فيه يعود من جديد.' },
  { n: 8, group: 'الهوية والدخول', title: 'الأمان وخصوصية البيانات', covers: 'موافقة واضحة، وسياسة خصوصية مفهومة، وتشفير كامل، ولوحة يتحكّم منها المشجّع في بياناته وجلساته.', practice: 'التعامل مع البيانات وفق GDPR، وصلاحيات بحسب الدور، وتشفير البيانات البيومترية، وتحكّم المستخدم في بياناته.', why: 'يسلّم المشجّع بيانات جوازه وبياناته البيومترية، فمن حقّه أن يرى ما يُحفظ ولماذا. وهذا ما يُبقي المنصة ضمن قوانين حماية البيانات.' },
  { n: 9, group: 'الأسس', title: 'اختبار قابلية الاستخدام والتحسين', covers: 'مخططات هيكلية ونماذج تفاعلية، واختبار مع المستخدمين، ثم تحسين مستمر من التحليلات وسلوك المشجّعين.', practice: 'تصميم على دورات متكرّرة، وتحسين بالبيانات بعد الإطلاق، كما تفعل AFC وFIFA.', why: 'التحسين يقوم على آراء وسلوك حقيقيين، لا على التخمين.' },
  { n: 10, group: 'الأسس', title: 'نظام التصميم والهوية البصرية', covers: 'الالتزام بهوية اللجنة المنظمة المحلية وشركائها، وزارة الرياضة وهيئة الحكومة الرقمية: الشعارات والألوان والخطوط.', practice: 'لغة تصميم واحدة، وهوية متّسقة في كل المنصات الرقمية.', why: 'هوية بصرية متماسكة ومهنية تناسب ثقافة المكان.' },
  { n: 11, group: 'الهوية والدخول', title: 'الربط بمنظومة AFC', covers: 'ربط بتطبيق AFC LIVE، ونظامي CRM وCMS، وأنظمة التذاكر والتأشيرات والهوية الحكومية.', practice: 'بيانات مشتركة ترسم رحلة كل مشجّع، وربط بالتلعيب، وتجربة رقمية واحدة.', why: 'ينتقل المشجّع بين خدمات AFC الرقمية دون أن يبدأ من جديد في كل مرة.' },
  { n: 12, group: 'الأسس', title: 'التحليلات والبيانات', covers: 'تحليلات لسلوك المستخدمين واستخدامهم وأداء المنصة، يُبنى عليها تحسين التجربة والواجهات.', practice: 'بيانات CRM، وتخصيص بالذكاء الاصطناعي، وتجربة تتوقّع ما يحتاجه المستخدم، بحسب استراتيجية AFC الرقمية والتوجّهات الناشئة.', why: 'محتوى يناسب كل مشجّع، ورسائل في موضعها، وتحسين لا يتوقّف.' },
  { n: 13, group: 'المستقبل', title: 'التقنيات الناشئة', covers: 'تخصيص بالذكاء الاصطناعي، وتنقّل بالواقع المعزّز، وتجربة تتوقّع ما يحتاجه المستخدم، وحركات صغيرة تستجيب لكل لمسة، وتحكّم بالصوت والإيماءات.', practice: 'واجهات تتكيّف مع السلوك، وواقع معزّز، وتحكّم دون اليدين داخل الملاعب.', why: 'في ملعب مزدحم وصاخب، يساعد التحكّم دون اليدين والواقع المعزّز كل المشجّعين، ومنهم ذوو الإعاقة.' },
  { n: 14, group: 'المستقبل', title: 'الاستدامة والتصميم الأخلاقي', covers: 'خصوصية أولًا في جمع البيانات، واستخدام معلن للذكاء الاصطناعي، وممارسات رقمية مستدامة.', practice: 'إرشادات أخلاقية للذكاء الاصطناعي، والخصوصية أولًا، ومبادئ تصميم مستدام.', why: 'تبقى المنصة على المعايير العالمية للمنتجات الرقمية المسؤولة.' },
];

type Stage = { name: string; story: string; actions: string[]; feeling: string; mood: number; touchpoints: string[]; pains: string[]; insight: string };

const stages: Stage[] = [
  { name: 'قبل الوصول', story: 'يتصفّح المشجّع تطبيق AFC، ويشتري تذكرته، ويسجّل في Fan-ID. الإرشاد الواضح يريحه، لكن خصوصية بياناته تقلقه.', actions: ['شراء التذاكر', 'التسجيل في Fan-ID'], feeling: 'فضول، وحذر على بياناته', mood: 0.42, touchpoints: ['تطبيق AFC', 'منصة التذاكر', 'بوابة التسجيل في Fan-ID'], pains: ['تأخّر التأشيرة والرحلة', 'صعوبة التنقّل في التطبيق', 'التباس في التذاكر'], insight: 'حين يكون التسجيل سهلًا والتأشيرة مدعومة، يصل المشجّع واثقًا ومستعدًّا (روسيا 2018، ويورو 2020، ويورو 2024، وقطر 2022).' },
  { name: 'المطار والجوازات', story: 'يصل المشجّع، ويُنهي الجوازات بسرعة بالمسح البيومتري في Fan-ID، ويرتاح لأن الأمر مرّ بسهولة.', actions: ['الجوازات في المطار', 'المسح البيومتري', 'صرف العملة وشراء شريحة الاتصال'], feeling: 'ارتياح بعد وصول سهل', mood: 0.72, touchpoints: ['المطار', 'كاونتر الجوازات', 'جهاز المسح البيومتري'], pains: ['طوابير طويلة', 'حاجز اللغة', 'فقدان الأمتعة'], insight: 'ربط Fan-ID بالبيانات البيومترية يسرّع الدخول ويزيد الأمان (روسيا 2018، وقطر 2022).' },
  { name: 'الانتقال إلى الفندق', story: 'يتابع المشجّع الحافلة في تطبيق AFC، ويسجّل وصوله إلى الفندق، ويراجع المباريات والمعلومات المحلية. يشعر بالترحيب، لكنه متعب.', actions: ['تسجيل الوصول إلى الفندق', 'مراجعة المعلومات المحلية'], feeling: 'تعب، تخفّفه معلومات مفيدة', mood: 0.55, touchpoints: ['تطبيق AFC', 'حافلة النقل', 'مكتب الاستقبال في الفندق'], pains: ['تأخّر الحافلات', 'الغرفة غير جاهزة', 'الإرهاق'], insight: 'النقل المنظّم والأخبار اللحظية يخفّفان التوتر (روسيا 2018، وقطر 2022).' },
  { name: 'في الفندق: الجدول والتخطيط', story: 'يراجع المشجّع جدول المباريات ويضبط التذكيرات. تربكه القوائم في البداية، ثم يعتادها بسرعة.', actions: ['مراجعة الجدول وضبط التذكيرات', 'التخطيط ليوم المباراة', 'التواصل مع مشجّعين آخرين'], feeling: 'ارتباك أولًا، ثم ارتياح', mood: 0.5, touchpoints: ['تطبيق AFC', 'شبكة Wi-Fi في الفندق', 'مكتب الكونسيرج'], pains: ['قوائم معقّدة', 'معلومات كثيرة', 'أعطال التطبيق'], insight: 'جدول شخصي وتطبيق بلغات عدة يساعدان المشجّع على التخطيط ومتابعة الجديد (يورو 2024، ويورو 2020).' },
  { name: 'قبل المباراة: الأجواء والاستعداد', story: 'يزور المشجّع منطقة المشجّعين، ويشتري المنتجات، ويشارك في استطلاعات التطبيق. الأجواء تُمتعه رغم الطوابير.', actions: ['زيارة منطقة المشجّعين', 'شراء المنتجات', 'التلعيب والمشاركة مع الآخرين'], feeling: 'حماس، رغم مضايقات صغيرة', mood: 0.86, touchpoints: ['منطقة المشجّعين', 'متجر المنتجات', 'تطبيق AFC'], pains: ['طوابير طويلة', 'مشكلات في الدفع', 'ضعف الاتصال'], insight: 'مناطق المشجّعين والتطبيقات التفاعلية ترفع الحماس والمشاركة (يورو 2020، ويورو 2024، وقطر 2022).' },
  { name: 'يوم المباراة: الطريق إلى الملعب', story: 'يتابع المشجّع أخبار المترو في التطبيق، ويصل من المحطة إلى الملعب بسهولة، واثقًا رغم الزحام.', actions: ['الخروج مبكرًا إلى الملعب', 'الدخول والتحقّق من Fan-ID', 'المباراة والأخبار اللحظية'], feeling: 'ثقة وتركيز وسط الزحام', mood: 0.78, touchpoints: ['محطة المترو', 'تطبيق AFC', 'اللوحات الإرشادية في الملعب'], pains: ['طوابير بطيئة وأعطال تقنية', 'لوحات إرشادية غير واضحة', 'اختناق عند المداخل'], insight: 'الدخول البيومتري وإدارة الحشود يجعلان دخول الملعب سهلًا وآمنًا (روسيا 2018، ويورو 2020، وقطر 2022، ويورو 2024).' },
  { name: 'بعد المباراة: الخروج والعودة', story: 'يحجز المشجّع سيارة أجرة من التطبيق، ويعود إلى الفندق بأمان، ويرتاح بعد يوم طويل.', actions: ['اتّباع إرشادات الخروج وأخبار النقل', 'لقاء الأصدقاء أو زيارة منطقة المشجّعين', 'العودة إلى الفندق'], feeling: 'هدوء ورضا بعد يوم ممتع', mood: 0.74, touchpoints: ['تطبيق AFC', 'سيارات الأجرة', 'الفندق'], pains: ['قلّة وسائل النقل', 'أعطال التطبيق', 'الإرهاق'], insight: 'نقل منظّم بعد المباراة ووقت للراحة يخفّفان الإرهاق، فتتحسّن التجربة كلها.' },
  { name: 'بعد البطولة: الرأي والولاء', story: 'يُكمل المشجّع استبيانًا قصيرًا، ويترك رأيًا يفيد الفعاليات القادمة.', actions: ['إكمال الاستبيان', 'إرسال الرأي', 'كسب مكافآت الولاء واستبدالها'], feeling: 'سعادة، ولحظة تأمّل', mood: 0.9, touchpoints: ['تطبيق AFC', 'البريد الإلكتروني'], pains: ['الملل من الاستبيانات', 'غياب الحوافز'], insight: 'في يورو 2024 كان رأي المشجّعين من أفضل الممارسات، واستفاد منه المنظّمون في الفعاليات التالية.' },
];

const principles: { title: string; text: string; applied?: string }[] = [
  { title: 'تصريح واحد للرحلة كلها', text: 'التذاكر والسفر وFan-ID في تطبيق واحد، فلا يحتاج المشجّع إلى معرفة أي نظام يؤدي أي مهمة.', applied: 'الشاشات 1 و5 و6 و7' },
  { title: 'جاهز عند البوابة بلمسة واحدة', text: 'تُفتح الهوية بملء الشاشة من الملف الشخصي، برمز QR كبير ورقم Fan-ID، فتُمسح دون بحث داخل التطبيق.', applied: 'الشاشتان 6 و7' },
  { title: 'إظهار الأقل، والتفاصيل عند الطلب', text: 'تعرض كل شاشة القرار الوحيد المطلوب من المشجّع، وتُبقي التفاصيل على بُعد خطوة.', applied: 'الشاشتان 3 و4' },
  { title: 'لا يبقى المشجّع في حيرة', text: 'تظهر كل حالة تحقّق (قيد المراجعة، ومقبولة، ومرفوضة، ومنتهية) مع الخطوة التالية المطلوبة.' },
  { title: 'لا يُطلب إلا الضروري، مع ذكر السبب', text: 'تُطلب البيانات الشخصية والبيومترية لحظة الحاجة إليها، بسبب واضح وخيار صريح.' },
];

const decisions: { q: string; options: string[]; chosen: number; we: string; why: string; trade: string; screens: string[] }[] = [
  {
    q: 'أين يجد المشجّع هويته؟',
    options: ['تطبيق مستقل للهوية', 'داخل تطبيق البطولة'],
    chosen: 1,
    we: 'في تطبيق البطولة نفسه، داخل الملف الشخصي، بجوار التذاكر والمحفظة والطلبات.',
    why: 'في كل البطولات التي قارنتُها، حمل تصريح واحد خدمات عدة: بطاقة Fan ID في روسيا 2018 شملت الدخول دون تأشيرة والملاعب والقطارات المجانية، و«هيّا» في قطر 2022 جمعت تصريح الدخول والملاعب، وتذكرة يورو 2024 شملت النقل العام. رأى المشجّعون ذلك كله شيئًا واحدًا، والتطبيق يجب أن يقدّمه كذلك.',
    trade: 'تطبيق واحد يحمل الكثير، لذلك بقي التنقّل قريبًا: شريط سفلي من خمسة تبويبات، والتفاصيل على بُعد خطوة.',
    screens: ['الشاشة 1', 'الشاشة 5', 'الشاشة 6'],
  },
  {
    q: 'هوية على الهاتف أم بطاقة في اليد؟',
    options: ['بطاقة مادية', 'رقمية أولًا، على الهاتف'],
    chosen: 1,
    we: 'الهاتف أولًا: الهوية فيه، برمز QR ورقم Fan-ID.',
    why: 'بطاقة روسيا 2018 كان لا بدّ من إصدارها واستلامها قبل السفر. ومعايير هيئة الحكومة الرقمية تطلب خدمات للجوال أولًا، والمشجّع يحمل تذكرته على هاتفه أصلًا.',
    trade: 'الهوية تتبع الهاتف، وبطارية ضعيفة أو إشارة منقطعة عند البوابة خطر حقيقي (المرحلة 06). لذلك أول ما يُصمَّم بعد ذلك: رمز QR يعمل دون اتصال، وحلّ بديل عند البوابة.',
    screens: ['الشاشة 6', 'الشاشة 7'],
  },
  {
    q: "هل تُظهر الهوية فئة المشجّع؟",
    options: ['إبقاء الهوية محايدة', 'إظهار فئة المشجّع على الهوية'],
    chosen: 1,
    we: 'تظهر الفئة شارةً صغيرة، وتقود الهوية إلى تجربة المشجّع ومزاياه.',
    why: 'آخر مراحل الرحلة الآراء والولاء (المرحلة 08)، ومن نقاط ألمها «غياب الحوافز». والتصريح هو أكثر ما يفتحه المشجّع، فوضع الفئة عليه يُبقي المكافآت أمام عينه.',
    trade: 'عند البوابة يُقرأ التصريح في ثوانٍ، لذلك تأتي الفئة بعد الاسم ورمز QR والرقم، لا قبلها.',
    screens: ['الشاشة 7'],
  },
];

const inPoc = new Set([2, 3, 4, 6, 7]);

const trends = ['التخصيص بالذكاء الاصطناعي', 'التنقّل في المرافق بالواقع المعزّز', 'تجربة المستخدم التنبّئية', 'الحركات الصغيرة والاهتزاز', 'ذكاء اصطناعي أخلاقي وشفاف', 'التحكّم بالصوت والإيماءات'];

const guidelines = [
  { title: 'المنظومة الرقمية لـ AFC', text: 'ربط بالمنظومة الرقمية لـ AFC، وبيانات CRM والتلعيب لترسم رحلة كل مشجّع.' },
  { title: 'تعدّد اللغات', text: 'لغات عدة ومحتوى محلي، كما نجحت AFC مع المشجّعين في أنحاء آسيا.' },
  { title: 'الجوال أولًا', text: 'الهاتف أولًا، والربط بتطبيق AFC LIVE ليتفاعل المشجّع لحظة بلحظة.' },
  { title: 'التحليلات', text: 'تحسين التجربة والواجهات باستمرار بناءً على البيانات، بما يتّفق مع أهداف التحول الرقمي لـ AFC ورؤية 2030.' },
  { title: 'نظام إدارة المسابقات', text: 'الربط بنظام إدارة المسابقات في AFC وبقية منصاتها الرقمية، فيرى المشجّعون والفرق والمنظّمون تجربة واحدة.' },
  { title: 'معايير هيئة الحكومة الرقمية', text: 'مواءمة نظام التصميم والنموذج مع معايير الخدمات الحكومية الرقمية الصادرة عن الهيئة، بنهج الجوال أولًا.' },
];

const answers = [
  { asks: 'تنقّل قليل العمق بشريط سفلي ثابت', source: 'المعيار 06 · التنقّل', answer: 'خمسة تبويبات (الرئيسية، والحجز، والتذاكر، والأخبار، والملف الشخصي) أسفل الشاشات الرئيسية.', screens: '2, 6' },
  { asks: 'خيارات تذاكر واضحة، لإزالة الالتباس في التذاكر', source: 'نقطة ألم · قبل الوصول', answer: 'تذكر تفاصيل المباراة ما يشمله الحجز، ويعرض اختيار المقاعد ثلاث فئات بأسعارها ومزاياها.', screens: '3, 4' },
  { asks: 'مساعدة المشجّعين على التخطيط لرحلتهم قبل الوصول', source: 'نقطة ألم · تأخّر التأشيرات والرحلات', answer: 'تُحجز الرحلات والفنادق داخل التطبيق نفسه، باختصارات من الشاشة الرئيسية.', screens: '1, 5' },
  { asks: 'هوية واضحة يمكن التحقّق منها', source: 'المعيار 03 · التحقّق', answer: 'تعرض الهوية الرقمية الصورة، ورقمي التأشيرة والجواز، ورمز QR، ورمزًا شريطيًا، مع علامة تحقّق على الصورة. ويُفتح التصريح بملء الشاشة برمز QR كبير للبوابة.', screens: '6, 7' },
  { asks: 'نماذج بسيطة بحقول قليلة', source: 'المعيار 02 · البدء', answer: 'لنموذج الرحلات حقول بتسميات واضحة وإجراء أساسي واحد: البحث عن رحلات.', screens: '5' },
  { asks: 'تصميم للجوال أولًا', source: 'المعيار 04 · الجوال أولًا', answer: 'صُمّمت كل شاشة للهاتف.', screens: '1 إلى 7' },
];

const pocScreens: { id: string; title: string; src: string; w: number; h: number; alt: string; note: string; links: string[] }[] = [
  { id: 'poc-1', title: 'الرئيسية', src: 'poc-1-home.webp?v=2', w: 615, h: 2000, alt: 'الشاشة الرئيسية: المباراة المميّزة مع زر الحجز الآن، وأحدث الأخبار، واختصارات لحجز رحلة أو فندق', note: 'تتصدّر المباراة المميّزة الشاشة مع إجراء الحجز الآن، وتحتها الأخبار واختصارات للرحلات والفنادق.', links: ['06 · هيكلة المحتوى', '07 · المعلومات اللحظية'] },
  { id: 'poc-2', title: 'الحجز', src: 'poc-2-booking.webp?v=2', w: 738, h: 2000, alt: 'شاشة الحجز: مباريات كأس آسيا مرتّبة بحسب التاريخ، مع عوامل تصفية للرياضات وشريط تنقّل سفلي', note: 'تُعرض المباريات بحسب التاريخ، وفوقها عوامل تصفية للرياضات، وخمسة تبويبات في شريط سفلي ثابت.', links: ['04 · تصميم للجوال أولًا', '06 · التنقّل: شريط سفلي ثابت'] },
  { id: 'poc-3', title: 'تفاصيل المباراة', src: 'poc-3-match.webp?v=3', w: 708, h: 2000, alt: 'تفاصيل المباراة: الفريقان، والتاريخ، والملعب، وما يشمله الحجز، وزر التوجّه الآن', note: 'الفريقان والتاريخ والملعب في لمحة، ثم ما تشمله التذكرة وإجراء التوجّه الآن.', links: ['المبدأ 03 · إظهار الأقل، والتفاصيل عند الطلب'] },
  { id: 'poc-4', title: 'اختيار المقعد', src: 'poc-4-seats.webp', w: 863, h: 2000, alt: 'اختيار المقعد: خريطة للملعب بمقاعد ملوّنة، وخيارات Standard وPopular وPremium بأسعارها', note: 'خريطة للملعب عليها سعر المنطقة المختارة، وثلاث فئات بما تشمله كل منها، ومؤقّت لإتمام الحجز.', links: ['المبدأ 03 · إظهار الأقل، والتفاصيل عند الطلب', '07 · المعلومات اللحظية'] },
  { id: 'poc-5', title: 'الرحلات والفنادق', src: 'poc-5-flights.webp?v=2', w: 924, h: 2000, alt: 'نموذج حجز رحلة بخياري ذهاب وعودة أو ذهاب فقط، والمطارات، والتواريخ، والمسافرين، وزر البحث عن رحلات', note: 'يُحجز السفر في التطبيق نفسه: نموذج واحد للمسار والتواريخ والمسافرين ودرجة السفر، وإجراء واحد واضح.', links: ['مرحلة الرحلة 01 · قبل الوصول'] },
  { id: 'poc-6', title: 'الملف الشخصي وFan-ID', src: 'poc-6-profile.webp', w: 752, h: 2000, alt: 'شاشة الملف الشخصي مع بطاقة الهوية الرقمية للمشجّع: صورة، ورقما التأشيرة والجواز، ورمز QR، ورمز شريطي', note: 'تضم الهوية الرقمية الصورة، ورقمي التأشيرة والجواز، ورمز QR، ورمزًا شريطيًا، بجوار المحفظة والطلبات.', links: ['03 · التحقّق من الهوية', 'مرحلة الرحلة 06 · التحقّق من Fan-ID في الملعب'] },
  { id: 'poc-7', title: 'تصريح Fan-ID', src: 'poc-7-fan-id-pass.webp', w: 924, h: 1977, alt: 'تصريح Fan-ID مفتوحًا بملء الشاشة فوق الملف الشخصي، مع اسم المشجّع، ورمز QR، ورقم Fan-ID، وشارة Super fan، وزر My Fan experience.', note: 'بلمسة على الهوية في الملف الشخصي، تُفتح بملء الشاشة: اسم المشجّع، ورمز QR كبير، ورقم Fan-ID، جاهزة للمسح عند البوابة. وتحتها فئة المشجّع شارة صغيرة، ويقود زر My Fan experience إلى المزايا والمكافآت.', links: ['المعيار 03 · التحقّق من الهوية', 'المبدأ 02 · جاهز عند البوابة بلمسة واحدة', 'المرحلة 06 · التحقّق من Fan-ID في الملعب', 'المرحلة 08 · الولاء'] },
];

function Curve() {
  const points = stages.map((stage, index) => ({ x: 100 - ((index + 0.5) / stages.length) * 100, y: 100 - stage.mood * 100 }));
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
  return (
    <div className="fid-curve" aria-hidden="true">
      <div className="fid-curve-inner">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={d} className="fid-curve-line" vectorEffect="non-scaling-stroke" /></svg>
        {points.map((p, i) => <i key={i} style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
      </div>
    </div>
  );
}

function JourneyGrid() {
  const [open, setOpen] = useState(false);
  /* Collapsed, the map shows each stage, how the fan feels and the emotion curve; the rest opens with one button, as in the Film Saudi journey. */
  const rows: { label: string; detail?: boolean; render: (stage: Stage) => ReactNode }[] = [
    { label: 'القصة', detail: true, render: (s) => <p>{s.story}</p> },
    { label: 'الإجراءات', detail: true, render: (s) => <ul>{s.actions.map((a) => <li key={a}>{a}</li>)}</ul> },
    { label: 'المشاعر', render: (s) => <p className="fid-feeling">{s.feeling}</p> },
    { label: 'نقاط التواصل', detail: true, render: (s) => <ul className="fid-tags">{s.touchpoints.map((a) => <li key={a}>{a}</li>)}</ul> },
    { label: 'نقاط الألم', detail: true, render: (s) => <ul className="fid-pains">{s.pains.map((a) => <li key={a}>{a}</li>)}</ul> },
  ];
  const insight = { label: 'ما تعلّمناه من المقارنة', render: (s: Stage) => <p className="fid-insight">{s.insight}</p> };
  const [atEnd, setAtEnd] = useState(false);
  return (
    <div className="fid-journey-block">
    <div className="jm-tools fid-journey-tools">
      <p className="fid-scroll-hint" id="fid-journey-hint">حرّك الجدول جانبيًا لرؤية المراحل الثماني</p>
      <button type="button" className="jm-btn" aria-expanded={open} aria-controls="fid-journey-grid" onClick={() => setOpen((v) => !v)} data-magnetic>
        {open ? 'إخفاء الرحلة كاملة' : 'عرض الرحلة كاملة'}
      </button>
    </div>
    <div className="fid-journey-frame" data-end={atEnd ? 'true' : undefined}>
    <div className="fid-journey-scroll" tabIndex={0} role="region" aria-label="جدول رحلة المشجّع كاملًا" aria-describedby="fid-journey-hint" onScroll={(e) => { const el = e.currentTarget; setAtEnd(Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 8); }}>
      <div className="fid-journey" id="fid-journey-grid">
        <div className="fid-label fid-corner">المرحلة</div>
        {stages.map((stage, index) => (
          <div key={stage.name} className="fid-cell fid-stage"><span>{String(index + 1).padStart(2, '0')}</span><h3>{stage.name}</h3></div>
        ))}
        {rows.filter((row) => open || !row.detail).map((row) => (
          <div key={row.label} className="fid-row">
            <div className="fid-label">{row.label}</div>
            {stages.map((stage) => <div key={stage.name} className="fid-cell">{row.render(stage)}</div>)}
          </div>
        ))}
        <div className="fid-label">الشعور</div>
        <Curve />
        {open && <div className="fid-row">
          <div className="fid-label">{insight.label}</div>
          {stages.map((stage) => <div key={stage.name} className="fid-cell">{insight.render(stage)}</div>)}
        </div>}
      </div>
    </div>
    </div>
    </div>
  );
}

function JourneyCards() {
  return (
    <ol className="fid-stage-cards">
      {stages.map((stage, index) => (
        <li key={stage.name} data-reveal>
          <div className="fid-stage-top"><span>{String(index + 1).padStart(2, '0')}</span><h3>{stage.name}</h3></div>
          <div className="fid-meter" role="img" aria-label={`الشعور: ${stage.feeling}`}><i style={{ width: `${Math.round(stage.mood * 100)}%` }} /></div>
          <p className="fid-feeling">{stage.feeling}</p>
          <details className="fid-more">
            <summary className="btn btn-line"><span className="when-closed">عرض التفاصيل</span><span className="when-open">إخفاء التفاصيل</span><span className="sr-only">: {stage.name}</span></summary>
            <p>{stage.story}</p>
            <dl>
              <div><dt>الإجراءات</dt><dd>{stage.actions.join(' · ')}</dd></div>
              <div><dt>نقاط التواصل</dt><dd>{stage.touchpoints.join(' · ')}</dd></div>
              <div><dt>نقاط الألم</dt><dd>{stage.pains.join(' · ')}</dd></div>
              <div><dt>ما تعلّمناه من المقارنة</dt><dd>{stage.insight}</dd></div>
            </dl>
          </details>
        </li>
      ))}
    </ol>
  );
}

type Criterion = (typeof criteria)[number];

function CriterionDialog({ list, index, onClose, onStep }: { list: Criterion[]; index: number | null; onClose: () => void; onStep: (dir: 1 | -1) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = useRef<Criterion | null>(null);
  const item = index !== null ? list[index] : undefined;
  if (item) last.current = item;
  const f = item ?? last.current;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const handle = () => closeRef.current();
    d.addEventListener('close', handle);
    return () => d.removeEventListener('close', handle);
  });
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (index !== null && !d.open) { d.showModal(); closeBtn.current?.focus(); }
    if (index === null && d.open) d.close();
    document.documentElement.classList.toggle('is-modal', index !== null);
    return () => document.documentElement.classList.remove('is-modal');
  }, [index]);
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') onStep(1);
      if (e.key === 'ArrowRight') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onStep]);
  if (!f) return <dialog ref={ref} className="fsd" aria-hidden="true" />;
  const pos = Math.max(0, list.findIndex((x) => x.n === f.n)) + 1;
  return (
    <dialog ref={ref} className="fsd fid-ckd" aria-labelledby="ckd-title" onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="fsd-card">
        <header className="fsd-bar">
          <div className="fsd-nav">
            <button type="button" onClick={() => onStep(-1)} aria-label="المعيار السابق" data-magnetic><ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" /></button>
            <span aria-live="polite" aria-atomic="true">{pos} of {list.length}<span className="sr-only">: {f.title}</span></span>
            <button type="button" onClick={() => onStep(1)} aria-label="المعيار التالي" data-magnetic><ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" /></button>
          </div>
          <span className="fsd-stage">{f.group}</span>
          <button ref={closeBtn} type="button" className="fsd-close" onClick={onClose} aria-label="إغلاق المعيار" data-magnetic><X size={18} strokeWidth={1.6} aria-hidden="true" /></button>
        </header>
        <div className="fsd-scroll">
          <div className="fsd-body">
            <div className="fs-finding-top"><span className="fs-num">{String(f.n).padStart(2, '0')}</span><span className="fid-g">{f.group}</span>{inPoc.has(f.n) && <span className="fid-inpoc">في إثبات المفهوم</span>}</div>
            <h2 id="ckd-title">{f.title}</h2>
            <dl className="fsd-cols">
              <div><dt>ما يغطيه</dt><dd>{f.covers}</dd></div>
              <div><dt>أفضل ممارسة رُصدت</dt><dd>{f.practice}</dd></div>
              <div className="fid-ck-why"><dt>أهميته لـ Fan-ID</dt><dd>{f.why}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function CriteriaMatrix() {
  const [filter, setFilter] = useState<Group | 'All'>('All');
  const [open, setOpen] = useState<number | null>(null);
  const list = criteria.filter((item) => filter === 'All' || item.group === filter);
  const openIndex = open === null ? null : list.findIndex((item) => item.n === open);
  const current = openIndex === null || openIndex < 0 ? null : openIndex;
  const close = () => {
    const n = open;
    setOpen(null);
    if (n !== null) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-ck="${n}"]`)?.focus());
  };
  const step = (dir: 1 | -1) => {
    if (current === null) return;
    setOpen(list[(current + dir + list.length) % list.length].n);
  };
  return (
    <>
      <div className="fid-filter" role="group" aria-label="تصفية المعايير بحسب المجموعة">
        {(['All', ...groups] as const).map((group) => (
          <button key={group} type="button" aria-pressed={filter === group} aria-controls="fid-ck-list" onClick={() => setFilter(group)} data-magnetic>
            {group === 'All' ? 'كل المعايير' : group}<b>{group === 'All' ? criteria.length : criteria.filter((c) => c.group === group).length}</b>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">يظهر {list.length} من {criteria.length} معيارًا{filter === 'All' ? '' : ` في ${filter}`}</p>
      <ul className="fid-ck-grid" id="fid-ck-list">
        {list.map((item) => (
          <li key={item.n}>
            <button type="button" className="fid-ck" data-ck={item.n} onClick={() => setOpen(item.n)} aria-haspopup="dialog" aria-label={`المعيار ${item.n}: ${item.title}${inPoc.has(item.n) ? '، في نموذج إثبات المفهوم' : ''}. يفتح التفاصيل`} data-cursor="view">
              <span className="fid-ck-n">{String(item.n).padStart(2, '0')}</span>
              <span className="fid-t">{item.title}</span>
              <span className="fid-ck-foot"><span className="fid-g">{item.group}</span>{inPoc.has(item.n) && <span className="fid-inpoc">في إثبات المفهوم</span>}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="sr-only">
        <table className="fid-table">
          <caption>معايير المقارنة: ما يغطيه كل معيار، وأفضل ممارسة رُصدت، وأهميته لـ Fan-ID</caption>
          <thead>
            <tr><th scope="col">الرقم</th><th scope="col">المعيار</th><th scope="col">ما يغطيه</th><th scope="col">أفضل ممارسة رُصدت</th><th scope="col">أهميته لـ Fan-ID</th></tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr key={item.n}>
                <td>{String(item.n).padStart(2, '0')}</td>
                <th scope="row">{item.title} ({item.group})</th>
                <td>{item.covers}</td>
                <td>{item.practice}</td>
                <td>{item.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CriterionDialog list={list} index={current} onClose={close} onStep={step} />
    </>
  );
}

/* Fan-ID in two layers: the story stays open, the original sections fold under "العملية كاملة". */

const mkToc = [
  ['context', 'السياق'],
  ['role', 'دوري'],
  ['decisions-key', 'القرارات'],
  ['journey-key', 'رحلة المشجّع'],
  ['outcome', 'النتيجة'],
  ['process', 'العملية كاملة'],
];

type PhoneShot = { screen: string; x: number; y: number; note: string; top?: boolean };
type PinNote = { x: number; y: number; note: string };
type DecStage =
  | { kind: 'pair'; shots: PhoneShot[] }
  | { kind: 'one'; screen: string; pins: PinNote[] };

const poc = (id: string) => pocScreens.find((s) => s.id === id)!;

/* Where each decision shows in the proof of concept. Notes come from the screen notes. */
const decStages: DecStage[] = [
  { kind: 'pair', shots: [
    { screen: 'poc-1', x: 63, y: 57, top: true, note: 'تتصدّر المباراة المميّزة الشاشة مع إجراء الحجز الآن.' },
    { screen: 'poc-5', x: 3, y: 28, note: 'يُحجز السفر في التطبيق نفسه: نموذج واحد للمسار والتواريخ والمسافرين ودرجة السفر، وإجراء واحد واضح.' },
  ] },
  { kind: 'one', screen: 'poc-6', pins: [
    { x: 93, y: 43, note: 'تضم الهوية الرقمية الصورة، ورقمي التأشيرة والجواز، ورمز QR، ورمزًا شريطيًا.' },
    { x: 5, y: 58, note: 'وتقع بجوار المحفظة والطلبات.' },
    { x: 99, y: 94, note: 'وتوجد في الملف الشخصي، أحد التبويبات الخمسة في الشريط السفلي.' },
  ] },
  { kind: 'one', screen: 'poc-7', pins: [
    { x: 20, y: 55, note: "بلمسة على الهوية تُفتح بملء الشاشة: اسم المشجّع، ورمز QR كبير، ورقم Fan-ID، جاهزة للمسح عند البوابة." },
    { x: 33, y: 81.7, note: 'وتحتها فئة المشجّع شارة صغيرة.' },
    { x: 3, y: 89.8, note: 'ويقود زر My Fan experience إلى المزايا والمكافآت.' },
  ] },
];

const fold = [
  { id: 'fp-context', label: 'المهمة والنهج', meta: 'العميل، والمنصة، والهدف، والقيود · 6 خطوات من البحث إلى إثبات المفهوم' },
  { id: 'fp-bench', label: 'أربع بطولات بالتفصيل', meta: 'روسيا 2018 · يورو 2020 · قطر 2022 · يورو 2024، مع أبرز ما تعلّمناه' },
  { id: 'fp-criteria', label: 'أربعة عشر معيارًا للمقارنة', meta: 'ما يغطيه كل معيار، وأفضل ممارسة، وأهميته · تصفية بحسب المجموعة' },
  { id: 'fp-guide', label: 'إرشادات AFC وهيئة الحكومة الرقمية', meta: '6 إرشادات شكّلت العمل' },
  { id: 'fp-persona', label: 'شخصية المستخدم: المشجّع المسافر', meta: 'الأهداف والاحتياجات والإحباطات، كلٌّ منها مرتبط بمرحلة أو معيار' },
  { id: 'fp-journey', label: 'جدول رحلة المشجّع كاملًا', meta: 'ثماني مراحل بالإجراءات ونقاط التواصل ونقاط الألم ومنحنى المشاعر وما تعلّمناه من المقارنة' },
  { id: 'fp-principles', label: 'خمسة مبادئ لتجربة المستخدم', meta: 'ما يظهر منها في إثبات المفهوم وما بقي للتصميم · التوجّهات التي دُرست' },
  { id: 'fp-poc', label: 'جولة في سبع شاشات وكيف تجيب عن البحث', meta: 'جولة موجّهة · 7 شاشات لإثبات المفهوم · جدول من البحث إلى الشاشة' },
];

export default function FanIdCaseAr({ onBack }: { onBack: () => void }) {
  const guideFold = useFoldList('fid-guide');
  const principleFold = useFoldList('fid-principle');
  const root = useRef<HTMLElement>(null);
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
  /* Zoomable lives in CaseStudy.tsx (shared). Its opener and dialog get their dialog semantics here, after mount. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.querySelectorAll('button.cs-zoom').forEach((button) => button.setAttribute('aria-haspopup', 'dialog'));
    el.querySelectorAll('dialog.cs-dialog').forEach((dialog) => dialog.setAttribute('aria-label', 'صورة مكبّرة'));
  }, [open]);
  const mkMeta = meta.filter((m) => ['السنة', 'الدور', 'الفريق', 'الحالة'].includes(m.label));
  return (
    <article ref={root} className="cs fid mk" aria-labelledby="fid-title">
      <header className="cs-hero">
        <p className="eyebrow">دراسة حالة · الهوية الرقمية · الفعاليات الرياضية</p>
        <h1 id="fid-title">Fan-ID</h1>
        <p className="case-subtitle">هوية رقمية واحدة يحملها المشجّع في البطولة كلها، وهذا أساسها في تجربة المستخدم.</p>
        <p className="cs-lead">هوية Fan-ID واحدة لكأس آسيا تحت 23 عامًا 2026 وكأس آسيا 2027. تولّيتُ جانب تجربة المستخدم: قارنتُ بطولات سابقة، ورسمتُ رحلة المشجّع، ووضعتُ مبادئ التجربة، ثم رافقتُ التصميم حتى نموذج إثبات المفهوم.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta">
          {mkMeta.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="fan-id"/>
        <dl className="mk-tldr" aria-label="باختصار">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="في دراسة الحالة هذه">
          {mkToc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">تُقرأ القصة في نحو 6 دقائق، والبحث كاملًا مطويّ في آخر الصفحة.</p>
      </header>

      <section className="cs-section" id="context" aria-labelledby="fid-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · السياق</span>
          <h2 id="fid-context">هوية واحدة <em>لرحلة المشجّع كلها</em></h2>
          <div className="mk-head-aside">
            <p>يمرّ المشجّع بالمطار والفندق ومنطقة المشجّعين والمترو وبوابة الملعب، والهوية نفسها مطلوبة في كل محطة.</p>
            <p className="mk-small">{facts[1].text}</p>
          </div>
        </header>
        <ul className="mk-bench" data-reveal aria-label="أربع بطولات في المقارنة">
          {benchmarks.map((b) => (
            <li key={b.title}>
              <figure><img src={`${BASE}/${b.img.src}`} alt={b.img.alt} width={b.img.w} height={b.img.h} loading="lazy" /></figure>
              <span className="mk-kicker">{b.year}</span>
              <h3>{b.title}</h3>
              <p>{b.learnings[0].label}</p>
            </li>
          ))}
        </ul>
        <div className="mk-foot" data-reveal>
          <p>اعتمد البحث على المصادر المكتوبة: درستُ أربع بطولات حديثة لديها هوية للمشجّعين، وحوّلتُ ما وجدته إلى مصفوفة مقارنة، ثم إلى رحلة للمشجّع ومبادئ للتصميم.</p>
          <More to="fp-bench">ماذا قدّمت كل بطولة</More>
        </div>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="fid-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · دوري</span>
          <h2 id="fid-role">من أربع بطولات <em>إلى اثنتي عشرة شاشة</em></h2>
          <div className="mk-head-aside">
            <p>{facts[4].text}</p>
            <More to="fp-criteria">عرض المعايير الـ 14</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="من البحث إلى الشاشات">
          {[['14', 'معايير المقارنة', 'من متطلبات المنصة'], ['8', 'مراحل الرحلة', 'من قبل الوصول حتى الولاء'], ['5', 'مبادئ تجربة المستخدم', 'لأمان عالٍ ونطاق واسع'], ['12', 'شاشة لإثبات المفهوم', 'صمّم الواجهات مصمّم المنتجات']].map(([n, l, sub]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{sub}</small></li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-decs" id="decisions-key" aria-labelledby="fid-decs">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · القرارات الأساسية</span>
          <h2 id="fid-decs">ثلاثة قرارات <em>حسمها البحث</em></h2>
          <div className="mk-head-aside"><p>لم تكن المقارنة قائمة بأفضل الممارسات فقط، فقد حسمت ثلاثة أسئلة عن شكل Fan-ID. والشاشات تُظهر ما اعتُمد في كل منها.</p></div>
        </header>
        <ol className="mk-dec">
          {decisions.map((item, index) => {
            const st = decStages[index];
            return (
              <li key={item.q} className={index % 2 ? 'is-flip' : undefined}>
                <div className="mk-dec-txt" data-reveal>
                  <span className="mk-dec-n">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.q}</h3>
                  <ul className="mk-opts" aria-label="الخيارات">
                    {item.options.map((option, oi) => (
                      <li key={option} className={oi === item.chosen ? 'is-chosen' : undefined}><small>{oi === item.chosen ? 'ما اعتمدناه' : 'البديل'}</small>{option}</li>
                    ))}
                  </ul>
                  <p className="mk-we">{item.we}</p>
                  <dl className="mk-why">
                    <div><dt>لماذا</dt><dd>{item.why}</dd></div>
                    <div><dt>الثمن</dt><dd>{item.trade}</dd></div>
                  </dl>
                </div>
                {st.kind === 'pair' ? (
                  <div className="mk-stage is-phone" data-reveal>
                    {st.shots.map((shot, si) => {
                      const s = poc(shot.screen);
                      return (
                        <figure key={shot.screen}>
                          <figcaption className="mk-shot-label">{s.title}</figcaption>
                          <div className={`mk-frame${shot.top ? ' is-top' : ''}`}>
                            <img src={`${BASE}/${s.src}`} alt={s.alt} width={s.w} height={s.h} loading="lazy" />
                            <span className="mk-pin" style={{ left: `${shot.x}%`, top: `${shot.y}%` }} aria-hidden="true">{si + 1}</span>
                          </div>
                          <p className="mk-shot-note"><b aria-hidden="true">{si + 1}</b>{shot.note}</p>
                        </figure>
                      );
                    })}
                  </div>
                ) : (() => {
                  const s = poc(st.screen);
                  return (
                    <div className="mk-stage is-phone is-solo" data-reveal>
                      <figure>
                        <figcaption className="mk-shot-label">{s.title}</figcaption>
                        <div className="mk-frame">
                          <img src={`${BASE}/${s.src}`} alt={s.alt} width={s.w} height={s.h} loading="lazy" />
                          {st.pins.map((p, i) => <span key={p.note} className="mk-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">{i + 1}</span>)}
                        </div>
                      </figure>
                      <ol className="mk-pin-notes">
                        {st.pins.map((p, i) => <li key={p.note}><b aria-hidden="true">{i + 1}</b>{p.note}</li>)}
                      </ol>
                    </div>
                  );
                })()}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="cs-section" id="journey-key" aria-labelledby="fid-journey">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · رحلة المشجّع</span>
          <h2 id="fid-journey">قبل صافرة البداية بكثير، <em>وبعد صافرة النهاية بكثير</em></h2>
          <div className="mk-head-aside">
            <p>ثماني مراحل يمرّ بها المشجّع. تحت كل شاشة ملاحظتها، والمراحل التي بلا شاشة موصوفة بالكلمات. أما المشاعر فتقديرات مبنية على المقارنة، لا على مقابلات.</p>
            <More to="fp-persona">عرض شخصية المستخدم وراءها</More>
          </div>
        </header>
        <FanIdRoute stages={stages} onTable={() => reveal('fp-journey')} />
      </section>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · النتيجة</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">أين وصل المشروع</span>
          <p>سُلّم نموذجًا لإثبات المفهوم، يقوم على البحث الذي وضعته: مصفوفة مقارنة من 14 معيارًا، ورحلة المشجّع في ثماني مراحل، ومبادئ التجربة. ولم يُجرَّب مع مشجّعين بعد.</p>
          <p className="fid-gap">ما زال خارج هذه الشاشات الاثنتي عشرة: الواجهات العربية من اليمين إلى اليسار، وفحوص إتاحة الوصول، ومسارات الموافقة على البيانات.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">الخطوة التالية</span>
          <p>قبل البناء، سأختبر الرحلة والنموذج مع مشجّعين حقيقيين من لغات وقدرات مختلفة، وأبدأ بالتسجيل والتحقّق من الهوية ودخول الملعب.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="fid-process">
        <header className="section-head">
          <span className="eyebrow">العملية كاملة</span>
          <h2 id="fid-process">البحث كاملًا، <em>كما كان</em></h2>
          <p>الأقسام الأصلية كما هي. يُفتح كل قسم وحده.</p>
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
                <dl className="cs-facts">
                  {facts.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
                </dl>
                <ol className="fid-steps">
                  {steps.map((step, index) => (
                    <li key={step.title} data-reveal><span>{String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.text}</p></li>
                  ))}
                </ol>
              </>)}
              {f.id === 'fp-bench' && (
                <ul className="fid-bench">
                  {benchmarks.map((item) => (
                    <li key={item.title} data-reveal>
                      <figure className="fid-shot"><Zoomable src={`${BASE}/${item.img.src}`} alt={item.img.alt} w={item.img.w} h={item.img.h} /></figure>
                      <span className="fid-year">{item.year}</span>
                      <h3>{item.title}</h3>
                      <p className="fid-lead">{item.about}</p>
                      <details className="fid-more">
                        <summary className="btn btn-line"><span className="when-closed">عرض التفاصيل</span><span className="when-open">إخفاء التفاصيل</span><span className="sr-only">: {item.title}</span></summary>
                        <h4>أبرز ما تعلّمناه</h4>
                        <ul>{item.learnings.map((line) => <li key={line.label}><b>{line.label}.</b> {line.text}</li>)}</ul>
                        {item.source && <p className="fid-source">المصدر: <a href={item.source.href} target="_blank" rel="noopener noreferrer">{item.source.label}<span className="sr-only"> (يُفتح في تبويب جديد)</span></a></p>}
                      </details>
                    </li>
                  ))}
                </ul>
              )}
              {f.id === 'fp-criteria' && (
                <div>
                  <p className="cs-muted">يُعرض كل معيار بالطريقة نفسها: ما يغطيه، وأفضل ممارسة رُصدت في البطولات، وأهميته لـ Fan-ID. والتصفية بحسب المجموعة تساعد على التركيز.</p>
                  <SeeAll label="عرض المعايير كلها (14)"><CriteriaMatrix /></SeeAll>
                </div>
              )}
              {f.id === 'fp-guide' && (
                <div>
                  <p className="cs-muted">تتبع المنصة نظام تصميم جديدًا يلتزم بهوية اللجنة المنظمة المحلية وشركائها، وزارة الرياضة وهيئة الحكومة الرقمية. وقد شكّلت ستة إرشادات هذا العمل.</p>
                  <ol className="fid-guide">
                    {guidelines.map((item, index) => (
                      <li key={item.title} data-reveal>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        {guideFold.head(index, item.title)}
                        <div {...guideFold.body(index)}><p>{item.text}</p></div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {f.id === 'fp-persona' && (<>
                <div className="fid-persona">
                  <div className="fid-persona-card">
                    <img className="fid-persona-photo" src={`${BASE}/persona.svg`} alt="رسم للمشجّع المسافر بوشاح وحقيبة ظهر وبطاقة Fan-ID معلّقة" width={400} height={400} />
                    <span className="fid-persona-tag">شخصية أولية · مشجّع دولي</span>
                    <h3>{kash('المشجّع المسافر')}</h3>
                    <p>مشجّع يسافر إلى البطولة، ويمرّ بالمطار والفندق ومنطقة المشجّعين والمترو وبوابة الملعب.</p>
                    <p className="fid-persona-note">مبنية على البحث المكتبي والمقارنة، لا على مقابلات. ويجب التحقّق منها مع المشجّعين قبل البناء.</p>
                    <p className="fid-persona-seg">ويذكر البحث فئتين أخريين: المشجّعين المتحمّسين، والمشجّعين العابرين.</p>
                  </div>
                  <div className="fid-persona-grid">
                    <div><h4>الأهداف</h4><ul>{persona.goals.map((item) => <li key={item.text}><span>{item.text}</span><em>{item.ref}</em></li>)}</ul></div>
                    <div><h4>الاحتياجات</h4><ul>{persona.needs.map((item) => <li key={item.text}><span>{item.text}</span><em>{item.ref}</em></li>)}</ul></div>
                    <div className="fid-persona-pains"><h4>الإحباطات</h4><ul>{persona.frustrations.map((item) => <li key={item.text}><span>{item.text}</span><em>{item.ref}</em></li>)}</ul></div>
                    <div className="fid-persona-mood">
                      <h4>المشاعر عبر الرحلة</h4>
                      <Curve />
                      <p className="fid-persona-ends"><span>قبل الوصول</span><span>بعد البطولة</span></p>
                      <p>فضول وحذر عند التسجيل، وارتياح في المطار، وارتباك قصير أمام القوائم، وحماس في منطقة المشجّعين، وثقة في يوم المباراة.</p>
                    </div>
                  </div>
                </div>
                <p className="cs-note">يرتبط كل هدف واحتياج وإحباط بمرحلة من الرحلة أو بمعيار من معايير المقارنة.</p>
              </>)}
              {f.id === 'fp-journey' && (<>
                <div className="fid-journey-wrap">
                  <JourneyGrid />
                  <JourneyCards />
                </div>
                <p className="cs-note">منحنى المشاعر قراءة بصرية لصف المشاعر. والقصص والمشاعر فرضيات مستخلصة من المقارنة.</p>
              </>)}
              {f.id === 'fp-principles' && (
                <section className="cs-band" aria-labelledby="fid-principles">
                  <div className="cs-band-inner">
                    <h2 id="fid-principles" data-reveal>خمسة مبادئ لهوية Fan-ID عالية الأمان وواسعة النطاق</h2>
                    <ul className="cs-band-list">
                      {principles.map((item, index) => (
                        <li key={item.title} data-reveal>
                          <span>{String(index + 1).padStart(2, '0')}</span>{principleFold.head(index, item.title)}
                          <div {...principleFold.body(index)}>
                            <p>{item.text}</p>
                            {item.applied ? <small className="fid-applied">مطبّق في إثبات المفهوم · {item.applied}</small> : <small className="fid-applied is-not">لا يظهر بعدُ في إثبات المفهوم</small>}
                          </div>
                        </li>
                      ))}
                    </ul>
                    <p className="fid-applied-note" data-reveal>توضّح الوسوم المبادئ الظاهرة في شاشات إثبات المفهوم، والمبادئ التي بقيت للتصميم.</p>
                    <p className="fid-trends" data-reveal><b>التوجّهات التي دُرست</b>{trends.map((item) => <span key={item}>{item}</span>)}</p>
                  </div>
                </section>
              )}
              {f.id === 'fp-poc' && open[f.id] && (<>
                <CaseJourney project="fan-id"/>
                <section className="cs-section" id="poc" aria-labelledby="fid-poc">
                  <header className="section-head" data-reveal>
                    <h2 id="fid-poc">البحث، <em>كما يظهر في الشاشات</em></h2>
                    <p>سبع شاشات من نموذج إثبات المفهوم، بالترتيب الذي يمرّ به المشجّع، من الشاشة الرئيسية إلى الحجز والسفر وتصريح Fan-ID عند البوابة. وتحمل كل شاشة وسوم المعايير والمبادئ ومراحل الرحلة التي تتوافق معها من هذه الدراسة. وصمّم الواجهات مصمّم المنتجات في الفريق.</p>
                    <p className="cs-note">النطاق: يغطّي نموذج إثبات المفهوم تطبيق المشجّع، من الحجز والسفر حتى تصريح Fan-ID. وكانت مسارات التسجيل والتحقّق من الهوية والموافقة خارج نطاقه، وهي التالية في التصميم (المبدآن 04 و05).</p>
                  </header>
                  <ol className="fid-poc">
                    {pocScreens.map((screen, index) => (
                      <li key={screen.id} data-reveal>
                        <div className="fid-screen"><Zoomable src={`${BASE}/${screen.src}`} alt={screen.alt} w={screen.w} h={screen.h} /></div>
                        <div className="fid-step"><span>{String(index + 1).padStart(2, '0')}</span><strong>{screen.title}</strong></div>
                        <p>{screen.note}</p>
                        <ul className="fid-links" aria-label="روابط إلى البحث">
                          {screen.links.map((link) => <li key={link}>{link}</li>)}
                        </ul>
                      </li>
                    ))}
                  </ol>
                  <div className="fid-answers" data-reveal>
                    <h3 id="fid-answers-title">كيف يجيب نموذج إثبات المفهوم عن البحث</h3>
                    <div className="fid-table-wrap">
                      <table className="fid-table fid-map">
                        <caption className="sr-only">ما طلبه البحث، ومصدره، وكيف يجيب عنه نموذج إثبات المفهوم</caption>
                        <thead>
                          <tr><th scope="col">ما طلبه البحث</th><th scope="col">المصدر</th><th scope="col">كيف أجاب عنه نموذج إثبات المفهوم</th><th scope="col">الشاشات</th></tr>
                        </thead>
                        <tbody>
                          {answers.map((row) => (
                            <tr key={row.asks}>
                              <th scope="row" data-label="ما طلبه البحث"><span className="fid-t">{row.asks}</span></th>
                              <td data-label="المصدر">{row.source}</td>
                              <td data-label="كيف أجاب عنه نموذج إثبات المفهوم" className="fid-why">{row.answer}</td>
                              <td data-label="الشاشات" className="fid-scr">{row.screens}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <ul className="fid-map-cards" aria-labelledby="fid-answers-title">
                      {answers.map((row) => (
                        <li key={row.asks}>
                          <h4>{row.asks}</h4>
                          <dl>
                            <div><dt>المصدر</dt><dd>{row.source}</dd></div>
                            <div className="fid-map-why"><dt>كيف أجاب عنه نموذج إثبات المفهوم</dt><dd>{row.answer}</dd></div>
                            <div><dt>الشاشات</dt><dd className="fid-scr">{row.screens}</dd></div>
                          </dl>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </>)}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow">Fan-ID · كأس آسيا</span>
        <h2 data-reveal>من المقارنات <em>إلى رحلة المشجّع</em></h2>
        <p data-reveal>بحث واحد ترجع إليه الفرق كلها، فيصمّم الجميع للمشجّع نفسه في كل مرحلة.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" /> العودة إلى الأعمال</button>
          <a className="btn btn-line" href="#contact" data-magnetic>التواصل معي <ArrowUpLeft size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">يقتصر عملي هنا على تجربة المستخدم، وصمّم الواجهات مصمّم المنتجات في الفريق.</p>
      </section>
    </article>
  );
}
