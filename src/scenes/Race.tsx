import { useEffect, useRef, useState } from "react";
import { REPO } from "@/lib/links";

const ANSWER =
  "A black hole is a place where so much matter is packed into so little space that not even light can leave. Picture a waterfall: far upstream you can still swim away. But there is a line past which the water falls faster than you can paddle. For a black hole, that line is called the event horizon. From outside we only see a shadow and the glowing gas around it. The strangest part is time: the closer you get to the line, the slower your clock runs for anyone watching from far away.";

/** About four characters per token, close to the English average. */
const TOKENS = ANSWER.match(/[\s\S]{1,4}/g) ?? [];

/** Llama 3.1 8B on an RTX 5080 16 GB, from the AmaFloat community benchmarks. */
const LANES = [
  { name: "Regular", speed: 5.3 },
  { name: "With AmaFloat", speed: 79.4 },
];

export function Race() {
  const [seconds, setSeconds] = useState<number | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const written = LANES.map((l) => Math.min(TOKENS.length, Math.floor((seconds ?? 0) * l.speed)));
  const fastDone = written[1] === TOKENS.length;

  const start = () => {
    cancelAnimationFrame(raf.current);
    const from = performance.now();
    const tick = () => {
      const t = (performance.now() - from) / 1000;
      setSeconds(t);
      if (t * LANES[0].speed < TOKENS.length) raf.current = requestAnimationFrame(tick);
    };
    tick();
  };

  return (
    <section className="scene" id="race">
      <h2>Same AI. Same graphics card.</h2>
      <p className="lead">
        One is a regular model. The other is the same model packed with{" "}
        <a href={`${REPO}/AmaFloat`}>AmaFloat</a>, my open-source engine.
      </p>
      <button type="button" className="btn" onClick={start} disabled={seconds !== null && !fastDone}>
        {fastDone ? "Race again" : "Start the race"}
      </button>
      <div className="lanes">
        {LANES.map((lane, i) => (
          <div key={lane.name} className={i ? "lane fast" : "lane"}>
            <h3>{lane.name}</h3>
            <p>{TOKENS.slice(0, written[i]).join("")}</p>
            <strong className="percent">{Math.floor((written[i] / TOKENS.length) * 100)}%</strong>
            <small>{lane.speed} tokens per second</small>
          </div>
        ))}
      </div>
      <p className="verdict" role="status">
        {fastDone &&
          `Done in ${(TOKENS.length / LANES[1].speed).toFixed(1)} s. The regular one needs ${Math.round(TOKENS.length / LANES[0].speed)} s because it does not fit on the card. AmaFloat made it a third smaller, so it fits.`}
      </p>
      <p className="note">
        The speed is real: Llama 3.1 8B on an RTX 5080 16 GB, measured by the community. The answer text is a sample.
      </p>
    </section>
  );
}
