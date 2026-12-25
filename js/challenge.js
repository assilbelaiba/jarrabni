import { el, find } from './dom.js';

const STARTER = `// Delivery costs 7 DT.
// From 50 DT, it is free.

function deliveryFee(total) {
  if (total > 50) {
    return 0;
  }
  return 7;
}
`;
const TESTS = [[5, 7], [20, 7], [49.999, 7], [50, 0], [50.001, 0], [120, 0]]; // [cart total, right fee]

const editor = find('code');
editor.value = STARTER;
find('run').disabled = false; // off in the HTML, so nobody can click before this script is ready

function run(code) {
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
    worker.postMessage({ code, inputs: TESTS.map(([total]) => total) });
  });
}

function show(headline, results = []) {
  find('result').hidden = false;
  find('headline').textContent = headline;
  const isPerfect = results.length > 0 && results.every(Boolean);
  find('result').classList.toggle('is-perfect', isPerfect);
  const passed = results.filter(Boolean).length;
  const squares = results.map((isRight, i) => {
    const square = el('span', { className: i < passed ? 'pass' : 'fail' });
    square.style.setProperty('--i', i);
    return square;
  });
  find('strip').replaceChildren(...squares);
  find('strip').hidden = results.length === 0;
  find('hint').textContent = isPerfect
    ? 'That was one character. In a full trial, you also find the cause yourself and design for new rules.'
    : 'Like in a full trial, you see how many tests passed, not which ones.';
  find('next').hidden = !isPerfect;
  find('result').scrollIntoView({ block: 'nearest' });
}

find('challenge').addEventListener('submit', async (event) => {
  event.preventDefault();
  find('run').disabled = true;
  const { outputs, problem } = await run(editor.value);
  find('run').disabled = false;
  if (problem) return show(problem);
  const results = TESTS.map(([, fee], i) => outputs[i] === fee);
  const passed = results.filter(Boolean).length;
  show(passed === TESTS.length ? 'All 6 hidden tests passed' : `${passed} of ${TESTS.length} hidden tests passed`, results);
});
find('reset').addEventListener('click', () => {
  editor.value = STARTER;
  find('result').hidden = true;
  editor.focus();
});
