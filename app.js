(function () {
  "use strict";

  var cfg = window.BITEWISE_CONFIG || {};
  var mode = cfg.mode === "live" ? "live" : "preview";
  var variants = cfg.pricingVariants || {};
  var defaultKey = cfg.defaultPlanVariant && variants[cfg.defaultPlanVariant] ? cfg.defaultPlanVariant : "a";

  /* -----------------------------------------------------------
   * 1. Parse URL parameters (?plan=a|b + utm_source/medium/campaign)
   * ----------------------------------------------------------- */
  var params = new URLSearchParams(window.location.search || "");
  var rawPlan = (params.get("plan") || "").toLowerCase();
  var activePlanKey = variants[rawPlan] ? rawPlan : defaultKey;
  var activeVariant = variants[activePlanKey] || {
    code: "a",
    label: "Plan A · Accessible Anchor",
    testPurpose: "Standard anchor",
    freeTierNote: "Free tier: 5 monthly scans + 10 Safe Pantry slots.",
    monthly: {
      id: "plan_a_monthly",
      name: "Monthly Pass",
      price: "$4.99",
      period: "/ month",
      subtext: "Cancel anytime in iOS Settings",
      choiceLabel: "Monthly ($4.99/mo)"
    },
    annual: {
      id: "plan_a_annual",
      name: "Annual Founding Pass",
      badge: "Founding Rate · Save 50%",
      price: "$29.99",
      period: "/ year",
      subtext: "Just $2.50/month · Includes 7-day free trial at launch",
      choiceLabel: "Annual Founding Rate ($29.99/yr)"
    }
  };

  var utmData = {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || ""
  };

  function emitAnalytics(eventName, detail) {
    if (typeof cfg.analyticsHook === "function") {
      try {
        cfg.analyticsHook(eventName, detail);
      } catch (_err) {
        /* Ignore custom analytics errors so UI stays responsive */
      }
    }
  }

  /* -----------------------------------------------------------
   * 2. Illustrative Demo Data (Clearly labeled examples)
   * ----------------------------------------------------------- */
  var verdictSamples = {
    shake: {
      id: "shake-vanilla",
      brand: "SAMPLE · ULTRA-FILTERED SHAKE",
      name: "Ultra-Filtered Vanilla Protein Shake",
      serving: "1 bottle (340 mL) · 150 kcal · Barcode Match",
      score: "93",
      tag: "Great",
      level: "good",
      ratioText: "20.0g protein / 100 kcal",
      ratioStatus: "Meets 10:1 Goal",
      ratioGood: true,
      protein: "30g",
      fat: "2.5g",
      fiber: "1g",
      sugar: "0g",
      phase: "Wk 1-2 Sensitive",
      meta: "30g protein · 150 kcal · 0g sugar alcohols",
      flags: [
        { level: "good", text: "Strong 10:1 protein efficiency (20g per 100 kcal) for small portions." },
        { level: "good", text: "0g sugar alcohols and 0g chicory root inulin — typically easy to digest." },
        { level: "good", text: "Low fat load (2.5g total fat, 1g sat fat) sits lightly on sensitive days." }
      ]
    },
    yogurt: {
      id: "yogurt-skyr",
      brand: "SAMPLE · STRAINED YOGURT / SKYR",
      name: "Vanilla Zero-Added-Sugar Greek Yogurt",
      serving: "1 cup (150g) · 80 kcal · Barcode Match",
      score: "90",
      tag: "Great",
      level: "good",
      ratioText: "17.5g protein / 100 kcal",
      ratioStatus: "Meets 10:1 Goal",
      ratioGood: true,
      protein: "14g",
      fat: "0g",
      fiber: "2g",
      sugar: "0g",
      phase: "Wk 1-2 Sensitive",
      meta: "14g protein · 80 kcal · 0g fat",
      flags: [
        { level: "good", text: "17.5g protein per 100 kcal — high efficiency in a soft, half-cup portion." },
        { level: "good", text: "0g fat and 0g maltitol; soft texture works well when appetite is low." },
        { level: "warn", text: "Sweetened with stevia leaf extract — check personal taste preference." }
      ]
    },
    bar: {
      id: "bar-keto-crunch",
      brand: "SAMPLE · KETO PROTEIN BAR",
      name: "Chocolate Peanut Keto Crunch Bar",
      serving: "1 bar (60g) · 250 kcal · Label Photo OCR",
      score: "41",
      tag: "Caution",
      level: "bad",
      ratioText: "5.6g protein / 100 kcal",
      ratioStatus: "Below 10:1 Goal",
      ratioGood: false,
      protein: "14g",
      fat: "14g",
      fiber: "9g",
      sugar: "2g",
      phase: "Wk 3+ Steady",
      meta: "14g protein · 11g maltitol · chicory root inulin",
      flags: [
        { level: "bad", text: "Contains 11g Maltitol (sugar alcohol) — common bloating and gas trigger." },
        { level: "bad", text: "Added Chicory Root Fiber (inulin) — high fermentable fiber can feel rough." },
        { level: "warn", text: "14g total fat (8g sat fat) feels heavy and lowers protein-to-calorie ratio." }
      ]
    }
  };

  var comparePairs = {
    shakes: {
      categoryNote: "Illustrative U.S. Grocery Category Example · Protein Shakes",
      itemA: {
        id: "compare-shake-a",
        badge: "Better Pick",
        winner: true,
        name: "Item A: Ultra-Filtered Chocolate Shake",
        scoreLine: "Score 92 · 150 kcal · 20g/100 kcal",
        phase: "Bulk Staples",
        meta: "30g protein · 150 kcal · 0g sugar alcohols"
      },
      itemB: {
        badge: "Heavier",
        winner: false,
        name: "Item B: Cream-Style Protein Shake",
        scoreLine: "Score 54 · 240 kcal · 7.5g/100 kcal"
      },
      rows: [
        { label: "Protein / Bottle", left: "30g", right: "18g", leftPct: 94, rightPct: 58, leftCls: "win", rightCls: "mid" },
        { label: "10:1 Protein / 100 kcal", left: "20.0g", right: "7.5g", leftPct: 96, rightPct: 44, leftCls: "win", rightCls: "warn" },
        { label: "Total Fat (Lower Lighter)", left: "2.5g", right: "10g", leftPct: 22, rightPct: 82, leftCls: "win", rightCls: "warn" },
        { label: "Dietary Fiber", left: "2g", right: "1g", leftPct: 50, rightPct: 25, leftCls: "win", rightCls: "mid" },
        { label: "Added Sugar", left: "0g", right: "11g", leftPct: 8, rightPct: 86, leftCls: "win", rightCls: "warn" },
        { label: "Sugar Alcohols / Inulin", left: "0g · Gentle", right: "8g Maltitol", leftPct: 10, rightPct: 88, leftCls: "win", rightCls: "warn" }
      ],
      summary: "Item A delivers +12g more protein for 90 fewer calories, clears the 10:1 ratio benchmark, and avoids maltitol and heavy cream fats."
    },
    bars: {
      categoryNote: "Illustrative U.S. Grocery Category Example · Protein Bars",
      itemA: {
        id: "compare-bar-a",
        badge: "Better Pick",
        winner: true,
        name: "Item A: Whipped Marshmallow Protein Bar",
        scoreLine: "Score 87 · 140 kcal · 12.1g/100 kcal",
        phase: "Wk 3+ Steady",
        meta: "17g protein · 140 kcal · 0g maltitol"
      },
      itemB: {
        badge: "GI Flag",
        winner: false,
        name: "Item B: Keto Peanut Crunch Bar",
        scoreLine: "Score 41 · 250 kcal · 5.6g/100 kcal"
      },
      rows: [
        { label: "Protein / Bar", left: "17g", right: "14g", leftPct: 82, rightPct: 64, leftCls: "win", rightCls: "mid" },
        { label: "10:1 Protein / 100 kcal", left: "12.1g", right: "5.6g", leftPct: 88, rightPct: 38, leftCls: "win", rightCls: "warn" },
        { label: "Total Fat (Lower Lighter)", left: "2.5g", right: "14g", leftPct: 20, rightPct: 90, leftCls: "win", rightCls: "warn" },
        { label: "Dietary Fiber", left: "2g", right: "9g (Inulin)", leftPct: 42, rightPct: 82, leftCls: "win", rightCls: "warn" },
        { label: "Added Sugar", left: "4g", right: "2g", leftPct: 36, rightPct: 22, leftCls: "mid", rightCls: "win" },
        { label: "Sugar Alcohols / Inulin", left: "0g · Gentle", right: "11g Maltitol", leftPct: 10, rightPct: 92, leftCls: "win", rightCls: "warn" }
      ],
      summary: "Item A hits the 10:1 protein benchmark with 110 fewer calories and skips both maltitol and concentrated chicory root inulin."
    }
  };

  var quickAddCatalog = [
    {
      id: "swap-cottage",
      name: "2% Small-Curd Cottage Cheese Cup",
      phase: "Wk 1-2 Sensitive",
      meta: "14g protein · 90 kcal · soft texture"
    },
    {
      id: "swap-electrolyte",
      name: "Zero-Sugar Citrus Electrolyte Stick",
      phase: "Bulk Staples",
      meta: "500mg sodium · 0g sugar · crisp sip"
    },
    {
      id: "swap-edamame",
      name: "Dry-Roasted Sea Salt Edamame Pack",
      phase: "Wk 3+ Steady",
      meta: "14g protein · 6g fiber · 130 kcal"
    }
  ];

  var safeItems = [
    {
      id: "shake-vanilla",
      name: "Ultra-Filtered Vanilla Protein Shake",
      phase: "Wk 1-2 Sensitive",
      meta: "30g protein · 150 kcal · 0g sugar alcohols"
    },
    {
      id: "init-yogurt",
      name: "Plain 0% Greek Yogurt Single Cup",
      phase: "Wk 1-2 Sensitive",
      meta: "15g protein · 90 kcal · Costco staple"
    },
    {
      id: "init-chicken",
      name: "Sliced Herb Rotisserie Chicken Pack",
      phase: "Bulk Staples",
      meta: "24g protein · 120 kcal · zero prep"
    }
  ];

  var bites = {
    protein: { current: 2, goal: 4 },
    fiber: { current: 1, goal: 3 },
    electrolytes: { current: 3, goal: 5 }
  };

  var activeSampleKey = "shake";
  var activePairKey = "shakes";
  var activePhaseFilter = "All";
  var selectedPlanLabel = activeVariant.annual.choiceLabel;
  var isSubmitting = false;

  /* -----------------------------------------------------------
   * 3. Helpers
   * ----------------------------------------------------------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2600);
  }

  function hasSafeItem(id) {
    return safeItems.some(function (item) {
      return item.id === id;
    });
  }

  function toggleSafeItem(item) {
    var idx = safeItems.findIndex(function (existing) {
      return existing.id === item.id;
    });
    if (idx >= 0) {
      safeItems.splice(idx, 1);
      showToast('Removed "' + item.name + '" from Safe Pantry List.');
    } else {
      safeItems.unshift({
        id: item.id,
        name: item.name,
        phase: item.phase,
        meta: item.meta
      });
      showToast('Added "' + item.name + '" to Safe Pantry List.');
    }
    renderSample(activeSampleKey);
    renderCompare(activePairKey);
    renderSafeList();
    renderQuickAdd();
  }

  /* -----------------------------------------------------------
   * 4. Initialize Config, A/B Pricing & Hidden UTM Fields
   * ----------------------------------------------------------- */
  function initConfigAndPricing() {
    var hiddenPlan = document.getElementById("hiddenPlanVariant");
    var hiddenSource = document.getElementById("hiddenUtmSource");
    var hiddenMedium = document.getElementById("hiddenUtmMedium");
    var hiddenCampaign = document.getElementById("hiddenUtmCampaign");

    if (hiddenPlan) hiddenPlan.value = activePlanKey;
    if (hiddenSource) hiddenSource.value = utmData.utm_source;
    if (hiddenMedium) hiddenMedium.value = utmData.utm_medium;
    if (hiddenCampaign) hiddenCampaign.value = utmData.utm_campaign;

    var privacyEl = document.getElementById("waitlistPrivacyNote");
    if (privacyEl && cfg.privacyNote) {
      privacyEl.textContent = cfg.privacyNote;
    }

    // Preview ribbon (strictly hidden in live mode)
    var ribbon = document.getElementById("previewRibbon");
    var ribbonLabel = document.getElementById("ribbonPlanLabel");
    var pricingVariantNote = document.getElementById("pricingVariantNote");
    if (mode === "preview") {
      if (ribbon) ribbon.classList.add("visible");
      if (ribbonLabel) {
        var utmSummary = utmData.utm_source
          ? " · UTM: " + utmData.utm_source + (utmData.utm_medium ? "/" + utmData.utm_medium : "")
          : " · UTM: direct";
        ribbonLabel.textContent = "Active Anchor: " + activeVariant.label + utmSummary;
      }
      if (pricingVariantNote) {
        pricingVariantNote.classList.add("visible");
        pricingVariantNote.textContent =
          "Preview Pricing Option (?plan=" +
          activePlanKey +
          "): " +
          activeVariant.label +
          " — " +
          activeVariant.testPurpose;
      }
    }

    // Populate Pricing Cards
    var subEl = document.getElementById("pricingSubtitle");
    if (subEl && activeVariant.freeTierNote) {
      subEl.textContent =
        "One wrong box of protein bars costs $25+. " +
        activeVariant.freeTierNote +
        " No credit card needed today.";
    }

    document.getElementById("priceMonthlyName").textContent = activeVariant.monthly.name;
    document.getElementById("priceMonthlyAmount").textContent = activeVariant.monthly.price;
    document.getElementById("priceMonthlyPeriod").textContent = activeVariant.monthly.period;
    document.getElementById("priceMonthlySub").textContent = activeVariant.monthly.subtext;

    document.getElementById("priceAnnualBadge").textContent = activeVariant.annual.badge;
    document.getElementById("priceAnnualName").textContent = activeVariant.annual.name;
    document.getElementById("priceAnnualAmount").textContent = activeVariant.annual.price;
    document.getElementById("priceAnnualPeriod").textContent = activeVariant.annual.period;
    document.getElementById("priceAnnualSub").textContent = activeVariant.annual.subtext;

    // Populate Step-2 Plan Radio Options
    renderPlanRadios(activeVariant.annual.choiceLabel);
  }

  function renderPlanRadios(defaultSelected) {
    selectedPlanLabel = defaultSelected;
    var container = document.getElementById("planRadioGroup");
    if (!container) return;
    container.innerHTML = "";

    var options = [
      {
        value: activeVariant.annual.choiceLabel,
        label: activeVariant.annual.choiceLabel,
        tag: activeVariant.annual.badge
      },
      {
        value: activeVariant.monthly.choiceLabel,
        label: activeVariant.monthly.choiceLabel,
        tag: "Flexible"
      },
      {
        value: "Free Tier Only / Still Deciding",
        label: "Free Tier Only / Still Deciding",
        tag: "5 scans/mo"
      }
    ];

    options.forEach(function (opt) {
      var label = document.createElement("label");
      label.className = "plan-radio";

      var input = document.createElement("input");
      input.type = "radio";
      input.name = "preferredPlan";
      input.value = opt.value;
      input.checked = opt.value === selectedPlanLabel;
      input.addEventListener("change", function () {
        if (input.checked) {
          selectedPlanLabel = opt.value;
        }
      });

      var box = document.createElement("div");
      box.className = "plan-radio-box";

      var textSpan = document.createElement("span");
      textSpan.textContent = opt.label;

      var tagSpan = document.createElement("span");
      tagSpan.className = "plan-radio-tag";
      tagSpan.textContent = opt.tag;

      box.appendChild(textSpan);
      box.appendChild(tagSpan);
      label.appendChild(input);
      label.appendChild(box);
      container.appendChild(label);
    });
  }

  /* -----------------------------------------------------------
   * 5. Interactive 3-Screen Mobile Demo
   * ----------------------------------------------------------- */
  function switchTab(tabName) {
    document.querySelectorAll(".mockup-tab").forEach(function (btn) {
      var isMatch = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    document.querySelectorAll(".ios-tab-item").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".screen-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "panel-" + tabName);
    });
    emitAnalytics("mockup_tab_click", { tab: tabName });
  }

  function renderSample(key) {
    activeSampleKey = key;
    var data = verdictSamples[key];
    if (!data) return;

    document.getElementById("vBrand").textContent = data.brand;
    document.getElementById("vName").textContent = data.name;
    document.getElementById("vServing").textContent = data.serving;
    document.getElementById("vScore").textContent = data.score;
    document.getElementById("vTag").textContent = data.tag;
    document.getElementById("vBadge").className = "score-badge " + data.level;

    var ratioBanner = document.getElementById("vRatioBanner");
    ratioBanner.className = "ratio-banner " + (data.ratioGood ? "good" : "bad");
    document.getElementById("vRatioText").textContent = data.ratioText;
    document.getElementById("vRatioStatus").textContent = data.ratioStatus;

    document.getElementById("vProtein").textContent = data.protein;
    document.getElementById("vFat").textContent = data.fat;
    document.getElementById("vFiber").textContent = data.fiber;
    document.getElementById("vSugar").textContent = data.sugar;

    var flagBox = document.getElementById("vFlags");
    flagBox.innerHTML = "";
    data.flags.forEach(function (flag) {
      var row = document.createElement("div");
      row.className = "flag-item";
      var dot = document.createElement("span");
      dot.className = "flag-dot " + flag.level;
      var txt = document.createElement("span");
      txt.textContent = flag.text;
      row.appendChild(dot);
      row.appendChild(txt);
      flagBox.appendChild(row);
    });

    var saveBtn = document.getElementById("btnSaveVerdict");
    var saved = hasSafeItem(data.id);
    saveBtn.textContent = saved ? "✓ In Safe Pantry (Remove)" : "+ Add Safe Pantry";
    saveBtn.className = saved ? "p-btn saved" : "p-btn primary";

    document.querySelectorAll(".sample-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-sample") === key);
    });
  }

  function renderCompare(pairKey) {
    activePairKey = pairKey;
    var pair = comparePairs[pairKey];
    var container = document.getElementById("compareBody");
    if (!pair || !container) return;

    container.innerHTML = "";

    var noteTag = document.createElement("span");
    noteTag.className = "example-tag";
    noteTag.textContent = pair.categoryNote;
    container.appendChild(noteTag);

    var headerGrid = document.createElement("div");
    headerGrid.className = "pk-header-grid";

    [pair.itemA, pair.itemB].forEach(function (item) {
      var col = document.createElement("div");
      col.className = "pk-col" + (item.winner ? " winner" : "");

      var pill = document.createElement("span");
      pill.className = "winner-pill" + (item.winner ? "" : " muted");
      pill.textContent = item.badge;

      var name = document.createElement("div");
      name.className = "pk-name";
      name.textContent = item.name;

      var score = document.createElement("div");
      score.className = "pk-score";
      score.textContent = item.scoreLine;

      col.appendChild(pill);
      col.appendChild(name);
      col.appendChild(score);
      headerGrid.appendChild(col);
    });
    container.appendChild(headerGrid);

    var rowsCard = document.createElement("div");
    rowsCard.className = "app-card";
    pair.rows.forEach(function (row) {
      var rowEl = document.createElement("div");
      rowEl.className = "pk-row";

      var top = document.createElement("div");
      top.className = "pk-row-top";

      var leftVal = document.createElement("span");
      leftVal.textContent = row.left;
      var centerLbl = document.createElement("span");
      centerLbl.className = "pk-row-lbl";
      centerLbl.textContent = row.label;
      var rightVal = document.createElement("span");
      rightVal.textContent = row.right;

      top.appendChild(leftVal);
      top.appendChild(centerLbl);
      top.appendChild(rightVal);

      var bars = document.createElement("div");
      bars.className = "pk-bars";

      var trackL = document.createElement("div");
      trackL.className = "bar-track";
      var fillL = document.createElement("div");
      fillL.className = "bar-fill " + row.leftCls;
      fillL.style.width = row.leftPct + "%";
      trackL.appendChild(fillL);

      var trackR = document.createElement("div");
      trackR.className = "bar-track";
      var fillR = document.createElement("div");
      fillR.className = "bar-fill " + row.rightCls;
      fillR.style.width = row.rightPct + "%";
      trackR.appendChild(fillR);

      bars.appendChild(trackL);
      bars.appendChild(trackR);

      rowEl.appendChild(top);
      rowEl.appendChild(bars);
      rowsCard.appendChild(rowEl);
    });
    container.appendChild(rowsCard);

    var sumCard = document.createElement("div");
    sumCard.className = "app-card pk-summary-card";
    var sumText = document.createElement("div");
    sumText.className = "pk-summary-text";
    sumText.textContent = pair.summary;

    var winnerSaved = hasSafeItem(pair.itemA.id);
    var saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = winnerSaved ? "p-btn saved" : "p-btn primary";
    saveBtn.style.width = "100%";
    saveBtn.textContent = winnerSaved
      ? "✓ Winner Saved in Safe Pantry (Remove)"
      : "+ Save Better Pick to Safe Pantry";
    saveBtn.addEventListener("click", function () {
      toggleSafeItem({
        id: pair.itemA.id,
        name: pair.itemA.name.replace(/^Item A:\s*/, ""),
        phase: pair.itemA.phase,
        meta: pair.itemA.meta
      });
    });

    sumCard.appendChild(sumText);
    sumCard.appendChild(saveBtn);
    container.appendChild(sumCard);

    document.querySelectorAll(".pair-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-pair") === pairKey);
    });
  }

  function updateRingVisual(type) {
    var b = bites[type];
    if (!b) return;
    var circumference = 2 * Math.PI * 25; // r = 25 -> 157.08
    var ratio = b.goal > 0 ? Math.min(1, Math.max(0, b.current / b.goal)) : 0;
    var offset = circumference * (1 - ratio);

    var ringEl = document.getElementById("ring-" + type);
    var txtEl = document.getElementById("bite-" + type);
    if (ringEl) {
      ringEl.setAttribute("stroke-dashoffset", offset.toFixed(2));
    }
    if (txtEl) {
      txtEl.textContent = b.current + "/" + b.goal;
    }
  }

  function adjustBite(type, delta) {
    var b = bites[type];
    if (!b) return;
    var next = Math.max(0, Math.min(b.goal, b.current + delta));
    if (next === b.current) {
      showToast(
        next === b.goal
          ? "Daily " + type + " goal reached (" + b.current + "/" + b.goal + ")!"
          : "Daily " + type + " check-in is at 0."
      );
      return;
    }
    b.current = next;
    updateRingVisual(type);
    showToast("Updated " + type + " check-in: " + b.current + "/" + b.goal);
  }

  function renderSafeList() {
    var container = document.getElementById("safeListContainer");
    var countEl = document.getElementById("safeCount");
    if (!container || !countEl) return;

    countEl.textContent = String(safeItems.length);
    container.innerHTML = "";

    var filtered = safeItems.filter(function (item) {
      return activePhaseFilter === "All" || item.phase === activePhaseFilter;
    });

    if (filtered.length === 0) {
      var empty = document.createElement("div");
      empty.className = "list-sub";
      empty.style.padding = "8px 0";
      empty.textContent = "No staples saved in this week phase yet. Add one below or from Scan Verdict.";
      container.appendChild(empty);
      return;
    }

    filtered.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "list-item";

      var left = document.createElement("div");
      var title = document.createElement("div");
      title.className = "list-title";
      title.textContent = item.name;

      var sub = document.createElement("div");
      sub.className = "list-sub";
      var phaseSpan = document.createElement("span");
      phaseSpan.className = "phase-badge";
      phaseSpan.textContent = item.phase;
      sub.appendChild(phaseSpan);
      sub.appendChild(document.createTextNode(item.meta));

      left.appendChild(title);
      left.appendChild(sub);

      var actions = document.createElement("div");
      actions.className = "item-actions";

      var logBtn = document.createElement("button");
      logBtn.type = "button";
      logBtn.className = "mini-action";
      logBtn.textContent = "+1 Bite";
      logBtn.addEventListener("click", function () {
        var targetRing = item.name.toLowerCase().indexOf("electrolyte") >= 0 ? "electrolytes" : "protein";
        adjustBite(targetRing, 1);
      });

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "mini-action remove";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", function () {
        toggleSafeItem(item);
      });

      actions.appendChild(logBtn);
      actions.appendChild(removeBtn);

      row.appendChild(left);
      row.appendChild(actions);
      container.appendChild(row);
    });
  }

  function renderQuickAdd() {
    var container = document.getElementById("quickAddContainer");
    if (!container) return;
    container.innerHTML = "";

    quickAddCatalog.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "list-item";

      var left = document.createElement("div");
      var title = document.createElement("div");
      title.className = "list-title";
      title.textContent = item.name;
      var sub = document.createElement("div");
      sub.className = "list-sub";
      sub.textContent = item.meta;
      left.appendChild(title);
      left.appendChild(sub);

      var saved = hasSafeItem(item.id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = saved ? "mini-action remove" : "mini-action";
      btn.textContent = saved ? "Remove" : "+ Safe List";
      btn.addEventListener("click", function () {
        toggleSafeItem(item);
      });

      row.appendChild(left);
      row.appendChild(btn);
      container.appendChild(row);
    });
  }

  /* -----------------------------------------------------------
   * 6. Waitlist 2-Step Form & Preview / Live Submission
   * ----------------------------------------------------------- */
  function setStep(stepNumber) {
    var s1 = document.getElementById("waitlistStep1");
    var s2 = document.getElementById("waitlistStep2");
    var d1 = document.getElementById("stepDot1");
    var d2 = document.getElementById("stepDot2");
    var lbl = document.getElementById("stepLabel");

    if (stepNumber === 1) {
      s1.classList.add("active");
      s2.classList.remove("active");
      d1.className = "step-dot active";
      d2.className = "step-dot";
      lbl.textContent = "Step 1 of 2";
    } else {
      s1.classList.remove("active");
      s2.classList.add("active");
      d1.className = "step-dot done";
      d2.className = "step-dot active";
      lbl.textContent = "Step 2 of 2";
    }
  }

  function validateOptionalEmail() {
    var input = document.getElementById("waitlistEmail");
    var errEl = document.getElementById("emailError");
    var value = input.value.trim();

    if (value === "") {
      input.classList.remove("invalid");
      errEl.classList.remove("show");
      return true;
    }

    var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    input.classList.toggle("invalid", !valid);
    errEl.classList.toggle("show", !valid);
    return valid;
  }

  function collectCheckedValues(fieldName) {
    var values = [];
    document.querySelectorAll('input[name="' + fieldName + '"]:checked').forEach(function (el) {
      values.push(el.value);
    });
    return values;
  }

  function buildPayload() {
    var emailValue = document.getElementById("waitlistEmail").value.trim();
    var chosenRadio = document.querySelector('input[name="preferredPlan"]:checked');
    var preferredPlan = chosenRadio ? chosenRadio.value : selectedPlanLabel;

    var payload = {
      favoriteStores: collectCheckedValues("stores"),
      valuedFeatures: collectCheckedValues("features"),
      preferredPlan: preferredPlan,
      planVariant: activePlanKey,
      planAnchorLabel: activeVariant.label,
      utm_source: utmData.utm_source || "direct",
      utm_medium: utmData.utm_medium || "none",
      utm_campaign: utmData.utm_campaign || "none",
      submittedAt: new Date().toISOString()
    };

    if (emailValue) {
      payload.email = emailValue;
    }

    return payload;
  }

  function renderFeedback(type, message, showRetry) {
    var box = document.getElementById("waitlistFeedback");
    box.className = "form-feedback " + type;
    box.innerHTML = "";

    var textP = document.createElement("div");
    textP.textContent = message;
    box.appendChild(textP);

    if (showRetry) {
      var actions = document.createElement("div");
      actions.className = "feedback-actions";
      var retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn-secondary";
      retryBtn.textContent = "Retry Submission";
      retryBtn.addEventListener("click", function () {
        submitWaitlist();
      });
      actions.appendChild(retryBtn);
      box.appendChild(actions);
    }
  }

  function submitWaitlist() {
    if (isSubmitting) return;
    if (!validateOptionalEmail()) {
      setStep(1);
      return;
    }

    var payload = buildPayload();
    var submitBtn = document.getElementById("btnSubmitWaitlist");
    var previewBox = document.getElementById("payloadPreviewBox");
    var previewCode = document.getElementById("payloadPreviewCode");

    emitAnalytics("waitlist_submit", {
      planVariant: payload.planVariant,
      hasEmail: Boolean(payload.email)
    });

    // Strict Preview Guard: NEVER send any network request in preview mode
    if (mode !== "live") {
      renderFeedback(
        "ok",
        "Preview confirmed! Your response was simulated locally" +
          (payload.email ? " for " + payload.email : " (anonymous survey)") +
          ". Zero network requests were sent.",
        false
      );
      previewCode.textContent = JSON.stringify(payload, null, 2);
      previewBox.classList.add("show");
      showToast("Preview submission captured locally.");
      return;
    }

    // Live Mode Guard: require a configured non-empty waitlistEndpoint
    var endpoint = typeof cfg.waitlistEndpoint === "string" ? cfg.waitlistEndpoint.trim() : "";
    if (!endpoint) {
      renderFeedback(
        "err",
        "Live mode is enabled, but waitlistEndpoint in config.js is empty. Please configure a form submission endpoint first.",
        false
      );
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
    previewBox.classList.remove("show");

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return null;
          })
          .then(function (data) {
            var errorMessages = [];
            if (data && Array.isArray(data.errors)) {
              data.errors.forEach(function (item) {
                if (item && typeof item.message === "string" && item.message.trim()) {
                  errorMessages.push(item.message.trim());
                }
              });
            }
            if (!response.ok || errorMessages.length > 0) {
              var detail =
                errorMessages.length > 0
                  ? errorMessages.join("; ")
                  : data && typeof data.error === "string" && data.error.trim()
                  ? data.error.trim()
                  : "Server responded with HTTP " + response.status;
              throw new Error(detail);
            }
            renderFeedback(
              "ok",
              "You are on the list! Thanks for sharing your grocery preferences" +
                (payload.email ? " — we will email " + payload.email + " when TestFlight opens." : "."),
              false
            );
            document.getElementById("waitlistEmail").value = "";
            showToast("Early access request submitted!");
          });
      })
      .catch(function (err) {
        renderFeedback(
          "err",
          "Could not submit right now (" +
            (err && err.message ? err.message : "network error") +
            "). Please check your connection and try again.",
          true
        );
      })
      .finally(function () {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Early Access Request";
      });
  }

  /* -----------------------------------------------------------
   * 7. Event Bindings
   * ----------------------------------------------------------- */
  function bindEvents() {
    document.querySelectorAll(".mockup-tab, .ios-tab-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    document.querySelectorAll(".sample-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderSample(btn.getAttribute("data-sample"));
      });
    });

    document.getElementById("btnGoCompare").addEventListener("click", function () {
      switchTab("compare");
    });

    document.getElementById("btnSaveVerdict").addEventListener("click", function () {
      var s = verdictSamples[activeSampleKey];
      if (!s) return;
      toggleSafeItem({
        id: s.id,
        name: s.name,
        phase: s.phase,
        meta: s.meta
      });
    });

    document.querySelectorAll(".pair-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderCompare(btn.getAttribute("data-pair"));
      });
    });

    document.querySelectorAll(".ring-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var type = btn.getAttribute("data-bite");
        var delta = parseInt(btn.getAttribute("data-delta"), 10);
        adjustBite(type, delta);
      });
    });

    document.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        activePhaseFilter = chip.getAttribute("data-phase");
        document.querySelectorAll(".filter-chip").forEach(function (c) {
          c.classList.toggle("active", c === chip);
        });
        renderSafeList();
      });
    });

    // Waitlist 2-step navigation
    document.getElementById("waitlistEmail").addEventListener("input", function () {
      validateOptionalEmail();
    });

    document.getElementById("btnStepNext").addEventListener("click", function () {
      if (!validateOptionalEmail()) return;
      setStep(2);
    });

    document.getElementById("btnStepBack").addEventListener("click", function () {
      setStep(1);
    });

    document.getElementById("waitlistForm").addEventListener("submit", function (e) {
      e.preventDefault();
      submitWaitlist();
    });

    // Pricing CTA buttons jump to waitlist and pre-select the corresponding plan
    document.querySelectorAll(".pricing-cta").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tier = btn.getAttribute("data-tier");
        var label = tier === "annual" ? activeVariant.annual.choiceLabel : activeVariant.monthly.choiceLabel;
        renderPlanRadios(label);
        setStep(2);

        var feedback = document.getElementById("pricingFeedback");
        feedback.classList.add("show");
        feedback.textContent =
          "Selected " +
          label +
          " (no charge today). Complete Step 2 in the waitlist card above to lock early-bird access.";

        emitAnalytics("pricing_cta_click", {
          planVariant: activePlanKey,
          tier: tier
        });

        var waitlistEl = document.getElementById("waitlist");
        if (waitlistEl && typeof waitlistEl.scrollIntoView === "function") {
          waitlistEl.scrollIntoView({ behavior: "smooth" });
        }
        showToast("Pre-selected " + label);
      });
    });
  }

  /* -----------------------------------------------------------
   * 8. Boot
   * ----------------------------------------------------------- */
  initConfigAndPricing();
  renderSample(activeSampleKey);
  renderCompare(activePairKey);
  updateRingVisual("protein");
  updateRingVisual("fiber");
  updateRingVisual("electrolytes");
  renderSafeList();
  renderQuickAdd();
  bindEvents();
})();
