# TaxMate SA

**Estimates your Australian tax refund, or tax bill, before you lodge.** Enter what is on your
income statements and see the result change as you type, with every step explained.

![TaxMate with an example filled in: the form on the left and a statement showing an estimated refund on the right](docs/images/taxmate.png)

- **Three financial years:** 2024–25, 2025–26 and 2026–27. It opens on the year that just finished.
- **Several jobs:** add each employer, and they are totalled for you.
- **The real bottom line:** the refund *after* a HELP repayment, Medicare levy and surcharge.
- **New rules included:** the $1,000 standard deduction and the HELP system that changed in 2025–26.
- **Works for temporary visas:** covers the Medicare levy exemption for people who can't get Medicare.
- **Explains itself:** open any line of the statement to see how it was worked out.
- **Private:** figures are saved in your browser and never sent anywhere.

## Use it

**[Open TaxMate SA](https://jeiraju.github.io/taxmate-sa/)** in your browser. To keep your own copy:

1. Download this repository (**Code**, then **Download ZIP**) and unpack it.
2. Open **`index.html`**.

There is nothing to install, and your copy works offline.

## What it covers

It is for a **single person** who was an **Australian resident for tax purposes for the whole year**
and can claim the full tax-free threshold.

It doesn't cover family Medicare thresholds, the seniors and pensioners offset, dividends with
franking credits, capital gains, part-year residency, working holiday or non-resident rates, or a
Medicare exemption for only part of the year. If one applies to you, use the
[ATO's calculators](https://www.ato.gov.au/calculators-and-tools).

> This is an estimate, not tax advice. Lodge with
> [myTax](https://www.ato.gov.au/individuals-and-families/your-tax-return) or a registered tax agent.

For 2026–27, two figures weren't published when the rates were last checked (23 December 2026). The
app says so when you choose that year.

## Is it right?

The tests check the calculation against totals and worked examples published by the ATO, including
the edges of every surcharge tier. They run on each push, and on your computer with
[Node.js](https://nodejs.org) 22 or newer:

```sh
npm test
```

## Documentation

| | |
|---|---|
| [How it works](docs/how-it-works.md) | The calculation step by step, with sources |
| [Updating the rates](docs/updating-rates.md) | What to change each July |
| [Design decisions](docs/design-decisions.md) | Why it is built this way |
| [Changelog](CHANGELOG.md) | What changed, including errors fixed from version 1 |

## Built with

HTML, CSS and JavaScript, with no framework, packages or build step.

## Licence

[MIT](LICENSE). You can use, change and share it, as long as you keep the licence notice.
