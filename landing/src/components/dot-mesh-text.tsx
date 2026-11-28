"use client";

export default function DotMeshText({ text = "MAKO", className = "" }: { text?: string; className?: string }) {
  return (
    <div
      className={`relative w-full ${className}`}
      style={{ height: 264, contain: "layout", userSelect: "none", touchAction: "pan-y pinch-zoom" }}
      aria-hidden="true"
    >
      <span className="sr-only">{text}</span>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 264" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="mako-dot-pattern" patternUnits="userSpaceOnUse" width="9" height="9">
            <circle cx="4.5" cy="4.5" r="3.2" fill="#ECE8DF" />
          </pattern>
        </defs>
        <text
          x="50%"
          y="50%"
          dy="0.36em"
          textAnchor="middle"
          fill="url(#mako-dot-pattern)"
          style={{ fontFamily: "system-ui, -apple-system, sans-serif", fontWeight: 900, fontSize: 210, letterSpacing: "-0.04em" }}
        >
          {text}
        </text>
      </svg>
    </div>
  );
}
