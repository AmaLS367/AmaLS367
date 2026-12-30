import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "@/App";

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const after = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  document.documentElement.dataset.theme = "dark";
  render(<App />);
});
afterEach(() => vi.useRealTimers());

it("switches the theme and remembers it", () => {
  press("Switch to light theme");
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("theme")).toBe("light");
});

it("links to the right contacts and never prints a star count", () => {
  expect(screen.getByRole("link", { name: "Telegram" })).toHaveAttribute("href", "https://t.me/Amanel0");
  expect(screen.getByRole("link", { name: "ama@amadev.tech" })).toHaveAttribute("href", "mailto:ama@amadev.tech");
  expect(document.body.textContent).not.toMatch(/\d+\s*(stars|★)/i);
});

it("compresses with the slider", () => {
  fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
  expect(screen.getByText("10.8 of 16 bits")).toBeInTheDocument();
});

it("finishes the fast lane long before the regular one", () => {
  press("Start the race");
  after(1700);
  expect(screen.getByText("100%")).toBeInTheDocument();
  expect(screen.getByText(/^Done in 1\.5 s\. The regular one needs 23 s/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Race again" })).toBeEnabled();
});

it("changes nothing on the server until a person approves", () => {
  press("Break it");
  after(7300);
  press("Not yet");
  after(20000);
  expect(screen.getByText("Failing")).toBeInTheDocument();
  press("Approve the fix");
  after(3400);
  expect(screen.getByText("Payments are back.")).toBeInTheDocument();
  expect(screen.getAllByText("Healthy")).toHaveLength(3);
});

it("moves requests to the next account that is up", () => {
  press("Unplug main account");
  expect(screen.getByText("New voice requests now go to the backup account.")).toBeInTheDocument();
  press("Unplug backup account");
  press("Unplug spare account");
  expect(screen.getByText("All three are down. Plug one back in.")).toBeInTheDocument();
  press("Plug in spare account");
  expect(screen.getByText("New voice requests now go to the spare account.")).toBeInTheDocument();
});

it("shows the next offer after a decision", () => {
  press("Reject");
  expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
  after(3000);
  expect(screen.getByText("Sell half of the Ethereum?")).toBeInTheDocument();
});
