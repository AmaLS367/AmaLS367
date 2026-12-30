import { useEffect, useRef, useState } from "react";
import { REPO } from "@/lib/links";
import { cssColor, prefersCalm, square, useStage } from "@/lib/stage";

type Service = { name: string; load: number; state: string; bad: boolean };
type Line = { text: string; tone?: "key" | "ok" };
type Phase = "idle" | "investigating" | "asking" | "fixing" | "fixed";

const CALM_LOAD = [0.24, 0.18, 0.3];
const healthy = (): Service[] =>
  ["Storefront", "Payments", "Database"].map((name, i) => ({ name, load: CALM_LOAD[i], state: "Healthy", bad: false }));

function Chart({ service }: { service: Service }) {
  const live = useRef(service);
  useEffect(() => {
    live.current = service;
  }, [service]);

  const ref = useStage(() => {
    const history: { value: number; bad: boolean }[] = [];
    const tick = prefersCalm() ? 700 : 70;
    let level = live.current.load;
    let waited = 0;
    return (g, w, h, _now, dt) => {
      const step = w < 500 ? 8 : 10;
      const count = Math.ceil(w / step);
      const rows = Math.floor(h / step);
      while (history.length < count) history.unshift({ value: level + (Math.random() - 0.5) * 0.14, bad: false });
      waited += dt;
      while (waited > tick) {
        waited -= tick;
        const { load, bad } = live.current;
        level += (load - level) * 0.13;
        const noise = (Math.random() - 0.5) * (bad ? 0.2 : 0.14);
        history.push({ value: Math.max(0.06, Math.min(1, level + noise)), bad });
      }
      while (history.length > count) history.shift();

      const ink = cssColor("--ink");
      const red = cssColor("--red");
      history.forEach(({ value, bad }, x) => {
        const filled = Math.round(value * rows);
        for (let y = 0; y < rows; y++) {
          const lit = y < filled;
          g.fillStyle = lit && bad ? red : ink;
          g.globalAlpha = lit ? 1 : 0.1;
          square(g, x * step + step / 2, h - y * step - step / 2, step * (lit ? 0.78 : 0.4));
        }
      });
      g.globalAlpha = 1;
    };
  });

  return (
    <div>
      <h3>
        {service.name}
        <b className={service.bad ? "bad" : undefined}>{service.state}</b>
      </h3>
      <div className="plot">
        <canvas ref={ref} aria-hidden="true" />
      </div>
    </div>
  );
}

export function Fault() {
  const [services, setServices] = useState(healthy);
  const [log, setLog] = useState<Line[]>([{ text: "Everything is quiet." }]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [declined, setDeclined] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const say = (text: string, tone?: Line["tone"]) => setLog((l) => [...l, { text, tone }]);
  const set = (i: number, patch: Partial<Service>) =>
    setServices((all) => all.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const play = (steps: [number, () => void][]) => {
    timers.current = steps.map(([at, run]) => setTimeout(run, at));
  };

  const breakIt = () => {
    setPhase("investigating");
    setDeclined(false);
    setLog([{ text: "Payments are failing." }]);
    set(1, { load: 0.92, bad: true, state: "Failing" });
    play([
      [900, () => set(0, { load: 0.72, bad: true, state: "Slow" })],
      [1400, () => say("Reading metrics and logs.")],
      [2900, () => say("The database is fine. Payments cannot get a connection to it.")],
      [4600, () => say("Checking what changed recently.")],
      [6100, () => say("Found it: a config change 4 minutes ago cut connections from 50 to 5.", "key")],
      [7200, () => { say("Suggested fix: undo that change."); setPhase("asking"); }],
    ]);
  };

  const wait = () => {
    setDeclined(true);
    say("Fine. Nothing changes until you approve.");
  };

  const fix = () => {
    setPhase("fixing");
    say("Undoing the change.");
    play([
      [900, () => set(1, healthy()[1])],
      [1600, () => { set(0, healthy()[0]); say("Checking that it really helped."); }],
      [3300, () => { say("Payments are back.", "ok"); setPhase("fixed"); }],
    ]);
  };

  return (
    <section className="scene" id="fault">
      <h2>Go ahead, break the server.</h2>
      <p className="lead">
        <a href={`${REPO}/FaultWarden`}>FaultWarden</a> is an AI that investigates outages. It finds the cause and
        suggests a fix, then waits for a person to say yes.
      </p>
      <div className="fault">
        <div className="charts">
          {services.map((s) => (
            <Chart key={s.name} service={s} />
          ))}
        </div>
        <div>
          <ol className="log" aria-live="polite">
            {log.map((l) => (
              <li key={l.text} className={l.tone}>
                {l.text}
              </li>
            ))}
          </ol>
          <div className="acts">
            {(phase === "idle" || phase === "fixed") && (
              <button type="button" className="btn" onClick={breakIt}>
                {phase === "idle" ? "Break it" : "Break it again"}
              </button>
            )}
            {phase === "asking" && (
              <>
                <button type="button" className="btn" onClick={fix}>
                  Approve the fix
                </button>
                {!declined && (
                  <button type="button" className="btn alt" onClick={wait}>
                    Not yet
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <p className="note">A staged incident that follows how FaultWarden works.</p>
    </section>
  );
}
