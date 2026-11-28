"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

type Dot = { bx: number; by: number; x: number; y: number; vx: number; vy: number; size: number; phase: number };

export default function DotMeshText({ text = "MAKO", className = "" }: { text?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let dots: Dot[] = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = container.clientWidth;
      const h = container.clientHeight || 220;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d")!;
      octx.fillStyle = "#fff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      const fontSize = Math.min(w / (text.length * 0.72), h * 0.82);
      octx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      octx.fillText(text, w / 2, h / 2);

      const img = octx.getImageData(0, 0, w, h);
      const step = 9;
      dots = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          if (img.data[i + 3] > 128) {
            dots.push({ bx: x, by: y, x, y, vx: 0, vy: 0, size: 2.6 + Math.random() * 1.4, phase: Math.random() * Math.PI * 2 });
          }
        }
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onLeave = () => { mouse.active = false; mouse.x = -9999; mouse.y = -9999; };

    const draw = (t: number) => {
      const w = container.clientWidth;
      const h = container.clientHeight || 220;
      ctx.clearRect(0, 0, w, h);
      const time = t * 0.001;
      const REPEL = 70;
      const REPEL_FORCE = 0.6;
      const SPRING = 0.08;
      const DAMP = 0.86;

      for (const d of dots) {
        // idle drift
        const driftX = Math.sin(time * 1.3 + d.phase) * 0.4;
        const driftY = Math.cos(time * 1.1 + d.phase * 1.7) * 0.4;

        // mouse repulsion
        if (mouse.active) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < REPEL && dist > 0.01) {
            const force = (1 - dist / REPEL) * REPEL_FORCE;
            d.vx += (dx / dist) * force;
            d.vy += (dy / dist) * force;
          }
        }

        // spring back to base + drift
        const targetX = d.bx + driftX;
        const targetY = d.by + driftY;
        d.vx += (targetX - d.x) * SPRING;
        d.vy += (targetY - d.y) * SPRING;
        d.vx *= DAMP;
        d.vy *= DAMP;
        d.x += d.vx;
        d.y += d.vy;

        const r = d.size + Math.sin(time * 2 + d.phase) * 0.5;
        const alpha = 0.72 + Math.sin(time * 1.7 + d.phase) * 0.22;
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.max(0.5, r), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(236, 232, 223, ${alpha})`;
        ctx.fill();
      }

      if (!media.matches) raf = requestAnimationFrame(draw);
    };

    build();
    raf = requestAnimationFrame(draw);

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("touchmove", (e) => {
      if (e.touches[0]) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
        mouse.active = true;
      }
    }, { passive: true });
    canvas.addEventListener("touchend", onLeave);

    const onResize = () => {
      cancelAnimationFrame(raf);
      build();
      raf = requestAnimationFrame(draw);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, [text]);

  return (
    <div className={`flex flex-col items-center gap-6 ${className}`}>
      <div className="pointer-events-none">
        <Image src="/assets/mako-logo.png" alt="MAKO" width={320} height={160} className="rounded-3xl h-40 w-auto drop-shadow-[0_0_60px_rgba(255,255,255,0.3)]" />
      </div>
      <div ref={containerRef} className="relative w-full" style={{ height: 220, contain: "layout", userSelect: "none", touchAction: "pan-y pinch-zoom" }}>
        <span className="sr-only">{text}</span>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full cursor-default" />
      </div>
    </div>
  );
}
