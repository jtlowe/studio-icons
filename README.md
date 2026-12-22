# Studio Icons

Visual Studio 2026's file icons, for Visual Studio Code.

![The Explorer with Studio Icons in the light, dark, high contrast dark, and high contrast light themes](images/preview.png)

- **Familiar icons.** Files get the icon Visual Studio 2026 gives them, with artwork from Microsoft's [Visual Studio Image Library](https://www.microsoft.com/en-us/download/details.aspx?id=35825).
- **More file types.** Where Visual Studio has no icon, the theme uses a fitting one from the library or an original drawn in the same style. Original icons cover Rust, Go, Lua, Dart, Helm, PDF, archives, and more.
- **Every color theme.** Icons switch automatically between light, dark, and high contrast. Dark colors are calculated the way Visual Studio does it.

## Get started

1. Install [Studio Icons](https://marketplace.visualstudio.com/items?itemName=jtlowe.vscode-icon-theme) from the Marketplace.
2. Open the Command Palette and run **Preferences: File Icon Theme**.
3. Choose **Studio Icons**.

Requires VS Code 1.90 or later.

If a file type is missing or has the wrong icon, [open an issue](https://github.com/jtlowe/studio-icons/issues). See the [changelog](CHANGELOG.md) for what's new.

## Contributing

You need Node.js 24. The extension has no runtime code: a build script generates the theme file and recolored icons in `dist/`.

```
git clone https://github.com/jtlowe/studio-icons.git
cd studio-icons
npm ci
npm run check
```

| Command | What it does |
|---|---|
| `npm run check` | Type-checks, builds, and tests |
| `npm run build` | Generates `dist/` |
| `npm run preview` | Writes `dist/gallery.html`, which shows every icon in every theme. Build first. |
| `npm run package` | Builds and creates the `.vsix` |

### Add or change an icon

1. In `src/mappings/overrides.ts`, add the extension, file name, or language ID to a rule. Extensions and file names must be lowercase.
2. If the icon is new, add its SVG, named after the rule's `icon`. Library icons go in `icons/microsoft/`, and original artwork goes in `icons/original/`.
3. Run `npm run check`, then `npm run preview` to see the result.

Visual Studio's own icon takes priority, so the tests reject a rule that replaces one unless it is listed in `replacesVisualStudio`. They also catch conflicting rules, missing or unused library artwork, and icons that are hard to see against their background.

To adjust an icon's colors in a particular theme, use `src/custom-colors.ts`.

### Update to a new Visual Studio release

You need a JSON file that maps extensions to Visual Studio's icon names (monikers), such as `{ ".cs": "KnownMonikers.CSFileNode" }`, and the SVGs from the matching Image Library in one folder. Then run:

```
npm run import -- <map.json> <images folder>
```

This regenerates `src/mappings/visual-studio.json` and replaces everything in `icons/microsoft/` with the library icons the theme uses. Don't edit `visual-studio.json` by hand; put mapping changes in `overrides.ts`.

## License

The code and most original artwork are under the MIT License. The Microsoft icons, the Rust logo, and the Studio Icons logo have their own terms. Read [LICENSE.md](LICENSE.md) before reusing any artwork.

The Cargo and Rust configuration icon is adapted from the [Rust logo](https://github.com/rust-lang/rust-artwork/tree/master/logo), simplified and recolored, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

This extension is not made or endorsed by, or affiliated with, Microsoft or the Rust project.
