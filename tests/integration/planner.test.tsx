import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GeneratorPage } from "../../src/pages/GeneratorPage";
import { formats } from "../../src/features/formats";
afterEach(cleanup);
it("invalidates and recovers a blank character pool", async () => {
  const user = userEvent.setup();
  render(<GeneratorPage format={formats[0]} />);
  for (const name of ["Uppercase", "Lowercase", "Digits"]) {
    await user.click(screen.getByRole("checkbox", { name }));
  }
  expect(
    screen.getByText("Select at least one character group."),
  ).toBeDefined();
  await user.click(screen.getByRole("checkbox", { name: "Symbols" }));
  expect(screen.getByText("57.4")).toBeDefined();
});
it("invalidates unsafe custom separators and accepts punctuation", async () => {
  const user = userEvent.setup();
  render(<GeneratorPage format={formats[1]} />);
  await user.click(screen.getByRole("combobox", { name: "Separator" }));
  await user.click(
    document.querySelector('[role=option][data-value="custom"]')!,
  );
  const value = screen.getByLabelText("Custom separator");
  await user.clear(value);
  await user.type(value, "abc");
  expect(screen.getByText("Unavailable")).toBeDefined();
  expect(screen.getByRole("status").textContent).toContain("punctuation");
  await user.clear(value);
  await user.type(value, "::");
  expect(screen.getByText("64.6")).toBeDefined();
});

it("recomputes group counts after similar characters are excluded, even on an empty pool", async () => {
  const user = userEvent.setup();
  render(<GeneratorPage format={formats[0]} />);
  await user.click(
    screen.getByRole("checkbox", { name: "Capitalize first letter" }),
  );
  const toggle = screen.getByRole("switch", { name: /Exclude similar/ });
  await user.click(toggle);
  expect(screen.getByText(/56 choices per position/)).toBeDefined();
  expect(screen.getByText("92.9")).toBeDefined();
  await user.click(screen.getByRole("checkbox", { name: "Symbols" }));
  expect(screen.getByText(/68 choices per position/)).toBeDefined();
  for (const name of ["Lowercase", "Uppercase", "Symbols", "Digits"]) {
    await user.click(screen.getByRole("checkbox", { name }));
  }
  expect(screen.getByText("Unavailable")).toBeDefined();
  await user.click(screen.getByRole("checkbox", { name: "Digits" }));
  expect(screen.getByText("48.0")).toBeDefined();
  await user.click(toggle);
  expect(screen.getByText(/10 choices per position/)).toBeDefined();
});

it("models actual wordlist lengths and distinguishes fixed formatting from independent additions", async () => {
  const user = userEvent.setup();
  render(<GeneratorPage format={formats[1]} />);
  expect(screen.getByText("64.6")).toBeDefined();
  expect(screen.getByText("19–49 characters")).toBeDefined();
  await user.click(screen.getByRole("combobox", { name: "Separator" }));
  await user.click(document.querySelector('[role=option][data-value="_"]')!);
  await user.click(screen.getByRole("combobox", { name: "Letter case" }));
  await user.click(
    document.querySelector('[role=option][data-value="uppercase"]')!,
  );
  expect(screen.getByText("64.6")).toBeDefined();
  expect(screen.getByRole("img", { name: /Format example/ }).textContent).toBe(
    "WORD_WORD_WORD_WORD_WORD",
  );
  await user.click(screen.getByRole("checkbox", { name: "Digit" }));
  await user.click(screen.getByRole("checkbox", { name: "Symbol" }));
  expect(screen.getByText("71.5")).toBeDefined();
  expect(screen.getByText("21–51 characters")).toBeDefined();
  await user.click(screen.getByRole("combobox", { name: "Placement" }));
  await user.click(
    document.querySelector('[role=option][data-value="between"]')!,
  );
  expect(screen.getByText("92.2")).toBeDefined();
  expect(screen.getByText("27–57 characters")).toBeDefined();
  await user.click(screen.getByRole("combobox", { name: "Separator" }));
  await user.click(document.querySelector('[role=option][data-value=""]')!);
  expect(screen.getByText("Unavailable")).toBeDefined();
  expect(screen.getByText(/Joined words/)).toBeDefined();
});
