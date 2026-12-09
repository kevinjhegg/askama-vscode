# Changelog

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
