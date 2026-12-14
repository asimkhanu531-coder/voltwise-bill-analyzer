import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import {
  Camera,
  AlertTriangle,
  Sparkles,
  TrendingDown,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Electricity Bill & Slab Advisor
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Stop getting shocked by sudden electricity slab jumps.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Upload a photo of your monthly electricity bill. VoltWise extracts
              your units and charges, warns you before you cross expensive
              tariff slabs (like the 200-unit jump), and gives a personalized
              appliance-saving plan in English or Urdu.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={user ? "/analyze" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                {user ? "Analyze a Bill Now" : "Start Free Account"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={user ? "/dashboard" : "/login"}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                {user ? "Open Dashboard" : "Log in"}
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Works on phone & laptop
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                English & Urdu summaries
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Tracks monthly meter trends
              </span>
            </div>
          </div>

          {/* Preview Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Sample Analysis · Home Main Meter
                </p>
                <p className="text-lg font-bold text-slate-900">
                  August 2026 · 192 kWh
                </p>
              </div>
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
                8 units to 201+ slab!
              </span>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
                <p className="font-semibold">Slab Warning</p>
                <p className="mt-0.5 text-xs">
                  You are only 8 units away from the unprotected 201–300 slab
                  (+84% rate jump). Saving 15 kWh keeps your bill in the
                  protected bracket.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  AI Appliance Action Plan
                </p>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                  <span>1.5 Ton Inverter AC (set 26°C + timer)</span>
                  <span className="font-semibold text-emerald-700">-22 kWh</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                  <span>Ironing (batch 2x/week off-peak)</span>
                  <span className="font-semibold text-emerald-700">-8 kWh</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mt-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            How VoltWise works in 3 simple steps
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Camera className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                1. Snap or paste your bill
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Upload a bill photo from your phone or paste bill details. Our
                vision AI extracts units, total payable, and charges.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                2. Check your tariff slab risk
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                See your exact rate bracket, how many units remain before a
                tariff jump, and how this month compares to your history.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <TrendingDown className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                3. Follow your appliance plan
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Get concrete kWh and PKR savings tailored to your actual home or
                shop appliances, plus an Urdu summary option.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500">
          <span>VoltWise — AI Electricity Bill &amp; Tariff Slab Analyzer</span>
          <Link href="/privacy" className="font-medium hover:text-slate-900">
            Privacy &amp; Data Usage
          </Link>
        </div>
      </footer>
    </div>
  );
}
