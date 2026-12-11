// Builds editors/markdown-preview-enhanced/parser.js from src/mpe.ts: `npm run mpe`. Markdown Preview Enhanced evaluates a parser.js as
// one JavaScript expression whose value holds the hooks, so the bundle is an immediately invoked function, without the `var` esbuild
// gives it. src/mpe.test.ts checks that the file is up to date.

import { buildSync } from "esbuild";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const OUTPUT = join(root, "..", "markdown-preview-enhanced", "parser.js");

/** The text of parser.js, as built from src/mpe.ts now. */
export function build() {
  const result = buildSync({
    entryPoints: [join(root, "src", "mpe.ts")],
    bundle: true,
    format: "iife",
    globalName: "parser",
    target: "es2020",
    write: false,
    legalComments: "none",
  });
  const code = result.outputFiles[0].text.replace(/^"use strict";\s*/, "").replace(/^var parser = /, "").trim().replace(/;$/, "");
  return [
    "// Askama and htmx colors for Markdown Preview Enhanced's html code blocks. Generated from editors/vscode/src/mpe.ts by",
    "// `npm run mpe` in editors/vscode: change that, not this. See README.md beside this file for how to install it.",
    code,
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(OUTPUT, build());
  console.log(`wrote ${OUTPUT}`);
}
