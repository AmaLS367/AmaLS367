import { useState } from "react";
import { CONTACTS, MORE, REPO } from "@/lib/links";
import { Cloud } from "@/scenes/Cloud";
import { Fault } from "@/scenes/Fault";
import { Hero } from "@/scenes/Hero";
import { Race } from "@/scenes/Race";
import { Trade } from "@/scenes/Trade";

/** index.html sets data-theme before the first paint; dark is the default. */
function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  const other = theme === "dark" ? "light" : "dark";
  const change = () => {
    document.documentElement.dataset.theme = other;
    try {
      localStorage.setItem("theme", other);
    } catch {
      // Storage can be blocked; the switch still works for this visit.
    }
    setTheme(other);
  };
  return (
    <button type="button" className="btn alt small theme" aria-label={`Switch to ${other} theme`} onClick={change}>
      {other === "light" ? "Light" : "Dark"}
    </button>
  );
}

export default function App() {
  return (
    <>
      <ThemeButton />
      <Hero />
      <main>
        <Race />
        <Fault />
        <Cloud />
        <Trade />
        <section className="scene">
          <h2>More things I built</h2>
          <div className="more">
            {MORE.map((p) => (
              <a key={p.name} href={`${REPO}/${p.name}`}>
                <strong>{p.name}</strong>
                <span>{p.text}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer className="scene contacts">
        <h2>Say hi.</h2>
        {CONTACTS.map((c) => (
          <a key={c.name} href={c.href}>
            {c.name}
          </a>
        ))}
      </footer>
    </>
  );
}
