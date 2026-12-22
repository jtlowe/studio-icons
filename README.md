# Studio Icons

A Visual Studio Code file icon theme that uses icons from the [Visual Studio 2026 Image Library](https://www.microsoft.com/en-us/download/details.aspx?id=35825), matched to the file types Visual Studio assigns them to. If Visual Studio has an icon for a file type, this theme uses it. Otherwise it uses the closest library icon, or an original one drawn in a similar style for types such as archives, PDF, Rust, Go, Lua, and Dart.

One theme covers light, dark, and high contrast. The icons switch with your color theme.

![Studio Icons in the light, dark, and both high contrast themes](images/preview.png)

This extension is not made or endorsed by Microsoft.

The Cargo and Rust configuration icon is adapted from the [Rust logo](https://github.com/rust-lang/rust-artwork/tree/master/logo), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It was simplified and recolored. This extension is not affiliated with or endorsed by the Rust project.

## Use it

Run **Preferences: File Icon Theme** from the Command Palette and choose **Studio Icons**.

## Develop

Requires Node.js 24. The extension has no runtime code; the scripts generate a theme file and recolored SVGs into `dist/`.

| Command | What it does |
|---|---|
| `npm run check` | Type-checks, builds, and tests |
| `npm run preview` | Writes `dist/gallery.html` with every icon in every theme |
| `npm run package` | Creates the `.vsix` |

### Where things are

| Path | Contents |
|---|---|
| `src/mappings/overrides.ts` | Our mappings for files Visual Studio has no icon for. **Most changes go here.** |
| `src/mappings/visual-studio.json` | Visual Studio's own mappings. Generated; don't edit. |
| `src/palette.ts` | Dark colors, calculated the way Visual Studio does, and high contrast colors |
| `src/custom-colors.ts` | Colors for specific icons that should differ from the calculated ones |
| `icons/original/` | Icons drawn for this project, plus `RustConfig.svg`, adapted from the Rust logo |
| `icons/microsoft/` | Library icons the theme uses |

### Add a file type

1. Add the extension or file name to a rule in `src/mappings/overrides.ts`.
2. If it needs a new library icon, copy the SVG into `icons/microsoft/`. Put original artwork in `icons/original/`.
3. Run `npm run check`. It fails on conflicts, missing artwork, unreadable icons, and rules that replace one of Visual Studio's icons.

### Update to a new Visual Studio release

Export Visual Studio's extension-to-moniker map as JSON, download the matching Image Library, then run:

```
npm run import -- <map.json> <library images folder>
```

This refreshes the mappings and copies only the icons in use.
