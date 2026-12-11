// Askama and htmx colors for Markdown Preview Enhanced's html code blocks. Generated from editors/vscode/src/mpe.ts by
// `npm run mpe` in editors/vscode: change that, not this. See README.md beside this file for how to install it.
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/mpe.ts
  var mpe_exports = {};
  __export(mpe_exports, {
    onDidParseMarkdown: () => onDidParseMarkdown,
    onWillParseMarkdown: () => onWillParseMarkdown
  });

  // src/markdown.ts
  var HTML_LANGUAGES = /* @__PURE__ */ new Set(["html", "htm", "shtml", "xhtml", "inc", "tmpl", "tpl"]);
  var ASKAMA = /\{#[\s\S]*?#\}|\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}/g;
  var OPEN = "\uE000";
  var CLOSE = "\uE001";
  var PLACEHOLDER = new RegExp(`${OPEN}(\\d+)${CLOSE}`, "g");
  var KEYWORDS = /* @__PURE__ */ new Set([
    "if",
    "else",
    "elif",
    "endif",
    "for",
    "endfor",
    "in",
    "let",
    "set",
    "match",
    "when",
    "endmatch",
    "block",
    "endblock",
    "extends",
    "include",
    "import",
    "as",
    "macro",
    "endmacro",
    "call",
    "endcall",
    "filter",
    "endfilter",
    "raw",
    "endraw",
    "break",
    "continue",
    "and",
    "or",
    "not",
    "is",
    "defined",
    "loop",
    "super",
    "true",
    "false"
  ]);
  function askama(tag) {
    if (tag.startsWith("{#")) {
      return span("askama-comment", escape(tag));
    }
    const open = /^(\{\{|\{%)[-+~]?/.exec(tag)[0];
    const close = /[-+~]?(\}\}|%\})$/.exec(tag)?.[0] ?? "";
    const inside = tag.slice(open.length, tag.length - close.length);
    const statement = open.startsWith("{%");
    let first = true;
    let previous = "";
    const words = inside.replace(
      /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\d[\d_.]*)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g,
      (whole, string, number, word, space, other, offset) => {
        if (space !== void 0) {
          return whole;
        }
        const before = previous;
        previous = whole;
        if (string !== void 0) {
          return span("askama-string", escape(string));
        }
        if (number !== void 0) {
          return span("askama-number", escape(number));
        }
        if (other !== void 0) {
          return escape(other);
        }
        const after = inside.slice((offset ?? 0) + whole.length).trimStart();
        const keyword = statement && (first || KEYWORDS.has(word));
        first = false;
        if (keyword) {
          return span("askama-keyword", word);
        }
        if (before === "|") {
          return span("askama-filter", word);
        }
        if (after.startsWith("::")) {
          return span("askama-namespace", word);
        }
        if (after.startsWith("(") || after.startsWith("!")) {
          return span("askama-function", word);
        }
        if (before === ".") {
          return span("askama-property", word);
        }
        return span("askama-variable", word);
      }
    );
    return span("askama-delimiter", escape(open)) + words + span("askama-delimiter", escape(close));
  }
  function span(kind, html) {
    return `<span class="${kind}">${html}</span>`;
  }
  function escape(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // src/mpe.ts
  var PLACEHOLDER2 = "qqaskama";
  var END = "qq";
  var CONTINUED = `${PLACEHOLDER2}cont${END}`;
  function onWillParseMarkdown(markdown) {
    const lines = markdown.split("\n");
    let fence;
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (fence === void 0) {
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
        fence = void 0;
      }
    }
    return lines.join("\n");
  }
  function onDidParseMarkdown(html) {
    const placeholder2 = `${PLACEHOLDER2}([0-9a-f]+)${END}`;
    return html.replace(new RegExp(`\\n(?:<span class="token attr-name">${CONTINUED}</span>|${CONTINUED})`, "g"), "").replace(
      new RegExp(`<span class="token attr-name">${placeholder2}</span>|${placeholder2}`, "g"),
      (_, named, bare) => askama(decode(named ?? bare))
    ).replace(/<span class="token attr-name">((?:data-)?hx-[^<]*)<\/span>/g, '<span class="token attr-name askama-htmx">$1</span>').replace(
      /<span class="token attr-name"><span class="token namespace">((?:data-)?hx-[^<]*)<\/span>/g,
      '<span class="token attr-name askama-htmx"><span class="token namespace">$1</span>'
    );
  }
  function placeholder(tag) {
    const hex = Array.from({ length: tag.length }, (_, index) => tag.charCodeAt(index).toString(16).padStart(4, "0")).join("");
    const further = tag.split("\n").length - 1;
    return [`${PLACEHOLDER2}${hex}${END}`, ...Array.from({ length: further }, () => CONTINUED)].join("\n");
  }
  function decode(hex) {
    let text = "";
    for (let index = 0; index + 4 <= hex.length; index += 4) {
      text += String.fromCharCode(parseInt(hex.slice(index, index + 4), 16));
    }
    return text;
  }
  return __toCommonJS(mpe_exports);
})()
