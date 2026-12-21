import { createContext, useContext } from 'react';
import { BOOKFAIR_PATH, FANID_PATH, FILM_PATH, STC_PATH, WIJHA_PATH } from './selection';

/* The home page exists in English (/) and Arabic (/ar). Case studies stay in English for now. */
export type Lang = 'en' | 'ar';
export const AR_PATH = '/ar';
export const LangContext = createContext<Lang>('en');
export const useLang = () => useContext(LangContext);
export const langOf = (path: string): Lang => (path === AR_PATH ? 'ar' : 'en');

type Practice = { name: string; path: string; text: string };

export type HomeCopy = {
  skip: string;
  homePath: string;
  otherLang: { href: string; label: string; short: string; lang: Lang };
  nav: { home: string; work: string; about: string; process: string; testimonials: string; contact: string; resume: string };
  aria: { openMenu: string; closeMenu: string; navigation: string; mainNav: string; quickNav: string; backToTop: string; home: string; featured: string; prevProject: string; nextProject: string; prevTestimonial: string; nextTestimonial: string; recommendations: string; contactLinks: string; workInNumbers: string; portrait: string };
  role: string;
  name: [string, string];
  location: string;
  proofTitle: string;
  proof: [string, string, string];
  labTitle: string;
  lab: [string, string];
  pitchTitle: [string, string];
  pitch: string;
  pitchCta: string;
  featured: string;
  selectedWork: string;
  projects: string;
  viewCase: string;
  moreWork: string;
  projectTitles: Record<string, { title: string; detail: string }>;
  status: Record<string, string>;
  stories: Record<string, string>;
  aboutTitle: string;
  aboutLead: string;
  about: [string, string];
  downloadResume: string;
  track: [string, string, string];
  teams: string;
  processTitle: string;
  practice: Practice[];
  explore: string;
  testimonialsTitle: string;
  testimonialsContext: string;
  testimonialsNote?: string;
  viewOnLinkedIn: string;
  readMore: string;
  showLess: string;
  ofRecommendation: (who: string) => string;
  recommendation: (n: number, total: number) => string;
  talk: string;
  availability: string;
  cairo: string;
  backToTop: string;
  closingName: string;
  opening: [string, string, string];
};

const en: HomeCopy = {
  skip: 'Skip to content',
  homePath: '/',
  otherLang: { href: AR_PATH, label: 'اقرأ الصفحة بالعربية', short: 'ع', lang: 'ar' },
  nav: { home: 'Home', work: 'Work', about: 'About', process: 'How I work', testimonials: 'Testimonials', contact: 'Contact', resume: 'Resume' },
  aria: {
    openMenu: 'Open menu', closeMenu: 'Close menu', navigation: 'Navigation', mainNav: 'Main navigation', quickNav: 'Quick navigation',
    backToTop: 'Back to top', home: 'Higazy home', featured: 'Featured projects', prevProject: 'Previous project', nextProject: 'Next project',
    prevTestimonial: 'Previous testimonial', nextTestimonial: 'Next testimonial', recommendations: 'Professional recommendations',
    contactLinks: 'Contact links', workInNumbers: 'Work in numbers', portrait: 'Portrait of Mohamed Higazy',
  },
  role: 'UX Designer',
  name: ['Mohamed', 'Higazy.'],
  location: 'Giza, Egypt',
  proofTitle: 'My work in numbers',
  proof: ['Proofs of concept', 'Advanced to live products', 'UX audits'],
  labTitle: 'Interactive prototyping',
  lab: ['From PoC to', 'prototype.'],
  pitchTitle: ['Making complex', 'services simple.'],
  pitch: 'Many users. Strict rules. Long journeys. I\u00a0turn complex government and enterprise services into one clear experience.',
  pitchCta: 'View selected work',
  featured: 'Featured work',
  selectedWork: 'Selected work',
  projects: 'projects',
  viewCase: 'View case study',
  moreWork: 'More work on Behance',
  projectTitles: {},
  status: {},
  stories: {
    [STC_PATH]: 'I mapped how a field inspector and an admin share one ticket, from assignment to the final report.',
    [FANID_PATH]: 'I compared four tournaments to design a fan journey from registration to the stadium gate.',
    [FILM_PATH]: 'I traced where filmmakers get stuck across three platforms and prioritized ten usability findings.',
    [WIJHA_PATH]: 'I explored how supervisors could review an AI recommendation before assigning work.',
    [BOOKFAIR_PATH]: 'I connected visitor wayfinding and signing queues with the organizer’s view of crowd levels.',
  },
  aboutTitle: 'About me',
  aboutLead: 'I’m Mohamed, a UX Designer based in Giza. I’ve spent over three years designing complex services for government and enterprise teams, from early research to products that went live.',
  about: [
    'At Tabby, I helped customers resolve payment issues across three countries. That experience shaped the questions I asked at TAM. Where does the next step become unclear? Who takes over when something goes wrong?',
    'I use research, service blueprints and interactive prototypes to work through those questions with product and engineering teams.',
  ],
  downloadResume: 'Download resume',
  track: ['Proofs of concept designed', 'Advanced to live products', 'Live products audited'],
  teams: 'Teams I’ve worked with',
  processTitle: 'How I work',
  practice: [
    {name: 'Research & benchmarking', path: FANID_PATH, text: 'I compare how existing products handle a task. For Fan-ID, I looked at how tickets, identity checks and transport worked together across four tournaments.'},
    {name: 'Journey mapping & service design', path: BOOKFAIR_PATH, text: 'I map what a visitor needs alongside the work behind the scenes. At the book fair, that meant connecting a visitor’s route with live crowd information for organizers.'},
    {name: 'Workflow design', path: STC_PATH, text: 'I turn business requirements into user stories and workflows. For STC, I wrote 44 user stories for two roles, inspector and admin, and mapped how one ticket moves between them across 15 screens.'},
    {name: 'UX audits', path: FILM_PATH, text: 'I trace a task across the service, rate blockers by severity and propose fixes. For Film Saudi, four high-severity issues shaped the first round of recommendations.'},
    {name: 'Concept design', path: WIJHA_PATH, text: 'I shape early product and service ideas into concepts and PoC screens a client can react to. For Wijha, a dispatch engine idea became four PoC screens.'},
    {name: 'AI-assisted prototyping', path: '', text: 'I turn proofs of concept into interactive prototypes with AI-assisted coding. I can try a flow, change how it responds to input and review the next version before handoff.'},
  ],
  explore: 'Explore',
  testimonialsTitle: 'In good company',
  testimonialsContext: 'A few words from the people I’ve designed, built and taught alongside.',
  viewOnLinkedIn: 'View on LinkedIn',
  readMore: 'Read more',
  showLess: 'Show less',
  ofRecommendation: (who) => ` of ${who}’s recommendation`,
  recommendation: (n, total) => `Recommendation ${n} of ${total}`,
  talk: 'Let’s talk.',
  availability: 'Open to UX roles in Egypt and Saudi Arabia, remote or hybrid.',
  cairo: 'Cairo',
  backToTop: 'Back to top',
  closingName: 'Higazy.',
  opening: ['Research', 'Design', 'Higazy.'],
};

/* Arabic copy: Modern Standard Arabic in a plain, direct voice that reads naturally in both Egypt and Saudi Arabia.
   Product and company names stay as they are written (STC, Fan-ID, Film Saudi, TAM, Tabby, Behance, LinkedIn);
   method names are in Arabic first, with the English term only where recruiters search for it (PoC).
   Fan-ID is written with word joiners (\u2060) around its hyphen, so an Arabic line never breaks it in two. */
const ar: HomeCopy = {
  skip: 'تخطَّ إلى المحتوى',
  homePath: AR_PATH,
  otherLang: { href: '/', label: 'Read this page in English', short: 'EN', lang: 'en' },
  nav: { home: 'الرئيسية', work: 'أعمالي', about: 'عنّي', process: 'طريقة عملي', testimonials: 'شهادات', contact: 'تواصل', resume: 'السيرة الذاتية' },
  aria: {
    openMenu: 'افتح القائمة', closeMenu: 'أغلق القائمة', navigation: 'التنقل', mainNav: 'التنقل الرئيسي', quickNav: 'تنقل سريع',
    backToTop: 'العودة إلى الأعلى', home: 'الصفحة الرئيسية', featured: 'مشاريع مميزة', prevProject: 'المشروع السابق', nextProject: 'المشروع التالي',
    prevTestimonial: 'الشهادة السابقة', nextTestimonial: 'الشهادة التالية', recommendations: 'توصيات مهنية',
    contactLinks: 'روابط التواصل', workInNumbers: 'عملي بالأرقام', portrait: 'صورة محمد حجازي',
  },
  role: 'مصمم تجربة المستخدم',
  name: ['محمد', 'حجازي.'],
  location: 'الجيزة، مصر',
  proofTitle: 'عملي بالأرقام',
  proof: ['نموذج إثبات مفهوم (PoC)', 'تحوّلت إلى منتجات فعلية', 'تقييم لتجربة المستخدم'],
  labTitle: 'النماذج التفاعلية',
  lab: ['من إثبات المفهوم', 'إلى نموذج يُجرَّب.'],
  pitchTitle: ['أبسّط الخدمات', 'المعقّدة.'],
  pitch: 'مستخدمون كُثر، وأنظمة صارمة، ورحلات طويلة. أحوّل الخدمات الحكومية وخدمات المؤسسات المعقّدة إلى تجربة واحدة واضحة.',
  pitchCta: 'شاهد أعمالي المختارة',
  featured: 'أعمال مميزة',
  selectedWork: 'أعمال مختارة',
  projects: 'مشاريع',
  viewCase: 'اقرأ دراسة الحالة',
  moreWork: 'أعمال أخرى على Behance',
  projectTitles: {
    [STC_PATH]: { title: 'STC Inspector', detail: 'منتج أولي للتفتيش الميداني' },
    [FANID_PATH]: { title: 'Fan\u2060-\u2060ID', detail: 'كأس آسيا' },
    [FILM_PATH]: { title: 'Film Saudi', detail: 'تقييم تجربة منصة' },
    [WIJHA_PATH]: { title: 'وجهة', detail: 'مفهوم لتوزيع المهام بالذكاء الاصطناعي' },
    [BOOKFAIR_PATH]: { title: 'معرض الكتاب الذكي', detail: 'تجربة الزوّار' },
  },
  status: {
    'PoC delivered': 'سُلّم كنموذج إثبات مفهوم',
    'Proof of concept delivered': 'سُلّم كنموذج إثبات مفهوم',
    'Audit delivered': 'سُلّم التقييم',
    'Launched': 'أُطلق',
    'Concept delivered, May 2025': 'سُلّم المفهوم، مايو 2025',
  },
  stories: {
    [STC_PATH]: 'رسمتُ كيف يتشارك المفتّش الميداني والمسؤول تذكرة واحدة، من الإسناد حتى التقرير النهائي.',
    [FANID_PATH]: 'قارنتُ أربع بطولات لأصمّم رحلة المشجّع من التسجيل حتى بوابة الملعب.',
    [FILM_PATH]: 'تتبّعتُ أين يتعثّر صنّاع الأفلام عبر ثلاث منصات، ورتّبتُ عشر ملاحظات في قابلية الاستخدام حسب أولويتها.',
    [WIJHA_PATH]: 'استكشفتُ كيف يراجع المشرفون توصية الذكاء الاصطناعي قبل إسناد العمل.',
    [BOOKFAIR_PATH]: 'ربطتُ إرشاد الزوّار وطوابير التوقيع بما يراه المنظّمون عن مستويات الازدحام.',
  },
  aboutTitle: 'عنّي',
  aboutLead: 'أنا محمد، مصمم تجربة مستخدم من الجيزة. أمضيتُ أكثر من ثلاث سنوات أصمّم خدمات معقّدة لفرق حكومية ومؤسسية، من البحث في البدايات حتى منتجات أُطلقت فعلًا.',
  about: [
    'في Tabby، ساعدتُ العملاء على حل مشكلات الدفع في ثلاث دول. وهذه التجربة هي ما شكّل الأسئلة التي طرحتها في TAM: أين تصبح الخطوة التالية غير واضحة؟ ومن يتولّى الأمر حين يحدث خطأ؟',
    'أستخدم البحث ومخططات الخدمة (Service Blueprints) والنماذج التفاعلية لأعمل على هذه الأسئلة مع فرق المنتج والتطوير.',
  ],
  downloadResume: 'حمّل السيرة الذاتية',
  track: ['نموذج إثبات مفهوم صمّمته', 'تحوّلت إلى منتجات فعلية', 'تقييم لمنتجات قائمة'],
  teams: 'جهات عملتُ معها',
  processTitle: 'طريقة عملي',
  practice: [
    {name: 'البحث والمقارنة المعيارية', path: FANID_PATH, text: 'أقارن كيف تتعامل المنتجات القائمة مع المهمة نفسها. في Fan\u2060-\u2060ID، درستُ كيف عملت التذاكر والتحقق من الهوية والتنقّل معًا عبر أربع بطولات.'},
    {name: 'خرائط الرحلة وتصميم الخدمة', path: BOOKFAIR_PATH, text: 'أرسم ما يحتاجه الزائر جنبًا إلى جنب مع العمل الذي يجري خلف الكواليس. في معرض الكتاب، كان ذلك ربط مسار الزائر بمعلومات الازدحام اللحظية لدى المنظّمين.'},
    {name: 'تصميم مسارات العمل', path: STC_PATH, text: 'أحوّل متطلبات العمل إلى قصص مستخدم ومسارات عمل. في STC، كتبتُ 44 قصة مستخدم لدورين، المفتّش والمسؤول، ورسمتُ انتقال التذكرة الواحدة بينهما عبر 15 شاشة.'},
    {name: 'تقييم تجربة المستخدم', path: FILM_PATH, text: 'أتتبّع المهمة عبر الخدمة كاملة، وأصنّف العوائق حسب شدّتها، وأقترح الحلول. في Film Saudi، حدّدت أربع مشكلات عالية الخطورة أولى جولات التوصيات.'},
    {name: 'تصميم المفاهيم', path: WIJHA_PATH, text: 'أحوّل أفكار المنتجات والخدمات المبكرة إلى مفاهيم وشاشات PoC يتفاعل معها العميل. في وجهة، تحوّلت فكرة محرّك لتوزيع المهام إلى أربع شاشات PoC.'},
    {name: 'النمذجة بمساعدة الذكاء الاصطناعي', path: '', text: 'أحوّل نماذج إثبات المفهوم إلى نماذج تفاعلية بالبرمجة بمساعدة الذكاء الاصطناعي، فأجرّب المسار وأغيّر استجابته للمدخلات وأراجع النسخة التالية قبل التسليم.'},
  ],
  explore: 'استكشف',
  testimonialsTitle: 'بشهادة من عملوا معي',
  testimonialsContext: 'كلمات من أشخاص صمّمتُ وبنيتُ ودرّستُ معهم.',
  testimonialsNote: 'التوصيات بلغتها الأصلية كما كُتبت على LinkedIn.',
  viewOnLinkedIn: 'اقرأها على LinkedIn',
  readMore: 'اقرأ المزيد',
  showLess: 'عرض أقل',
  ofRecommendation: (who) => ` من توصية ${who}`,
  recommendation: (n, total) => `التوصية ${n} من ${total}`,
  talk: 'لنتحدّث.',
  availability: 'متاح لوظائف تجربة المستخدم في مصر والسعودية، عن بُعد أو بنظام هجين.',
  cairo: 'القاهرة',
  backToTop: 'إلى الأعلى',
  closingName: 'حجازي.',
  opening: ['بحث', 'تصميم', 'حجازي.'],
};

export const homeCopy: Record<Lang, HomeCopy> = { en, ar };
export const useCopy = () => homeCopy[useLang()];
