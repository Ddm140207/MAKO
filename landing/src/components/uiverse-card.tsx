// From Uiverse.io by Prince4fff - https://uiverse.io/Prince4fff/slippery-baboon-37
// MIT License, Copyright (c) Prince4fff (Prince)
// Adapted to React + Tailwind for MAKO (dark theme, blue accent).

"use client";

// (no extra imports needed)

export default function UiverseCard({
  title,
  subtitle,
  href = "#",
  className = "",
}: {
  title: string;
  subtitle?: string;
  href?: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={`group liquid-glass relative block overflow-hidden rounded-2xl p-6 text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-blue-400/40 ${className}`}
    >
      {/* expanding circle */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -top-4 h-8 w-8 scale-100 rounded-full bg-blue-500 transition-transform duration-250 ease-out group-hover:scale-[21] group-hover:bg-blue-600"
        style={{ transformOrigin: "50% 50%" }}
      />
      {/* corner arrow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 flex h-8 w-8 items-center justify-center overflow-hidden rounded-bl-[32px] bg-blue-500 text-white"
      >
        <span className="-mb-1 -mr-1 font-mono text-sm">→</span>
      </span>
      <div className="relative z-10">
        <h3 className="text-base font-medium text-white transition-colors duration-300 group-hover:text-white">{title}</h3>
        {subtitle && (
          <p className="mt-2 text-sm leading-6 text-white/60 transition-colors duration-300 group-hover:text-white/80">
            {subtitle}
          </p>
        )}
      </div>
    </a>
  );
}
