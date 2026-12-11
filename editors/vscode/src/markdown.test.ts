// Tests of the Markdown preview's coloring, run by `npm test` with Node's own test runner. `xml` stands in for highlight.js: it escapes
// the text and marks attribute names and tags the way highlight.js does, which is all the plugin relies on.

import { strict as assert } from "node:assert";
import { test } from "node:test";
import { type MarkdownIt, askama, extendMarkdownIt, highlight } from "./markdown.js";

function xml(code: string): string {
  return code
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/(\s)([\w:.\-\uE000-\uE001]+)=/g, '$1<span class="hljs-attr">$2</span>=')
    .replace(/&lt;(\/?)(\w+)/g, '<span class="hljs-tag">&lt;$1<span class="hljs-name">$2</span></span>');
}

test("colors an Askama expression inside an attribute without breaking the tag around it", () => {
  const html = highlight('<a class="{{ actions::button("filled") }} pa-0" href="/units">', "html", "", xml);
  assert.match(html, /<span class="hljs-attr">class<\/span>=&quot;<span class="askama-delimiter">\{\{<\/span>/);
  assert.match(html, /<span class="askama-namespace">actions<\/span>::<span class="askama-function">button<\/span>\(<span class="askama-string">&quot;filled&quot;<\/span>\)/);
  assert.match(html, /pa-0&quot; <span class="hljs-attr">href<\/span>=/);
  assert.doesNotMatch(html, /[\uE000\uE001]/);
});

test("marks htmx attributes, including data-hx- and hx-on:", () => {
  const html = highlight('<button hx-delete="/x" data-hx-swap="outerHTML" hx-on:click="go()" title="t">', "html", "", xml);
  for (const name of ["hx-delete", "data-hx-swap", "hx-on:click"]) {
    assert.ok(html.includes(`<span class="hljs-attr askama-htmx">${name}</span>`), name);
  }
  assert.ok(html.includes('<span class="hljs-attr">title</span>'));
});

test("statements, filters, properties and comments", () => {
  assert.equal(
    askama("{% for row in rows %}"),
    '<span class="askama-delimiter">{%</span> <span class="askama-keyword">for</span> <span class="askama-variable">row</span> ' +
      '<span class="askama-keyword">in</span> <span class="askama-variable">rows</span> <span class="askama-delimiter">%}</span>',
  );
  assert.equal(
    askama("{{ grid|safe }}"),
    '<span class="askama-delimiter">{{</span> <span class="askama-variable">grid</span>|<span class="askama-filter">safe</span> ' +
      '<span class="askama-delimiter">}}</span>',
  );
  assert.match(askama("{{- row.name -}}"), /^<span class="askama-delimiter">\{\{-<\/span>.*\.<span class="askama-property">name<\/span> <span class="askama-delimiter">-\}\}<\/span>$/);
  assert.equal(askama("{# a <b> #}"), '<span class="askama-comment">{# a &lt;b&gt; #}</span>');
});

test("leaves other languages to the preview's own highlighter", () => {
  const code = 'let s = "{{ x }}";';
  assert.equal(highlight(code, "rust", "", () => "RUST"), "RUST");
  assert.equal(highlight(code, "rust", "", undefined), "");
});

test("an html block with nothing to color is the preview's own answer, and escaped without a highlighter", () => {
  assert.equal(highlight("<p>x</p>", "HTML", "", () => "OWN"), "OWN");
  assert.equal(highlight("<p>{{ x }}</p>", "html", "", undefined), '&lt;p&gt;<span class="askama-delimiter">{{</span> <span class="askama-variable">x</span> <span class="askama-delimiter">}}</span>&lt;/p&gt;');
});

test("extendMarkdownIt wraps the highlight function the preview set", () => {
  const md: MarkdownIt = extendMarkdownIt<MarkdownIt>({ options: { highlight: (code: string) => `[${code}]` } });
  assert.equal(md.options.highlight!("x", "rust", ""), "[x]");
  assert.match(md.options.highlight!("{{ x }}", "html", ""), /^\[<span class="askama-delimiter">/);
});
