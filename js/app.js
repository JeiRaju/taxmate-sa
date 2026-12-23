/** Connects the page to the calculation: reads the form, saves it, and writes the statement. */
(() => {
  const { YEARS, RATES_CHECKED, estimate, defaultYear } = globalThis.TaxMate;
  const STORE = "taxmate.v2";
  const $ = (id) => document.getElementById(id);
  const fields = [...document.querySelectorAll("[data-field]")];
  const checks = [...document.querySelectorAll("[data-check]")];

  const money = (n) =>
    (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-AU", { maximumFractionDigits: 0 });
  const percent = (n, digits = 0) => `${(n * 100).toLocaleString("en-AU", { maximumFractionDigits: digits })}%`;

  /** "1,234.50", "$1 234" and "" are all fine. Anything else is NaN. */
  const parse = (text) => {
    const clean = text.replace(/[$,\s]/g, "");
    return clean === "" ? 0 : /^\d*\.?\d+$|^\d+\.$/.test(clean) ? Number(clean) : NaN;
  };

  // ── Saved entries: one set per financial year, on this device only ──────────
  const blank = () => ({ jobs: [{ name: "", gross: "", withheld: "" }], values: {}, checks: {} });

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE));
      if (saved?.entries) return saved;
    } catch { /* unreadable or blocked: start fresh */ }
    return { entries: {} };
  }

  const saved = load();
  let yearKey = YEARS[saved.year] ? saved.year : defaultYear(new Date(), YEARS);
  let entry = saved.entries[yearKey] ?? blank();

  function save() {
    saved.year = yearKey;
    saved.entries[yearKey] = entry;
    try {
      localStorage.setItem(STORE, JSON.stringify(saved));
    } catch {
      $("status").textContent = "This browser isn't letting TaxMate save your figures.";
    }
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  function setUpNumber(input, isMoney = true) {
    input.type = "text";
    input.inputMode = "decimal";
    input.placeholder = "0";
    if (isMoney) {
      const wrap = document.createElement("span");
      wrap.className = "money";
      input.replaceWith(wrap);
      wrap.append(input);
    }
  }

  function field(label, value, onInput, isNumber = true) {
    const el = document.createElement("label");
    const input = document.createElement("input");
    el.className = "field";
    el.append(label, input);
    if (isNumber) setUpNumber(input);
    input.value = value;
    input.addEventListener("input", () => {
      onInput(input.value);
      changed();
    });
    return el;
  }

  function drawJobs() {
    $("jobs").replaceChildren(
      ...entry.jobs.map((job, i) => {
        const row = document.createElement("div");
        row.className = "job";
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", `Job ${i + 1}`);
        row.append(
          field("Employer", job.name, (v) => (job.name = v), false),
          field("Gross pay", job.gross, (v) => (job.gross = v)),
          field("Tax withheld", job.withheld, (v) => (job.withheld = v)),
        );
        if (entry.jobs.length > 1) {
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "quiet remove";
          remove.textContent = "Remove";
          remove.setAttribute("aria-label", `Remove job ${i + 1}`);
          remove.addEventListener("click", () => {
            entry.jobs.splice(i, 1);
            drawJobs();
            changed();
            $("addJob").focus();
          });
          row.append(remove);
        }
        return row;
      }),
    );
  }

  function drawForm() {
    const year = YEARS[yearKey];
    $("year").value = yearKey;
    drawJobs();
    for (const input of fields) input.value = entry.values[input.dataset.field] ?? "";
    for (const input of checks) input.checked = Boolean(entry.checks[input.dataset.check]);

    $("deductionNote").textContent = year.standardDeduction
      ? `From 2026–27 you get ${money(year.standardDeduction)} off automatically for work costs. Enter yours only to see if they come to more.`
      : "Only costs you paid yourself, weren't paid back for, and can show records for.";
    $("homeOfficeNote").textContent = `${Math.round(year.homeOfficeRate * 100)} cents an hour. Keep a record of the hours.`;
    $("surchargeNote").textContent = `Without it, singles above ${money(year.surcharge[0].over)} pay a surcharge.`;
    const helpFrom = year.help.type === "whole" ? year.help.steps[0][0] : year.help.steps[0].over;
    $("helpNote").textContent = `Repayments start at about ${money(helpFrom)}.`;
    $("provisional").hidden = !year.provisional.length;
    $("provisional").textContent = year.provisional.length
      ? `Not final yet: ${year.provisional.join(" and ")} for ${year.label} had not been published when the rates were checked, so the 2025–26 figures are used.`
      : "";
  }

  function readInput() {
    let bad = 0;
    const read = (input) => {
      const n = parse(input.value);
      if (Number.isNaN(n)) {
        bad++;
        input.setAttribute("aria-invalid", "true");
        return 0;
      }
      input.removeAttribute("aria-invalid");
      return n;
    };
    const values = Object.fromEntries(fields.map((f) => [f.dataset.field, read(f)]));
    const flags = Object.fromEntries(checks.map((c) => [c.dataset.check, c.checked]));
    const jobs = [...$("jobs").children].map((row) => {
      const [gross, withheld] = [...row.querySelectorAll(".money input")].map(read);
      return { gross, withheld };
    });
    $("status").textContent = bad ? "Use numbers only in the marked boxes. They count as zero for now." : "";
    return { jobs, ...values, ...flags };
  }

  // ── Statement ───────────────────────────────────────────────────────────────
  function line(label, value, why, total = false) {
    const el = document.createElement("details");
    if (total) el.className = "total";
    const summary = document.createElement("summary");
    const name = document.createElement("span");
    const figure = document.createElement("span");
    const text = document.createElement("p");
    name.textContent = label;
    figure.className = "value";
    figure.textContent = value;
    text.textContent = why;
    summary.append(name, figure);
    el.append(summary, text);
    el.dataset.key = label;
    return el;
  }

  const less = (n) => (n > 0 ? money(-n) : "$0");

  function drawStatement(input, r) {
    const year = YEARS[yearKey];
    const box = document.querySelector(".statement");
    const started = r.totalIncome > 0 || r.withheld > 0;
    const refund = r.result >= 0;
    box.classList.toggle("refund", started && refund);
    box.classList.toggle("bill", started && !refund);
    $("period").textContent = `${year.label}, year ended ${year.ends}`;
    $("h-result").textContent = refund ? "Estimated refund" : "Estimated tax bill";
    $("amount").textContent = money(Math.abs(r.result));
    $("peekLabel").textContent = $("h-result").textContent;
    $("peekAmount").textContent = $("amount").textContent;
    $("summary").textContent = !started
      ? "Enter your pay and the tax withheld to begin."
      : r.help > 0
        ? `After ${money(r.help)} goes to your study loan.`
        : refund
          ? "You paid more tax during the year than you owed."
          : "You paid less tax during the year than you owed.";

    const open = new Set([...document.querySelectorAll("#lines details[open]")].map((d) => d.dataset.key));
    const rows = [
      line("Income", money(r.totalIncome), "Gross pay from every job, plus interest, rent and other income."),
      line("Deductions", less(r.deductions),
        r.usesStandard
          ? `Includes the ${money(r.workDeduction)} standard deduction for work costs, because it is more than the ${money(r.workClaims)} you entered.`
          : r.homeOffice > 0
            ? `Includes ${money(r.homeOffice)} for working from home. A deduction lowers the income you are taxed on. It isn't paid back dollar for dollar.`
            : "A deduction lowers the income you are taxed on. It isn't paid back dollar for dollar."),
      line("Taxable income", money(r.taxable), "Income less deductions. Everything below is worked out from this.", true),
      line("Income tax", money(r.grossTax), "Each part of your income is taxed at its own rate, shown in the table below."),
      line("Low income offset", less(r.offset), "Up to $700 off your income tax, shrinking from $37,500 and gone by $66,667. It is automatic, and can't be paid out as cash."),
      line("Medicare levy", money(r.levy),
        input.medicareExempt
          ? "Nothing, because you weren't entitled to Medicare. Claim the exemption in your return: it isn't automatic."
          : `2% of taxable income. Nothing up to ${money(year.medicare.lower)}, then phased in.`),
    ];
    if (r.surcharge > 0) {
      rows.push(line("Medicare surcharge", money(r.surcharge), `An extra 1% to 1.5% for singles above ${money(year.surcharge[0].over)} without private hospital cover.`));
    }
    rows.push(line("Tax for the year", money(r.tax), "Income tax less the offset, plus the Medicare amounts.", true));
    if (input.hasHelp) {
      rows.push(line("Study loan repayment", money(r.help),
        year.help.type === "whole"
          ? `One rate on your whole repayment income of ${money(r.repaymentIncome)}. It comes off your loan and out of your refund.`
          : `Worked out on repayment income of ${money(r.repaymentIncome)} above ${money(year.help.steps[0].over)}. It comes off your loan and out of your refund.`));
    }
    rows.push(line("Already withheld", less(r.withheld), "Tax your employers already sent to the ATO for you."));
    for (const row of rows) row.open = open.has(row.dataset.key);
    $("lines").replaceChildren(...rows);

    $("bandsBlock").hidden = r.taxable === 0;
    $("bar").replaceChildren(
      ...r.bands.map((b, i) => {
        const part = document.createElement("i");
        part.className = `b${i}`;
        part.style.flex = `${b.income} 0 0`;
        return part;
      }),
    );
    $("bands").tBodies[0].replaceChildren(
      ...r.bands.map((b, i) => {
        const row = document.createElement("tr");
        const head = document.createElement("th");
        const key = document.createElement("span");
        head.scope = "row";
        key.className = `key b${i}`;
        head.append(key, percent(b.rate));
        row.append(head);
        for (const n of [b.income, b.tax]) row.insertCell().textContent = money(n);
        return row;
      }),
    );
    $("rates").textContent = `Overall, ${percent(r.effectiveRate, 1)} of your taxable income goes to tax. Your next dollar is taxed at ${percent(r.marginalRate)}, before Medicare.`;
  }

  function changed({ store = true } = {}) {
    for (const f of fields) entry.values[f.dataset.field] = f.value;
    for (const c of checks) entry.checks[c.dataset.check] = c.checked;
    $("helpFields").hidden = !entry.checks.hasHelp;
    const input = readInput();
    drawStatement(input, estimate(input, YEARS[yearKey]));
    if (store) save();
  }

  function show(next) {
    entry = next;
    drawForm();
    changed();
  }

  // ── Start ───────────────────────────────────────────────────────────────────
  for (const [key, year] of Object.entries(YEARS).reverse()) $("year").add(new Option(year.label, key));
  for (const input of fields) setUpNumber(input, input.dataset.field !== "homeOfficeHours");
  $("checked").textContent = RATES_CHECKED;

  $("form").addEventListener("submit", (e) => e.preventDefault());
  for (const input of [...fields, ...checks]) input.addEventListener("input", () => changed());
  $("year").addEventListener("change", (e) => {
    yearKey = e.target.value;
    show(saved.entries[yearKey] ?? blank());
  });
  $("addJob").addEventListener("click", () => {
    entry.jobs.push({ name: "", gross: "", withheld: "" });
    drawJobs();
    changed();
    $("jobs").lastElementChild.querySelector("input").focus();
  });

  // Clearing and the example both replace what is there, so both can be undone.
  let undo = null;
  function replaceEntry(next, message) {
    undo = structuredClone(entry);
    show(next);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiet";
    button.textContent = "Undo";
    button.addEventListener("click", () => {
      show(undo);
      $("status").textContent = "Your figures are back.";
    });
    $("status").replaceChildren(`${message} `, button);
  }
  $("clear").addEventListener("click", () => replaceEntry(blank(), "Cleared."));
  $("example").addEventListener("click", () =>
    replaceEntry(
      {
        jobs: [
          { name: "Supermarket", gross: "31,200", withheld: "2,900" },
          { name: "Data internship", gross: "28,500", withheld: "7,400" },
        ],
        values: { interest: "240", workExpenses: "380", homeOfficeHours: "210", donations: "60" },
        checks: { hospitalCover: false },
      },
      "Example loaded.",
    ),
  );
  $("print").addEventListener("click", () => window.print());

  drawForm();
  changed({ store: false });
})();
