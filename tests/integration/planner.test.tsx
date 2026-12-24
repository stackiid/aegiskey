import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormatPlanner } from "../../src/pages/FormatPlanner";
import { formats } from "../../src/features/formats";
afterEach(cleanup);
it("invalidates and recovers a blank character pool", async () => {
  const user = userEvent.setup();
  render(<FormatPlanner format={formats[0]} />);
  for (const name of ["Uppercase", "Lowercase", "Digits"]) {
    await user.click(screen.getByRole("checkbox", { name }));
  }
  expect(
    screen.getByText("Select at least one character group."),
  ).toBeDefined();
  await user.click(screen.getByRole("checkbox", { name: "Symbols" }));
  expect(screen.getByText("57.4")).toBeDefined();
});
it("rejects oversized or absent wordlists and clears stale analysis", async () => {
  const user = userEvent.setup();
  render(<FormatPlanner format={formats[1]} />);
  const input = screen.getByRole("spinbutton");
  await user.clear(input);
  expect(screen.getByText("Unavailable")).toBeDefined();
  await user.type(input, "100001");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  await user.clear(input);
  await user.type(input, "1024");
  expect(screen.getByText("50.0")).toBeDefined();
});
