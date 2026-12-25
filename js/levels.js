// The demo trial: three small problems. Everything here can be read by visitors, also the tests,
// so none of it comes from a real trial.

const order = (total, weight, isStudent = false) => ({ total, weight, isStudent });

export const LEVELS = [
  {
    code: 'T1',
    title: 'Fix the delivery price',
    points: 10,
    functionName: 'deliveryFee',
    story: [
      'An online shop charges 7 DT for delivery. From 50 DT, delivery is free.',
      'A customer with a cart of exactly 50 DT still had to pay for it. The bug is in the code on this page.',
    ],
    job: [
      'deliveryFee(total) returns 0 from 50 DT, and 7 below that.',
      'Keep the function name. The tests call it.',
    ],
    starter: `function deliveryFee(total) {
  if (total > 50) {
    return 0;
  }
  return 7;
}
`,
    // [what the function receives, the right answer]
    tests: [[5, 7], [20, 7], [49.999, 7], [50, 0], [50.001, 0], [120, 0]],
  },
  {
    code: 'T2',
    title: 'Find the wrong offers',
    points: 30,
    functionName: 'threeCheapest',
    story: [
      'The shop shows the prices of its 3 cheapest products, the cheapest first.',
      'Customers write: "Sometimes these are not the cheapest ones." Nobody at the shop can say when it happens. Find the cause yourself.',
    ],
    job: [
      'threeCheapest(prices) returns the 3 lowest prices, the lowest first.',
      'The list it receives must stay as it was. Other pages use it too.',
      'With fewer than 3 prices, it returns all of them.',
    ],
    starter: `function threeCheapest(prices) {
  return prices.sort().slice(0, 3);
}
`,
    // The third value asks for one more thing: the list must not change.
    tests: [
      [[3, 1, 2, 5], [1, 2, 3]], [[4, 8, 6], [4, 6, 8]], [[9, 10, 100, 25], [9, 10, 25]], [[30, 4, 200, 7.5], [4, 7.5, 30]],
      [[12, 5], [5, 12]], [[], []], [[1.5, 1.25, 11, 2], [1.25, 1.5, 2]], [[80, 9, 9, 700], [9, 9, 80]],
      [[6, 5, 4], [4, 5, 6], 'unchanged'], [[40, 8, 15, 3], [3, 8, 15], 'unchanged'],
    ],
  },
  {
    code: 'T3',
    title: 'Design the new prices',
    points: 60,
    functionName: 'deliveryPrice',
    story: [
      'The shop changes its delivery rules. There is no code yet: you choose how to write it.',
      'An order looks like { total: 62.5, weight: 7.2, isStudent: true }. Totals are in DT and weights in kilos.',
    ],
    job: [
      'First, delivery costs 7 DT. From 50 DT, this part is free.',
      'Then each kilo above 5 kg adds 2 DT, and a started kilo counts as a full one. So 7.2 kg adds 6 DT, also when the first part is free.',
      'Last, students pay half of the result.',
      'deliveryPrice(order) returns the price in DT.',
    ],
    starter: `function deliveryPrice(order) {
  // Your design
}
`,
    tests: [
      [order(20, 2), 7], [order(50, 2), 0], [order(80, 5), 0], [order(20, 5), 7], [order(20, 5.1), 9], [order(20, 7), 11],
      [order(60, 7.2), 6], [order(49.999, 12), 21], [order(20, 2, true), 3.5], [order(90, 1, true), 0], [order(60, 6, true), 1], [order(10, 8.5, true), 7.5],
    ],
  },
];
