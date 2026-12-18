"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ScanLine,
  History,
  Gauge,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/lumora/Icons";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analyze", label: "Analyze Bill", icon: ScanLine },
  { href: "/history", label: "History", icon: History },
  { href: "/meters", label: "Meters", icon: Gauge },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Navbar({ userName, userRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems =
    userRole === "admin"
      ? [...NAV_ITEMS, { href: "/admin", label: "Admin", icon: Shield }]
      : NAV_ITEMS;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e6e5e2] bg-white/90 backdrop-blur-md">
      <div className="shell flex items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-[-0.01em] text-[#111111] transition-transform duration-200 hover:scale-[1.03]"
        >
          <LogoMark className="h-5 w-5 text-[#b15f2c]" />
          <span>VoltWise</span>
        </Link>

        {userName ? (
          <>
            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map(({ href, label, icon: Icon }) => {
                const active =
                  pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[#0a0a0a] text-white"
                        : "text-[#111111]/65 hover:bg-[#f1f0ee] hover:text-[#111111]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
              <span className="text-xs font-medium text-[#8d8d8d]">
                {userName}
              </span>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-1.5 rounded-full border border-[#e6e5e2] bg-white px-3.5 py-1.5 text-sm font-medium text-[#111111] transition hover:bg-[#f1f0ee] disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? "Exiting..." : "Logout"}
              </button>
            </div>

            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="rounded-[0.875rem] border border-[#e6e5e2] p-2 text-[#111111] hover:bg-[#f1f0ee] md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-medium text-[#111111]/75 hover:bg-[#f1f0ee] hover:text-[#111111]"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-[#0a0a0a] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#111111]/85"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      {userName && open && (
        <div className="border-t border-[#e6e5e2] bg-white px-5 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#0a0a0a] text-white"
                      : "text-[#111111]/75 hover:bg-[#f1f0ee]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-2 flex items-center gap-2 rounded-full border border-[#e6e5e2] px-4 py-2.5 text-left text-sm font-medium text-[#b15f2c] hover:bg-[#f1f0ee]"
            >
              <LogOut className="h-4 w-4" />
              {loggingOut ? "Logging out..." : `Logout (${userName})`}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
