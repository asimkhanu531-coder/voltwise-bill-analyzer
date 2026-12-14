// Regional Pakistan DISCO progressive electricity tariff tables (indicative PKR/kWh)
const BASE_WAPDA_RESIDENTIAL = [
  { max: 100, label: "1–100 Units (Protected)", rate: 13.5, isProtected: true },
  { max: 200, label: "101–200 Units (Protected)", rate: 18.5, isProtected: true },
  { max: 300, label: "201–300 Units (Unprotected)", rate: 34.0, isProtected: false },
  { max: 400, label: "301–400 Units", rate: 41.0, isProtected: false },
  { max: 500, label: "401–500 Units", rate: 46.5, isProtected: false },
  { max: 700, label: "501–700 Units", rate: 51.0, isProtected: false },
  { max: Infinity, label: "700+ Units (Peak Tier)", rate: 58.0, isProtected: false },
];

const BASE_WAPDA_COMMERCIAL = [
  { max: 300, label: "1–300 Units (Commercial Base)", rate: 45.0, isProtected: false },
  { max: 700, label: "301–700 Units (Commercial Mid)", rate: 54.0, isProtected: false },
  { max: Infinity, label: "700+ Units (Commercial High)", rate: 63.0, isProtected: false },
];

export const DISCO_PROVIDERS = [
  { id: "LESCO", name: "LESCO (Lahore)" },
  { id: "IESCO", name: "IESCO (Islamabad)" },
  { id: "MEPCO", name: "MEPCO (Multan)" },
  { id: "K-Electric", name: "K-Electric (Karachi)" },
  { id: "GEPCO", name: "GEPCO (Gujranwala)" },
  { id: "FESCO", name: "FESCO (Faisalabad)" },
  { id: "PESCO", name: "PESCO (Peshawar)" },
  { id: "HESCO", name: "HESCO (Hyderabad)" },
];

export const DISCO_TARIFFS = {
  LESCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL,
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  IESCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL.map((s) => ({
      ...s,
      rate: Number((s.rate * 0.98).toFixed(2)),
    })),
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  MEPCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL,
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  GEPCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL,
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  FESCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL,
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  PESCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL.map((s) => ({
      ...s,
      rate: Number((s.rate * 1.02).toFixed(2)),
    })),
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  HESCO: {
    fixedCharge: 200,
    residential: BASE_WAPDA_RESIDENTIAL.map((s) => ({
      ...s,
      rate: Number((s.rate * 1.03).toFixed(2)),
    })),
    commercial: BASE_WAPDA_COMMERCIAL,
  },
  "K-Electric": {
    fixedCharge: 350,
    residential: [
      { max: 100, label: "1–100 Units (Protected)", rate: 14.5, isProtected: true },
      { max: 200, label: "101–200 Units (Protected)", rate: 20.0, isProtected: true },
      { max: 300, label: "201–300 Units (Unprotected)", rate: 36.5, isProtected: false },
      { max: 400, label: "301–400 Units", rate: 43.0, isProtected: false },
      { max: 500, label: "401–500 Units", rate: 48.5, isProtected: false },
      { max: 700, label: "501–700 Units", rate: 53.5, isProtected: false },
      { max: Infinity, label: "700+ Units (Peak Tier)", rate: 61.0, isProtected: false },
    ],
    commercial: [
      { max: 300, label: "1–300 Units (Commercial Base)", rate: 48.0, isProtected: false },
      { max: 700, label: "301–700 Units (Commercial Mid)", rate: 57.0, isProtected: false },
      { max: Infinity, label: "700+ Units (Commercial High)", rate: 66.0, isProtected: false },
    ],
  },
};

// Backward-compatible default exports
export const RESIDENTIAL_SLABS = DISCO_TARIFFS.LESCO.residential;
export const COMMERCIAL_SLABS = DISCO_TARIFFS.LESCO.commercial;

/**
 * Normalize legacy or partial provider strings (e.g. "LESCO / WAPDA") to a valid DISCO key.
 */
export function normalizeProvider(provider) {
  if (!provider || typeof provider !== "string") return "LESCO";
  const upper = provider.trim().toUpperCase();
  if (upper.includes("K-ELECTRIC") || upper.includes("KELECTRIC") || upper === "KE") {
    return "K-Electric";
  }
  const match = DISCO_PROVIDERS.find((p) => upper.includes(p.id.toUpperCase()));
  return match ? match.id : "LESCO";
}

function estimateEnergyCost(units, slabs) {
  let remaining = units;
  let prevMax = 0;
  let energyCost = 0;

  for (const slab of slabs) {
    if (remaining <= 0) break;
    const span = slab.max === Infinity ? remaining : slab.max - prevMax;
    const unitsInSlab = Math.min(remaining, span);
    energyCost += unitsInSlab * slab.rate;
    remaining -= unitsInSlab;
    prevMax = slab.max;
  }

  return energyCost;
}

/**
 * Compute deterministic tariff slab metadata, indicative monthly bill estimate,
 * proximity to the next expensive slab, and month-over-month percentage change.
 */
export function calculateSlabInfo(
  unitsConsumed,
  meterType = "residential",
  previousUnits = null,
  provider = "LESCO"
) {
  const units = Math.max(0, Number(unitsConsumed) || 0);
  const normalizedProvider = normalizeProvider(provider);
  const tariff = DISCO_TARIFFS[normalizedProvider] || DISCO_TARIFFS.LESCO;
  const slabs = meterType === "commercial" ? tariff.commercial : tariff.residential;

  let currentIdx = slabs.findIndex((s) => units <= s.max);
  if (currentIdx === -1) currentIdx = slabs.length - 1;

  const currentSlab = slabs[currentIdx];
  const nextSlab = currentIdx < slabs.length - 1 ? slabs[currentIdx + 1] : null;

  const unitsToNextSlab =
    nextSlab && currentSlab.max !== Infinity
      ? Math.max(0, currentSlab.max - units)
      : null;

  const nextSlabJumpPercent = nextSlab
    ? Math.round(((nextSlab.rate - currentSlab.rate) / currentSlab.rate) * 100)
    : 0;

  let riskLevel = "low";
  if (unitsToNextSlab !== null && unitsToNextSlab <= 25 && nextSlabJumpPercent >= 25) {
    riskLevel = "critical";
  } else if (unitsToNextSlab !== null && unitsToNextSlab <= 40) {
    riskLevel = "high";
  } else if (!currentSlab.isProtected && currentIdx >= 3) {
    riskLevel = "high";
  } else if (!currentSlab.isProtected) {
    riskLevel = "medium";
  }

  let monthOverMonthChangePct = null;
  if (typeof previousUnits === "number" && previousUnits > 0) {
    monthOverMonthChangePct = Math.round(
      ((units - previousUnits) / previousUnits) * 100
    );
  }

  const energyCost = estimateEnergyCost(units, slabs);
  const estimatedMonthlyBill =
    units > 0
      ? Math.round((energyCost + tariff.fixedCharge) * 1.18)
      : 0;

  return {
    provider: normalizedProvider,
    slabLabel: currentSlab.label,
    ratePerUnit: currentSlab.rate,
    riskLevel,
    unitsToNextSlab,
    nextSlabLabel: nextSlab ? nextSlab.label : null,
    nextSlabJumpPercent,
    isProtectedCategory: currentSlab.isProtected,
    monthOverMonthChangePct,
    estimatedMonthlyBill,
  };
}

/**
 * Calculate mid-month consumption burn rate and projected 30-day units
 * from previous and current meter readings.
 */
export function calculateMidMonthProjection({
  previousReading,
  currentReading,
  daysElapsed,
  cycleDays = 30,
}) {
  const prev = Number(previousReading);
  const curr = Number(currentReading);
  const days = Math.min(31, Math.max(1, Number(daysElapsed) || 1));

  if (!Number.isFinite(prev) || !Number.isFinite(curr) || curr < prev) {
    throw new Error("Current reading must be greater than or equal to previous reading.");
  }

  const unitsUsedSoFar = Math.round((curr - prev) * 10) / 10;
  const dailyAverage = Math.round((unitsUsedSoFar / days) * 10) / 10;
  const projectedMonthlyUnits = Math.round((unitsUsedSoFar / days) * cycleDays);
  const daysRemaining = Math.max(0, cycleDays - days);

  return {
    previousReading: prev,
    currentReading: curr,
    daysElapsed: days,
    cycleDays,
    daysRemaining,
    unitsUsedSoFar,
    dailyAverage,
    projectedMonthlyUnits,
  };
}
