# How it works

All rates are in [`js/rates.js`](../js/rates.js), and the calculation is in
[`js/calculator.js`](../js/calculator.js).

```mermaid
flowchart TD
  A[Income from all jobs, interest, rent, other] --> C[Taxable income]
  B[Deductions] --> C
  C --> D[Income tax by band]
  D --> E[Less low income offset]
  E --> F[Tax for the year]
  C --> G[Medicare levy] --> F
  C --> H[Medicare levy surcharge] --> F
  F --> I[Refund or bill]
  J[HELP repayment] --> I
  K[Tax already withheld] --> I
```

## Step by step

1. **Income:** gross pay from each job, plus interest, rent and other income.
2. **Deductions:** work expenses, self-education and working-from-home hours are added together. From
   2026–27 the app uses the standard deduction instead if that is larger. It is $1,000, or your total
   wages if they are lower. Union fees, donations, rental costs and other deductions are always added
   on top.
3. **Taxable income:** income less deductions, never below zero, with the cents dropped.
4. **Income tax:** each band of income is taxed at its own rate.
5. **Low income offset:** up to $700. It can bring income tax to zero, but doesn't reduce the Medicare
   levy and isn't paid out.
6. **Medicare levy:** nothing up to the low-income threshold, then 10 cents for each dollar above it
   until that reaches the full 2%.
7. **Medicare levy surcharge:** for people without private hospital cover. The tier depends on taxable
   income plus reportable fringe benefits, reportable super and any rental loss. The rate is charged on
   taxable income plus fringe benefits.
8. **HELP repayment:** based on taxable income plus the same extra amounts. In 2024–25 one rate applied to
   the whole amount. From 2025–26 only the part above the threshold counts, until the top tier, which is
   10% of everything. It stops at the loan balance if one is entered.
9. **Result:** tax withheld, less tax, less the HELP repayment.

## Medicare for temporary visa holders

Ticking "I couldn't get Medicare all year" removes the levy and the surcharge. To claim this in a
real return you need a Medicare Entitlement Statement for that year, which Services Australia says to
allow up to 8 weeks for. Any spouse or children must be in an exempt category too.

## Rates used

| | 2024–25 | 2025–26 | 2026–27 |
|---|---|---|---|
| Up to $18,200 | 0% | 0% | 0% |
| $18,201 to $45,000 | 16% | 16% | 15% |
| $45,001 to $135,000 | 30% | 30% | 30% |
| $135,001 to $190,000 | 37% | 37% | 37% |
| Above $190,000 | 45% | 45% | 45% |
| Medicare levy starts above | $27,222 | $28,011 | $28,011 (not final) |
| Surcharge starts above | $97,000 | $101,000 | $105,000 |
| HELP repayments start | From $54,435 | Above $67,000 | Above $69,528 |
| Working from home, per hour | 70c | 70c | 70c (not final) |
| Standard deduction | None | None | $1,000 |

## Sources

Checked on 23 December 2026.

- [Tax rates for Australian residents](https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents)
- [Low income tax offset](https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset)
- [Medicare levy reduction](https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners)
- [Medicare levy surcharge](https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates)
- [Not entitled to Medicare benefits](https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-exemption/not-entitled-to-medicare-benefits)
- [Study loan repayment rates](https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds)
- [Standard deduction for work-related expenses](https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses)
- [Working from home, fixed rate method](https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/working-from-home-expenses/fixed-rate-method)
