/**
 * Refreshes the Visual Studio data. Run after a new Visual Studio or Image Library release:
 *   npm run import -- <extension-to-moniker.json> <image library "images" folder>
 * Copies only the icons the theme uses; the license does not allow publishing the whole library.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { paths } from "../src/paths.ts";

const [mapFile, library] = process.argv.slice(2);
if (!mapFile || !library) throw new Error("Usage: npm run import -- <map.json> <images folder>");

/** Monikers Visual Studio uses that the library lacks -> our replacement. */
const replacements: Record<string, string> = { OfficeVisio2013: "DiagramFile" };

const svgs = readdirSync(library).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4));
const byLowerCase = new Map(svgs.map((name) => [name.toLowerCase(), name]));
const originals = new Set(readdirSync(paths.originalIcons).map((f) => f.replace(/\.svg$/, "")));

const resolve = (moniker: string) => {
  const name = replacements[moniker] ?? moniker;
  if (originals.has(name)) return name;
  // Moniker and file name casing differ for a few icons, such as XMLFile and XmlFile.
  const found = byLowerCase.get(name.toLowerCase());
  if (!found) throw new Error(`${moniker} is not in the library. Draw it or add a replacement.`);
  return found;
};

const raw: Record<string, string> = JSON.parse(readFileSync(mapFile, "utf8").replace(/^\uFEFF/, ""));
const map = Object.fromEntries(
  Object.entries(raw)
    .map(([ext, moniker]) => [ext.replace(/^\./, "").toLowerCase(), resolve(moniker.replace("KnownMonikers.", ""))] as const)
    .sort(([a], [b]) => (a < b ? -1 : 1)),
);
writeFileSync(paths.visualStudioMap, `${JSON.stringify(map, null, 2)}\n`);

// Imported late because it reads the map written above.
const { usedIcons } = await import("../src/theme.ts");
const missing = usedIcons.filter((name) => !originals.has(name) && !existsSync(join(library, `${name}.svg`)));
if (missing.length) throw new Error(`Not in the library: ${missing.join(", ")}`);

rmSync(paths.microsoftIcons, { recursive: true, force: true });
mkdirSync(paths.microsoftIcons, { recursive: true });
const copied = usedIcons.filter((name) => !originals.has(name));
for (const name of copied) copyFileSync(join(library, `${name}.svg`), join(paths.microsoftIcons, `${name}.svg`));
console.log(`${Object.keys(map).length} extensions, ${copied.length} library icons`);
