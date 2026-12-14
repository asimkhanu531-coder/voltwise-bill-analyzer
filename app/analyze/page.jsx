"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ErrorBanner, LoadingState } from "@/components/StatusBanner";
import { compressImageFile } from "@/lib/imageCompression";
import { Camera, FileText, Loader2, Sparkles } from "lucide-react";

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
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Analyze Electricity Bill
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload a clear photo of your bill or paste bill details. Our 2-step AI
          pipeline extracts units, checks tariff slabs, and builds your saving
          plan.
        </p>

        {loadingPage ? (
          <div className="mt-6">
            <LoadingState label="Loading your meters..." />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <ErrorBanner message={error} />

            {/* Meter Selector */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="meter"
                  className="block text-sm font-medium text-slate-700"
                >
                  Select Meter / Household
                </label>
                <Link
                  href="/meters"
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Manage meters
                </Link>
              </div>
              <select
                id="meter"
                value={meterId}
                onChange={(e) => setMeterId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                {meters.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.label} ({m.meterType} · {m.provider})
                  </option>
                ))}
              </select>
            </div>

            {/* Input Mode Tabs */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setInputMode("image")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
                  inputMode === "image"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Camera className="h-4 w-4" />
                Bill Photo (OCR)
              </button>
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
                  inputMode === "text"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="h-4 w-4" />
                Paste Text / Units
              </button>
            </div>

            {inputMode === "image" ? (
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Upload Bill Photo (JPG, PNG, or WebP)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Images are automatically compressed in your browser before
                  upload.
                </p>

                {imageDataUrl && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageDataUrl}
                      alt="Bill preview"
                      className="mx-auto max-h-64 rounded-lg object-contain"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="rawText"
                    className="block text-sm font-medium text-slate-700"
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
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Units Consumed (kWh)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={manualUnits}
                      onChange={(e) => setManualUnits(e.target.value)}
                      placeholder="e.g. 218"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Total Amount (PKR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={manualAmount}
                      onChange={(e) => setManualAmount(e.target.value)}
                      placeholder="e.g. 11450"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Billing Month
                    </label>
                    <input
                      type="text"
                      value={billingMonth}
                      onChange={(e) => setBillingMonth(e.target.value)}
                      placeholder="e.g. 2026-08"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running AI extraction &amp; slab analysis...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Bill &amp; Get Saving Plan
                </>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
