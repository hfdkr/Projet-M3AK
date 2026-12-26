import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { brotliCompressSync } from "node:zlib";
import express from "express";
import supertest from "supertest";
import { assets } from "../src/middleware/assets.middleware.js";
import { legacyRedirects } from "../src/utils/legacy-redirects.js";

const SOURCE = "export const answer = 42;";
let folder;

before(() => {
  folder = mkdtempSync(path.join(tmpdir(), "m3ak-assets-"));
  writeFileSync(path.join(folder, "app-1a2b.js"), SOURCE);
  writeFileSync(path.join(folder, "app-1a2b.js.br"), brotliCompressSync(SOURCE));
});
after(() => rmSync(folder, { recursive: true }));

const get = (url, encoding) => supertest(express().use(legacyRedirects, assets(folder))).get(url).set("Accept-Encoding", encoding);

describe("site files", () => {
  it("sends the compressed copy with the original type, only when accepted", async () => {
    const small = await get("/app-1a2b.js", "gzip, br");
    assert.equal(small.headers["content-encoding"], "br");
    assert.match(small.headers["content-type"], /^text\/javascript/);
    const plain = await get("/app-1a2b.js", "gzip");
    assert.equal(plain.headers["content-encoding"], undefined);
    assert.equal(plain.text ?? plain.body.toString(), SOURCE);
    assert.match(plain.headers.vary, /Accept-Encoding/);
  });

  it("does not label a missing file as compressed", async () => {
    const vanishing = path.join(folder, "gone-3c4d.js.br");
    writeFileSync(vanishing, "x");
    const app = express().use(assets(folder));
    rmSync(vanishing);
    const res = await supertest(app).get("/gone-3c4d.js").set("Accept-Encoding", "br").expect(404);
    assert.equal(res.headers["content-encoding"], undefined);
  });

  it("starts without a build, and redirects 1.x addresses", async () => {
    assert.doesNotThrow(() => assets(path.join(folder, "missing")));
    await get("/pages/app/transport.html", "").expect(301).expect("Location", "/transport");
  });
});
