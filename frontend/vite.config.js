import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync } from "node:zlib";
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
      // What must open without a network: the entry, both translations, services, guides and emergencies.
      chunks
        .filter((chunk) => chunk.isEntry || /(Emergency|Service|Guides|Guide|Info)Page\.tsx$|i18n[\\/](fr|ar)\.ts$/.test(chunk.facadeModuleId ?? ""))
        .forEach((chunk) => collect(chunk.fileName));
      const files = ["/", "/boot.js", "/favicon.svg", "/manifest.webmanifest", ...[...needed].map((name) => `/${name}`)];
      const source = readFileSync(new URL("./src/sw.js", import.meta.url), "utf8")
        .replace("__FILES__", JSON.stringify(files))
        .replace("__VERSION__", JSON.stringify(String(files.join().split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7))));
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

/** Writes a .br copy next to each script and style; the server picks it when the browser accepts it. */
function compressAssets() {
  let folder;
  return {
    name: "m3ak-compress-assets",
    apply: "build",
    configResolved: (config) => { folder = path.resolve(config.root, config.build.outDir, "assets"); },
    closeBundle() {
      for (const name of readdirSync(folder).filter((file) => /\.(js|css)$/.test(file))) {
        const file = path.join(folder, name);
        writeFileSync(`${file}.br`, brotliCompressSync(readFileSync(file)));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker(), compressAssets()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { target: "es2023", assetsInlineLimit: 0 },
  server: {
    port: 5173,
    // The API accepts one origin; in development the proxy presents the backend's own.
    proxy: { "/api": { target: "http://localhost:3000", changeOrigin: true, headers: { origin: "http://localhost:3000" } } },
  },
  test: { environment: "jsdom", setupFiles: "./src/test/setup.ts", css: false },
});
