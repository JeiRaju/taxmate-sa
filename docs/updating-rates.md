# Updating the rates

Do this each July, before using TaxMate for the year that just finished. Only
[`js/rates.js`](../js/rates.js) holds tax figures.

1. Open the pages under [Sources](how-it-works.md#sources).
2. Check the finished year. Replace anything listed in its `provisional` list, then empty the list.
3. To add the next year, copy the newest block, rename it (for example `"2027-28"`) and change:
   - `label` and `ends`
   - `incomeTax`: the rate for each band
   - `medicare.lower`: the low-income threshold for singles. The ATO often confirms this late, so list
     it in `provisional` if it isn't out yet.
   - `surcharge`: where each tier starts for singles
   - `help`: the thresholds, the base amount for the second step, and the 10% point
   - `homeOfficeRate` and `standardDeduction`
4. Change `RATES_CHECKED` to today's date.
5. In `tests/calculator.test.js`, add the year's totals from the ATO's tax table and its surcharge tiers.
6. Run `npm test`, then update the table in [How it works](how-it-works.md#rates-used) and the
   [changelog](../CHANGELOG.md).

The year selector and the notes in the form update by themselves. If the ATO changes *how*
something is worked out, as it did for HELP in 2025–26, `js/calculator.js` needs changing too.
