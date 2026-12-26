import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { Strength } from "../../src/pages/Strength";
import type { CheckResponse } from "../../src/core/strength/model";

const workers: TestWorker[] = [];
class TestWorker {
  id = -1;
  calls = 0;
  stopped = false;
  onmessage?: (e: { data: CheckResponse }) => void;
  onmessageerror?: () => void;
  onerror?: (e: Event) => void;
  constructor() {
    workers.push(this);
  }
  postMessage({ id }: { id: number }) {
    this.id = id;
    this.calls++;
  }
  terminate() {
    this.stopped = true;
  }
  finish(success = true) {
    this.onmessage?.({
      data: {
        id: this.id,
        result: success
          ? {
              level: 2,
              characters: 4,
              categories: ["Uppercase"],
              signals: ["repeat"],
            }
          : null,
      },
    });
  }
}
vi.mock("../../src/core/strength/strength.worker.ts?worker&inline", () => ({
  default: TestWorker,
}));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  workers.length = 0;
});
async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    await vi.dynamicImportSettled();
  });
}
async function setup() {
  render(<Strength />);
  await advance(0);
  const input = screen.getByLabelText("Sample password") as HTMLInputElement;
  const latest = () => workers[workers.length - 1]!;
  const meter = () =>
    screen.getByRole("progressbar").getAttribute("aria-valuenow");
  const enter = (length = 4) =>
    fireEvent.input(input, { target: { value: "X".repeat(length) } });
  const clear = () =>
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  return { input, latest, meter, enter, clear };
}

it("defers input method composition and debounces edits before contacting the worker", async () => {
  const { input, latest, meter, enter } = await setup();
  fireEvent.input(input, { target: { value: "X" }, isComposing: true });
  await advance(500);
  expect(latest().calls).toBe(0);
  fireEvent.compositionEnd(input);
  await advance(100);
  enter();
  await advance(199);
  expect(latest().calls).toBe(0);
  await advance(1);
  expect(latest().calls).toBe(1);
  act(() => latest().finish());
  expect(meter()).toBe("2");
});
it("cancels work before the debounce expires and drops the old field on clear", async () => {
  const { input, latest, meter, enter, clear } = await setup();
  enter();
  clear();
  await advance(9000);
  expect(latest().calls).toBe(0);
  expect(latest().stopped).toBe(true);
  expect(input.isConnected || input.value.length > 0).toBe(false);
  expect(meter()).toBe("0");
});
it("rejects late events after edits, clears and exit", async () => {
  const { input, latest, meter, enter, clear } = await setup();
  enter();
  await advance(210);
  const first = latest();
  enter(5);
  expect(first.stopped).toBe(true);
  await advance(210);
  const second = latest();
  expect(first === second).toBe(false);
  act(() => first.finish());
  expect(meter()).toBe("0");
  clear();
  act(() => second.finish());
  expect(meter()).toBe("0");
  expect(input.value.length).toBe(0);
  expect(second.stopped).toBe(true);
});
it("times out a stalled worker and ignores its eventual response", async () => {
  const { latest, meter, enter } = await setup();
  enter();
  await advance(8300);
  const stopped = latest();
  expect(stopped.stopped).toBe(true);
  act(() => stopped.finish());
  expect(meter()).toBe("0");
  expect(screen.getByRole("alert").textContent).toContain("could not run");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await advance(210);
  act(() => latest().finish());
  expect(meter()).toBe("2");
});
it("returns no estimate on worker error, message error or an invalid assessment", async () => {
  const { latest, meter, enter } = await setup();
  for (const failure of ["error", "message", "empty"]) {
    enter();
    await advance(210);
    act(() => {
      if (failure === "error") latest().onerror?.(new Event("error"));
      else if (failure === "message") latest().onmessageerror?.();
      else latest().finish(false);
    });
    expect(meter()).toBe("0");
    expect(latest().stopped).toBe(true);
    expect(screen.getByRole("alert").textContent).toContain("could not run");
  }
});
it("clears the native control and terminates the worker at unmount", async () => {
  const { latest, input, enter } = await setup();
  enter();
  await advance(210);
  cleanup();
  expect(latest().stopped).toBe(true);
  expect(input.value.length).toBe(0);
});
