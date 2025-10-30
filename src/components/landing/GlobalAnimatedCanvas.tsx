"use client";

import { useEffect, useRef } from "react";

type NodePoint = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

/**
 * Subtle, low-opacity animated network background.
 * Listens for window event "globalCanvasPulse" to briefly accent-pulse.
 */
export default function GlobalAnimatedCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const nodes: NodePoint[] = [];
    const maxNodes = 60; // keep lightweight
    const accent = "#3B82F6";

    function resize() {
      if (!canvas || !ctx) return;
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.floor(clientWidth * DPR);
      canvas.height = Math.floor(clientHeight * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function initNodes() {
      if (!canvas) return;
      nodes.length = 0;
      const { clientWidth, clientHeight } = canvas;
      for (let i = 0; i < maxNodes; i++) {
        nodes.push({
          x: Math.random() * clientWidth,
          y: Math.random() * clientHeight,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
        });
      }
    }

    function step() {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // background ultra subtle
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }

      // draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            const t = 1 - dist / 120;
            const baseAlpha = 0.06 * t;
            const pulse = Math.max(0, pulseRef.current);
            const alpha = baseAlpha + pulse * 0.25 * t;
            ctx.strokeStyle = pulse > 0 ? `${accent}${alphaToHex(alpha)}` : `rgba(0,0,0,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = Math.max(0, pulseRef.current);
        const alpha = 0.25 + pulse * 0.6;
        ctx.fillStyle = pulse > 0 ? `${accent}${alphaToHex(alpha)}` : `rgba(0,0,0,${alpha * 0.15})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // decay pulse
      if (pulseRef.current > 0) {
        pulseRef.current = Math.max(0, pulseRef.current - 0.02);
      }

      animationFrameId = requestAnimationFrame(step);
    }

    function alphaToHex(a: number) {
      const clamped = Math.max(0, Math.min(1, a));
      const hex = Math.round(clamped * 255)
        .toString(16)
        .padStart(2, "0");
      return hex;
    }

    function handlePulse() {
      pulseRef.current = 1; // will decay
    }

    resize();
    initNodes();
    step();

    const ro = new ResizeObserver(() => {
      resize();
      initNodes();
    });
    ro.observe(canvas);

    window.addEventListener("globalCanvasPulse", handlePulse as EventListener);

    return () => {
      cancelAnimationFrame(animationFrameId);
      ro.disconnect();
      window.removeEventListener("globalCanvasPulse", handlePulse as EventListener);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 opacity-60 [mix-blend-mode:normal]"
    />
  );
}


