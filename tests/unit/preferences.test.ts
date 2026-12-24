import { afterEach, expect, it, vi } from "vitest";
import {
  acknowledge,
  acknowledged,
  savedTheme,
  saveTheme,
} from "../../src/features/preferences";
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});
it("reads only supported values", () => {
  localStorage.setItem("aegiskey:theme:v1", "arbitrary");
  expect(savedTheme()).toBeNull();
  expect(acknowledged()).toBe(false);
});
it("writes the allowlisted preferences", () => {
  saveTheme("dark");
  acknowledge();
  expect(savedTheme()).toBe("dark");
  expect(acknowledged()).toBe(true);
  expect(Object.keys(localStorage).sort()).toEqual([
    "aegiskey:notice-ack:v1",
    "aegiskey:theme:v1",
  ]);
});
it("continues with blocked storage", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(savedTheme()).toBeNull();
  expect(() => acknowledge()).not.toThrow();
});
