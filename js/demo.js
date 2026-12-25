// The demo trial, with the same steps as a full one: T1, T2, T3, then explain and finish.
// There is no server here. The code runs in the visitor's own browser, and nothing is sent anywhere.

import { el, find, icon } from './dom.js';
import { LEVELS } from './levels.js';

const KEY = 'jarrabni-demo';
const TEXTS = ['root-cause', 'decision'];
const NEW_RUN = { code: {}, best: {}, texts: {}, isFinished: false };

// sessionStorage keeps the work until the tab closes, so a visit to the leaderboard loses nothing.
const run = JSON.parse(sessionStorage.getItem(KEY)) ?? structuredClone(NEW_RUN);
const save = () => sessionStorage.setItem(KEY, JSON.stringify(run));

const STEPS = [...LEVELS.map((level) => level.code), 'Explain'];
let current = 'T1';
const levelOf = (code) => LEVELS.find((level) => level.code === code);

function testStrip(passed, total, startAt = 0) {
  const squares = Array.from({ length: total }, (_, i) => {
    const square = el('span', { className: i < passed ? 'pass' : 'fail' });
    square.style.setProperty('--i', startAt + i);
    return square;
  });
  const strip = el('div', { className: 'test-strip', ariaLabel: `${passed} of ${total} tests passed` }, ...squares);
  strip.setAttribute('role', 'img');
  return strip;
}

// ------------------------------------------------------------------ the steps

function drawSteps() {
  const tabs = STEPS.map((name) => {
    const best = run.best[name];
    const isOpen = name === current;
    const isDone = best !== undefined && best === levelOf(name).tests.length;
    const text = name === 'Explain' ? ['Explain and finish'] : [levelOf(name).title];
    if (best !== undefined) text.push(el('span', { className: 'step-state' }, `${best} of ${levelOf(name).tests.length} tests passed`));
    const tab = el('button', { type: 'button', id: `tab-${name}`, tabIndex: isOpen ? 0 : -1, className: isDone ? 'done' : '' },
      el('span', { className: 'step-number' }, name === 'Explain' ? icon('check') : name),
      el('span', {}, ...text));
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(isOpen));
    tab.setAttribute('aria-controls', name === 'Explain' ? 'explain-panel' : 'level-panel');
    tab.addEventListener('click', () => openStep(name));
    return tab;
  });
  find('tabs').replaceChildren(...tabs);
}

// The arrow keys move between tabs, as in other programs.
find('tabs').addEventListener('keydown', (event) => {
  const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
  if (!move) return;
  event.preventDefault();
  openStep(STEPS[(STEPS.indexOf(current) + move + STEPS.length) % STEPS.length]);
  find(`tab-${current}`).focus();
});

function openStep(name) {
  current = name;
  drawSteps();
  const isLevel = name !== 'Explain';
  find('level-panel').hidden = !isLevel;
  find('explain-panel').hidden = isLevel;
  find(isLevel ? 'level-panel' : 'explain-panel').setAttribute('aria-labelledby', `tab-${name}`);
  scrollTo(0, 0);
  if (!isLevel) return;

  const { code, title, story, job, starter, tests } = levelOf(name);
  find('brief').replaceChildren(
    el('h2', {}, `${code}: ${title}`),
    ...story.map((text) => el('p', {}, text)),
    el('h3', {}, 'Your job'),
    el('ul', {}, ...job.map((text) => el('li', {}, text))),
  );
  find('code').value = run.code[name] ?? starter;
  const best = run.best[name];
  find('outcome').hidden = best === undefined;
  if (best !== undefined) drawOutcome(best, tests.length, 'Best so far: ');
}

// ----------------------------------------------------------- testing one level

function runCode(code, { functionName, tests }) {
  return new Promise((resolve) => {
    const worker = new Worker('js/runner.js');
    const end = (result) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(() => end({ problem: 'Your code never stops.' }), 2000);
    worker.onmessage = ({ data }) => end(data);
    worker.onerror = () => end({ problem: 'The tests could not start. Reload the page and try again.' });
    worker.postMessage({ code, functionName, inputs: tests.map(([input]) => input) });
  });
}

function drawOutcome(passed, total, prefix = '') {
  const isPerfect = passed === total;
  const next = STEPS[STEPS.indexOf(current) + 1];
  const button = el('button', { type: 'button', className: 'secondary' }, next === 'Explain' ? 'Explain your work' : `Go to ${next}`, icon('arrow'));
  button.addEventListener('click', () => {
    openStep(next);
    find(`tab-${next}`).focus({ preventScroll: true });
  });
  find('outcome').className = isPerfect ? 'outcome is-perfect' : 'outcome';
  find('outcome').classList.toggle('is-new', prefix === ''); // the squares fill in one by one
  find('outcome-text').textContent = isPerfect ? `All ${total} hidden tests passed` : `${prefix}${passed} of ${total} hidden tests passed`;
  find('outcome-strip').replaceChildren(testStrip(passed, total), button);
}

find('submit-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const level = levelOf(current);
  find('submit-button').disabled = true;
  const { outputs, problem } = await runCode(find('code').value, level);
  find('submit-button').disabled = false;
  if (current !== level.code) return; // the visitor moved on while waiting

  find('outcome').hidden = false;
  if (problem) {
    find('outcome').className = 'outcome is-error';
    find('outcome-text').textContent = problem;
    find('outcome-strip').replaceChildren();
  } else {
    const passed = outputs.filter(({ value, inputAfter }, i) => {
      const [input, answer, unchanged] = level.tests[i];
      return value === JSON.stringify(answer) && (!unchanged || inputAfter === JSON.stringify(input));
    }).length;
    run.best[level.code] = Math.max(run.best[level.code] ?? 0, passed);
    save();
    drawSteps();
    drawOutcome(passed, level.tests.length);
  }
  find('outcome').scrollIntoView({ block: 'nearest' });
});
find('code').addEventListener('input', (event) => {
  run.code[current] = event.target.value;
  save();
});
find('reset').addEventListener('click', () => {
  delete run.code[current];
  save();
  find('code').value = levelOf(current).starter;
  find('code').focus();
});

// ------------------------------------------------------- explain, finish, score

for (const id of TEXTS) {
  find(id).value = run.texts[id] ?? '';
  find(id).addEventListener('input', (event) => {
    run.texts[id] = event.target.value;
    save();
  });
}

function showResult() {
  let score = 0;
  let startAt = 0;
  const sections = LEVELS.map(({ code, title, points, tests }) => {
    const passed = run.best[code] ?? 0;
    const earned = Math.round((10 * points * passed) / tests.length) / 10;
    score += earned;
    const section = el('section', { className: 'level-result' },
      el('div', { className: 'level-head' },
        el('h2', {}, `${code}: ${title}`),
        el('p', { className: 'number' }, el('strong', {}, String(earned)), ` of ${points} points`)),
      run.best[code] === undefined ? el('p', { className: 'muted' }, 'Not attempted') : testStrip(passed, tests.length, startAt));
    startAt += tests.length;
    return section;
  });
  find('score').textContent = String(Math.round(10 * score) / 10);
  find('result-levels').replaceChildren(...sections);

  const [cause, decision] = TEXTS.map((id) => (run.texts[id] ?? '').trim());
  const quote = (text) => (text ? el('blockquote', {}, text) : el('p', { className: 'muted' }, 'You left this empty.'));
  find('result-texts').replaceChildren(
    el('h3', {}, 'What caused the T2 bug'), quote(cause),
    el('h3', {}, 'Your T3 decision'), quote(decision),
  );
  find('run-view').hidden = true;
  find('result-view').hidden = false;
  scrollTo(0, 0);
}

find('finish-button').addEventListener('click', () => {
  run.isFinished = true;
  save();
  showResult();
  find('score-title').focus();
});
find('back-to-work').addEventListener('click', () => {
  run.isFinished = false;
  save();
  find('result-view').hidden = true;
  find('run-view').hidden = false;
  openStep('T1');
});

openStep('T1');
if (run.isFinished) showResult();
else find('run-view').hidden = false;
