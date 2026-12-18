"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import {
  LogoMark,
  ArrowRight,
  ArrowUpRight,
  StarIcon,
  GlobeIcon,
  CloseIcon,
  CircleDot,
  MenuLines,
} from "@/components/lumora/Icons";
import PillButton from "@/components/lumora/PillButton";
import LiquidReveal from "@/components/lumora/LiquidReveal";

const HERO_CARDS = [
  {
    caption: "Vision OCR",
    title: "Snap bill & extract.",
  },
  {
    caption: "Slab Guard",
    title: "Beat the +84% jump.",
  },
  {
    caption: "Mid-Month",
    title: "Project 30-day bills.",
  },
];

const DISCOS = [
  "LESCO",
  "IESCO",
  "MEPCO",
  "K-Electric",
  "GEPCO",
  "FESCO",
  "PESCO",
  "HESCO",
];

const FEATURE_CARDS = [
  {
    category: "Vision AI",
    year: "Step 01",
    name: "Bill Photo OCR",
    description:
      "Snap a photo of your monthly paper bill. Browser compression + Gemini Vision extracts units, totals, and due dates automatically.",
    tags: ["Gemini Vision", "Canvas Resize", "Zod Validated"],
    href: "/analyze",
  },
  {
    category: "Burn Rate",
    year: "Live",
    name: "Mid-Month Projection",
    description:
      "Enter your physical meter readings mid-cycle to calculate daily kWh burn rate and project your 30-day tariff slab before the bill arrives.",
    tags: ["Daily Average", "30-Day Forecast", "Slab Alert"],
    href: "/analyze",
  },
  {
    category: "Tariff Engine",
    year: "8 DISCOs",
    name: "Regional DISCO Slabs",
    description:
      "Deterministic progressive tariff math tailored to LESCO, IESCO, MEPCO, K-Electric, GEPCO, FESCO, PESCO, and HESCO meters.",
    tags: ["Protected Tiers", "Jump %", "Multi-Meter"],
    href: "/meters",
  },
  {
    category: "Gemini AI",
    year: "EN & UR",
    name: "Appliance Action Plan",
    description:
      "History-aware recommendations targeting your AC, water pump, iron, and fridge with exact kWh & PKR savings in English or Urdu.",
    tags: ["History-Aware", "Urdu Summary", "Feedback Loop"],
    href: "/dashboard",
  },
];

const CAPABILITIES = [
  {
    num: "01",
    title: "Bill Photo & Text OCR",
    desc: "Extract units, total payable, and fixed charges with confidence flagging.",
    href: "/analyze",
  },
  {
    num: "02",
    title: "Tariff Slab Risk Detection",
    desc: "Spot critical proximity to the 200-unit protected threshold early.",
    href: "/dashboard",
  },
  {
    num: "03",
    title: "Mid-Month Burn Rate",
    desc: "Track daily kWh pace from physical readings before month-end.",
    href: "/analyze",
  },
  {
    num: "04",
    title: "History & Recharts Analytics",
    desc: "Compare monthly units and bills across all your household meters.",
    href: "/history",
  },
];

const STATS = [
  { value: 8, suffix: "", label: "Pakistani DISCOs modeled" },
  { value: 84, suffix: "%", label: "Slab rate jump flagged early" },
  { value: 7, suffix: "", label: "Engineered AI pipeline steps" },
  { value: 20, suffix: "", label: "Daily AI bill analyses per user" },
];

function RevealOnScroll({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-fade ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

function Eyebrow({ children, tone = "dark", className = "" }) {
  const textCls = tone === "light" ? "text-white/70" : "text-[#111111]/70";
  const dotCls = tone === "light" ? "bg-white/60" : "bg-[#111111]/50";
  return (
    <span
      className={`inline-flex items-center gap-2 text-sm font-medium ${textCls} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />
      <span>{children}</span>
    </span>
  );
}

export default function LumoraLanding({ user }) {
  const lenisRef = useRef(null);
  const statsSectionRef = useRef(null);
  const [loaderProgress, setLoaderProgress] = useState(0);
  const [loaderExiting, setLoaderExiting] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [ready, setReady] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedDemo, setCopiedDemo] = useState(false);

  const [cardIndex, setCardIndex] = useState(0);
  const [clock, setClock] = useState({
    time: "9:41am",
    date: "18 December, 2026",
  });
  const [statProgress, setStatProgress] = useState(0);

  // Scroll lock helper
  const stopScroll = () => {
    lenisRef.current?.stop();
    document.documentElement.style.position = "relative";
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.height = "100%";
  };

  const startScroll = () => {
    lenisRef.current?.start();
    document.documentElement.style.removeProperty("position");
    document.documentElement.style.removeProperty("overflow");
    document.documentElement.style.removeProperty("height");
  };

  // Smooth scroll to section
  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    startScroll();
    setTimeout(() => {
      const top = target.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top, behavior: "smooth" });
    }, 50);
  };

  // Lenis initialization + PageLoader intro count
  useEffect(() => {
    window.scrollTo(0, 0);
    const lenis = new Lenis({ smoothWheel: true });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(t) {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const seen = sessionStorage.getItem("vw_intro_seen");

    if (prefersReduced || seen) {
      setLoaderDone(true);
      setReady(true);
    } else {
      stopScroll();
      const FILL_MS = 1300;
      const start = performance.now();

      function step(now) {
        const t = Math.min(1, (now - start) / FILL_MS);
        const eased =
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        setLoaderProgress(Math.round(eased * 100));

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          setLoaderExiting(true);
          sessionStorage.setItem("vw_intro_seen", "1");
          setTimeout(() => {
            setReady(true);
            setLoaderDone(true);
            startScroll();
          }, 680);
        }
      }
      requestAnimationFrame(step);
    }

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      startScroll();
    };
  }, []);

  // Live local clock
  useEffect(() => {
    function updateClock() {
      const d = new Date();
      const hours = d.getHours();
      const mins = String(d.getMinutes()).padStart(2, "0");
      const meridiem = hours >= 12 ? "pm" : "am";
      const h12 = hours % 12 || 12;
      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];
      setClock({
        time: `${h12}:${mins}${meridiem}`,
        date: `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`,
      });
    }
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Scroll-driven count-up on Stats section
  useEffect(() => {
    let lastTick = 0;
    function onScroll() {
      const now = performance.now();
      if (now - lastTick < 30) return;
      lastTick = now;

      const el = statsSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Progress 0 when top hits vh, 1 when center hits vh/2
      const center = rect.top + rect.height / 2;
      const startY = vh + rect.height / 2;
      const endY = vh * 0.55;
      const p = Math.min(1, Math.max(0, (startY - center) / (startY - endY)));
      setStatProgress(p);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape & scroll-lock for overlays
  useEffect(() => {
    if (menuOpen || modalOpen) {
      stopScroll();
    } else if (loaderDone) {
      startScroll();
    }

    function onKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setModalOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, modalOpen, loaderDone]);

  const cycleCard = (delta) => {
    setCardIndex((i) => (i + delta + HERO_CARDS.length) % HERO_CARDS.length);
  };

  const activeCard = HERO_CARDS[cardIndex];
  const primaryHref = user ? "/analyze" : "/register";

  const copyDemoCreds = async () => {
    try {
      await navigator.clipboard.writeText("demo@voltwise.app / DemoPass123!");
      setCopiedDemo(true);
      setTimeout(() => setCopiedDemo(false), 2000);
    } catch {
      setCopiedDemo(false);
    }
  };

  const aboutWords = [
    { word: "We", muted: false },
    { word: "help", muted: false },
    { word: "households", muted: false },
    { word: "and", muted: false },
    { word: "small", muted: false },
    { word: "shops", muted: false },
    { word: "decode", muted: true },
    { word: "electricity", muted: true },
    { word: "bills,", muted: true },
    { word: "forecast", muted: true },
    { word: "progressive", muted: true },
    { word: "tariff", muted: true },
    { word: "slabs,", muted: true },
    { word: "and", muted: true },
    { word: "cut", muted: true },
    { word: "monthly", muted: true },
    { word: "kWh", muted: true },
    { word: "waste.", muted: true },
  ];

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Skip link */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[0.875rem] focus:bg-[#0a0a0a] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      {/* PageLoader */}
      {!loaderDone && (
        <div
          className={`fixed inset-0 z-[120] flex flex-col items-center justify-center gap-8 rounded-b-[2rem] bg-[#0a0a0a] text-white transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
            loaderExiting ? "-translate-y-full" : "translate-y-0"
          }`}
        >
          <div
            className={`flex flex-col items-center gap-5 text-center transition-all duration-500 ${
              loaderExiting ? "-translate-y-3 opacity-0" : "opacity-100"
            }`}
          >
            <div className="flex items-center gap-3 text-2xl font-semibold sm:text-3xl">
              <LogoMark className="h-[1.875rem] w-[1.875rem] text-[#cf8047]" />
              <span>VoltWise</span>
            </div>
            <p className="max-w-[26ch] text-sm text-white/55">
              Track your power, beat the slab jump.
            </p>
          </div>

          <div
            className={`flex w-[min(22rem,72vw)] flex-col gap-3 transition-opacity duration-500 ${
              loaderExiting ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="h-[1px] w-full bg-white/15">
              <div
                className="h-full bg-[#cf8047] transition-all duration-100 ease-out"
                style={{ width: `${loaderProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-medium uppercase tracking-[0.05em] text-white/45">
              <span>Loading</span>
              <span className="tabular-nums text-white/80">
                {String(loaderProgress).padStart(3, "0")}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Header Overlay */}
      <header
        className={`absolute inset-x-0 top-0 z-50 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
          ready
            ? "translate-y-0 opacity-100"
            : "-translate-y-3.5 opacity-0"
        }`}
        style={{ transitionDelay: ready ? "150ms" : "0ms" }}
      >
        <div className="shell flex items-center justify-between gap-6 px-5 py-5 sm:px-8 sm:py-6">
          <button
            type="button"
            onClick={() => scrollToSection("home")}
            className="group flex items-center gap-2 text-lg font-semibold tracking-[-0.01em] transition-transform duration-300 hover:scale-[1.04]"
          >
            <LogoMark className="h-5 w-5 text-[#b15f2c]" />
            <span>VoltWise</span>
          </button>

          <nav className="hidden lg:block" aria-label="Primary navigation">
            <ul className="flex items-center gap-8 text-sm font-medium">
              <li>
                <button
                  type="button"
                  aria-current="page"
                  onClick={() => scrollToSection("home")}
                  className="transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="text-[#111111]/80 transition-all duration-200 hover:-translate-y-0.5 hover:text-[#111111]"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("capabilities")}
                  className="inline-flex items-center gap-1 text-[#111111]/80 transition-all duration-200 hover:-translate-y-0.5 hover:text-[#111111]"
                >
                  <span>Capabilities</span>
                  <span className="text-xs opacity-60">▾</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("about")}
                  className="text-[#111111]/80 transition-all duration-200 hover:-translate-y-0.5 hover:text-[#111111]"
                >
                  About
                </button>
              </li>
              <li>
                <Link
                  href={user ? "/dashboard" : "/login"}
                  className="inline-block text-[#111111]/80 transition-all duration-200 hover:-translate-y-0.5 hover:text-[#111111]"
                >
                  {user ? "Dashboard" : "Login"}
                </Link>
              </li>
              <li>
                <Link
                  href={primaryHref}
                  className="inline-block text-[#b15f2c] transition-all duration-200 hover:-translate-y-0.5"
                >
                  Analyze Bill
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-3 rounded-[0.875rem] border border-[#e6e5e2]/80 bg-white/55 px-3 py-2 text-xs text-[#111111]/70 backdrop-blur-sm md:flex">
              <span className="text-[#111111]/45">Local time</span>
              <span className="min-w-[3.5rem] font-medium tabular-nums text-[#111111]">
                {clock.time}
              </span>
              <span className="text-[#111111]/30">&bull;</span>
              <span className="font-medium">{clock.date}</span>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-[0.875rem] border border-[#e6e5e2]/80 bg-white/55 backdrop-blur-sm transition hover:bg-white/80"
            >
              <span className="flex items-center gap-2 px-4 py-2 text-xs font-medium uppercase tracking-[0.05em] transition-transform duration-300 hover:scale-[1.04]">
                <MenuLines className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Menu</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section
          id="home"
          className="relative isolate overflow-hidden rounded-b-[2rem] bg-[#c9c9c9]"
        >
          <LiquidReveal
            baseSrc="/hero/base.jpg"
            revealSrc="/hero/reveal.jpg"
          />

          {/* Legibility vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-white/45 via-white/15 to-white/45"
          />

          {/* Brand Watermark */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-20 z-[1] select-none text-center font-bold leading-none text-white/45 transition-all duration-1000 ${
              ready ? "translate-y-0 opacity-45" : "translate-y-5 opacity-0"
            }`}
            style={{
              fontSize: "clamp(4.5rem, 13vw, 13rem)",
              transitionDelay: ready ? "300ms" : "0ms",
            }}
          >
            VOLTWISE
          </div>

          <div className="shell relative z-20 flex flex-col gap-8 px-5 pb-20 pt-28 sm:px-8 lg:grid lg:min-h-[100lvh] lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:pb-28 lg:pt-36">
            {/* Left Column */}
            <div className="flex flex-col gap-7 lg:col-span-7">
              <div
                className={`transition-all duration-700 ${
                  ready
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2.5 opacity-0"
                }`}
                style={{ transitionDelay: ready ? "200ms" : "0ms" }}
              >
                <Eyebrow>AI Electricity Advisor</Eyebrow>
              </div>

              <h1 className="max-w-[18ch] text-4xl font-semibold leading-[0.98] tracking-[-0.02em] sm:text-5xl md:text-6xl">
                {["Stop bill shocks,", "before you cross", "the slab."].map(
                  (line, idx) => (
                    <span key={line} className="reveal-clip">
                      <span
                        className={`reveal-line ${ready ? "is-visible" : ""}`}
                        style={{
                          transitionDelay: ready
                            ? `${250 + idx * 120}ms`
                            : "0ms",
                        }}
                      >
                        {line}
                      </span>
                    </span>
                  )
                )}
              </h1>

              <div
                className={`flex items-center gap-3 transition-all duration-700 ${
                  ready
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2.5 opacity-0"
                }`}
                style={{ transitionDelay: ready ? "650ms" : "0ms" }}
              >
                <span className="flex items-center gap-0.5 text-base text-[#b15f2c]">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <StarIcon key={s} className="h-4 w-4" />
                  ))}
                </span>
                <span className="text-sm font-medium text-[#111111]/75">
                  8 Pakistani DISCOs supported
                </span>
              </div>

              <div
                className={`flex flex-wrap gap-3 transition-all duration-700 ${
                  ready
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2.5 opacity-0"
                }`}
                style={{ transitionDelay: ready ? "750ms" : "0ms" }}
              >
                <PillButton href={primaryHref} variant="dark" withArrow>
                  {user ? "Analyze a Bill" : "Start Free"}
                </PillButton>
                <PillButton
                  onClick={() => scrollToSection("features")}
                  variant="outline"
                >
                  Explore Features
                </PillButton>
              </div>
            </div>

            {/* Right Column */}
            <div className="flex flex-col items-start gap-8 lg:col-span-5 lg:items-end">
              {/* HeroCard Carousel */}
              <div
                className={`w-full max-w-[24rem] rounded-[1.25rem] bg-white/75 p-2 shadow-sm ring-1 ring-[#e6e5e2]/80 backdrop-blur-md transition-all duration-700 lg:w-[19rem] ${
                  ready
                    ? "translate-y-0 scale-100 opacity-100"
                    : "translate-y-4 scale-95 opacity-0"
                }`}
                style={{ transitionDelay: ready ? "400ms" : "0ms" }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => cycleCard(1)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      cycleCard(1);
                    }
                  }}
                  className="flex cursor-pointer gap-2 rounded-[0.875rem]"
                >
                  <div className="grid aspect-square w-24 shrink-0 place-items-center rounded-[0.875rem] bg-[#0a0a0a] text-3xl text-white">
                    <LogoMark className="h-8 w-8 text-[#cf8047]" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between rounded-[0.875rem] bg-[#f1f0ee]/80 p-3">
                    <div className="relative min-h-[3.25rem]">
                      <div className="text-[0.65rem] font-medium uppercase tracking-[0.05em] text-[#111111]/45">
                        {activeCard.caption}
                      </div>
                      <div className="mt-0.5 max-w-[9.5rem] text-sm font-medium leading-[1.35]">
                        {activeCard.title}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1">
                        {HERO_CARDS.map((item, idx) => (
                          <span
                            key={item.caption}
                            className={`h-1 rounded-full transition-all duration-300 ${
                              idx === cardIndex
                                ? "w-4 bg-[#111111]/70"
                                : "w-1.5 bg-[#111111]/20"
                            }`}
                          />
                        ))}
                      </div>

                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label="Previous highlight"
                          onClick={() => cycleCard(-1)}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#111111]/70 ring-1 ring-[#e6e5e2] transition hover:text-[#111111]"
                        >
                          <ArrowRight className="h-3.5 w-3.5 rotate-180" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next highlight"
                          onClick={() => cycleCard(1)}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#111111]/70 ring-1 ring-[#e6e5e2] transition hover:text-[#111111]"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Regional DISCOs */}
              <div
                className={`w-full max-w-[24rem] transition-all duration-700 lg:w-[19rem] ${
                  ready
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3.5 opacity-0"
                }`}
                style={{ transitionDelay: ready ? "550ms" : "0ms" }}
              >
                <div className="mb-3 text-left text-xs font-medium text-[#111111]/50 lg:text-right">
                  Supported DISCOs
                </div>
                <div className="grid grid-cols-4 gap-x-3 gap-y-2.5">
                  {DISCOS.map((name) => (
                    <span
                      key={name}
                      className="flex items-center gap-1.5 text-xs text-[#111111]/75 transition-all duration-200 hover:-translate-y-0.5 hover:text-[#111111]"
                    >
                      <CircleDot className="h-3.5 w-3.5 shrink-0 text-[#111111]/45" />
                      <span className="truncate">{name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Status Bar */}
          <div
            className={`shell relative z-20 flex items-center justify-between gap-3 border-t border-[#111111]/10 px-5 py-5 text-xs font-medium uppercase tracking-[0.025em] text-[#111111]/65 transition-opacity duration-700 sm:px-8 ${
              ready ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDelay: ready ? "900ms" : "0ms" }}
          >
            <span>Live on Vercel + Atlas</span>
            <span className="hidden sm:inline">English &amp; Urdu Support</span>
            <button
              type="button"
              onClick={() => scrollToSection("about")}
              className="inline-flex items-center gap-2 hover:text-[#111111]"
            >
              <span>Scroll to explore</span>
              <span>↓</span>
            </button>
          </div>
        </section>

        {/* About */}
        <section id="about" className="bg-white">
          <div className="shell grid grid-cols-1 items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
            <div className="relative min-h-[14rem] lg:min-h-[20rem]">
              <GlobeIcon className="pointer-events-none absolute -left-4 top-1/2 h-[12rem] w-[12rem] -translate-y-1/2 text-[#111111]/10 sm:h-[16rem] sm:w-[16rem] lg:-left-6 lg:h-[20rem] lg:w-[20rem]" />
              <div className="relative">
                <Eyebrow>The Platform</Eyebrow>
              </div>
              <RevealOnScroll
                delay={120}
                className="relative mt-28 flex items-center gap-3 text-sm text-[#111111]/70 lg:mt-44"
              >
                <GlobeIcon className="h-6 w-6 shrink-0 text-[#111111]" />
                <span className="max-w-[16rem]">
                  Built for households and small shops across every DISCO zone.
                </span>
              </RevealOnScroll>
            </div>

            <div className="flex flex-col gap-10">
              <RevealOnScroll>
                <h2 className="text-2xl font-medium leading-[1.35] tracking-[-0.01em] sm:text-3xl">
                  {aboutWords.map((item, i) => (
                    <span key={`${item.word}-${i}`} className="mr-[0.28em] inline-block">
                      <span
                        className={
                          item.muted ? "text-[#8d8d8d]" : "text-[#111111]"
                        }
                      >
                        {item.word}
                      </span>
                    </span>
                  ))}
                </h2>
              </RevealOnScroll>

              <RevealOnScroll
                delay={200}
                className="flex flex-wrap items-end justify-between gap-6 border-t border-[#e6e5e2] pt-6"
              >
                <div>
                  <div className="text-sm text-[#111111]/45">Quick Access</div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      aria-label="Demo credentials"
                      className="grid h-9 w-9 place-items-center rounded-full bg-[#b15f2c] text-sm text-white transition-transform duration-300 hover:scale-[1.18]"
                    >
                      <LogoMark className="h-4 w-4" />
                    </button>
                    <Link
                      href="/meters"
                      aria-label="Manage meters"
                      className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f0ee] text-sm text-[#111111]/70 transition-transform duration-300 hover:scale-[1.18]"
                    >
                      <CircleDot className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/privacy"
                      aria-label="Privacy policy"
                      className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f0ee] text-sm text-[#111111]/70 transition-transform duration-300 hover:scale-[1.18]"
                    >
                      <GlobeIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <PillButton href={primaryHref} variant="outline" withArrow>
                  {user ? "Open Analyzer" : "Create Account"}
                </PillButton>
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* CreateBand: Snap / Track / -> / Save */}
        <section className="bg-white">
          <ul className="shell flex flex-col gap-3 px-5 py-10 sm:flex-row sm:gap-4 sm:px-8">
            {[
              {
                label: "Snap",
                cls: "bg-[#f1f0ee] text-[#111111]",
              },
              {
                label: "Track",
                cls: "bg-gradient-to-br from-[#cf8047] to-[#97501f] text-white",
              },
              {
                label: "arrow",
                cls: "bg-[#0a0a0a] text-white",
              },
              {
                label: "Save",
                cls: "bg-[#f1f0ee]/60 text-[#111111]/35",
              },
            ].map((tile, idx) => (
              <li key={tile.label} className="flex-1">
                <RevealOnScroll delay={idx * 120}>
                  <div
                    className={`grid h-24 place-items-center rounded-full text-3xl font-medium transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:scale-[1.03] sm:h-40 sm:text-4xl ${tile.cls}`}
                  >
                    {tile.label === "arrow" ? (
                      <ArrowRight className="h-9 w-9 sm:h-12 sm:w-12" />
                    ) : (
                      tile.label
                    )}
                  </div>
                </RevealOnScroll>
              </li>
            ))}
          </ul>
        </section>

        {/* Feature Showcase (Dark Cards) */}
        <section id="features" className="bg-white">
          <div className="shell px-5 pb-20 pt-10 sm:px-8 lg:pb-28">
            <div className="flex flex-col items-center text-center">
              <RevealOnScroll>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e6e5e2] px-4 py-1.5 text-sm font-medium text-[#111111]/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/50" />
                  <span>Core System</span>
                </span>
              </RevealOnScroll>
              <RevealOnScroll delay={120}>
                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">
                  Built for Real Bills
                </h2>
              </RevealOnScroll>
            </div>

            <ul className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
              {FEATURE_CARDS.map((card, idx) => (
                <li key={card.name}>
                  <RevealOnScroll delay={idx * 90}>
                    <Link href={card.href} className="group block">
                      <article className="relative min-h-[22rem] overflow-hidden rounded-[2rem] bg-[#0a0a0a] p-6 text-white ring-1 ring-white/5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-2 group-hover:scale-[1.012] sm:min-h-[26rem] sm:p-8">
                        <div className="flex items-center justify-between text-xs uppercase tracking-[0.025em] text-white/45">
                          <span>
                            {card.category} — {card.year}
                          </span>
                          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-[1.08]">
                            <ArrowUpRight className="h-5 w-5" />
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 grid place-items-center"
                        >
                          <div className="flex items-start gap-1">
                            <LogoMark className="h-[4.5rem] w-[4.5rem] text-white/90" />
                            <span className="text-xs text-white/60">®</span>
                          </div>
                        </div>

                        <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8">
                          <h3 className="text-2xl font-medium tracking-[-0.01em] sm:text-3xl">
                            {card.name}
                          </h3>
                          <p className="mt-2 max-w-[28rem] text-sm text-white/55">
                            {card.description}
                          </p>
                          <div className="mt-5 flex flex-wrap gap-2">
                            {card.tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex rounded-full border border-white/25 px-4 py-2 text-sm text-white"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </article>
                    </Link>
                  </RevealOnScroll>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Capabilities (Hover-fill Rows) */}
        <section id="capabilities" className="bg-white">
          <div className="shell px-5 py-20 sm:px-8 lg:py-28">
            <RevealOnScroll>
              <Eyebrow>Capabilities</Eyebrow>
            </RevealOnScroll>
            <RevealOnScroll delay={120}>
              <h2 className="mb-12 mt-5 max-w-[16ch] text-4xl font-semibold tracking-[-0.02em] sm:mb-14 sm:text-5xl">
                What VoltWise does best
              </h2>
            </RevealOnScroll>

            <ul>
              {CAPABILITIES.map((row, idx) => (
                <li
                  key={row.num}
                  className={idx === 0 ? "" : "border-t border-[#e6e5e2]"}
                >
                  <RevealOnScroll delay={idx * 80}>
                    <Link
                      href={row.href}
                      className="group flex items-center gap-4 rounded-[1.25rem] px-6 py-6 transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:bg-[#f1f0ee] hover:pl-8 hover:pr-5 sm:gap-6 sm:py-8"
                    >
                      <span className="w-7 text-sm font-medium text-[#111111]/40 sm:w-10">
                        {row.num}
                      </span>
                      <h3 className="flex-1 text-2xl font-medium tracking-[-0.01em] sm:text-3xl md:text-4xl">
                        {row.title}
                      </h3>
                      <p className="hidden max-w-[20rem] text-sm text-[#111111]/55 lg:block">
                        {row.desc}
                      </p>
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0a0a0a] text-white transition-transform duration-300 group-hover:translate-x-[5px] sm:h-12 sm:w-12">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </Link>
                  </RevealOnScroll>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Stats Panel (Black + Scroll Count-Up) */}
        <section className="bg-white">
          <div className="shell px-5 pb-20 sm:px-8 lg:pb-28">
            <div
              ref={statsSectionRef}
              className="rounded-[2rem] bg-[#0a0a0a] px-6 py-12 text-white sm:px-8 sm:py-16 md:px-16"
            >
              <Eyebrow tone="light">By the numbers</Eyebrow>
              <h2 className="mt-4 max-w-[20ch] text-3xl font-medium tracking-[-0.01em] md:text-4xl">
                Proof in the engineering, not guesswork.
              </h2>

              <ul className="mt-14 grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
                {STATS.map((st, idx) => (
                  <li key={st.label}>
                    <RevealOnScroll delay={idx * 90}>
                      <div className="text-5xl font-semibold tracking-[-0.02em] tabular-nums sm:text-6xl md:text-7xl">
                        {Math.round(statProgress * st.value)}
                        {st.suffix}
                      </div>
                      <div className="mt-3 text-sm text-white/55">
                        {st.label}
                      </div>
                    </RevealOnScroll>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Black Footer */}
      <footer className="relative overflow-hidden rounded-t-[2rem] bg-[#0a0a0a] text-white">
        <div className="shell relative z-10 px-5 pb-10 pt-20 sm:px-8 lg:pt-24">
          <div className="flex flex-col gap-8 border-b border-white/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="max-w-[16ch] text-4xl font-semibold tracking-[-0.02em] sm:text-5xl md:text-6xl">
              Ready to cut your next electricity bill?
            </h2>
            <PillButton
              onClick={() => setModalOpen(true)}
              variant="light"
              withArrow
              arrow="up-right"
            >
              Quick Demo Access
            </PillButton>
          </div>

          <div className="grid grid-cols-1 gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 text-lg font-semibold">
                <LogoMark className="h-5 w-5 text-[#cf8047]" />
                <span>VoltWise</span>
              </div>
              <p className="mt-3 max-w-[20rem] text-sm text-white/55">
                AI-powered electricity bill OCR, regional DISCO slab guards, and
                personalized appliance saving plans.
              </p>
            </div>

            <div>
              <div className="text-xs uppercase tracking-[0.025em] text-white/40">
                Workspace
              </div>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "Dashboard", href: "/dashboard" },
                  { label: "Analyze Bill", href: "/analyze" },
                  { label: "Bill History", href: "/history" },
                  { label: "Meters & DISCOs", href: "/meters" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="inline-flex text-white/65 transition-all duration-200 hover:translate-x-1 hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs uppercase tracking-[0.025em] text-white/40">
                Account
              </div>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "Log in", href: "/login" },
                  { label: "Create Account", href: "/register" },
                  { label: "Settings & Quota", href: "/settings" },
                  { label: "Privacy Policy", href: "/privacy" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="inline-flex text-white/65 transition-all duration-200 hover:translate-x-1 hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs uppercase tracking-[0.025em] text-white/40">
                Project
              </div>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="https://github.com/asimkhanu531-coder/voltwise-bill-analyzer"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex text-white/65 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex text-white/65 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    Evaluator Demo Account
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/45 sm:flex-row">
            <span>&copy; 2026 VoltWise AI Project. All rights reserved.</span>
            <div className="flex gap-6">
              <Link
                href="/privacy"
                className="transition-all duration-200 hover:translate-x-[3px] hover:text-white"
              >
                Privacy &amp; Data Usage
              </Link>
              <Link
                href="/analyze"
                className="transition-all duration-200 hover:translate-x-[3px] hover:text-white"
              >
                Analyze Bill
              </Link>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-6 z-0 select-none text-center font-bold leading-none text-white/5"
          style={{ fontSize: "clamp(4.5rem, 13vw, 13rem)" }}
        >
          VOLTWISE
        </div>
      </footer>

      {/* NavMenu Full-Screen Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-[115] flex flex-col bg-[#0a0a0a] text-white">
          <div className="shell flex w-full items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <LogoMark className="h-5 w-5 text-[#cf8047]" />
              <span>VoltWise</span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-[0.875rem] border border-white/15 px-4 py-2 text-xs font-medium uppercase tracking-[0.05em] text-white/70 transition hover:border-white/40 hover:text-white"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>

          <nav className="shell flex w-full flex-1 flex-col justify-center px-5 sm:px-8">
            <ul className="space-y-1">
              {[
                { label: "Home", action: () => scrollToSection("home") },
                { label: "Features", action: () => scrollToSection("features") },
                {
                  label: "Capabilities",
                  action: () => scrollToSection("capabilities"),
                },
                { label: "Dashboard", href: "/dashboard" },
                { label: "Analyze Bill", href: "/analyze" },
                {
                  label: "Demo Access",
                  action: () => setModalOpen(true),
                },
              ].map((item, idx) => (
                <li key={item.label}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-baseline gap-4 py-2 text-left text-4xl font-semibold tracking-[-0.02em] sm:text-6xl"
                    >
                      <span className="text-base font-normal text-white/30 transition-colors group-hover:text-[#cf8047]">
                        0{idx + 1}
                      </span>
                      <span className="text-white/70 transition-colors duration-300 group-hover:text-white">
                        {item.label}
                      </span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        item.action();
                      }}
                      className="group flex w-full items-baseline gap-4 py-2 text-left text-4xl font-semibold tracking-[-0.02em] sm:text-6xl"
                    >
                      <span className="text-base font-normal text-white/30 transition-colors group-hover:text-[#cf8047]">
                        0{idx + 1}
                      </span>
                      <span className="text-white/70 transition-colors duration-300 group-hover:text-white">
                        {item.label}
                      </span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="shell flex w-full flex-col justify-between gap-3 border-t border-white/10 px-5 py-6 text-xs uppercase tracking-[0.025em] text-white/45 sm:flex-row sm:px-8">
            <span>Local time — {clock.time}</span>
            <Link
              href={primaryHref}
              onClick={() => setMenuOpen(false)}
              className="text-white/70 hover:text-white hover:underline"
            >
              {user ? "Open Bill Analyzer →" : "Start Free Account →"}
            </Link>
          </div>
        </div>
      )}

      {/* Quick Demo Access Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[110] flex items-end justify-center bg-[#111111]/30 p-4 backdrop-blur-md sm:items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[32rem] overflow-hidden rounded-[2rem] bg-white p-6 shadow-2xl ring-1 ring-[#e6e5e2] sm:p-8"
          >
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-[#f1f0ee] text-[#111111]/60 transition hover:bg-[#e3e2df] hover:text-[#111111]"
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            <div className="mb-6 flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-[#111111]/60">
                <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
                <span>Quick Start</span>
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.01em] sm:text-3xl">
                Try VoltWise with Demo Data
              </h2>
              <p className="mt-1 text-sm text-[#111111]/60">
                Sign in with the pre-seeded evaluator account or create your own
                household profile.
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-[1.25rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs uppercase tracking-[0.025em] text-[#111111]/45">
                      Standard User Credentials
                    </div>
                    <div className="mt-1 font-medium text-[#111111]">
                      demo@voltwise.app
                    </div>
                    <div className="text-xs text-[#111111]/70">
                      Password: <code>DemoPass123!</code>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={copyDemoCreds}
                    className="rounded-full bg-[#0a0a0a] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#111111]/85"
                  >
                    {copiedDemo ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="rounded-[1.25rem] border border-[#0a0a0a] bg-[#0a0a0a] p-4 text-sm text-white">
                <div className="text-xs uppercase tracking-[0.025em] text-[#cf8047]">
                  Admin Portal Credentials (/admin)
                </div>
                <div className="mt-1 font-medium text-white">
                  admin@voltwise.app
                </div>
                <div className="text-xs text-white/75">
                  Password: <code>AdminPass123!</code>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <PillButton
                href="/login"
                variant="dark"
                withArrow
                arrow="up-right"
              >
                Log in Now
              </PillButton>
              <PillButton href="/register" variant="outline">
                Create New Account
              </PillButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
