// the styles come with the English case, which is always loaded
import CaseCover from './CaseCover';
import { SeeAll } from './SeeAll';
import { CaseSummary, useFoldList } from './MobileCase';
import CaseJourney from './CaseJourney';
import { ArrowDown, ArrowRight, ArrowUpLeft } from 'lucide-react';
import { useState } from 'react';
import { FlowDiagram, FlowList, adminFlowAr, adminStepsAr, inspectorFlowAr, inspectorStepsAr } from './StcFlows';
import { Prototype, type ProtoTarget } from './StcPrototype';
import StcDeskResearch, { DeskAnswers } from './StcDeskResearch';
import { kash } from './lang';

/* The STC Inspector case in Arabic. Same structure, ids and classes as StcInspectorCase.tsx, written from its meaning.
   Facts, numbers, roles and status stay exactly as in the English case. */

const meta = [
  { label: 'الدور', value: 'مصمّم تجربة المستخدم' },
  { label: 'السنة', value: '2025' },
  { label: 'الفريق', value: 'مصمّم منتجات (الواجهات)، ومطوّرون' },
  { label: 'الحالة', value: 'أُطلق' },
];

const summary = [
  { label: 'المشكلة', text: 'كيف يبقى المفتّش في الميدان والمسؤول في المكتب على تذكرة واحدة، من لحظة التكليف حتى التقرير النهائي.' },
  { label: 'ما قمتُ به', text: '44 قصة مستخدم، ومسار لكلٍّ من المفتّش والمسؤول، ومرافقة التصميم مع مصمّم المنتجات والمطوّرين حتى التسليم.' },
  { label: 'النتيجة', text: 'أُطلق التطبيق، وتبقى بيانات استخدامه لدى العميل.' },
];

const toc = [
  ['context', 'السياق'],
  ['role', 'دوري'],
  ['decisions', 'القرارات'],
  ['walkthrough', 'الحل'],
  ['outcome', 'النتيجة'],
  ['process', 'العملية كاملة'],
];

const pains: { pain: string; inMvp: boolean; text: string }[] = [
  { pain: 'انخفاض معدلات الالتزام', inMvp: true, text: 'لكل مخالفة درجة خطورة، ونسبة الالتزام تحدّد الإجراء التالي للمسؤول: إشعار تحذير أو شهادة.' },
  { pain: 'نقص الموارد المخصّصة للتفتيش', inMvp: true, text: 'يرى المسؤول معدّل إنجاز كل مفتّش وتذاكره النشطة قبل التكليف، وتعود التذاكر المرفوضة مع سببها، فيُعاد تكليفها بسرعة.' },
  { pain: 'تشتّت البيانات بين مصادر عدة', inMvp: true, text: 'تذكرة واحدة تضم المنشأة، والنموذج، والمخالفات، والصور، وسجل النشاط.' },
  { pain: 'تعطّل سير العمل أثناء التفتيش', inMvp: true, text: 'يُفتح نموذج التفتيش ببيانات الموقع معبّأة مسبقًا، وتُبقي تبويبات الفئات ومؤشر التقدّم الزيارة قصيرة ومرتّبة.' },
  { pain: 'ضعف الوعي بالأنظمة', inMvp: false, text: 'تتبع قوائم المخالفات الأنظمة، أما توعية المنشآت فمؤجّلة إلى مرحلة لاحقة.' },
  { pain: 'تدنّي جودة الخدمة', inMvp: false, text: 'هدف بعيد المدى تدعمه بيانات التفتيش، ولا يحلّه المنتج الأولي وحده.' },
];

type Role = {
  id: 'inspector' | 'admin';
  name: string;
  summary: string;
  activities: number;
  tasks: string[];
  groups: { name: string; stories: string[] }[];
};

/* Each story is written as "what I want|so that", and reads as one sentence. */
const roles: Role[] = [
  {
    "id": "inspector",
    "name": "المفتّش",
    "summary": "مفتّش ميداني مسؤول عن إجراء التفتيش في الموقع وإرسال تقارير موثّقة.",
    "activities": 6,
    "tasks": [
      "تسجيل الدخول بأمان باستخدام بيانات الحساب",
      "منح الأذونات المطلوبة (مثل الموقع الجغرافي)",
      "عرض التذاكر المكلّف بها في قائمة أو على خريطة",
      "قبول المهام أو رفضها",
      "التوجّه إلى الموقع المحدّد",
      "تعبئة نماذج التفتيش وإرفاق الأدلة",
      "تسجيل المخالفات مع درجة الخطورة والإجراءات التصحيحية",
      "مراجعة تقرير التفتيش وإرساله"
    ],
    "groups": [
      {
        "name": "المصادقة وبدء الجلسة",
        "stories": [
          "لوحة تعرض التذاكر المكلّف بها والمقبولة والمرسَلة|أتابع كل مهامي بسهولة",
          "أن أرى المهام على خريطة مع مؤشرات المسافة|أقدّم عمليات التفتيش القريبة بكفاءة",
          "أن أفتح التذكرة لأراجع تفاصيلها كاملة (اسم الموقع، والنوع، وجهة الاتصال، والأولوية، والموعد النهائي)|أعرف المطلوب قبل قبولها",
          "أن أرفض المهمة مع ذكر السبب (مثل تعارض المواعيد أو عدم التفرّغ)|يعيد المسؤول تكليفها بما يناسب",
          "إشعارًا عند تكليفي بتذكرة جديدة|أعرف المستجدات لحظة حدوثها"
        ]
      },
      {
        "name": "التوجّه إلى الموقع",
        "stories": [
          "أن أفتح الملاحة من التذكرة مباشرة|أصل إلى موقع التفتيش بكفاءة",
          "أن يكتشف النظام وصولي إلى الموقع تلقائيًا|يُسجَّل وصولي دون إدخال يدوي",
          "أن أسجّل وصولي يدويًا إذا تعذّر تحديده عبر GPS|يحتفظ النظام بتوقيت دقيق رغم ذلك",
          "أن تتغيّر حالة التذكرة إلى «في الموقع»|أعرف أن النظام سجّل وصولي",
          "أن يبدأ مؤقّت الزيارة تلقائيًا عند وصولي|يُحتسب وقتي في الموقع بدقة لأغراض مدة الإنجاز المتفق عليها (SLA)"
        ]
      },
      {
        "name": "إدارة عمليات التفتيش الجارية",
        "stories": [
          "أن أفتح نموذج تفتيش مرنًا معبّأً مسبقًا ببيانات الموقع|أبدأ تسجيل النتائج بسرعة",
          "أن أكمل أقسام النموذج بخانات الاختيار وحقول النص والقوائم المنسدلة|أسجّل بيانات منظّمة بسهولة",
          "أن أواصل التفتيش دون اتصال إذا انقطعت الشبكة|أُتمّ المهمة دون تعطّل",
          "أن أحدّد كل قسم من النموذج بأنه مكتمل|أتابع تقدّمي في التفتيش"
        ]
      },
      {
        "name": "تسجيل المخالفات وتصنيفها",
        "stories": [
          "أن أسجّل مخالفة لأي بند لم يجتز التفتيش|يُوثَّق عدم الالتزام بوضوح",
          "أن أختار نوع المخالفة ودرجة خطورتها من قائمة محدّدة|تبقى السجلات متّسقة مع الأنظمة",
          "أن أضيف صورًا وملاحظات وأهدافًا للإجراء التصحيحي لكل مخالفة|يمكن تتبّع المشكلات والتصرّف حيالها"
        ]
      },
      {
        "name": "إرسال التقرير وإنهاؤه",
        "stories": [
          "أن أراجع ملخّص التفتيش بنتائجه وصوره ومخالفاته|أتأكّد من دقته قبل الإرسال",
          "أن أعدّل أي قسم من النموذج قبل الإرسال النهائي|أصحّح الأخطاء بسهولة",
          "رسالة تأكيد واضحة بعد رفع تقريري|أعرف أن النظام استلمه",
          "أن يُشعرني النظام إذا طلب المسؤول توضيحًا|أقدّم المعلومات الإضافية سريعًا"
        ]
      },
      {
        "name": "ما بعد الإرسال والتوضيح",
        "stories": [
          "أن تصلني طلبات التوضيح من المسؤول داخل التطبيق|أراجع الملاحظات في التذكرة نفسها",
          "أن أضيف ملاحظات أو صورًا أو تصحيحات ردًّا على ملاحظات المسؤول|يبقى سجل التفتيش دقيقًا ومكتملًا",
          "إشعارًا عند إغلاق التذكرة رسميًا|أتأكّد من انتهاء دورة التفتيش"
        ]
      }
    ]
  },
  {
    "id": "admin",
    "name": "المسؤول",
    "summary": "يدير عمليات التفتيش، ويكلّف بالمهام، ويتابع التقدّم، ويراجع التقارير المرسَلة.",
    "activities": 5,
    "tasks": [
      "عرض لوحة المتابعة بالمؤشرات وحالات التذاكر",
      "إنشاء تذاكر تفتيش جديدة وتكليفها",
      "تكليف مفتّش آخر أو إرسال تذكير",
      "مراجعة التقارير المرسَلة وأدلتها",
      "طلب توضيح أو وثائق إضافية",
      "إغلاق التذاكر أو فتح تذاكر متابعة"
    ],
    "groups": [
      {
        "name": "متابعة الأداء التشغيلي",
        "stories": [
          "لوحة متابعة لحظية لعمليات التفتيش الجارية والمكتملة|أتابع الأداء التشغيلي اليومي",
          "أن أفرز عمليات التفتيش بحسب الحالة (جديدة، مُسندة، قيد المراجعة، مغلقة)|أركّز على مراحل محدّدة من سير العمل",
          "أن أرى مؤشرات الأداء الرئيسية (الالتزام بمدد الإنجاز، والتذاكر المتأخرة، وأكثر المخالفات تكرارًا)|أكتشف مواضع التعثّر المحتملة",
          "تنبيهات عند تجاوز التذاكر مدد الإنجاز المتفق عليها|أتّخذ الإجراء التصحيحي في وقته"
        ]
      },
      {
        "name": "إنشاء تذاكر التفتيش وتكليفها",
        "stories": [
          "أن أنشئ تذاكر تفتيش جديدة ببيانات الموقع ونوعه وتاريخ الاستحقاق|تُجدوَل عمليات التفتيش وتُتابَع كما ينبغي",
          "أن تُسنَد التذاكر تلقائيًا بحسب قرب المفتّش وحجم عمله|يبقى توزيع المهام فعّالًا",
          "أن أكلّف مفتّشًا محدّدًا يدويًا عند الحاجة|أتعامل مع الحالات الخاصة والمواقع عالية الأولوية",
          "أن يحدّد النظام مدد الإنجاز تلقائيًا بحسب نوع التفتيش|تتّسق المواعيد النهائية مع السياسة المعتمدة",
          "أن يرسل النظام إشعارات فورية إلى المفتّشين عند التكليف|يبدؤوا العمل دون تأخير"
        ]
      },
      {
        "name": "إدارة عمليات التفتيش الجارية",
        "stories": [
          "أن أعيد تكليف التذاكر إذا تعذّر على المفتّش أداؤها أو تأخّر|يستمر العمل بسلاسة",
          "أن أرسل تذكيرات أو رسائل تصعيد لعمليات التفتيش المعلّقة|يتحرّك المفتّشون قبل تجاوز مدد الإنجاز",
          "أن أرى مواقع المفتّشين لحظيًا وتقدّم مهامهم|أتحقّق من التغطية الميدانية وكفاءتها",
          "أن تُسجَّل كل تغييرات التكليف (إعادة التكليف، والتذكيرات، والتعليقات)|يبقى سجل التدقيق قائمًا للمساءلة"
        ]
      },
      {
        "name": "مراجعة التقارير المرسَلة",
        "stories": [
          "أن أفتح تقارير التفتيش المرسَلة بكل أدلتها وتوقيتاتها ومواقعها الجغرافية|أتحقّق من صحتها ودقتها",
          "أن أفرز التقارير أو أرتّبها بحسب الأولوية أو خطورة المخالفات|أراجع عمليات التفتيش الحرجة أولًا",
          "أن أضيف تعليقات أو ملاحظات داخل التقرير|يعرف المفتّشون التصحيحات أو التحسينات المطلوبة"
        ]
      },
      {
        "name": "التوضيح أو الإغلاق أو المتابعة",
        "stories": [
          "أن أطلب من المفتّشين توضيح التقارير الناقصة أو غير الواضحة|تبقى البيانات دقيقة",
          "أن أعيد فتح التذاكر لتفتيش جديد إذا كشف التوضيح عن أدلة ناقصة|يستوفي التفتيش معايير الجودة",
          "أن تُنشأ تذاكر المتابعة تلقائيًا عند حلول موعد الإجراءات التصحيحية|يُتابَع الالتزام باستمرار",
          "أن أغلق التذاكر بعد التحقّق من التقارير واعتمادها|تكتمل دورة التفتيش كما ينبغي"
        ]
      }
    ]
  }
];

const lifecycle: { side: string; steps: string[]; branch?: string[] }[] = [
  { side: 'جانب المفتّش', steps: ['مُسندة', 'مقبولة', 'في الموقع', 'قيد التنفيذ', 'مُرسَلة (قيد المراجعة)', 'مغلقة'] },
  { side: 'جانب المسؤول', steps: ['جديدة', 'مُسندة', 'قيد المراجعة'], branch: ['مغلقة', 'متابعة', 'توضيح'] },
];

const ADMIN = 'المسؤول', INSPECTOR = 'المفتّش';
const handoffs = [
  { from: ADMIN, to: INSPECTOR, text: 'تُنشأ التذكرة وتُسند، فتظهر في مهام المفتّش.' },
  { from: INSPECTOR, to: ADMIN, text: 'تعود التذكرة المرفوضة مع سببها، فيعيد المسؤول تكليفها.' },
  { from: INSPECTOR, to: ADMIN, text: 'ينتظر التقرير المرسَل المراجعة، بمخالفاته وأدلته.' },
  { from: ADMIN, to: INSPECTOR, text: 'إذا لم يكن التقرير واضحًا، يطلب المسؤول توضيحًا، ويجيب المفتّش في التذكرة نفسها.' },
];

type Tag = { label: string; to: ProtoTarget | { flow: 'inspector' | 'admin' } };

const decisions: { q: string; options: string[]; chosen: number; we: string; why: string; trade: string; screens: Tag[] }[] = [
  {
    q: 'مفتّش لا يستطيع قبول التذكرة',
    options: ['تُترك التذكرة دون ردّ', 'رفض مع ذكر السبب'],
    chosen: 1,
    we: 'يرفض المفتّش التذكرة ويذكر السبب، ثم يعود إلى قائمته.',
    why: 'حين يعرف المسؤول سبب الرفض، يعيد تكليف التذكرة بسرعة. لذلك يختار المفتّش السبب من قائمة قصيرة، ويضيف تفاصيل إن احتاج.',
    trade: 'الثمن خطوة إضافية على المفتّش. وتفقد الأسباب قيمتها إن طالت القائمة أو صارت عامة.',
    screens: [
      { label: 'تطبيق المفتّش · رفض التذكرة', to: { tab: 'inspector', path: 'reject', screen: 'reject' } },
      { label: 'مسار المسؤول · تكليف مفتّش آخر', to: { flow: 'admin' } },
    ],
  },
  {
    q: 'مخالفة بنص حرّ أم بتصنيف ثابت؟',
    options: ['نص حر', 'تصنيف محدّد'],
    chosen: 1,
    we: 'يختار المفتّش المنطقة والفئة ودرجة الخطورة من قوائم جاهزة، ثم يضيف وصفًا وصورًا.',
    why: 'القوائم الجاهزة تُبقي السجلات متّسقة مع الأنظمة، فتصل كل مخالفة إلى المسؤول بدرجة خطورتها وأدلتها ورقم مرجعي.',
    trade: 'لا تغطي قائمة ثابتة كل حالة، لذلك بقي الوصف الحرّ إلى جانبها.',
    screens: [
      { label: 'تطبيق المفتّش · الإبلاغ عن مخالفة', to: { tab: 'inspector', path: 'accept', screen: 'violation' } },
      { label: 'تطبيق المفتّش · إرسال المخالفة', to: { tab: 'inspector', path: 'accept', screen: 'violation-sent' } },
    ],
  },
  {
    q: 'إلى أين يقود التقرير المكتمل؟',
    options: ['إجراء عام واحد', 'خطوة تحدّدها النتيجة'],
    chosen: 1,
    we: 'نسبة الالتزام تقرّر الإجراء الأساسي: إشعار تحذير إن لم تلتزم المنشأة، وشهادة إن التزمت.',
    why: 'تمرّ على المسؤول تقارير كثيرة، ووضع الإجراء الصحيح في الواجهة يوفّر عليه البحث عنه داخل التذكرة.',
    trade: 'قد يتّبع المسؤول الإجراء المقترح دون أن يقرأ التقرير، لذلك بقي التقرير كاملًا وسجل النشاط في اللوحة نفسها.',
    screens: [
      { label: 'لوحة المسؤول · تذكرة بنتيجة 32%', to: { tab: 'admin', path: 'review', screen: 'ticket-noncompliant' } },
      { label: 'لوحة المسؤول · تذكرة بنتيجة 75%', to: { tab: 'admin', path: 'review', screen: 'ticket-compliant' } },
    ],
  },
];

function Foundation() {
  const [roleId, setRoleId] = useState<Role['id']>('inspector');
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [tasksOpen, setTasksOpen] = useState(false);
  const role = roles.find((r) => r.id === roleId)!;
  const total = role.groups.reduce((n, g) => n + g.stories.length, 0);
  const who = role.name;
  return (
    <>
      <div className="stc-found-top">
        <div className="stc-seg" role="group" aria-label="الدور">
          {roles.map((r) => <button key={r.id} type="button" aria-pressed={roleId === r.id} onClick={() => setRoleId(r.id)} data-magnetic>{r.name}</button>)}
        </div>
        <label className="stc-switch">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />
          <span aria-hidden="true" />
          عرض القصص كاملة
        </label>
      </div>
      <p className="stc-found-sum"><b>{who}:</b> {role.summary} <span>{role.activities} أنشطة، و{role.tasks.length} مهام، و{total} قصة مستخدم.</span></p>
      <button type="button" className="stc-more stc-tasks-btn" aria-expanded={tasksOpen} aria-controls="stc-tasks" onClick={() => setTasksOpen((v) => !v)} data-magnetic>
        {tasksOpen ? `إخفاء المهام (${role.tasks.length})` : `عرض المهام (${role.tasks.length})`}
      </button>
      <ul className="stc-tasks" id="stc-tasks" aria-label="مهام المستخدم" hidden={!tasksOpen}>{role.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
      <h3 className="stc-small-h">قصص المستخدمين</h3>
      <SeeAll label={`عرض قصص المستخدمين كلها (${total})`}>
      <ol className="stc-map">
        {role.groups.map((g, gi) => {
          const key = `${roleId}-${gi}`;
          const isOpen = all || !!open[key];
          const shown = isOpen ? g.stories : g.stories.slice(0, 1);
          const more = g.stories.length - 1;
          return (
            <li key={g.name}>
              <header><span>{String(gi + 1).padStart(2, '0')}</span><h4>{g.name}</h4><small>{g.stories.length} قصص</small></header>
              <ul id={`stc-stories-${key}`}>
                {shown.map((st) => {
                  const [want, so] = st.split('|');
                  return <li key={st}><b>بصفتي {who}،</b> أريد {want}{so && all && <em>، حتى {so}</em>}.</li>;
                })}
              </ul>
              {more > 0 && !all && (
                <button type="button" className="stc-more" aria-expanded={isOpen} aria-controls={`stc-stories-${key}`} onClick={() => setOpen((o) => ({ ...o, [key]: !isOpen }))} data-magnetic>
                  {isOpen ? 'عرض أقل' : `عرض ${more} قصص أخرى`}<span className="sr-only"> في {g.name}</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
      </SeeAll>
    </>
  );
}

function Flows({ tab, setTab }: { tab: 'inspector' | 'admin'; setTab: (t: 'inspector' | 'admin') => void }) {
  return (
    <>
      <div className="stc-seg" role="group" aria-label="المسار">
        <button type="button" aria-pressed={tab === 'inspector'} onClick={() => setTab('inspector')} data-magnetic>مسار المفتّش</button>
        <button type="button" aria-pressed={tab === 'admin'} onClick={() => setTab('admin')} data-magnetic>مسار المسؤول</button>
      </div>
      <div className="stc-flow-wrap">
        {tab === 'inspector'
          ? <FlowDiagram flow={inspectorFlowAr} label="مسار المفتّش: تسجيل الدخول، ثم عرض المهام، ثم فتح المهمة وقبولها أو رفضها. يتطلّب الرفض ذكر السبب والعودة إلى القائمة. وتقود المهمة المقبولة إلى التوجّه للموقع، وبدء التفتيش، وتسجيل المخالفات، ثم المراجعة والإرسال، مع حلقة للتوضيح قبل النهاية." />
          : <FlowDiagram flow={adminFlowAr} label="مسار المسؤول: الدخول، ثم لوحة المتابعة، ثم إنشاء تذكرة (بياناتها، والتكليف التلقائي أو اليدوي) أو إدارة عمليات التفتيش (متابعة التذاكر، وإعادة التكليف، وإرسال التذكيرات، وإضافة الملاحظات). تُراجَع عمليات التفتيش المكتملة: غير الواضح منها يعود للتوضيح، والواضح يُستكمل ويُغلق." />}
        <div className="stc-flow-list"><FlowList steps={tab === 'inspector' ? inspectorStepsAr : adminStepsAr} /></div>
      </div>
      <h3 className="stc-small-h">كيف تتغيّر حالة التذكرة</h3>
      <div className="stc-life">
        {lifecycle.map((row) => (
          <div key={row.side} className="stc-life-row">
            <p>{row.side}</p>
            <ol>
              {row.steps.map((step) => <li key={step}>{step}</li>)}
              {row.branch && <li className="is-branch"><span className="sr-only">ثم واحدة من: </span>{row.branch.map((b) => <b key={b}>{b}</b>)}</li>}
            </ol>
          </div>
        ))}
      </div>
      <h3 className="stc-small-h">حيث يلتقي المساران</h3>
      <ol className="stc-handoffs">
        {handoffs.map((h, i) => (
          <li key={h.text}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <p className="stc-ho-dir">{h.from} <i aria-hidden="true">&larr;</i> {h.to}</p>
            <p>{h.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

type Shot = { src: string; alt: string; label: string; note: string; x: number; y: number; crop?: boolean };
const decShots: { kind: 'phone' | 'web'; pair: Shot[] }[] = [
  { kind: 'phone', pair: [
    { src: 'm-ticket.webp', label: 'تفاصيل التذكرة', note: 'الرفض والقبول متجاوران، فلا تطلب الشاشة من المفتّش إلا قرارًا واحدًا.', x: 6, y: 88, alt: 'تفاصيل تذكرة فندق Golden Sands، وزرّا الرفض والقبول أسفلها.' },
    { src: 'm-reject.webp', label: 'رفض التذكرة', note: 'السبب من قائمة قصيرة، وحقل للتفاصيل عند الحاجة.', x: 1, y: 69, alt: 'نافذة رفض التذكرة: قائمة أسباب الرفض، وحقل للتفاصيل، وزر الإرسال.' }] },
  { kind: 'phone', pair: [
    { src: 'm-violation.webp', label: 'الإبلاغ عن مخالفة', note: 'المنطقة والفئة والخطورة من قوائم، ثم الوصف والصور.', x: 1, y: 59, alt: 'نموذج الإبلاغ عن مخالفة: المنطقة، والفئة مع وسم الخطورة «كبيرة»، والوصف، وصور الأدلة.' },
    { src: 'm-violation-sent.webp', label: 'إرسال المخالفة', note: 'رسالة تؤكد وصول المخالفة إلى المسؤول، برقمها المرجعي.', x: 50, y: 63, alt: 'تأكيد: أُرسلت المخالفة VM-0014 إلى المسؤول.' }] },
  { kind: 'web', pair: [
    { src: 'a-ticket-noncompliant.webp', label: 'النتيجة 32%', note: 'تقرير لم تلتزم فيه المنشأة: إشعار التحذير أولًا.', x: 5, y: 74, crop: true, alt: 'لوحة تذكرة المسؤول بنسبة التزام 32% وإجراء إشعار التحذير.' },
    { src: 'a-ticket-compliant.webp', label: 'النتيجة 75%', note: 'تقرير التزمت فيه المنشأة: الشهادة أولًا.', x: 5, y: 74, crop: true, alt: 'لوحة تذكرة المسؤول بنسبة التزام 75% وإجراء إصدار الشهادة.' }] },
];

const fold = [
  { id: 'fp-context', label: 'نقاط الألم والنطاق', meta: '6 نقاط ألم، منها 4 في المنتج الأولي · 3 مستخدمين، منهم 2 في المنتج الأولي' },
  { id: 'fp-foundation', label: 'مهام المستخدمين وقصصهم', meta: '14 مهمة · 44 قصة مستخدم، مجمّعة بحسب النشاط' },
  { id: 'fp-flows', label: 'المسارات وحالات التذكرة ونقاط التسليم', meta: 'مخطّطان للمسارات · دورة حياة التذكرة · 4 نقاط تسليم' },
  { id: 'fp-proto', label: 'النموذج التفاعلي', meta: 'تطبيقان · 4 مسارات موجّهة · 15 شاشة مسلَّمة' },
];
const LETTERS = ['أ', 'ب', 'ج', 'د'];

export default function StcInspectorCaseAr({ onBack }: { onBack: () => void }) {
  const painFold = useFoldList('stc-pain');
  const [target, setTarget] = useState<ProtoTarget | null>(null);
  const [flowTab, setFlowTab] = useState<'inspector' | 'admin'>('inspector');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const setFold = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));
  const allOpen = fold.every((f) => open[f.id]);
  const reveal = (id: string, then?: () => void) => {
    setFold(id, true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById(id)?.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible', 'in', 'revealed'));
      (then ?? (() => document.getElementById(id)?.scrollIntoView({ block: 'start' })))();
    }));
  };
  const openTag = (tag: Tag) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';
    if ('flow' in tag.to) {
      setFlowTab(tag.to.flow);
      reveal('fp-flows', () => document.getElementById('flows')?.scrollIntoView({ behavior, block: 'start' }));
      return;
    }
    setTarget({ ...tag.to });
    reveal('fp-proto', () => document.querySelector('.stc-proto')?.scrollIntoView({ behavior, block: 'start' }));
    window.setTimeout(() => document.querySelector<HTMLElement>('.stc-stage')?.focus({ preventScroll: true }), reduce ? 50 : 700);
  };
  const More = ({ to, children }: { to: string; children: string }) => (
    <button type="button" className="stc-more mk-more" onClick={() => reveal(to)} data-magnetic>{children} <ArrowDown size={14} strokeWidth={1.8} aria-hidden="true" /></button>
  );
  return (
    <article className="cs stc mk" aria-labelledby="stc-title">
      <header className="cs-hero">
        <p className="eyebrow">دراسة حالة · التفتيش الميداني · الالتزام في قطاع الضيافة</p>
        <h1 id="stc-title" lang="en">STC Inspector</h1>
        <p className="case-subtitle">منصة تجمع المفتّش في الميدان والمسؤول في المكتب على تذكرة واحدة.</p>
        <p className="cs-lead">صغتُ 44 قصة مستخدم، ورسمتُ مسار كلٍّ من المفتّش والمسؤول، ثم رافقتُ مصمّم المنتجات والمطوّرين حتى التسليم. وقد أُطلق التطبيق.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta">
          {meta.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="stc-inspector"/>
        <dl className="mk-tldr" aria-label="باختصار">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="في دراسة الحالة هذه">
          {toc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">تُقرأ القصة في نحو 5 دقائق، والعملية كاملة مطويّة في آخر الصفحة.</p>
      </header>

      <section className="cs-section mk-ctx" id="context" aria-labelledby="stc-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · السياق</span>
          <h2 id="stc-context">شخصان وراء <em>كل عملية تفتيش</em></h2>
          <div className="mk-head-aside">
            <p>نفّذت STC هذا المشروع مع وزارة السياحة. وتخدم المنصة قطاع الضيافة في المملكة العربية السعودية، بدءًا بالفنادق من فئة ثلاث نجوم فأقل.</p>
            <p>المفتّش ينفّذ الزيارة في الموقع، والمسؤول يكلّفه ويراجع تقريره ويغلق التذكرة. ومهمة المنتج أن يُبقي عمل الاثنين متّصلًا خطوة بخطوة.</p>
          </div>
        </header>
        <div className="mk-duo" data-reveal>
          <div className="mk-person">
            <div className="mk-person-txt"><span className="mk-kicker">في الموقع</span><h3>{kash('المفتّش')}</h3><p>{roles[0].summary}</p></div>
            <figure className="mk-phone"><img src="/case/stc-inspector/m-home.webp" alt="الشاشة الرئيسية لتطبيق المفتّش: عدّادات التذاكر الجديدة والمكتملة والمعلّقة، ثم التذاكر الجديدة." loading="lazy" /></figure>
          </div>
          <div className="mk-ticket" aria-label="حيث يلتقي الدوران">
            <span className="mk-kicker">حيث يلتقي المساران</span>
            <h3>تذكرة واحدة تنتقل بينهما أربع مرات</h3>
            <ol>
              {handoffs.map((h) => <li key={h.text} className={h.from === ADMIN ? 'is-right' : 'is-left'}><b>{h.from} <i aria-hidden="true">←</i> {h.to}</b><span>{h.text}</span></li>)}
            </ol>
          </div>
          <div className="mk-person">
            <div className="mk-person-txt"><span className="mk-kicker">في المكتب</span><h3>{kash('المسؤول')}</h3><p>{roles[1].summary}</p></div>
            <figure className="mk-web"><img src="/case/stc-inspector/a-dashboard.webp" alt="لوحة متابعة المسؤول بأعداد عمليات التفتيش وأحدث التذاكر." loading="lazy" /></figure>
          </div>
        </div>
        <StcDeskResearch>
          <More to="fp-context">عرض ما قدّمه المنتج الأولي لها</More>
        </StcDeskResearch>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="stc-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · دوري</span>
          <h2 id="stc-role">من 44 قصة مستخدم <em>إلى 15 شاشة</em></h2>
          <div className="mk-head-aside">
            <p>صغتُ قصص المستخدمين ومسارات الاستخدام لتطبيق المفتّش ولوحة المسؤول، ثم رافقتُ التصميم في جولات المراجعة مع مصمّم المنتجات والمطوّرين حتى التسليم.</p>
            <p className="mk-small">أما الواجهات فمن تصميم مصمّم المنتجات.</p>
            <More to="fp-foundation">قراءة قصص المستخدمين كلها (44)</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="من القصص إلى الشاشات">
          {[['44', 'قصة مستخدم', 'لدورين'], ['2', 'مساران كاملان', 'للمفتّش والمسؤول'], ['4', 'نقاط تسليم', 'حيث يلتقي المساران'], ['15', 'شاشة في المنتج الأولي', 'تطبيق المفتّش ولوحة المسؤول']].map(([n, l, s]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{s}</small></li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-decs" id="decisions" aria-labelledby="stc-decisions">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · القرارات الأساسية</span>
          <h2 id="stc-decisions">ثلاثة قرارات <em>وراء الشاشات</em></h2>
          <div className="mk-head-aside"><p>حُسم كل قرار بين خيارين، والشاشات تُظهر ما اعتُمد منهما.</p></div>
        </header>
        <ol className="mk-dec">
          {decisions.map((item, index) => (
            <li key={item.q} className={index % 2 ? 'is-flip' : undefined}>
              <div className="mk-dec-txt" data-reveal>
                <span className="mk-dec-n">{String(index + 1).padStart(2, '0')}</span>
                <h3>{item.q}</h3>
                <ul className="mk-opts" aria-label="الخيارات">
                  {item.options.map((option, oi) => (
                    <li key={option} className={oi === item.chosen ? 'is-chosen' : undefined}>
                      <small>{oi === item.chosen ? 'ما اعتمدناه' : 'البديل'}</small>{option}
                    </li>
                  ))}
                </ul>
                <p className="mk-we">{item.we}</p>
                <dl className="mk-why">
                  <div><dt>لماذا</dt><dd>{item.why}</dd></div>
                  <div><dt>الثمن</dt><dd>{item.trade}</dd></div>
                </dl>
                <ul className="fid-links stc-tags" aria-label="أين تراه">
                  {item.screens.map((tag) => (
                    <li key={tag.label}>
                      <button type="button" onClick={() => openTag(tag)} aria-label={`عرضه في ${'flow' in tag.to ? 'المسارات' : 'النموذج التفاعلي'}: ${tag.label.replace(' · ', '، ')}`} data-magnetic>
                        {tag.label}<ArrowDown size={13} strokeWidth={1.8} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`mk-stage is-${decShots[index].kind}`} data-reveal>
                {decShots[index].pair.map((shot, si) => (
                  <figure key={shot.src}>
                    <figcaption className="mk-shot-label">{shot.label}</figcaption>
                    <div className={`mk-frame${shot.crop ? ' is-crop' : ''}`}>
                      <img src={`/case/stc-inspector/${shot.src}`} alt={shot.alt} loading="lazy" />
                      <span className="mk-pin" style={{ left: `${shot.x}%`, top: `${shot.y}%` }} aria-hidden="true">{si + 1}</span>
                    </div>
                    <p className="mk-shot-note"><b aria-hidden="true">{si + 1}</b>{shot.note}</p>
                  </figure>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-sol" aria-labelledby="stc-solution">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · الحل</span>
          <h2 id="stc-solution">من التكليف حتى التقرير الموثّق، <em>على تذكرة واحدة</em></h2>
          <div className="mk-head-aside">
            <p>في الموقع، يفتح المفتّش الزيارة ويملأ النموذج ويسجّل المخالفات. وفي المكتب، يتابع المسؤول كل تذكرة من لوحة المتابعة، ويتصرّف بحسب التقرير.</p>
            <More to="fp-proto">فتح النموذج التفاعلي</More>
          </div>
        </header>
      </section>
      <CaseJourney project="stc-inspector"/>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · النتيجة</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">أين يقف المشروع اليوم</span>
          <p>أُطلق التطبيق. ونحن فريق استشاري يسلّم عند انتهاء المشروع، فلا تصلنا بيانات الاستخدام بعد الإطلاق. لذلك تركّز هذه الدراسة على مسار العمل الذي سلّمناه.</p>
          <p className="fid-gap">خارج هذه الشاشات: الواجهات العربية من اليمين إلى اليسار، والعمل دون اتصال، وأقسام التذاكر والتدقيق والإعدادات في التطبيق.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">ما تعلّمته</span>
          <p>رسالة النجاح بعد إرسال المخالفة جاءت من مراجعة المطوّرين، لا من مراجعة التصميم. لذلك سأُشرك المطوّرين في مراجعة المسارات من البداية، لتظهر هذه الثغرات أثناء التصميم لا عند التسليم.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="stc-process">
        <header className="section-head">
          <span className="eyebrow">العملية كاملة</span>
          <h2 id="stc-process">كل ما وراء <em>القصة</em></h2>
          <p>تفاصيل العمل كلها هنا، كما سُلّمت. يُفتح كل قسم وحده، وقراءتها كاملة تستغرق نحو 15 دقيقة.</p>
          <button type="button" className="btn btn-line mk-all" onClick={() => setOpen(Object.fromEntries(fold.map((f) => [f.id, !allOpen])))} data-magnetic>{allOpen ? 'إغلاق الكل' : 'فتح الكل'}</button>
        </header>
        {fold.map((f, i) => (
          <details key={f.id} id={f.id} className="mk-fold" open={!!open[f.id]} onToggle={(e) => setFold(f.id, (e.currentTarget as HTMLDetailsElement).open)}>
            <summary>
              <span className="mk-letter">{LETTERS[i]}</span>
              <span className="mk-sum"><b>{f.label}</b><small>{f.meta}</small></span>
              <span className="mk-plus" aria-hidden="true">+</span>
            </summary>
            <div className="mk-in">
              {f.id === 'fp-context' && (
                <div>
                  <h3 className="stc-small-h dr-plan-h">{'ما خطّط له المفهوم لكل جانب'}</h3>
                  <DeskAnswers />
                  <h3 className="stc-small-h">نقاط الألم كما طرحتها فرق المشروع، وما فعله المنتج الأولي بكل منها</h3>
                  <ul className="stc-pains">
                    {pains.map((p, index) => (
                      <li key={p.pain} className={p.inMvp ? undefined : 'is-out'}>
                        {painFold.head(index, p.pain, 'h4')}
                        <small>{p.inMvp ? 'في المنتج الأولي' : 'خارج المنتج الأولي'}</small>
                        <div {...painFold.body(index)}><p>{p.text}</p></div>
                      </li>
                    ))}
                  </ul>
                  <p className="stc-scope-sum">شمل المفهوم ثلاثة مستخدمين، واكتفى المنتج الأولي بالاثنين اللذين تقوم عليهما عملية التفتيش.</p>
                  <ul className="stc-roles">
                    {roles.map((r) => (
                      <li key={r.id}>
                        <h3>{r.name}</h3>
                        <span className="stc-badge">في المنتج الأولي</span>
                        <p>{r.summary}</p>
                        <small>{r.activities} أنشطة · {r.tasks.length} مهام · {r.groups.reduce((n, g) => n + g.stories.length, 0)} قصة</small>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {f.id === 'fp-foundation' && <div id="foundation"><Foundation /></div>}
              {f.id === 'fp-flows' && <div id="flows"><Flows tab={flowTab} setTab={setFlowTab} /></div>}
              {f.id === 'fp-proto' && (
                <div id="prototype">
                  <Prototype target={target} />
                  <p className="cs-note">هذه شاشات تصميم بمحتوى تجريبي: الأسماء والتواريخ وأرقام التذاكر والنتائج متخيَّلة، وليست بيانات تفتيش حقيقية.</p>
                </div>
              )}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow" lang="en">STC Inspector</span>
        <h2 data-reveal>من تذكرة <em>إلى تقرير موثّق</em></h2>
        <p data-reveal>المفتّش والمسؤول يعملان على التذكرة نفسها، من أول تكليف حتى آخر تقرير.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" /> العودة إلى الأعمال</button>
          <a className="btn btn-line" href="#contact" data-magnetic>التواصل معي <ArrowUpLeft size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">يقتصر عملي هنا على تجربة المستخدم، وصمّم الواجهة مصمّم المنتجات في الفريق. أسماء STC وشعاراتها ملك لأصحابها.</p>
      </section>
    </article>
  );
}
