import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../../src/app/App";
import { Select } from "../../src/components/Select";
import { NotificationProvider } from "../../src/components/Notifications";
import { Contact } from "../../src/pages/Contact";
import { Security } from "../../src/pages/Security";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new Error("Unexpected network request")),
  );
  history.replaceState(null, "", "/#/");
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it("keeps theme and first-visit preferences across support navigation, then discards the draft", async () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Remember theme" }));
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  const open = screen.getByRole("button", { name: "Open navigation" });
  fireEvent.click(open);
  fireEvent.keyDown(open, { key: "Tab" });
  expect(document.activeElement?.textContent).toBe("Overview");
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(document.activeElement).toBe(open);
  fireEvent.click(open);
  fireEvent.pointerDown(screen.getByRole("main"));
  expect(open.getAttribute("aria-expanded")).toBe("false");
  const navigate = (route: string) => {
    history.pushState(null, "", "/#" + route);
    fireEvent.popState(window);
  };
  navigate("/contact");
  fireEvent.change(await screen.findByLabelText("Subject"), {
    target: { value: "A temporary draft" },
  });
  navigate("/generator/custom");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Custom password",
  );
  navigate("/contact");
  expect((screen.getByLabelText("Subject") as HTMLInputElement).value).toBe("");
  expect(localStorage.length).toBe(2);
  expect(fetch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "AegisKey home",
  );
});
it("offers a readable draft without sending or storing it, then dismisses the clipboard notice", async () => {
  vi.useFakeTimers();
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  const { container } = render(
    <NotificationProvider>
      <Contact />
    </NotificationProvider>,
  );
  const form = screen.getByRole("form");
  const submit = () => fireEvent.submit(form);
  submit();
  expect(container.querySelectorAll(".field-error").length).toBe(5);
  const set = (id: string, value: string) =>
    fireEvent.change(container.querySelector("#support-" + id)!, {
      target: { value },
    });
  set("name", "Guest");
  set("email", "guest@example.com");
  set("subject", "Help with words");
  set("message", "How can I change the case?");
  fireEvent.click(screen.getByRole("combobox"));
  fireEvent.click(screen.getByRole("option", { name: "General question" }));
  fireEvent.click(screen.getByRole("checkbox"));
  expect(container.querySelectorAll(".field-error").length).toBe(0);
  if (form.getAttribute("action")?.endsWith("/YOUR_FORM_ID")) {
    submit();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy draft" }));
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    const notice = container.querySelector(".flash")!;
    expect(notice.textContent).toBe("Draft copied");
    fireEvent.mouseEnter(notice);
    act(() => vi.advanceTimersByTime(6000));
    expect(container.querySelector(".flash")).not.toBeNull();
    fireEvent.mouseLeave(notice);
    act(() => vi.advanceTimersByTime(6000));
    expect(container.querySelector(".flash")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Edit draft" }));
  }
  fireEvent(window, new Event("pagehide"));
  expect((screen.getByLabelText("Subject") as HTMLInputElement).value).toBe("");
  expect(fetch).not.toHaveBeenCalled();
  expect(localStorage.length).toBe(0);
  Reflect.deleteProperty(navigator, "clipboard");
});
it("supports keyboard pagination, type-ahead and dismissal with no accidental changes", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <Select
      label="Count"
      value="1"
      options={Array.from({ length: 20 }, (_, n) => [
        String(n + 1),
        String(n + 1),
      ])}
      onChange={change}
    />,
  );
  const menu = screen.getByRole("combobox");
  await user.click(menu);
  await user.keyboard(
    "{End}{PageUp}{PageDown}{Home}{ArrowDown}{ArrowUp}{Escape}",
  );
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(change).not.toHaveBeenCalled();
  await user.keyboard("18{Enter}");
  expect(change).toHaveBeenCalledWith("18");
  await user.click(menu);
  await user.keyboard("{ArrowDown}{Tab}");
  expect(change).toHaveBeenCalledWith("2");
  await user.click(menu);
  await user.click(document.body);
  expect(screen.queryByRole("listbox")).toBeNull();
});
it("moves focus to the requested guide section without changing the route", () => {
  const { container } = render(<Security />);
  const nav = screen.getByRole("navigation", { name: "On this page" });
  const section = container.querySelectorAll(
    ".article-body h2",
  )[1] as HTMLElement;
  section.scrollIntoView = vi.fn();
  fireEvent.click(
    within(nav).getByRole("button", { name: "Random generation" }),
  );
  expect(document.activeElement).toBe(section);
  expect(section.scrollIntoView).toHaveBeenCalledTimes(1);
});
