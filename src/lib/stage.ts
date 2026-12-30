import { useEffect, useRef } from "react";

export type Draw = (g: CanvasRenderingContext2D, w: number, h: number, now: number, dt: number) => void;

export const prefersCalm = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export const cssColor = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function square(g: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  g.fillRect(x - size / 2, y - size / 2, size, size);
}

/** Runs `draw` every frame, but only while the canvas is on screen. */
export function runStage(canvas: HTMLCanvasElement, draw: Draw, onResize?: (w: number, h: number) => void): () => void {
  const g = canvas.getContext("2d");
  if (!g || typeof IntersectionObserver === "undefined" || typeof ResizeObserver === "undefined") return () => {};

  let w = 0;
  let h = 0;
  let visible = false;
  let last = 0;
  let raf = 0;

  const loop = (now: number) => {
    const dt = Math.min(50, now - last || 16);
    last = now;
    g.clearRect(0, 0, w, h);
    if (w > 0 && h > 0) draw(g, w, h, now, dt);
    raf = requestAnimationFrame(loop);
  };

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.clientWidth === w && canvas.clientHeight === h) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    onResize?.(w, h);
  });
  resize.observe(canvas);

  const watch = new IntersectionObserver((entries) => {
    const next = entries[entries.length - 1].isIntersecting;
    if (next === visible) return;
    visible = next;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(loop);
  });
  watch.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    watch.disconnect();
  };
}

/** Binds a stage to a canvas. `create` runs once, so its closure can hold the animation state. */
export function useStage(create: () => Draw) {
  const ref = useRef<HTMLCanvasElement>(null);
  const factory = useRef(create);
  useEffect(() => (ref.current ? runStage(ref.current, factory.current()) : undefined), []);
  return ref;
}
