/**
 * Every rate and threshold TaxMate uses, one block per financial year.
 * To add a year, follow docs/updating-rates.md. Nothing else in the app holds a tax figure.
 *
 * Loaded as a plain script (not a module) so index.html works when it is simply double-clicked.
 */
(() => {
  // Income tax bands: `rate` applies to each dollar above `over`.
  const bands = (firstRate) => [
    { over: 0, rate: 0 },
    { over: 18200, rate: firstRate },
    { over: 45000, rate: 0.3 },
    { over: 135000, rate: 0.37 },
    { over: 190000, rate: 0.45 },
  ];

  // Medicare levy surcharge for singles: `rate` applies once income is above `over`.
  const surcharge = (tier1, tier2, tier3) => [
    { over: tier1, rate: 0.01 },
    { over: tier2, rate: 0.0125 },
    { over: tier3, rate: 0.015 },
  ];

  const lito = {
    max: 700,
    steps: [
      { over: 37500, rate: 0.05 },
      { over: 45000, rate: 0.015 },
    ],
    // Offset left at the start of each step.
    startsAt: [700, 325],
  };

  const YEARS = {
    "2024-25": {
      label: "2024–25",
      ends: "30 June 2025",
      incomeTax: bands(0.16),
      lito,
      medicare: { rate: 0.02, lower: 27222, shadeIn: 0.1 },
      surcharge: surcharge(97000, 113000, 151000),
      // One rate on the whole repayment income, from each starting point.
      help: {
        type: "whole",
        steps: [
          [54435, 0.01], [62851, 0.02], [66621, 0.025], [70619, 0.03], [74856, 0.035],
          [79347, 0.04], [84108, 0.045], [89155, 0.05], [94504, 0.055], [100175, 0.06],
          [106186, 0.065], [112557, 0.07], [119310, 0.075], [126468, 0.08], [134057, 0.085],
          [142101, 0.09], [150627, 0.095], [159664, 0.1],
        ],
      },
      homeOfficeRate: 0.7,
      standardDeduction: 0,
      provisional: [],
    },

    "2025-26": {
      label: "2025–26",
      ends: "30 June 2026",
      incomeTax: bands(0.16),
      lito,
      medicare: { rate: 0.02, lower: 28011, shadeIn: 0.1 },
      surcharge: surcharge(101000, 118000, 158000),
      help: {
        type: "marginal",
        steps: [
          { over: 67000, base: 0, rate: 0.15 },
          { over: 125000, base: 8700, rate: 0.17 },
        ],
        wholeOver: 179285,
        wholeRate: 0.1,
      },
      homeOfficeRate: 0.7,
      standardDeduction: 0,
      provisional: [],
    },

    "2026-27": {
      label: "2026–27",
      ends: "30 June 2027",
      incomeTax: bands(0.15),
      lito,
      medicare: { rate: 0.02, lower: 28011, shadeIn: 0.1 },
      surcharge: surcharge(105000, 123000, 164000),
      help: {
        type: "marginal",
        steps: [
          { over: 69528, base: 0, rate: 0.15 },
          { over: 129717, base: 9028, rate: 0.17 },
        ],
        wholeOver: 186050,
        wholeRate: 0.1,
      },
      homeOfficeRate: 0.7,
      standardDeduction: 1000,
      // Shown in the app: figures the ATO had not published when this was checked.
      provisional: [
        "the Medicare levy low-income threshold",
        "the working-from-home hourly rate",
      ],
    },
  };

  globalThis.TaxMate = { ...globalThis.TaxMate, YEARS, RATES_CHECKED: "23 December 2026" };
})();
