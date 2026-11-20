import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const root = fileURLToPath(new URL("../", import.meta.url));
const html = readFileSync(`${root}/public/owner.html`, "utf8");
const script = readFileSync(`${root}/public/admin-exact-preview.js`, "utf8");
const dom = new JSDOM(html, { url: "http://localhost/owner.html", runScripts: "outside-only" });
const { window } = dom;
const createdUrls = [];
const revokedUrls = [];
window.URL.createObjectURL = (file) => {
  const url = `blob:preview/${file.name}`;
  createdUrls.push(url);
  return url;
};
window.URL.revokeObjectURL = (url) => revokedUrls.push(url);
window.eval(script);

function chooseFile(inputId, file) {
  const input = window.document.getElementById(inputId);
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
  return input;
}

function previewFor(id) {
  return window.document.getElementById(id);
}

const cover = new window.File(["image"], "sales-dashboard.webp", { type: "image/webp" });
chooseFile("projectCover", cover);
assert.equal(previewFor("projectCoverPreview").hidden, false);
assert.match(previewFor("projectCoverPreviewImage").src, /sales-dashboard\.webp$/);
assert.match(previewFor("projectCoverPreviewStatus").textContent, /Save to upload it/);

const profile = new window.File(["image"], "profile.jpg", { type: "image/jpeg" });
chooseFile("profilePicture", profile);
assert.equal(previewFor("profilePicturePreview").hidden, false);
window.dispatchEvent(new window.Event("portfolio-profile-picture-saved"));
assert.equal(previewFor("profilePicturePreview").hidden, true);
assert.ok(revokedUrls.includes("blob:preview/profile.jpg"));

chooseFile("projectCover", new window.File(["image"], "animated.gif", { type: "image/gif" }));
assert.equal(previewFor("projectCoverPreview").hidden, true);
assert.match(previewFor("projectCoverPreviewStatus").textContent, /PNG, JPG or WebP/);

const oversized = new window.File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.png", { type: "image/png" });
chooseFile("projectCover", oversized);
assert.equal(previewFor("projectCoverPreview").hidden, true);
assert.match(previewFor("projectCoverPreviewStatus").textContent, /no larger than 5 MB/);

chooseFile("projectCover", cover);
window.dispatchEvent(new window.Event("portfolio-project-editor-reset"));
assert.equal(previewFor("projectCoverPreview").hidden, true);
assert.ok(revokedUrls.includes("blob:preview/sales-dashboard.webp"));
assert.equal(createdUrls.length, 3);

window.close();
