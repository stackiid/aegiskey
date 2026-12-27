import { readFileSync } from "node:fs";
import { contactUrl } from "./src/features/contact.ts";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// A single edit to the literal form action also updates the production CSP.
const contact = readFileSync(
  new URL("./src/pages/Contact.tsx", import.meta.url),
  "utf8",
);
const action = contact.match(/<form\s+action="([^"]+)"/)?.[1];
const destination = contactUrl(action ?? null);
if (!destination && action !== "https://formspree.io/f/YOUR_FORM_ID")
  throw new Error(
    "Expected a Formspree action URL in Contact.tsx. See FORMSPREE.md.",
  );
const destinations = [
  destination,
  process.env.AEGIS_ANALYTICS === "plausible"
    ? "https://plausible.io/api/event"
    : null,
].filter(Boolean);
const policy = [
  "default-src 'none'",
  "script-src 'self'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self'",
  "font-src 'self'",
  destinations.length
    ? `connect-src ${destinations.join(" ")}`
    : "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "production-content-policy",
      apply: "build",
      transformIndexHtml() {
        return [
          {
            tag: "meta",
            attrs: { "http-equiv": "Content-Security-Policy", content: policy },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  ],
  build: { target: "es2022", modulePreload: false },
});
