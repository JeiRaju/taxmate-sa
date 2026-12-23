# Design decisions

**One question, one page.** TaxMate exists to answer "how much will I get back?" each July. Anything that
doesn't change that number was removed, including property and business taxes.

**The refund after HELP.** The ATO takes a HELP repayment out of the refund, so showing the two
separately overstates what arrives in the bank.

**A statement, not a dashboard.** The result is laid out in the order of a notice of assessment, so the two
can be compared line by line.

**Explanations where the number is.** Version 1 had 20 articles on separate pages. Tax rules go out of date, and
long pages were hard to keep correct. Each line now has one or two sentences.

**Rates kept apart from the calculation.** A yearly update should be a change to one file, with tests that
compare it to the ATO's published totals.

**Unpublished figures are labelled.** For a year still in progress, some thresholds aren't known. The app uses
last year's figure and says so, instead of hiding the gap.

**Plain scripts, no build step.** Browsers block JavaScript modules when a page is opened from a folder. Ordinary
scripts let `index.html` work with a double-click, which matters more here than module syntax.

**Nothing leaves the device.** Income is sensitive. There are no web fonts, analytics or network requests,
and figures are kept in the browser's local storage. Anyone using the same browser profile can see them;
"Clear this year" removes them.

## Known limits

The full list is in the [README](../README.md#what-it-covers). The most useful additions would be family
Medicare thresholds, a part-year Medicare exemption, and dividends with franking credits.
