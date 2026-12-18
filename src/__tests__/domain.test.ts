import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  acresToHectares,
  applyConfirmedRentalToCostLines,
  calculateBudget,
  computeMedianPaise,
  enumerateLocalDates,
  evaluateCropForField,
  evaluateRentalEligibility,
  formatINR,
  generateFourScenarios,
  hectaresToAcres,
  isValidMaharashtraCoord,
  normalizeArea,
  paiseToRupees,
  revertCancelledRentalInCostLines,
  rupeesToPaise,
  type BenchmarkQuote,
  type CostLine,
  type CropRule,
  type FieldProfileInput,
  type RentalChargeBreakdown,
  type SoilEvidenceItem,
  BookingActionSchema,
  BookingStateSchema,
  CompareCropsSchema,
  CostLineSchema,
  CreateBookingSchema,
  CreateFieldSchema,
  CreatePlanSchema,
  CreateSoilTestSchema,
  LocaleSchema,
  PaymentAckSchema,
  ResolveLocationSchema,
  RoleSchema,
  UpdateFieldSchema,
} from "../domain/index";

describe("Frontend domain units and currency", () => {
  it("converts and normalizes areas with validation", () => {
    assert.equal(acresToHectares(2), 0.8094);
    assert.equal(acresToHectares(0.8094), 0.3276);
    assert.equal(hectaresToAcres(0.8094), 2.0001);
    assert.equal(hectaresToAcres(1), 2.4711);
    assert.deepEqual(normalizeArea(2, "acre"), { acres: 2, hectares: 0.8094 });
    assert.deepEqual(normalizeArea(0.8094, "ha"), { acres: 2.0001, hectares: 0.8094 });
    assert.throws(() => acresToHectares(0), /must be positive/);
    assert.throws(() => hectaresToAcres(-1), /must be positive/);
    assert.throws(() => normalizeArea(0, "ha"), /greater than zero/);
  });

  it("converts paise/rupees and formats Indian currency", () => {
    assert.equal(rupeesToPaise(12.345), 1235);
    assert.equal(paiseToRupees(1235), 12.35);
    assert.throws(() => rupeesToPaise(Number.NaN), /must be finite/);
    assert.equal(formatINR(3000000), "₹30,000");
    assert.equal(formatINR(-440000), "-₹4,400");
    assert.equal(formatINR(123456789), "₹12,34,567.89");
    assert.equal(formatINR(123400, { showDecimals: false }), "₹1,234");
  });

  it("enumerates half-open dates and validates coordinates", () => {
    assert.deepEqual(enumerateLocalDates("2026-12-12", "2026-12-15"), ["2026-12-12", "2026-12-13", "2026-12-14"]);
    assert.throws(() => enumerateLocalDates("2026-12-15", "2026-12-15"), /Invalid half-open/);
    assert.equal(isValidMaharashtraCoord(19.95, 75.3), true);
    assert.equal(isValidMaharashtraCoord(75.3, 19.95), false);
  });
});

describe("Frontend domain budget calculations", () => {
  const baseLines: CostLine[] = [
    { id: "seed", category: "seed", label: "Seed", amountPaise: 420000, active: true },
    { id: "labour", category: "labour", label: "Labour", amountPaise: 1450000, active: true },
    { id: "inputs", category: "inputs", label: "Inputs", amountPaise: 680000, active: true },
    { id: "transport", category: "transport", label: "Transport", amountPaise: 420000, active: true },
    { id: "pipe_est", category: "equipment_estimate", label: "Pipe estimate", amountPaise: 50000, active: true },
  ];

  it("computes the Meera budget, replacement, saved amount and scenarios", () => {
    assert.equal(calculateBudget({
      areaAcres: 2, areaHectares: 0.8094, expectedSaleableQuintals: 20,
      expectedPricePerQuintalPaise: 200000, costLines: baseLines,
    }).totalCostPaise, 3020000);

    const { updatedLines, savedPaise } = applyConfirmedRentalToCostLines(baseLines, {
      bookingId: "b1", label: "Pipe rental", rentalTotalPaise: 30000, replaceLineId: "pipe_est",
    });
    assert.equal(savedPaise, 20000);
    assert.equal(updatedLines.find((l) => l.id === "pipe_est")?.active, false);
    assert.equal(updatedLines.find((l) => l.linkedBookingId === "b1")?.category, "equipment_rental");

    const repeat = applyConfirmedRentalToCostLines(updatedLines, {
      bookingId: "b1", label: "Pipe rental", rentalTotalPaise: 30000, replaceLineId: "pipe_est",
    });
    assert.equal(repeat.savedPaise, 0);
    assert.equal(repeat.updatedLines.length, updatedLines.length);

    const scenarios = generateFourScenarios({
      areaAcres: 2, areaHectares: 0.8094, expectedSaleableQuintals: 20,
      expectedPricePerQuintalPaise: 200000, costLines: updatedLines,
    });
    assert.equal(scenarios.base.totalCostPaise, 3000000);
    assert.equal(scenarios.base.netPaise, 1000000);
    assert.equal(scenarios.base.netPerAcrePaise, 500000);
    assert.equal(scenarios.base.breakEvenPerQuintalPaise, 150000);
    assert.equal(scenarios.priceDrop20.netPaise, 200000);
    assert.equal(scenarios.yieldDrop20.breakEvenPerQuintalPaise, 187500);
    assert.equal(scenarios.bothDrop20.netPaise, -440000);
    assert.equal(scenarios.bothDrop20.isLoss, true);

    const reverted = revertCancelledRentalInCostLines(updatedLines, "b1");
    assert.equal(reverted.find((l) => l.id === "pipe_est")?.active, true);
    assert.equal(reverted.some((l) => l.linkedBookingId === "b1"), false);
    assert.deepEqual(revertCancelledRentalInCostLines(reverted, "missing"), reverted);
  });

  it("handles zero harvest, zero cost, actual vs projected and validation errors", () => {
    const zero = calculateBudget({
      areaAcres: 1, areaHectares: 0.4047, expectedSaleableQuintals: 0,
      expectedPricePerQuintalPaise: 0, costLines: [],
    });
    assert.equal(zero.breakEvenQuintals, 0);
    assert.equal(zero.breakEvenPerQuintalPaise, 0);
    assert.equal(zero.roiPct, null);
    assert.equal(zero.isLoss, false);

    const loss = calculateBudget({
      areaAcres: 2, areaHectares: 0.8094, expectedSaleableQuintals: 0,
      expectedPricePerQuintalPaise: 200000,
      costLines: [{ id: "seed", category: "seed", label: "Seed", amountPaise: 1000, active: true }],
    });
    assert.equal(loss.isLoss, true);
    assert.equal(loss.breakEvenPerQuintalPaise, null);

    const split = calculateBudget({
      areaAcres: 2, areaHectares: 0.8094, expectedSaleableQuintals: 20,
      expectedPricePerQuintalPaise: 200000,
      costLines: [
        { id: "seed", category: "seed", label: "Seed", amountPaise: 500000, active: true },
        { id: "rent", category: "equipment_rental", label: "Rent", amountPaise: 30000, active: true, isActual: true },
        { id: "off", category: "other", label: "Off", amountPaise: 999, active: false },
      ],
    });
    assert.equal(split.actualCostPaise, 30000);
    assert.equal(split.projectedCostPaise, 500000);
    assert.equal(split.breakEvenQuintals, 2.65);
    assert.equal(split.activeCostLinesCount, 2);
    assert.equal(split.omittedCostLinesCount, 1);

    assert.throws(() => calculateBudget({
      areaAcres: 0, areaHectares: 0, expectedSaleableQuintals: 1,
      expectedPricePerQuintalPaise: 1, costLines: [],
    }), /Area must be positive/);
    assert.throws(() => calculateBudget({
      areaAcres: 1, areaHectares: 0.4, expectedSaleableQuintals: 1,
      expectedPricePerQuintalPaise: 1,
      costLines: [{ id: "x", category: "other", label: "Bad", amountPaise: -5, active: true }],
    }), /cannot be negative/);
  });
});

describe("Frontend domain crop rules", () => {
  const rule: CropRule = {
    ruleKey: "aur_rice", version: "1.0.0", districtCode: "MH-AUR", cropId: "rice",
    cropName: { en: "Rice", hi: "धान", mr: "भात" }, season: "kharif", waterRequirement: "high",
    allowedWaterReliability: ["reliable"], disallowedWaterReliability: ["rainfed_only"],
    allowedDrainage: ["moderate", "well_drained"], disallowedDrainage: ["waterlogging_prone"],
    phRange: { min: 5.5, max: 7.5 }, requiresWaterKnown: true, requiresDrainageKnown: true,
    requiresSoilPh: true, sourceAttribution: "Demo", reviewedBy: "Dr. K", validUntil: "2027-03-31",
    careGuidance: { fertilizerNote: "Use SHC", pestReferral: "KVK" },
  };
  const base: FieldProfileInput = {
    id: "f1", districtCode: "MH-AUR", season: "kharif", waterSource: "Borewell",
    waterReliability: "reliable", drainage: "moderate", areaAcres: 2, areaHectares: 0.8094,
  };
  const labPh = (value: number): SoilEvidenceItem => ({
    id: "ph", property: "ph_water", value, unit: "pH", depthCm: [0, 15],
    sourceKind: "field_report", sourceName: "KVK Lab", observedAt: "2026-12-01", confirmedByFarmer: true,
  });
  const mapPh = (value: number): SoilEvidenceItem => ({
    id: "map", property: "ph_water", value, unit: "pH", depthCm: [0, 5],
    sourceKind: "map_estimate", sourceName: "SoilGrids", observedAt: "2026-12-01", confirmedByFarmer: false,
  });

  it("evaluates all five suitability decision statuses", () => {
    assert.equal(evaluateCropForField({ ...base, season: "rabi" }, [labPh(6.8)], [rule], "rice").status, "OUT_OF_SCOPE");
    assert.equal(evaluateCropForField({ ...base, waterReliability: "rainfed_only" }, [labPh(6.8)], [rule], "rice").status, "UNSUITABLE_UNDER_CURRENT_PLAN");
    const needs = evaluateCropForField({ ...base, waterReliability: "unknown" }, [], [rule], "rice");
    assert.equal(needs.status, "NEEDS_INFO");
    assert.ok(needs.missingInputs.includes("water_reliability"));
    assert.ok(needs.missingInputs.includes("soil_ph"));
    const conditional = evaluateCropForField(base, [mapPh(7.0)], [rule], "rice");
    assert.equal(conditional.status, "CONDITIONAL");
    assert.equal(conditional.suitabilityLabel, "Conditionally suitable");
    const suitable = evaluateCropForField(base, [labPh(6.8)], [rule], "rice");
    assert.equal(suitable.status, "SUITABLE");
    assert.equal(suitable.suitabilityLabel, "Highly suitable");
    assert.equal(suitable.dataConfidence, "high");
    assert.equal(suitable.sowingWindow, "June–July");
    assert.equal(suitable.durationDays, "120–135 days");
    assert.equal(suitable.recommendedVariety, "Indrayani / Phule Samruddhi");
  });

  it("flags map conflicts, drainage problems and lab pH blockers", () => {
    const mapConflict = evaluateCropForField(base, [mapPh(8.2)], [rule], "rice");
    assert.equal(mapConflict.status, "NEEDS_INFO");
    assert.ok(mapConflict.missingInputs.includes("soil_ph_confirmation"));
    assert.ok(mapConflict.reasons.some((r) => r.code === "PH_MAP_CONFLICT"));

    const waterlogged = evaluateCropForField({ ...base, drainage: "waterlogging_prone" }, [labPh(6.8)], [rule], "rice");
    assert.equal(waterlogged.status, "UNSUITABLE_UNDER_CURRENT_PLAN");
    assert.ok(waterlogged.reasons.some((r) => r.code === "DRAINAGE_UNSUITABLE"));

    const labBad = evaluateCropForField(base, [labPh(8.4)], [rule], "rice");
    assert.equal(labBad.status, "UNSUITABLE_UNDER_CURRENT_PLAN");
    assert.ok(labBad.reasons.some((r) => r.code === "PH_OUT_OF_RANGE"));
  });
});

describe("Frontend domain rental eligibility", () => {
  const charges: RentalChargeBreakdown = {
    baseRatePaise: 25000, chargeableUnits: 1, deliveryPaise: 5000, returnPaise: 0,
    fuelPaise: 0, operatorPaise: 0, mandatoryFeesPaise: 0, applicableTaxesPaise: 0,
    refundableDepositPaise: 50000, allCostsKnown: true,
  };
  const now = new Date("2026-12-10T10:00:00Z");
  const quote = (id: string, totalPaise: number, overrides: Partial<BenchmarkQuote> = {}): BenchmarkQuote => ({
    id, supplierName: id, isOwnerSelfQuote: false, totalPaise,
    observedAt: "2026-12-01T10:00:00Z", verifiedByReviewer: true, ...overrides,
  });

  it("accepts a valid discounted offer and computes savings and cash due", () => {
    assert.equal(computeMedianPaise([]), null);
    assert.equal(computeMedianPaise([45000, 50000, 55000]), 50000);
    assert.equal(computeMedianPaise([10, 20]), 15);
    const res = evaluateRentalEligibility(charges, [
      quote("a", 45000), quote("b", 50000), quote("c", 55000),
    ], { now });
    assert.equal(res.eligible, true);
    assert.equal(res.referencePaise, 50000);
    assert.equal(res.totalPaise, 30000);
    assert.equal(res.savingPaise, 20000);
    assert.equal(res.savingPct, 40);
    assert.equal(res.cashDuePaise, 80000);
    assert.match(res.explanation, /40%/);
  });

  it("rejects matches, missing costs, self-only, stale and insufficient quotes", () => {
    const quotes = [quote("a", 45000), quote("b", 50000), quote("c", 55000)];
    const notLower = evaluateRentalEligibility({ ...charges, deliveryPaise: 25000 }, quotes, { now });
    assert.equal(notLower.eligible, false);
    assert.ok(notLower.failureReasons.includes("NOT_STRICTLY_LOWER"));

    const missingCosts = evaluateRentalEligibility({ ...charges, allCostsKnown: false }, quotes, { now });
    assert.ok(missingCosts.failureReasons.includes("MISSING_COSTS"));

    const selfOnly = evaluateRentalEligibility(charges, [
      quote("self", 10000, { isOwnerSelfQuote: true }),
      quote("a", 45000), quote("b", 50000),
    ], { now });
    assert.equal(selfOnly.eligible, false);
    assert.ok(selfOnly.failureReasons.includes("SELF_SUPPLIED_QUOTE"));
    assert.ok(selfOnly.failureReasons.includes("INSUFFICIENT_QUOTES"));

    const stale = evaluateRentalEligibility(charges, [
      quote("old", 45000, { observedAt: "2026-10-01T10:00:00Z" }),
      quote("b", 50000), quote("c", 55000),
    ], { now });
    assert.equal(stale.eligible, false);
    assert.ok(stale.failureReasons.includes("STALE_EVIDENCE"));

    const unverified = evaluateRentalEligibility(charges, [
      quote("a", 45000, { verifiedByReviewer: false }), quote("b", 50000), quote("c", 55000),
    ], { now });
    assert.equal(unverified.quoteCount, 2);
    assert.ok(unverified.failureReasons.includes("INSUFFICIENT_QUOTES"));
  });
});

describe("Frontend domain request schemas", () => {
  it("validates representative payloads and rejects invalid ones", () => {
    assert.equal(CreateFieldSchema.safeParse({
      name: "Plot", villageCode: "548101", area: 2, areaUnit: "acre", season: "kharif",
      waterSource: "Borewell", waterReliability: "unknown", drainage: "moderate",
    }).success, true);
    assert.equal(CreateFieldSchema.safeParse({
      name: "Plot", villageCode: "548101", area: -2, areaUnit: "acre", season: "kharif",
      waterSource: "Borewell", waterReliability: "unknown", drainage: "moderate",
    }).success, false);
    assert.equal(UpdateFieldSchema.safeParse({ version: 1, plannedCrop: null }).success, true);
    assert.equal(ResolveLocationSchema.safeParse({ lat: 91, lon: 75.3, mode: "pin" }).success, false);
    assert.equal(CreateSoilTestSchema.safeParse({
      property: "ph_water", value: 7, unit: "pH", depthCm: [0, 15], testDate: "2026-12-01", labName: "KVK",
    }).success, true);
    assert.equal(CreateSoilTestSchema.safeParse({
      property: "ph_water", value: 7, unit: "pH", depthCm: [0, 15], testDate: "01-12-2026", labName: "KVK",
    }).success, false);
    assert.equal(CompareCropsSchema.safeParse({ fieldId: "f", season: "kharif", cropIds: [] }).success, false);
    assert.equal(CompareCropsSchema.safeParse({ fieldId: "f", season: "kharif", cropIds: ["a", "b", "c", "d"] }).success, false);
    assert.equal(CostLineSchema.safeParse({ id: "s", category: "seed", label: "Seed", amountPaise: -1, active: true }).success, false);
    assert.equal(CreatePlanSchema.safeParse({
      fieldId: "f", cropId: "rice", name: "Plan", expectedSaleableQuintals: 1,
      expectedPricePerQuintalPaise: 100, costLines: [],
    }).success, true);
    assert.equal(CreateBookingSchema.safeParse({ quoteId: "q", termsVersion: 1, consentAccepted: false }).success, false);
    assert.equal(BookingActionSchema.safeParse({ action: "accept", expectedVersion: 1 }).success, true);
    assert.equal(LocaleSchema.safeParse("en-IN").success, true);
    assert.equal(RoleSchema.safeParse("admin").success, true);
    assert.equal(BookingStateSchema.safeParse("DISPUTED").success, true);
    assert.equal(PaymentAckSchema.safeParse("unreported").success, true);
  });
});
