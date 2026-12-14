import { AlertTriangle, ShieldCheck } from "lucide-react";

const RISK_STYLES = {
  low: {
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    bar: "bg-emerald-500",
    label: "Safe / Protected",
  },
  medium: {
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    bar: "bg-amber-500",
    label: "Moderate Tier",
  },
  high: {
    badge: "bg-orange-100 text-orange-800 border-orange-200",
    bar: "bg-orange-500",
    label: "High Slab Risk",
  },
  critical: {
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    bar: "bg-rose-600",
    label: "Critical Slab Alert",
  },
};

export default function SlabGauge({ unitsConsumed, slabInfo }) {
  if (!slabInfo) return null;

  const style = RISK_STYLES[slabInfo.riskLevel] || RISK_STYLES.medium;
  const pct = Math.min(100, Math.round((unitsConsumed / 500) * 100));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {slabInfo.riskLevel === "low" ? (
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Current Tariff Slab
              </p>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                {slabInfo.provider || "LESCO"}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {slabInfo.slabLabel} · Rs {slabInfo.ratePerUnit}/kWh
            </p>
          </div>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
        >
          {style.label}
        </span>
      </div>

      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${style.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>{unitsConsumed} kWh consumed</span>
        {slabInfo.unitsToNextSlab !== null ? (
          <span>
            <strong>{slabInfo.unitsToNextSlab} units</strong> away from{" "}
            {slabInfo.nextSlabLabel} (+{slabInfo.nextSlabJumpPercent}% rate jump)
          </span>
        ) : (
          <span>Highest tariff bracket reached</span>
        )}
      </div>
    </div>
  );
}
