# Askama colors for Markdown Preview Enhanced

Askama IntelliSense colors Askama and htmx in a Markdown file's `html` code blocks, in the editor and in VS Code's own Markdown preview. [Markdown Preview Enhanced](https://github.com/shd101wyy/vscode-markdown-preview-enhanced) renders with its own engine, which an extension cannot reach, so these two files do the same for its preview:

- `parser.js` sets each Askama tag aside before the page is rendered and puts it back, colored, after Prism has colored the HTML. It also marks htmx attributes. It is generated from `editors/vscode/src/mpe.ts` by `npm run mpe` in `editors/vscode`: change that, not this file.
- `style.less` colors them, with the colors of VS Code's default light theme, to suit Markdown Preview Enhanced's default light preview theme.

## Installing

Markdown Preview Enhanced reads both files from its global configuration folder, for every workspace: `~/.local/state/crossnote` on macOS and Linux (or `$XDG_CONFIG_HOME/.crossnote`), `~/.crossnote` on Windows, or the folder its `markdown-preview-enhanced.configPath` setting names.

1. Copy `parser.js` into that folder. If its `parser.js` holds hooks of your own, merge them instead: the file is one expression whose value holds `onWillParseMarkdown` and `onDidParseMarkdown`.
2. Add the rules of `style.less` to that folder's `style.less`.
3. Reload VS Code's window.

To color one workspace only, put the files in a `.crossnote` folder at the workspace's root instead. A workspace's files take the place of the global ones.
