import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-onest",
  display: "swap",
});

export const metadata = {
  title: "VoltWise — AI Electricity Bill & Tariff Slab Analyzer",
  description:
    "Track your power, decode electricity bills, forecast progressive tariff slabs across 8 Pakistani DISCOs, and cut monthly kWh waste with Gemini AI.",
};

export const viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={onest.variable}>
      <body className="min-h-screen bg-white font-sans text-[#111111] antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
