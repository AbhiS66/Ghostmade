"use client";

import { useEffect, useRef } from "react";

// Sweep the previous screen away in phosphor strips, leaving the real image
// underneath. The canvas only runs while a new project is tuning in.
export function Signal({ source }: { source: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const previous = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const next = el.previousElementSibling as HTMLImageElement;
    const old = previous.current;
    previous.current = next;
    if (!old?.naturalWidth || old === next || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const width = el.width = Math.min(1440, Math.round(el.clientWidth * devicePixelRatio));
    const height = el.height = Math.round(width * el.clientHeight / el.clientWidth);
    if (!width || !height) return;
    const photoHeight = width * old.naturalHeight / old.naturalWidth;
    const pan = parseFloat(getComputedStyle(el.parentElement!).getPropertyValue("--pan")) || 0;
    const top = (height - photoHeight) * pan / 100;
    ctx.drawImage(old, 0, top, width, photoHeight);
    let frame = 0;
    let cancelled = false;
    let start = 0;
    const draw = (time: number) => {
      if (!start) start = time;
      const t = Math.min(1, (time - start) / 510);
      ctx.clearRect(0, 0, width, height);
      if (t >= 1) return;
      const scan = (1 - Math.pow(1 - t, 2)) * 1.48 - .23;
      const strip = Math.max(2, Math.round(height / 120));
      for (let y = 0; y < height; y += strip) {
        const d = y / height - scan;
        if (d < -.16) continue;
        const pull = Math.exp(-d * d * 95);
        const wobble = width * pull * (.075 * Math.sin(y / height * 19 + t * 12) + .018 * Math.sin(y * 777));
        if (d > -.01) {
          ctx.drawImage(old, 0, (y - top) * old.naturalWidth / width, old.naturalWidth,
            strip * old.naturalWidth / width, wobble, y, width, strip);
        }
        if (pull < .02) continue;
        ctx.fillStyle = `rgba(255,247,220,${pull * .75})`;
        ctx.fillRect(0, y, width, strip);
        ctx.fillStyle = y % (strip * 2) ? "#ff642b" : "#a68bfc";
        ctx.fillRect(width * (.5 + .51 * Math.sin(y * 213)), y, width * pull * .15, strip);
      }
      frame = requestAnimationFrame(draw);
    };
    next.decode().catch(() => {}).then(() => {
      if (!cancelled) frame = requestAnimationFrame(draw);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
    };
  }, [source]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
