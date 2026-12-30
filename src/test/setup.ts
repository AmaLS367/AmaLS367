import "@testing-library/jest-dom/vitest";

// jsdom has no canvas; scenes skip drawing when there is no context.
HTMLCanvasElement.prototype.getContext = () => null;

// Newer Node versions define their own empty localStorage that hides the jsdom one.
const saved = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => saved.set(key, value),
  clear: () => saved.clear(),
});
