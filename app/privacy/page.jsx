import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Privacy & Data Usage — VoltWise",
};

export default async function PrivacyPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Privacy &amp; Data Usage
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            VoltWise is designed to minimize data collection while providing
            accurate electricity bill and tariff slab analysis.
          </p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="font-semibold text-slate-900">
                1. What data we store
              </h2>
              <p className="mt-1">
                We store your account name, email address, securely hashed
                password (via bcrypt), meter labels, appliance list, and the
                structured electricity bill analyses you submit (units consumed,
                payable amount, tariff slab metadata, and AI recommendations).
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-slate-900">
                2. How AI processing works
              </h2>
              <p className="mt-1">
                When you analyze a bill, only the uploaded bill image (compressed
                in your browser) or pasted text, along with your meter type,
                appliances, and recent kWh history, is sent from our Node.js
                backend to the Google Gemini API. Your email address and
                password are never included in AI prompts.
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-slate-900">
                3. Account security &amp; access control
              </h2>
              <p className="mt-1">
                Sessions use signed HTTP-only cookies. Every database query and
                API route filters strictly by your authenticated user ID, so
                other users cannot view or modify your meters or bills.
              </p>
            </section>

            <section>
              <h2 className="font-semibold text-slate-900">
                4. Managing or deleting your data
              </h2>
              <p className="mt-1">
                You can delete any individual bill on its detail page or delete
                an entire meter (along with all its associated bill history) from
                the{" "}
                <Link
                  href="/meters"
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  Meters
                </Link>{" "}
                page at any time.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
