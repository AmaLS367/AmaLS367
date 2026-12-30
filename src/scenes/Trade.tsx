import { useEffect, useRef, useState } from "react";
import { REPO } from "@/lib/links";
import { cssColor, prefersCalm, square, useStage } from "@/lib/stage";

const OFFERS = [
  { ask: "Buy $50 of Bitcoin?", why: "The price fell this week and trading is picking up. I would start small." },
  { ask: "Sell half of the Ethereum?", why: "It is up a lot since you bought it. Selling half locks in some of the gain." },
  { ask: "Move $100 into savings?", why: "It has been idle for a month. This option can be withdrawn at any time." },
];

type State = "waiting" | "approved" | "rejected";

const block = () =>
  Array.from({ length: 81 }, (_, i) => ({
    a: i % 9,
    b: Math.floor(i / 9),
    vx: (Math.random() - 0.5) * 0.5,
    vy: -Math.random() * 0.35,
  }));

export function Trade() {
  const [offer, setOffer] = useState(0);
  const [state, setState] = useState<State>("waiting");
  const live = useRef({ state, at: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    live.current = { state, at: performance.now() };
  }, [state, offer]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const decide = (next: State) => {
    setState(next);
    timer.current = setTimeout(() => {
      setOffer((o) => (o + 1) % OFFERS.length);
      setState("waiting");
    }, 2900);
  };

  const canvas = useStage(() => {
    const calm = prefersCalm();
    const pieces = block();
    let open = 0;
    return (g, w, h, now, dt) => {
      const { state, at } = live.current;
      const t = now - at;
      const step = w < 500 ? 9 : 13;
      const wall = w * 0.56;
      const mid = h / 2;
      const ink = cssColor("--ink");
      const blue = cssColor("--blue");
      const red = cssColor("--red");

      const wanted = state === "approved" && (calm || t < 2100) ? 1 : 0;
      open += (wanted - open) * (calm ? 1 : Math.min(1, dt / 130));
      for (let c = 0; c < 4; c++) {
        for (let y = step / 2; y < h; y += step) {
          const shifted = y + (y < mid ? -1 : 1) * open * step * 6.5;
          if (shifted < -step || shifted > h + step) continue;
          const alarm = state === "rejected" && t < 900 && Math.abs(y - mid) < step * 6;
          g.fillStyle = alarm ? red : ink;
          g.globalAlpha = alarm ? 1 : 0.85;
          square(g, wall + c * step, shifted, step * 0.76);
        }
      }

      const stop = wall - step * 9.8;
      const enter = calm ? 1 : 1 - Math.pow(1 - Math.min(1, t / 900), 3);
      let left = stop;
      if (state === "waiting") left = -step * 10 + (stop + step * 10) * enter;
      if (state === "approved") {
        const u = Math.min(1, Math.max(0, t - 280) / 1500);
        left = calm ? wall + step * 5 : stop + (w + step * 2 - stop) * u * u * (3 - 2 * u);
      }
      for (const p of pieces) {
        let x = left + p.a * step + step / 2;
        let y = mid + (p.b - 4) * step;
        let alpha = 1;
        if (state === "rejected") {
          if (calm) alpha = 0;
          else {
            x += p.vx * t * 0.35 - Math.min(40, t * 0.06);
            y += p.vy * t * 0.4 + t * t * 0.00042;
            alpha = Math.max(0, 1 - t / 1500);
          }
        }
        if (!alpha) continue;
        g.globalAlpha = alpha;
        g.fillStyle = state === "rejected" ? red : blue;
        square(g, x, y, step * 0.8);
      }
      g.globalAlpha = 1;
    };
  });

  const text = {
    waiting: OFFERS[offer],
    approved: { ask: "Approved. It goes through.", why: "The order passes the gate because you opened it." },
    rejected: { ask: "Rejected. Nothing happens.", why: "The AI cannot go around you." },
  }[state];

  return (
    <section className="scene" id="trade">
      <h2>The AI can ask. Only you can say yes.</h2>
      <p className="lead">
        <a href={`${REPO}/TradeMcp`}>TradeMcp</a> lets an AI assistant study the crypto market and suggest trades. Risky
        actions stop at a gate until a person approves them.
      </p>
      <div className="trade">
        <div>
          <div role="status">
            <p className="offer">{text.ask}</p>
            <p className="why">{text.why}</p>
          </div>
          <div className="acts">
            <button type="button" className="btn" disabled={state !== "waiting"} onClick={() => decide("approved")}>
              Approve
            </button>
            <button type="button" className="btn alt" disabled={state !== "waiting"} onClick={() => decide("rejected")}>
              Reject
            </button>
          </div>
        </div>
        <div className="gate">
          <canvas ref={canvas} aria-hidden="true" />
        </div>
      </div>
      <p className="note">A demo with made-up trades. Nothing is bought or sold.</p>
    </section>
  );
}
