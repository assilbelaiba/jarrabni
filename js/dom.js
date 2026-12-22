export const find = (id) => document.getElementById(id);

// el('p', { className: 'help' }, 'Some text') makes <p class="help">Some text</p>. Text is never read as HTML.
export function el(tag, properties = {}, ...children) {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}
