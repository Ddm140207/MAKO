"use client";
import { motion } from "framer-motion";

export default function MakoOrb() {
  return (
    <div className="relative mx-auto mb-6 h-24 w-24 overflow-hidden rounded-full border border-blue-200/20 bg-[radial-gradient(circle_at_32%_22%,#bfdbfe,#3b82f6_46%,#1e3a8a_88%)] dark:border-blue-900/40 dark:bg-[radial-gradient(circle_at_32%_22%,#93c5fd,#2563eb_46%,#0f172a_88%)]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mako-orb-clip">
            <circle cx="50" cy="50" r="46" />
          </clipPath>
        </defs>
        <g clipPath="url(#mako-orb-clip)">
          <motion.path
            d="M0 62 C 18 55, 36 69, 54 62 S 90 55, 108 62 V 100 H 0 Z"
            fill="#ffffff"
            opacity={0.1}
            animate={{ x: [0, -18, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M0 70 C 22 63, 44 77, 66 70 S 104 63, 132 70 V 100 H 0 Z"
            fill="#ffffff"
            opacity={0.06}
            animate={{ x: [0, -24, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.path
            d="M44 50 L 52 34 L 60 50 C 57 48, 52 47, 44 50 Z"
            fill="#1e3a8a"
            animate={{
              x: [-18, 18, -18],
              y: [0, -3, 0, 2, 0],
              opacity: [0, 1, 1, 0],
              scale: [0.92, 1, 1, 0.92],
            }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", times: [0, 0.18, 0.72, 1] }}
            style={{ originX: "50%", originY: "50%" }}
          />
        </g>
      </svg>
      <div className="absolute inset-0 rounded-full ring-1 ring-white/15 dark:ring-white/10" />
    </div>
  );
}