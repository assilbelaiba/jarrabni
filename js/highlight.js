// Shows JavaScript with colors and line numbers, like a code editor.
// It only makes <span> elements around the text, so students' code is never run or read as HTML.

import { el } from './dom.js';

const PARTS = new RegExp(
  [
    String.raw`(?<comment>//.*|/\*[\s\S]*?(?:\*/|$))`,
    String.raw`(?<string>'(?:\\.|[^\\'\n])*'?|"(?:\\.|[^\\"\n])*"?|${'`'}(?:\\[\s\S]|[^\\${'`'}])*${'`'}?)`,
    String.raw`(?<keyword>\b(?:const|let|var|function|return|if|else|for|while|do|of|in|new|class|extends|this|try|catch|finally|throw|switch|case|default|break|continue|typeof|delete|async|await|import|export)\b)`,
    String.raw`(?<value>\b(?:true|false|null|undefined|NaN|Infinity)\b|\b\d[\w.]*)`,
    String.raw`(?<call>[A-Za-z_$][\w$]*(?=\s*\())`,
  ].join('|'),
  'g',
);
const MAX_COLORED = 30_000; // longer files are shown without colors, so typing stays quick

// Returns a list of texts and <span class="code-keyword">…</span> elements.
export function colorize(code) {
  if (code.length > MAX_COLORED) return [code];
  const parts = [];
  let end = 0;
  for (const match of code.matchAll(PARTS)) {
    const kind = Object.keys(match.groups).find((name) => match.groups[name] !== undefined);
    parts.push(code.slice(end, match.index), el('span', { className: `code-${kind}` }, match[0]));
    end = match.index + match[0].length;
  }
  parts.push(code.slice(end));
  return parts;
}

export const lineNumbers = (count, first = 1) => Array.from({ length: count }, (_, i) => first + i).join('\n');

// A read-only file. mark highlights one line: { first, mark } count from 1.
export function codeView(code, { first = 1, mark } = {}) {
  const text = code.replace(/\s+$/, '');
  const view = el(
    'div',
    { className: 'code-pane' },
    el('pre', { className: 'gutter', ariaHidden: 'true' }, lineNumbers(text.split('\n').length, first)),
    el('pre', { className: 'code-text', tabIndex: 0 }, el('code', {}, ...colorize(text))),
  );
  if (mark) {
    view.classList.add('has-mark');
    view.style.setProperty('--mark', mark - first);
  }
  return view;
}
