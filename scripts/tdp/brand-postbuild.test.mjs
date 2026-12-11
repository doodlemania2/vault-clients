import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { patchCss, patchSvg, main } from "./brand-postbuild.mjs";

const UPSTREAM = `
@font-face { font-family: Inter; src: url(fonts/inter.abc.woff2) format("woff2") tech(variations), url(fonts/inter.abc.woff2) format("woff2-variations"); font-weight: 100 900; }
@font-face { font-family: "bwi-font"; src: url(fonts/bwi.svg) format("svg"), url(fonts/bwi.ttf) format("truetype"), url(fonts/bwi.woff) format("woff"), url(fonts/bwi.def.woff2) format("woff2"); }
:root { --font-sans: Inter, Helvetica, sans-serif, "Apple Color Emoji"; --font-serif: Georgia, Cambria, serif; --font-mono: Menlo, monospace; }
.bwi { font-family: "bwi-font" !important; }
button { font-family: inherit; }
* { --tw-ring-offset-color: #1f242e; box-shadow: 0 0 #0000; }
input::placeholder { color: #9ca3af; }
html.theme_dark hr { border-color: #4c525f; }
.tw-fill-black { fill: #000; }
.bit-tooltip-container::before { background: linear-gradient(135deg, transparent 50%, rgb(var(--color-text-main)) 50%); }
`;

test("patchCss rewrites every value the brand check rejects", () => {
  const { css, applied } = patchCss(UPSTREAM);
  assert.equal(applied.length, 13);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(css, /gradient|tech\(variations\)|format\("(svg|truetype|woff)"\)/);
  assert.match(css, /font-family: Inter; font-weight: 400/);
  assert.match(css, /"bwi-font", sans-serif !important/);
  assert.match(css, /url\(fonts\/bwi\.def\.woff2\) format\("woff2"\);/);
  assert.match(css, /clip-path: polygon/);
});

test("patchCss is a no-op on css it does not recognise", () => {
  assert.deepEqual(patchCss("a { color: red; }"), { css: "a { color: red; }", applied: [] });
});

test("patchSvg replaces font stacks only", () => {
  assert.equal(patchSvg(`<text font-family="Inter, Arial">x</text>`).includes("system-ui"), true);
  assert.equal(patchSvg('<path d="M0 0"/>'), '<path d="M0 0"/>');
});

test("main applies the layer to a build dir and fails loudly when upstream changed", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tdpbrand-"));
  fs.writeFileSync(path.join(dir, "index.html"), "<html><head></head><body></body></html>");
  fs.mkdirSync(path.join(dir, "fonts"));
  fs.writeFileSync(path.join(dir, "fonts", "bwi-font.x.ttf"), "x");
  fs.writeFileSync(path.join(dir, "styles.css"), UPSTREAM);
  main(dir);
  assert.match(
    fs.readFileSync(path.join(dir, "index.html"), "utf8"),
    /tdp-theme\.[0-9a-f]{10}\.css/,
  );
  assert.ok(fs.existsSync(path.join(dir, "fonts", "OFL-Inter.txt")));
  assert.ok(fs.existsSync(path.join(dir, "fonts", "LICENSE-bwi-font.txt")));
  assert.ok(!fs.existsSync(path.join(dir, "fonts", "bwi-font.x.ttf")));
  const bad = fs.mkdtempSync(path.join(os.tmpdir(), "tdpbrand-"));
  fs.writeFileSync(path.join(bad, "index.html"), "<html><head></head></html>");
  fs.writeFileSync(path.join(bad, "styles.css"), "a{color:red}");
  assert.throws(() => main(bad), /did not apply/);
});
