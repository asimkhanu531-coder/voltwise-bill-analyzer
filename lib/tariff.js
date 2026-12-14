// Progressive electricity tariff slabs (indicative residential & commercial slabs in PKR/kWh)
export const RESIDENTIAL_SLABS = [
  { max: 100, label: "1–100 Units (Protected)", rate: 13.5, isProtected: true },
  { max: 200, label: "101–200 Units (Protected)", rate: 18.5, isProtected: true },
  { max: 300, label: "201–300 Units (Unprotected)", rate: 34.0, isProtected: false },
  { max: 400, label: "301–400 Units", rate: 41.0, isProtected: false },
  { max: 500, label: "401–500 Units", rate: 46.5, isProtected: false },
  { max: 700, label: "501–700 Units", rate: 51.0, isProtected: false },
  { max: Infinity, label: "700+ Units (Peak Tier)", rate: 58.0, isProtected: false },
];

export const COMMERCIAL_SLABS = [
  { max: 300, label: "1–300 Units (Commercial Base)", rate: 45.0, isProtected: false },
  { max: 700, label: "301–700 Units (Commercial Mid)", rate: 54.0, isProtected: false },
  { max: Infinity, label: "700+ Units (Commercial High)", rate: 63.0, isProtected: false },
];

/**
 * Compute deterministic tariff slab metadata, proximity to the next expensive slab,
 * and month-over-month percentage change.
 */
export function calculateSlabInfo(
  unitsConsumed,
  meterType = "residential",
  previousUnits = null
) {
  const units = Math.max(0, Number(unitsConsumed) || 0);
  const slabs = meterType === "commercial" ? COMMERCIAL_SLABS : RESIDENTIAL_SLABS;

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

  return {
    slabLabel: currentSlab.label,
    ratePerUnit: currentSlab.rate,
    riskLevel,
    unitsToNextSlab,
    nextSlabLabel: nextSlab ? nextSlab.label : null,
    nextSlabJumpPercent,
    isProtectedCategory: currentSlab.isProtected,
    monthOverMonthChangePct,
  };
}
