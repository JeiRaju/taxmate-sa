# Changelog

## 2.0.2 (24 December 2026)

- Released under the [MIT licence](LICENSE).

## 2.0.1 (23 December 2026)

- Added a [live version](https://jeiraju.github.io/taxmate-sa/). Figures still stay in your own browser.

## 2.0.0 (23 December 2026)

Rebuilt after a review found that version 1 used wrong rates. **Don't rely on estimates made with
version 1.**

### Corrected

| What | Version 1 | Now (2024–25) |
|---|---|---|
| Tax on $18,201 to $45,000 | 19% | 16% |
| Tax on $45,001 to $135,000 | 32.5% | 30% |
| Medicare levy starts above | $26,000 | $27,222 |
| Medicare surcharge starts above | $93,000 | $97,000 |
| HELP repayment table | Several wrong thresholds | The ATO's table |

- The low income offset could reduce the Medicare levy. It can only reduce income tax.
- Each tax band started $1 too high.
- HELP repayments were described as separate from the refund. They are taken out of it.
- Private health cover was described as a reason not to pay the Medicare levy. It only avoids the surcharge.

As an example, tax on a $60,000 income in 2024–25 is $9,888. Version 1's 19% and 32.5% rates put it
at about $11,066.

### Added

- 2025–26 and 2026–27, with a year selector. Each year keeps its own figures.
- More than one job.
- The $1,000 standard deduction for work costs, from 2026–27.
- HELP repayments under the system that began in 2025–26.
- Working-from-home hours, union fees, reportable super and fringe benefits.
- The Medicare exemption for people who can't get Medicare.
- An explanation for every line, a printable statement, an example, and undo.
- Light and dark themes, and a layout for phones.
- Tests against the ATO's own examples.

### Removed

- SA land tax, payroll tax and first home buyer pages. They don't affect a personal tax return, and the
  land tax rates were wrong.
- The library of 20 articles. Short explanations beside each figure replace it.
- The need for a local web server. `index.html` now opens with a double-click.

## 1.0.0 (April 2026)

First version, for 2024–25.
