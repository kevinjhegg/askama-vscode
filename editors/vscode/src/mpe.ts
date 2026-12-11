// Askama and htmx in Markdown Preview Enhanced's html code blocks. That extension renders with its own engine (crossnote), not VS Code's
// preview, so markdown.ts never reaches it. It lets a user's `parser.js` change the Markdown before it is rendered and the HTML after, and
// it colors code blocks with Prism in between. So, as markdown.ts does with highlight.js:
//
// - `onWillParseMarkdown` replaces each Askama tag, expression and comment in an html code block with a placeholder of letters and
//   digits, which Prism leaves whole wherever it stands: in text, in an attribute value, or as an attribute name.
// - Prism colors the HTML around the placeholders.
// - `onDidParseMarkdown` replaces each placeholder with its Askama text, colored by `askama`, and gives htmx attributes a class.
//
// A tag over several lines keeps its line breaks behind the placeholder, so the lines after it keep their numbers, which the preview
// uses to scroll with the editor. scripts/build-mpe-parser.mjs bundles this file into editors/markdown-preview-enhanced/parser.js.

import { ASKAMA, HTML_LANGUAGES, askama } from "./markdown.js";

/** A placeholder: the tag's UTF-16 code units in hex, which Prism does not split. */
const PLACEHOLDER = "qqaskama";
const END = "qq";
/** What stands for each further line of a tag over several lines. The first placeholder carries the whole tag. */
const CONTINUED = `${PLACEHOLDER}cont${END}`;

/** The Markdown with every Askama tag in an html code block replaced by a placeholder. */
export function onWillParseMarkdown(markdown: string): string {
  const lines = markdown.split("\n");
  let fence: { marker: string; html: boolean; start: number } | undefined;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (fence === undefined) {
      const open = /^ {0,3}(?:[-*+] |\d+[.)] )*\s*(`{3,}|~{3,})\s*([^\s`{]*)/.exec(line);
      if (open) {
        fence = { marker: open[1], html: HTML_LANGUAGES.has(open[2].toLowerCase()), start: index + 1 };
      }
      continue;
    }
    const close = /^\s*(`{3,}|~{3,})\s*$/.exec(line);
    if (close && close[1][0] === fence.marker[0] && close[1].length >= fence.marker.length) {
      if (fence.html) {
        const body = lines.slice(fence.start, index).join("\n").replace(ASKAMA, placeholder);
        lines.splice(fence.start, index - fence.start, ...body.split("\n"));
      }
      fence = undefined;
    }
  }
  return lines.join("\n");
}

/** The HTML with each placeholder replaced by its Askama, colored, and htmx attributes marked. */
export function onDidParseMarkdown(html: string): string {
  const placeholder = `${PLACEHOLDER}([0-9a-f]+)${END}`;
  return html
    .replace(new RegExp(`\\n(?:<span class="token attr-name">${CONTINUED}</span>|${CONTINUED})`, "g"), "")
    .replace(new RegExp(`<span class="token attr-name">${placeholder}</span>|${placeholder}`, "g"), (_, named?: string, bare?: string) =>
      askama(decode(named ?? bare!)),
    )
    .replace(/<span class="token attr-name">((?:data-)?hx-[^<]*)<\/span>/g, '<span class="token attr-name askama-htmx">$1</span>')
    .replace(
      /<span class="token attr-name"><span class="token namespace">((?:data-)?hx-[^<]*)<\/span>/g,
      '<span class="token attr-name askama-htmx"><span class="token namespace">$1</span>',
    );
}

function placeholder(tag: string): string {
  const hex = Array.from({ length: tag.length }, (_, index) => tag.charCodeAt(index).toString(16).padStart(4, "0")).join("");
  const further = tag.split("\n").length - 1;
  return [`${PLACEHOLDER}${hex}${END}`, ...Array.from({ length: further }, () => CONTINUED)].join("\n");
}

function decode(hex: string): string {
  let text = "";
  for (let index = 0; index + 4 <= hex.length; index += 4) {
    text += String.fromCharCode(parseInt(hex.slice(index, index + 4), 16));
  }
  return text;
}
