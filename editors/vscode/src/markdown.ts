// Askama and htmx in the Markdown preview's html code blocks. The preview does not use the editor's TextMate grammars: it colors a code
// block with highlight.js, which knows no Askama. So this wraps the preview's own highlight function. Each Askama tag, expression and
// comment is set aside behind a placeholder, highlight.js colors the HTML around the placeholders, and then each placeholder is replaced
// by its Askama text, colored here. An expression inside an attribute value therefore leaves highlight.js's reading of the tag intact.
// htmx attributes, which highlight.js marks as ordinary attributes, are given a class of their own. media/markdown-preview.css colors
// both, for light, dark and high contrast themes.
//
// This file does not import vscode, so that its tests run in plain Node.

/** The languages of a code block that VS Code's Markdown grammar reads as HTML, and so the editor colors with Askama too. */
export const HTML_LANGUAGES = new Set(["html", "htm", "shtml", "xhtml", "inc", "tmpl", "tpl"]);

/** An Askama comment, statement or expression. */
export const ASKAMA = /\{#[\s\S]*?#\}|\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}/g;

/** Characters from Unicode's private use area, which no code block holds and highlight.js passes through unescaped. */
const OPEN = "\uE000";
const CLOSE = "\uE001";
const PLACEHOLDER = new RegExp(`${OPEN}(\\d+)${CLOSE}`, "g");

/** The words Askama gives a meaning inside `{% %}` and `{{ }}`. */
const KEYWORDS = new Set([
  "if", "else", "elif", "endif", "for", "endfor", "in", "let", "set", "match", "when", "endmatch", "block", "endblock", "extends",
  "include", "import", "as", "macro", "endmacro", "call", "endcall", "filter", "endfilter", "raw", "endraw", "break", "continue",
  "and", "or", "not", "is", "defined", "loop", "super", "true", "false",
]);

type Highlight = (code: string, language: string, attributes: string) => string;

/** What this plugin needs of markdown-it: its options, where the preview has set `highlight`. */
export interface MarkdownIt {
  options: { highlight?: Highlight | null };
}

/** The `extendMarkdownIt` the Markdown preview calls with its markdown-it, once the preview's own options are set. */
export function extendMarkdownIt<T extends MarkdownIt>(md: T): T {
  const original = md.options.highlight ?? undefined;
  md.options.highlight = (code, language, attributes) => highlight(code, language, attributes, original);
  return md;
}

/** A code block as the preview shows it: an html one with its Askama and htmx colored, any other as the preview would. */
export function highlight(code: string, language: string, attributes: string, original: Highlight | undefined): string {
  const plain = (text: string): string => original?.(text, language, attributes) || escape(text);
  if (!HTML_LANGUAGES.has(language.trim().toLowerCase())) {
    return original?.(code, language, attributes) ?? "";
  }
  const tags: string[] = [];
  const withPlaceholders = code.replace(ASKAMA, (tag) => `${OPEN}${tags.push(tag) - 1}${CLOSE}`);
  return plain(withPlaceholders)
    .replace(/<span class="hljs-attr">((?:data-)?hx-[\w:.-]*)<\/span>/g, '<span class="hljs-attr askama-htmx">$1</span>')
    .replace(PLACEHOLDER, (_, index: string) => askama(tags[Number(index)]));
}

/** One Askama tag, expression or comment, as HTML with a class for each kind of word. */
export function askama(tag: string): string {
  if (tag.startsWith("{#")) {
    return span("askama-comment", escape(tag));
  }
  const open = /^(\{\{|\{%)[-+~]?/.exec(tag)![0];
  const close = /[-+~]?(\}\}|%\})$/.exec(tag)?.[0] ?? "";
  const inside = tag.slice(open.length, tag.length - close.length);
  const statement = open.startsWith("{%");
  let first = true;
  let previous = "";
  const words = inside.replace(
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\d[\d_.]*)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g,
    (whole: string, string?: string, number?: string, word?: string, space?: string, other?: string, offset?: number) => {
      if (space !== undefined) {
        return whole;
      }
      const before = previous;
      previous = whole;
      if (string !== undefined) {
        return span("askama-string", escape(string));
      }
      if (number !== undefined) {
        return span("askama-number", escape(number));
      }
      if (other !== undefined) {
        return escape(other);
      }
      const after = inside.slice((offset ?? 0) + whole.length).trimStart();
      const keyword = statement && (first || KEYWORDS.has(word!));
      first = false;
      if (keyword) {
        return span("askama-keyword", word!);
      }
      if (before === "|") {
        return span("askama-filter", word!);
      }
      if (after.startsWith("::")) {
        return span("askama-namespace", word!);
      }
      if (after.startsWith("(") || after.startsWith("!")) {
        return span("askama-function", word!);
      }
      if (before === ".") {
        return span("askama-property", word!);
      }
      return span("askama-variable", word!);
    },
  );
  return span("askama-delimiter", escape(open)) + words + span("askama-delimiter", escape(close));
}

function span(kind: string, html: string): string {
  return `<span class="${kind}">${html}</span>`;
}

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
