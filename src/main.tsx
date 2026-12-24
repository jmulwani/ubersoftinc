import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;
const path = window.location.pathname;
const isHome = path === "/" || path === "/index.html";

// Production builds ship the home page as HTML (see prerender in vite.config.ts).
if (isHome && root.firstElementChild) {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App notFound={!isHome} />);
}

const loadMonoFont = () => import("./fonts-mono.css");
if (document.readyState === "complete") loadMonoFont();
else window.addEventListener("load", loadMonoFont, { once: true });
