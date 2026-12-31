import rtlcss from 'postcss-rtlcss';
import type { AcceptedPlugin } from 'postcss';

/* Right to left: every left/right rule gets a mirrored copy for dir="rtl"; the English rules stay as they are.
   The mirrored rules are first written with html[dir] as a marker, then put under :where(), so they weigh the same
   as the rules they mirror and the later phone rules still win over them. Blocks between rtl:begin:ignore and
   rtl:end:ignore comments are written for right to left by hand and are left alone. */
const MARK = 'html[dir="rtl"] ';
const light = {
  postcssPlugin: 'light-rtl',
  Rule(rule: { selector: string; selectors: string[] }) {
    if (!rule.selector.includes(MARK)) return;
    rule.selectors = rule.selectors.filter((one) => one.startsWith(MARK)).map((one) => ':where([dir="rtl"]) ' + one.slice(MARK.length));
  },
};

export const rtlStyles = (): AcceptedPlugin[] => [
  rtlcss({ mode: 'override', ltrPrefix: ['html[dir="ltr"]', '[dir="ltr"]'], rtlPrefix: ['html[dir="rtl"]', '[dir="rtl"]'] }) as AcceptedPlugin,
  light as AcceptedPlugin,
];
