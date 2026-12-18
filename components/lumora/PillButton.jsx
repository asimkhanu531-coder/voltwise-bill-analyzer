"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/lumora/Icons";

export default function PillButton({
  children,
  href,
  onClick,
  variant = "dark",
  withArrow = false,
  arrow = "right",
  type = "button",
  className = "",
}) {
  const variantClasses = {
    dark: "bg-[#0a0a0a] text-white",
    light: "bg-[#f1f0ee] text-[#111111]",
    outline: "border border-[#e6e5e2] bg-white/70 backdrop-blur-sm text-[#111111]",
  }[variant];

  const badgeClasses =
    variant === "dark"
      ? "bg-white text-[#0a0a0a]"
      : "bg-[#0a0a0a] text-white";

  const padding = withArrow ? "py-1.5 pl-6 pr-1.5" : "py-3.5 px-7";

  const arrowMove =
    arrow === "up-right"
      ? "group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
      : "group-hover:translate-x-[3px]";

  const content = (
    <span
      className={`group inline-flex items-center gap-3 rounded-full text-sm font-medium transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:scale-[1.04] ${padding} ${variantClasses} ${className}`}
    >
      <span>{children}</span>
      {withArrow && (
        <span
          className={`grid h-9 w-9 place-items-center rounded-full text-base transition-transform duration-300 ${badgeClasses}`}
        >
          {arrow === "up-right" ? (
            <ArrowUpRight className={`h-4 w-4 transition-transform duration-300 ${arrowMove}`} />
          ) : (
            <ArrowRight className={`h-4 w-4 transition-transform duration-300 ${arrowMove}`} />
          )}
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block">
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className="inline-block text-left">
      {content}
    </button>
  );
}
