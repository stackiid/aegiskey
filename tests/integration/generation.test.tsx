import { webcrypto } from "node:crypto";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  ResultPanel,
  type Generated,
} from "../../src/features/generators/ResultPanel";
import { GeneratorPage } from "../../src/pages/GeneratorPage";
import { formats } from "../../src/features/formats";

beforeEach(() => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const button = (name: string) => screen.getByRole("button", { name });
const visible = () => document.querySelectorAll(".secret");
const masks = () => document.querySelectorAll(".output-mask").length;
const output = () => document.querySelector(".output-list") !== null;
const submit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^Generate / }));
  });
};
function pending<T>() {
  let finish!: (value: T) => void;
  const promise = new Promise<T>((resolve) => {
    finish = resolve;
  });
  return { promise, finish };
}

it("preserves the selected batch size but removes results on edits and page exit", async () => {
  render(<GeneratorPage format={formats[2]} />);
  fireEvent.click(screen.getByLabelText("Number of PINs"));
  fireEvent.click(document.querySelector('[role=option][data-value="4"]')!);
  fireEvent.click(screen.getByLabelText("Prevent adjacent repeats"));
  fireEvent.click(screen.getByLabelText("Prevent all digits being identical"));
  await submit();
  expect(masks()).toBe(4);
  fireEvent.click(button("Show all"));
  expect(
    [...visible()].every(
      (e) =>
        /^\d{6}$/.test(e.textContent ?? "") &&
        !/(\d)\1/.test(e.textContent ?? ""),
    ),
  ).toBe(true);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
  expect(output()).toBe(false);
  expect(button("Generate 4 PINs").hasAttribute("disabled")).toBe(true);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "5" } });
  await submit();
  expect(masks()).toBe(4);
  act(() => window.dispatchEvent(new Event("pagehide")));
  expect(output()).toBe(false);
});

it("never displays part of a batch when randomness fails after the first result", async () => {
  let draws = 0;
  vi.stubGlobal("crypto", {
    getRandomValues: (buf: Uint32Array) => {
      if (++draws > 6) throw new Error("internal test fault");
      return buf.fill(1);
    },
  });
  render(<GeneratorPage format={formats[2]} />);
  fireEvent.click(screen.getByLabelText("Number of PINs"));
  fireEvent.click(document.querySelector('[role=option][data-value="2"]')!);
  await submit();
  expect(draws).toBe(7);
  expect(output()).toBe(false);
  expect(screen.getByRole("status").textContent).toMatch(/^Generation failed/);
  expect(document.body.textContent?.includes("internal test fault")).toBe(
    false,
  );
});

it("aborts a pending batch on edits, ignoring a late completion", async () => {
  const deferred = pending<Generated>();
  let signal: AbortSignal | undefined;
  const generate = (s: AbortSignal) => {
    signal = s;
    return deferred.promise;
  };
  const { rerender } = render(
    <ResultPanel noun="passphrase" settings={1} generate={generate} />,
  );
  await submit();
  expect(screen.getByRole("status").textContent).toContain("Generating");
  rerender(<ResultPanel noun="passphrase" settings={2} generate={generate} />);
  expect(signal?.aborted).toBe(true);
  await act(async () =>
    deferred.finish({ value: "fixture", detail: "1 word" }),
  );
  expect(output()).toBe(false);
  expect(screen.getByRole("status").textContent).toBe("");
});

it("never copies automatically or reports a late clipboard result after Clear", async () => {
  const deferred = pending<void>();
  let calls = 0;
  const writeText = () => {
    calls++;
    return deferred.promise;
  };
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  try {
    render(<GeneratorPage format={formats[0]} />);
    fireEvent.click(screen.getByLabelText("Include every selected group"));
    await submit();
    expect(masks()).toBe(1);
    expect(calls).toBe(0);
    fireEvent.click(button("Copy"));
    expect(calls).toBe(1);
    fireEvent.click(button("Clear"));
    await act(async () => deferred.finish());
    expect(output()).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("");
    expect(document.activeElement === button("Generate password")).toBe(true);
  } finally {
    Reflect.deleteProperty(navigator, "clipboard");
  }
});

it("uses the custom alphabet literally and prevents contradictory required groups", async () => {
  render(<GeneratorPage format={formats[3]} />);
  fireEvent.click(button("Empty list"));
  expect(button("Generate password").hasAttribute("disabled")).toBe(true);
  const allowed = screen.getByLabelText("Allowed characters");
  fireEvent.change(allowed, { target: { value: "[a-z]" } });
  fireEvent.change(screen.getByLabelText(/Characters to exclude/), {
    target: { value: "az" },
  });
  fireEvent.click(screen.getByLabelText("Uppercase"));
  expect(button("Generate password").hasAttribute("disabled")).toBe(true);
  fireEvent.click(button("+ Uppercase"));
  fireEvent.click(screen.getByLabelText("Symbols / other"));
  await submit();
  fireEvent.click(button("Show"));
  expect(
    [...visible()].some((el) => {
      const v = el.textContent ?? "";
      return (
        v.length === 20 &&
        /[A-Z]/.test(v) &&
        ["[", "]", "-"].some((c) => v.includes(c)) &&
        [...v].every((c) => "[ABCDEFGHIJKLMNOPQRSTUVWXYZ-]".includes(c))
      );
    }),
  ).toBe(true);
  fireEvent.click(button("Hide"));
  expect(masks()).toBe(1);
});

it("performs real offline passphrase generation from the chosen controls", async () => {
  render(<GeneratorPage format={formats[1]} />);
  fireEvent.click(screen.getByLabelText("Prevent repeated words"));
  fireEvent.click(screen.getByLabelText("Digit"));
  fireEvent.click(screen.getByLabelText("Extra digits"));
  fireEvent.click(screen.getByRole("option", { name: "4 digits" }));
  fireEvent.click(screen.getByLabelText("Placement"));
  fireEvent.click(
    document.querySelector('[role=option][data-value="random"]')!,
  );
  await submit();
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  expect(masks()).toBe(1);
  fireEvent.click(button("Show"));
  expect(
    [...visible()].some((el) => {
      const v = el.textContent ?? "";
      return (
        /\d{4}-/.test(v) && new Set(v.replace(/\d/g, "").split("-")).size === 5
      );
    }),
  ).toBe(true);
});

it("keeps all four actions unavailable without a secure random source", () => {
  vi.stubGlobal("isSecureContext", false);
  for (const format of formats) {
    const view = render(<GeneratorPage format={format} />);
    expect(screen.getByRole("status").textContent).toContain(
      "Secure randomness",
    );
    expect(
      screen
        .getByRole("button", { name: /^Generate / })
        .hasAttribute("disabled"),
    ).toBe(true);
    view.unmount();
  }
});
