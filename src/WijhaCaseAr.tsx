// the styles come with the English case, which is always loaded
import { kash, useLang } from './lang';
import { RtlTag } from './RtlTag';
import CaseCover from './CaseCover';
import { CaseSummary, useFoldList } from './MobileCase';
import WijhaWindow, { type ScreenName } from './WijhaWindow';
import CaseJourney from './CaseJourney';
import { ArrowRight, ArrowUpLeft, ClipboardList, Eye, FileCheck, Hand, Maximize2, Percent, RefreshCw, SlidersHorizontal, ChevronDown, ToggleRight, UserX, X, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useDrawing, type Part } from './useDrawing';

/* PoC: Wijha, a dispatch engine (PoC delivered).
   Copy is adapted from the original write-up; sector-specific wording is generalized. */

const BASE = '/case/wijha';

const meta = [
  { label: 'Project', value: 'Wijha – تصميم تجربة محرّك توزيع المهام' },
  { label: 'Year', value: '2026' },
  { label: 'Role', value: 'مصمّم تجربة المستخدم' },
  { label: 'Sector', value: 'عمليات الخدمة' },
  { label: 'Status', value: 'سُلّم، ولم يُختبر بعد' },
];

const summary = [
  { label: 'المشكلة', text: 'من يتولّى كل مهمة حين تدخل النظام، ولماذا هذا الشخص.' },
  { label: 'ما قمتُ به', text: 'مسارات التجربة، ومواصفات الشاشات، وتصميم الواجهة.' },
  { label: 'النتيجة', text: 'سُلّم نموذجًا لإثبات المفهوم، ولم يُختبر بعدُ في سيناريوهات تشغيل حقيقية.' },
];

const toc = [
  ['overview', 'المشكلة'],
  ['users', 'المستخدمون'],
  ['impact', 'الحجم'],
  ['requirements', 'المتطلبات'],
  ['process', 'العملية'],
  ['decisions', 'القرارات'],
  ['screens', 'الشاشات'],
];

const problem = [
  { label: 'المشروع', text: 'Wijha محرّك لتوزيع المهام، يحدّد لكل مهمة المورد المناسب لها. يفحص أهلية المرشّحين، ويرتّب الأنسب منهم، ثم يساعد على القرار الأخير بقواعد قابلة للضبط وسجل يشرح سبب كل قرار.' },
  { label: 'السياق', text: 'تقع خطوة التكليف بين العمل الوارد والأشخاص الذين يتولّونه. وفي سير العمل الحالي، قد يوازن المشرف بين القواعد التشغيلية، وتوفّر المختصّين، وحجم العمل، ومتطلبات كل مهمة قبل أن يقرّر من يتولّاها. والتحدّي أن يتحوّل هذا التقدير الشخصي إلى عملية منظّمة، دون أن يُنتزع القرار من الإنسان.' },
  { label: 'السؤال الحقيقي', text: 'لم يكن التحدّي في اختيار مختصّ فحسب، بل في جعل منطق التكليف واضحًا: من المؤهّل، وكيف يُرتَّب المرشّحون، وأي نمط توزيع يُستخدم، ولماذا اتُّخذ القرار الأخير.' },
  { label: 'المستخدمون', text: 'المستخدم الأساسي هو مشرف التوزيع، الذي يراجع ترشيحات النظام ثم يتّخذ قرار التكليف الأخير أو يعتمده. ويحتاج المسؤولون أيضًا إلى ضبط القواعد التي تُبنى عليها هذه الترشيحات.' },
  { label: 'محور التصميم', text: 'ركّز التصميم على ثلاثة أمور: أن يظهر منطق التكليف للمشرف، وأن تتحكّم فرق العمليات في القواعد التي تصنع الترشيحات، وأن يبقى للإنسان موضع قرار حيث يتطلّبه سير العمل.' },
];

const responsibilities = [
  { title: 'تكليف المهام وتوجيهها', text: 'يسجّل المهام الواردة ويوجّهها إلى الفريق المختص.' },
  { title: 'تقييم ملاءمة المورد', text: 'يقيس الخبرة المتخصّصة، وحجم العمل الحالي، وسرعة الإنجاز السابقة، وتطابق المهارات.' },
  { title: 'الاستثناءات وإعادة التوزيع', text: 'ينسّق التعديلات عند الغياب المفاجئ، أو الإجازات، أو احتمال تعارض المصالح.' },
  { title: 'متابعة التوفّر', text: 'يتتبّع الإجازات الجارية، ومواعيد التدريب المتخصّص، والانتداب المؤقّت، والحضور الميداني الحالي.' },
];

const pains = [
  { title: 'لا آلية موحّدة', text: 'اعتمدت قرارات التكليف على التقدير اليدوي، لا على آلية مشتركة ومنظّمة.' },
  { title: 'صعوبة تتبّع القرار', text: 'كان من الصعب مراجعة سبب اختيار المرشّح بطريقة متّسقة.' },
  { title: 'تفاوت حجم العمل', text: 'قد يؤثّر التوفّر وحجم العمل الحالي في قرارات التكليف بين الموارد.' },
];

const workflow = [
  { title: 'مراجعة العمل', text: 'فهم المهمة الواردة ومتطلباتها.' },
  { title: 'تقييم الخيارات', text: 'مراجعة المرشّحين المؤهّلين، وترتيبهم، وسبب الترشيح.' },
  { title: 'اتّخاذ القرار', text: 'القبول أو التجاوز، وتسجيل قرار التكليف الأخير.' },
];

const stats = [
  { value: '100+', title: 'مناطق في أنحاء البلاد', text: 'فروع في أكثر من 100 منطقة، تتفاوت في مستويات التخصّص.' },
  { value: '80%', title: 'نوع العمل الأساسي', text: 'يرتبط معظم حجم التوزيع بنوع واحد من العمل، وهو ما حدّد نطاق المرحلة الأولى.' },
  { value: '0', title: 'آليات موحّدة', text: 'لم تكن هناك قواعد توزيع موحّدة، فكل تكليف اعتمد على التقدير الشخصي وحده.' },
  { value: '18×', title: 'تفاوت المدة', text: 'المهمة الأطول تستغرق 18 ضعف الأقصر، فيكاد التنبّؤ بحجم العمل يستحيل دون نظام.' },
];

const demonstrates = [
  { title: 'توثيق القرار', text: 'لكل تكليف سبب. ويُظهر المفهوم كيف تسجّل الواجهة المسؤولية دون أن تُبطئ المشرف.' },
  { title: 'إظهار التقييم', text: 'من دخل في المقارنة، ومن استُبعد، ولماذا، كلها على شاشة واحدة.' },
  { title: 'ضبط القواعد', text: 'معايير الأهلية، وأوزان الترتيب، وأنماط التوزيع، في شاشة واحدة يضبطها قادة العمليات دون الرجوع إلى المهندسين.' },
  { title: 'إبقاء القرار للإنسان', text: 'النظام يرشّح، والمشرف يقرّر، والسجل يحفظ الاثنين، فيثق المشرف في الواجهة لأنه يرى ما تفعله ولا يسلّمها القرار.' },
];

const requirements: { icon: LucideIcon; text: string }[] = [
  { icon: Eye, text: 'أن يرى سبب الترشيح قبل أن يتصرّف' },
  { icon: ClipboardList, text: 'أن يتحوّل التقدير اليدوي إلى قرار منظّم وموثّق' },
  { icon: UserX, text: 'أن يعرف من استُبعد من المقارنة، ولماذا' },
  { icon: SlidersHorizontal, text: 'أن يضبط قادة العمليات قواعد التوزيع دون دعم هندسي' },
  { icon: ToggleRight, text: 'أن يتجاوز الترشيح دون أن يخرج من المسار' },
  { icon: Hand, text: 'أن يبقى للإنسان موضع قرار حيث يتطلّبه سير العمل' },
  { icon: RefreshCw, text: 'أن تُستخدم النتائج في ضبط منطق القرار لاحقًا' },
];

const stages = [
  { title: 'التوافق مع فريق المنتج', text: 'تواصلتُ مباشرة مع فريق المنتج لفهم المفهوم ونطاقه ودور Wijha قبل أن أحدّد اتجاه التجربة.' },
  { title: 'منطق قرار صريح', text: 'راجعتُ أسئلة أصحاب المصلحة والسياق التشغيلي لأوضّح مشكلة التكليف، وأحدّد ما يجب أن تُظهره التجربة صراحة.' },
  { title: 'استكشاف بمساعدة الذكاء الاصطناعي', text: 'استخدمتُ أدوات الذكاء الاصطناعي لاستكشاف الهياكل الأولى واتجاهات التفاعل وطرق بديلة لعرض مفهوم التوزيع بسرعة.' },
  { title: 'تشكيل المفهوم الأولي', text: 'جمعتُ الاتجاهات المستكشفة في مفهوم أولي، عبّرت عنه أربع شاشات لإثبات المفهوم، لا تصميم نهائي جاهز للإنتاج.' },
];

const decisions: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Eye, title: 'المستبعدون يبقون بجوار القائمة المختصرة', text: 'حذف المرشّحين المرفوضين يحذف دليل القرار، لذلك يبقون على الشاشة في قائمة خاصة بهم، مع القاعدة التي استبعدتهم.' },
  { icon: Percent, title: 'مجموع أوزان الترتيب 100% أمام العين', text: 'مجموع أوزان الترتيب يجب أن يبقى 100%، لذلك يظهر المجموع للمسؤول وهو يحرّك المؤشرات، فيعرف فورًا إن زاد أو نقص.' },
  { icon: SlidersHorizontal, title: 'أربعة أنماط للتوزيع، في مفتاح واحد', text: 'التكليف التلقائي، والترشيح، والعرض، والتحسين الجماعي، كلها في مفتاح واحد: يكبر دور الإنسان أو يصغر، ولا يخرج من القرار في أي نمط.' },
  { icon: FileCheck, title: 'لا يُعتمد قرار بلا سبب', text: 'حقل السبب إلزامي، فيبقى مع كل تكليف السبب الذي قام عليه.' },
];

const stack = [
  { title: 'مهام جديدة', text: 'نقطة دخول العمل الوارد' },
  { title: 'نظام العميل', text: 'الاستقبال الأولي عبر نظام العميل' },
  { title: 'Wijha', text: 'منصة المعالجة الأساسية', accent: true },
  { title: 'تطبيق الأهلية', text: 'تحديد معايير الأهلية' },
  { title: 'ترتيب المرشّحين', text: 'تقييم الموارد المتاحة وترتيبها' },
  { title: 'طريقة التكليف', text: 'تكليف تلقائي أو ترشيح', accent: true },
  { title: 'التكليف', text: 'إتمام التكليف' },
  { title: 'تسجيل القرار', text: 'حفظ نتيجة التكليف' },
  { title: 'إرجاع النتيجة', text: 'إخراج نتيجة التكليف النهائية' },
];

type Screen = { id: string; title: string; subtitle: string; file: ScreenName; alt: string; points: { title: string; text: string }[] };

const screens: Screen[] = [
  {
    id: 'operations',
    title: 'عرض العمليات',
    subtitle: 'الصورة كاملة قبل أي إجراء.',
    file: 'operations-view',
    alt: 'نظرة عامة على عمليات Wijha: بطاقات ملخّصة، ورسوم للتكليفات، وأحدث القرارات، والموارد المتاحة',
    points: [
      { title: 'كيف تُكلَّف المهام', text: 'يقارن المخطط الدائري التكليفات التلقائية بالترشيحات، وتُظهر الأعمدة عدد المهام في كل منطقة.' },
      { title: 'توفّر المختصّين', text: 'يرى المشرف التخصّص والمدينة وحجم العمل الحالي قبل أن يكلّف بمهمة أخرى.' },
      { title: 'النتائج بجوار الحجم', text: 'أحدث القرارات بجوار حجم العمل الجاري، فيرى المشرف ماذا قرّر النظام، لا كم يحمل من عمل فقط.' },
    ],
  },
  {
    id: 'layers',
    title: 'ضبط الطبقات',
    subtitle: 'حيث يتحوّل التقدير إلى إعدادات.',
    file: 'layer-configuration',
    alt: 'قواعد التوزيع وضبط الطبقات في Wijha: قواعد الأهلية، وأوزان الترتيب، ونمط التوزيع، وطبقات القرار',
    points: [
      { title: 'البوابات الإلزامية مقفلة، لا موسومة فقط', text: 'استبعاد تعارض المصالح ليس مفتاحًا يستطيع أحد إيقافه دون أن يُلاحَظ.' },
      { title: 'معاينة قبل الحفظ', text: 'يعاين أي تعديل على القواعد أثره قبل أن يمسّ مهمة واحدة جارية.' },
      { title: 'شاشة واحدة، لا متاهة إعدادات', text: 'الأهلية والترتيب ونمط التوزيع في مكان واحد، لأنها قرار واحد لا ثلاثة.' },
    ],
  },
  {
    id: 'assignment',
    title: 'تكليف المهمة',
    subtitle: 'من المؤهّل، ومن في المقدّمة، ومن لم يدخل القائمة.',
    file: 'work-assignment',
    alt: 'تكليف المهام في Wijha: المرشّحون المؤهّلون مرتّبين، وملف المرشّح الأول، والمرشّحون المستبعدون',
    points: [
      { title: 'المرشّح الأول ببطاقة ملف كاملة', text: 'يرى المشرف الملاءمة وحجم العمل والأقدمية والموقع قبل التكليف.' },
      { title: 'المستبعدون يبقون ظاهرين', text: 'يبقى المستبعدون على الشاشة مع القاعدة التي استبعدتهم، فيتحقّق المشرف من المنطق.' },
      { title: 'نسبة التطابق بجوار حجم العمل', text: 'نسبة تطابق كل مرشّح بجوار عدد مهامه الجارية، فيرى المشرف مدى ملاءمته ومقدار ما يستطيع تحمّله من عمل إضافي معًا.' },
    ],
  },
  {
    id: 'decision',
    title: 'قرار التكليف',
    subtitle: 'لحظة التزام المشرف، وبداية السجل.',
    file: 'assignment-decision',
    alt: 'قرار التكليف في Wijha: الترشيح، والبدائل، وملخّص القرار، وسجل القرار، وحقل السبب الإلزامي',
    points: [
      { title: 'السبب إلزامي، لا اختياري', text: 'لا يُرسَل القرار إلا ومعه سبب مكتوب.' },
      { title: 'البدائل على بُعد نقرة', text: 'تجاوز الترشيح يجب ألا يُشعر المشرف بأنه خرج من المسار.' },
      { title: 'الملخّص يُقرأ كسجل', text: 'يذكر المختار والبدائل والسبب، فيمكن مراجعة القرار لاحقًا.' },
    ],
  },
];


type FlowNode = { x: number; y: number; w: number; h: number; title: string[]; desc: string[]; tone?: 'accent' | 'hex' | 'end' };

const flowNodes: FlowNode[] = [
  { x: 24, y: 142, w: 112, h: 96, title: ['مهام', 'جديدة'], desc: ['نقطة دخول', 'العمل الوارد'] },
  { x: 170, y: 142, w: 112, h: 96, title: ['نظام', 'العميل'], desc: ['الاستقبال الأولي', 'عبر نظام العميل'] },
  { x: 316, y: 142, w: 112, h: 96, title: ['Wijha'], desc: ['منصة المعالجة', 'الأساسية'], tone: 'accent' },
  { x: 462, y: 142, w: 112, h: 96, title: ['تطبيق', 'الأهلية'], desc: ['تحديد', 'معايير الأهلية'] },
  { x: 608, y: 142, w: 112, h: 96, title: ['ترتيب', 'المرشّحين'], desc: ['تقييم وترتيب', 'الموارد المتاحة'] },
  { x: 754, y: 138, w: 112, h: 104, title: ['طريقة', 'التكليف'], desc: [], tone: 'hex' },
  { x: 900, y: 46, w: 112, h: 88, title: ['تكليف تلقائي'], desc: ['النظام تلقائيًا', 'يكلّف بالعمل'] },
  { x: 900, y: 246, w: 112, h: 88, title: ['ترشيح'], desc: ['النظام يقدّم', 'ترشيحات'] },
  { x: 1046, y: 142, w: 112, h: 96, title: ['التكليف'], desc: ['إتمام', 'التكليف'] },
  { x: 1192, y: 142, w: 112, h: 96, title: ['تسجيل', 'القرار'], desc: ['تسجيل', 'نتيجة التكليف'] },
  { x: 1338, y: 142, w: 112, h: 96, title: ['إرجاع', 'النتيجة'], desc: ['إخراج', 'نتيجة التكليف النهائية'], tone: 'end' },
];

/* The flow plays once when it is reached: work moves through the boxes, splits into the two methods and comes back together.
   --at is each box's turn; a line shares the turn of the box it leads to. The timing is in wijha-flow.css. */
const turnOf = (x: number) => Math.round((x - 24) / 146);
const turn = (n: number) => ({ '--at': n }) as CSSProperties;
// on phones the drawing is too small to follow, so it stays still and the list under it plays instead
const flowParts = (root: Element): Part[] => (window.matchMedia('(max-width: 767px)').matches ? [] : [{ name: 'flow', at: () => root, line: 0.74, gap: 0 }]);

function FlowDiagram() {
  const ref = useRef<SVGSVGElement>(null);
  useDrawing(ref, flowParts, 3400);
  const line = 19;
  return (
    <svg ref={ref} className="fd" viewBox="0 0 1480 420" role="img" aria-label="مسار المستخدم: تدخل المهام الجديدة عبر نظام العميل، فيطبّق Wijha الأهلية، ويرتّب المرشّحين، ثم يطبّق طريقة التكليف (تكليف تلقائي أو ترشيح)، فتُسنَد المهمة ويُسجَّل القرار وتعود النتيجة إلى نظام العميل.">
      <defs>
        <marker id="fd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="fd-arrowhead" />
        </marker>
      </defs>

      {/* straight connectors */}
      {[[136, 170], [282, 316], [428, 462], [574, 608], [720, 754], [1158, 1192], [1304, 1338]].map(([a, b]) => (
        <path key={a} style={turn(turnOf(b))} d={`M${a} 190 L${b - 2} 190`} className="fd-line" markerEnd="url(#fd-arrow)" />
      ))}
      <path style={turn(1)} d="M136 190 L168 190" className="fd-line" markerEnd="url(#fd-arrow)" />
      {/* branch */}
      <path style={turn(6)} d="M866 190 C 886 190, 880 90, 898 90" className="fd-line" markerEnd="url(#fd-arrow)" />
      <path style={turn(6)} d="M866 190 C 886 190, 880 290, 898 290" className="fd-line" markerEnd="url(#fd-arrow)" />
      <path style={turn(7)} d="M1012 90 C 1032 90, 1026 190, 1044 190" className="fd-line" markerEnd="url(#fd-arrow)" />
      <path style={turn(7)} d="M1012 290 C 1032 290, 1026 190, 1044 190" className="fd-line" markerEnd="url(#fd-arrow)" />
      {/* factors */}
      <g className="fd-step" style={turn(2)}>
      <path d="M372 238 L372 278" className="fd-line fd-dash" />
      <rect x="316" y="278" width="112" height="72" rx="14" className="fd-node fd-soft" />
      <text x="372" y="304" className="fd-title fd-small">العوامل</text>
      <text x="372" y="324" className="fd-desc">الأهلية · الترتيب</text>
      <text x="372" y="339" className="fd-desc">التوزيع · القرار</text>
      </g>

      {flowNodes.map((node) => {
        const cx = node.x + node.w / 2;
        const cy = node.y + node.h / 2;
        const total = node.title.length + node.desc.length;
        const top = cy - (total * line) / 2 + 12 - (node.desc.length ? 0 : 0);
        const dark = node.tone === 'accent' || node.tone === 'hex';
        const hexPoints = [[cx - 56, cy], [cx - 28, cy - 52], [cx + 28, cy - 52], [cx + 56, cy], [cx + 28, cy + 52], [cx - 28, cy + 52]].map((p) => p.join(',')).join(' ');
        return (
          <g key={node.title.join('')} className="fd-step" style={turn(turnOf(node.x))}>
            {node.tone === 'hex' ? (
              <polygon points={hexPoints} className="fd-hex" />
            ) : (
              <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="14" className={`fd-node${node.tone === 'accent' ? ' is-dark' : ''}${node.tone === 'end' ? ' is-end' : ''}`} />
            )}
            {node.title.map((text, i) => <text key={text} x={cx} y={top + i * line} className={`fd-title${dark ? ' on-dark' : ''}`}>{text}</text>)}
            {node.desc.map((text, i) => <text key={text} x={cx} y={top + (node.title.length + i) * line + 4} className={`fd-desc${dark ? ' on-dark' : ''}`}>{text}</text>)}
          </g>
        );
      })}
    </svg>
  );
}

/* The same flow as a vertical stepper for phones. Built from flowNodes (the diagram's own data),
   in diagram order; the two branch nodes are listed under the decision they belong to. */
const flowText = (parts: string[]) => parts.join(' ');
const isBranch = (node: FlowNode) => node.y !== 142 && node.tone !== 'hex';
const flowBranches = flowNodes.filter(isBranch);
const flowSteps = flowNodes.filter((node) => !isBranch(node));

/* On phones the same flow is a list: each step lights up when it is reached, and the line above it leads there. */
const stepParts = (root: Element): Part[] => Array.from(root.children, (step, i) => ({ name: `s${i + 1}`, at: () => step.querySelector('.ps-num'), line: 0.8, gap: i ? 180 : 0 }));

function FlowStepper() {
  const ref = useRef<HTMLOListElement>(null);
  useDrawing(ref, stepParts);
  return (
    <ol className="process-stepper" role="list" ref={ref}>
      {flowSteps.map((node, index) => {
        const title = flowText(node.title);
        const text = node.desc.length ? flowText(node.desc) : stack.find((item) => item.title === title)?.text;
        return (
          <li key={title} className={node.tone === 'accent' ? 'is-accent' : node.tone ? `is-${node.tone}` : undefined}>
            <div className="ps-rail"><span className="ps-num" aria-hidden="true">{index + 1}</span></div>
            <div className="ps-body">
              <h3>{title}</h3>
              {text && <p>{text}</p>}
              {node.tone === 'accent' && <p className="ps-extra"><b>العوامل:</b> الأهلية · الترتيب · التوزيع · القرار</p>}
              {node.tone === 'hex' && (
                <ul className="ps-options" role="list">
                  {flowBranches.map((branch) => <li key={flowText(branch.title)}><b>{flowText(branch.title)}</b> {flowText(branch.desc)}</li>)}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Image that loads eagerly and shows a readable fallback (with a direct link) if the file cannot be loaded. */
export function SafeImg({ src, alt, width, height, className, loading }: { src: string; alt: string; width: number; height: number; className?: string; loading?: 'lazy' | 'eager' }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="cs-img-fallback" role="img" aria-label={alt}>
        <span>تعذّر عرض الصورة</span>
        <a href={src} target="_blank" rel="noopener noreferrer">فتح {src.split('/').pop()}</a>
      </span>
    );
  }
  return <img className={className} src={src} alt={alt} width={width} height={height} decoding="async" loading={loading} onError={() => setFailed(true)} />;
}

export function Zoomable({ src, alt, w, h, className }: { src: string; alt: string; w: number; h: number; className?: string }) {
  const ar = useLang() === 'ar';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button type="button" className={`cs-zoom ${className ?? ''}`} onClick={() => setOpen(true)} data-cursor="view" aria-haspopup="dialog" aria-label={ar ? `تكبير الصورة: ${alt}` : `Enlarge image: ${alt}`}>
        <SafeImg src={src} alt={alt} width={w} height={h} loading="lazy" />
        <span className="cs-zoom-hint" aria-hidden="true"><Maximize2 size={15} strokeWidth={1.6} /> {ar ? 'تكبير' : 'Enlarge'}</span>
      </button>
      <dialog ref={dialogRef} className="cs-dialog" aria-label={ar ? 'صورة مكبّرة' : 'الصورة مكبّرة'} onClose={() => setOpen(false)} onClick={(event) => event.target === dialogRef.current && setOpen(false)}>
        <button type="button" className="cs-dialog-close" onClick={() => setOpen(false)} aria-label={ar ? 'إغلاق الصورة المكبّرة' : 'إغلاق الصورة المكبّرة'}><X size={18} strokeWidth={1.6} /></button>
        {open && <img src={src} alt={alt} />}
      </dialog>
    </>
  );
}

/* Wijha in two layers: the story stays open, the original sections fold under "العملية كاملة". */

const mkToc = [
  ['context', 'السياق'],
  ['role', 'دوري'],
  ['decisions-key', 'القرارات'],
  ['flow', 'المسار'],
  ['outcome', 'النتيجة'],
  ['process', 'العملية كاملة'],
];

type Pin = { x: number; y: number; note: string };
type DecShot = { n: string; title: string; text: string; why: string; screen: ScreenName; label: string; pins: Pin[] };

/* The four decisions, shown on the screens where they live. Decisions 02 and 03 share the layer configuration screen. */
const decShots: DecShot[] = [
  {
    n: '01', title: decisions[0].title, text: decisions[0].text, why: demonstrates[1].text,
    screen: 'work-assignment', label: 'تكليف المهمة · ' + screens[2].subtitle,
    pins: [
      { x: 2.4, y: 44.8, note: screens[2].points[0].title },
      { x: 23, y: 77.6, note: 'يبقى المستبعدون على الشاشة مع القاعدة التي استبعدتهم' },
      { x: 55, y: 38.4, note: 'المهام الجارية بجوار نسبة التطابق' },
    ],
  },
  {
    n: '02 · 03', title: 'قواعد تضبطها فرق العمليات، ضمن حدود تراها', text: `${decisions[1].text} ${decisions[2].text}`, why: demonstrates[2].text,
    screen: 'layer-configuration', label: 'ضبط الطبقات · ' + screens[1].subtitle,
    pins: [
      { x: 2.4, y: 23.7, note: decisions[1].title },
      { x: 2.4, y: 64, note: 'نمط التوزيع يُحدَّد هنا: الترشيح مفعّل، والتكليف التلقائي غير متاح' },
      { x: 40.5, y: 77.2, note: 'طبقة الأهلية مقفلة، وتعارض المصالح معلَّم بأنه إلزامي' },
    ],
  },
  {
    n: '04', title: decisions[3].title, text: decisions[3].text, why: demonstrates[0].text,
    screen: 'assignment-decision', label: 'قرار التكليف · ' + screens[3].subtitle,
    pins: [
      { x: 91.6, y: 87.2, note: screens[3].points[0].title },
      { x: 2.4, y: 38, note: screens[3].points[1].title },
      { x: 91.6, y: 49.4, note: screens[3].points[2].title },
    ],
  },
];

const fold = [
  { id: 'fp-problem', label: 'المشكلة، ومن يقف وراء القرار', meta: 'نظرة عامة · الشخصية · 4 مسؤوليات · 3 نقاط ألم · سير عمل من 3 خطوات' },
  { id: 'fp-trust', label: 'ما يُثبته المفهوم، وما يجب أن يتحقّق', meta: '4 وعود للمفهوم · 7 متطلبات' },
  { id: 'fp-process', label: 'من المفهوم إلى أول اتجاه للتجربة', meta: '4 مراحل، من التوافق مع فريق المنتج إلى شاشات إثبات المفهوم' },
  { id: 'fp-decisions', label: 'القرارات الأربعة كلها', meta: 'القرارات كما كُتبت، دون الشاشات' },
  { id: 'fp-stack', label: 'التصميم داخل الأنظمة القائمة', meta: '9 خطوات · ما قبل Wijha وما بجواره' },
  { id: 'fp-screens', label: 'جولة إرشادية والشاشات الأربع', meta: 'جولة إرشادية · 4 شاشات و12 ملاحظة تصميم' },
];

export default function WijhaCaseAr({ onBack }: { onBack: () => void }) {
  const dutyFold = useFoldList('wj-duty');
  const painFold = useFoldList('wj-pain');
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
  return (
    <article className="cs wijha mk" aria-labelledby="cs-title">
      <header className="cs-hero">
        <p className="eyebrow">إثبات مفهوم · محرّك توزيع · B2B SaaS</p>
        <h1 id="cs-title">Wijha</h1>
        <p className="case-subtitle">قرارات تشغيلية تتحوّل إلى تكليفات يُعرف سببها.</p>
        <p className="cs-lead">Wijha محرّك لتوزيع المهام يعمل بالذكاء الاصطناعي، ويحدّد من يتولّى كل مهمة. يرتّب الذكاء الاصطناعي المرشّحين حسب الأهلية والملاءمة والتكلفة والتوازن، بالقواعد والأوزان التي تضبطها فرق العمليات، ويبقى القرار الأخير بيد الإنسان، ويمكن تتبّعه.</p>
        <CaseSummary items={summary}/>
        <dl className="cs-meta">
          {mkMeta.map((item) => <div key={item.label}><dt>{({ Year: 'السنة', Role: 'الدور', Team: 'الفريق', Status: 'الحالة' } as Record<string, string>)[item.label] ?? item.label}</dt><dd>{item.value}</dd></div>)}
        </dl>
        <CaseCover project="wijha"/>
        <dl className="mk-tldr" aria-label="باختصار">
          {summary.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
        </dl>
        <nav className="cs-toc" aria-label="في هذا النموذج">
          {mkToc.map(([id, label]) => <a key={id} href={`#${id}`} data-magnetic>{label}</a>)}
        </nav>
        <p className="mk-read">تُقرأ القصة في نحو 5 دقائق، والعملية كاملة مطويّة في آخر الصفحة.</p>
      </header>

      <section className="cs-section" id="context" aria-labelledby="wj-context">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">01 · السياق</span>
          <h2 id="wj-context">من يتولّى هذه المهمة، <em>ولماذا هذا الشخص؟</em></h2>
          <div className="mk-head-aside">
            <p>{problem[1].text}</p>
            <p className="mk-small">{problem[2].text}</p>
          </div>
        </header>
        <ul className="cs-stats mk-stats">
          {stats.map((item, index) => (
            <li key={item.title} data-reveal style={{ transitionDelay: `${index * 80}ms` }}>
              <strong>{item.value}</strong><h3>{item.title}</h3><p>{item.text}</p>
            </li>
          ))}
        </ul>
        <div className="mk-foot" data-reveal>
          <p>الأرقام تقريبية وتعكس سياق المشروع. المشرف يراجع الترشيح ويتّخذ القرار الأخير، والمسؤولون يضبطون القواعد التي يقوم عليها.</p>
          <More to="fp-problem">عرض المستخدمين ونقاط الألم</More>
        </div>
      </section>

      <section className="cs-section mk-role" id="role" aria-labelledby="wj-role">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">02 · دوري</span>
          <h2 id="wj-role">من مفهوم للمنتج <em>إلى أربع شاشات لإثبات المفهوم</em></h2>
          <div className="mk-head-aside">
            <p>بدأتُ بالتوافق مع فريق المنتج، ثم صغتُ المشكلة مما قاله أصحاب المصلحة، واستكشفتُ الاتجاهات الأولى بأدوات الذكاء الاصطناعي، وشكّلتُ المفهوم الأول. وتولّيتُ مسارات التجربة، ومواصفات الشاشات، وتصميم الواجهة.</p>
            <More to="fp-process">عرض المراحل الأربع</More>
          </div>
        </header>
        <ol className="mk-chain" data-reveal aria-label="من المفهوم إلى الشاشات">
          {[['4', 'مراحل', 'من المفهوم إلى أول اتجاه'], ['7', 'متطلبات', 'لم يكن التنازل عنها ممكنًا'], ['4', 'قرارات التصميم', 'من طريقة عمل المحرّك'], ['4', 'شاشات إثبات المفهوم', 'لكل شاشة جزء من المسار']].map(([n, l, sub]) => (
            <li key={l}><b>{n}</b><span>{l}</span><small>{sub}</small></li>
          ))}
        </ol>
      </section>

      <section className="cs-section mk-decs" id="decisions-key" aria-labelledby="wj-decs">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">03 · القرارات الأساسية</span>
          <h2 id="wj-decs">أربعة قرارات <em>صنعت جوهر التجربة</em></h2>
          <div className="mk-head-aside">
            <p>كل قرار نابع من طريقة عمل محرّك التوزيع، لا من عادة متّبعة في الواجهات. والشاشات تُظهر موضع كل قرار.</p>
            <More to="fp-trust">عرض المتطلبات السبعة</More>
          </div>
        </header>
        <ol className="mk-dec">
          {decShots.map((d, index) => (
            <li key={d.n} className={`mk-find${index % 2 ? ' is-flip' : ''}`}>
              <div className="mk-dec-txt" data-reveal>
                <span className="mk-dec-n">{d.n}</span>
                <h3>{d.title}</h3>
                <p className="mk-we">{d.text}</p>
                <dl className="mk-why"><div><dt>ما يقدّمه للفريق</dt><dd>{d.why}</dd></div></dl>
              </div>
              <div className="mk-stage is-one" data-reveal>
                <figure>
                  <figcaption className="mk-shot-label">{d.label}</figcaption>
                  <div className="mk-wwin">
                    <WijhaWindow file={d.screen} alt={screens.find((s) => s.file === d.screen)!.alt}/>
                    <span className="mk-wpins" aria-hidden="true">
                      {d.pins.map((p, i) => <i key={p.note} className="mk-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }}>{i + 1}</i>)}
                    </span>
                  </div>
                  <ol className="mk-pin-notes">
                    {d.pins.map((p, i) => <li key={p.note}><b aria-hidden="true">{i + 1}</b>{p.note}</li>)}
                  </ol>
                </figure>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="cs-section" id="flow" aria-labelledby="wj-flow">
        <header className="mk-head" data-reveal>
          <span className="eyebrow">04 · المسار</span>
          <h2 id="wj-flow">طبقة قرار <em>داخل الأنظمة القائمة</em></h2>
          <div className="mk-head-aside">
            <p>يبقى نظام العميل مرجع البيانات. ويضيف Wijha خطوة واحدة تحدّد من يتولّى كل مهمة ولماذا، ثم يُرجع النتيجة.</p>
            <More to="fp-screens">جولة في الشاشات الأربع</More>
          </div>
        </header>
        <div className="cs-flow" tabIndex={0} role="region" aria-label="رسم مسار المستخدم، يُمرَّر أفقيًا"><FlowDiagram /></div>
        <p className="cs-note" data-reveal>يعرض المسار نمطين من أنماط التوزيع الأربعة: التكليف التلقائي والترشيح.</p>
        <FlowStepper />
      </section>

      <section id="outcome" className="cs-section cs-close">
        <span className="eyebrow mk-ch">05 · النتيجة</span>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">أين يقف المشروع</span>
          <p>سُلّم نموذجًا لإثبات المفهوم: مسارات تجربة، ومواصفات شاشات، وتصميم واجهة، تحوّل محرّك القرار إلى مسار عمل يومي، يراجع فيه المشرف الترشيحات، ويتجاوزها عند الحاجة، ويترك قرارًا يمكن تتبّعه. ولم يُختبر بعدُ في سيناريوهات تشغيل حقيقية.</p>
        </div>
        <div className="cs-panel" data-reveal>
          <span className="eyebrow">الخطوة التالية</span>
          <p>سأختبر مسار القرار في سيناريوهات تشغيل حقيقية، وأبدأ بالحالات الصعبة: حين تُقصي قواعد الأهلية القائمة المختصرة كلها، أو تفرض مسارًا بديلًا.</p>
        </div>
      </section>

      <section className="mk-process" id="process" aria-labelledby="wj-process">
        <header className="section-head">
          <span className="eyebrow">العملية كاملة</span>
          <h2 id="wj-process">كل ما وراء <em>القصة</em></h2>
          <p>تفاصيل العمل كلها هنا، كما سُلّمت. افتح ما تريد مراجعته.</p>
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
              {f.id === 'fp-problem' && (<>
                <section className="cs-section" id="overview" aria-labelledby="cs-problem">
                  <div className="cs-two">
                    <div className="cs-left">
                      <header data-reveal>
                        <h2 id="cs-problem"><em>{kash('المشكلة')}</em></h2>
                        <p className="cs-sub">حين تدخل المهمة إلى النظام، لا يعود السؤال الصعب ما هي، بل من يتولّاها، ولماذا هذا الشخص.</p>
                      </header>
                      <figure className="cs-map">
                        <SafeImg src={`${BASE}/map.webp`} alt="خريطة توضيحية لخمس مناطق تشغيل: الشمال والوسط والشرق والغرب والجنوب" width={890} height={745} />
                        <figcaption className="cs-note">خريطة توضيحية، والمناطق لا تمثّل التغطية الحقيقية.</figcaption>
                      </figure>
                    </div>
                    <dl className="cs-facts" data-reveal>
                      {problem.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
                    </dl>
                  </div>
                </section>
                <section className="cs-section" id="users" aria-labelledby="cs-users">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-users">الدور التشغيلي <em>وراء القرار</em></h2>
                    <p>صُمّم Wijha حول من يقيّمون الترشيحات، ويضبطون القواعد، ويتّخذون قرار التكليف الأخير.</p>
                  </header>
                  <div className="cs-users">
                    <figure className="cs-persona" data-reveal>
                      <SafeImg src={`${BASE}/persona.webp`} alt="صورة لشخصية مشرف التوزيع، وهي شخصية متخيَّلة" width={900} height={607} />
                      <figcaption>
                        <strong>مشرف التوزيع</strong>
                        <p>يراجع المرشّحين بترتيبهم، ويقيّم الترشيح، ثم يعتمد قرار التكليف الأخير أو يتجاوزه. ومسؤوليته أن يلتزم كل تكليف بالقواعد المضبوطة، ويُسجَّل بسبب واضح.</p>
                        <small>شخصية متخيَّلة صُمّمت لهذا المفهوم.</small>
                      </figcaption>
                    </figure>
                    <div className="cs-users-main" data-reveal>
                      <h3>المسؤوليات اليومية</h3>
                      <p className="cs-muted">المهام الأساسية التي يتولّاها هذا الدور كل يوم.</p>
                      <ul className="cs-cards">
                        {responsibilities.map((item, index) => (
                          <li key={item.title}><span>{String(index + 1).padStart(2, '0')}</span>{dutyFold.head(index, item.title, 'h4')}<div {...dutyFold.body(index)}><p>{item.text}</p></div></li>
                        ))}
                      </ul>
                    </div>
                    <div className="cs-panel" data-reveal>
                      <h3>أبرز نقاط الألم</h3>
                      <ul className="cs-pains">
                        {pains.map((item, index) => <li key={item.title}>{painFold.head(index, item.title, 'h4')}<div {...painFold.body(index)}><p>{item.text}</p></div></li>)}
                      </ul>
                    </div>
                    <div className="cs-panel" data-reveal>
                      <h3>سير العمل في Wijha، في 3 خطوات</h3>
                      <p className="cs-muted">كيف يصل المشرف إلى تكليف موثوق يُعرف سببه، بمساعدة محرّك القرار.</p>
                      <ol className="cs-flow3">
                        {workflow.map((item, index) => <li key={item.title}><b>{index + 1}</b><div><h4>{item.title}</h4><p>{item.text}</p></div></li>)}
                      </ol>
                    </div>
                  </div>
                </section>
              </>)}
              {f.id === 'fp-trust' && (<>
                <section className="cs-band" aria-labelledby="cs-demo">
                  <div className="cs-band-inner">
                    <h2 id="cs-demo" data-reveal>مسار واحد، وكل قرار فيه يُعرف سببه.</h2>
                    <p className="cs-band-sub" data-reveal>يُظهر هذا النموذج تكليفًا واضحًا يمكن تتبّعه من أوله إلى آخره، دون أن يُربك سير العمل القائم.</p>
                    <ul className="cs-band-list">
                      {demonstrates.map((item, index) => (
                        <li key={item.title} data-reveal><span>{String(index + 1).padStart(2, '0')}</span><h3>{kash(item.title)}</h3><p>{item.text}</p></li>
                      ))}
                    </ul>
                  </div>
                </section>
                <section className="cs-section" id="requirements" aria-labelledby="cs-req">
                  <div className="cs-two">
                    <header data-reveal>
                      <h2 id="cs-req">المتطلبات التي <em>لم يكن التنازل عنها ممكنًا</em></h2>
                      <p className="cs-sub">هذه القيود شكّلت كل شاشة. لم تكن طلبات ميزات، بل الحدّ الأدنى من الشروط التي تقوم عليها الثقة.</p>
                    </header>
                    <ul className="cs-req">
                      {requirements.map(({ icon: Icon, text }) => (
                        <li key={text} data-reveal><span className="cs-req-icon"><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></span><p>{text}</p></li>
                      ))}
                    </ul>
                  </div>
                </section>
              </>)}
              {f.id === 'fp-process' && (
                <section className="cs-section" id="process-stages" aria-labelledby="cs-process">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-process">كيف تحوّل مفهوم المنتج <em>إلى أول اتجاه لتجربة المستخدم</em></h2>
                    <p>قبل تصميم الشاشات، مررتُ بأربع مراحل: التوافق مع فريق المنتج، وصياغة المشكلة مما قاله أصحاب المصلحة، واستكشاف الاتجاهات الأولى بأدوات الذكاء الاصطناعي، وتشكيل المفهوم الأول لإثبات المفهوم.</p>
                  </header>
                  <ol className="cs-stages">
                    {stages.map((item, index) => (
                      <li key={item.title} data-reveal><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.text}</p></li>
                    ))}
                  </ol>
                </section>
              )}
              {f.id === 'fp-decisions' && (
                <section className="cs-section" id="decisions" aria-labelledby="cs-decisions">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-decisions">أربعة قرارات <em>صنعت جوهر التجربة</em></h2>
                    <p>كل قرار نابع مباشرة من طريقة عمل محرّك التوزيع، لا من عادة متّبعة في الواجهات.</p>
                  </header>
                  <ul className="cs-decisions">
                    {decisions.map(({ icon: Icon, title, text }, index) => (
                      <li key={title} data-reveal>
                        <div className="cs-dec-top"><span className="cs-dec-icon"><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></span><b>{String(index + 1).padStart(2, '0')}</b></div>
                        <h3>{title}</h3><p>{text}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {f.id === 'fp-stack' && (
                <section className="cs-section" aria-labelledby="cs-stack">
                  <header className="section-head" data-reveal>
                    <h2 id="cs-stack">كان على Wijha أن يندمج في الأنظمة التشغيلية القائمة، <em>لا أن ينافسها</em></h2>
                    <p>المسار من أوله إلى آخره: من لحظة وصول المهمة إلى لحظة عودة النتيجة إلى نظام العميل.</p>
                  </header>
                  <ol className="cs-stack" data-reveal tabIndex={0} aria-label="كيف يوجّه Wijha المهمة، يُمرَّر أفقيًا">
                    {stack.map((item, index) => (
                      <li key={item.title} className={item.accent ? 'is-accent' : undefined}><span>{index + 1}</span><h4>{item.title}</h4><p>{item.text}</p></li>
                    ))}
                  </ol>
                  <div className="cs-two-cols" data-reveal>
                    <div><h3>ما قبل Wijha</h3><p>يقدّم نظام العميل المهمة والسياق المتاح الذي يحتاجه Wijha، فلا يُعيد المشرف إدخال بيانات سُجّلت من قبل.</p></div>
                    <div><h3>جنبًا إلى جنب</h3><p>تبقى أنظمة العميل القائمة مرجع البيانات، ويضيف Wijha طبقة القرار التي تحدّد من يتولّى كل مهمة ولماذا.</p></div>
                  </div>
                </section>
              )}
              {f.id === 'fp-screens' && open[f.id] && (<>
                <CaseJourney project="wijha"/>
                <div className="cs-screens">
                  {screens.map((screen, index) => (
                    <section key={screen.id} className={`cs-screen${index % 2 ? ' is-inverted' : ''}`} aria-labelledby={`cs-${screen.id}`}>
                      <div className="cs-screen-inner">
                        <div className="cs-screen-text" data-reveal>
                          <span>{String(index + 1).padStart(2, '0')} / 04</span>
                          <h3 id={`cs-${screen.id}`}>{screen.title}</h3>
                          <p className="cs-screen-sub">{screen.subtitle}</p>
                          <RtlTag/>
                          <ul className="cs-points">
                            {screen.points.map((point) => <li key={point.title}><h4>{point.title}</h4><p>{point.text}</p></li>)}
                          </ul>
                        </div>
                        <div className="cs-screen-shot"><WijhaWindow file={screen.file} alt={screen.alt}/></div>
                      </div>
                    </section>
                  ))}
                </div>
              </>)}
            </div>
          </details>
        ))}
      </section>

      <section className="cs-finale">
        <span className="eyebrow">Wijha · محرّك التوزيع</span>
        <h2 data-reveal>من القواعد إلى <em>قرارات.</em></h2>
        <p data-reveal>يُظهر Wijha المنطق وراء التكليف، فتجد فرق العمليات طريقة أوضح لمراجعة كل قرار والتحكّم فيه وتسجيله.</p>
        <div className="cs-actions" data-reveal>
          <button type="button" className="btn btn-solid" onClick={onBack} data-magnetic><ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" /> العودة إلى الأعمال</button>
          <a className="btn btn-line" href="#contact" data-magnetic>تواصل معي <ArrowUpLeft size={16} strokeWidth={1.6} aria-hidden="true" /></a>
        </div>
        <p className="cs-disclaimer">إثبات مفهوم سُلّم. الأسماء وتفاصيل القطاع معمّمة، والشخصية متخيَّلة.</p>
      </section>
    </article>
  );
}
