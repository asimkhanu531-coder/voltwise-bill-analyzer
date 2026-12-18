"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  ErrorBanner,
  SuccessBanner,
  LoadingState,
  EmptyState,
} from "@/components/StatusBanner";
import { Plus, Trash2, Gauge } from "lucide-react";
import { DISCO_PROVIDERS, normalizeProvider } from "@/lib/tariff";

export default function MetersPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [meters, setMeters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create form
  const [label, setLabel] = useState("");
  const [meterType, setMeterType] = useState("residential");
  const [provider, setProvider] = useState("LESCO");
  const [sanctionedLoadKw, setSanctionedLoadKw] = useState("2");
  const [appliancesText, setAppliancesText] = useState(
    "1.5 Ton Inverter AC, Refrigerator, Water Pump, Iron"
  );
  const [creating, setCreating] = useState(false);

  async function loadMeters() {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me");
      if (meRes.status === 401) {
        router.push("/login");
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      const res = await fetch("/api/meters");
      const data = await res.json();
      setMeters(data.meters || []);
    } catch {
      setError("Failed to load meters.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMeters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      const appliances = appliancesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/meters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          meterType,
          provider,
          sanctionedLoadKw: Number(sanctionedLoadKw),
          appliances,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create meter");
      setMeters((prev) => [data.meter, ...prev]);
      setLabel("");
      setSuccess("Meter added successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(meterId) {
    if (!confirm("Delete this meter and all its associated bill history?")) {
      return;
    }
    setError("");
    const res = await fetch(`/api/meters/${meterId}`, { method: "DELETE" });
    if (res.ok) {
      setMeters((prev) => prev.filter((m) => m._id !== meterId));
      setSuccess("Meter deleted.");
    } else {
      setError("Failed to delete meter.");
    }
  }

  async function handleProviderChange(meterId, newProvider) {
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/meters/${meterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: newProvider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update provider");
      setMeters((prev) =>
        prev.map((m) => (m._id === meterId ? data.meter : m))
      );
      setSuccess(`Updated DISCO provider to ${newProvider}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="shell px-5 py-10 sm:px-8">
        <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
          <span>Regional Tariffs</span>
        </div>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
          Meters &amp; Households
        </h1>
        <p className="mt-1 text-sm text-[#8d8d8d]">
          Manage home or shop meters, DISCO tariff regions, and appliances so AI
          advice fits your exact setup.
        </p>

        <div className="mt-4 space-y-3">
          <ErrorBanner message={error} />
          <SuccessBanner message={success} />
        </div>

        {/* Add Meter Form */}
        <form
          onSubmit={handleCreate}
          className="mt-6 rounded-[2rem] border border-[#e6e5e2] bg-white p-6 shadow-sm sm:p-7"
        >
          <h2 className="text-base font-semibold text-[#111111]">
            Add a New Meter
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                Label
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Upstairs Portion"
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                Type
              </label>
              <select
                value={meterType}
                onChange={(e) => setMeterType(e.target.value)}
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial / Shop</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                DISCO / Provider
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
              >
                {DISCO_PROVIDERS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                Sanctioned Load (kW)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={sanctionedLoadKw}
                onChange={(e) => setSanctionedLoadKw(e.target.value)}
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
              Key Appliances (comma-separated)
            </label>
            <input
              type="text"
              value={appliancesText}
              onChange={(e) => setAppliancesText(e.target.value)}
              className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#111111]/85 disabled:opacity-60"
          >
            <Plus className="h-4 w-4 text-[#cf8047]" />
            {creating ? "Adding..." : "Add Meter"}
          </button>
        </form>

        {/* Meter List */}
        <div className="mt-6">
          {loading ? (
            <LoadingState label="Loading your meters..." />
          ) : meters.length === 0 ? (
            <EmptyState
              title="No meters yet"
              description="Add your first electricity meter above to start tracking bills."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {meters.map((m) => (
                <div
                  key={m._id}
                  className="flex flex-col justify-between rounded-[1.5rem] border border-[#e6e5e2] bg-white p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Gauge className="h-5 w-5 text-[#b15f2c]" />
                        <h3 className="font-semibold text-[#111111]">
                          {m.label}
                        </h3>
                      </div>
                      <button
                        onClick={() => handleDelete(m._id)}
                        aria-label={`Delete ${m.label}`}
                        className="rounded-full p-1.5 text-[#8d8d8d] transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs capitalize text-[#8d8d8d]">
                        {m.meterType} &middot; {m.sanctionedLoadKw} kW
                      </p>
                      <select
                        aria-label={`Change DISCO provider for ${m.label}`}
                        value={normalizeProvider(m.provider)}
                        onChange={(e) =>
                          handleProviderChange(m._id, e.target.value)
                        }
                        className="rounded-full border border-[#e6e5e2] bg-[#f1f0ee] px-3 py-1 text-xs font-medium text-[#111111]"
                      >
                        {DISCO_PROVIDERS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {m.appliances?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.appliances.map((a, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border border-[#e6e5e2] bg-[#f1f0ee]/60 px-3 py-0.5 text-xs text-[#111111]/80"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
