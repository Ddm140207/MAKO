"use client";
import { motion } from "framer-motion";

export default function Orb() {
  return (
    <div className="relative mx-auto h-40 w-40 overflow-hidden rounded-full border border-blue-300/20 bg-[radial-gradient(circle_at_30%_20%,#bfdbfe,#3b82f6_42%,#1e3a8a_88%)] shadow-[0_0_120px_rgba(59,130,246,0.45)]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="landing-orb-clip">
            <circle cx="50" cy="50" r="46" />
          </clipPath>
        </defs>
        <g clipPath="url(#landing-orb-clip)">
          <motion.path d="M0 64 C 18 57, 36 71, 54 64 S 90 57, 108 64 V 100 H 0 Z" fill="#ffffff" opacity={0.1} animate={{ x: [0, -18, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
          <motion.path d="M0 72 C 22 65, 44 79, 66 72 S 104 65, 132 72 V 100 H 0 Z" fill="#ffffff" opacity={0.06} animate={{ x: [0, -24, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} />
          <motion.path
            d="M44 50 L 52 34 L 60 50 C 57 48, 52 47, 44 50 Z"
            fill="#1e3a8a"
            animate={{ x: [-16, 16, -16], y: [0, -3, 0, 2, 0], opacity: [0, 1, 1, 0], scale: [0.92, 1, 1, 0.92] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", times: [0, 0.18, 0.72, 1] }}
            style={{ originX: "50%", originY: "50%" }}
          />
        </g>
      </svg>
      <div className="absolute inset-0 rounded-full ring-1 ring-white/15" />
    </div>
  );
}