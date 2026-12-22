// A worker: it runs next to the page, so code that never stops can be ended without freezing the page.
// It only turns inputs into outputs. The page decides what is right.
onmessage = ({ data: { code, inputs } }) => {
  try {
    const deliveryFee = new Function(`${code}\nreturn deliveryFee;`)();
    postMessage({ outputs: inputs.map((total) => deliveryFee(total)) });
  } catch (error) {
    postMessage({ problem: String(error) });
  }
};
