import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { initialTheme } from "./app/useTheme";
import "./styles/site.css";

document.documentElement.dataset.theme = initialTheme();
const root = document.getElementById("root");
if (!root) throw new Error("Application root is missing.");
const sheet = document.querySelector<HTMLLinkElement>("#app-css");
function mount(container: HTMLElement) {
  if (
    document.documentElement.hidden ||
    document.documentElement.dataset.loading === "error"
  )
    return;
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
if (sheet?.media === "print")
  sheet.addEventListener("load", () => mount(root), { once: true });
else mount(root);
