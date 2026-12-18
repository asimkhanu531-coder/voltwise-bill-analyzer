import { AlertTriangle, ShieldCheck } from "lucide-react";

const RISK_STYLES = {
  low: {
    badge: "bg-[#f1f0ee] text-[#111111] border-[#e6e5e2]",
    bar: "bg-[#0a0a0a]",
    label: "Safe / Protected",
  },
  medium: {
    badge: "bg-[#fdf4ee] text-[#97501f] border-[#fae5d3]",
    bar: "bg-[#cf8047]",
    label: "Moderate Tier",
  },
  high: {
    badge: "bg-[#fae5d3] text-[#97501f] border-[#cf8047]",
    bar: "bg-[#b15f2c]",
    label: "High Slab Risk",
  },
  critical: {
    badge: "bg-[#0a0a0a] text-[#cf8047] border-[#0a0a0a]",
    bar: "bg-[#b15f2c]",
    label: "Critical Slab Alert",
  },
};

export default function SlabGauge({ unitsConsumed, slabInfo }) {
  if (!slabInfo) return null;

  const style = RISK_STYLES[slabInfo.riskLevel] || RISK_STYLES.medium;
  const pct = Math.min(100, Math.round((unitsConsumed / 500) * 100));

  return (
    <div className="rounded-[1.25rem] border border-[#e6e5e2] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {slabInfo.riskLevel === "low" ? (
            <ShieldCheck className="h-5 w-5 text-[#111111]" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-[#b15f2c]" />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
                Current Tariff Slab
              </p>
              <span className="rounded-full bg-[#f1f0ee] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#111111]">
                {slabInfo.provider || "LESCO"}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#111111]">
              {slabInfo.slabLabel} &middot; Rs {slabInfo.ratePerUnit}/kWh
            </p>
          </div>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${style.badge}`}
        >
          {style.label}
        </span>
      </div>

      <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#f1f0ee]">
        <div
          className={`h-full rounded-full transition-all ${style.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#111111]/70">
        <span>{unitsConsumed} kWh consumed</span>
        {slabInfo.unitsToNextSlab !== null ? (
          <span>
            <strong className="text-[#111111]">{slabInfo.unitsToNextSlab} units</strong>{" "}
            away from {slabInfo.nextSlabLabel} (+{slabInfo.nextSlabJumpPercent}% rate jump)
          </span>
        ) : (
          <span>Highest tariff bracket reached</span>
        )}
      </div>
    </div>
  );
}
