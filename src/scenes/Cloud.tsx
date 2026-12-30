import { useEffect, useRef, useState } from "react";
import { REPO } from "@/lib/links";
import { cssColor, prefersCalm, square, useStage } from "@/lib/stage";

const ACCOUNTS = ["Main account", "Backup account", "Spare account"];
const KINDS = ["Voice", "Text", "Image", "Video"];

type Request = { u: number; to: number; off: number; speed: number; blue: boolean; y?: number; lostAt?: number };

/** The source block looks like the kind of request it sends. */
function glyph(kind: number, a: number, b: number, now: number): boolean {
  if (kind === 0) return Math.abs(b) <= Math.abs(3.6 * Math.cos(a * 0.9 + now / 260));
  if (kind === 1) return b % 2 === 0 && (b < 4 || a <= 0);
  if (kind === 2) return Math.abs(a) === 4 || Math.abs(b) === 4 || b > 1 - a * 0.5 || Math.hypot(a - 2, b + 2) < 1.3;
  return a >= -2 && Math.abs(b) <= (3 - a) * 0.8;
}

export function Cloud() {
  const [kind, setKind] = useState(0);
  const [up, setUp] = useState([true, true, true]);
  const [moved, setMoved] = useState(false);
  const active = up.indexOf(true);

  const live = useRef({ kind, up, active });
  useEffect(() => {
    live.current = { kind, up, active };
  }, [kind, up, active]);

  const toggle = (i: number) => {
    const next = up.map((v, k) => (k === i ? !v : v));
    setMoved(next.indexOf(true) !== active || moved);
    setUp(next);
  };

  const canvas = useStage(() => {
    const calm = prefersCalm();
    let requests: Request[] = [];
    let waited = 0;
    return (g, w, h, now, dt) => {
      const { kind, up, active } = live.current;
      const ink = cssColor("--ink");
      const blue = cssColor("--blue");
      const red = cssColor("--red");
      const small = w < 200;
      const cell = small ? 5 : 9;
      const sx = small ? 18 : 70;
      const from = sx + cell * 5.5;
      const mid = h / 2;

      for (let a = -4; a <= 4; a++) {
        for (let b = -4; b <= 4; b++) {
          if (small && Math.abs(a) > 3) continue;
          const on = glyph(kind, a, b, calm ? 0 : now);
          g.fillStyle = on ? blue : ink;
          g.globalAlpha = on ? 1 : 0.12;
          square(g, sx + a * cell, mid + b * cell, cell * (on ? 0.8 : 0.4));
        }
      }
      g.globalAlpha = 1;

      const path = (u: number, to: number, off: number) => {
        const ease = u * u * (3 - 2 * u);
        const end = to < 0 ? mid : (h * (to + 0.5)) / 3 + off * h * 0.2;
        return mid + (end - mid) * ease + off * (small ? 26 : 58) * Math.sin(Math.PI * Math.min(1, u + 0.12));
      };
      const size = small ? 4 : 7.5;

      if (calm) {
        const reach = active < 0 ? 0.3 : 1;
        for (let i = 0; i < 40; i++) {
          const u = (i / 40) * reach;
          g.fillStyle = active < 0 ? red : i % 3 ? ink : blue;
          square(g, from + (w - from) * u, path(u, active, Math.sin(i * 7) / 2), size);
        }
        return;
      }

      waited += dt;
      const every = small ? 22 : 11;
      while (waited > every) {
        waited -= every;
        if (requests.length < 320)
          requests.push({ u: 0, to: active, off: Math.random() - 0.5, speed: 0.75 + Math.random() * 0.5, blue: Math.random() < 0.3 });
      }
      requests = requests.filter((p) => p.u < 1 && !(p.lostAt !== undefined && p.u > p.lostAt + 0.12));
      for (const p of requests) {
        if (p.to < 0) p.to = active;
        else if (!up[p.to] && p.lostAt === undefined) {
          if (p.u < 0.72 && active >= 0) p.to = active;
          else p.lostAt = p.u;
        }
        const limit = p.to < 0 ? 0.3 + p.off * 0.12 : 1;
        p.u = Math.min(limit, p.u + (dt / 1500) * p.speed);
        const y = path(p.u, p.to, p.off);
        p.y = p.y === undefined ? y : p.y + (y - p.y) * Math.min(1, dt / 70);
        g.fillStyle = p.lostAt !== undefined || p.to < 0 ? red : p.blue ? blue : ink;
        square(g, from + (w - from) * p.u, p.y, size);
      }
    };
  });

  const what = KINDS[kind].toLowerCase();
  const where = active < 0 ? "" : ACCOUNTS[active].toLowerCase();

  return (
    <section className="scene" id="cloud">
      <h2>Pull the plug. It keeps answering.</h2>
      <p className="lead">
        <a href={`${REPO}/InferWeave`}>InferWeave</a> puts an AI model on a rented graphics card with a few lines of
        code. If one cloud account stops working, new requests go to the next.
      </p>
      <div className="pick" role="group" aria-label="What to run">
        {KINDS.map((k, i) => (
          <button key={k} type="button" aria-pressed={i === kind} onClick={() => setKind(i)}>
            {k}
          </button>
        ))}
      </div>
      <div className="cloud">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="accounts">
          {ACCOUNTS.map((name, i) => (
            <div key={name} className={`account${i === active ? " on" : ""}${up[i] ? "" : " off"}`}>
              <div>
                <strong>{name}</strong>
                <span>{!up[i] ? "Offline" : i === active ? "Answering" : "Ready"}</span>
              </div>
              <button
                type="button"
                className="btn alt small"
                aria-label={`${up[i] ? "Unplug" : "Plug in"} ${name.toLowerCase()}`}
                onClick={() => toggle(i)}
              >
                {up[i] ? "Unplug" : "Plug in"}
              </button>
            </div>
          ))}
        </div>
      </div>
      <p className="verdict short" role="status">
        {active < 0
          ? "All three are down. Plug one back in."
          : moved
            ? `New ${what} requests now go to the ${where}.`
            : `Every ${what} request goes to the ${where}.`}
      </p>
      <p className="note">A demo of the routing. No real cloud accounts are used here.</p>
    </section>
  );
}
