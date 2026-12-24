import { renderToString } from "react-dom/server";
import App from "./App";

/** Rendered to HTML at build time by the prerender plugin in vite.config.ts. */
export const render = () => renderToString(<App />);
