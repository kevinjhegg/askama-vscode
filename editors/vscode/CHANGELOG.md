# Changelog

## 1.0.2 (2026-12-11)

Markdown files that quote template code in an `html` code block now show its Askama and htmx in color, as a template does. This works in the editor and in VS Code's Markdown preview. Markdown Preview Enhanced shows the same colors once you copy two files into its settings folder (see `editors/markdown-preview-enhanced/README.md` in the repository).

### Added

- Askama and htmx are highlighted inside a Markdown file's `html` code blocks, as they are in a template, so documentation that quotes a template reads the same as the template. Askama syntax in the Markdown prose and in other code blocks stays plain.
- The Markdown preview colors Askama and htmx in `html` code blocks too. The preview cannot read the editor theme's colors, so it uses those of VS Code's default light and dark themes.
- `editors/markdown-preview-enhanced` holds a `parser.js` and a `style.less` that do the same for Markdown Preview Enhanced's preview, which renders with its own engine. Its README says how to install them.

## 1.0.1 (2026-12-09)

A security and robustness release. A repository crafted to attack the extension could stop or stall the language server; it no longer can.

### Fixed

- A Rust file with very deeply nested code (thousands of nested brackets, generics or operators) no longer crashes the language server. Such a file is skipped instead, so its structs and filters are not known.
- Very large templates with many unclosed `{%` after a `{% raw %}`, or many nested `{#` comments, no longer stall the server for minutes. Each template is now read in a single pass.
- A `dirs` glob in `askama.toml` (such as `templates/**/partials`) no longer hangs when symbolic links in the template directories loop back on themselves. It also stops after a bounded number of directories, so a pattern like `/**` cannot walk the whole disk.
- A template or Rust file reached through many symbolic links is now read once, not once per link, which kept memory use from growing without limit.
- The search for crates in a workspace folder now stops after a bounded number of directories, so a link to `/` in the folder no longer makes startup scan the whole disk.
- Finding a block's overrides is faster on large projects: each parent template is read once, not once for every template that extends it.

### Changed

- Updated `vscode-languageclient` to 12.0.0.
- Updated `minimatch` to a patched release (CVE-2026-141514).

## 1.0.0 (2026-11-18)

First release: highlighting and snippets, syntax errors, outline and folding, navigation between templates, filter and keyword completion, the template's struct and its fields, the template's own names, type-aware completion, hover and errors through rust-analyzer, and Askama comment toggling, auto-closing and Surround with Tag in templates.
