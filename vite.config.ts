import { build, defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { readFile, rm, writeFile } from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";
import { componentTagger } from "lovable-tagger";

const ROOT_DIV = '<div id="root"></div>';

/**
 * After the client build, renders the app to HTML and puts it in index.html,
 * so visitors see the page before the JavaScript has downloaded.
 */
const prerender = (mode: string): Plugin => {
  let outDir = "";
  let failed = false;
  return {
    name: "prerender",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    buildEnd(error) {
      failed = Boolean(error);
    },
    closeBundle: {
      sequential: true,
      async handler() {
        if (failed) return;
        // Inside node_modules so the server bundle can resolve react
        const ssrDir = path.resolve(__dirname, "node_modules/.prerender");
        try {
          await build({
            mode,
            logLevel: "warn",
            build: { ssr: "src/entry-server.tsx", outDir: ssrDir, emptyOutDir: true, copyPublicDir: false },
          });
          const entry = pathToFileURL(path.join(ssrDir, "entry-server.js")).href;
          const { render } = await import(`${entry}?t=${Date.now()}`);

          const htmlPath = path.join(outDir, "index.html");
          const html = await readFile(htmlPath, "utf8");
          if (!html.includes(ROOT_DIV)) throw new Error(`prerender: ${ROOT_DIV} not found in index.html`);
          await writeFile(htmlPath, html.replace(ROOT_DIV, () => `<div id="root">${render()}</div>`));
        } finally {
          await rm(ssrDir, { recursive: true, force: true });
        }
      },
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger(), !isSsrBuild && prerender(mode)].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
