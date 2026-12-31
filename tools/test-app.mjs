import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import { NOVEMBER_ABSOLUTE_SIGNUP } from "./fixtures/november-absolute-signup.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(resolve(root, "data/cards.json"), "utf8"));
const engineSource = readFileSync(resolve(root, "js/engine.js"), "utf8");
const scenarioSource = readFileSync(resolve(root, "js/scenario.js"), "utf8");
const appSource = readFileSync(resolve(root, "js/app.js"), "utf8");

function makeElement(initial = {}) {
  const classes = new Set();
  const listeners = new Map();
  return {
    hidden: false,
    textContent: "",
    innerHTML: "",
    value: "",
    checked: false,
    offsetHeight: 64,
    addEventListener(type, listener) {
      const registered = listeners.get(type) || [];
      registered.push(listener);
      listeners.set(type, registered);
    },
    dispatch(type, event = {}) {
      const dispatched = {
        preventDefault() {},
        ...event,
      };
      for (const listener of listeners.get(type) || []) listener(dispatched);
    },
    matches() {
      return false;
    },
    classList: {
      add(name) {
        classes.add(name);
      },
      remove(name) {
        classes.delete(name);
      },
      contains(name) {
        return classes.has(name);
      },
      toggle(name, force) {
        const on = force === undefined ? !classes.has(name) : !!force;
        if (on) classes.add(name);
        else classes.delete(name);
        return on;
      },
    },
    focus() { this.focused = true; },
    select() { this.selected = true; },
    getAttribute() {
      return null;
    },
    setAttribute() {},
    removeAttribute() {},
    ...initial,
  };
}

function makeDocument(existingCardIds = [], recentIssuers = []) {
  const elements = Object.fromEntries(
    [
      "fatal",
      "asof-label",
      "review-by-label",
      "review-by-line",
      "catalog-review-banner",
      "disclaimer",
      "rates-note",
      "existing-cards",
      "recent-issuers",
      "form",
      "oneOff",
      "monthly",
      "spend-status",
      "months",
      "goal",
      "fussFree",
      "optimizer",
      "amexOk",
      "primary",
      "plan",
      "ranked",
      "site-version",
      "top-fit-dock",
      "compare-a",
      "compare-b",
      "compare-out",
      "assumption-a",
      "assumption-b",
      "assumption-out",
      "copy-assumptions",
      "assumption-copy-status",
      "assumption-copy-fallback",
      "scenario-name",
      "save-named-scenario",
      "named-scenario-status",
      "named-scenario-list",
      "catalog-preload",
    ].map((id) => [id, makeElement()])
  );
  elements.fatal.hidden = true;
  elements["catalog-review-banner"].hidden = true;
  const dock = elements["top-fit-dock"];
  const dockAttrs = new Map();
  dock.hidden = true;
  dock.textContent = "Top fit";
  dock.getAttribute = (name) => dockAttrs.get(name) ?? null;
  dock.setAttribute = (name, value) => dockAttrs.set(name, value);
  dock.removeAttribute = (name) => dockAttrs.delete(name);
  elements.oneOff.value = "3500";
  elements.monthly.value = "1200";
  elements["spend-status"].textContent = "";
  elements.months.value = "12";
  elements.goal.value = "acquire";
  elements.fussFree.checked = true;
  elements["catalog-preload"].getAttribute = (name) =>
    name === "href" ? "data/cards.json?v=test-version" : null;

  const topbar = makeElement();
  const formControls = [
    elements.oneOff,
    elements.monthly,
    elements.months,
    elements.goal,
    elements.fussFree,
    elements.optimizer,
    elements.amexOk,
  ];
  const existingBoxes = catalog.cards.map((card) =>
    makeElement({ value: card.id, checked: existingCardIds.includes(card.id) })
  );
  const recentIssuerBoxes = [...new Set(catalog.cards.map((card) => card.issuer))].map((issuer) =>
    makeElement({ value: issuer, checked: recentIssuers.includes(issuer) })
  );
  const presetButtons = [
    makePresetButton("3500", "1200"),
    makePresetButton("0", "1200"),
    makePresetButton("8000", "1200"),
  ];
  elements.presets = presetButtons;
  elements.existingBoxes = existingBoxes;
  elements.recentIssuerBoxes = recentIssuerBoxes;
  const listeners = new Map();

  return {
    elements,
    document: {
      readyState: "complete",
      addEventListener(type, listener) {
        const registered = listeners.get(type) || [];
        registered.push(listener);
        listeners.set(type, registered);
      },
      dispatch(type, event = {}) {
        const dispatched = { preventDefault() {}, ...event };
        for (const listener of listeners.get(type) || []) listener(dispatched);
      },
      getElementById(id) {
        return elements[id] || null;
      },
      querySelector(selector) {
        if (selector === ".topbar") return topbar;
        const id = /^#([\w-]+)$/.exec(selector)?.[1];
        return id ? elements[id] || null : null;
      },
      querySelectorAll(selector) {
        if (selector === "#form input, #form select") return formControls;
        if (selector === 'input[name="existing"]') return existingBoxes;
        if (selector === 'input[name="existing"]:checked') {
          return existingBoxes.filter((box) => box.checked);
        }
        if (selector === 'input[name="recent-issuer"]') return recentIssuerBoxes;
        if (selector === 'input[name="recent-issuer"]:checked') {
          return recentIssuerBoxes.filter((box) => box.checked);
        }
        if (selector === "[data-preset]") return presetButtons;
        return [];
      },
    },
  };
}

function makePresetButton(oneOff, monthly) {
  const attrs = {
    "data-preset": "",
    "data-one-off": String(oneOff),
    "data-monthly": String(monthly),
    "aria-pressed": "false",
  };
  return makeElement({
    dataset: { oneOff: String(oneOff), monthly: String(monthly) },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    setAttribute(name, value) {
      attrs[name] = String(value);
    },
  });
}

function makeStorage(initialValue) {
  const values = new Map();
  if (initialValue !== undefined) values.set("cardfitsg-last-scenario-v1", initialValue);
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
}

async function boot(
  response,
  { existingCardIds = [], recentIssuers = [], savedScenario, search = "", todayYmd, timerImpl = setTimeout, deferRaf = false } = {}
) {
  const { document, elements } = makeDocument(existingCardIds, recentIssuers);
  const list = elements["named-scenario-list"];
  document.body = makeElement();
  document.activeElement = document.body;
  function focus(options) {
    document.activeElement = this;
    this.focusOptions = options;
  }
  elements["scenario-name"].focus = elements.monthly.focus = focus;
  let buttons = [];
  let markup = "";
  list.contains = (node) => buttons.includes(node);
  list.querySelectorAll = (selector) => buttons.filter((button) => button.matches(selector));
  Object.defineProperty(list, "innerHTML", {
    get() { return markup; },
    set(html) {
      if (list.contains(document.activeElement)) document.activeElement = document.body;
      markup = html;
      buttons = Array.from(html.matchAll(/<button [^>]*?(data-(?:use|remove)-scenario)="([^"]+)"/g),
        ([, attr, id]) => makeElement({
          focus,
          hasAttribute(name) { return name === attr; },
          getAttribute(name) { return name === attr ? id : null; },
          matches(selector) { return selector === `[${attr}]`; },
          closest(selector) { return this.matches(selector) ? this : null; },
        }));
    },
  });
  const errors = [];
  const scenarios = [];
  const recommendations = [];
  const replacedUrls = [];
  const fetchedUrls = [];
  const rafQueue = [];
  const localStorage = makeStorage(savedScenario);
  const location = {
    href: `https://alphaeusng.github.io/CardFitSG/${search}`,
    pathname: "/CardFitSG/",
    search,
    hash: "",
  };
  const sandbox = {
    window: {
      scrollY: 0,
      addEventListener() {},
    },
    location,
    history: {
      replaceState(_state, _title, url) {
        replacedUrls.push(String(url));
        const next = new URL(String(url), "https://alphaeusng.github.io");
        location.href = next.toString();
        location.pathname = next.pathname;
        location.search = next.search;
        location.hash = next.hash;
      },
    },
    document,
    fetch: async (url) => {
      fetchedUrls.push(String(url));
      return response;
    },
    console: {
      log() {},
      warn() {},
      error(...args) {
        errors.push(args.map(String).join(" "));
      },
    },
    cancelAnimationFrame(id) {
      if (!id) return;
      rafQueue[id - 1] = null;
    },
    requestAnimationFrame(callback) {
      if (deferRaf) {
        rafQueue.push(callback);
        return rafQueue.length;
      }
      callback();
      return 0;
    },
    URL,
    URLSearchParams,
    localStorage,
    setTimeout: timerImpl,
    clearTimeout,
    SITE_VERSION: { id: "test-version" },
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(engineSource, sandbox, { filename: "js/engine.js" });
  vm.runInContext(scenarioSource, sandbox, { filename: "js/scenario.js" });
  sandbox.CardFitEngine = sandbox.window.CardFitEngine;
  sandbox.CardFitScenario = sandbox.window.CardFitScenario;
  if (typeof todayYmd === "function") {
    sandbox.CardFitEngine.todayYmd = todayYmd;
  } else if (todayYmd) {
    sandbox.CardFitEngine.todayYmd = () => todayYmd;
  }
  sandbox.window.CardFitEngine.todayYmd = sandbox.CardFitEngine.todayYmd;
  const recommend = sandbox.CardFitEngine.recommend;
  sandbox.CardFitEngine.recommend = (database, scenario) => {
    scenarios.push({ ...scenario });
    const recommendation = recommend(database, scenario);
    recommendations.push(recommendation);
    return recommendation;
  };
  vm.runInContext(appSource, sandbox, { filename: "js/app.js" });
  await new Promise((resolvePromise) => setImmediate(resolvePromise));
  function flushRaf() {
    while (rafQueue.length) {
      const callbacks = rafQueue.splice(0, rafQueue.length).filter(Boolean);
      for (const callback of callbacks) callback();
    }
  }
  return {
    elements,
    errors,
    fetchedUrls,
    flushRaf,
    rafQueue,
    localStorage,
    sandbox,
    scenarios,
    recommendations,
    replacedUrls,
  };
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { existingCardIds: ["ocbc-infinity"] }
  );
  assert.equal(
    result.scenarios[0].existingIssuers.join(","),
    "OCBC",
    "wallet selections derive issuer-level eligibility input"
  );
  assert.equal(
    result.recommendations[0].ranked.find((score) => score.card.id === "ocbc-365").signupCash,
    0,
    "composed app ranking excludes same-issuer OCBC signup cash"
  );
}

function novemberAbsoluteCatalog() {
  const fixture = structuredClone(catalog);
  fixture.meta.asOf = "2026-11-04";
  fixture.meta.reviewBy = "2026-11-27";
  fixture.cards.find((card) => card.id === "uob-absolute").signup = structuredClone(NOVEMBER_ABSOLUTE_SIGNUP);
  return fixture;
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return novemberAbsoluteCatalog();
      },
    },
    { recentIssuers: ["UOB"], todayYmd: "2026-11-30" }
  );
  assert.equal(
    result.scenarios[0].existingIssuers.join(","),
    "UOB",
    "unlisted or recent issuer history reaches the recommendation scenario"
  );
  assert.equal(
    result.recommendations[0].ranked.find((score) => score.card.id === "uob-absolute").signupCash,
    0,
    "composed app ranking excludes UOB signup value from recent issuer history"
  );
  assert.equal(
    result.recommendations[0].ranked.find((score) => score.card.id === "uob-absolute").breakdown.giftValueEst,
    0,
    "recent issuer history excludes the November Absolute gift"
  );
  assert.match(
    result.elements.ranked.innerHTML,
    /current or recent UOB card/i,
    "recent issuer exclusion is visible in the ranking"
  );
}

{
  const search = "?oneOff=0&monthly=1000&months=12&amex=1&goal=keep";
  const bootAbsolute = (fixture, todayYmd) => boot(
    { ok: true, status: 200, async json() { return fixture; } },
    { search, todayYmd }
  );
  const november = await bootAbsolute(novemberAbsoluteCatalog(), "2026-11-30");
  const december = await bootAbsolute(structuredClone(catalog), "2026-12-09");
  const absolute = (result) => result.recommendations[0].ranked.find((score) => score.card.id === "uob-absolute");
  assert.equal(absolute(november).breakdown.giftValueEst, 600, "the November fixture still awards the gift in the app");
  assert.equal(absolute(december).breakdown.giftValueEst, 0, "the live catalog awards no Absolute gift in December");
  assert.equal(absolute(december).signupCash, 0, "the live catalog awards no Absolute signup cash in December");
}

{
  const unsafeCatalog = JSON.parse(JSON.stringify(catalog));
  unsafeCatalog.meta.sources[0] = "javascript:alert('unsafe')";
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return unsafeCatalog;
    },
  });
  assert.equal(result.elements.fatal.hidden, false, "unsafe official links fail startup closed");
  assert(
    result.errors.some((error) => /meta\.sources\[0\].*HTTPS/i.test(error)),
    "unsafe link details are logged"
  );
  assert.equal(result.elements.primary.innerHTML, "", "unsafe links never reach recommendation markup");
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  assert.equal(result.elements.fatal.hidden, true, "valid startup keeps fatal state hidden");
  assert.equal(result.errors.length, 0, "valid startup logs no errors");
  assert.deepEqual(
    result.fetchedUrls,
    ["data/cards.json?v=test-version"],
    "startup fetch reuses the exact versioned preload URL"
  );
  assert.equal(result.elements["asof-label"].textContent, catalog.meta.asOf, "audit date renders");
  assert.match(result.elements["existing-cards"].innerHTML, /ocbc-infinity/, "wallet options render");
  assert.match(
    result.elements["recent-issuers"].innerHTML,
    /name="recent-issuer"[\s\S]*OCBC[\s\S]*Standard Chartered[\s\S]*UOB/,
    "issuer-history options render official lookback banks"
  );
  assert.match(result.elements.primary.innerHTML, /Top fit for your inputs/, "primary recommendation renders");
  assert.match(result.elements.primary.innerHTML, /Official product page/, "top fit links to the official issuer page");
  assert.match(
    result.elements.primary.innerHTML,
    /href="https:\/\/www\.ocbc\.com\/[^\"]+welcome-gift-promotion[^"]*\.pdf"[^>]*>Offer terms<\/a>/,
    "top fit links directly to the issuer's acquisition terms"
  );
  assert.match(result.elements["compare-a"].innerHTML, /ocbc-infinity/, "compare lists catalog cards");
  assert.match(result.elements["compare-out"].innerHTML, /Official page/, "compare surfaces official product links");
  assert.match(result.elements["compare-out"].innerHTML, /1\.6% flat/, "flat comparison labels the flat rate");
  assert.match(scenarioSource, /cardfitsg-last-scenario-v1/, "scenario module remembers the last scenario locally");
  assert.match(scenarioSource, /deleteNamed,/, "scenario store exports deleteNamed");
  assert.match(appSource, /writeActive\(globalThis\.localStorage/, "app persists the active scenario through that module");
  assert.equal(
    (result.elements.ranked.innerHTML.match(/<article/g) || []).length,
    catalog.cards.length,
    "every catalog card renders in the ranking"
  );
  assert.match(result.elements.ranked.innerHTML, /rank-hero/, "ranking makes S$ net the hero number");
  assert.match(result.elements.ranked.innerHTML, /rank-bar-fill/, "ranking includes glanceable net bars");
  assert.match(result.elements.ranked.innerHTML, /<details class="rank-why">[\s\S]*Why this rank/, "ranking tucks reasons into details");
  assert.equal(result.elements["top-fit-dock"].hidden, false, "top-fit dock shows when a ranking exists");
  assert.match(
    result.elements["top-fit-dock"].textContent,
    new RegExp(`Top fit · ${result.recommendations[0].primary.card.name} · S\\$.+ · .+%`),
    "dock summarizes the top card, net, and rate"
  );
  const dock = result.elements["top-fit-dock"];
  assert.ok(dock.getAttribute("aria-label")?.startsWith(dock.textContent), "dock's accessible name starts with its visible text");
  assert.match(result.elements.plan.innerHTML, /plan-steps/, "action plan renders");
  assert.equal(result.elements["site-version"].textContent, "test-version", "version renders");
  assert.equal(result.elements["spend-status"].textContent, "", "in-range spend stays quiet");
  assert.equal(typeof result.sandbox.window.CardFitApp.run, "function", "app API is exposed");
  assert.equal(
    result.elements.presets[0].classList.contains("is-active"),
    true,
    "default honeymoon amounts mark the matching preset"
  );

  const presetRuns = result.scenarios.length;
  result.elements.presets[1].dispatch("click");
  assert.equal(result.elements.oneOff.value, "0", "monthly-only preset clears the one-off amount");
  assert.equal(result.elements.monthly.value, "1200", "monthly-only preset keeps monthly spend");
  assert.equal(result.scenarios.length, presetRuns + 1, "preset click triggers a live ranking update");
  assert.equal(result.scenarios.at(-1).oneOff, 0, "preset ranking uses the one-off amount");
  assert.equal(result.scenarios.at(-1).monthly, 1200, "preset ranking uses the monthly amount");
  assert.equal(result.elements.presets[1].classList.contains("is-active"), true, "selected preset is marked active");
  assert.equal(result.elements.presets[0].classList.contains("is-active"), false, "unselected presets are not active");

  result.elements.presets[2].dispatch("click");
  assert.equal(result.elements.oneOff.value, "8000", "big-trip preset sets the one-off amount");
  assert.equal(result.scenarios.at(-1).oneOff, 8000, "big-trip ranking uses the one-off amount");

  const amountInputRuns = result.scenarios.length;
  result.elements.oneOff.value = "3600";
  result.elements.oneOff.dispatch("input");
  result.elements.monthly.value = "1300";
  result.elements.monthly.dispatch("input");
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 180));
  assert.equal(result.scenarios.length, amountInputRuns + 1, "rapid amount edits coalesce into one rerank");
  assert.equal(result.scenarios.at(-1).oneOff, 3600, "coalesced rerank uses the latest one-off amount");
  assert.equal(result.scenarios.at(-1).monthly, 1300, "coalesced rerank uses the latest monthly amount");
  assert.equal(result.elements["spend-status"].textContent, "", "in-range amount edits stay quiet");

  result.elements["compare-a"].value = "uob-one";
  result.elements["compare-a"].dispatch("change");
  result.elements["compare-b"].value = "ocbc-365";
  result.elements["compare-b"].dispatch("change");
  assert.match(result.elements["compare-out"].innerHTML, /<b>UOB One<\/b>/, "compare selection renders card A");
  assert.match(result.elements["compare-out"].innerHTML, /<b>OCBC 365<\/b>/, "compare selection renders card B");
  assert.match(
    result.elements["compare-out"].innerHTML,
    /S\$60–S\$200 per 3-month qualifying period from S\$600–S\$2,000\/month/,
    "tiered comparison describes fixed published awards instead of a zero base rate"
  );
  assert.match(
    result.elements["compare-out"].innerHTML,
    /0\.25% base · category rates up to 6\.0% from S\$800\/month/,
    "category comparison distinguishes the base and conditional category rates"
  );
  assert.doesNotMatch(
    result.elements["compare-out"].innerHTML,
    /UOB One[\s\S]*0\.0% base/,
    "tiered comparison never presents the card as a zero-rate product"
  );
  result.elements["compare-a"].value = "amex-true";
  result.elements["compare-a"].dispatch("change");
  assert.match(
    result.elements["compare-out"].innerHTML,
    /3\.0% intro on first S\$5,000 within 6 months · then 1\.5% flat/,
    "intro comparison distinguishes the capped acquisition rate from the ongoing rate"
  );

  // Ranked rate pills must reuse publishedRateSummary (same honesty as compare).
  assert.match(
    result.elements.ranked.innerHTML,
    /S\$60–S\$200 per 3-month qualifying period from S\$600–S\$2,000\/month/,
    "ranked UOB One pill describes fixed published awards instead of a zero base rate"
  );
  assert.doesNotMatch(
    result.elements.ranked.innerHTML,
    /UOB One[\s\S]*?>0\.0% base</,
    "ranked UOB One pill must not show 0.0% base"
  );
  assert.match(
    result.elements.ranked.innerHTML,
    /0\.25% base · category rates up to 6\.0% from S\$800\/month/,
    "ranked OCBC 365 pill includes category/up-to context"
  );
  assert.match(
    result.elements.ranked.innerHTML,
    /1\.6% flat/,
    "ranked flat cards still show a clear flat summary"
  );
  assert.match(
    result.elements.ranked.innerHTML,
    /3\.0% intro on first S\$5,000 within 6 months · then 1\.5% flat/,
    "ranked intro cards distinguish capped acquisition rate from ongoing rate"
  );
  result.elements["compare-a"].value = "uob-one";
  result.elements["compare-a"].dispatch("change");
  result.elements["compare-b"].value = "ocbc-365";
  result.elements["compare-b"].dispatch("change");
  {
    const rankedHtml = result.elements.ranked.innerHTML;
    const compareHtml = result.elements["compare-out"].innerHTML;
    const summaries = [
      "S$60–S$200 per 3-month qualifying period from S$600–S$2,000/month",
      "0.25% base · category rates up to 6.0% from S$800/month",
      "1.6% flat",
    ];
    // Flat summary lives on ranked Infinity; re-check compare with a flat peer.
    result.elements["compare-b"].value = "ocbc-infinity";
    result.elements["compare-b"].dispatch("change");
    const compareFlat = result.elements["compare-out"].innerHTML;
    for (const summary of summaries) {
      const inRanked = rankedHtml.includes(summary);
      const inCompare =
        compareHtml.includes(summary) || compareFlat.includes(summary);
      assert(
        inRanked && inCompare,
        `compare and ranked pills agree for published summary: ${summary}`
      );
    }
  }

  const startupRuns = result.scenarios.length;
  result.elements.optimizer.checked = true;
  result.elements.optimizer.dispatch("change");
  assert.equal(result.elements.fussFree.checked, false, "optimizer mode disables fuss-free mode");
  assert.equal(result.scenarios.length, startupRuns + 1, "optimizer change renders exactly once");
  assert.equal(result.scenarios.at(-1).preferFussFree, false, "optimizer render uses corrected fuss-free state");
  assert.equal(result.scenarios.at(-1).optimizerMode, true, "optimizer render enables optimizer scoring");

  const optimizerRuns = result.scenarios.length;
  result.elements.fussFree.checked = true;
  result.elements.fussFree.dispatch("change");
  assert.equal(result.elements.optimizer.checked, false, "fuss-free mode disables optimizer mode");
  assert.equal(result.scenarios.length, optimizerRuns + 1, "fuss-free change renders exactly once");
  assert.equal(result.scenarios.at(-1).preferFussFree, true, "fuss-free render enables simple scoring");
  assert.equal(result.scenarios.at(-1).optimizerMode, false, "fuss-free render uses corrected optimizer state");

  result.elements.oneOff.value = "0";
  result.elements.monthly.value = "1000";
  result.elements.fussFree.checked = false;
  result.elements.optimizer.checked = true;
  result.sandbox.window.CardFitApp.run();
  assert.match(
    result.elements.ranked.innerHTML,
    /S\$100 quarterly cashback[^<]*10 eligible purchases[^<]*each statement month/i,
    "optimizer ranking renders UOB One's selected-tier conditions"
  );

  result.elements.oneOff.value = "0";
  result.elements.monthly.value = "0";
  result.sandbox.window.CardFitApp.run();
  assert.equal(result.elements["top-fit-dock"].hidden, true, "dock hides when spend is empty");
  assert.equal(result.elements["top-fit-dock"].getAttribute("aria-label"), null, "hidden dock clears its accessible label");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { deferRaf: true }
  );
  assert.match(
    result.elements.primary.innerHTML,
    /Est\. net value/,
    "top-fit metrics paint before the ranked list frame"
  );
  assert.match(result.elements.plan.innerHTML, /plan-steps/, "plan paints with primary before ranked frame");
  assert.equal(
    (result.elements.ranked.innerHTML.match(/<article/g) || []).length,
    0,
    "ranked articles wait for requestAnimationFrame"
  );
  assert.equal(result.rafQueue.length > 0, true, "ranked paint is scheduled on rAF");
  result.flushRaf();
  assert.equal(
    (result.elements.ranked.innerHTML.match(/<article/g) || []).length,
    catalog.cards.length,
    "ranked articles fill on the next animation frame"
  );

  const priorRanked = result.elements.ranked.innerHTML;
  assert.equal(
    (priorRanked.match(/<article/g) || []).length,
    catalog.cards.length,
    "prior ranked content exists before a spend edit"
  );

  result.elements.oneOff.value = "0";
  result.elements.monthly.value = "0";
  result.sandbox.window.CardFitApp.run();
  assert.equal(
    result.elements.ranked.innerHTML,
    priorRanked,
    "after a prior result, a second run does not blank ranked before rAF"
  );
  assert.match(
    result.elements.primary.innerHTML,
    /Enter a spend scenario/,
    "primary still paints immediately on the second run"
  );
  assert.equal(result.rafQueue.filter(Boolean).length, 1, "rerank schedules a fresh ranked paint frame");

  result.elements.oneOff.value = "8000";
  result.sandbox.window.CardFitApp.run();
  assert.equal(
    result.elements.ranked.innerHTML,
    priorRanked,
    "newer run keeps prior ranked visible until its frame"
  );
  assert.equal(result.rafQueue.filter(Boolean).length, 1, "cancelRankedPaint drops the obsolete frame");
  assert.match(
    result.elements.primary.innerHTML,
    /Est\. net value/,
    "primary still paints same-turn before ranked flush"
  );
  assert.match(result.elements.plan.innerHTML, /plan-steps/, "plan still paints same-turn before ranked flush");

  result.flushRaf();
  const expectedTop = result.recommendations.at(-1).primary.card.name;
  const topCardStart = result.elements.ranked.innerHTML.indexOf('class="rank-card is-top');
  assert(topCardStart >= 0, "latest ranking marks a top card");
  assert(
    result.elements.ranked.innerHTML.slice(topCardStart, topCardStart + 500).includes(`<h3>${expectedTop}</h3>`),
    "only the latest queued ranking paints"
  );
  assert.equal(
    (result.elements.ranked.innerHTML.match(/<article/g) || []).length,
    catalog.cards.length,
    "after flush, ranked matches the new result"
  );
}

for (const months of [0, -6, 18, 36, 12.5, "24"]) {
  const result = await boot(
    { ok: true, status: 200, async json() { return structuredClone(catalog); } },
    { savedScenario: JSON.stringify({ oneOff: 900, months }) }
  );
  assert.equal(result.elements.months.value, "12", `unsupported saved horizon ${months} keeps the default`);
  assert.equal(result.scenarios.at(-1).months, 12, "ranking uses a supported horizon");
  assert.equal(result.elements.oneOff.value, "900", "valid saved spend still restores");
}

{
  const saved = JSON.stringify({
    oneOff: 900,
    monthly: 1800,
    months: 24,
    intent: "long_term",
    preferFussFree: true,
    optimizerMode: true,
    amexOk: true,
  });
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { savedScenario: saved }
  );
  assert.equal(result.elements.oneOff.value, "900", "saved one-off spend is restored");
  assert.equal(result.elements.monthly.value, "1800", "saved monthly spend is restored");
  assert.equal(result.elements.months.value, "24", "saved horizon is restored");
  assert.equal(result.elements.goal.value, "long_term", "saved goal is restored");
  assert.equal(result.elements.fussFree.checked, true, "saved fuss-free preference is restored");
  assert.equal(result.elements.optimizer.checked, false, "conflicting saved modes recover to fuss-free");
  assert.equal(result.elements.amexOk.checked, true, "saved Amex preference is restored");
  assert.equal(result.scenarios.at(-1).monthly, 1800, "first ranking uses the recovered scenario");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    {
      savedScenario: JSON.stringify({
        oneOff: -50,
        monthly: 100000001,
        months: 12,
      }),
    }
  );
  assert.equal(result.elements.oneOff.value, "0", "negative saved spend normalizes at the visible field");
  assert.equal(result.elements.monthly.value, "100000000", "over-cap saved spend normalizes at the visible field");
  assert.equal(result.scenarios.at(-1).oneOff, 0, "normalized saved minimum reaches the engine");
  assert.equal(result.scenarios.at(-1).monthly, 100000000, "normalized saved maximum reaches the engine");
  const persisted = JSON.parse(result.localStorage.getItem("cardfitsg-last-scenario-v1"));
  assert.equal(persisted.oneOff, 0, "saved-state repair is persisted canonically");
  assert.equal(persisted.monthly, 100000000, "saved cap repair is persisted canonically");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    {
      savedScenario: JSON.stringify({
        oneOff: 900,
        monthly: 1800,
        months: 24,
        intent: "long_term",
        preferFussFree: false,
        optimizerMode: true,
        amexOk: true,
      }),
      search: "?utm_source=portfolio&utm_campaign=project-card",
    }
  );
  assert.equal(result.elements.oneOff.value, "900", "tracking-only URLs do not replace saved spend");
  assert.equal(result.elements.monthly.value, "1800", "tracking-only URLs preserve the complete saved scenario");
  assert.equal(result.elements.months.value, "24", "tracking-only URLs do not replace the saved horizon");
  assert.equal(result.elements.goal.value, "long_term", "tracking-only URLs do not replace the saved goal");
  assert.equal(result.scenarios.at(-1).optimizerMode, true, "tracking-only URLs preserve saved mode flags");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    {
      savedScenario: JSON.stringify({ oneOff: 900, monthly: 1800, months: 24 }),
      search: "?oneOff=0&monthly=0",
    }
  );
  assert.equal(result.elements.oneOff.value, "0", "an explicit URL one-off zero overrides saved spend");
  assert.equal(result.elements.monthly.value, "0", "an explicit URL monthly zero overrides saved spend");
  assert.equal(result.scenarios.at(-1).oneOff, 0, "explicit URL zero reaches the ranking engine");
  assert.equal(result.scenarios.at(-1).monthly, 0, "both explicit URL zeros survive form parsing");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    {
      savedScenario: JSON.stringify({ oneOff: 900, monthly: 1800 }),
      search: "?oneOff=-50&monthly=100000001",
    }
  );
  assert.equal(result.elements.oneOff.value, "0", "negative URL spend is normalized at the visible field");
  assert.equal(result.elements.monthly.value, "100000000", "over-cap URL spend is normalized at the visible field");
  assert.equal(result.scenarios.at(-1).oneOff, 0, "normalized negative spend reaches the engine");
  assert.equal(result.scenarios.at(-1).monthly, 100000000, "normalized capped spend reaches the engine");
  assert.match(
    result.elements["spend-status"].textContent,
    /capped at S\$100,000,000/,
    "over-cap URL spend announces the cap"
  );
  const persisted = JSON.parse(result.localStorage.getItem("cardfitsg-last-scenario-v1"));
  assert.equal(persisted.oneOff, 0, "normalized negative spend is what persistence stores");
  assert.equal(persisted.monthly, 100000000, "normalized capped spend is what persistence stores");
  assert(
    result.replacedUrls.some((url) => /oneOff=0/.test(url) && /monthly=100000000/.test(url)),
    "the canonical URL agrees with the normalized fields and engine"
  );
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    {
      savedScenario: JSON.stringify({ oneOff: 900, monthly: 1800 }),
      search: "?oneOff=not-a-number",
    }
  );
  assert.equal(result.elements.oneOff.value, "3500", "non-finite URL spend is rejected to the visible default");
  assert.equal(result.elements.monthly.value, "1200", "a recognized scenario query still takes precedence over saved state");
  assert.equal(result.scenarios.at(-1).oneOff, 3500, "the visible default, not invalid URL data, reaches the engine");
  assert.equal(
    result.sandbox.window.CardFitApp.parseFiniteAmount(null),
    null,
    "an absent amount never synthesizes an explicit zero"
  );
  assert.equal(
    result.sandbox.window.CardFitApp.parseFiniteAmount(false),
    null,
    "a malformed boolean amount never synthesizes an explicit zero"
  );
  assert.equal(result.sandbox.window.CardFitApp.parseFiniteAmount("0"), 0, "an explicit zero remains distinguishable");
  assert.equal(result.sandbox.window.CardFitApp.parseFiniteAmount("Infinity"), null, "non-finite text is rejected");
  assert.equal(
    new URLSearchParams(
      result.sandbox.window.CardFitApp.scenarioSearch({ oneOff: 12.5, monthly: 34.75 })
    ).get("monthly"),
    "34.75",
    "share URLs preserve the exact finite amount scored and persisted"
  );
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  result.elements.oneOff.value = "-1";
  result.elements.monthly.value = "100000001";
  result.sandbox.window.CardFitApp.run();
  assert.equal(result.elements.oneOff.value, "0", "raw negative form spend normalizes visibly");
  assert.equal(result.elements.monthly.value, "100000000", "raw over-cap form spend normalizes visibly");
  assert.equal(result.scenarios.at(-1).oneOff, 0, "normalized form minimum reaches the engine");
  assert.equal(result.scenarios.at(-1).monthly, 100000000, "normalized form maximum reaches the engine");
  assert.match(
    result.elements["spend-status"].textContent,
    /capped at S\$100,000,000/,
    "raw over-cap form spend announces the cap"
  );

  result.elements.oneOff.value = "3500";
  result.elements.monthly.value = "1200";
  result.sandbox.window.CardFitApp.run();
  assert.equal(result.elements["spend-status"].textContent, "", "in-range form spend stays quiet after a prior cap");

  result.elements.oneOff.value = "Infinity";
  result.sandbox.window.CardFitApp.run();
  assert.equal(result.elements.oneOff.value, "0", "raw non-finite form spend is rejected visibly");
  assert.equal(result.scenarios.at(-1).oneOff, 0, "rejected form spend reaches the engine as the visible fallback");
  const persisted = JSON.parse(result.localStorage.getItem("cardfitsg-last-scenario-v1"));
  assert.equal(persisted.oneOff, 0, "persistence agrees with the rejected form value");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { savedScenario: "{not-json" }
  );
  assert.equal(result.elements.oneOff.value, "3500", "malformed saved state preserves default one-off spend");
  assert.equal(result.scenarios.at(-1).monthly, 1200, "malformed saved state still produces the default ranking");
  assert.doesNotThrow(
    () => JSON.parse(result.localStorage.getItem("cardfitsg-last-scenario-v1")),
    "the next run replaces malformed saved state with valid JSON"
  );
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return { meta: catalog.meta, cards: [] };
    },
  });
  assert.equal(result.elements.fatal.hidden, false, "invalid catalog shows fatal state");
  assert.equal(result.elements.fatal.textContent, "Could not load card database.", "invalid catalog is user-safe");
  assert(result.errors.some((error) => /invalid catalog/.test(error)), "invalid catalog details are logged");
  assert.equal(result.elements["existing-cards"].innerHTML, "", "invalid catalog does not partially render");
}

{
  const result = await boot({ ok: false, status: 503 });
  assert.equal(result.elements.fatal.hidden, false, "HTTP failure shows fatal state");
  assert.equal(result.elements.fatal.textContent, "Could not load card database.", "HTTP failure is user-safe");
  assert(result.errors.some((error) => /HTTP 503/.test(error)), "HTTP status is logged for diagnosis");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    {
      savedScenario: JSON.stringify({
        oneOff: 900,
        monthly: 1800,
        months: 24,
        intent: "long_term",
        preferFussFree: true,
        optimizerMode: false,
        amexOk: true,
      }),
      search: "?oneOff=8000&monthly=0&months=6",
    }
  );
  assert.equal(result.elements.oneOff.value, "8000", "shared URL one-off overrides saved scenario");
  assert.equal(result.elements.monthly.value, "0", "shared URL monthly overrides saved scenario");
  assert.equal(result.elements["spend-status"].textContent, "", "in-range shared URL spend stays quiet");
  assert.equal(result.elements.months.value, "6", "shared URL horizon overrides saved scenario");
  assert.equal(result.elements.goal.value, "acquire", "shared URL goal overrides saved scenario");
  assert.equal(result.elements.amexOk.checked, false, "shared URL Amex flag overrides saved scenario");
  assert.match(
    result.sandbox.window.CardFitApp.scenarioSearch(result.scenarios.at(-1)),
    /oneOff=8000/,
    "live ranking is encoded back into the share query"
  );
  assert(
    result.replacedUrls.some((url) => url.includes("oneOff=8000") && url.includes("months=6")),
    "boot writes the canonical share URL"
  );
  assert.match(
    result.elements.primary.innerHTML,
    /id="copy-link"/,
    "top fit exposes a copy-link control"
  );
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return novemberAbsoluteCatalog();
      },
    },
    { search: "?oneOff=3500&monthly=1200&hold=ocbc-infinity&issuers=UOB", todayYmd: "2026-11-30" }
  );
  assert.deepEqual(
    result.elements.existingBoxes.filter((box) => box.checked).map((box) => box.value),
    ["ocbc-infinity"],
    "shared URL restores held catalog cards"
  );
  assert.deepEqual(
    result.elements.recentIssuerBoxes.filter((box) => box.checked).map((box) => box.value),
    ["UOB"],
    "shared URL restores recent issuer history"
  );
  assert.equal(
    result.scenarios.at(-1).existingCardIds.join(","),
    "ocbc-infinity",
    "restored wallet reaches ranking"
  );
  assert.equal(
    result.scenarios.at(-1).recentIssuers.join(","),
    "UOB",
    "restored issuer history reaches ranking"
  );
  assert.equal(
    result.recommendations.at(-1).ranked.find((score) => score.card.id === "ocbc-365").signupCash,
    0,
    "shared OCBC wallet excludes same-issuer signup cash"
  );
  assert.equal(
    result.recommendations.at(-1).ranked.find((score) => score.card.id === "uob-absolute").signupCash,
    0,
    "shared UOB history excludes UOB signup cash"
  );
  assert.equal(
    result.recommendations.at(-1).ranked.find((score) => score.card.id === "uob-absolute").breakdown.giftValueEst,
    0,
    "shared UOB history excludes the November Absolute gift"
  );
  const encoded = result.sandbox.window.CardFitApp.scenarioSearch(result.scenarios.at(-1));
  assert.match(encoded, /hold=ocbc-infinity/, "canonical share URL keeps held cards");
  assert.match(encoded, /issuers=UOB/, "canonical share URL keeps recent issuers");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    }
  );
  const parsed = result.sandbox.window.CardFitApp.scenarioFromSearch(
    "?oneOff=3500&hold=not-a-card&issuers=NotABank"
  );
  assert.equal(parsed.oneOff, 3500, "spend still parses when wallet tokens are junk");
  assert.equal(parsed.existingCardIds, undefined, "unknown held cards are dropped");
  assert.equal(parsed.recentIssuers, undefined, "unknown issuers are dropped");
}

function shiftYmd(ymd, days) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

// Frozen 30 September 2026 window fixture: the soft-banner assertions keep a
// fixed clock and earliest end instead of moving with each live catalog recheck.
function sep30Catalog() {
  const fixture = JSON.parse(JSON.stringify(catalog));
  fixture.meta.asOf = "2026-09-15";
  fixture.meta.reviewBy = "2026-09-29";
  for (const card of fixture.cards) {
    if (card.signup?.activeThrough) card.signup.activeThrough = "2026-09-30";
    if (card.signup) delete card.signup.cashRewardSchedule;
  }
  return fixture;
}
const sep30 = sep30Catalog();

{
  const fixture = sep30Catalog();
  for (const card of fixture.cards) {
    delete card.signup;
    if (card.id === "ocbc-infinity" || card.id === "ocbc-365") {
      card.signup = {
        activeThrough: card.id === "ocbc-infinity" ? "2026-09-18" : "2026-09-25",
        termsUrl: "https://www.ocbc.com/terms",
        minSpend: 100,
        cashReward: 10,
      };
    }
  }
  const bannerOn = async (todayYmd) => {
    const result = await boot(
      { ok: true, status: 200, async json() { return structuredClone(fixture); } },
      { todayYmd }
    );
    assert.deepEqual(result.errors, []);
    return result.elements["catalog-review-banner"];
  };
  const upcoming = await bannerOn("2026-09-20");
  assert.match(upcoming.textContent, /earliest 2026-09-25 SGT · 5 days left/, "expired offers do not mask upcoming offers");
  assert.equal(upcoming.hidden, false);
  assert.match((await bannerOn("2026-09-25")).textContent, /earliest 2026-09-25 SGT · 0 days left/);
  assert.equal((await bannerOn("2026-09-26")).hidden, true, "all offers have expired");
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return sep30Catalog();
      },
    },
    { todayYmd: "2026-09-15" }
  );
  assert.equal(result.elements["asof-label"].textContent, sep30.meta.asOf, "audit date still renders before reviewBy");
  assert.equal(
    result.elements["review-by-label"].textContent,
    sep30.meta.reviewBy,
    "quiet review-by label uses catalog meta.reviewBy"
  );
  assert.equal(
    result.elements["review-by-line"].hidden,
    false,
    "quiet Review by line is visible before the soft signup-ending window"
  );
  assert.equal(
    result.elements["catalog-review-banner"].hidden,
    true,
    "catalog banner stays hidden before soft window and reviewBy"
  );
  assert.equal(
    result.elements["catalog-review-banner"].textContent,
    "",
    "catalog banner has no copy before soft window and reviewBy"
  );
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return sep30Catalog();
      },
    },
    { todayYmd: "2026-09-21" }
  );
  assert.equal(
    result.elements["catalog-review-banner"].hidden,
    false,
    "soft signup-ending banner is visible with 9 days left to earliest activeThrough"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    /signup windows end soon/i,
    "soft banner mentions signup windows ending soon"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    /earliest 2026-09-30 SGT · 9 days left/,
    "soft banner names earliest signup end and days left"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    new RegExp(`Rates were last verified ${sep30.meta.asOf}`),
    "soft banner still names the asOf verification date"
  );
  assert.doesNotMatch(
    result.elements["catalog-review-banner"].textContent,
    /review date .* has passed/i,
    "soft banner does not use overdue copy before reviewBy"
  );
  assert.equal(
    result.elements["review-by-line"].hidden,
    true,
    "quiet Review by line yields to the soft banner"
  );
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return sep30Catalog();
      },
    },
    { todayYmd: "2026-09-20" }
  );
  assert.equal(
    result.elements["catalog-review-banner"].hidden,
    false,
    "soft signup-ending banner is visible at exactly 10 days left"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    /earliest 2026-09-30 SGT · 10 days left/,
    "soft banner names the frozen earliest end with exactly 10 days left"
  );
  assert.doesNotMatch(
    result.elements["catalog-review-banner"].textContent,
    /review date .* has passed/i,
    "soft banner does not use overdue copy at the 10-day boundary"
  );
  assert.equal(
    result.elements["review-by-line"].hidden,
    true,
    "quiet Review by line yields to the soft banner at 10 days left"
  );
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return sep30Catalog();
      },
    },
    { todayYmd: "2026-09-19" }
  );
  assert.equal(
    result.elements["catalog-review-banner"].hidden,
    true,
    "soft signup-ending banner stays hidden at 11 days left"
  );
  assert.equal(
    result.elements["catalog-review-banner"].textContent,
    "",
    "catalog banner has no copy at 11 days left"
  );
  assert.doesNotMatch(
    result.elements["catalog-review-banner"].textContent,
    /signup windows end soon/i,
    "catalog banner does not show soft signup-ending copy at 11 days left"
  );
  assert.equal(
    result.elements["review-by-line"].hidden,
    false,
    "quiet Review by line remains visible at 11 days left"
  );
}

{
  const fixture = sep30Catalog();
  for (const todayYmd of ["2026-09-29", "2026-09-30"]) {
    const result = await boot(
      {
        ok: true,
        status: 200,
        async json() {
          return JSON.parse(JSON.stringify(fixture));
        },
      },
      { todayYmd }
    );
    assert.equal(
      result.elements["catalog-review-banner"].hidden,
      false,
      `overdue banner is visible with a near signup end on ${todayYmd}`
    );
    assert.match(
      result.elements["catalog-review-banner"].textContent,
      /review date \(2026-09-29\) has passed/i,
      `overdue copy wins inside the soft signup-ending window on ${todayYmd}`
    );
    assert.match(
      result.elements["catalog-review-banner"].textContent,
      /Rates last verified 2026-09-15/,
      `overdue banner names the frozen verification date on ${todayYmd}`
    );
    assert.doesNotMatch(
      result.elements["catalog-review-banner"].textContent,
      /signup windows end soon/i,
      `overdue banner excludes soft signup-ending copy on ${todayYmd}`
    );
    assert.equal(
      result.elements["review-by-line"].hidden,
      true,
      `quiet Review by line yields to the overdue banner on ${todayYmd}`
    );
  }
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { todayYmd: catalog.meta.reviewBy }
  );
  assert.equal(
    result.elements["catalog-review-banner"].hidden,
    false,
    "overdue banner is visible on the Singapore review date"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    new RegExp(`Rates last verified ${catalog.meta.asOf}`),
    "overdue banner names the asOf verification date"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    new RegExp(`review date \\(${catalog.meta.reviewBy}\\) has passed`, "i"),
    "overdue banner states that the review date has passed"
  );
  assert.match(
    result.elements["catalog-review-banner"].textContent,
    /check issuer pages before applying/i,
    "overdue banner tells visitors to check issuer pages"
  );
  assert.equal(
    result.elements["review-by-line"].hidden,
    true,
    "quiet Review by line yields to the banner on the review date"
  );
}

{
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { todayYmd: shiftYmd(catalog.meta.reviewBy, 1) }
  );
  assert.equal(
    result.elements["catalog-review-banner"].hidden,
    false,
    "overdue banner remains visible after the Singapore review date"
  );
  assert.equal(
    result.elements["review-by-line"].hidden,
    true,
    "quiet Review by line stays hidden after reviewBy"
  );
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  const html = result.elements.primary.innerHTML;
  const netCents = Number(/data-net-cents="(-?\d+)"/.exec(html)?.[1]);
  const componentCents = [...html.matchAll(/data-component-cents="(-?\d+)"/g)].map((match) => Number(match[1]));
  const opened = result.recommendations[0].primary.breakdown;
  assert.match(html, /Month-by-month/, "the result summary offers a month-by-month calculation");
  assert.equal(opened.renewalMonth, 13, "the default horizon names OCBC Infinity's month-13 renewal");
  assert.ok(
    html.includes("Renewal fee lands in month 13, after this 12-month view."),
    "a waiver past the horizon says the renewal is after this view"
  );
  assert.match(html, /data-renewal-month="13"/, "the renewal line exposes the month number");
  assert.equal(
    displayedFeeCents(html).reduce((sum, value) => sum + value, 0),
    opened.totals.fee,
    "fee cells still sum to the ranked net fee total"
  );
  assert.match(
    html,
    new RegExp(`Singapore market date ${result.scenarios[0].asOf}`),
    "the calculation names its Singapore market date"
  );
  assert.equal(componentCents.reduce((sum, value) => sum + value, 0), netCents, "displayed month components add up to the net");
  assert.equal(netCents, Math.round(result.recommendations[0].primary.net * 100), "the month total is the ranked net");
  assert.doesNotMatch(html, /data-gift-cents="[^"]+"[\s\S]*data-component-cents="\1"/, "gift cents are not given a ranked-net component");
  if (/data-gift-cents=/.test(html)) {
    assert.match(html, /not included in the ranked net/i, "a non-cash gift stays outside the ranked net");
  }
}

function displayedFeeCents(html) {
  const table = /<table class="month-table">([\s\S]*?)<\/table>/.exec(html)?.[1] || "";
  const header = /<thead><tr>([\s\S]*?)<\/tr><\/thead>/.exec(table)?.[1] || "";
  const labels = [...header.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((match) => match[1]);
  const feeIndex = labels.indexOf("Fee");
  if (feeIndex < 0) return [];
  const body = /<tbody>([\s\S]*?)<\/tbody>/.exec(table)?.[1] || "";
  const cents = [];
  for (const row of body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<t[dh]\b([^>]*)>/g)];
    const match = /data-component-cents="(-?\d+)"/.exec(cells[feeIndex]?.[1] || "");
    if (match) cents.push(-Number(match[1]));
  }
  return cents;
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  result.elements.months.value = "24";
  result.sandbox.window.CardFitApp.run();
  const primary = result.recommendations.at(-1).primary;
  const html = result.elements.primary.innerHTML;
  assert.equal(primary.breakdown.renewalMonth, 13, "a 24-month view still renews in month 13");
  assert.ok(html.includes("Renewal fee lands in month 13."), "an in-horizon renewal names that month");
  assert.doesNotMatch(html, /after this \d+-month view/, "an in-horizon renewal does not say it is past the view");
  assert.match(html, /data-renewal-month="13"/, "the in-horizon renewal line exposes month 13");
  const feeCents = displayedFeeCents(html);
  assert.equal(
    feeCents.reduce((sum, value) => sum + value, 0),
    primary.breakdown.totals.fee,
    "in-horizon fee cells still sum to the ranked net fee total"
  );
  assert.equal(primary.breakdown.totals.fee, Math.round(primary.feeDrag * 100), "that fee total is the ranked fee drag");
  assert.equal(feeCents[12], 19620, "the displayed month-13 fee stays 19620 cents");
}

{
  const zeroFee = JSON.parse(JSON.stringify(catalog));
  for (const card of zeroFee.cards) card.annualFee = 0;
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return zeroFee;
    },
  });
  const html = result.elements.primary.innerHTML;
  assert.equal(result.recommendations[0].primary.breakdown.renewalMonth, null, "a zero annual fee has no renewal month");
  assert.equal(result.recommendations[0].primary.breakdown.totals.fee, 0, "a zero annual fee adds no ranked fee cents");
  assert.doesNotMatch(html, /Renewal fee lands/, "a zero-annual-fee card does not get the renewal sentence");
  assert.doesNotMatch(html, /data-renewal-month/, "a zero-annual-fee card does not get a renewal month attribute");
}

{
  const boundary = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  const mod = boundary.sandbox.window.CardFitScenario.create({
    clampSpend: boundary.sandbox.CardFitEngine.clampSpend,
    maxSpend: boundary.sandbox.CardFitEngine.MAX_SPEND,
  });
  const known = {
    cardIds: new Set(catalog.cards.map((card) => card.id)),
    issuers: new Set(catalog.cards.map((card) => card.issuer)),
  };
  assert.equal(mod.scenarioFromSearch("?utm_source=portfolio", known), null, "module ignores tracking-only URLs");
  assert.equal(mod.scenarioFromSearch("?oneOff=0&monthly=0", known).oneOff, 0, "module keeps an explicit zero");
  assert.equal(mod.scenarioFromSearch("?oneOff=12.5&monthly=34.75", known).monthly, 34.75, "module keeps decimal amounts");
  assert.equal(mod.scenarioFromSearch("?oneOff=not-a-number&monthly=10", known).oneOff, undefined, "module drops invalid amounts");
  assert.equal(mod.parseFiniteAmount("100000001"), 100000000, "module caps spend at the engine maximum");
  assert.equal(mod.consumeSpendCapNotice(), true, "module reports the spend cap");
  const history = mod.scenarioFromSearch("?hold=ocbc-infinity,nope&issuers=UOB,Nope", known);
  assert.equal(history.existingCardIds.join(","), "ocbc-infinity", "module keeps known held cards");
  assert.equal(history.recentIssuers.join(","), "UOB", "module keeps known issuer history");
  assert.equal(
    new URLSearchParams(mod.scenarioSearch({ oneOff: 12.5, monthly: 0, existingCardIds: ["nope"], recentIssuers: ["UOB"] }, known)).get("issuers"),
    "UOB",
    "module serialization keeps the same issuer normalization"
  );
}

{
  const infinityOffer = catalog.cards.find((card) => card.id === "ocbc-infinity").signup;
  const offerEnd = infinityOffer.activeThrough;
  const dayAfterEnd = shiftYmd(offerEnd, 1);
  const clock = { ymd: catalog.meta.asOf };
  const result = await boot(
    {
      ok: true,
      status: 200,
      async json() {
        return JSON.parse(JSON.stringify(catalog));
      },
    },
    { todayYmd: () => clock.ymd }
  );
  const reads = () => result.recommendations.at(-1).ranked.find((score) => score.card.id === "ocbc-infinity");
  assert.equal(result.elements["catalog-review-banner"].hidden, true, "review banner is quiet before the deadline");
  assert.equal(reads().signupCash, infinityOffer.cashReward, "Infinity signup still qualifies before the promotion end");
  assert.equal(result.sandbox.window.CardFitApp.refreshIfMarketDateChanged(), false, "the same Singapore date does not recompute");

  clock.ymd = catalog.meta.reviewBy;
  assert.equal(result.sandbox.window.CardFitApp.refreshIfMarketDateChanged(), true, "crossing the review deadline refreshes");
  assert.equal(result.elements.oneOff.value, "3500", "review refresh keeps the one-off input");
  assert.equal(result.elements.monthly.value, "1200", "review refresh keeps the monthly input");
  assert.equal(result.elements.months.value, "12", "review refresh keeps the horizon");
  assert.equal(result.elements["catalog-review-banner"].hidden, false, "review refresh reveals the overdue banner");
  assert.equal(reads().signupCash, infinityOffer.cashReward, "the promotion is still eligible on the review date");
  assert.match(
    result.elements.primary.innerHTML,
    new RegExp(`Singapore market date ${catalog.meta.reviewBy}`),
    "the refreshed calculation shows the new Singapore date"
  );

  clock.ymd = dayAfterEnd;
  assert.equal(result.sandbox.window.CardFitApp.refreshIfMarketDateChanged(), true, "crossing the promotion end refreshes eligibility");
  assert.equal(result.elements.oneOff.value, "3500", "promotion refresh keeps the typed one-off");
  assert.equal(result.elements.fussFree.checked, true, "promotion refresh keeps fuss-free mode");
  assert.equal(reads().signupCash, 0, "Infinity signup drops after the dated offer ends");
  assert.equal(result.scenarios.at(-1).asOf, dayAfterEnd, "the recomputed scenario uses the new Singapore date");
  assert.match(result.elements.primary.innerHTML, new RegExp(`Singapore market date ${dayAfterEnd}`), "the future market date is explicit");
  assert.match(result.elements.ranked.innerHTML, new RegExp(`ended ${offerEnd}`, "i"), "the ended promotion is labeled after midnight");
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  result.elements.oneOff.value = "8000";
  result.elements.monthly.value = "200";
  result.elements.fussFree.checked = true;
  result.elements.optimizer.checked = false;
  result.sandbox.window.CardFitApp.saveNamedScenario("Honeymoon");
  result.elements.oneOff.value = "0";
  result.elements.monthly.value = "2000";
  result.elements.fussFree.checked = false;
  result.elements.optimizer.checked = true;
  result.sandbox.window.CardFitApp.run();
  const activeSearch = result.sandbox.location.search;
  result.sandbox.window.CardFitApp.saveNamedScenario("Optimizer month");
  const saved = result.sandbox.window.CardFitApp.namedScenarios();
  assert.equal(saved.length, 2, "two named scenarios are stored locally");
  result.elements["assumption-a"].value = saved[0].id;
  result.elements["assumption-b"].value = saved[1].id;
  result.sandbox.window.CardFitApp.renderAssumptionComparison();
  const comparison = result.elements["assumption-out"].innerHTML;
  assert.match(comparison, /Honeymoon/, "assumption comparison names the first saved scenario");
  assert.match(comparison, /Optimizer month/, "assumption comparison names the second saved scenario");
  assert.match(comparison, /ranks /, "assumption comparison states the rankings");
  assert.match(comparison, /Assumptions that differ/, "assumption comparison explains the input change");
  assert.match(comparison, /one-off spend/, "assumption comparison names the one-off difference");
  assert.match(comparison, /optimizer mode/, "assumption comparison names the mode difference");
  assert.equal(result.sandbox.location.search, activeSearch, "comparing saved assumptions leaves the active share URL alone");
  assert.doesNotMatch(result.elements["compare-out"].innerHTML, /Assumptions that differ/, "card comparison stays separate from scenario comparison");
  assert.equal(result.elements.oneOff.value, "0", "the active scenario inputs stay on the form");
  let copied = "";
  result.sandbox.navigator = { clipboard: { async writeText(text) { copied = text; } } };
  assert.equal(result.elements["copy-assumptions"].disabled, false);
  result.elements["copy-assumptions"].dispatch("click");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(copied, ["CardFitSG spending comparison",
    ...[...comparison.matchAll(/<p class="assumption-why">(.*?)<\/p>/g)].map((item) => item[1]),
    "Gifts are separate from estimated net cashback. Educational only, not financial advice."].join("\n"));
  assert.equal(result.elements["assumption-copy-status"].textContent, "Comparison copied.");
  assert.equal(result.sandbox.location.search, activeSearch, "copying preserves the active URL");
  result.sandbox.navigator.clipboard.writeText = async () => { throw new Error("denied"); };
  result.elements["copy-assumptions"].dispatch("click");
  await new Promise((resolve) => setImmediate(resolve));
  assert.match(result.elements["assumption-copy-status"].textContent, /Copy unavailable/);
  assert.equal(result.elements["assumption-copy-fallback"].value, copied);
  assert.equal(result.elements["assumption-copy-fallback"].hidden, false);
  assert.equal(result.elements["assumption-copy-fallback"].selected, true);
  result.sandbox.navigator.clipboard.writeText = async () => {};
  result.elements["copy-assumptions"].dispatch("click");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(result.elements["assumption-copy-status"].textContent, "Comparison copied.");
  assert.equal(result.elements["assumption-copy-fallback"].hidden, true, "successful retry hides manual recovery");
  assert.equal(result.elements["assumption-copy-fallback"].value, "", "successful retry clears old recovery text");
  result.elements["assumption-b"].value = saved[0].id;
  result.sandbox.window.CardFitApp.renderAssumptionComparison();
  assert.equal(result.elements["copy-assumptions"].disabled, true);
  assert.equal(result.elements["assumption-copy-fallback"].hidden, true);

  const listHtml = result.elements["named-scenario-list"].innerHTML;
  assert.match(listHtml, /aria-label="Use scenario “Honeymoon”"/, "each row names its Use control");
  assert.match(listHtml, /aria-label="Remove scenario “Honeymoon”"/, "each row names its Remove control");
  for (const word of ["Use", "Remove"]) {
    const button = new RegExp(`<button[^>]*data-${word.toLowerCase()}-scenario[^>]*>[\\s\\S]*?</button>`).exec(listHtml)?.[0];
    assert(button);
    assert(button.includes(`aria-label="${word} scenario “`));
    assert(button.includes(`data-tooltip="${word}"`));
    assert.match(button, /title="[^"]+"/);
    assert.match(button, /<svg aria-hidden="true" focusable="false"/);
    assert.match(button, /\b(?:icon-btn|menu-item)\b/);
    assertOutlineIcon(button, word);
  }
  const savedToolbars = iconToolbars(listHtml);
  assert.equal(savedToolbars.length, 2, "each saved scenario keeps Use and Remove on one row");
  assert.match(savedToolbars[0], /data-use-scenario=/);
  assert.match(savedToolbars[0], /data-remove-scenario=/);
  const removed = saved[0];
  const kept = saved[1];
  const deletion = result.sandbox.window.CardFitApp.deleteNamedScenario(removed.id);
  assert.equal(deletion.ok, true, "removing a saved scenario succeeds");
  assert.equal(result.sandbox.window.CardFitApp.namedScenarios().length, 1, "one named scenario remains");
  assert.equal(
    result.elements["named-scenario-list"].innerHTML.includes(removed.name),
    false,
    "the removed scenario name leaves the list"
  );
  assert.equal(
    result.elements["named-scenario-list"].innerHTML.includes(kept.name),
    true,
    "the other saved scenario stays in the list"
  );
  assert.match(
    result.elements["assumption-out"].innerHTML,
    /Save two named scenarios to compare those spending assumptions\./,
    "one saved scenario is not enough to compare assumptions"
  );
  assert.match(result.elements["named-scenario-status"].textContent, /Removed/, "removal confirms the scenario name");
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  const writeItem = result.localStorage.setItem.bind(result.localStorage);
  result.localStorage.setItem = (key, value) => {
    if (key === "cardfitsg-named-scenarios-v1") throw new Error("QuotaExceededError");
    writeItem(key, value);
  };
  const saved = result.sandbox.window.CardFitApp.saveNamedScenario("Trip");
  assert.equal(saved.ok, false, "a full named-scenario store does not report success");
  assert.equal(saved.reason, "storage", "quota failure is a storage reason");
  assert.doesNotMatch(
    result.elements["named-scenario-status"].textContent,
    /Enter a name/,
    "storage failure does not ask for a name"
  );
  assert.match(
    result.elements["named-scenario-status"].textContent,
    /storage/i,
    "storage failure mentions storage"
  );
  assert.equal(result.sandbox.window.CardFitApp.namedScenarios().length, 0, "a failed save stores nothing");
  const blank = result.sandbox.window.CardFitApp.saveNamedScenario("   ");
  assert.equal(blank.reason, "name", "a blank name is rejected before storage");
  assert.equal(
    result.elements["named-scenario-status"].textContent,
    "Enter a name to save this scenario.",
    "an empty name still asks for a name"
  );
}

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  const saved = result.sandbox.window.CardFitApp.saveNamedScenario("Trip");
  assert.equal(saved.ok, true, "a named scenario saves before storage writes fail");
  const writeItem = result.localStorage.setItem.bind(result.localStorage);
  result.localStorage.setItem = (key, value) => {
    if (key === "cardfitsg-named-scenarios-v1") throw new Error("QuotaExceededError");
    writeItem(key, value);
  };
  const deletion = result.sandbox.window.CardFitApp.deleteNamedScenario(saved.id);
  assert.equal(deletion.ok, false, "removing while storage writes fail does not report success");
  assert.equal(deletion.reason, "storage", "a failed removal write is a storage reason");
  assert.equal(
    result.sandbox.window.CardFitApp.namedScenarios().length,
    1,
    "a failed removal leaves the saved scenario listed"
  );
  assert.match(
    result.elements["named-scenario-status"].textContent,
    /storage/i,
    "a failed removal mentions storage"
  );
  assert.doesNotMatch(
    result.elements["named-scenario-status"].textContent,
    /already removed/,
    "a failed removal is not reported as already removed"
  );
  const readItem = result.localStorage.getItem.bind(result.localStorage);
  result.localStorage.getItem = (key) => {
    if (key === "cardfitsg-named-scenarios-v1") throw new Error("storage unavailable");
    return readItem(key);
  };
  const unread = result.sandbox.window.CardFitApp.deleteNamedScenario(saved.id);
  assert.equal(unread.ok, false, "removing while storage reads fail does not report success");
  assert.equal(unread.reason, "storage", "a failed removal read is a storage reason");
  assert.match(
    result.elements["named-scenario-status"].textContent,
    /storage/i,
    "a failed removal read mentions storage"
  );
  assert.doesNotMatch(
    result.elements["named-scenario-status"].textContent,
    /already removed/,
    "a failed removal read is not reported as already removed"
  );
}

// OCBC 365 published terms switch by Singapore market date (1 November 2026).
{
  const search = "?oneOff=0&monthly=1500&months=12&goal=keep&fuss=0&opt=1&amex=1&hold=ocbc-365";
  const bootOn = (todayYmd) =>
    boot(
      {
        ok: true,
        status: 200,
        async json() {
          return JSON.parse(JSON.stringify(catalog));
        },
      },
      { search, todayYmd }
    );
  const before = await bootOn("2026-10-31");
  const after = await bootOn("2026-11-01");
  const row = (result) => result.recommendations.at(-1).ranked.find((score) => score.card.id === "ocbc-365");
  assert.equal(row(before).cashFromRate, 960, "app scores OCBC 365 at the S$80 tier-one cap on 2026-10-31");
  assert.equal(row(after).cashFromRate, 1080, "app scores OCBC 365 under the single S$160 cap on 2026-11-01");
  assert.equal(row(before).card.earnCap, 80, "ranked row carries the October terms before the switch");
  assert.equal(row(after).card.earnCap, 160, "ranked row carries the November terms after the switch");
  for (const result of [before, after]) {
    assert.match(
      result.elements.ranked.innerHTML,
      /0\.25% base · category rates up to 6\.0% from S\$800\/month/,
      "ranked OCBC 365 pill stays accurate on both sides of the switch"
    );
    result.elements["compare-a"].value = "uob-one";
    result.elements["compare-a"].dispatch("change");
    result.elements["compare-b"].value = "ocbc-365";
    result.elements["compare-b"].dispatch("change");
    assert.match(
      result.elements["compare-out"].innerHTML,
      /0\.25% base · category rates up to 6\.0% from S\$800\/month/,
      "compare OCBC 365 summary stays accurate on both sides of the switch"
    );
  }
  assert.match(
    before.elements["compare-out"].innerHTML,
    /OCBC 365[\s\S]*est\. S\$960/,
    "compare estimate uses the October terms before the switch"
  );
  assert.match(
    after.elements["compare-out"].innerHTML,
    /OCBC 365[\s\S]*est\. S\$1,080/,
    "compare estimate uses the November terms after the switch"
  );
}

{
  const delays = [];
  await boot({ ok: true, status: 200, async json() { return catalog; } }, {
    todayYmd: "2099-12-31",
    timerImpl: (_callback, delay) => { delays.push(delay); return { unref() {} }; },
  });
  assert.ok(delays.length > 0, "the market watch schedules its next check");
  assert.ok(delays.every((delay) => delay <= 86400000 && delay >= 0),
    "future date fixtures cannot overflow browser timers into a rapid refresh loop");
}


{
  const data = new Map();
  const storage = { getItem: (key) => data.get(key) || null, setItem: (key, value) => data.set(key, value) };
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(scenarioSource, context);
  const store = context.window.CardFitScenario.create({ maxSpend: 100000000, clampSpend: (value) => Math.max(0, Math.min(100000000, value)) });
  assert.equal(store.saveNamed(storage, "Same name", { monthly: 10 }).replaced, false);
  assert.equal(store.saveNamed(storage, "Same name", { monthly: 20 }).replaced, true);
  let last;
  for (let index = 0; index < 20; index++) last = store.saveNamed(storage, `Scenario ${index}`, { monthly: index });
  assert.ok(last.evicted.length > 0, "the caller receives the name of an evicted scenario");
  const before = data.get(store.NAMED_KEY);
  const denied = store.saveNamed({ getItem() { throw new Error("read denied"); },
    setItem(key, value) { data.set(key, value); } }, "Unsafe replacement", { monthly: 123 });
  assert.equal(denied.ok, false);
  assert.equal(denied.reason, "storage");
  assert.equal(data.get(store.NAMED_KEY), before, "a failed read never overwrites saved scenarios");
  const corrupt = store.saveNamed({ getItem() { return "{"; },
    setItem() { throw new Error("must not write corrupt storage"); } }, "Corrupt", {});
  assert.equal(corrupt.reason, "storage");
  for (const raw of ["{}", "null", '"wrong shape"']) {
    let written = false;
    const invalid = { getItem: () => raw, setItem() { written = true; } };
    assert.equal(store.saveNamed(invalid, "Keep existing data", {}).reason, "storage");
    assert.equal(written, false, "invalid JSON shapes cannot be overwritten by a save");
    assert.equal(store.deleteNamed(invalid, "n1").reason, "storage");
  }
}

// Replacing the saved list detaches the focused button, including at midnight.
{
  let today = "2026-12-30";
  const { elements, sandbox } = await boot(
    { ok: true, status: 200, async json() { return structuredClone(catalog); } },
    { todayYmd: () => today }
  );
  const { document, window: { CardFitApp: app } } = sandbox;
  for (const name of ["A", "B", "C", "D"]) app.saveNamedScenario(name);
  const list = elements["named-scenario-list"];
  const actions = (type) => list.querySelectorAll(`[data-${type}-scenario]`);
  function activate(button) {
    button.focus();
    document.dispatch("click", { target: button });
    assert.ok(!list.contains(button), "activation rebuilds the list");
  }
  function checkFocus(expected, message) {
    assert.equal(document.activeElement, expected, message);
    assert.equal(expected.focusOptions.preventScroll, true);
  }
  activate(actions("use")[1]);
  checkFocus(actions("use")[1], "Use retains focus on the same scenario");
  app.deleteNamedScenario(actions("remove")[0].getAttribute("data-remove-scenario"));
  checkFocus(actions("use")[0], "focus follows the scenario when its position changes");
  actions("remove")[1].focus();
  today = "2026-12-31";
  assert.equal(app.refreshIfMarketDateChanged(), true);
  checkFocus(actions("remove")[1], "date refresh retains the focused action");
  elements.monthly.focus();
  app.run();
  assert.equal(document.activeElement, elements.monthly, "reranking leaves outside focus alone");
  activate(actions("remove")[1]);
  checkFocus(actions("remove")[1], "Remove prefers the next scenario");
  activate(actions("remove")[1]);
  checkFocus(actions("remove")[0], "Remove falls back to the previous scenario");
  activate(actions("remove")[0]);
  checkFocus(elements["scenario-name"], "empty list returns focus to the name field");
}

// Welcome award boundaries reach the displayed recommendation, including rollover.
{
  const clock = { ymd: "2026-10-31" };
  const result = await boot({ ok: true, status: 200, async json() { return structuredClone(catalog); } }, {
    search: "?oneOff=800&monthly=0&months=12&fuss=0&opt=1&amex=1",
    todayYmd: () => clock.ymd,
  });
  const award = () => result.recommendations.at(-1).ranked.find(row => row.card.id === "ocbc-365").signupCash;
  assert.equal(award(), 300, "October applications retain S$300 through the app");
  clock.ymd = "2026-11-01";
  assert.equal(result.sandbox.window.CardFitApp.refreshIfMarketDateChanged(), true);
  assert.equal(award(), 365, "Singapore midnight refresh applies November S$365 welcome award");
}

console.log("test-app.mjs: startup, event, persistence, scenario-boundary, spend-cap, compare, ranked-rate, two-phase render, preset, dock, share-link, reviewBy, soft-signup-ending, dated-rate-switch, month-math, assumptions, midnight, and render assertions passed");

{
  const context = {window:{}}; vm.createContext(context); vm.runInContext(scenarioSource, context);
  const store = context.window.CardFitScenario.create({maxSpend:1e8,clampSpend:n=>n});
  const good = {id:'n1',name:'Keep me',record:{monthly:100}};
  for (const bad of [[good,null], [good,{...good,name:'Other'}], [good,{id:'n2',name:' ',record:{}}], [good,{id:'n2',name:'Broken',record:[]}]] ) {
    const raw = JSON.stringify(bad); let writes = 0;
    const storage = {getItem:()=>raw,setItem(){writes++;}};
    assert.equal(store.saveNamed(storage,'New',{}).reason,'storage');
    assert.equal(store.deleteNamed(storage,'n1').reason,'storage');
    assert.equal(writes,0,'a malformed or ambiguous row cannot silently erase valid neighbors');
  }
}


// Clipboard completion must belong to the current comparison and latest request.
for (const outcome of ["resolve", "reject"]) {
  const result = await boot({ ok: true, status: 200, async json() { return catalog; } });
  const app = result.sandbox.window.CardFitApp;
  app.saveNamedScenario("First");
  result.elements.monthly.value = "2000";
  app.saveNamedScenario("Second");
  const saved = app.namedScenarios();
  result.elements["assumption-a"].value = saved[0].id;
  result.elements["assumption-b"].value = saved[1].id;
  app.renderAssumptionComparison();
  const pending = [];
  result.sandbox.navigator = { clipboard: { writeText(text) {
    return new Promise((resolve, reject) => pending.push({ text, resolve, reject }));
  } } };
  result.elements["copy-assumptions"].dispatch("click");
  result.elements["copy-assumptions"].dispatch("click");
  pending[1].resolve();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(result.elements["assumption-copy-status"].textContent, "Comparison copied.");
  pending[0][outcome](new Error("late clipboard result"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(result.elements["assumption-copy-status"].textContent, "Comparison copied.", "earlier copy cannot replace latest feedback");
  assert.equal(result.elements["assumption-copy-fallback"].hidden, true);

  result.elements["copy-assumptions"].dispatch("click");
  app.deleteNamedScenario(saved[0].id);
  assert.equal(result.elements["copy-assumptions"].disabled, true);
  pending[2][outcome](new Error("late clipboard result"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(result.elements["assumption-copy-status"].textContent, "", "removed comparison stays clear after pending copy settles");
  assert.equal(result.elements["assumption-copy-fallback"].hidden, true);
  assert.equal(result.elements["assumption-copy-fallback"].value, "");
  assert.notEqual(result.elements["assumption-copy-fallback"].focused, true, "obsolete failure does not steal focus");
}

const disclosureSpecs = [
  { id: "more-options-toggle", region: "more-options", label: "Cards held and preferences" },
  { id: "saved-scenarios-toggle", region: "saved-scenarios-panel", label: "Saved scenarios" },
  { id: "primary-details-toggle", region: "primary-details", label: "Why this card" },
  { id: "primary-more-toggle", region: "primary-more", label: "More options" },
  { id: "compare-tools-toggle", region: "compare-tools", label: "Compare cards and scenarios" },
  { id: "method-details-toggle", region: "method-details", label: "How scoring works: details" },
];

function visibleLabel(html) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function assertOutlineIcon(buttonHtml, id) {
  const inner = buttonHtml.replace(/^<button\b[^>]*>/, "").replace(/<\/button>\s*$/, "");
  assert.doesNotMatch(inner, /<img\b/i, `${id} has no image`);
  assert.doesNotMatch(inner, /[^\u0000-\u007F]/, `${id} icon markup has no emoji or non-ASCII glyph`);
  const opens = [...inner.matchAll(/<svg\b[^>]*>/g)].map((item) => item[0]);
  assert.equal(opens.length, 1, `${id} has one inline icon`);
  for (const attr of [
    'stroke="currentColor"',
    'fill="none"',
    'stroke-width="1.75"',
    'viewBox="0 0 24 24"',
    'aria-hidden="true"',
    'focusable="false"',
  ]) {
    assert(opens[0].includes(attr), `${id} svg has ${attr}`);
  }
  assert.equal(visibleLabel(inner), id === "copy-result" ? "Copy result" : "", `${id} has the expected visible label`);
}

function iconToolbars(html) {
  return [...html.matchAll(/<div\b[^>]*\bclass="[^"]*\bicon-toolbar\b[^"]*"[^>]*>[\s\S]*?<\/div>/g)].map((item) => item[0]);
}

function extractButton(html, id) {
  const match = new RegExp(`<button\\b[^>]*\\bid=["']${id}["'][^>]*>[\\s\\S]*?<\\/button>`).exec(html);
  assert(match, `${id} exists`);
  return match[0];
}

function assertCollapsedToggle(html, spec) {
  const button = extractButton(html, spec.id);
  const open = /^<button\b[^>]*>/.exec(button)?.[0] || "";
  assert.match(open, /\btype=["']button["']/, `${spec.id} is a button`);
  assert.match(open, /\bclass=["'][^"']*\bdisclosure-toggle\b/, `${spec.id} uses the disclosure class`);
  assert.match(open, /\bclass=["'][^"']*\bicon-btn\b/, `${spec.id} uses the shared icon button class`);
  assert.match(open, /\baria-expanded=["']false["']/, `${spec.id} starts collapsed`);
  assert.match(open, new RegExp(`\\baria-controls=["']${spec.region}["']`), `${spec.id} controls ${spec.region}`);
  assert.equal(/aria-label="([^"]+)"/.exec(open)?.[1], spec.label, `${spec.id} has its full accessible name`);
  assert.match(open, /data-tooltip="[^"]+"/, `${spec.id} has a tooltip`);
  assert.match(open, /title="[^"]+"/, `${spec.id} has a touch hint`);
  assert.match(button, /<svg aria-hidden="true" focusable="false"/, `${spec.id} has a decorative icon`);
  assertOutlineIcon(button, spec.id);
  const regionTag = new RegExp(`<(?:div|section)\\b[^>]*\\bid=["']${spec.region}["'][^>]*>`).exec(html);
  assert(regionTag, `${spec.region} exists`);
  assert.match(regionTag[0], /\bhidden\b/, `${spec.region} is hidden`);
  assert.doesNotMatch(regionTag[0], /\bhidden=["']false["']/, `${spec.region} is not explicitly shown`);
}

function extractById(html, id) {
  const open = new RegExp(`<(div|section)\\b[^>]*\\bid=["']${id}["'][^>]*>`, "i").exec(html);
  assert(open, `${id} region markup exists`);
  const tag = open[1].toLowerCase();
  const rest = html.slice(open.index + open[0].length);
  const token = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  let depth = 1;
  let match;
  while ((match = token.exec(rest))) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return html.slice(open.index, open.index + open[0].length + match.index + match[0].length);
  }
  assert.fail(`${id} region is not closed`);
}

function clickDisclosure(doc, elements, spec) {
  const attrs = {
    type: "button",
    class: "disclosure-toggle",
    id: spec.id,
    "aria-expanded": "false",
    "aria-controls": spec.region,
  };
  const button = makeElement({
    id: spec.id,
    textContent: spec.label,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    setAttribute(name, value) {
      attrs[name] = String(value);
    },
    closest(selector) {
      return selector === ".disclosure-toggle" ? this : null;
    },
  });
  button.classList.add("disclosure-toggle");
  const region = makeElement({ id: spec.region, hidden: true });
  elements[spec.id] = button;
  elements[spec.region] = region;
  const label = { closest: (selector) => button.closest(selector) };
  doc.dispatch("click", { target: label });
  assert.equal(button.getAttribute("aria-expanded"), "true", `${spec.id} click sets aria-expanded true`);
  assert.equal(region.hidden, false, `${spec.region} click unhides the region`);
  return { button, region };
}

{
  const indexHtml = readFileSync(resolve(root, "index.html"), "utf8");
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  const primaryHtml = result.elements.primary.innerHTML;
  const sources = {
    "more-options-toggle": indexHtml,
    "saved-scenarios-toggle": indexHtml,
    "compare-tools-toggle": indexHtml,
    "method-details-toggle": indexHtml,
    "primary-details-toggle": primaryHtml,
    "primary-more-toggle": primaryHtml,
  };
  for (const spec of disclosureSpecs) {
    assertCollapsedToggle(sources[spec.id], spec);
    clickDisclosure(result.sandbox.document, result.elements, spec);
  }

  for (const [id, label] of [["copy-result", "Copy result"], ["copy-link", "Copy link"]]) {
    const button = extractButton(primaryHtml, id);
    assert(button.includes(`aria-label="${label}"`));
    assert(button.includes(`data-tooltip="${label}"`));
    assert(button.includes(`title="${label}"`));
    assert.match(button, /<svg aria-hidden="true" focusable="false"/);
    assert.match(button, /\b(?:icon-btn|menu-item)\b/);
    assertOutlineIcon(button, id);
    assert.equal(visibleLabel(button), id === "copy-result" ? "Copy result" : "", "controls have the expected visible label");
    const attrs = {};
    const target = makeElement({
      innerHTML: "<svg></svg>",
      setAttribute(name, value) { attrs[name] = value; },
      closest(selector) { return selector === `#${id}` ? this : null; },
    });
    result.sandbox.navigator = { clipboard: { writeText: async () => {} } };
    result.sandbox.document.dispatch("click", { target });
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(target.innerHTML, "<svg></svg>", "copy feedback preserves the icon");
    assert(["Copied", "Link copied", "Copy failed", label].includes(attrs["aria-label"]));
    assert.equal(attrs["data-tooltip"], attrs["aria-label"]);
    assert.equal(attrs.title, attrs["aria-label"]);
  }
  const moreButton = result.elements["primary-more-toggle"];
  let focusReturned = false;
  moreButton.focus = () => { focusReturned = true; };
  for (const options of [{ isComposing: true }, { keyCode: 229 }, { ctrlKey: true }, { metaKey: true }, { altKey: true }, { defaultPrevented: true }]) {
    let consumed = false;
    result.sandbox.document.dispatch("keydown", {
      key: "Escape", ...options, preventDefault() { consumed = true; },
    });
    assert.equal(result.elements["primary-more"].hidden, false, "composition and browser shortcuts keep More open");
    assert.equal(focusReturned, false, "ignored Escape preserves input focus");
    assert.equal(consumed, false, "ignored Escape is not consumed");
  }
  let prevented = false;
  result.sandbox.document.dispatch("keydown", {
    key: "Escape", preventDefault() { prevented = true; },
  });
  assert.equal(result.elements["primary-more"].hidden, true, "Escape closes More");
  assert.equal(moreButton.getAttribute("aria-expanded"), "false");
  assert.equal(focusReturned, true, "Escape returns focus to More options");
  assert.equal(prevented, true);
  const details = extractById(primaryHtml, "primary-details");
  const more = extractById(primaryHtml, "primary-more");
  const outside = primaryHtml.replace(details, "").replace(more, "");
  assert.match(details, /<ul class="reasons">/, "why-this-card holds the reason list");
  assert.match(details, /Estimate only/, "why-this-card holds the fine print");
  assert.match(more, /id="copy-result"/, "More holds Copy result");
  assert.match(more, />Share</);
  assert.match(more, />Offer</);
  assert.doesNotMatch(more, /id="copy-link"/, "More no longer holds Copy link");
  assert.match(more, /Offer terms/, "More holds Offer terms");
  assert.doesNotMatch(outside, /id="copy-result"/, "Copy result is inside More");
  assert.match(outside, /id="copy-link"/, "Copy link stays on the top-fit toolbar");
  assert.match(outside, /Official product page/, "the official product page stays outside More");
  assert.match(outside, /class="card-title"/, "the card name stays outside the details");
  assert.match(outside, /class="metrics"/, "the four stat tiles stay outside the details");
  const topBars = iconToolbars(primaryHtml);
  assert.equal((topBars[0].match(/<button\b/g) || []).length, 3);
  assert.equal(topBars.length, 1, "the three top-fit buttons share one toolbar");
  for (const id of ["primary-details-toggle", "copy-link", "primary-more-toggle"]) {
    assert.match(topBars[0], new RegExp(`id="${id}"`), `top-fit toolbar includes ${id}`);
  }
  assert(primaryHtml.indexOf("Official product page") < primaryHtml.indexOf('class="icon-toolbar"'), "the official link stays above the toolbar");
  assert(primaryHtml.indexOf('class="icon-toolbar"') < primaryHtml.indexOf('id="primary-details"'), "why-this-card renders below the toolbar");
  assert(primaryHtml.indexOf('class="icon-toolbar"') < primaryHtml.indexOf('id="primary-more"'), "offer terms render below the toolbar");
  if (/Signup ends/.test(primaryHtml)) {
    assert.match(outside, /Signup ends/, "the signup-ends line stays on the summary");
    assert.doesNotMatch(details, /Signup ends/, "the signup-ends line is not inside Why this card");
  }

  result.elements.monthly.value = "1500";
  result.sandbox.window.CardFitApp.run();
  const rerendered = result.elements.primary.innerHTML;
  assertCollapsedToggle(rerendered, disclosureSpecs[2]);
  assertCollapsedToggle(rerendered, disclosureSpecs[3]);
  clickDisclosure(result.sandbox.document, result.elements, disclosureSpecs[2]);
  clickDisclosure(result.sandbox.document, result.elements, disclosureSpecs[3]);
}

console.log("test-app.mjs: disclosure toggles collapse by default and open on click");

{
  const result = await boot({
    ok: true,
    status: 200,
    async json() {
      return JSON.parse(JSON.stringify(catalog));
    },
  });
  const pending = [];
  const cleared = [];
  result.sandbox.setTimeout = (fn, delay) => {
    const id = pending.length + 1;
    pending.push({ id, fn, delay });
    return id;
  };
  result.sandbox.clearTimeout = (id) => {
    cleared.push(id);
    const index = pending.findIndex((item) => item.id === id);
    if (index >= 0) pending.splice(index, 1);
  };
  const appApi = result.sandbox.window.CardFitApp;
  assert.equal(typeof appApi.showTapLabel, "function", "showTapLabel is exported");
  const first = makeElement();
  const second = makeElement();
  appApi.showTapLabel(first);
  assert.equal(first.classList.contains("show-tip"), true, "showTapLabel adds show-tip");
  assert.equal(pending.length, 1, "showTapLabel schedules one timer");
  assert.equal(pending[0].delay, 1500, "the tap label stays for 1500ms");
  appApi.showTapLabel(second);
  assert.equal(first.classList.contains("show-tip"), false, "a new tap clears the previous label");
  assert.equal(second.classList.contains("show-tip"), true, "the latest button shows the label");
  assert.equal(cleared.length, 1, "a new tap clears the previous timer");
  assert.equal(pending[0].delay, 1500);
  pending[0].fn();
  assert.equal(second.classList.contains("show-tip"), false, "showTapLabel removes show-tip after the timeout");
}

console.log("test-app.mjs: tap labels show and then hide");


{
  const result = await boot({ ok: true, status: 200, async json() { return JSON.parse(JSON.stringify(catalog)); } });
  const input = result.elements["scenario-name"];
  input.value = "Keyboard scenario";
  for (const options of [{ isComposing: true }, { keyCode: 229 }, { ctrlKey: true }, { metaKey: true }, { altKey: true }, { defaultPrevented: true }, { repeat: true }]) {
    let prevented = false;
    input.dispatch("keydown", { key: "Enter", ...options, preventDefault() { prevented = true; } });
    assert.equal(prevented, false, "composition and shortcut Enter remain available");
    assert.equal(result.sandbox.window.CardFitApp.namedScenarios().length, 0);
  }
  let prevented = false;
  input.dispatch("keydown", { key: "Enter", preventDefault() { prevented = true; } });
  assert.equal(prevented, true, "saving consumes Enter before the calculator form submits");
  assert.equal(result.sandbox.window.CardFitApp.namedScenarios()[0].name, "Keyboard scenario");
}
