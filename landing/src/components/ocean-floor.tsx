"use client";

import { useEffect, useRef } from "react";

export default function OceanFloor({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight || 320;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight || 320;
      ctx.clearRect(0, 0, w, h);
      const time = t * 0.001;

      // layered waves
      const waves = [
        { y: 0.18, amp: 14, freq: 0.008, speed: 0.4, color: "rgba(30, 64, 175, 0.35)" },
        { y: 0.28, amp: 18, freq: 0.006, speed: 0.3, color: "rgba(37, 99, 235, 0.3)" },
        { y: 0.4, amp: 12, freq: 0.01, speed: 0.5, color: "rgba(59, 130, 246, 0.25)" },
        { y: 0.52, amp: 16, freq: 0.007, speed: 0.35, color: "rgba(96, 165, 250, 0.2)" },
      ];
      for (const wave of waves) {
        ctx.fillStyle = wave.color;
        ctx.beginPath();
        ctx.moveTo(0, h * wave.y);
        for (let x = 0; x <= w; x += 8) {
          ctx.lineTo(x, h * wave.y + Math.sin(x * wave.freq + time * wave.speed) * wave.amp);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
      }

      // coral line at top
      ctx.strokeStyle = "rgba(30, 90, 140, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      for (let x = 0; x <= w; x += 10) {
        ctx.lineTo(x, 20 + Math.sin(x * 0.012 + time * 0.5) * 5);
      }
      ctx.stroke();

      // blue sand bottom
      const sandGrad = ctx.createLinearGradient(0, h * 0.88, 0, h);
      sandGrad.addColorStop(0, "rgba(15, 30, 60, 0.0)");
      sandGrad.addColorStop(0.4, "rgba(15, 30, 60, 0.5)");
      sandGrad.addColorStop(1, "rgba(8, 18, 40, 0.9)");
      ctx.fillStyle = sandGrad;
      ctx.fillRect(0, h * 0.88, w, h * 0.12);

      ctx.strokeStyle = "rgba(30, 64, 175, 0.25)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        const y = h * 0.9 + i * 3;
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 16) {
          ctx.lineTo(x, y + Math.sin(x * 0.03 + time * 0.3 + i) * 2);
        }
        ctx.stroke();
      }

      if (!media.matches) raf = requestAnimationFrame(draw);
    };

    build();
    raf = requestAnimationFrame(draw);
    const onResize = () => { cancelAnimationFrame(raf); build(); raf = requestAnimationFrame(draw); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);

  return (
    <div className={`relative ${className}`} style={{ height: 340 }}>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
    </div>
  );
}
