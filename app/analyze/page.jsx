"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SlabGauge from "@/components/SlabGauge";
import { ErrorBanner, LoadingState } from "@/components/StatusBanner";
import { compressImageFile } from "@/lib/imageCompression";
import {
  calculateMidMonthProjection,
  calculateSlabInfo,
  normalizeProvider,
} from "@/lib/tariff";
import { Camera, FileText, Gauge, Loader2, Sparkles } from "lucide-react";

export default function AnalyzeBillPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [meters, setMeters] = useState([]);
  const [meterId, setMeterId] = useState("");
  const [inputMode, setInputMode] = useState("image");
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const [manualUnits, setManualUnits] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [billingMonth, setBillingMonth] = useState("");

  // Mid-month calculator inputs
  const [previousReading, setPreviousReading] = useState("");
  const [currentReading, setCurrentReading] = useState("");
  const [daysElapsed, setDaysElapsed] = useState("15");

  const [loadingPage, setLoadingPage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function init() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.status === 401) {
          router.push("/login");
          return;
        }
        const meData = await meRes.json();
        setUser(meData.user);

        const mRes = await fetch("/api/meters");
        const mData = await mRes.json();
        setMeters(mData.meters || []);
        if (mData.meters?.length > 0) {
          setMeterId(mData.meters[0]._id);
        }
      } catch {
        setError("Failed to load your meters.");
      } finally {
        setLoadingPage(false);
      }
    }
    init();
  }, [router]);

  const selectedMeter = useMemo(
    () => meters.find((m) => m._id === meterId) || null,
    [meters, meterId]
  );

  const midMonthPreview = useMemo(() => {
    if (inputMode !== "meter_reading") return null;
    if (previousReading === "" || currentReading === "") return null;
    const prev = Number(previousReading);
    const curr = Number(currentReading);
    const days = Number(daysElapsed) || 15;
    if (
      !Number.isFinite(prev) ||
      !Number.isFinite(curr) ||
      curr <= prev ||
      days < 1
    ) {
      return null;
    }
    const projection = calculateMidMonthProjection({
      previousReading: prev,
      currentReading: curr,
      daysElapsed: days,
    });
    const slabInfo = calculateSlabInfo(
      projection.projectedMonthlyUnits,
      selectedMeter?.meterType || "residential",
      null,
      selectedMeter?.provider || "LESCO"
    );
    return { projection, slabInfo };
  }, [inputMode, previousReading, currentReading, daysElapsed, selectedMeter]);

  async function handleFileChange(e) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1280, 0.78);
      setImageDataUrl(compressed);
    } catch (err) {
      setError(err.message || "Could not process image.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!meterId) {
      setError("Please create or select a meter first.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        meterId,
        inputMode,
        imageDataUrl: inputMode === "image" ? imageDataUrl : undefined,
        rawText: inputMode === "text" ? rawText : undefined,
        manualUnits:
          inputMode === "text" && manualUnits ? Number(manualUnits) : undefined,
        manualAmount:
          inputMode === "text" && manualAmount
            ? Number(manualAmount)
            : undefined,
        billingMonth: billingMonth || undefined,
        previousReading:
          inputMode === "meter_reading" && previousReading !== ""
            ? Number(previousReading)
            : undefined,
        currentReading:
          inputMode === "meter_reading" && currentReading !== ""
            ? Number(currentReading)
            : undefined,
        daysElapsed:
          inputMode === "meter_reading" ? Number(daysElapsed) || 15 : undefined,
      };

      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed.");
        return;
      }

      router.push(`/bills/${data.bill._id}`);
    } catch {
      setError("Network error while analyzing bill.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
          <span>7-Step AI Pipeline</span>
        </div>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
          Analyze Electricity Bill
        </h1>
        <p className="mt-1 text-sm text-[#8d8d8d]">
          Upload a bill photo, paste bill text, or enter your mid-month meter
          readings to project your tariff slab and get a personalized saving
          plan.
        </p>

        {loadingPage ? (
          <div className="mt-6">
            <LoadingState label="Loading your meters..." />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-6 rounded-[2rem] border border-[#e6e5e2] bg-white p-6 shadow-sm sm:p-8"
          >
            <ErrorBanner message={error} />

            {/* Meter Selector */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="meter"
                  className="block text-xs font-medium uppercase tracking-[0.025em] text-[#111111]/60"
                >
                  Select Meter / Household
                </label>
                <Link
                  href="/meters"
                  className="text-xs font-semibold text-[#b15f2c] hover:underline"
                >
                  Manage meters
                </Link>
              </div>
              <select
                id="meter"
                value={meterId}
                onChange={(e) => setMeterId(e.target.value)}
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-3 text-sm outline-none transition focus:border-[#111111]/35 focus:bg-white"
              >
                {meters.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.label} ({m.meterType} &middot;{" "}
                    {normalizeProvider(m.provider)})
                  </option>
                ))}
              </select>
            </div>

            {/* 3 Input Mode Tabs */}
            <div className="grid grid-cols-1 gap-1.5 rounded-[1rem] bg-[#f1f0ee] p-1.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setInputMode("image")}
                className={`flex items-center justify-center gap-2 rounded-[0.75rem] py-2.5 text-sm font-medium transition ${
                  inputMode === "image"
                    ? "bg-[#0a0a0a] text-white shadow-sm"
                    : "text-[#111111]/65 hover:text-[#111111]"
                }`}
              >
                <Camera className="h-4 w-4" />
                Bill Photo (OCR)
              </button>
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className={`flex items-center justify-center gap-2 rounded-[0.75rem] py-2.5 text-sm font-medium transition ${
                  inputMode === "text"
                    ? "bg-[#0a0a0a] text-white shadow-sm"
                    : "text-[#111111]/65 hover:text-[#111111]"
                }`}
              >
                <FileText className="h-4 w-4" />
                Paste Text / Units
              </button>
              <button
                type="button"
                onClick={() => setInputMode("meter_reading")}
                className={`flex items-center justify-center gap-2 rounded-[0.75rem] py-2.5 text-sm font-medium transition ${
                  inputMode === "meter_reading"
                    ? "bg-[#0a0a0a] text-white shadow-sm"
                    : "text-[#111111]/65 hover:text-[#111111]"
                }`}
              >
                <Gauge className="h-4 w-4" />
                Meter Reading
              </button>
            </div>

            {inputMode === "image" ? (
              <div>
                <label className="block text-sm font-medium text-[#111111]">
                  Upload Bill Photo (JPG, PNG, or WebP)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="mt-2 block w-full text-sm text-[#8d8d8d] file:mr-4 file:rounded-full file:border-0 file:bg-[#0a0a0a] file:px-5 file:py-2.5 file:text-xs file:font-medium file:text-white hover:file:bg-[#111111]/85"
                />
                <p className="mt-2 text-xs text-[#8d8d8d]">
                  Images are automatically compressed in your browser before
                  upload.
                </p>

                {imageDataUrl && (
                  <div className="mt-4 overflow-hidden rounded-[1.25rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageDataUrl}
                      alt="Bill preview"
                      className="mx-auto max-h-64 rounded-lg object-contain"
                    />
                  </div>
                )}
              </div>
            ) : inputMode === "text" ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="rawText"
                    className="block text-sm font-medium text-[#111111]"
                  >
                    Paste Bill SMS or Summary Text (optional if entering units
                    below)
                  </label>
                  <textarea
                    id="rawText"
                    rows={3}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="e.g., LESCO Bill Aug 2026: Units Consumed 218 kWh, Total Payable Rs 11,450, Due Date 25 Aug."
                    className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#111111]/35 focus:bg-white"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                      Units Consumed (kWh)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={manualUnits}
                      onChange={(e) => setManualUnits(e.target.value)}
                      placeholder="e.g. 218"
                      className="mt-1 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                      Total Amount (PKR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={manualAmount}
                      onChange={(e) => setManualAmount(e.target.value)}
                      placeholder="e.g. 11450"
                      className="mt-1 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                      Billing Month
                    </label>
                    <input
                      type="text"
                      value={billingMonth}
                      onChange={(e) => setBillingMonth(e.target.value)}
                      placeholder="e.g. 2026-08"
                      className="mt-1 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[#8d8d8d]">
                  Check your physical meter mid-month to project your 30-day
                  consumption and spot a tariff slab jump before the bill
                  arrives.
                </p>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="previousReading"
                      className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]"
                    >
                      Previous Reading (kWh)
                    </label>
                    <input
                      id="previousReading"
                      type="number"
                      min="0"
                      step="0.1"
                      value={previousReading}
                      onChange={(e) => setPreviousReading(e.target.value)}
                      placeholder="e.g. 1000"
                      className="mt-1 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="currentReading"
                      className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]"
                    >
                      Current Reading (kWh)
                    </label>
                    <input
                      id="currentReading"
                      type="number"
                      min="0"
                      step="0.1"
                      value={currentReading}
                      onChange={(e) => setCurrentReading(e.target.value)}
                      placeholder="e.g. 1120"
                      className="mt-1 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="daysElapsed"
                      className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]"
                    >
                      Days Elapsed in Cycle
                    </label>
                    <input
                      id="daysElapsed"
                      type="number"
                      min="1"
                      max="31"
                      value={daysElapsed}
                      onChange={(e) => setDaysElapsed(e.target.value)}
                      placeholder="15"
                      className="mt-1 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2.5 text-sm outline-none focus:bg-white"
                    />
                  </div>
                </div>

                {midMonthPreview && (
                  <div className="space-y-3 rounded-[1.25rem] border border-[#fae5d3] bg-[#fdf4ee]/70 p-4">
                    <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      <div>
                        <p className="text-[#8d8d8d]">Used So Far</p>
                        <p className="text-sm font-bold text-[#111111]">
                          {midMonthPreview.projection.unitsUsedSoFar} kWh
                        </p>
                      </div>
                      <div>
                        <p className="text-[#8d8d8d]">Daily Average</p>
                        <p className="text-sm font-bold text-[#111111]">
                          {midMonthPreview.projection.dailyAverage} kWh/day
                        </p>
                      </div>
                      <div>
                        <p className="text-[#8d8d8d]">30-Day Projection</p>
                        <p className="text-sm font-bold text-[#b15f2c]">
                          {midMonthPreview.projection.projectedMonthlyUnits} kWh
                        </p>
                      </div>
                      <div>
                        <p className="text-[#8d8d8d]">Est. Bill</p>
                        <p className="text-sm font-bold text-[#111111]">
                          Rs{" "}
                          {midMonthPreview.slabInfo.estimatedMonthlyBill.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <SlabGauge
                      unitsConsumed={
                        midMonthPreview.projection.projectedMonthlyUnits
                      }
                      slabInfo={midMonthPreview.slabInfo}
                    />
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#111111]/85 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#cf8047]" />
                  Running AI extraction &amp; slab analysis...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#cf8047]" />
                  {inputMode === "meter_reading"
                    ? "Get Mid-Month AI Saving Plan"
                    : "Analyze Bill & Get Saving Plan"}
                </>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
