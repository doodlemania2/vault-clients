#!/usr/bin/env node
// TDPVault brand layer, applied to the built web vault (apps/web/build) so upstream sources stay untouched.
//   node scripts/tdp/brand-postbuild.mjs <build-dir>
// 1. copies the house theme (scripts/tdp/brand/tdp-theme.css) and the self-hosted fonts with their licences,
// 2. links the theme last in every HTML page,
// 3. swaps the handful of upstream CSS values that the fleet brand check rejects (fonts, hex, gradient),
// 4. keeps only the woff2 source of the icon font (bwi-font; the exception is recorded in presence/brand.json).
// Every replacement must match, or the build fails: a layer that silently stops applying is worse than none.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SANS =
  'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Rewrites one upstream CSS file; returns the new text and the names of the rules that applied. */
export function patchCss(css) {
  const applied = [];
  const rule = (name, re, to) => {
    if (re.test(css)) {
      css = css.replace(re, to);
      applied.push(name);
    }
  };
  // Inter: upstream ships one variable woff2 with a `tech(variations)` source. Ours are two static woff2 files.
  rule(
    "inter-font-face",
    /@font-face\s*\{\s*font-family:\s*Inter;[^}]*\}/,
    ["400", "600"]
      .map(
        (w) =>
          `@font-face { font-family: Inter; font-weight: ${w}; font-style: normal; font-display: swap; src: url(fonts/inter-latin-${w}-normal.woff2) format("woff2"); }`,
      )
      .join("\n"),
  );
  // Icon font: woff2 only (every supported browser has it).
  css = css.replace(
    /(@font-face\s*\{\s*font-family:\s*"bwi-font";\s*)src:[^;]*?(url\([^)]*\.woff2\))\s*format\("woff2"\);/,
    (m, head, url) => {
      applied.push("bwi-woff2-only");
      return `${head}src: ${url} format("woff2");`;
    },
  );
  // The icon font rule needs a generic fallback (STANDARD 8.2); glyphs it lacks never matter for icons.
  rule(
    "bwi-stack",
    /font-family:\s*"bwi-font"\s*!important;/g,
    'font-family: "bwi-font", sans-serif !important;',
  );
  rule("font-sans", /--font-sans:[^;]*;/, `--font-sans: ${SANS};`);
  rule(
    "font-serif",
    /--font-serif:[^;]*;/,
    '--font-serif: "Source Serif 4", Georgia, "Times New Roman", serif;',
  );
  rule("font-mono", /--font-mono:[^;]*;/, "--font-mono: ui-monospace, monospace;");
  rule("font-inherit", /font-family:\s*inherit;/g, "font-family: var(--font-sans);");
  // Hex values outside a token block become tokens (or the CSS keyword for transparent).
  rule(
    "ring-offset",
    /--tw-ring-offset-color:\s*#1f242e/g,
    "--tw-ring-offset-color: var(--surface)",
  );
  rule("placeholder", /color:\s*#9ca3af/g, "color: var(--muted)");
  rule("dark-hr", /border-color:\s*#4c525f/g, "border-color: var(--rule)");
  rule("shadow-transparent", /0 0 #0000/g, "0 0 transparent");
  rule("fill-black", /fill:\s*#000;/g, "fill: var(--ink);");
  // The tooltip arrow was a half-coloured square made with a gradient; a clipped solid square is the same shape.
  rule(
    "tooltip-arrow",
    /background:\s*linear-gradient\(135deg,\s*transparent 50%,\s*rgb\(var\(--color-text-main\)\) 50%\);/,
    "background: rgb(var(--color-text-main));\n    clip-path: polygon(100% 0, 100% 100%, 0 100%);",
  );
  return { css, applied };
}

export function patchSvg(svg) {
  return svg.replace(/font-family="[^"]*"/g, `font-family="${SANS.replace(/"/g, "'")}"`);
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function main(dir) {
  if (!fs.existsSync(path.join(dir, "index.html"))) throw new Error(`${dir} has no index.html`);
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });
  for (const f of fs.readdirSync(path.join(HERE, "brand", "fonts"))) {
    fs.copyFileSync(path.join(HERE, "brand", "fonts", f), path.join(dir, "fonts", f));
  }
  // The icon font is Bitwarden's (GPL-3.0, upstream bitwarden/clients); its licence sits beside it.
  fs.writeFileSync(
    path.join(dir, "fonts", "LICENSE-bwi-font.txt"),
    "bwi-font is the icon font of the Bitwarden clients (https://github.com/bitwarden/clients), GPL-3.0-only.\nSee /about.html for the upstream credits.\n",
  );
  // Drop the icon font's legacy formats now that only the woff2 source is referenced.
  for (const f of fs.readdirSync(path.join(dir, "fonts"))) {
    if (/^bwi-font\..*\.(svg|ttf|woff)$/.test(f)) fs.rmSync(path.join(dir, "fonts", f));
  }
  // The server marks static files immutable for a week, so the theme gets a content-hashed name like
  // the upstream bundles: a changed palette is a new URL and can never be served stale from an edge cache.
  const themeSrc = fs.readFileSync(path.join(HERE, "brand", "tdp-theme.css"));
  const themeName = `tdp-theme.${crypto.createHash("sha256").update(themeSrc).digest("hex").slice(0, 10)}.css`;
  fs.writeFileSync(path.join(dir, themeName), themeSrc);

  const all = walk(dir);
  const seen = new Set();
  let cssFiles = 0;
  for (const f of all.filter((p) => p.endsWith(".css") && !/tdp-theme\.[0-9a-f]+\.css$/.test(p))) {
    const { css, applied } = patchCss(fs.readFileSync(f, "utf8"));
    fs.writeFileSync(f, css);
    applied.forEach((a) => seen.add(a));
    cssFiles += 1;
  }
  for (const f of all.filter(
    (p) => p.endsWith(".svg") && !p.includes(`${path.sep}fonts${path.sep}`),
  )) {
    const s = fs.readFileSync(f, "utf8");
    const t = patchSvg(s);
    if (t !== s) fs.writeFileSync(f, t);
  }
  for (const f of all.filter((p) => p.endsWith(".html"))) {
    let h = fs.readFileSync(f, "utf8");
    if (!/tdp-theme\.[0-9a-f]+\.css/.test(h) && h.includes("</head>")) {
      h = h.replace("</head>", `<link rel="stylesheet" href="${themeName}">\n</head>`);
      fs.writeFileSync(f, h);
    }
  }
  const must = [
    "inter-font-face",
    "bwi-woff2-only",
    "bwi-stack",
    "font-sans",
    "ring-offset",
    "placeholder",
    "dark-hr",
    "shadow-transparent",
    "fill-black",
    "tooltip-arrow",
  ];
  const missing = must.filter((m) => !seen.has(m));
  if (cssFiles === 0 || missing.length)
    throw new Error(
      `brand layer did not apply: ${cssFiles === 0 ? "no CSS found" : `no match for ${missing.join(", ")}`} (upstream changed? update scripts/tdp/brand-postbuild.mjs)`,
    );
  console.log(`brand layer applied to ${cssFiles} CSS file(s): ${[...seen].sort().join(", ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv[2] ?? "apps/web/build");
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
