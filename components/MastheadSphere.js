import { useEffect, useRef } from "react";

const PERIOD_MS = 6000; // one full turn

const norm = ([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const LIGHT = norm([-0.45, 0.6, 0.66]);
const HALF = norm([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
const ROLL = (-18 * Math.PI) / 180; // axis leans like a globe
const PITCH = (20 * Math.PI) / 180;

// Lighting and surface coordinates never change, only the longitude offset does.
function prepare(size) {
  const pixels = [];
  const r = size / 2;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + 0.5 - r) / r;
      const y = (r - py - 0.5) / r;
      const d = Math.hypot(x, y);
      const alpha = Math.max(0, Math.min(1, (1 - d) * r + 0.5));
      if (!alpha) continue;
      const nx = d > 1 ? x / d : x;
      const ny = d > 1 ? y / d : y;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const ax = nx * Math.cos(ROLL) - ny * Math.sin(ROLL);
      const ay = nx * Math.sin(ROLL) + ny * Math.cos(ROLL);
      const by = ay * Math.cos(PITCH) - nz * Math.sin(PITCH);
      const bz = ay * Math.sin(PITCH) + nz * Math.cos(PITCH);
      const diffuse = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const spec = Math.pow(Math.max(0, nx * HALF[0] + ny * HALF[1] + nz * HALF[2]), 34);
      pixels.push({
        i: (py * size + px) * 4,
        alpha: alpha * 255,
        lon: Math.atan2(ax, bz),
        lat: Math.asin(Math.max(-1, Math.min(1, by))),
        ring: Math.hypot(ax, bz), // fades the texture out at the poles
        shade: (0.24 + 0.82 * diffuse) * (0.72 + 0.28 * nz),
        spec,
      });
    }
  }
  return pixels;
}

export default function MastheadSphere() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let size, image, pixels, frame;

    const draw = (turn) => {
      const data = image.data;
      for (const p of pixels) {
        const lon = p.lon - turn;
        // Uneven polished-metal light and dark, wrapped around the ball so the turn shows.
        // Whole-number multiples of lon keep the wrap seamless.
        const sheen =
          0.3 * Math.sin(2 * lon + 2.4 * p.lat) +
          0.17 * Math.sin(3 * lon - 3.1 * p.lat + 1.7) +
          0.09 * Math.sin(5 * lon + 4.3 * p.lat + 0.6);
        const value = 188 * p.shade * (1 + sheen * p.ring) + 165 * p.spec;
        data[p.i] = data[p.i + 1] = data[p.i + 2] = value;
        data[p.i + 3] = p.alpha;
      }
      context.putImageData(image, 0, 0);
    };

    let start;
    const tick = (now) => {
      if (start === undefined) start = now;
      draw((((now - start) % PERIOD_MS) / PERIOD_MS) * Math.PI * 2);
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      const next = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 3));
      if (next && next !== size) {
        size = next;
        canvas.width = canvas.height = size;
        image = context.createImageData(size, size);
        pixels = prepare(size);
      }
      if (!pixels) return;
      canvas.style.background = "none";
      if (still.matches) draw(0);
      else frame = requestAnimationFrame(tick);
    };

    run();
    window.addEventListener("resize", run);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", run);
      still.removeEventListener("change", run);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="mastheadSphere" aria-hidden="true" />
      <style jsx>{`
        .mastheadSphere { display: block; flex: none; width: 54px; height: 54px; border-radius: 50%; background: radial-gradient(circle at 35% 29%, #fafafa 0%, #d2d2d2 19%, #a6a6a6 38%, #747474 60%, #474747 82%, #272727 100%); }
        @media (max-width: 720px) { .mastheadSphere { width: 40px; height: 40px; } }
      `}</style>
    </>
  );
}
