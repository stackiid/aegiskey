export const topics = [
  "General question",
  "Generator support",
  "Strength checker",
  "Report a problem",
  "Privacy and security",
  "Accessibility",
  "Feature request",
  "Partnerships and press",
  "Other",
] as const;
export const fields = [
  "name",
  "email",
  "category",
  "subject",
  "message",
] as const;
export type Field = (typeof fields)[number];
export type Message = Record<Field, string> & { consent: boolean };
export type Issues = Partial<Record<Field, string>>;

export function contactUrl(value: string | null) {
  return value &&
    value !== "https://formspree.io/f/YOUR_FORM_ID" &&
    /^https:\/\/formspree\.io\/f\/[a-z0-9_-]{4,64}$/i.test(value)
    ? value
    : null;
}
export function validate(data: Message) {
  const errors: Issues = {};
  const name = data.name.trim(),
    email = data.email.trim(),
    subject = data.subject.trim(),
    message = data.message.trim();
  if (!name || name.length > 80 || /[\r\n]/.test(name))
    errors.name = "Enter your name (up to 80 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.email = "Use an address such as name@example.com.";
  if (!topics.some((item) => item === data.category))
    errors.category = "Choose a topic for your message.";
  if (subject.length < 3 || subject.length > 120 || /[\r\n]/.test(subject))
    errors.subject = "Enter a subject between 3 and 120 characters.";
  if (message.length < 10 || message.length > 3000)
    errors.message = "Write between 10 and 3,000 characters.";
  return errors;
}
export async function sendContact(
  url: string,
  data: Message,
  signal: AbortSignal,
) {
  const action = contactUrl(url);
  if (!action || Object.keys(validate(data)).length)
    throw new Error("Invalid form or destination.");
  // Build an explicit allowlist. Do not serialize the document or application state.
  const body = new FormData();
  for (const key of fields) body.set(key, data[key].trim());
  body.set("consent", data.consent ? "Yes" : "No");
  body.set("_gotcha", "");
  const response = await fetch(action, {
    method: "POST",
    headers: { Accept: "application/json" },
    body,
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    cache: "no-store",
  });
  if (response.status === 429) return "limited";
  if (response.status === 422 || response.status === 400) return "invalid";
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("application/json")
  )
    return "failed";
  const reply: unknown = await response.json();
  return reply &&
    typeof reply === "object" &&
    !("errors" in reply) &&
    (("ok" in reply && reply.ok === true) ||
      (!("ok" in reply) && "next" in reply && typeof reply.next === "string"))
    ? "sent"
    : "failed";
}
