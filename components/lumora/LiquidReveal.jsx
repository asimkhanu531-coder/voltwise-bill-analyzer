"use client";

import { useEffect, useRef } from "react";

export default function LiquidReveal({
  baseSrc = "/hero/base.jpg",
  revealSrc = "/hero/reveal.jpg",
  brushRadius = 143,
  decay = 0.016,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const coverCanvas = document.createElement("canvas");
    const coverCtx = coverCanvas.getContext("2d");
    const brushCanvas = document.createElement("canvas");
    const brushCtx = brushCanvas.getContext("2d");

    const revealImg = new window.Image();
    revealImg.src = revealSrc;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let radius = brushRadius;
    let diam = Math.ceil(radius * 2);
    let coverReady = false;

    const points = [];
    let lastPoint = null;
    let idle = 0;
    let rafId = 0;

    function drawCover() {
      if (!revealImg.complete || !revealImg.naturalWidth || !width || !height) {
        return;
      }
      coverCanvas.width = width;
      coverCanvas.height = height;
      const imgRatio = revealImg.naturalWidth / revealImg.naturalHeight;
      const boxRatio = width / height;

      let dw = width;
      let dh = height;
      let dx = 0;
      let dy = 0;

      if (imgRatio > boxRatio) {
        dh = height;
        dw = height * imgRatio;
        dx = (width - dw) / 2;
      } else {
        dw = width;
        dh = width / imgRatio;
        dy = (height - dh) / 2;
      }
      coverCtx.clearRect(0, 0, width, height);
      coverCtx.drawImage(revealImg, dx, dy, dw, dh);
      coverReady = true;
    }

    function resize() {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      radius = brushRadius * dpr;
      diam = Math.ceil(radius * 2);
      brushCanvas.width = diam;
      brushCanvas.height = diam;
      drawCover();
    }

    revealImg.onload = () => drawCover();
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    function onPointerMove(e) {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) * dpr;
      const y = (e.clientY - rect.top) * dpr;

      if (x < -radius || x > width + radius || y < -radius || y > height + radius) {
        lastPoint = null;
        return;
      }

      if (!lastPoint) {
        points.push({ x, y });
        lastPoint = { x, y };
        return;
      }

      const dx = x - lastPoint.x;
      const dy = y - lastPoint.y;
      const dist = Math.hypot(dx, dy);
      const step = Math.max(radius * 0.3, 1);
      const n = Math.min(Math.ceil(dist / step), 60);

      for (let i = 1; i <= n; i++) {
        points.push({
          x: lastPoint.x + (dx * i) / n,
          y: lastPoint.y + (dy * i) / n,
        });
      }
      lastPoint = { x, y };
    }

    function stamp(x, y) {
      if (!coverReady) return;
      const half = diam / 2;
      brushCtx.clearRect(0, 0, diam, diam);
      brushCtx.globalCompositeOperation = "source-over";

      const grad = brushCtx.createRadialGradient(half, half, 0, half, half, radius);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.82)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      brushCtx.fillStyle = grad;
      brushCtx.fillRect(0, 0, diam, diam);

      brushCtx.globalCompositeOperation = "source-in";
      brushCtx.drawImage(
        coverCanvas,
        x - half,
        y - half,
        diam,
        diam,
        0,
        0,
        diam,
        diam
      );

      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(brushCanvas, x - half, y - half);
    }

    function tick() {
      const drawing = points.length > 0;
      if (drawing) {
        idle = 0;
      } else {
        idle += 1;
      }

      if (idle <= 120) {
        const fade = drawing ? decay : Math.min(decay + idle * 0.004, 0.5);
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = `rgba(0,0,0,${fade})`;
        ctx.fillRect(0, 0, width, height);

        if (drawing) {
          for (let i = 0; i < points.length; i++) {
            stamp(points[i].x, points[i].y);
          }
          points.length = 0;
        } else if (idle === 120) {
          ctx.clearRect(0, 0, width, height);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      ro.disconnect();
    };
  }, [revealSrc, brushRadius, decay]);

  return (
    <div ref={containerRef} className="absolute inset-0 z-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={baseSrc}
        alt="Minimalist smart electricity meter wall"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
