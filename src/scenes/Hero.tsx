import { useEffect, useRef, useState, type CSSProperties } from "react";
import { bitAt, bitKind, bitsPerNumber, columnWidth, randomWeight, toBf16 } from "@/lib/bits";
import { cssColor, prefersCalm, runStage } from "@/lib/stage";

type Dot = { col: number; bit: number; index: number; kind: 0 | 1 | 2; y: number; ox: number; oy: number; vx: number; vy: number };
type Ripple = { x: number; y: number; at: number };

const FONT = '"Onest Variable"';
const LEVELS = 8;

/** Fills the letters AMA with the bits of random BF16 weights. */
function buildDots(w: number, h: number) {
  const small = w < 760;
  const step = small ? 6.2 : Math.max(8.5, w / 160);
  const cols = Math.ceil(w / step / 32) * 32;
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const m = mask.getContext("2d", { willReadFrequently: true });
  const dots: Dot[] = [];
  if (!m) return { dots, cols, step };

  m.font = `800 100px ${FONT}, sans-serif`;
  const size = Math.min((100 * w * (small ? 0.92 : 0.9)) / m.measureText("AMA").width, h * 0.68);
  m.font = `800 ${size}px ${FONT}, sans-serif`;
  m.textAlign = "center";
  m.textBaseline = "middle";
  m.fillText("AMA", w / 2, h * (small ? 0.31 : 0.35));
  const pixels = m.getImageData(0, 0, w, h).data;
  const left = (w - cols * step) / 2;

  for (let row = 0; row < Math.ceil(h / step); row++) {
    let word = 0;
    for (let col = 0; col < cols; col++) {
      const index = col % 16;
      if (index === 0) word = toBf16(randomWeight());
      const x = Math.floor(left + (col + 0.5) * step);
      const y = (row + 0.5) * step;
      if (x < 0 || x >= w || y >= h || pixels[(Math.floor(y) * w + x) * 4 + 3] <= 120) continue;
      dots.push({ col, index, bit: bitAt(word, index), kind: bitKind(index), y, ox: 0, oy: 0, vx: 0, vy: 0 });
    }
  }
  return { dots, cols, step };
}

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(0);
  const [squeeze, setSqueeze] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    const area = el?.parentElement;
    if (!el || !area) return;
    const calm = prefersCalm();
    let { dots, cols, step } = { dots: [] as Dot[], cols: 0, step: 1 };
    let centers = new Float32Array(0);
    let born = 0;
    let width = 0;
    let height = 0;
    let sq = goal.current;
    let ripples: Ripple[] = [];
    let touching = false;
    const target = { x: 0, y: 0 };
    const light = { x: 0, y: 0 };

    const rebuild = () => {
      if (!width || !height) return;
      ({ dots, cols, step } = buildDots(width, height));
      centers = new Float32Array(cols);
      if (!born) {
        born = performance.now();
        light.x = target.x = width * 0.3;
        light.y = target.y = height * 0.35;
      }
    };

    const stop = runStage(
      el,
      (g, w, h, now, ms) => {
        const dt = Math.min(2.5, ms / 16.7);
        sq += (goal.current - sq) * (calm ? 1 : Math.min(1, 0.16 * dt));
        if (Math.abs(goal.current - sq) < 0.0004) sq = goal.current;

        let total = 0;
        for (let c = 0; c < cols; c++) {
          const cw = columnWidth(c % 16, sq);
          centers[c] = total + cw / 2;
          total += cw;
        }
        const left = (w - total * step) / 2;

        if (!touching && !calm) {
          const a = now / 2600;
          target.x = w * (0.5 + 0.42 * Math.sin(a));
          target.y = h * (0.35 + 0.13 * Math.cos(a * 1.7));
        }
        light.x += (target.x - light.x) * Math.min(1, 0.12 * dt);
        light.y += (target.y - light.y) * Math.min(1, 0.12 * dt);
        ripples = ripples.filter((r) => now - r.at < 1500);

        const reach = w < 760 ? 62 : 115;
        const glowReach = w < 760 ? 130 : 270;
        const sweep = calm ? Infinity : ((now - born) / 1000) * w * 1.05;
        const damp = Math.pow(0.83, dt);
        const buckets: number[][] = Array.from({ length: 3 * (LEVELS + 1) }, () => []);

        for (const p of dots) {
          const home = left + centers[p.col] * step;
          let x = home + p.ox;
          let y = p.y + p.oy;
          const dx = x - light.x;
          const dy = y - light.y;
          const dist = Math.hypot(dx, dy) || 1;

          if (!calm) {
            if (touching && dist < reach) {
              const push = ((reach - dist) / reach) * 5 * dt;
              p.vx += (dx / dist) * push;
              p.vy += (dy / dist) * push;
            }
            for (const r of ripples) {
              const ex = home - r.x;
              const ey = p.y - r.y;
              const e = Math.hypot(ex, ey) || 1;
              const wave = 1 - Math.abs(e - (now - r.at) * 0.9) / 70;
              if (wave <= 0) continue;
              const push = wave * 2.6 * (1 - (now - r.at) / 1500) * dt;
              p.vx += (ex / e) * push;
              p.vy += (ey / e) * push;
            }
            p.vx = (p.vx - p.ox * 0.045 * dt) * damp;
            p.vy = (p.vy - p.oy * 0.045 * dt) * damp;
            p.ox += p.vx * dt;
            p.oy += p.vy * dt;
            x = home + p.ox;
            y = p.y + p.oy;
          }

          const age = sweep - home;
          const share = columnWidth(p.index, sq);
          if (age < 0 || share < 0.06) continue;
          const fresh = calm ? 0 : Math.max(0, 1 - age / (w * 0.3));
          const near = Math.max(0, 1 - dist / glowReach);
          const glow = near * near * (3 - 2 * near);
          const alpha = Math.min(1, (p.bit ? 1 : 0.24 + glow * 0.26) + fresh * 0.6);
          const size = Math.min(0.96, (p.bit ? 0.8 : 0.46) + fresh * 0.25) * Math.min(1, share * 1.25) * step;
          buckets[p.kind * (LEVELS + 1) + Math.max(1, Math.round(alpha * LEVELS))].push(x - size / 2, y - size / 2, size);
        }

        const colors = [cssColor("--red"), cssColor("--blue"), cssColor("--ink")];
        buckets.forEach((b, i) => {
          if (!b.length) return;
          g.fillStyle = colors[Math.floor(i / (LEVELS + 1))];
          g.globalAlpha = (i % (LEVELS + 1)) / LEVELS;
          for (let j = 0; j < b.length; j += 3) g.fillRect(b[j], b[j + 1], b[j + 2], b[j + 2]);
        });
        g.globalAlpha = 1;
      },
      (w, h) => {
        width = w;
        height = h;
        rebuild();
      },
    );

    // The letters are sampled from the font, so sample again once it has loaded.
    let gone = false;
    document.fonts?.load(`800 100px ${FONT}`).then(() => {
      if (!gone) rebuild();
    }, () => {});

    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      touching = true;
      target.x = e.clientX - box.left;
      target.y = e.clientY - box.top;
    };
    const leave = () => {
      touching = false;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") touching = false;
    };
    const down = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      ripples.push({ x: e.clientX - box.left, y: e.clientY - box.top, at: performance.now() });
    };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("pointercancel", leave);
    area.addEventListener("pointerup", up);
    el.addEventListener("pointerdown", down);
    return () => {
      gone = true;
      stop();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointercancel", leave);
      area.removeEventListener("pointerup", up);
      el.removeEventListener("pointerdown", down);
    };
  }, []);

  const change = (value: number) => {
    goal.current = value;
    setSqueeze(value);
  };

  return (
    <header className="hero">
      <canvas ref={canvas} role="img" aria-label="The name AMA drawn with the bits of AI model weights" />
      <div className="hero-row">
        <h1>I make AI faster, lighter, and easier to trust.</h1>
        <div className="squeeze">
          <label htmlFor="squeeze">
            <span>Drag to compress</span>
            <output htmlFor="squeeze">{bitsPerNumber(squeeze).toFixed(1)} of 16 bits</output>
          </label>
          <input
            id="squeeze"
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={squeeze}
            aria-valuetext={`${bitsPerNumber(squeeze).toFixed(1)} of 16 bits`}
            style={{ "--p": `${squeeze * 100}%` } as CSSProperties}
            onChange={(e) => change(Number(e.target.value))}
          />
          <p>
            {squeeze > 0.97
              ? "A third smaller. Drag back and every bit returns."
              : "Blue bits barely change. AmaFloat packs them."}
          </p>
        </div>
      </div>
    </header>
  );
}
