// Tests of the Markdown Preview Enhanced hooks, run by `npm test` with Node's own test runner. `prism` stands in for Prism: it escapes the
// text and marks attribute names the way Prism does. The hooks were also checked against Markdown Preview Enhanced's own renderer
// (`crossnote build-wiki` with this parser.js in a note folder's .crossnote), which is where the stand-in's shapes come from.

import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { onDidParseMarkdown, onWillParseMarkdown } from "./mpe.js";

function prism(code: string): string {
  return code
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/(\s)(?:([\w.\-]+:))?([\w.\-]+)=/g, (_, space: string, namespace?: string, name?: string) =>
      `${space}<span class="token attr-name">${namespace ? `<span class="token namespace">${namespace}</span>` : ""}${name}</span>=`);
}

/** A code block through both hooks, with `prism` between them as the preview's renderer. */
function render(markdown: string): string {
  return onDidParseMarkdown(prism(onWillParseMarkdown(markdown)));
}

test("colors Askama in an html code block, inside attribute values too", () => {
  const html = render('```html\n<a class="{{ actions::button("filled") }} pa-0" href="/units">{{ row.name }}</a>\n```');
  assert.ok(html.includes('<span class="askama-namespace">actions</span>::<span class="askama-function">button</span>'));
  assert.ok(html.includes('<span class="askama-delimiter">{{</span> <span class="askama-variable">row</span>.<span class="askama-property">name</span>'));
  assert.ok(html.includes('<span class="token attr-name">href</span>='), "the attribute after the expression is still read as one");
  assert.doesNotMatch(html, /qqaskama/);
});

test("leaves prose and other languages alone", () => {
  const markdown = 'Prose with {{ name }}.\n\n```rust\nlet s = "{{ x }}";\n```\n';
  assert.equal(onWillParseMarkdown(markdown), markdown);
  assert.equal(onDidParseMarkdown("<p>no placeholders</p>"), "<p>no placeholders</p>");
});

test("marks htmx attributes in an html block that has no Askama", () => {
  assert.ok(render('```html\n<p hx-get="/x">y</p>\n```').includes('<span class="token attr-name askama-htmx">hx-get</span>'));
});

test("keeps the line count of a tag over several lines, and the tag whole", () => {
  const markdown = "```html\n{# one\n   two\n   three #}\n<p>x</p>\n```\nafter";
  const replaced = onWillParseMarkdown(markdown);
  assert.equal(replaced.split("\n").length, markdown.split("\n").length);
  assert.ok(render(markdown).includes('<span class="askama-comment">{# one\n   two\n   three #}</span>\n&lt;p&gt;x&lt;/p&gt;'));
});

test("finds html blocks fenced with tildes, with longer fences, or in a list item", () => {
  for (const markdown of ["~~~html\n{{ x }}\n~~~", "````HTML\n```\n{{ x }}\n````", "- item\n\n  ```html\n  {{ x }}\n  ```"]) {
    assert.ok(render(markdown).includes('<span class="askama-variable">x</span>'), markdown);
  }
});

test("marks htmx attributes, including data-hx- and hx-on:", () => {
  const html = render('```html\n<button hx-delete="/x" data-hx-swap="outerHTML" hx-on:click="go()" title="t">\n```');
  assert.ok(html.includes('<span class="token attr-name askama-htmx">hx-delete</span>'));
  assert.ok(html.includes('<span class="token attr-name askama-htmx">data-hx-swap</span>'));
  assert.ok(html.includes('<span class="token attr-name askama-htmx"><span class="token namespace">hx-on:</span>click</span>'));
  assert.ok(html.includes('<span class="token attr-name">title</span>'));
});

test("an Askama tag where an attribute name stands loses Prism's attribute marking", () => {
  const html = render('```html\n<input {% if checked %}checked{% endif %} type="checkbox">\n```');
  assert.ok(html.includes('<span class="askama-keyword">if</span>'));
  assert.doesNotMatch(html, /attr-name">\s*<span class="askama/);
});

test("parser.js is built from this source, and works as Markdown Preview Enhanced evaluates it", async () => {
  const script = join(__dirname, "..", "scripts", "build-mpe-parser.mjs");
  const { build, OUTPUT } = (await import(pathToFileURL(script).href)) as { build: () => string; OUTPUT: string };
  const text = readFileSync(OUTPUT, "utf-8");
  assert.equal(text, build(), "parser.js is out of date: run npm run mpe");
  // Markdown Preview Enhanced wraps the file in parentheses, without its trailing semicolons, and reads the hooks off the value.
  const hooks = new Function(`return (${text.trim().replace(/[;,]+$/, "")});`)() as {
    onWillParseMarkdown: (markdown: string) => string;
    onDidParseMarkdown: (html: string) => string;
  };
  const html = hooks.onDidParseMarkdown(prism(hooks.onWillParseMarkdown("```html\n{{ x }}\n```")));
  assert.ok(html.includes('<span class="askama-variable">x</span>'));
});
