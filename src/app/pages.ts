// Shared by React and the static site builder. No values come from the current URL.
export const canonicalRoot = "https://aegiskeygen.vercel.app/";
export const socialCard = {
  file: "social-preview.jpg",
  width: 2400,
  height: 1260,
  alt: "AegisKey shield on a green dial. Password generator & strength checker. Runs in your browser.",
} as const;
export const tagline = [
  "Protection You Can Feel.",
  "Privacy You Can Trust.",
] as const;
export const pages = {
  "/": "Password Generator & Strength Checker",
  "/formats": "Password Generators",
  "/generator/character": "Random Character Password Generator",
  "/generator/passphrase": "Random Passphrase Generator",
  "/generator/pin": "Numeric PIN Generator",
  "/generator/custom": "Custom Password Generator",
  "/strength-checker": "Password Strength Checker",
  "/about": "About AegisKey",
  "/security": "Security and Password Generation Methods",
  "/privacy-policy": "Privacy Policy",
  "/terms": "Terms and Conditions",
  "/contact": "Contact and Support",
} as const;
export type Route = keyof typeof pages;
export const descriptions: Record<Route, string> = {
  "/":
    tagline.join(" ") +
    " Generate passwords, passphrases and PINs or check a sample’s strength in your browser.",
  "/formats":
    "Compare character passwords, word-based passphrases, numeric PINs and custom alphabets. Pick the format that fits your account.",
  "/generator/character":
    "Generate a random password with up to 74 characters. Choose uppercase, lowercase, digits and symbols, and exclude lookalikes.",
  "/generator/passphrase":
    "Make a passphrase with up to 20 random words. Choose separators, capitalization and extra digits or symbols, with an offline list of 7,772 words.",
  "/generator/pin":
    "Create random numeric PINs with up to 64 digits. Keep leading zeroes and optionally avoid adjacent or identical repeats.",
  "/generator/custom":
    "Build a password using your own set of allowed characters. Exclude characters and require specific groups to meet site rules.",
  "/strength-checker":
    "Check a sample password for repeated sequences and familiar patterns. Get a six-level strength estimate in your browser without sending the sample.",
  "/about":
    "Learn how AegisKey generates passwords and checks samples on your device, with no account required.",
  "/security":
    "See how AegisKey uses browser randomness, estimates password entropy and evaluates common patterns. Understand the limits of these estimates.",
  "/privacy-policy":
    "Find out what stays on your device, how preferences work and when optional vocabulary, analytics or support services receive data.",
  "/terms":
    "Read the conditions for using the AegisKey generators, checker and support form, including your responsibilities when saving results.",
  "/contact":
    "Get help with AegisKey, report a bug or suggest a feature. Leave passwords, PINs and private keys out of support messages.",
};
export function known(path: string): path is Route {
  return Object.hasOwn(pages, path);
}
export function titleFor(path: string) {
  return (known(path) ? pages[path] : "Page not found") + " | AegisKey";
}
export function folder(path: Route) {
  return path === "/" ? "" : path.slice(1) + "/";
}
