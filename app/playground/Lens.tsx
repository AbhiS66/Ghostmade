"use client";

import { useEffect, useRef } from "react";
import { Waves } from "lucide-react";

// Trace parallel light through a field of crossing waves. The overlapping rays
// along folds in the surface draw the bright caustics at the bottom of the pool.
function sunlight(width: number, height: number) {
  const light = new Float32Array(width * height);
  const min = Math.min(width, height);
  const unit = min / 260;
  const directions = Array.from({ length: 9 }, (_, i) => {
    const a = 2.4 * i + 0.2;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const f = (0.064 + i * i * 0.0021) / unit;
    const power = 0.37 / f;
    return { dx: dx * power, dy: dy * power, kx: dx * f, ky: dy * f, phase: 12 * i * i };
  });

  const margin = Math.ceil(23 * unit);
  const start = -margin;
  const end = width + margin;
  const scale = 3;
  const length = (end - start) * scale;
  const rowX = new Float32Array(length),
    rowY = new Float32Array(length);
  for (let j = start * scale; j < (height + margin) * scale; j++) {
    const y = j / scale;
    rowX.fill(0);
    rowY.fill(0);
    for (const wave of directions) {
      // Rotate a unit vector along the row instead of calling trig per ray.
      const increment = wave.kx / scale;
      const cos = Math.cos(increment),
        sin = Math.sin(increment);
      const phase = wave.kx * start + wave.ky * y + wave.phase;
      let c = Math.cos(phase),
        s = Math.sin(phase);
      for (let i = 0; i < length; i++) {
        rowX[i] += c * wave.dx;
        rowY[i] += c * wave.dy;
        const old = c;
        c = c * cos - s * sin;
        s = s * cos + old * sin;
      }
    }
    for (let i = 0; i < length; i++) {
      const u = start + i / scale + rowX[i],
        v = y + rowY[i];
      if (u < 0 || v < 0 || u >= width - 1 || v >= height - 1) continue;
      const x0 = u | 0,
        y0 = v | 0,
        a = u - x0,
        b = v - y0;
      const p = y0 * width + x0;
      light[p] += (1 - a) * (1 - b);
      light[p + 1] += a * (1 - b);
      light[p + width] += (1 - a) * b;
      light[p + width + 1] += a * b;
    }
  }

  const pool = document.createElement("canvas");
  pool.width = width;
  pool.height = height;
  const ctx = pool.getContext("2d")!;
  const pixels = ctx.createImageData(width, height);
  const out = pixels.data;
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const i = y * width + x;
      const l = light[i] / (scale * scale);
      const roll =
        Math.sin((x * 0.04) / unit + v * 3) * 0.4 + Math.cos((y * 0.045) / unit - u * 3) * 0.4;
      const deep = v * 0.66 + u * 0.3 + roll * 0.15;
      const spark = Math.pow(l, 0.94);
      const tx = (x + 1.9 * roll) / (unit * 39) + 0.3;
      const ty = (y + 1.2 * roll) / (unit * 39) + 0.1;
      const line = Math.min(Math.abs(Math.round(tx) - tx), Math.abs(Math.round(ty) - ty));
      const tile = Math.max(0, 1 - line * 44);
      out[4 * i] = 17 + spark * 29 + tile * 29 - 34 * deep;
      out[4 * i + 1] = 218 - 61 * deep + spark * 16 + tile * 18;
      out[4 * i + 2] = 211 - 17 * deep + spark * 11 + tile * 8;
      out[4 * i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return pool;
}

function poster(photo: HTMLImageElement, width: number, height: number) {
  const art = document.createElement("canvas");
  art.width = width;
  art.height = height;
  const ctx = art.getContext("2d")!;
  const small = Math.min(width, height);
  const ratio = Math.min(1, 262 / small);
  ctx.drawImage(sunlight(Math.round(width * ratio), Math.round(height * ratio)), 0, 0, width, height);

  // Air bubbles have a bright lower edge opposite the reflected sun.
  const bubbles = [
    [0.16, 0.37, 0.057],
    [0.114, 0.42, 0.019],
    [0.228, 0.23, 0.017],
    [0.17, 0.69, 0.026],
    [0.142, 0.733, 0.009],
    [0.78, 0.58, 0.038],
    [0.837, 0.526, 0.013],
    [0.823, 0.627, 0.009],
    [0.758, 0.19, 0.013],
    [0.892, 0.25, 0.034],
    [0.794, 0.82, 0.016],
    [0.299, 0.087, 0.01],
  ];
  for (const [u, v, f] of bubbles) {
    const x = u * width,
      y = v * height,
      r = f * small;
    const fill = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
    fill.addColorStop(0, "#d5ffff33");
    fill.addColorStop(0.72, "#007c955b");
    fill.addColorStop(0.88, "#aff9ffe0");
    fill.addColorStop(1, "#035e8b75");
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - r * 0.34, y - r * 0.48, r * 0.29, r * 0.15, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
  }

  ctx.save();
  ctx.translate(width * 0.5, height * 0.425);
  ctx.rotate(-0.29);
  const h = height * 0.762,
    w = (h * photo.naturalWidth) / photo.naturalHeight;
  ctx.shadowOffsetX = small * 0.035;
  ctx.shadowOffsetY = small * 0.055;
  ctx.shadowBlur = small * 0.06;
  ctx.shadowColor = "#00284ba6";
  ctx.drawImage(photo, -w / 2, -h / 2, w, h);
  ctx.restore();

  for (const [u, v, size] of [
    [0.295, 0.532, 0.045],
    [0.683, 0.247, 0.036],
    [0.72, 0.19, 0.017],
    [0.83, 0.75, 0.021],
  ]) {
    ctx.save();
    ctx.translate(u * width, v * height);
    ctx.rotate(0.14);
    ctx.scale(small * size, small * size);
    ctx.beginPath();
    ctx.moveTo(0, -1);
    for (let j = 0; j < 4; j++) {
      ctx.bezierCurveTo(0.08, -0.17, 0.15, -0.09, 0.83, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.closePath();
    ctx.fillStyle = "#fffad9";
    ctx.fill();
    ctx.restore();
  }
  return ctx.getImageData(0, 0, width, height);
}

function makeTank(source: ImageData, context: CanvasRenderingContext2D) {
  const { width, height } = source;
  const step = Math.max(2, Math.round(Math.min(width, height) / 133));
  const cols = Math.ceil(width / step) + 3,
    rows = Math.ceil(height / step) + 3;
  const pixels = context.createImageData(width, height);
  const from = source.data,
    to = pixels.data;
  const slopeX = new Float32Array(cols * rows),
    slopeY = new Float32Array(cols * rows);
  const damp = new Float32Array(cols * rows);
  for (let y = 1; y < rows - 1; y++)
    for (let x = 1; x < cols - 1; x++) {
      const edge = Math.min(x, y, cols - 1 - x, rows - 1 - y);
      damp[y * cols + x] = 0.989 - 0.11 * Math.max(0, 1 - edge / 7);
    }
  let current = new Float32Array(cols * rows),
    previous = new Float32Array(cols * rows);

  function press(u: number, v: number, power: number) {
    const cx = (u * width) / step + 1,
      cy = (v * height) / step + 1;
    const radius = power > 6 ? 4.8 : 3.2;
    const reach = Math.ceil(radius * 3);
    for (let y = Math.max(1, Math.floor(cy - reach)); y <= Math.min(rows - 2, cy + reach); y++) {
      for (let x = Math.max(1, Math.floor(cx - reach)); x <= Math.min(cols - 2, cx + reach); x++) {
        const r = ((x - cx) ** 2 + (y - cy) ** 2) / (radius * radius);
        const pulse = power * (1 - r) * Math.exp(-r);
        const index = y * cols + x;
        current[index] += pulse;
        previous[index] += pulse;
      }
    }
  }

  // The column of water kicked up by a single drop falls back twice. Keep
  // these secondary rings on the same simulation clock as the original impact.
  let echo: { u: number; v: number; power: number; age: number } | null = null;
  function strike(u: number, v: number, power: number) {
    press(u, v, power);
    if (power > 10) echo = { u, v, power, age: 0 };
  }

  // Fixed time steps keep the wave speed independent of display refresh rate.
  function advance() {
    if (echo) {
      echo.age++;
      if (echo.age === 14) press(echo.u, echo.v, echo.power * 0.66);
      if (echo.age === 27) {
        press(echo.u, echo.v, echo.power * 0.39);
        echo = null;
      }
    }
    for (let y = 1; y < rows - 1; y++) {
      const end = y * cols + cols - 1;
      for (let i = y * cols + 1; i < end; i++) {
        const laplacian =
          current[i - 1] + current[i + 1] + current[i - cols] + current[i + cols] - 4 * current[i];
        previous[i] = current[i] + damp[i] * (current[i] - previous[i]) + 0.443 * laplacian;
      }
    }
    const swap = current;
    current = previous;
    previous = swap;
  }

  function draw() {
    const strength = Math.min(width, height) * 0.026;
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        slopeX[i] = (current[i + 1] - current[i - 1]) * 0.5;
        slopeY[i] = (current[i + cols] - current[i - cols]) * 0.5;
      }

    // Interpolate normals from the inexpensive wave grid into the sharp photo.
    // A small chromatic offset and highlights follow the same refracted rays.
    let p = 0;
    for (let y = 0; y < height; y++) {
      const row = (1 + Math.floor(y / step)) * cols + 1;
      const b = (y % step) / step,
        a = 1 - b;
      let left = slopeX[row] * a + slopeX[row + cols] * b,
        top = slopeY[row] * a + slopeY[row + cols] * b;
      for (let x = 0, i = row + 1; x < width; i++) {
        const right = slopeX[i] * a + slopeX[i + cols] * b,
          bottom = slopeY[i] * a + slopeY[i + cols] * b;
        const dx = (right - left) / step,
          dy = (bottom - top) / step;
        const end = Math.min(x + step, width);
        for (; x < end; x++) {
          const tilt = 0.44 * left + 0.62 * top;
          const glow = Math.min(125, tilt * 48 + (left * left + top * top) * 12);
          const u = Math.max(0, Math.min(width - 1, Math.round(x + left * strength)));
          const v = Math.max(0, Math.min(height - 1, Math.round(y + top * strength)));
          const offset = (u + v * width) * 4;
          const fringe = Math.max(-3, Math.min(3, Math.round((left + top) * 1.55)));
          const split = u < 3 || u >= width - 3 ? 0 : fringe * 4;
          to[p++] = from[offset - split] + glow;
          to[p++] = from[offset + 1] + glow;
          to[p++] = from[offset + 2] + glow * 1.16;
          to[p++] = 255;
          left += dx;
          top += dy;
        }
        left = right;
        top = bottom;
      }
    }
    context.putImageData(pixels, 0, 0);
  }
  return { strike, advance, draw };
}

export function Lens() {
  const surface = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const splash = useRef(() => {});

  useEffect(() => {
    const canvas = surface.current!,
      photo = image.current!;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const lowPower = matchMedia("(pointer: coarse)").matches || navigator.hardwareConcurrency <= 4;
    const fps = lowPower ? 30 : 60;
    const positions = [
      [0.42, 0.3],
      [0.73, 0.56],
      [0.24, 0.49],
      [0.55, 0.62],
    ];
    let frame = 0,
      then = 0,
      elapsed = 0,
      remaining = 0,
      index = 0,
      lastDrag = 0;
    let inView = false,
      ready = false,
      disposed = false;
    let tank: ReturnType<typeof makeTank> | undefined;

    function play() {
      if (!frame && inView && !document.hidden && remaining > 0) frame = requestAnimationFrame(tick);
    }
    function tick(time: number) {
      frame = 0;
      if (!tank || !inView || document.hidden) return;
      if (then && time - then < 1000 / fps - 1) {
        play();
        return;
      }
      elapsed += then ? Math.min(48, time - then) : 16.67;
      then = time;
      while (elapsed >= 1000 / 120) {
        tank.advance();
        elapsed -= 1000 / 120;
        remaining--;
      }
      tank.draw();
      play();
    }
    function disturb(x: number, y: number, amount: number) {
      if (!tank) return;
      tank.strike(x, y, amount);
      if (reduce.matches) {
        remaining = 0;
        for (let i = 0; i < 29; i++) tank.advance();
        tank.draw();
      } else {
        remaining = 235;
        play();
      }
    }
    function drop() {
      const [x, y] = positions[index++ % positions.length];
      disturb(x, y, 28);
    }
    function resize() {
      if (!ready || disposed || !inView || !photo.naturalWidth || !ctx) return;
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(
        window.devicePixelRatio || 1,
        1.65,
        Math.sqrt((lowPower ? 175000 : 430000) / (width * height)),
      );
      const w = Math.round(scale * width),
        h = Math.round(scale * height);
      if (tank && canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      const source = poster(photo, w, h);
      tank = makeTank(source, ctx);
      ctx.putImageData(source, 0, 0);
      canvas.dataset.ready = "true";
      if (!reduce.matches) disturb(0.69, 0.45, 16);
    }
    function contact(e: PointerEvent) {
      const move = e.type === "pointermove";
      if (move && (reduce.matches || e.timeStamp - lastDrag < 28)) return;
      lastDrag = e.timeStamp;
      const rect = canvas.getBoundingClientRect();
      disturb(
        (e.clientX - rect.left) / rect.width,
        (e.clientY - rect.top) / rect.height,
        move ? (e.buttons ? 5.7 : 2.85) : 26,
      );
    }
    function visibility() {
      if (!inView || document.hidden || reduce.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        then = 0;
      } else play();
    }
    function load() {
      ready = true;
      resize();
    }
    const viewport = new IntersectionObserver(([item]) => {
      inView = item.isIntersecting;
      resize();
      visibility();
    });
    let resizeTimer = 0;
    const dimensions = new ResizeObserver(() => {
      if (!tank) {
        resize();
        return;
      }
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 100);
    });
    viewport.observe(canvas);
    dimensions.observe(canvas);
    canvas.addEventListener("pointerdown", contact);
    canvas.addEventListener("pointermove", contact);
    document.addEventListener("visibilitychange", visibility);
    reduce.addEventListener("change", visibility);
    photo.addEventListener("load", load);
    if (photo.complete) load();
    splash.current = drop;
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      viewport.disconnect();
      dimensions.disconnect();
      window.clearTimeout(resizeTimer);
      canvas.removeAttribute("data-ready");
      canvas.removeEventListener("pointerdown", contact);
      canvas.removeEventListener("pointermove", contact);
      document.removeEventListener("visibilitychange", visibility);
      reduce.removeEventListener("change", visibility);
      photo.removeEventListener("load", load);
      splash.current = () => {};
    };
  }, []);

  return (
    <div className="liquid-lens">
      <img ref={image} src="/images/gulp-sm.webp" alt="" draggable={false} />
      <canvas
        ref={surface}
        role="img"
        aria-label="A can of mango soda in a turquoise pool. Tap or drag to send ripples through the water."
      />
      <button type="button" className="stage-action" onClick={() => splash.current()}>
        <Waves size={19} aria-hidden="true" />
        Drop a pebble
      </button>
    </div>
  );
}
