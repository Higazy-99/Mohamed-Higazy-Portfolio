import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactElement } from 'react';

/* Diagrams for the Film Saudi audit: journey maps, user flowcharts and information architecture. Everything is drawn from data, no images. */

/* ---------- Journey maps ---------- */

type Point = { kind: 'Need' | 'Pain'; t: string };
type JStage = { name: string; does: string[]; blocks?: string[]; points?: Point[]; touch: string[]; opp?: string; added?: boolean; mood: number; feel: string };

const asIsStages: JStage[] = [
  {
    name: 'الوصول إلى الصفحة الرئيسية',
    does: ['تسجيل حساب جديد', 'استكشاف محتوى المنصة', 'مسح الأقسام الرئيسية في شريط التنقّل'],
    blocks: ['يصعب الوصول إلى الموقع الرسمي من محرّك البحث', 'ضعف المحتوى وغموض الفئات لا يرشدان المستخدم', 'لا معلومات عن البرامج المدعومة ولا آخر الأخبار', 'لا بحث في المنصة'],
    touch: ['محرّك البحث', 'المنصة'],
    mood: 0.32, feel: 'ارتباك',
  },
  {
    name: 'البحث عن البرامج',
    does: ['اختيار برنامج مناسب', 'تصفّح البرامج وتفاصيلها', 'فتح صفحة البرنامج', 'تعبئة النموذج وإرساله'],
    blocks: ['لا مقارنة واضحة بين البرامج', 'البيانات غير المكتملة لا تُحفظ، فتُدخل من جديد في ضوء', 'نماذج طويلة', 'رفع الملفات يتعثّر أحيانًا', 'لا يمكن متابعة الطلب المقدّم من إعدادات الحساب'],
    touch: ['منصة Film Saudi', 'منصة ضوء'],
    mood: 0.32, feel: 'ارتباك',
  },
  {
    name: 'مواقع التصوير ومزوّدو الخدمات',
    does: ['تصفّح الشركات والمواقع المناسبة', 'اختيار شركة والتحقّق من بيانات التواصل', 'التواصل مع الشركة لحجز الخدمة'],
    blocks: ['البحث عن الشركات والمواقع صعب', 'لا يعرف المستخدم أي موقع يناسب التصوير'],
    touch: ['صفحة تفاصيل الخدمة', 'البحث'],
    mood: 0.1, feel: 'إرهاق',
  },
  {
    name: 'التصاريح والتراخيص (إبداع)',
    does: ['الانتقال إلى إبداع لاستخراج التصاريح والتراخيص', 'البحث في الخدمات والتحقّق من الشروط', 'الدخول عبر نفاذ لإكمال الطلب'],
    blocks: ['كثرة الخدمات تُصعّب اختيار المناسب منها', 'لا يعرف المستخدم أي تصريح أو ترخيص يناسب خدمته'],
    touch: ['منصة إبداع', 'نفاذ', 'البريد الإلكتروني'],
    mood: 0.32, feel: 'ارتباك',
  },
];

const toBeStages: JStage[] = [
  {
    name: 'البحث الأولي والصفحة الرئيسية',
    does: ['البحث في Google بكلمات عامة', 'دخول المنصة، أو التسجيل', 'استكشاف محتوى المنصة', 'تصفّح آخر الأخبار وتاريخ المنصة'],
    points: [{ kind: 'Need', t: 'تاريخ المنصة والجهة التي تقف وراءها' }, { kind: 'Need', t: 'كل ما يخصّ التقديم، والبرامج الأخرى' }],
    touch: ['محرّك البحث', 'وسائل التواصل الاجتماعي', 'المنصة'],
    mood: 0.78, feel: 'ارتياح',
    opp: 'إضافة شريط بحث بارز وفعّال، ومراجعة أسماء الأقسام الرئيسية في هيكلة المحتوى لتكون أوضح.',
  },
  {
    name: 'البحث عن البرامج والتحقّق من الشروط',
    does: ['البحث في البرامج والمشاريع المدعومة', 'فهم المتطلبات ومقارنة البرامج', 'التحقّق من شروط الاسترداد النقدي ودعم ضوء', 'اختيار برنامج، وتعبئة النموذج، ورفع المستندات'],
    points: [{ kind: 'Pain', t: 'التقديم في ضوء يتطلّب ملفات كثيرة' }, { kind: 'Need', t: 'نسبة الاسترداد وشروطها لكل فئة من الأفلام' }, { kind: 'Need', t: 'تصنيف واضح لأنواع المشاريع، ومقارنة سهلة' }],
    touch: ['منصة Film Saudi', 'منصة ضوء', 'روبوت المحادثة'],
    mood: 0.6, feel: 'ارتياح، مع بعض الجهد',
    opp: 'تقديم قائمة تحقّق يمكن طباعتها أو حفظها على الجهاز، مع تذكير بإكمال المتطلبات عبر الرسائل النصية أو البريد الإلكتروني.',
  },
  {
    name: 'البحث عن مواقع التصوير ومزوّدي الخدمات',
    does: ['البحث عن موقع تصوير مناسب', 'استخدام البحث المتقدّم والخريطة التفاعلية', 'الاطّلاع على المزوّدين والمواقع التي تقترحها المنصة', 'التحقّق من التصريح والترخيص المطلوبين'],
    points: [{ kind: 'Pain', t: 'يصعب معرفة الموقع المناسب لنوع التصوير' }, { kind: 'Need', t: 'تفاصيل كاملة، وموقع الشركة، والخدمة المقدّمة' }, { kind: 'Need', t: 'دليل تفاعلي، وقائمة محدّثة ومصنّفة للمورّدين' }],
    touch: ['منصة Film Saudi', 'خريطة تفاعلية', 'روبوت المحادثة', 'مركز المساعدة أو الأسئلة الشائعة'],
    mood: 0.6, feel: 'ارتياح، مع بعض الجهد',
    opp: 'تصميم نماذج طلب تعبّئ بيانات المستخدم العائد من ملفه الشخصي، فلا يُدخل البيانات نفسها مرتين.',
  },
  {
    name: 'استخراج التصاريح والتراخيص (إبداع)',
    does: ['تصفّح التصاريح المناسبة في منصة Film Saudi أولًا', 'اختيار التصريح ومراجعة الشروط والرسوم', 'الانتقال إلى إبداع لاستخراج التصريح', 'الدخول عبر نفاذ، أو في إبداع، لإكمال الطلب'],
    points: [{ kind: 'Pain', t: 'يصعب معرفة الخدمة المناسبة للمستخدم' }, { kind: 'Need', t: 'أن أعرف الخدمة المناسبة لطلبي' }],
    touch: ['منصة Film Saudi', 'منصة إبداع', 'نفاذ', 'البريد الإلكتروني'],
    mood: 0.6, feel: 'ارتياح، مع بعض الجهد',
    opp: 'إضافة قسم قصير في منصة Film Saudi يوضّح التصاريح المناسبة لطلب المستخدم قبل انتقاله إلى إبداع.',
  },
  {
    name: 'إعدادات الحساب ومتابعة الطلبات',
    does: ['متابعة حالة الطلبات', 'تحديث بيانات الحساب، أو تغيير كلمة المرور'],
    points: [{ kind: 'Need', t: 'أن أتتبّع طلبي وأعرف هل قُبل أو رُفض' }, { kind: 'Need', t: 'لوحة واحدة بكل المعاملات الحالية والسابقة' }],
    touch: ['المنصة', 'البريد الإلكتروني'],
    mood: 0.82, feel: 'ارتياح',
    opp: 'تحسين عرض الطلبات، ومنح المستخدم لوحة تحكّم كاملة.',
    added: true,
  },
];

function Dots({ n }: { n: number }) {
  return (
    <span className="jm-dots" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => <i key={i} className={i < n ? 'is-on' : undefined} />)}
    </span>
  );
}

function JmCurve({ stages }: { stages: JStage[] }) {
  const pts = stages.map((s, i) => ({ x: 100 - ((i + 0.5) / stages.length) * 100, y: 100 - s.mood * 100 }));
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
  return (
    <div className="jm-curve" aria-hidden="true">
      <div className="jm-curve-inner">
        <span className="jm-hi">إيجابي</span><span className="jm-lo">سلبي</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={path} className="jm-curve-line" vectorEffect="non-scaling-stroke" /></svg>
        {pts.map((p, i) => <i key={i} style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
      </div>
    </div>
  );
}

export function JourneyMap({ mode }: { mode: 'asis' | 'tobe' }) {
  const stages = mode === 'asis' ? asIsStages : toBeStages;
  const uid = useId();
  const [open, setOpen] = useState<boolean[]>(() => stages.map(() => false));
  const allOpen = open.every(Boolean);
  const toggle = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)));
  const rows: { label: string; detail?: boolean; cell: (s: JStage) => ReactElement; tone?: string }[] = [
    { label: 'ما يفعله المستخدمون', detail: true, cell: (s) => <ol className="jm-does">{s.does.map((d) => <li key={d}>{d}</li>)}</ol> },
    ...(mode === 'asis'
      ? [{ label: 'ما يعيقهم', tone: 'is-block', cell: (s: JStage) => <ul className="jm-blocks">{(s.blocks ?? []).map((b) => <li key={b}>{b}</li>)}</ul> }]
      : [{ label: 'ما يحتاجون إليه', detail: true, cell: (s: JStage) => <ul className="jm-points">{(s.points ?? []).map((p) => <li key={p.t} className={`is-${p.kind.toLowerCase()}`}><b>{p.kind === 'Pain' ? 'عائق' : 'احتياج'}</b>{p.t}</li>)}</ul> }]),
    { label: 'نقاط التواصل', detail: true, cell: (s) => <ul className="jm-tags">{s.touch.map((t) => <li key={t}>{t}</li>)}</ul> },
    { label: 'ما يشعرون به', tone: 'is-feel', cell: (s) => <p className="jm-feel"><span className="jm-meter" aria-hidden="true"><i style={{ width: `${Math.round(s.mood * 100)}%` }} /></span><b>{s.feel}</b></p> },
    ...(mode === 'tobe' ? [{ label: 'الفرصة', tone: 'is-opp', cell: (s: JStage) => <p className="jm-opp">{s.opp}</p> }] : []),
  ];
  const detailIdx = rows.map((r, ri) => (r.detail ? ri : -1)).filter((ri) => ri >= 0);
  const ids = (kind: 'd' | 'c', i: number) => detailIdx.map((ri) => `${uid}-${kind}-${ri}-${i}`).join(' ');
  const toggleBtn = (i: number, kind: 'd' | 'c') => (
    <button type="button" className="jm-btn" aria-expanded={open[i]} aria-controls={ids(kind, i)} onClick={() => toggle(i)} data-magnetic>
      {open[i] ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}<span className="sr-only">: {stages[i].name}</span><ChevronDown size={16} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
  return (
    <div className={`jm-wrap is-${mode}`}>
      <div className="jm-tools">
        <button type="button" className="jm-btn" aria-expanded={allOpen} aria-controls={`${uid}-map ${uid}-cards`} onClick={() => setOpen(stages.map(() => !allOpen))} data-magnetic>
          {allOpen ? 'إخفاء كل التفاصيل' : 'عرض كل التفاصيل'}
        </button>
      </div>
      <div className="jm-scroll" tabIndex={0} role="region" aria-label={`${mode === 'asis' ? 'رحلة المستخدم الحالية' : 'رحلة المستخدم المحسّنة'}، تتحرّك أفقيًا`}>
        <div className="jm" id={`${uid}-map`} style={{ ['--cols' as string]: stages.length }}>
          <div className="jm-label jm-corner">المرحلة</div>
          {stages.map((s, i) => (
            <div key={s.name} className={`jm-chev${s.added ? ' is-added' : ''}`}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.name}</h3>
              {s.added && <small>مرحلة جديدة</small>}
            </div>
          ))}
          <div className="jm-row">
            <div className="jm-label">التفاصيل</div>
            {stages.map((s, i) => <div key={s.name} className="jm-cell jm-toggle">{toggleBtn(i, 'd')}</div>)}
          </div>
          {mode === 'asis' && (
            <div className="jm-row">
              <div className="jm-label">العوائق</div>
              {stages.map((s) => <div key={s.name} className="jm-cell jm-friction"><Dots n={s.blocks?.length ?? 0} /><span>{s.blocks?.length ?? 0} عوائق</span></div>)}
            </div>
          )}
          {rows.map((row, ri) => (
            <div key={row.label} className={`jm-row ${row.tone ?? ''}`}>
              {row.label === 'ما يشعرون به' && (
                <>
                  <div className="jm-label">الشعور</div>
                  <JmCurve stages={stages} />
                </>
              )}
              {row.detail
                ? <div className={`jm-label jm-det${open.some(Boolean) ? ' is-open' : ''}`}><div className="jm-det-in">{row.label}</div></div>
                : <div className="jm-label">{row.label}</div>}
              {stages.map((s, i) => row.detail
                ? <div key={s.name} id={`${uid}-d-${ri}-${i}`} className={`jm-cell jm-det${open[i] ? ' is-open' : ''}`}><div className="jm-det-in">{row.cell(s)}</div></div>
                : <div key={s.name} className="jm-cell">{row.cell(s)}</div>)}
            </div>
          ))}
        </div>
      </div>
      <ol className="jm-cards" id={`${uid}-cards`}>
        {stages.map((s, i) => (
          <li key={s.name} className={s.added ? 'is-added' : undefined}>
            <div className="jm-cards-top"><span>{String(i + 1).padStart(2, '0')}</span><h3>{s.name}</h3></div>
            {s.added && <small className="jm-new">مرحلة جديدة</small>}
            <div className="jm-cards-btn">{toggleBtn(i, 'c')}</div>
            {rows.map((row, ri) => row.detail
              ? <div key={row.label} id={`${uid}-c-${ri}-${i}`} className={`jm-det${open[i] ? ' is-open' : ''}`}><div className="jm-det-in"><div className={`jm-crow ${row.tone ?? ''}`}><h4>{row.label}</h4>{row.cell(s)}</div></div></div>
              : <div key={row.label} className={row.tone}><h4>{row.label}</h4>{row.cell(s)}</div>)}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- User flow: one fork-and-join diagram, as on the Miro board ---------- */

type LStep = { t: string; changed?: boolean; redundant?: boolean; removed?: boolean };
type Lane = { goal: string; pre: LStep[]; account?: boolean; post: LStep[]; empty?: string };

const acct: LStep[] = [{ t: 'الدخول' }, { t: 'تعبئة النموذج' }, { t: 'إرسال النموذج' }];

const lanesAsIs: Lane[] = [
  { goal: 'تعديل بياناتي', pre: [], post: [], empty: 'ليس ضمن المسار الحالي' },
  { goal: 'متابعة طلباتي', pre: [{ t: 'الضغط على «حسابي»' }, { t: 'اختيار «طلباتي»' }, { t: 'تصفّح الطلبات السابقة' }], post: [] },
  { goal: 'التقديم على برنامج', pre: [{ t: 'اختيار برنامج' }, { t: 'عرض التفاصيل' }, { t: 'التقديم' }, { t: 'قراءة المتطلبات', removed: true }, { t: 'التقديم مرة أخرى', redundant: true }], account: true, post: acct },
  { goal: 'العثور على موقع تصوير', pre: [{ t: 'تصفّح كل المواقع' }, { t: 'ضبط التصفية', removed: true }, { t: 'اختيار موقع' }, { t: 'عرض الصور والتفاصيل' }], post: [] },
  { goal: 'العثور على مزوّد خدمات', pre: [{ t: 'تصفّح كل المزوّدين' }, { t: 'ضبط تصفية «جدة»', removed: true }, { t: 'اختيار مزوّد' }, { t: 'التواصل بالهاتف أو البريد' }], post: [] },
  { goal: 'الحصول على تصريح', pre: [{ t: 'الانتقال إلى إبداع' }, { t: 'تصفّح المنصة', removed: true }, { t: 'تصفّح كل التصاريح', removed: true }, { t: 'البحث باسم التصريح', removed: true }, { t: 'عرض التصريح وطريقة استخراجه' }, { t: 'تقديم طلب' }, { t: 'تعبئة البيانات' }, { t: 'إرسال الطلب' }], post: [] },
];

const lanesToBe: Lane[] = [
  { goal: 'تعديل بياناتي', pre: [{ t: 'الضغط على «حسابي»' }, { t: 'اختيار «إعدادات الحساب»', changed: true }, { t: 'تعديل بياناتي', changed: true }, { t: 'حفظ التغييرات', changed: true }], post: [] },
  { goal: 'متابعة طلباتي', pre: [{ t: 'الضغط على «حسابي»' }, { t: 'اختيار «طلباتي»' }, { t: 'تصفّح الطلبات السابقة' }], post: [] },
  { goal: 'التقديم على برنامج', pre: [{ t: 'اختيار برنامج' }, { t: 'عرض التفاصيل' }, { t: 'قراءة المتطلبات', changed: true }, { t: 'التقديم' }], account: true, post: acct },
  { goal: 'العثور على موقع تصوير', pre: [{ t: 'تصفّح كل المواقع' }, { t: 'التصفية، أو البحث بالاسم', changed: true }, { t: 'البحث على الخريطة', changed: true }, { t: 'اختيار موقع' }, { t: 'عرض الصور والتفاصيل' }], post: [] },
  { goal: 'العثور على مزوّد خدمات', pre: [{ t: 'تصفّح كل المزوّدين' }, { t: 'تصفية «جدة»، أو البحث بالاسم', changed: true }, { t: 'اختيار مزوّد' }, { t: 'التواصل بالهاتف أو البريد' }], post: [] },
  { goal: 'الحصول على تصريح', pre: [{ t: 'تصفّح تصاريح الأفلام', changed: true }, { t: 'اختيار تصريح', changed: true }, { t: 'عرض التصريح', changed: true }, { t: 'الانتقال إلى إبداع' }, { t: 'معرفة طريقة استخراجه' }, { t: 'تقديم طلب' }, { t: 'تعبئة البيانات' }, { t: 'إرسال الطلب' }], post: [] },
];

export const flowFacts = {
  changed: lanesToBe.reduce((n, l) => n + [...l.pre, ...l.post].filter((s) => s.changed).length, 0),
};

export const flowDeltas = [
  { goal: 'تعديل بياناتي', text: 'مسار جديد: يعدّل المستخدم بياناته من إعدادات الحساب.' },
  { goal: 'التقديم على برنامج', text: 'تسبق البرامج ومتطلباتها أول تقديم، فيُحذف التقديم المكرّر.' },
  { goal: 'العثور على موقع تصوير', text: 'يُضاف البحث بالاسم والخريطة التفاعلية بجوار التصفية.' },
  { goal: 'العثور على مزوّد خدمات', text: 'يُضاف البحث بالاسم بجوار التصفية.' },
  { goal: 'الحصول على تصريح', text: 'يتصفّح المستخدم التصريح ويختاره في Film Saudi أولًا، فيصل إلى إبداع وقد اختار التصريح.' },
];

const FW = 126;
const FH = 50;
const FG = 26;
const LBL = 158;
const X_STEPS = 236;
const LANE = 96;
const BR = 74;
const TOPPAD = 76;

function flowWrap(text: string, max = 19) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) {
      lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function FlowList({ mode }: { mode: 'asis' | 'tobe' }) {
  const lanes = mode === 'asis' ? lanesAsIs : lanesToBe;
  return (
    <ol className="fl-list" aria-label={`${mode === 'asis' ? 'مسارات المستخدم الحالية' : 'مسارات المستخدم المقترحة'} في قوائم`}>
      {lanes.map((lane, i) => {
        const steps: { t: string; tag?: string }[] = [
          ...lane.pre.map((s) => ({ t: s.t, tag: s.changed ? 'New' : s.redundant ? 'Redundant' : s.removed ? 'Replaced' : undefined })),
          ...(lane.account ? [{ t: 'هل لديك حساب؟ نعم: الدخول. لا: إنشاء حساب، ورفع الملفات، والتحقّق من البيانات، ثم الدخول.', tag: 'Decision' }] : []),
          ...lane.post.filter((s) => s.t !== 'الدخول').map((s) => ({ t: s.t })),
        ];
        return (
          <li key={lane.goal} className={lane.empty ? 'is-empty' : undefined}>
            {lane.empty ? (
              <>
                <h4><span>{String(i + 1).padStart(2, '0')}</span>{lane.goal}</h4>
                <p>{lane.empty}</p>
              </>
            ) : (
              <details>
                <summary>
                  <h4><span>{String(i + 1).padStart(2, '0')}</span>{lane.goal}</h4>
                  <small>{steps.length} خطوات{steps.filter((s) => s.tag === 'New').length > 0 && ` · ${steps.filter((s) => s.tag === 'New').length} جديدة`}</small>
                  <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" />
                </summary>
                <ol>{steps.map((s, k) => <li key={k} className={s.tag ? `is-${s.tag.toLowerCase()}` : undefined}>{s.t}{s.tag && <em>{s.tag === 'New' ? 'جديدة' : s.tag === 'Redundant' ? 'مكرّرة' : 'مستبدلة'}</em>}</li>)}</ol>
              </details>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function FlowDiagram({ mode }: { mode: 'asis' | 'tobe' }) {
  const lanes = mode === 'asis' ? lanesAsIs : lanesToBe;
  const maxN = Math.max(...lanes.map((l) => l.pre.length + (l.account ? 1 : 0) + l.post.length));
  const stepsEnd = X_STEPS + maxN * (FW + FG);
  const joinX = stepsEnd + 16;
  const decX = joinX + 60;
  const W = decX + 210;
  const laneY: number[] = [];
  let y = TOPPAD;
  lanes.forEach((l) => {
    laneY.push(y + LANE / 2);
    y += LANE + (l.account ? BR : 0);
  });
  const H = y + 40;
  const midY = (laneY[0] + laneY[laneY.length - 1]) / 2;
  const items: ReactElement[] = [];
  const head = `url(#fo-head-${mode})`;
  const arrow = (key: string, x1: number, y1: number, x2: number, y2: number) => <line key={key} className="fd-arrow" x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={head} />;
  const box = (key: string, x: number, cy: number, s: LStep, kind: 'step' | 'decision' = 'step') => {
    if (kind === 'decision') {
      return (
        <g key={key}>
          <polygon className="fd-node fd-decision" points={`${x + FW / 2},${cy - 34} ${x + FW},${cy} ${x + FW / 2},${cy + 34} ${x},${cy}`} />
          <text className="fd-t" x={x + FW / 2} y={cy - 6} textAnchor="middle" dominantBaseline="central">هل لديك</text>
          <text className="fd-t" x={x + FW / 2} y={cy + 8} textAnchor="middle" dominantBaseline="central">حساب؟</text>
        </g>
      );
    }
    const cls = `fd-node is-${mode}${s.changed ? ' is-changed' : ''}${s.redundant ? ' is-redundant' : ''}${s.removed ? ' is-removed' : ''}`;
    const lines = flowWrap(s.t);
    const top = cy - (lines.length - 1) * 7;
    return (
      <g key={key}>
        <rect className={cls} x={x} y={cy - FH / 2} width={FW} height={FH} rx={10} />
        <text className={`fd-t${s.changed ? ' is-changed' : ''}${s.redundant ? ' is-redundant' : ''}`} x={x + FW / 2} y={top} textAnchor="middle" dominantBaseline="central">
          {lines.map((l, i) => <tspan key={i} x={x + FW / 2} dy={i === 0 ? 0 : 14}>{i < lines.length - 1 ? `${l} ` : l}</tspan>)}
        </text>
      </g>
    );
  };

  // start, home, fork
  items.push(
    <g key="start">
      <rect className="fd-term is-start" x={0} y={midY - 19} width={78} height={38} rx={19} />
      <text className="fd-t is-term" x={39} y={midY} textAnchor="middle" dominantBaseline="central">البداية</text>
      <line className="fd-arrow" x1={79} y1={midY} x2={100} y2={midY} markerEnd={head} />
      <rect className="fd-node fd-home" x={101} y={midY - 22} width={64} height={44} rx={10} />
      <text className="fd-t is-main" x={133} y={midY} textAnchor="middle" dominantBaseline="central">الرئيسية</text>
    </g>,
  );
  const forkX = 176;
  items.push(<line key="fork" className="fd-rail" x1={forkX} y1={laneY[0]} x2={forkX} y2={laneY[laneY.length - 1]} />);
  items.push(<line key="fork-in" className="fd-rail" x1={165} y1={midY} x2={forkX} y2={midY} />);

  lanes.forEach((lane, li) => {
    const cy = laneY[li];
    items.push(<line key={`f${li}`} className="fd-rail" x1={forkX} y1={cy} x2={LBL - 22} y2={cy} />);
    items.push(
      <g key={`g${li}`}>
        <rect className={`fd-goalpill${lane.empty ? ' is-empty' : ''}`} x={LBL - 20} y={cy - 17} width={64} height={34} rx={17} />
        <text className={`fd-t is-goalnum${lane.empty ? ' is-empty' : ''}`} x={LBL + 12} y={cy} textAnchor="middle" dominantBaseline="central">{String(li + 1).padStart(2, '0')}</text>
      </g>,
    );
    items.push(
      <text key={`gl${li}`} className={`fd-t is-goal${lane.empty ? ' is-empty' : ''}`} x={X_STEPS} y={cy - FH / 2 - 9} dominantBaseline="central">{lane.goal}</text>,
    );
    if (lane.empty) {
      items.push(
        <g key={`e${li}`}>
          <rect className="fd-empty" x={X_STEPS} y={cy - FH / 2} width={FW * 2 + FG} height={FH} rx={10} />
          <text className="fd-empty-t" x={X_STEPS + FW + FG / 2} y={cy} textAnchor="middle" dominantBaseline="central">{lane.empty}</text>
        </g>,
      );
      return;
    }
    const seq: { s: LStep; kind: 'step' | 'decision' }[] = [
      ...lane.pre.map((s) => ({ s, kind: 'step' as const })),
      ...(lane.account ? [{ s: { t: 'هل لديك حساب؟' }, kind: 'decision' as const }] : []),
      ...lane.post.map((s) => ({ s, kind: 'step' as const })),
    ];
    items.push(arrow(`a-in${li}`, X_STEPS - 30, cy, X_STEPS - 1, cy));
    items.push(<line key={`ln${li}`} className="fd-rail" x1={LBL + 46} y1={cy} x2={X_STEPS - 30} y2={cy} />);
    seq.forEach((n, k) => {
      const x = X_STEPS + k * (FW + FG);
      items.push(box(`n${li}-${k}`, x, cy, n.s, n.kind));
      if (k < seq.length - 1) {
        const yes = n.kind === 'decision';
        items.push(arrow(`a${li}-${k}`, x + FW + 1, cy, x + FW + FG - 1, cy));
        if (yes) items.push(<text key={`y${li}`} className="fd-yes" x={x + FW + FG / 2} y={cy - 9} textAnchor="middle">نعم</text>);
      }
    });
    const last = X_STEPS + (seq.length - 1) * (FW + FG) + FW;
    items.push(<line key={`o${li}`} className="fd-rail" x1={last} y1={cy} x2={joinX} y2={cy} />);

    if (lane.account) {
      const dIdx = lane.pre.length;
      const dx = X_STEPS + dIdx * (FW + FG);
      const by = cy + 74;
      const bx = dx + (FW + FG) - 6;
      const branch = ['إنشاء حساب جديد', 'رفع الملفات', 'التحقّق من البيانات'];
      items.push(<path key="brk" className="fd-arrow" d={`M${dx + FW / 2} ${cy + 35} V${by}`} fill="none" markerEnd={head} />);
      items.push(<text key="no" className="fd-yes" x={dx + FW / 2 + 8} y={cy + 52}>لا</text>);
      branch.forEach((b, k) => {
        const x = dx - 0 + FW / 2 + 28 + k * (FW + FG - 8) - (k === 0 ? 0 : 0);
        const bxk = dx + FW / 2 + 12 + k * (FW + 20);
        items.push(box(`b${k}`, bxk, by, { t: b }));
        if (k > 0) items.push(arrow(`ba${k}`, bxk - 19, by, bxk - 1, by));
        void x; void bx;
      });
      items.push(<line key="bl0" className="fd-arrow" x1={dx + FW / 2} y1={by} x2={dx + FW / 2 + 11} y2={by} />);
      const backX = dx + FW + FG + FW / 2;
      const endBranch = dx + FW / 2 + 12 + 2 * (FW + 20) + FW;
      items.push(<path key="back" className="fd-arrow is-dashed" d={`M${endBranch} ${by} H${endBranch + 14} V${cy + 44} H${backX} V${cy + FH / 2 + 1}`} fill="none" markerEnd={head} />);
      items.push(<text key="backl" className="fd-cap" x={endBranch + 20} y={cy + 40}>ثم الدخول</text>);
    }
  });

  // join, decision, end, loop
  items.push(<line key="join" className="fd-rail" x1={joinX} y1={laneY[0]} x2={joinX} y2={laneY[laneY.length - 1]} />);
  items.push(<line key="join-out" className="fd-arrow" x1={joinX} y1={midY} x2={decX - 2} y2={midY} markerEnd={head} />);
  items.push(
    <g key="dec">
      <polygon className="fd-node fd-decision" points={`${decX},${midY - 40} ${decX + 60},${midY} ${decX},${midY + 40} ${decX - 60},${midY}`} transform="translate(60 0)" />
      <text className="fd-t" x={decX + 60} y={midY - 7} textAnchor="middle" dominantBaseline="central">المهمة</text>
      <text className="fd-t" x={decX + 60} y={midY + 8} textAnchor="middle" dominantBaseline="central">اكتملت؟</text>
      <line className="fd-arrow" x1={decX + 121} y1={midY} x2={decX + 150} y2={midY} markerEnd={head} />
      <text className="fd-yes" x={decX + 136} y={midY - 8} textAnchor="middle">نعم</text>
      <rect className="fd-term is-end" x={decX + 151} y={midY - 19} width={62} height={38} rx={19} />
      <text className="fd-t is-term" x={decX + 182} y={midY} textAnchor="middle" dominantBaseline="central">النهاية</text>
      <path className="fd-arrow is-loop" d={`M${decX + 60} ${midY - 41} V${8} H133 V${midY - 23}`} fill="none" markerEnd={head} />
      <text className="fd-yes" x={decX + 70} y={midY - 50}>لا</text>
      <text className="fd-cap" x={(decX + 60 + 133) / 2} y={0}>العودة إلى الصفحة الرئيسية</text>
    </g>,
  );

  return (
    <svg className="fd-svg fd-overview" viewBox={`-4 -12 ${W + 8} ${H + 12}`} role="img" aria-label={`${mode === 'asis' ? 'مسار المستخدم الحالي' : 'مسار المستخدم المقترح'}: من الصفحة الرئيسية تسير ستة أهداف متوازية، كلٌّ منها سلسلة من الخطوات، وتنتهي كلها بالتحقّق من إتمام المهمة`} preserveAspectRatio="xMinYMin meet">
      <defs>
        <marker id={`fo-head-${mode}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="currentColor" /></marker>
      </defs>
      {items}
    </svg>
  );
}

function wrap(text: string, max = 24) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) {
      lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

function Label({ lines, x, y, className }: { lines: string[]; x: number; y: number; className?: string }) {
  const top = y - (lines.length - 1) * 7;
  return (
    <text className={className} x={x} textAnchor="middle" y={top} dominantBaseline="central">
      {lines.map((l, i) => <tspan key={i} x={x} dy={i === 0 ? 0 : 14}>{i < lines.length - 1 ? `${l} ` : l}</tspan>)}
    </text>
  );
}

/* Wrapped labels keep a space at the end of each line but the last, so their text reads as words
   ("متابعة طلبي", not "Track myrequest") when a screen reader or a copy reads it. */

/* ---------- Information architecture ---------- */

export type IaKind = 'sub' | 'section' | 'external';
export type IaNode = { t: string; kind: IaKind };
export type IaData = { home: string[]; tabs: { tab: string; nodes: IaNode[] }[] };

export const iaToBe: IaData = {
  home: ['الواجهة الرئيسية', 'من نحن', 'آخر الأخبار', 'الأسئلة الشائعة', 'تواصل معنا', 'عن البرامج', 'المشاريع المدعومة', 'روبوت المحادثة', 'التذييل'],
  tabs: [
    { tab: 'الملف الشخصي', nodes: [{ t: 'طلباتي', kind: 'sub' }, { t: 'متابعة طلبي', kind: 'section' }, { t: 'إعدادات الحساب', kind: 'sub' }, { t: 'مركز المساعدة', kind: 'sub' }, { t: 'تسجيل الخروج', kind: 'sub' }] },
    { tab: 'الإشعارات', nodes: [{ t: 'قائمة الإشعارات', kind: 'section' }] },
    { tab: 'البحث المتقدّم', nodes: [] },
    { tab: 'الأسئلة الشائعة', nodes: [{ t: 'البحث المتقدّم', kind: 'section' }, { t: 'دعم لغات متعدّدة', kind: 'section' }, { t: 'دليل المستخدم خطوة بخطوة', kind: 'section' }] },
    { tab: 'التراخيص والتصاريح', nodes: [{ t: 'منصة إبداع', kind: 'external' }, { t: 'قائمة التصاريح', kind: 'section' }, { t: 'تقديم الطلبات', kind: 'section' }] },
    { tab: 'مزوّدو الخدمات', nodes: [{ t: 'مجموعة الشركات', kind: 'section' }, { t: 'البحث المتقدّم', kind: 'section' }] },
    { tab: 'مواقع التصوير', nodes: [{ t: 'خريطة تفاعلية', kind: 'section' }, { t: 'البحث المتقدّم', kind: 'section' }, { t: 'قائمة مواقع التصوير', kind: 'sub' }, { t: 'معرض الصور', kind: 'section' }, { t: 'وصف الموقع وبياناته', kind: 'section' }] },
    { tab: 'برنامج الحوافز', nodes: [{ t: 'ضوء', kind: 'sub' }, { t: 'قائمة الأفلام المدعومة', kind: 'section' }, { t: 'الخدمات المقدّمة سابقًا', kind: 'section' }, { t: 'قائمة مقترحة لمزوّدي الخدمات', kind: 'section' }, { t: 'نموذج التقديم', kind: 'section' }, { t: 'الاسترداد النقدي', kind: 'sub' }] },
    { tab: 'من نحن', nodes: [{ t: 'تاريخ هيئة الأفلام', kind: 'section' }, { t: 'عن هيئة الأفلام', kind: 'section' }, { t: 'الرؤية والرسالة', kind: 'section' }] },
  ],
};

const IW = 134;
const IGAP = 12;

export function IaDiagram({ data, label }: { data: IaData; label: string }) {
  const { home, tabs } = data;
  const width = 9 * IW + 8 * IGAP;
  const busY = 84;
  const tabY = 112;
  const tabH = 46;
  let maxY = tabY + tabH;
  const items: ReactElement[] = [];

  items.push(
    <g key="root">
      <rect className="fd-node fd-main" x={0} y={0} width={IW} height={40} rx={10} />
      <text className="fd-t is-main" x={IW / 2} y={20} textAnchor="middle" dominantBaseline="central">الصفحة الرئيسية</text>
      <line className="fd-rail" x1={IW / 2} y1={40} x2={IW / 2} y2={busY} />
    </g>,
  );
  let hx = IW + 26;
  items.push(<line key="home-link" className="fd-rail" x1={IW} y1={20} x2={hx - 4} y2={20} />);
  home.forEach((h) => {
    const w = Math.round(h.length * 6.3 + 22);
    items.push(
      <g key={`home-${h}`}>
        <rect className="fd-node fd-section" x={hx} y={6} width={w} height={28} rx={8} />
        <text className="fd-t" x={hx + w / 2} y={20} textAnchor="middle" dominantBaseline="central">{h}</text>
      </g>,
    );
    hx += w + 8;
  });
  items.push(<text key="home-cap" className="fd-cap" x={IW + 26} y={54}>أقسام الصفحة الرئيسية</text>);

  const lastX = (tabs.length - 1) * (IW + IGAP) + IW / 2;
  items.push(<line key="bus" className="fd-rail" x1={IW / 2} y1={busY} x2={lastX} y2={busY} />);

  tabs.forEach((col, i) => {
    const x = i * (IW + IGAP);
    const cxm = x + IW / 2;
    items.push(
      <g key={col.tab}>
        <line className="fd-rail" x1={cxm} y1={busY} x2={cxm} y2={tabY} />
        <rect className="fd-node fd-main" x={x} y={tabY} width={IW} height={tabH} rx={10} />
        <Label className="fd-t is-main" lines={wrap(col.tab, 16)} x={cxm} y={tabY + tabH / 2} />
      </g>,
    );
    let ny = tabY + tabH + 14;
    const railX = x + 12;
    let lastCy = 0;
    const kids: ReactElement[] = [];
    col.nodes.forEach((n) => {
      const lines = wrap(n.kind === 'external' ? `${n.t} ↖` : n.t, 15);
      const h = lines.length * 14 + 16;
      const cy = ny + h / 2;
      kids.push(
        <g key={`${col.tab}-${n.t}`}>
          <path className="fd-rail" d={`M${railX} ${cy} H${x + 24}`} />
          <rect className={`fd-node fd-${n.kind}`} x={x + 24} y={ny} width={IW - 24} height={h} rx={8} />
          <Label className="fd-t" lines={lines} x={x + 24 + (IW - 24) / 2} y={cy} />
        </g>,
      );
      lastCy = cy;
      ny += h + 8;
    });
    if (col.nodes.length) items.push(<line key={`${col.tab}-rail`} className="fd-rail" x1={railX} y1={tabY + tabH} x2={railX} y2={lastCy} />);
    items.push(...kids);
    maxY = Math.max(maxY, ny);
  });

  return (
    <svg className="fd-svg" viewBox={`-2 -2 ${width + 4} ${maxY + 8}`} role="img" aria-label={label} preserveAspectRatio="xMinYMin meet">
      {items}
    </svg>
  );
}

export function IaList({ data }: { data: IaData }) {
  return (
    <ul className="ia-list">
      {data.tabs.map((tab) => (
        <li key={tab.tab}>
          {tab.nodes.length > 0 ? (
            <details>
              <summary>
                <h3>{tab.tab}</h3>
                <small>صفحات: {tab.nodes.length}</small>
                <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" />
              </summary>
              <ul>{tab.nodes.map((n) => <li key={n.t} className={`is-${n.kind}`}>{n.t}{n.kind === 'external' ? ' ↖' : ''}</li>)}</ul>
            </details>
          ) : <h3>{tab.tab}</h3>}
        </li>
      ))}
    </ul>
  );
}
