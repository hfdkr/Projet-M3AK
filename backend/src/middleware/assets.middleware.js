import { readdirSync } from "node:fs";
import path from "node:path";
import express from "express";

const TYPES = { ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const YEAR_MS = 365 * 86_400_000;

function listCompressed(folder) {
  try {
    return new Set(readdirSync(folder).filter((name) => name.endsWith(".br")));
  } catch (error) {
    // No build yet: the API works without the site.
    if (error.code === "ENOENT") return new Set();
    throw error;
  }
}

/**
 * The built scripts, styles and fonts. Their names contain a hash of the content, so browsers may
 * keep them. Browsers that accept Brotli get the .br copy that the build made.
 */
export function assets(folder) {
  const compressed = listCompressed(folder);
  const chooseCopy = (req, res, next) => {
    const copy = `${req.path.slice(1)}.br`;
    if (compressed.has(copy)) {
      res.vary("Accept-Encoding");
      if (req.acceptsEncodings("br") === "br") req.url = `/${copy}`;
    }
    next();
  };
  const setHeaders = (res, file) => {
    if (!file.endsWith(".br")) return;
    res.set({ "Content-Encoding": "br", "Content-Type": TYPES[path.extname(file.slice(0, -".br".length))] });
  };
  return [chooseCopy, express.static(folder, { immutable: true, maxAge: YEAR_MS, setHeaders })];
}
