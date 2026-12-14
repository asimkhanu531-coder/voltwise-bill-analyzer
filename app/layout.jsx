import "./globals.css";

export const metadata = {
  title: "VoltWise — AI Electricity Bill & Slab Analyzer",
  description:
    "Upload your electricity bill photo, detect tariff slab risks before your bill spikes, and get a personalized appliance-usage plan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
