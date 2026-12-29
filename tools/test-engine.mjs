/**
 * Node tests for CardFitSG engine.
 * Run: node tools/test-engine.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

import { NOVEMBER_ABSOLUTE_SIGNUP } from "./fixtures/november-absolute-signup.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const db = JSON.parse(readFileSync(join(root, "data/cards.json"), "utf8"));
const src = readFileSync(join(root, "js/engine.js"), "utf8");

const sandbox = { window: {}, console, URL };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const E = sandbox.window.CardFitEngine;

// Frozen 30 September 2026 signup snapshot. Engine-mechanics tests below use it so
// their offer-window, gift, and award-month assertions do not move with each
// live catalog recheck.
const SEP30_SIGNUPS = {
  "ocbc-infinity": {
    "activeThrough": "2026-09-30",
    "minSpend": 600,
    "windowDays": 30,
    "newToIssuerMonths": 12,
    "termsUrl": "https://www.ocbc.com/iwov-resources/sg/ocbc/personal/pdf/campaign/tncs-governing-the-ocbc-credit-card-welcome-gift-promotion.pdf",
    "cashReward": 180,
    "notes": "New OCBC principal cardmembers with no current OCBC credit card and none in the prior 12 months: spend S$300 within 30 days for the welcome gift, then another S$300 in the same period for S$180 cashback. Confirm live T&Cs."
  },
  "uob-absolute": {
    "activeThrough": "2026-09-30",
    "minSpend": 1000,
    "windowDays": null,
    "newToIssuerMonths": 6,
    "termsUrl": "https://www.uob.com.sg/credit-cards/pdf/online-cards-campaign.pdf",
    "cashReward": 0,
    "giftValueEst": 100,
    "notes": "New-to-UOB principal cardmembers with no current UOB credit card and no UOB card cancellation in the prior six months can receive a S$100 Samsung e-voucher after S$1,000 spend in the first month. Non-cash and not used for ranking."
  },
  "sc-simply": {
    "activeThrough": "2026-09-30",
    "minSpend": 800,
    "windowDays": 60,
    "newToIssuerMonths": 12,
    "termsUrl": "https://www.sc.com/sg/terms-and-conditions/new-to-standard-chartered-credit-card-promotion-tncs/",
    "cashReward": 100,
    "giftValueEst": 610,
    "notes": "New Standard Chartered principal cardmembers with no current or cancelled SC card in the prior 12 months: spend S$800 within 60 days for S$100 cashback and a Samsonite MODUS Spinner listed at S$610."
  },
  "uob-one": {
    "activeThrough": "2026-09-30",
    "minSpend": 1000,
    "windowDays": null,
    "newToIssuerMonths": 6,
    "termsUrl": "https://www.uob.com.sg/credit-cards/pdf/online-cards-campaign.pdf",
    "cashReward": 0,
    "giftValueEst": 100,
    "notes": "New-to-UOB principal cardmembers with no current UOB credit card and no UOB card cancellation in the prior six months can receive a S$100 Samsung e-voucher after S$1,000 spend in the first month. Enhanced first-quarter category cashback is not modeled."
  },
  "ocbc-365": {
    "activeThrough": "2026-09-30",
    "minSpend": 600,
    "windowDays": 30,
    "newToIssuerMonths": 12,
    "termsUrl": "https://www.ocbc.com/iwov-resources/sg/ocbc/personal/pdf/campaign/tncs-governing-the-ocbc-credit-card-welcome-gift-promotion.pdf",
    "cashReward": 180,
    "notes": "New OCBC principal cardmembers with no current OCBC credit card and none in the prior 12 months: spend S$300 within 30 days for the welcome gift, then another S$300 in the same period for S$180 cashback."
  }
};
const sep30 = structuredClone(db);
for (const card of sep30.cards) {
  if (SEP30_SIGNUPS[card.id]) card.signup = structuredClone(SEP30_SIGNUPS[card.id]);
}

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    passed++;
    console.log("  OK ", msg);
  } else {
    failed++;
    console.error("  FAIL", msg);
  }
}

console.log("CardFitSG engine tests\n");

// Public spend bounds let the form, persistence, URL, and engine share one
// normalization contract.
{
  assert(E.MAX_SPEND === 1e8, "engine exposes the canonical spend maximum");
  assert(E.clampSpend(-1) === 0, "negative spend normalizes to zero");
  assert(E.clampSpend(1e8 + 1) === E.MAX_SPEND, "finite over-cap spend normalizes to the maximum");
  assert(E.clampSpend(Infinity) === 0, "non-finite spend fails closed");
}

// Runtime offer dates follow the catalog's Singapore market day, regardless of
// the browser or test process timezone.
{
  assert(
    E.todayYmd(new Date("2026-08-10T15:59:59.999Z")) === "2026-08-10",
    "Singapore date remains on the prior day before UTC+8 midnight"
  );
  assert(
    E.todayYmd(new Date("2026-08-10T16:00:00.000Z")) === "2026-08-11",
    "Singapore date advances exactly at UTC+8 midnight"
  );
  assert(
    E.todayYmd(new Date("2026-08-11T15:59:59.999Z")) === "2026-08-11",
    "Singapore date remains stable through the market day"
  );
}

// Official issuer audit snapshot (2026-12-29)
{
  const byId = Object.fromEntries(db.cards.map((card) => [card.id, card]));
  assert(db.meta.asOf === "2026-12-29", "catalog audit date is current");
  assert(db.meta.reviewBy === "2027-01-05", "catalog review precedes the earliest offer end");
  assert(
    db.meta.sources.length === 6 && db.meta.sources.every((source) => /ocbc\.com|uob\.com\.sg|americanexpress\.com|sc\.com/.test(source)),
    "catalog cites one official issuer source per card"
  );
  assert(byId["ocbc-infinity"].network === "Mastercard", "Infinity uses the official Mastercard network");
  assert(byId["ocbc-infinity"].signup.activeThrough === "2027-02-28", "Infinity October 2026–February 2027 welcome window is current");
  assert(
    byId["ocbc-infinity"].signup.cashReward === 288 &&
      byId["ocbc-infinity"].signup.minSpend === 2000 &&
      byId["ocbc-infinity"].signup.windowDays === 60,
    "Infinity bonus is modeled at its S$288 cap on the first S$2,000 within 60 days"
  );
  assert(
    byId["ocbc-infinity"].signup.newToIssuerMonths === 12 &&
      byId["ocbc-365"].signup.newToIssuerMonths === 12,
    "OCBC signup value requires twelve months without a principal OCBC card"
  );
  assert(
    db.meta.sources[db.cards.indexOf(byId["uob-absolute"])] === "https://www.uob.com.sg/personal/promotions/cards/sign-up-offers/index.page" &&
      byId["uob-absolute"].officialUrl === "https://www.uob.com.sg/personal/cards/cashback/absolute-cashback-card.page",
    "Absolute cites the official signup index and retains its product link"
  );
  assert(byId["uob-absolute"].network === "Amex", "Absolute uses the official Amex network");
  assert(
    byId["uob-absolute"].signup.giftValueEst == null &&
      byId["uob-absolute"].signup.cashReward === 0 &&
      byId["uob-absolute"].signup.activeThrough === null,
    "Absolute has no current signup cash or gift"
  );
  assert(
    byId["uob-absolute"].signup.newToIssuerMonths === 6 &&
      byId["uob-one"].signup.newToIssuerMonths === 6,
    "UOB signup value requires six months without a principal UOB card"
  );
  assert(byId["amex-true"].introMonths === 6, "True Cashback's welcome rate lasts six months");
  assert(
    byId["sc-simply"].signup.cashReward === 0 &&
      byId["sc-simply"].signup.giftValueEst == null &&
      byId["sc-simply"].signup.activeThrough === null,
    "Simply Cash ended September 2026 signup carries no cash or gift"
  );
  assert(byId["sc-simply"].network === "Mastercard", "Simply Cash uses the official Mastercard network");
  assert(
    byId["sc-simply"].signup.newToIssuerMonths === 12,
    "Simply Cash signup value requires twelve months without an SC card"
  );
  assert(byId["uob-one"].minMonthlySpend === 600, "UOB One current minimum tier starts at S$600");
  assert(
    byId["uob-one"].tieredRates.map((tier) => tier.minSpend).join(",") === "600,1000,2000",
    "UOB One current quarterly tiers are represented"
  );
  assert(
    byId["uob-one"].qualifyingPeriodMonths === 3,
    "UOB One requires a complete three-month qualifying quarter"
  );
  assert(
    byId["uob-one"].tieredRates.map((tier) => tier.periodCashback).join(",") === "60,100,200",
    "UOB One tiers declare their fixed quarterly cashback"
  );
  assert(byId["ocbc-365"].flatRate === 0.0025, "OCBC 365 below-threshold rate is 0.25%");
  assert(
    /1%.*marketing.*no minimum.*no cap/i.test(byId["ocbc-365"].exclusionsNote),
    "OCBC 365 discloses its independent marketing-expense rate without misapplying category caps"
  );
  assert(
    /0\.5%.*advertising instalments/i.test(byId["ocbc-365"].exclusionsNote),
    "OCBC 365 discloses the 0.5% advertising-instalment marketing rate"
  );
  assert(byId["ocbc-365"].feeWaiverYears === 2, "OCBC 365 has a two-year fee waiver");
  assert(byId["ocbc-365"].signup.cashReward === 300, "OCBC 365 October base welcome cash is retained");
  assert(byId["ocbc-365"].signup.activeThrough === "2027-02-28", "OCBC 365 signup window is current");
  assert(
    byId["uob-one"].signup.cashReward === 0 &&
      byId["uob-one"].signup.giftValueEst == null &&
      byId["uob-one"].signup.activeThrough === null,
    "UOB One ended September 2026 signup carries no cash or gift"
  );
  assert(
    db.cards
      .filter((card) => card.signup?.activeThrough)
      .every((card) => /^https:\/\//.test(card.signup.termsUrl)),
    "every dated signup offer cites its official terms"
  );
  assert(
    /not modeled.*partner.*grocery.*utilities/i.test(byId["uob-one"].exclusionsNote),
    "UOB One discloses category cashback omitted from the generic-spend estimate"
  );
}

// Cash rewards can disclose a bundled gift without adding it to ranking value
{
  const simply = sep30.cards.find((card) => card.id === "sc-simply");
  const score = E.scoreCard(simply, {
    oneOff: 800,
    monthly: 0,
    months: 12,
    asOf: "2026-08-09",
  });
  assert(score.signupCash === 100, "Simply Cash ranks only its verified cash reward");
  assert(score.notes.some((note) => /non-cash gift/i.test(note)), "bundled Simply Cash gift is disclosed separately");
}

// Signup spend is bounded by both the offer window and scenario horizon
{
  const simply = sep30.cards.find((card) => card.id === "sc-simply");
  const twoMonths = E.scoreCard(simply, {
    oneOff: 0,
    monthly: 400,
    months: 12,
    asOf: "2026-08-09",
  });
  const shortHorizon = E.scoreCard(simply, {
    oneOff: 0,
    monthly: 400,
    months: 1,
    asOf: "2026-08-09",
  });
  assert(twoMonths.signupCash === 100, "60-day offer counts up to two months of recurring spend");
  assert(shortHorizon.signupCash === 0, "signup spend cannot exceed the scenario horizon");

  const infinity = sep30.cards.find((card) => card.id === "ocbc-infinity");
  const thirtyDays = E.scoreCard(infinity, {
    oneOff: 0,
    monthly: 300,
    months: 12,
    asOf: "2026-08-09",
  });
  assert(thirtyDays.signupCash === 0, "30-day offer does not count a second month");

  const absolute = sep30.cards.find((card) => card.id === "uob-absolute");
  const belowGiftHurdle = E.scoreCard(absolute, {
    oneOff: 0,
    monthly: 500,
    months: 12,
    asOf: "2026-08-09",
  });
  assert(
    !belowGiftHurdle.notes.some((note) => /non-cash gift/i.test(note)),
    "non-cash gift is hidden below its spend hurdle"
  );
  assert(belowGiftHurdle.warnings.some((warning) => /needs/i.test(warning)), "gift spend shortfall is explained");
}

assert(db.cards.length >= 5, "has card catalog");

// Catalog validation rejects snapshots that could corrupt or crash ranking
{
  assert(typeof E.validateCatalog === "function", "exports catalog validator");
  if (typeof E.validateCatalog === "function") {
    const valid = E.validateCatalog(db);
    assert(valid.valid && valid.errors.length === 0, "current catalog satisfies engine contract");

    const unsafeSource = JSON.parse(JSON.stringify(db));
    unsafeSource.meta.sources[0] = "javascript:alert('unsafe')";
    const unsafeSourceResult = E.validateCatalog(unsafeSource);
    assert(
      !unsafeSourceResult.valid &&
        unsafeSourceResult.errors.some((error) => /meta\.sources\[0\].*HTTPS/i.test(error)),
      "official source links must use HTTPS"
    );

    const wrongIssuerSource = JSON.parse(JSON.stringify(db));
    wrongIssuerSource.meta.sources[0] = db.meta.sources[1];
    const wrongIssuerSourceResult = E.validateCatalog(wrongIssuerSource);
    assert(
      !wrongIssuerSourceResult.valid &&
        wrongIssuerSourceResult.errors.some((error) => /meta\.sources\[0\].*official OCBC/i.test(error)),
      "positional source links must match the card issuer"
    );

    const lookalikeSource = JSON.parse(JSON.stringify(db));
    lookalikeSource.meta.sources[0] = "https://ocbc.com.evil.example/card";
    const lookalikeSourceResult = E.validateCatalog(lookalikeSource);
    assert(
      !lookalikeSourceResult.valid &&
        lookalikeSourceResult.errors.some((error) => /meta\.sources\[0\].*official OCBC/i.test(error)),
      "issuer-domain lookalikes are rejected"
    );

    const unsafeOverride = JSON.parse(JSON.stringify(db));
    unsafeOverride.cards[0].officialUrl = "javascript:alert('override')";
    const unsafeOverrideResult = E.validateCatalog(unsafeOverride);
    assert(
      !unsafeOverrideResult.valid &&
        unsafeOverrideResult.errors.some((error) => /cards\[0\]\.officialUrl.*HTTPS/i.test(error)),
      "per-card official URL overrides share the safe-link contract"
    );

    const unsafeTerms = JSON.parse(JSON.stringify(db));
    unsafeTerms.cards[0].signup.termsUrl = "https://example.com/lookalike-terms";
    const unsafeTermsResult = E.validateCatalog(unsafeTerms);
    assert(
      !unsafeTermsResult.valid &&
        unsafeTermsResult.errors.some((error) => /signup\.termsUrl.*official OCBC/i.test(error)),
      "offer terms must use the card issuer's official domain"
    );

    const missingTerms = JSON.parse(JSON.stringify(db));
    delete missingTerms.cards[0].signup.termsUrl;
    const missingTermsResult = E.validateCatalog(missingTerms);
    assert(
      !missingTermsResult.valid &&
        missingTermsResult.errors.some((error) => /signup\.termsUrl.*HTTPS/i.test(error)),
      "dated signup offers require a terms URL"
    );

    const duplicate = JSON.parse(JSON.stringify(db));
    duplicate.cards[1].id = duplicate.cards[0].id;
    const duplicateResult = E.validateCatalog(duplicate);
    assert(
      !duplicateResult.valid && duplicateResult.errors.some((error) => /duplicate card id/i.test(error)),
      "duplicate card IDs are rejected"
    );

    const badRate = JSON.parse(JSON.stringify(db));
    badRate.cards[0].flatRate = 1.5;
    const rateResult = E.validateCatalog(badRate);
    assert(
      !rateResult.valid && rateResult.errors.some((error) => /flatRate/.test(error)),
      "out-of-range rates are rejected"
    );

    const badDate = JSON.parse(JSON.stringify(db));
    badDate.cards[0].signup.activeThrough = "2026-02-30";
    const dateResult = E.validateCatalog(badDate);
    assert(
      !dateResult.valid && dateResult.errors.some((error) => /activeThrough/.test(error)),
      "malformed signup dates are rejected"
    );

    const badIssuerLookback = JSON.parse(JSON.stringify(db));
    badIssuerLookback.cards[0].signup.newToIssuerMonths = 0;
    const issuerLookbackResult = E.validateCatalog(badIssuerLookback);
    assert(
      !issuerLookbackResult.valid &&
        issuerLookbackResult.errors.some((error) => /signup\.newToIssuerMonths/.test(error)),
      "new-to-issuer lookbacks must be positive whole months"
    );

    const badWaiver = JSON.parse(JSON.stringify(db));
    badWaiver.cards[0].feeWaiverYears = 0;
    const waiverResult = E.validateCatalog(badWaiver);
    assert(
      !waiverResult.valid && waiverResult.errors.some((error) => /agree with feeWaiverYears/.test(error)),
      "fee-waiver fields must agree"
    );

    const badCapTier = JSON.parse(JSON.stringify(db));
    badCapTier.cards.find((card) => card.id === "ocbc-365").earnCapTiers[1].cap = -1;
    const capTierResult = E.validateCatalog(badCapTier);
    assert(
      !capTierResult.valid && capTierResult.errors.some((error) => /earnCapTiers\[1\]\.cap/.test(error)),
      "tiered earn caps must be non-negative"
    );

    const missingTierCondition = JSON.parse(JSON.stringify(db));
    delete missingTierCondition.cards.find((card) => card.id === "uob-one").tieredRates[0].note;
    const tierConditionResult = E.validateCatalog(missingTierCondition);
    assert(
      !tierConditionResult.valid &&
        tierConditionResult.errors.some((error) => /tieredRates\[0\]\.note/.test(error)),
      "tiered optimizer conditions are required"
    );

    const badQualifyingPeriod = JSON.parse(JSON.stringify(db));
    badQualifyingPeriod.cards.find((card) => card.id === "uob-one").qualifyingPeriodMonths = 0;
    const qualifyingPeriodResult = E.validateCatalog(badQualifyingPeriod);
    assert(
      !qualifyingPeriodResult.valid &&
        qualifyingPeriodResult.errors.some((error) => /qualifyingPeriodMonths/.test(error)),
      "qualifying periods must be positive whole months"
    );

    const badPeriodCashback = JSON.parse(JSON.stringify(db));
    badPeriodCashback.cards.find((card) => card.id === "uob-one").tieredRates[1].periodCashback = -1;
    const periodCashbackResult = E.validateCatalog(badPeriodCashback);
    assert(
      !periodCashbackResult.valid &&
        periodCashbackResult.errors.some((error) => /tieredRates\[1\]\.periodCashback/.test(error)),
      "fixed period cashback must be non-negative"
    );

    const missingFixedPeriod = JSON.parse(JSON.stringify(db));
    delete missingFixedPeriod.cards.find((card) => card.id === "uob-one").qualifyingPeriodMonths;
    const missingFixedPeriodResult = E.validateCatalog(missingFixedPeriod);
    assert(
      !missingFixedPeriodResult.valid &&
        missingFixedPeriodResult.errors.some((error) => /periodCashback.*qualifyingPeriodMonths/.test(error)),
      "fixed period cashback requires a qualifying period"
    );
  }
}

// Large one-off fuss-free: should prefer flat with signup (OCBC INFINITY if promo window)
{
  const r = E.recommend(db, {
    oneOff: 4000,
    monthly: 800,
    months: 12,
    existingCardIds: ["sc-simply"],
    existingIssuers: ["Standard Chartered"],
    preferFussFree: true,
    optimizerMode: false,
    amexOk: false,
    intent: "acquire",
    asOf: "2026-06-20",
  });
  assert(r.primary, "has primary");
  assert(r.primary.card.style === "flat" || r.primary.card.style === "intro_then_flat", "fuss-free picks flat-ish");
  assert(r.primary.card.fussFreeScore >= 85, "high fuss score primary");
  // With promo active and large one-off, OCBC INFINITY should rank very high
  const topIds = r.ranked.slice(0, 3).map((x) => x.card.id);
  assert(topIds.includes("ocbc-infinity") || topIds.includes("uob-absolute"), "top3 includes Infinity or Absolute");
  console.log("    top:", r.ranked.slice(0, 3).map((x) => `${x.card.id}=${x.net}`).join(", "));
}

// Long-term simple: UOB Absolute should win on rate among flats
{
  const r = E.recommend(db, {
    oneOff: 0,
    monthly: 1500,
    months: 12,
    existingCardIds: [],
    preferFussFree: true,
    intent: "long_term",
    weightLongTerm: true,
    amexOk: true,
    asOf: "2026-07-19",
  });
  assert(r.primary.card.id === "uob-absolute", "long-term primary is UOB Absolute");
}

// Long-term mode respects the user's Amex acceptance constraint
{
  const r = E.recommend(db, {
    oneOff: 4000,
    monthly: 800,
    months: 12,
    preferFussFree: true,
    intent: "long_term",
    weightLongTerm: true,
    amexOk: false,
    asOf: "2026-06-20",
  });
  assert(r.primary.card.id === "ocbc-infinity", "long-term excludes Amex when merchant acceptance is uncertain");
  assert(r.ranked[0].card.id === "ocbc-infinity", "long-term rank#1 respects the Amex constraint");
}

// Category cards penalised in fuss-free mode
{
  const r = E.recommend(db, {
    oneOff: 500,
    monthly: 2000,
    months: 12,
    preferFussFree: true,
    optimizerMode: false,
    intent: "acquire",
    asOf: "2026-07-19",
  });
  const uobOne = r.ranked.find((x) => x.card.id === "uob-one");
  const absolute = r.ranked.find((x) => x.card.id === "uob-absolute");
  assert(uobOne && absolute, "both cards scored");
  assert(absolute.score > uobOne.score, "Absolute beats UOB One in fuss-free mode");
  // Category cards must not sit in top 2 under fuss-free defaults
  const top2 = r.ranked.slice(0, 2).map((x) => x.card.style);
  assert(
    top2.every((s) => s === "flat" || s === "intro_then_flat"),
    "fuss-free top2 are flat-ish, not category"
  );
}

// Already holding: signup cash zeroed
{
  const card = db.cards.find((c) => c.id === "ocbc-infinity");
  const s = E.scoreCard(card, {
    oneOff: 5000,
    monthly: 0,
    months: 12,
    existingCardIds: ["ocbc-infinity"],
    asOf: "2026-06-20",
  });
  assert(s.signupCash === 0, "no signup when already holding");
  assert(s.alreadyHold === true, "alreadyHold flag");
}

// Issuer-level welcome eligibility excludes value for known same-bank holders
{
  const infinity = sep30.cards.find((card) => card.id === "ocbc-infinity");
  const ocbc365 = sep30.cards.find((card) => card.id === "ocbc-365");
  const sameIssuer = E.scoreCard(ocbc365, {
    oneOff: 600,
    monthly: 0,
    months: 12,
    existingCardIds: [infinity.id],
    existingIssuers: ["OCBC"],
    asOf: "2026-08-11",
  });
  assert(sameIssuer.signupCash === 0, "an existing OCBC card excludes the other OCBC card's signup cash");
  assert(
    sameIssuer.warnings.some((warning) => /new-to-OCBC.*12 months.*excluded/i.test(warning)),
    "same-issuer exclusion names the official OCBC lookback"
  );
  assert(
    !sameIssuer.notes.some((note) => /signup may be weaker/i.test(note)),
    "definitive issuer exclusion does not retain the old soft-eligibility note"
  );

  const otherwiseEligible = E.scoreCard(ocbc365, {
    oneOff: 600,
    monthly: 0,
    months: 12,
    existingCardIds: [],
    existingIssuers: [],
    asOf: "2026-08-11",
  });
  assert(otherwiseEligible.signupCash === 180, "eligible OCBC spend retains the snapshot signup cash");
  assert(
    otherwiseEligible.notes.some((note) => /no OCBC.*previous 12 months/i.test(note)) &&
      !otherwiseEligible.notes.some((note) => /not collected/i.test(note)),
    "eligible scoring names the lookback without claiming history is uncollected"
  );

  const invalidLookback = E.scoreCard(
    { ...ocbc365, signup: { ...ocbc365.signup, newToIssuerMonths: 0 } },
    {
      oneOff: 600,
      monthly: 0,
      months: 12,
      existingCardIds: [],
      existingIssuers: [],
      asOf: "2026-08-11",
    }
  );
  assert(invalidLookback.signupCash === 0, "invalid direct-call issuer eligibility fails closed");
  assert(
    invalidLookback.warnings.some((warning) => /issuer eligibility metadata is invalid/i.test(warning)),
    "invalid direct-call issuer eligibility is disclosed"
  );

  const simply = sep30.cards.find((card) => card.id === "sc-simply");
  const existingSc = E.scoreCard(simply, {
    oneOff: 800,
    monthly: 0,
    months: 12,
    existingCardIds: [],
    existingIssuers: ["Standard Chartered"],
    asOf: "2026-08-11",
  });
  assert(existingSc.signupCash === 0, "an existing SC card excludes Simply Cash signup value");

  const absolute = sep30.cards.find((card) => card.id === "uob-absolute");
  const existingUob = E.scoreCard(absolute, {
    oneOff: 1000,
    monthly: 0,
    months: 12,
    existingCardIds: [],
    existingIssuers: ["UOB"],
    asOf: "2026-08-11",
  });
  assert(
    !existingUob.notes.some((note) => /non-cash gift/i.test(note)),
    "an existing UOB card excludes the new-to-UOB non-cash gift"
  );
  assert(
    existingUob.warnings.some((warning) => /new-to-UOB.*6 months.*excluded/i.test(warning)),
    "same-issuer exclusion names the official UOB lookback"
  );

  const unlistedOcbc = E.scoreCard(ocbc365, {
    oneOff: 600,
    monthly: 0,
    months: 12,
    existingCardIds: [],
    existingIssuers: ["OCBC"],
    asOf: "2026-08-11",
  });
  assert(unlistedOcbc.signupCash === 0, "an unlisted or recent OCBC card excludes 365 signup cash");
  assert(
    unlistedOcbc.warnings.some((warning) => /current or recent OCBC card/i.test(warning)),
    "unlisted or recent issuer history names a current or recent principal card"
  );

  const lookbackIssuers = E.issuersWithSignupLookback(db);
  assert(
    JSON.stringify(lookbackIssuers) ===
      JSON.stringify([
        { issuer: "OCBC", months: 12 },
        { issuer: "Standard Chartered", months: 12 },
        { issuer: "UOB", months: 6 },
      ]),
    "lookback helper lists unique official issuer windows"
  );
  assert(
    E.issuersWithSignupLookback({ cards: [{ issuer: "OCBC" }] }).length === 0,
    "lookback helper ignores cards without a valid new-to-issuer window"
  );
}

// Amex deprioritised when not accepted
{
  const rNo = E.recommend(db, {
    oneOff: 5000,
    monthly: 0,
    months: 6,
    amexOk: false,
    preferFussFree: true,
    intent: "acquire",
    asOf: "2026-07-19",
  });
  const rYes = E.recommend(db, {
    oneOff: 5000,
    monthly: 0,
    months: 6,
    amexOk: true,
    preferFussFree: true,
    intent: "acquire",
    asOf: "2026-07-19",
  });
  const amexNo = rNo.ranked.findIndex((x) => x.card.id === "amex-true");
  const amexYes = rYes.ranked.findIndex((x) => x.card.id === "amex-true");
  assert(amexYes <= amexNo, "Amex ranks better when amexOk");
}

// Math: 1.7% of 10000 = 170
{
  const card = db.cards.find((c) => c.id === "uob-absolute");
  const s = E.scoreCard(card, {
    oneOff: 10000,
    monthly: 0,
    months: 12,
    existingCardIds: ["uob-absolute"],
    asOf: "2026-07-19",
  });
  assert(Math.abs(s.cashFromRate - 170) < 0.01, "1.7% of 10k = 170");
}

// Intro rates apply only to spend inside their declared acquisition window
{
  const card = db.cards.find((c) => c.id === "amex-true");
  const firstSixMonths = E.scoreCard(card, {
    oneOff: 0,
    monthly: 500,
    months: 6,
    existingCardIds: [],
    asOf: "2026-08-11",
  });
  const fullYear = E.scoreCard(card, {
    oneOff: 0,
    monthly: 500,
    months: 12,
    existingCardIds: [],
    asOf: "2026-08-11",
  });
  assert(firstSixMonths.cashFromRate === 90, "six months of S$500 spend earn the 3% intro rate");
  assert(
    fullYear.cashFromRate === 135,
    "months seven to twelve earn the 1.5% standard rate instead of extending the intro offer"
  );
  assert(
    fullYear.notes.some((note) => /first 6 months/i.test(note)),
    "intro disclosure names the modeled six-month window"
  );

  const invalidWindow = E.scoreCard(
    { ...card, introMonths: 0 },
    {
      oneOff: 0,
      monthly: 500,
      months: 12,
      existingCardIds: [],
      asOf: "2026-08-11",
    }
  );
  assert(invalidWindow.cashFromRate === 90, "invalid direct-call intro windows fall back to the standard rate");
  assert(
    invalidWindow.warnings.some((warning) => /intro window.*invalid/i.test(warning)),
    "invalid direct-call intro metadata is disclosed"
  );

  const existingCard = E.scoreCard(card, {
    oneOff: 0,
    monthly: 500,
    months: 6,
    existingCardIds: [card.id],
    asOf: "2026-08-11",
  });
  assert(existingCard.cashFromRate === 45, "existing cards do not receive a new-member intro rate");
  assert(
    existingCard.notes.some((note) => /existing card.*intro rate excluded/i.test(note)),
    "existing-card scoring explains why the welcome rate is excluded"
  );
}

// Annual fees track each charged card year across arbitrary horizons
{
  const waived = db.cards.find((c) => c.id === "uob-absolute");
  const base = {
    oneOff: 0,
    monthly: 100,
    existingCardIds: [waived.id],
    asOf: "2026-07-19",
  };
  assert(E.scoreCard(waived, { ...base, months: 12 }).feeDrag === 0, "waived first year has no fee drag");
  assert(
    E.scoreCard(waived, { ...base, months: 24 }).feeDrag === waived.annualFee,
    "24-month horizon includes one renewal fee"
  );
  assert(
    E.scoreCard(waived, { ...base, months: 36 }).feeDrag === waived.annualFee * 2,
    "36-month horizon includes two renewal fees"
  );

  const notWaived = { ...waived, firstYearFeeWaived: false, feeWaiverYears: 0 };
  const chargedFirstYear = E.scoreCard(notWaived, { ...base, months: 12, includeFeeYear1: true });
  assert(chargedFirstYear.feeDrag === waived.annualFee, "non-waived first-year fee is included when requested");
  assert(chargedFirstYear.breakdown.renewalMonth === 13, "a zero-year waiver still renews in month 13");
  assert(
    chargedFirstYear.breakdown.months[0].fee === Math.round(waived.annualFee * 100),
    "the optional first-year fee stays on month 1"
  );
  assert(
    E.scoreCard(notWaived, { ...base, months: 24, includeFeeYear1: true }).feeDrag === waived.annualFee * 2,
    "first-year fee and renewal fee accumulate"
  );

  const twoYearsWaived = { ...waived, feeWaiverYears: 2 };
  const twoYearHorizon = E.scoreCard(twoYearsWaived, { ...base, months: 24 });
  assert(twoYearHorizon.feeDrag === 0, "two-year waiver covers a 24-month horizon");
  assert(twoYearHorizon.breakdown.renewalMonth === 25, "two-year waiver names month 25 as the first renewal");
  assert(
    twoYearHorizon.breakdown.renewalMonth > twoYearHorizon.breakdown.months.length,
    "two-year waiver pushes the renewal past a 24-month horizon"
  );
  assert(
    twoYearHorizon.breakdown.months.reduce((sum, row) => sum + row.fee, 0) === 0,
    "in-horizon fee cents stay zero when the renewal is past the view"
  );
  assert(twoYearHorizon.breakdown.totals.fee === 0, "ranked fee total stays zero across that horizon");
  const twoYearDeferred = E.scoreCard(twoYearsWaived, { ...base, months: 36 });
  assert(twoYearDeferred.feeDrag === waived.annualFee, "two-year waiver defers the first renewal fee to year three");
  assert(twoYearDeferred.breakdown.renewalMonth === 25, "the deferred renewal remains month 25");
  assert(
    twoYearDeferred.breakdown.months[24].fee === Math.round(waived.annualFee * 100),
    "year-three fee cents stay on month 25"
  );
  assert(
    twoYearDeferred.breakdown.totals.fee === Math.round(waived.annualFee * 100),
    "in-horizon fee total stays the single renewal the ranked net uses"
  );

  const freeCard = { ...waived, annualFee: 0 };
  assert(
    E.scoreCard(freeCard, { ...base, months: 24 }).breakdown.renewalMonth === null,
    "a zero annual fee has no renewal month"
  );
}

// Category fallbacks and tiered caps preserve current issuer terms
{
  const uobOne = db.cards.find((card) => card.id === "uob-one");
  const belowMinimum = E.scoreCard(uobOne, {
    oneOff: 0,
    monthly: 500,
    months: 12,
    optimizerMode: true,
    existingCardIds: [uobOne.id],
    asOf: "2026-08-09",
  });
  assert(belowMinimum.cashFromRate === 0, "UOB One awards no fallback cashback below its minimum");
  assert(
    !belowMinimum.warnings.some((warning) => /10 eligible purchases/i.test(warning)),
    "UOB One does not claim quarterly value or its conditions below the minimum"
  );

  const qualifyingTier = E.scoreCard(uobOne, {
    oneOff: 0,
    monthly: 1000,
    months: 12,
    optimizerMode: true,
    existingCardIds: [uobOne.id],
    asOf: "2026-08-10",
  });
  assert(
    qualifyingTier.warnings.some(
      (warning) =>
        /S\$100 quarterly cashback/i.test(warning) &&
        /10 eligible purchases/i.test(warning) &&
        /each statement month/i.test(warning) &&
        /all three months of the qualifying quarter/i.test(warning)
    ),
    "UOB One optimizer value discloses the selected tier's full quarterly conditions"
  );
  assert(
    Math.abs(qualifyingTier.cashFromRate - 400) < 0.01,
    "UOB One retains four complete S$100 quarters over the 12-month UI horizon"
  );

  const betweenTierCases = [
    [800, 240],
    [1200, 400],
    [1999, 400],
    [2500, 800],
  ];
  for (const [monthly, expectedCashback] of betweenTierCases) {
    const score = E.scoreCard(uobOne, {
      oneOff: 0,
      monthly,
      months: 12,
      optimizerMode: true,
      existingCardIds: [uobOne.id],
      asOf: "2026-08-11",
    });
    assert(
      score.cashFromRate === expectedCashback,
      `S$${monthly} monthly spend earns the selected fixed quarterly award`
    );
  }

  const twoMonthPartial = E.scoreCard(uobOne, {
    oneOff: 0,
    monthly: 1000,
    months: 2,
    optimizerMode: true,
    existingCardIds: [uobOne.id],
    asOf: "2026-08-10",
  });
  assert(twoMonthPartial.cashFromRate === 0, "an incomplete first quarter earns no modeled cashback");
  assert(
    twoMonthPartial.warnings.some((warning) => /0 of 2.*complete 3-month/i.test(warning)),
    "an incomplete first quarter is disclosed"
  );

  const fourMonthPartial = E.scoreCard(uobOne, {
    oneOff: 0,
    monthly: 1000,
    months: 4,
    optimizerMode: true,
    existingCardIds: [uobOne.id],
    asOf: "2026-08-10",
  });
  assert(
    Math.abs(fourMonthPartial.cashFromRate - 100) < 0.01,
    "a four-month horizon counts only its one complete qualifying quarter"
  );
  assert(
    fourMonthPartial.warnings.some((warning) => /3 of 4.*complete 3-month/i.test(warning)),
    "a trailing incomplete quarter is disclosed"
  );

  const invalidPeriodDirectCall = E.scoreCard(
    { ...uobOne, qualifyingPeriodMonths: 0 },
    {
      oneOff: 0,
      monthly: 1000,
      months: 2,
      optimizerMode: true,
      existingCardIds: [uobOne.id],
      asOf: "2026-08-10",
    }
  );
  assert(
    Number.isFinite(invalidPeriodDirectCall.cashFromRate),
    "an invalid direct-call qualifying period cannot poison reward math"
  );

  const invalidFixedCashbackDirectCall = E.scoreCard(
    {
      ...uobOne,
      tieredRates: uobOne.tieredRates.map((tier, index) =>
        index === 1 ? { ...tier, periodCashback: -1 } : tier
      ),
    },
    {
      oneOff: 0,
      monthly: 1200,
      months: 12,
      optimizerMode: true,
      existingCardIds: [uobOne.id],
      asOf: "2026-08-11",
    }
  );
  assert(
    invalidFixedCashbackDirectCall.cashFromRate === 0,
    "invalid direct-call fixed cashback fails closed instead of using a percentage proxy"
  );
  assert(
    invalidFixedCashbackDirectCall.warnings.some((warning) => /fixed tier cashback.*invalid/i.test(warning)),
    "invalid direct-call fixed cashback is disclosed"
  );

  const ocbc365 = db.cards.find((card) => card.id === "ocbc-365");
  const tierOne = E.scoreCard(ocbc365, {
    oneOff: 0,
    monthly: 1500,
    months: 12,
    optimizerMode: true,
    existingCardIds: [ocbc365.id],
    asOf: "2026-08-09",
  });
  const tierTwo = E.scoreCard(ocbc365, {
    oneOff: 0,
    monthly: 1600,
    months: 12,
    optimizerMode: true,
    existingCardIds: [ocbc365.id],
    asOf: "2026-08-09",
  });
  assert(tierOne.cashFromRate === 960, "OCBC 365 S$80 tier-one monthly cap is enforced");
  assert(tierTwo.cashFromRate === 1152, "OCBC 365 S$160 tier-two monthly cap is available");
}

// Zero spend flagged
{
  const r = E.recommend(db, {
    oneOff: 0,
    monthly: 0,
    months: 12,
    preferFussFree: true,
    intent: "acquire",
    asOf: "2026-07-19",
  });
  assert(r.zeroSpend === true, "zeroSpend flag");
  assert(r.primary && r.primary.net === 0, "zero spend net is 0");
}

// Hold all cards under acquire
{
  const all = db.cards.map((c) => c.id);
  const r = E.recommend(db, {
    oneOff: 3500,
    monthly: 1200,
    months: 12,
    existingCardIds: all,
    preferFussFree: true,
    amexOk: false,
    intent: "acquire",
    asOf: "2026-07-19",
  });
  assert(r.noNewCard === true, "noNewCard when all held");
  assert(r.primary.alreadyHold === true, "primary is a held card");
}

// Clamp absurd spend
{
  const s = E.scoreCard(db.cards.find((c) => c.id === "uob-absolute"), {
    oneOff: 1e20,
    monthly: -50,
    months: 12,
    existingCardIds: ["uob-absolute"],
    asOf: "2026-07-19",
  });
  assert(Number.isFinite(s.net) && s.net > 0, "clamped huge spend stays finite");
  assert(s.totalSpend <= 1e8 + 1, "spend clamped to MAX");
}

// Invalid horizons fall back to the documented 12-month default
{
  const r = E.recommend(db, {
    oneOff: 0,
    monthly: 100,
    months: -6,
    existingCardIds: db.cards.map((card) => card.id),
    asOf: "2026-07-19",
  });
  assert(r.scenario.months === 12, "negative horizon normalizes to 12 months");
  assert(r.ranked.every((card) => card.totalSpend === 1200), "normalized horizon drives spend math");
  assert(r.ranked.every((card) => card.cashFromRate >= 0), "invalid horizon cannot create negative rewards");
}

// Malformed calendar dates fail closed instead of qualifying a signup offer
{
  const card = JSON.parse(JSON.stringify(db.cards.find((c) => c.id === "ocbc-infinity")));
  card.signup.activeThrough = "2026-02-30";
  const s = E.scoreCard(card, {
    oneOff: 4000,
    monthly: 800,
    months: 12,
    existingCardIds: [],
    asOf: "2026-02-20",
  });
  assert(E.daysUntil("2026-02-30", "2026-02-20") === null, "impossible calendar date is rejected");
  assert(s.signupCash === 0, "invalid promo date yields no signup value");
  assert(s.warnings.some((w) => /could not be validated/i.test(w)), "invalid promo date is explained");
}

// Expired promo: no signup cash
{
  const s = E.scoreCard(sep30.cards.find((c) => c.id === "ocbc-infinity"), {
    oneOff: 4000,
    monthly: 800,
    months: 12,
    existingCardIds: [],
    asOf: "2026-10-01",
  });
  assert(s.signupCash === 0, "expired Infinity promo yields 0 signup");
  assert(s.warnings.some((w) => /ended/i.test(w)), "warns about ended promo window");
}

// Dated non-cash offers expire just like cash offers
{
  const absolute = sep30.cards.find((c) => c.id === "uob-absolute");
  const active = E.scoreCard(absolute, {
    oneOff: 1000,
    monthly: 0,
    months: 12,
    asOf: "2026-09-30",
  });
  const expired = E.scoreCard(absolute, {
    oneOff: 1000,
    monthly: 0,
    months: 12,
    asOf: "2026-10-01",
  });
  assert(active.notes.some((note) => /non-cash gift/i.test(note)), "active non-cash offer is disclosed");
  assert(!expired.notes.some((note) => /non-cash gift/i.test(note)), "expired non-cash offer is removed");
  assert(expired.warnings.some((warning) => /ended/i.test(warning)), "expired non-cash offer is explained");
}

function breakdownCents(score) {
  return score.breakdown.months.reduce(
    (sum, row) => sum + row.base + row.intro + row.category + row.quarterly + row.signup - row.fee,
    0
  );
}

function assertReconciled(score, msg) {
  assert(score.breakdown, `${msg} has a breakdown`);
  assert(breakdownCents(score) === score.breakdown.totals.net, `${msg} components sum to the breakdown net`);
  assert(score.breakdown.totals.net === Math.round(score.net * 100), `${msg} breakdown matches the ranked net`);
  const giftCents = Math.round((score.breakdown.giftValueEst || 0) * 100);
  assert(giftCents === 0 || !score.breakdown.months.some((row) => row.gift), `${msg} does not put the gift on a month row`);
}

// Month components reconcile to the ranked net, with gifts and excluded signup kept out.
{
  const scenario = { oneOff: 3500, monthly: 1200, months: 12, asOf: "2026-09-25" };
  for (const card of db.cards) {
    assertReconciled(E.scoreCard(card, scenario), card.id);
  }
  const ranked = E.recommend(db, scenario);
  for (const score of ranked.ranked) assertReconciled(score, `ranked ${score.card.id}`);

  const intro = E.scoreCard(db.cards.find((card) => card.id === "amex-true"), {
    oneOff: 0,
    monthly: 500,
    months: 12,
    asOf: "2026-09-25",
  });
  assertReconciled(intro, "intro window");
  assert(intro.breakdown.totals.intro === 4500, "intro effect is the extra over the base rate");
  assert(intro.breakdown.totals.base === 9000, "intro base cashback covers every month at the standard rate");
  assert(intro.breakdown.months.slice(0, 6).every((row) => row.intro > 0), "intro effect stays inside the six-month window");
  assert(intro.breakdown.months.slice(6).every((row) => row.intro === 0), "later months have no intro effect");

  const quarterly = E.scoreCard(db.cards.find((card) => card.id === "uob-one"), {
    oneOff: 0,
    monthly: 800,
    months: 12,
    optimizerMode: true,
    preferFussFree: false,
    asOf: "2026-09-25",
  });
  assertReconciled(quarterly, "quarterly award");
  assert(
    quarterly.breakdown.months.map((row) => row.quarterly).join(",") === "0,0,6000,0,0,6000,0,0,6000,0,0,6000",
    "fixed awards land on complete quarter-end months"
  );
  assert(quarterly.breakdown.giftValueEst === 0, "UOB One gift stays out when the spend hurdle is missed");

  const gifted = E.scoreCard(sep30.cards.find((card) => card.id === "uob-absolute"), {
    oneOff: 1000,
    monthly: 0,
    months: 12,
    asOf: "2026-09-30",
  });
  assertReconciled(gifted, "separate gift");
  assert(gifted.breakdown.giftValueEst === 100, "eligible non-cash gift is reported beside the net");
  assert(gifted.breakdown.totals.net === Math.round(gifted.net * 100), "gift value is not inside the ranked net");

  const longTerm = E.scoreCard(sep30.cards.find((card) => card.id === "ocbc-infinity"), {
    oneOff: 3500,
    monthly: 0,
    months: 12,
    intent: "long_term",
    weightLongTerm: true,
    asOf: "2026-09-25",
  });
  assertReconciled(longTerm, "long-term signup");
  assert(longTerm.signupCash === 180, "long-term mode still reports signup cash");
  assert(longTerm.breakdown.signupAside === 180, "long-term signup is visibly separate");
  assert(longTerm.breakdown.totals.signup === 0, "long-term signup is not a ranked-net component");
  assert(longTerm.breakdown.totals.net === Math.round(longTerm.cashFromRate * 100), "long-term net is rate cash only");

  const renewal = E.scoreCard(db.cards.find((card) => card.id === "ocbc-infinity"), {
    oneOff: 0,
    monthly: 100,
    months: 24,
    asOf: "2026-09-25",
  });
  assertReconciled(renewal, "renewal fee");
  assert(renewal.breakdown.months[12].fee === 19620, "the second-year fee lands in month 13");
  assert(renewal.breakdown.months.filter((row) => row.fee > 0).length === 1, "a 24-month waiver charges one renewal");
  assert(renewal.card.feeWaiverYears === 1, "OCBC Infinity has a one-year fee waiver");
  assert(renewal.breakdown.renewalMonth === 13, "that waiver puts the first renewal in month 13");
  assert(
    renewal.breakdown.totals.fee === 19620,
    "the ranked fee total stays the single month-13 renewal"
  );

  const simply = E.scoreCard(sep30.cards.find((card) => card.id === "sc-simply"), {
    oneOff: 0,
    monthly: 400,
    months: 12,
    asOf: "2026-09-25",
  });
  assert(simply.breakdown.months[1].signup === 10000, "a 60-day signup award waits until the second month");
  assertReconciled(simply, "signup month");
}


// Live catalog: ended September 2026 offers add no signup value, and every
// dated offer drops to zero the day after its listed end.
{
  const today = db.meta.asOf;
  const big = { oneOff: 5000, monthly: 1500, months: 12, existingCardIds: [], existingIssuers: [], asOf: today };
  for (const id of ["sc-simply", "uob-one"]) {
    const card = db.cards.find((c) => c.id === id);
    const score = E.scoreCard(card, { ...big, optimizerMode: true, preferFussFree: false });
    assert(score.signupCash === 0, `${id} ended signup ranks S$0 signup cash`);
    assert(!score.notes.some((note) => /non-cash gift/i.test(note)), `${id} ended signup shows no gift`);
  }
  const ranked = E.recommend(db, big).ranked;
  for (const id of ["sc-simply", "uob-one"]) {
    const row = ranked.find((score) => score.card.id === id);
    assert(row && row.signupCash === 0, `ranked ${id} carries S$0 signup cash`);
  }
  const ocbc365 = E.scoreCard(db.cards.find((c) => c.id === "ocbc-365"), { ...big, oneOff: 800, monthly: 0 });
  assert(ocbc365.signupCash === 365, "eligible OCBC 365 spend earns the live S$365 welcome cash");
  for (const card of db.cards.filter((c) => c.signup?.activeThrough)) {
    const [y, m, d] = card.signup.activeThrough.split("-").map(Number);
    const after = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
    const lapsed = E.scoreCard(card, { ...big, asOf: after });
    assert(lapsed.signupCash === 0, `${card.id} signup drops to S$0 after ${card.signup.activeThrough}`);
  }
}

// The November gift requires qualifying spend in both approval-month periods.

{
  const liveAbsolute = db.cards.find(card => card.id === "uob-absolute");
  const absolute = { ...liveAbsolute, signup: NOVEMBER_ABSOLUTE_SIGNUP };
  const scenario = { oneOff: 2000, monthly: 0, months: 12, asOf: "2026-11-30" };
  const qualifying = { ...scenario, oneOff: 0, monthly: 1000 };
  const lapsed = E.scoreCard(absolute, { ...qualifying, asOf: "2026-12-01" });
  assert(lapsed.breakdown.giftValueEst === 0 && lapsed.signupCash === 0, "November Samsonite gift expires after 30 November");
  const live = E.scoreCard(liveAbsolute, { ...qualifying, asOf: "2026-12-09" });
  assert(live.breakdown.giftValueEst === 0 && live.signupCash === 0, "December live Absolute offers no gift or signup cash even with qualifying November spend");
  const oneOff = E.scoreCard(absolute, scenario);
  assert(oneOff.breakdown.giftValueEst === 0, "one S$2,000 purchase cannot satisfy two UOB spend months");
  assert(oneOff.warnings.some(note => /each of 2 consecutive months/.test(note)), "UOB monthly shortfall is explained");
  assert(E.scoreCard(absolute, { ...scenario, monthly: 500 }).breakdown.giftValueEst === 0, "large first-month spend cannot cover a deficient second month");
  const eligible = E.scoreCard(absolute, qualifying);
  assert(eligible.breakdown.giftValueEst === 600 && eligible.signupCash === 0, "two qualifying UOB months disclose only the separate non-cash gift");
  assert(E.scoreCard(absolute, { ...scenario, monthly: 1000, months: 1 }).breakdown.giftValueEst === 0, "one-month horizon cannot satisfy two-month acquisition terms");
  const malformed = structuredClone(absolute);
  delete malformed.signup.spendMonths;
  assert(!E.validateCatalog({ ...db, cards: db.cards.map(card => card.id === absolute.id ? malformed : card) }).valid, "incomplete monthly signup metadata fails catalog validation");
  assert(E.scoreCard(malformed, qualifying).breakdown.giftValueEst === 0, "direct scoring fails closed for incomplete monthly signup metadata");
  const shortWindow = structuredClone(absolute);
  shortWindow.signup.windowDays = 30;
  assert(!E.validateCatalog({ ...db, cards: db.cards.map(card => card.id === absolute.id ? shortWindow : card) }).valid, "signup window must cover its required monthly periods");
  assert(E.scoreCard(shortWindow, { ...scenario, monthly: 1000 }).breakdown.giftValueEst === 0, "direct scoring rejects a window shorter than the monthly requirement");
}

// OCBC 365 revised cashback programme from 1 November 2026 (posting date), per
// https://www.ocbc.com/iwov-resources/sg/ocbc/personal/pdf/cards/tncs-governing-365-cc-cashback-programme-wef1nov26.pdf
// Frozen scenario dates keep these assertions stable across catalog rechecks.
{
  const listed = db.cards.find((card) => card.id === "ocbc-365");
  const nov = listed.rateSchedule?.[0];
  assert(E.validateCatalog(db).valid, "catalog with a dated OCBC 365 rate schedule validates");
  assert(
    nov &&
      nov.effectiveFrom === "2026-11-01" &&
      nov.termsUrl === "https://www.ocbc.com/iwov-resources/sg/ocbc/personal/pdf/cards/tncs-governing-365-cc-cashback-programme-wef1nov26.pdf",
    "OCBC 365 November terms cite OCBC's official 1 November 2026 programme T&Cs"
  );
  assert(
    nov.minMonthlySpend === 800 &&
      nov.earnCap === 160 &&
      JSON.stringify(nov.earnCapTiers) === JSON.stringify([{ minSpend: 800, cap: 160 }]),
    "OCBC 365 November terms use one S$800 tier with a S$160 cap"
  );
  assert(
    ["dining", "groceries", "transport", "petrol"].every((key) => nov.categoryRates[key] === 0.06) &&
      nov.categoryRates.watsons === 0.03 &&
      nov.flatRate === 0.0025,
    "OCBC 365 November terms pay 6% dining/groceries/land transport/petrol, 3% Watsons, 0.25% base"
  );
  assert(
    ["telco", "utilities", "streaming", "ev_charging"].every((key) => !(key in nov.categoryRates)),
    "OCBC 365 telco, utilities, streaming and EV charging fall to the 0.25% base from November"
  );

  // Rates in force on each side of the switch date.
  const oct31 = E.cardAsOf(listed, "2026-10-31");
  const nov1 = E.cardAsOf(listed, "2026-11-01");
  assert(oct31 === listed, "2026-10-31 uses the listed card object unchanged");
  assert(
    oct31.categoryRates.dining === 0.05 &&
      oct31.categoryRates.groceries === 0.03 &&
      oct31.categoryRates.utilities === 0.03 &&
      oct31.earnCap === 80 &&
      oct31.earnCapTiers.length === 2,
    "2026-10-31 keeps current OCBC 365 rates and S$80/S$160 tiers"
  );
  assert(
    nov1 !== listed &&
      nov1.ratesEffectiveFrom === "2026-11-01" &&
      nov1.categoryRates.dining === 0.06 &&
      nov1.categoryRates.groceries === 0.06 &&
      !("utilities" in nov1.categoryRates) &&
      nov1.earnCap === 160 &&
      nov1.earnCapTiers.length === 1,
    "2026-11-01 resolves the new OCBC 365 rates and single tier"
  );
  assert(
    nov1.signup.cashReward === 365 && nov1.signup.minSpend === listed.signup.minSpend && nov1.annualFee === listed.annualFee && nov1.id === listed.id,
    "dated terms resolve welcome cash while keeping eligibility, fees and identity"
  );
  assert(listed.categoryRates.dining === 0.05 && listed.earnCap === 80, "resolving a date never mutates the catalog card");
  assert(E.cardAsOf(listed, "2027-03-31").categoryRates.watsons === 0.03, "Watsons stays 3% through 31 March 2027");
  const apr = E.cardAsOf(listed, "2027-04-01");
  assert(
    !("watsons" in apr.categoryRates) && apr.earnCap === 160 && apr.minMonthlySpend === 800,
    "Watsons drops to base from 1 April 2027 while the November cap and tier carry forward"
  );
  assert(E.cardAsOf(listed, "not-a-date") === listed, "invalid dates fail closed to the listed terms");

  // Scoring: S$1,500/month in optimizer mode for a held card (no signup noise).
  const base = { oneOff: 0, months: 12, optimizerMode: true, existingCardIds: [listed.id] };
  const before = E.scoreCard(listed, { ...base, monthly: 1500, asOf: "2026-10-31" });
  const after = E.scoreCard(listed, { ...base, monthly: 1500, asOf: "2026-11-01" });
  assert(before.cashFromRate === 960, "before 2026-11-01 S$1,500/month hits the S$80 tier-one cap");
  assert(after.cashFromRate === 1080, "from 2026-11-01 S$1,500/month earns 6% under the S$160 cap");
  assert(after.card.earnCap === 160, "scored result exposes the terms in force for display");
  assert(
    E.scoreCard(listed, { ...base, monthly: 3000, asOf: "2026-11-01" }).cashFromRate === 1920,
    "from 2026-11-01 monthly cashback is capped at S$160"
  );
  const below = E.scoreCard(listed, { ...base, monthly: 700, asOf: "2026-11-01" });
  assert(
    below.cashFromRate === 21 && below.warnings.some((w) => /S\$800\/mo minimum/.test(w)),
    "from 2026-11-01 spend below S$800 earns only the 0.25% base"
  );
  const fussBefore = E.scoreCard(listed, { oneOff: 2000, monthly: 1500, months: 12, asOf: "2026-10-31" });
  const fussAfter = E.scoreCard(listed, { oneOff: 2000, monthly: 1500, months: 12, asOf: "2026-11-01" });
  assert(fussBefore.cashFromRate === fussAfter.cashFromRate, "fuss-free base-rate scoring is unchanged by the switch");

  // Before the switch, ranking and numbers match a catalog without the schedule.
  const unscheduled = structuredClone(db);
  delete unscheduled.cards.find((card) => card.id === "ocbc-365").rateSchedule;
  for (const scenario of [
    { oneOff: 3500, monthly: 1500, months: 12, optimizerMode: true, asOf: "2026-10-31" },
    { oneOff: 3500, monthly: 1200, months: 24, preferFussFree: true, asOf: "2026-10-06" },
  ]) {
    const withSchedule = E.recommend(db, scenario).ranked;
    const without = E.recommend(unscheduled, scenario).ranked;
    assert(
      JSON.stringify(withSchedule.map((r) => [r.card.id, r.net, r.score, r.cashFromRate, r.signupCash, r.warnings])) ===
        JSON.stringify(without.map((r) => [r.card.id, r.net, r.score, r.cashFromRate, r.signupCash, r.warnings])),
      `pre-switch ranking is identical on ${scenario.asOf}`
    );
  }
  assert(
    before.notes.some((note) => /rates change from 2026-11-01.*in force on 2026-10-31/.test(note)),
    "a horizon crossing 2026-11-01 discloses that current terms are applied throughout"
  );
  assert(
    !E.scoreCard(listed, { ...base, monthly: 1500, months: 3, asOf: "2026-11-01" }).notes.some((n) => /rates change/.test(n)),
    "no change notice when the next scheduled change is beyond the horizon"
  );

  // Validation fails closed on malformed schedules.
  const withSchedule = (mutate) => {
    const copy = structuredClone(db);
    mutate(copy.cards.find((card) => card.id === "ocbc-365").rateSchedule);
    return E.validateCatalog(copy);
  };
  assert(!withSchedule((rs) => { rs[0].annualFee = 0; }).valid, "schedule cannot change fields outside published earn terms");
  assert(!withSchedule((rs) => { rs[1].effectiveFrom = "2026-10-01"; }).valid, "schedule entries must be in ascending date order");
  assert(!withSchedule((rs) => { rs[0].effectiveFrom = "2026-11-31"; }).valid, "schedule dates must be real dates");
  assert(!withSchedule((rs) => { rs[0].termsUrl = "https://example.com/365.pdf"; }).valid, "schedule terms must use the issuer's official domain");
  assert(!withSchedule((rs) => { rs[0].earnCapTiers[0].cap = -1; }).valid, "schedule cap tiers are validated");
  assert(!withSchedule((rs) => { rs[0].categoryRates.dining = 6; }).valid, "schedule rates are validated");
  assert(!withSchedule((rs) => { rs.splice(0, rs.length, { effectiveFrom: "2026-11-01", termsUrl: rs[0].termsUrl }); }).valid, "schedule entries must change at least one rate field");
}

// November welcome award uses application-date boundaries independently of earn rates.
{
  const card = db.cards.find(card => card.id === "ocbc-365");
  const scenario = { oneOff: 800, monthly: 0, months: 12, existingIssuers: [] };
  for (const [asOf, expected] of [["2026-10-31", 300], ["2026-11-01", 365], ["2026-12-31", 365], ["2027-01-01", 365], ["2027-02-28", 365], ["2027-03-01", 0]]) {
    assert(E.scoreCard(card, { ...scenario, asOf }).signupCash === expected, `OCBC welcome award on ${asOf} is S$${expected}`);
  }
  assert(E.scoreCard(card, { ...scenario, asOf: "2026-11-04", existingIssuers: ["OCBC"] }).signupCash === 0, "November upsizing retains issuer exclusions");
  assert(card.signup.cashReward === 300, "dated welcome awards never mutate the catalog");
  const awardOnly = structuredClone(card);
  delete awardOnly.rateSchedule;
  assert(E.cardAsOf(awardOnly, "2026-11-04").signup.cashReward === 365, "welcome cash resolves without any earn-rate schedule");
  const invalidSchedules = [[], {}, [null], [{ effectiveFrom: "2026-11-31", cashReward: 365 }], [{ effectiveFrom: "2026-11-01", cashReward: -1 }], [{ effectiveFrom: "2027-03-01", cashReward: 365 }], [{ effectiveFrom: "2026-11-01", cashReward: 365, minSpend: 0 }], [{ effectiveFrom: "2026-11-02", cashReward: 365 }, { effectiveFrom: "2026-11-01", cashReward: 365 }]];
  for (const schedule of invalidSchedules) {
    const invalid = structuredClone(db);
    invalid.cards.find(card => card.id === "ocbc-365").signup.cashRewardSchedule = schedule;
    assert(!E.validateCatalog(invalid).valid, `malformed welcome schedule rejected: ${JSON.stringify(schedule)}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
