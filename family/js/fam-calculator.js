/* ==========================================================================
   Family Cost Calculator — AADivers family-concept demo (namespaced: fam-)
   Illustrative model (W5 assumptions). Replace with operator actuals.
   ========================================================================== */
(function () {
  "use strict";

  // Model prices (USD). W5 assumptions unless noted.
  const P = {
    twoTank: 480,     // flat: 2 adults + 2 kids
    discover: 390,    // flat: 2 adults + 2 kids
    extraAdult: 125,  // individual Discover Scuba (W1 per-person, used as fallback)
    extraKid: 60,     // Bubblemaker per child (W5)
    snorkel: 35,      // per person
    celebration: 45,  // per certifying kid
  };

  const adultsEl = document.getElementById("fam-calcAdults");
  const kidsEl = document.getElementById("fam-calcKids");
  const snorkelEl = document.getElementById("fam-calcSnorkel");
  const packageEl = document.getElementById("fam-calcPackage");
  const celebEl = document.getElementById("fam-calcCeleb");
  const totalEl = document.getElementById("fam-calcTotal");
  const perPersonEl = document.getElementById("fam-calcPerPerson");
  const headsEl = document.getElementById("fam-calcHeads");
  const breakdownEl = document.getElementById("fam-calcBreakdown");

  if (!adultsEl || !totalEl) return;

  const int = (el) => Math.max(0, parseInt(el.value, 10) || 0);
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const line = (label, amount) =>
    `<li><span>${label}</span><span>${money(amount)}</span></li>`;

  function calculate() {
    const adults = int(adultsEl);
    const kids = int(kidsEl);
    const snorkelers = int(snorkelEl);
    const pkgPrice = packageEl && packageEl.value === "discover" ? P.discover : P.twoTank;
    const withCeleb = !!(celebEl && celebEl.checked);

    const fullFamilies = Math.min(Math.floor(adults / 2), Math.floor(kids / 2));
    const extraAdults = adults - fullFamilies * 2;
    const extraKids = kids - fullFamilies * 2;

    let total = 0;
    const rows = [];

    if (fullFamilies > 0) {
      const amt = fullFamilies * pkgPrice;
      total += amt;
      rows.push(line(`Family package × ${fullFamilies}`, amt));
    }
    if (extraAdults > 0) {
      const amt = extraAdults * P.extraAdult;
      total += amt;
      rows.push(line(`Extra adult × ${extraAdults}`, amt));
    }
    if (extraKids > 0) {
      const amt = extraKids * P.extraKid;
      total += amt;
      rows.push(line(`Junior program × ${extraKids}`, amt));
    }
    if (snorkelers > 0) {
      const amt = snorkelers * P.snorkel;
      total += amt;
      rows.push(line(`Snorkelling × ${snorkelers}`, amt));
    }
    if (withCeleb && kids > 0) {
      const amt = kids * P.celebration;
      total += amt;
      rows.push(line(`Certificate celebration × ${kids}`, amt));
    }

    const heads = adults + kids + snorkelers;
    totalEl.textContent = Math.round(total).toLocaleString("en-US");
    if (headsEl) headsEl.textContent = String(heads);
    if (perPersonEl) perPersonEl.textContent = heads > 0 ? money(total / heads) : "$0";
    if (breakdownEl) {
      breakdownEl.innerHTML = rows.length
        ? rows.join("")
        : '<li><span>Add divers or snorkellers to estimate</span><span>$0</span></li>';
    }
  }

  [adultsEl, kidsEl, snorkelEl].forEach((el) => {
    el.addEventListener("input", calculate);
    el.addEventListener("change", calculate);
  });
  [packageEl, celebEl].forEach((el) => {
    if (el) el.addEventListener("change", calculate);
  });

  calculate();
})();