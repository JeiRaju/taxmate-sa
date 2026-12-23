/**
 * The tax calculation. Pure functions: numbers in, numbers out, no page access.
 * The method and its sources are described in docs/how-it-works.md.
 */
(() => {
  const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const amount = (n) => Math.max(0, Number(n) || 0);
  const sum = (list) => list.reduce((total, n) => total + n, 0);

  /** The income in each tax band and the tax on it. */
  function bandBreakdown(taxable, year) {
    return year.incomeTax
      .map((band, i) => {
        const top = year.incomeTax[i + 1]?.over ?? Infinity;
        const income = Math.max(0, Math.min(taxable, top) - band.over);
        return { rate: band.rate, income, tax: cents(income * band.rate) };
      })
      .filter((band) => band.income > 0);
  }

  const incomeTax = (taxable, year) => cents(sum(bandBreakdown(taxable, year).map((b) => b.tax)));

  function lowIncomeOffset(taxable, year) {
    const { max, steps, startsAt } = year.lito;
    for (let i = steps.length - 1; i >= 0; i--) {
      if (taxable > steps[i].over) {
        return cents(Math.max(0, startsAt[i] - (taxable - steps[i].over) * steps[i].rate));
      }
    }
    return max;
  }

  /** Nothing up to the threshold, then phased in, and never more than the full 2%. */
  function medicareLevy(taxable, year) {
    const { rate, lower, shadeIn } = year.medicare;
    if (taxable <= lower) return 0;
    return cents(Math.min((taxable - lower) * shadeIn, taxable * rate));
  }

  /** The tier depends on `testIncome`; the rate is charged on `chargedOn`. */
  function medicareSurcharge(testIncome, chargedOn, year) {
    const tier = year.surcharge.findLast((t) => testIncome > t.over);
    return tier ? cents(chargedOn * tier.rate) : 0;
  }

  function helpRepayment(repaymentIncome, year) {
    const { help } = year;
    if (help.type === "whole") {
      const step = help.steps.findLast(([from]) => repaymentIncome >= from);
      return step ? cents(repaymentIncome * step[1]) : 0;
    }
    if (repaymentIncome > help.wholeOver) return cents(repaymentIncome * help.wholeRate);
    const step = help.steps.findLast((s) => repaymentIncome > s.over);
    return step ? cents(step.base + (repaymentIncome - step.over) * step.rate) : 0;
  }

  /** The financial year that finished most recently, if we have its rates. */
  function defaultYear(today, years) {
    const endYear = today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1;
    const key = `${endYear - 1}-${String(endYear).slice(2)}`;
    return years[key] ? key : Object.keys(years).at(-1);
  }

  function estimate(input, year) {
    const jobs = input.jobs ?? [];
    const wages = sum(jobs.map((j) => amount(j.gross)));
    const withheld = sum(jobs.map((j) => amount(j.withheld)));

    const totalIncome =
      wages + amount(input.interest) + amount(input.otherIncome) + amount(input.rentalIncome);

    // Work-related claims, or the standard deduction when that is larger.
    const homeOffice = Math.floor(amount(input.homeOfficeHours) * year.homeOfficeRate);
    const workClaims = amount(input.workExpenses) + amount(input.selfEducation) + homeOffice;
    const standard = Math.min(year.standardDeduction, wages);
    const workDeduction = Math.max(workClaims, standard);
    const usesStandard = standard > workClaims;

    const deductions =
      workDeduction +
      amount(input.unionFees) +
      amount(input.donations) +
      amount(input.rentalExpenses) +
      amount(input.otherDeductions);

    // The ATO drops the cents from taxable income.
    const taxable = Math.floor(Math.max(0, totalIncome - deductions));

    // HELP and the surcharge add these back.
    const rentalLoss = Math.max(0, amount(input.rentalExpenses) - amount(input.rentalIncome));
    const fringe = amount(input.fringeBenefits);
    const extraIncome = rentalLoss + fringe + amount(input.reportableSuper);

    const bands = bandBreakdown(taxable, year);
    const grossTax = incomeTax(taxable, year);
    // The offset can bring income tax down to zero. It never reduces the Medicare levy.
    const offset = Math.min(grossTax, lowIncomeOffset(taxable, year));

    const exempt = Boolean(input.medicareExempt);
    const levy = exempt ? 0 : medicareLevy(taxable, year);
    const surcharge =
      exempt || input.hospitalCover
        ? 0
        : medicareSurcharge(taxable + extraIncome, taxable + fringe, year);

    const tax = cents(grossTax - offset + levy + surcharge);

    let help = input.hasHelp ? helpRepayment(taxable + extraIncome, year) : 0;
    const balance = amount(input.helpBalance);
    if (balance > 0) help = Math.min(help, balance);

    return {
      wages, withheld, totalIncome, homeOffice, workClaims, workDeduction, usesStandard,
      deductions, taxable, bands, grossTax, offset, levy, surcharge, tax, help,
      repaymentIncome: taxable + extraIncome,
      result: cents(withheld - tax - help), // above zero: refund. Below: a bill.
      effectiveRate: taxable > 0 ? tax / taxable : 0,
      marginalRate: bands.at(-1)?.rate ?? 0,
    };
  }

  globalThis.TaxMate = {
    ...globalThis.TaxMate,
    bandBreakdown, incomeTax, lowIncomeOffset, medicareLevy, medicareSurcharge, helpRepayment,
    defaultYear, estimate,
  };
})();
