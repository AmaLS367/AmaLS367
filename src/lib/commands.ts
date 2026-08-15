import { projectsData } from "@/data/projects";
import { stackData } from "@/data/stack";
import { contactsData } from "@/data/contacts";
import { servicesData } from "@/data/services";
import { C } from "@/data/theme";

export type TerminalLine = {
  text: string;
  color: string;
  w: string;
  echo: boolean;
};

export function makeLine(text: string, color?: string, w?: string, echo?: boolean): TerminalLine {
  return { text, color: color ?? C.tx, w: w ?? "400", echo: !!echo };
}

export function getBanner(): TerminalLine[] {
  return [
    makeLine("ama.dev", C.cy, "800"),
    makeLine("backend · automation · desktop tools · self-hosted", C.te, "600"),
    makeLine("type 'help' for commands  ·  'cat <project>' to inspect a project", C.mu, "400"),
    makeLine("")
  ];
}

export type TerminalAction =
  | { type: "none" }
  | { type: "openUrl"; url: string };

export type CommandResult = {
  lines: TerminalLine[];
  action: TerminalAction;
};

export function execCommand(raw: string): CommandResult {
  const cmd = (raw ?? "").trim();
  if (!cmd) return { lines: [], action: { type: "none" } };
  const parts = cmd.split(/\s+/);
  const base = parts[0].toLowerCase();
  const arg = parts.slice(1).join(" ").toLowerCase();
  const projectNames = projectsData.map((p) => p.name);

  if (base === "help") {
    return {
      action: { type: "none" },
      lines: [
      makeLine("COMMANDS", C.cy, "700"),
      makeLine("  help                 show this list"),
      makeLine("  ls [projects]        list sections or projects"),
      makeLine("  whoami               who I am"),
      makeLine("  skills               tech stack summary"),
      makeLine("  services             what I build"),
      makeLine("  cat <project>        show project details"),
      makeLine("  case <project>       show case study (problem → solution → result)"),
      makeLine("  open <project>       open the project repo"),
      makeLine("  hire                 how to hire me"),
      makeLine("  contact              how to reach me"),
      makeLine("  github               open GitHub profile"),
      makeLine("  telegram             open Telegram"),
      makeLine("  clear                clear the screen"),
      makeLine("")
      ]
    };
  }

  if (base === "ls") {
    if (arg.startsWith("project")) return { action: { type: "none" }, lines: [makeLine(projectNames.join("   "), C.te), makeLine("")] };
    return { action: { type: "none" }, lines: [makeLine("projects/   stack/   services/   contact/   about.txt", C.te), makeLine("")] };
  }

  if (base === "whoami") {
    return {
      action: { type: "none" },
      lines: [
      makeLine("Levon Levonyan (amadev)", C.cy, "700"),
      makeLine("Backend & Automation Engineer.", C.te),
      makeLine("I build practical systems for real workflows: APIs, automations, desktop"),
      makeLine("tools, document engines, data tools, and self-hosted platforms."),
      makeLine("")
      ]
    };
  }

  if (base === "about" || (base === "cat" && (arg === "about" || arg === "about.txt"))) {
    return {
      action: { type: "none" },
      lines: [
      makeLine("amals367", C.cy, "700"),
      makeLine("Backend, automation & desktop-tools developer."),
      makeLine("I build practical systems for real workflows: APIs, automations, desktop"),
      makeLine("tools, document engines, data tools, and self-hosted platforms."),
      makeLine("")
      ]
    };
  }

  if (base === "lucy") {
    return {
      action: { type: "none" },
      lines: [
      makeLine("Hi! I am Lucy, Levon's resident AI agent & system orchestrator. 🤖✨", C.cy),
      makeLine("Operating system and automated workflows running smoothly!", C.mu),
      makeLine("")
      ]
    };
  }

  if (base === "hire") {
    return {
      action: { type: "none" },
      lines: [
      makeLine("how to hire me", C.cy, "700"),
      makeLine("  telegram:  https://t.me/Amanel0", C.te),
      makeLine("  email:     amalsdev367@gmail.com", C.te),
      makeLine(""),
      makeLine("I'm open to: project work, integrations, automation, document engines,"),
      makeLine("backend APIs, desktop tools, bots, scrapers, and CRM integrations."),
      makeLine("")
      ]
    };
  }

  if (base === "projects") return { action: { type: "none" }, lines: [makeLine(projectNames.join("   "), C.te), makeLine("")] };

  if (base === "skills" || base === "stack") {
    const out: TerminalLine[] = [];
    stackData.forEach((g) => {
      out.push(makeLine(g.label.toUpperCase(), C.cy, "700"));
      out.push(makeLine("  " + g.items.join("  "), C.mu));
    });
    out.push(makeLine(""));
    return { action: { type: "none" }, lines: out };
  }

  if (base === "services") {
    const out: TerminalLine[] = [makeLine("what I build:", C.cy, "700")];
    servicesData.forEach((s) => {
      out.push(makeLine("  " + s.name, C.te));
      out.push(makeLine("    " + s.description, C.mu));
    });
    out.push(makeLine(""));
    return { action: { type: "none" }, lines: out };
  }

  if (base === "contact") {
    const out: TerminalLine[] = [makeLine("how to reach me:", C.cy, "700")];
    contactsData.forEach((c) =>
      out.push(makeLine("  " + (c.key + ":").padEnd(10) + c.value + "   " + c.href))
    );
    out.push(makeLine(""));
    return { action: { type: "none" }, lines: out };
  }

  if (base === "github") {
    return {
      action: { type: "openUrl", url: "https://github.com/AmaLS367" },
      lines: [makeLine("→ https://github.com/AmaLS367", C.te), makeLine("")]
    };
  }

  if (base === "telegram") {
    return {
      action: { type: "openUrl", url: "https://t.me/Amanel0" },
      lines: [makeLine("→ https://t.me/Amanel0", C.te), makeLine("")]
    };
  }

  if (base === "cat") {
    const p = projectsData.find((x) => x.name.toLowerCase() === arg);
    if (!p) return { action: { type: "none" }, lines: [makeLine("cat: " + (arg || "?") + ": no such project. try 'ls projects'.", C.red), makeLine("")] };
    const out: TerminalLine[] = [
      makeLine(p.name, C.cy, "700"),
      makeLine(p.tagline, C.te),
      makeLine(""),
      makeLine(p.overview),
      makeLine(""),
      makeLine("highlights", C.cy, "700")
    ];
    p.highlights.forEach((h) => out.push(makeLine("  • " + h)));
    out.push(makeLine(""));
    out.push(makeLine("stack:  " + p.stack.join(", "), C.mu));
    out.push(makeLine("status: " + p.status + "   ·   " + p.link.label + ": " + p.link.href, C.mu));
    out.push(makeLine(""));
    return { action: { type: "none" }, lines: out };
  }

  if (base === "case") {
    const p = projectsData.find((x) => x.name.toLowerCase() === arg);
    if (!p) return { action: { type: "none" }, lines: [makeLine("case: " + (arg || "?") + ": no such project. try 'ls projects'.", C.red), makeLine("")] };
    return {
      action: { type: "none" },
      lines: [
      makeLine(p.name + " — case study", C.cy, "700"),
      makeLine(""),
      makeLine("problem", C.te, "700"),
      makeLine("  " + p.problem),
      makeLine(""),
      makeLine("solution", C.te, "700"),
      makeLine("  " + p.solution),
      makeLine(""),
      makeLine("result", C.te, "700"),
      makeLine("  " + p.result),
      makeLine(""),
      makeLine("stack:  " + p.stack.join(", "), C.mu),
      makeLine(p.link.label + ":     " + p.link.href, C.mu),
      makeLine("")
      ]
    };
  }

  if (base === "open") {
    const p = projectsData.find((x) => x.name.toLowerCase() === arg);
    if (!p) return { action: { type: "none" }, lines: [makeLine("open: " + (arg || "?") + ": no such project.", C.red), makeLine("")] };
    return {
      action: { type: "openUrl", url: p.link.href },
      lines: [makeLine("opening " + p.name + " → " + p.link.href, C.te), makeLine("")]
    };
  }

  if (base === "echo") return { action: { type: "none" }, lines: [makeLine(parts.slice(1).join(" ")), makeLine("")] };
  if (base === "date") return { action: { type: "none" }, lines: [makeLine(new Date().toString(), C.mu), makeLine("")] };
  if (base === "clear") return { action: { type: "none" }, lines: [] };
  if (base === "banner") return { action: { type: "none" }, lines: getBanner() };
  if (base === "sudo") return { action: { type: "none" }, lines: [makeLine("nice try. permission denied.", C.am), makeLine("")] };

  return { action: { type: "none" }, lines: [makeLine("command not found: " + base + "  —  type 'help'", C.red), makeLine("")] };
}
