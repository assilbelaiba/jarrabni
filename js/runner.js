// A worker: it runs next to the page, so code that never stops can be ended without freezing the page.
// It only turns inputs into outputs. The page decides what is right.
onmessage = ({ data: { code, functionName, inputs } }) => {
  try {
    const studentFunction = new Function(`${code}\nreturn ${functionName};`)();
    const outputs = inputs.map((input) => {
      try {
        const value = studentFunction(input);
        return { value: JSON.stringify(value), inputAfter: JSON.stringify(input) };
      } catch (error) {
        return { error: String(error) };
      }
    });
    postMessage({ outputs });
  } catch (error) {
    postMessage({ problem: String(error) });
  }
};
