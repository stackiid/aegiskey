import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { initialTheme } from "./app/useTheme";
import "./styles/site.css";

document.documentElement.dataset.theme = initialTheme();
const root = document.getElementById("root");
if (!root) throw new Error("Application root is missing.");
if (!document.documentElement.hidden)
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
