import { afterEach, expect, it, vi } from "vitest";
import {
  contactUrl,
  sendContact,
  validate,
  type Message,
} from "../../src/features/contact";
const action = "https://formspree.io/f/abc12345";
const sample: Message = {
  name: " Test Visitor ",
  email: "reader@example.com",
  category: "Generator support",
  subject: "Help using a generator",
  message: "How do I change the separator?",
  consent: false,
};
afterEach(() => vi.unstubAllGlobals());
it("accepts only a single HTTPS Formspree endpoint and excludes the placeholder", () => {
  expect(contactUrl(action)).toBe(action);
  for (const value of [
    null,
    "",
    "https://formspree.io/f/YOUR_FORM_ID",
    "https://formspree.io.invalid/f/abc12345",
    action + "?a",
    action + "/redirect",
    action + "#tag",
    action.replace("https:", "http:"),
    action + ";",
    "/f/abc12345",
  ]) {
    expect(contactUrl(value)).toBeNull();
  }
});
it("validates each field and rejects unexpected topics and multiline subjects", () => {
  expect(validate(sample)).toEqual({});
  const errors = validate({
    ...sample,
    name: " ",
    email: "a@x",
    category: "not a topic",
    subject: "one\ntwo",
    message: "   short  ",
  });
  expect(Object.keys(errors)).toEqual([
    "name",
    "email",
    "category",
    "subject",
    "message",
  ]);
  expect(
    validate({ ...sample, message: "a".repeat(3001) }).message,
  ).toBeDefined();
});
it("refuses invalid destinations and incomplete messages before sending", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const signal = new AbortController().signal;
  await expect(
    sendContact("https://example.org", sample, signal),
  ).rejects.toThrow();
  await expect(
    sendContact(action, { ...sample, name: "" }, signal),
  ).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});
it("submits only the explicit contact fields without cookies or a referrer", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal("fetch", fetch);
  const signal = new AbortController().signal;
  const extra = { ...sample, unrelated: "ignored" };
  await expect(sendContact(action, extra, signal)).resolves.toBe("sent");
  expect(fetch).toHaveBeenCalledTimes(1);
  const [url, opts] = fetch.mock.calls[0]!;
  expect(url).toBe(action);
  expect(opts).toMatchObject({
    method: "POST",
    signal,
    referrerPolicy: "no-referrer",
    credentials: "omit",
    redirect: "error",
    headers: { Accept: "application/json" },
  });
  expect(Object.fromEntries(opts.body.entries())).toEqual({
    ...sample,
    name: "Test Visitor",
    consent: "No",
    _gotcha: "",
  });
});
it.each([
  [429, "limited"],
  [400, "invalid"],
  [422, "invalid"],
  [500, "failed"],
  [200, "failed"],
] as const)(
  "handles an unsuccessful response with status %i",
  async (status, outcome) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { ok: false, errors: [{ message: "provider" }] },
            { status },
          ),
        ),
    );
    await expect(
      sendContact(action, sample, new AbortController().signal),
    ).resolves.toBe(outcome);
  },
);
