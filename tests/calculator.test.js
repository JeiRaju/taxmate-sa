import test from "node:test";
import assert from "node:assert/strict";
import "../js/rates.js";
import "../js/calculator.js";

const T = globalThis.TaxMate;
const Y = T.YEARS;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.005, `${actual} is not ${expected}`);
const oneJob = (gross, withheld = 0, more = {}) => ({ jobs: [{ gross, withheld }], ...more });

test("income tax matches the totals printed in the ATO's tables", () => {
  const published = {
    "2024-25": [[18200, 0], [45000, 4288], [135000, 31288], [190000, 51638]],
    "2025-26": [[18200, 0], [45000, 4288], [135000, 31288], [190000, 51638]],
    "2026-27": [[18200, 0], [45000, 4020], [135000, 31020], [190000, 51370]],
  };
  for (const [year, rows] of Object.entries(published)) {
    for (const [income, tax] of rows) near(T.incomeTax(income, Y[year]), tax);
  }
  near(T.incomeTax(200000, Y["2025-26"]), 51638 + 4500);
});

test("low income tax offset", () => {
  const year = Y["2025-26"];
  for (const [income, offset] of [[20000, 700], [37500, 700], [40000, 575], [45000, 325], [50000, 250], [66667, 0], [90000, 0]]) {
    near(T.lowIncomeOffset(income, year), offset);
  }
});

test("Medicare levy: ATO example (Angie, $29,000 in 2025-26 pays $98.90)", () => {
  near(T.medicareLevy(29000, Y["2025-26"]), 98.9);
});

test("Medicare levy: nothing at the threshold, the full 2% above the phase-in", () => {
  for (const year of Object.values(Y)) {
    assert.equal(T.medicareLevy(year.medicare.lower, year), 0);
    near(T.medicareLevy(60000, year), 1200);
  }
  // The ATO's upper thresholds, where the reduction ends.
  near(T.medicareLevy(34028, Y["2024-25"]), 680.56);
  near(T.medicareLevy(35014, Y["2025-26"]), 700.28);
});

test("surcharge: ATO example (Tom, $90,000 plus $27,000 fringe benefits in 2026-27 pays $1,170)", () => {
  const r = T.estimate(oneJob(91000, 0, { fringeBenefits: 27000 }), Y["2026-27"]);
  assert.equal(r.taxable, 90000); // $91,000 less the $1,000 standard deduction
  near(r.surcharge, 1170);
});

test("surcharge tiers start one dollar above each threshold", () => {
  const tiers = { "2024-25": [97000, 113000, 151000], "2025-26": [101000, 118000, 158000], "2026-27": [105000, 123000, 164000] };
  const before = [0, 0.01, 0.0125], after = [0.01, 0.0125, 0.015];
  for (const [year, list] of Object.entries(tiers)) {
    list.forEach((edge, i) => {
      near(T.medicareSurcharge(edge, edge, Y[year]), edge * before[i]);
      near(T.medicareSurcharge(edge + 1, edge + 1, Y[year]), Math.round((edge + 1) * after[i] * 100) / 100);
    });
  }
});

test("HELP: the ATO's four worked examples", () => {
  // The ATO's page prints $5,485.52 for this one, but 5.5% of $99,736 is $5,485.48.
  near(T.helpRepayment(99736, Y["2024-25"]), 5485.48);
  near(T.helpRepayment(86380, Y["2026-27"]), 2527.8);
  near(T.helpRepayment(137064, Y["2026-27"]), 10276.99);
  near(T.helpRepayment(254780, Y["2026-27"]), 25478);
});

test("HELP: edges of each year's table", () => {
  assert.equal(T.helpRepayment(54434, Y["2024-25"]), 0);
  near(T.helpRepayment(54435, Y["2024-25"]), 544.35);
  near(T.helpRepayment(159664, Y["2024-25"]), 15966.4);
  assert.equal(T.helpRepayment(67000, Y["2025-26"]), 0);
  near(T.helpRepayment(125000, Y["2025-26"]), 8700);
  near(T.helpRepayment(179286, Y["2025-26"]), 17928.6);
  assert.equal(T.helpRepayment(69528, Y["2026-27"]), 0);
});

test("a whole estimate, worked by hand: $60,000 in 2025-26", () => {
  const r = T.estimate(oneJob(60000, 11000), Y["2025-26"]);
  near(r.grossTax, 8788); // 4,288 + 30% of 15,000
  near(r.offset, 100); // 325 - 1.5% of 15,000
  near(r.levy, 1200);
  near(r.tax, 9888);
  near(r.result, 1112);
});

test("several jobs are added together", () => {
  const r = T.estimate({ jobs: [{ gross: 30000, withheld: 3000 }, { gross: 20000, withheld: 4000 }] }, Y["2025-26"]);
  assert.equal(r.totalIncome, 50000);
  assert.equal(r.withheld, 7000);
});

test("the offset never reduces the Medicare levy", () => {
  const r = T.estimate(oneJob(29000), Y["2025-26"]);
  const lowTax = T.estimate(oneJob(29000, 0, { otherDeductions: 0 }), { ...Y["2025-26"], incomeTax: [{ over: 0, rate: 0 }] });
  near(lowTax.offset, 0);
  near(lowTax.tax, 98.9);
  near(r.tax, 1728 - 700 + 98.9);
});

test("standard deduction: only from 2026-27, and only when it beats the claims", () => {
  assert.equal(T.estimate(oneJob(50000), Y["2025-26"]).deductions, 0);
  assert.equal(T.estimate(oneJob(50000), Y["2026-27"]).deductions, 1000);
  assert.equal(T.estimate(oneJob(50000, 0, { workExpenses: 400 }), Y["2026-27"]).deductions, 1000);
  const marco = T.estimate(oneJob(50000, 0, { workExpenses: 3500 }), Y["2026-27"]); // ATO example
  assert.equal(marco.deductions, 3500);
  assert.equal(marco.usesStandard, false);
  assert.equal(T.estimate(oneJob(600), Y["2026-27"]).deductions, 600);
  assert.equal(T.estimate({ jobs: [], interest: 5000 }, Y["2026-27"]).deductions, 0);
  assert.equal(T.estimate(oneJob(50000, 0, { unionFees: 300, donations: 50 }), Y["2026-27"]).deductions, 1350);
});

test("working from home: ATO example (136 hours at 70c is $95)", () => {
  assert.equal(T.estimate(oneJob(50000, 0, { homeOfficeHours: 136 }), Y["2025-26"]).homeOffice, 95);
});

test("a Medicare exemption removes the levy and the surcharge", () => {
  const r = T.estimate(oneJob(120000, 0, { medicareExempt: true }), Y["2025-26"]);
  assert.equal(r.levy, 0);
  assert.equal(r.surcharge, 0);
});

test("hospital cover removes the surcharge only", () => {
  const r = T.estimate(oneJob(120000, 0, { hospitalCover: true }), Y["2025-26"]);
  assert.equal(r.surcharge, 0);
  near(r.levy, 2400);
});

test("HELP comes out of the refund and stops at the balance", () => {
  const with_ = T.estimate(oneJob(90000, 25000, { hasHelp: true }), Y["2025-26"]);
  const without = T.estimate(oneJob(90000, 25000), Y["2025-26"]);
  near(with_.help, 3450);
  near(without.result - with_.result, 3450);
  assert.equal(T.estimate(oneJob(90000, 0, { hasHelp: true, helpBalance: 500 }), Y["2025-26"]).help, 500);
});

test("a rental loss lowers tax but is added back for HELP", () => {
  const r = T.estimate(oneJob(80000, 0, { rentalIncome: 10000, rentalExpenses: 15000 }), Y["2025-26"]);
  assert.equal(r.taxable, 75000);
  assert.equal(r.repaymentIncome, 80000);
});

test("empty, negative and nonsense entries count as zero", () => {
  const r = T.estimate({ jobs: [{ gross: "abc", withheld: -5 }], donations: undefined }, Y["2026-27"]);
  assert.equal(r.taxable, 0);
  assert.equal(r.result, 0);
});

test("more income never leaves less after tax (2025-26, without surcharge or HELP)", () => {
  let last = -1;
  for (let income = 0; income <= 250000; income += 250) {
    const r = T.estimate(oneJob(income, 0, { hospitalCover: true }), Y["2025-26"]);
    const kept = income - r.tax;
    assert.ok(kept >= last, `drops at ${income}`);
    last = kept;
  }
});

test("opens on the year that just finished", () => {
  assert.equal(T.defaultYear(new Date(2027, 6, 1), Y), "2026-27");
  assert.equal(T.defaultYear(new Date(2027, 5, 30), Y), "2025-26");
  assert.equal(T.defaultYear(new Date(2026, 11, 23), Y), "2025-26");
  assert.equal(T.defaultYear(new Date(2031, 6, 1), Y), "2026-27"); // no rates yet: the newest we have
});
