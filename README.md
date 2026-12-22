# Studio Icons

Visual Studio 2026's file icons, for Visual Studio Code.

![The Explorer in the light, dark, high contrast dark, and high contrast light themes, using the matching version of Studio Icons in each high contrast theme](images/preview.png)

- **Familiar icons.** Files get the icon Visual Studio 2026 gives them, with artwork from Microsoft's [Visual Studio Image Library](https://www.microsoft.com/en-us/download/details.aspx?id=35825).
- **More file types.** Where Visual Studio has no icon, the theme uses a fitting one from the library or an original drawn in the same style. Original icons cover Go, Lua, Dart, Helm, PDF, archives, and more.
- **Every color theme.** Icons switch automatically between light, dark, and high contrast. Dark colors are calculated the way Visual Studio does it.

## Get started

1. Install [Studio Icons](https://marketplace.visualstudio.com/items?itemName=jtlowe.vscode-icon-theme) from the Marketplace.
2. Open the Command Palette and run **Preferences: File Icon Theme**.
3. Choose **Studio Icons**.

### High contrast themes

VS Code uses the same icons for its dark and light high contrast themes, so **Studio Icons** gives them medium colors that are readable on both black and white. For stronger contrast, choose the version that matches your color theme:

- **Studio Icons (High Contrast Dark)** has bright icons for black backgrounds.
- **Studio Icons (High Contrast Light)** has dark icons for white backgrounds.

VS Code doesn't switch between these two for you, so change your icon theme if you change from one high contrast theme to the other. In regular light and dark themes, all three look the same.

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
| `npm run compare` | Writes `dist/comparison.html`, which shows the 1.6.6 and current icons side by side. Needs the full git history. |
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

The code and most original artwork are under the MIT License. Some artwork, including the Microsoft icons and the Studio Icons logo, has its own terms. Read [LICENSE.md](LICENSE.md) before reusing any artwork.

This extension is not made or endorsed by, or affiliated with, Microsoft.
