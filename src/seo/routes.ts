/* One source for every page's head: used by the build (static HTML per route, sitemap) and by the app at run time (title, description, canonical). No browser or React imports here, so vite.config.ts can load it too. */

export const SITE_NAME = 'Mohamed Higazy';

export type SeoRoute = {
  path: string;
  title: string;
  description: string;
  /** Path under the site root. Absolute URLs are built from the site address. Bump the ?v= number whenever an image changes, so chat apps and social sites fetch it again instead of showing a cached copy. */
  ogImage: string;
  ogImageAlt: string;
  type: 'website' | 'article';
  /** The page's language. Arabic pages sit under /ar and are written right to left. */
  lang: 'en' | 'ar';
  /** The same page in the other language, for hreflang. */
  alternate: string;
};

export const routes: SeoRoute[] = [
  {
    path: '/',
    title: 'Mohamed Higazy – UX Designer',
    description: 'UX Designer in Giza, Egypt. I turn complex government and enterprise products, with many users and strict rules, into one clear experience.',
    ogImage: '/og/home-customer-experience.jpg',
    ogImageAlt: 'Mohamed Higazy, UX Designer',
    type: 'website',
    lang: 'en',
    alternate: '/ar',
  },
  {
    path: '/work/wijha',
    title: 'Wijha – Dispatch Engine | Mohamed Higazy',
    description: 'Wijha is an AI-powered dispatch engine that decides who should handle each work item, keeping every assignment traceable and human-controlled.',
    ogImage: '/og/wijha.jpg?v=2',
    ogImageAlt: 'Wijha, an AI-powered dispatch engine: a PoC by Mohamed Higazy',
    type: 'article',
    lang: 'en',
    alternate: '/ar/work/wijha',
  },
  {
    path: '/work/stc-inspector',
    title: 'STC Inspector – Field Inspection MVP | Mohamed Higazy',
    description: 'An MVP that connects the inspector on site with the admin who assigns, reviews and closes every inspection.',
    ogImage: '/og/stc-inspector.jpg?v=2',
    ogImageAlt: 'STC Inspector, a field inspection MVP: a UX case study by Mohamed Higazy',
    type: 'article',
    lang: 'en',
    alternate: '/ar/work/stc-inspector',
  },
  {
    path: '/work/fan-id',
    title: 'Fan-ID – AFC Asian Cup | Mohamed Higazy',
    description: 'One Fan-ID for the AFC Under-23 Asian Cup 2026 and the AFC Asian Cup 2027. UX benchmarking, fan journey and principles, through to a proof of concept.',
    ogImage: '/og/fan-id.jpg?v=2',
    ogImageAlt: 'Fan-ID for the AFC Asian Cup: a UX case study by Mohamed Higazy',
    type: 'article',
    lang: 'en',
    alternate: '/ar/work/fan-id',
  },
  {
    path: '/work/film-saudi',
    title: 'Film Saudi – UX Audit | Mohamed Higazy',
    description: "A heuristic evaluation of the Film Saudi platform and the services it connects to, Daw and Abde'a, with findings rated by severity.",
    ogImage: '/og/film-saudi.jpg?v=2',
    ogImageAlt: 'Film Saudi UX audit: a heuristic evaluation by Mohamed Higazy',
    type: 'article',
    lang: 'en',
    alternate: '/ar/work/film-saudi',
  },
  {
    path: '/work/smart-book-fair',
    title: 'Smart Book Fair – Digital Visitor Experience | Mohamed Higazy',
    description: 'A concept for one digital visitor journey at a book fair, from the QR scan at the entrance to the exit survey, with a live map, signing slots and rewards.',
    ogImage: '/og/smart-book-fair.jpg?v=2',
    ogImageAlt: 'Smart Book Fair, an end-to-end concept for the digital visitor experience: an experience design case by Mohamed Higazy',
    type: 'article',
    lang: 'en',
    alternate: '/ar/work/smart-book-fair',
  },
  /* Arabic: written in Arabic from the meaning, not translated line by line. Project names stay in English. The share images are the English ones. */
  {
    path: '/ar',
    title: 'محمد حجازي – مصمم تجربة مستخدم',
    description: 'مصمم تجربة مستخدم في الجيزة، مصر. أصمّم المنتجات الرقمية المعقّدة للجهات الحكومية والشركات، بكثرة مستخدميها وصرامة قواعدها، لتصبح تجربة واحدة واضحة.',
    ogImage: '/og/home-customer-experience.jpg',
    ogImageAlt: 'محمد حجازي، مصمم تجربة مستخدم',
    type: 'website',
    lang: 'ar',
    alternate: '/',
  },
  {
    path: '/ar/work/wijha',
    title: 'Wijha – محرّك لتوزيع المهام | محمد حجازي',
    description: 'Wijha محرّك لتوزيع المهام بالذكاء الاصطناعي، يقرّر من يتولّى كل مهمة، ويُبقي سبب كل تكليف معروفًا والقرار بيد الإنسان.',
    ogImage: '/og/wijha.jpg?v=2',
    ogImageAlt: 'Wijha، محرّك لتوزيع المهام بالذكاء الاصطناعي: نموذج لإثبات المفهوم من تصميم محمد حجازي',
    type: 'article',
    lang: 'ar',
    alternate: '/work/wijha',
  },
  {
    path: '/ar/work/stc-inspector',
    title: 'STC Inspector – منتج أولي للتفتيش الميداني | محمد حجازي',
    description: 'منتج أولي يجمع المفتّش في الموقع والمسؤول الذي يكلّف بكل عملية تفتيش ويراجعها ويغلقها، على تذكرة واحدة.',
    ogImage: '/og/stc-inspector.jpg?v=2',
    ogImageAlt: 'STC Inspector، منتج أولي للتفتيش الميداني: دراسة حالة في تجربة المستخدم لمحمد حجازي',
    type: 'article',
    lang: 'ar',
    alternate: '/work/stc-inspector',
  },
  {
    path: '/ar/work/fan-id',
    title: 'Fan-ID – كأس آسيا | محمد حجازي',
    description: 'هوية رقمية واحدة للمشجّع في كأس آسيا تحت 23 عامًا 2026 وكأس آسيا 2027: مقارنة معيارية لتجربة المستخدم، ورحلة المشجّع ومبادئها، وصولًا إلى نموذج لإثبات المفهوم.',
    ogImage: '/og/fan-id.jpg?v=2',
    ogImageAlt: 'Fan-ID لكأس آسيا: دراسة حالة في تجربة المستخدم لمحمد حجازي',
    type: 'article',
    lang: 'ar',
    alternate: '/work/fan-id',
  },
  {
    path: '/ar/work/film-saudi',
    title: 'Film Saudi – تقييم تجربة المستخدم | محمد حجازي',
    description: 'تقييم وفق مبادئ قابلية الاستخدام لمنصة Film Saudi والخدمتين المرتبطتين بها، ضوء وإبداع، مع ملاحظات مرتّبة حسب الخطورة.',
    ogImage: '/og/film-saudi.jpg?v=2',
    ogImageAlt: 'تقييم تجربة المستخدم في Film Saudi وفق مبادئ قابلية الاستخدام، من إعداد محمد حجازي',
    type: 'article',
    lang: 'ar',
    alternate: '/work/film-saudi',
  },
  {
    path: '/ar/work/smart-book-fair',
    title: 'Smart Book Fair – تجربة الزائر الرقمية | محمد حجازي',
    description: 'مفهوم لرحلة رقمية واحدة لزائر معرض الكتاب، من مسح رمز QR عند المدخل حتى استبيان الخروج، مع خريطة مباشرة ومواعيد للتوقيع ومكافآت.',
    ogImage: '/og/smart-book-fair.jpg?v=2',
    ogImageAlt: 'Smart Book Fair، مفهوم متكامل لتجربة الزائر الرقمية: دراسة حالة في تصميم التجربة لمحمد حجازي',
    type: 'article',
    lang: 'ar',
    alternate: '/work/smart-book-fair',
  },
];

export const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

export const findRoute = (path: string) => routes.find((route) => route.path === normalizePath(path)) ?? routes[0];

/** Joins a site address and a path with no trailing slash, except for the home page. */
export const absoluteUrl = (site: string, path: string) => site.replace(/\/+$/, '') + (path === '/' ? '' : normalizePath(path));

const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The head tags of one route, as HTML. */
/** The page's own address, as written in canonical, og:url, hreflang and the sitemap. The home page keeps its slash. */
export const pageUrl = (site: string, path: string) => absoluteUrl(site, path) + (path === '/' ? '/' : '');

/** hreflang for a route: English, Arabic, and English as the default for everyone else. */
export function alternates(route: SeoRoute, site: string) {
  const en = route.lang === 'en' ? route.path : route.alternate;
  const ar = route.lang === 'ar' ? route.path : route.alternate;
  return [['en', pageUrl(site, en)], ['ar', pageUrl(site, ar)], ['x-default', pageUrl(site, en)]] as const;
}

export function headHtml(route: SeoRoute, site: string) {
  const url = pageUrl(site, route.path);
  const image = site.replace(/\/+$/, '') + route.ogImage;
  return [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...alternates(route, site).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}" />`),
    `<meta property="og:locale" content="${route.lang === 'ar' ? 'ar_AR' : 'en_US'}" />`,
    `<meta property="og:type" content="${route.type}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(route.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n    ');
}
