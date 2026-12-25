import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/** Writes dist/sw.js with the list of built files the offline shell needs. */
function serviceWorker() {
  return {
    name: "m3ak-service-worker",
    apply: "build",
    generateBundle(_, bundle) {
      const chunks = Object.values(bundle).filter((file) => file.type === "chunk");
      const needed = new Set();
      const collect = (fileName) => {
        const chunk = bundle[fileName];
        if (!chunk || needed.has(fileName)) return;
        needed.add(fileName);
        chunk.imports?.forEach(collect);
        chunk.viteMetadata?.importedCss?.forEach((css) => needed.add(css));
      };
      // The entry, and the Emergency page with both translations: useful without a network.
      chunks
        .filter((chunk) => chunk.isEntry || /EmergencyPage|i18n[\\/](fr|ar)\.ts$/.test(chunk.facadeModuleId ?? ""))
        .forEach((chunk) => collect(chunk.fileName));
      const files = ["/", "/boot.js", "/favicon.svg", ...[...needed].map((name) => `/${name}`)];
      const source = readFileSync(new URL("./src/sw.js", import.meta.url), "utf8")
        .replace("__FILES__", JSON.stringify(files))
        .replace("__VERSION__", JSON.stringify(String(files.join().split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7))));
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { target: "es2023", assetsInlineLimit: 0 },
  server: {
    port: 5173,
    // The API accepts one origin; in development the proxy presents the backend's own.
    proxy: { "/api": { target: "http://localhost:3000", changeOrigin: true, headers: { origin: "http://localhost:3000" } } },
  },
  test: { environment: "jsdom", setupFiles: "./src/test/setup.ts", css: false },
});
