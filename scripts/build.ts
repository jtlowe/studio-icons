import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { variants } from "../src/palette.ts";
import { paths } from "../src/paths.ts";
import { optimizeIcon, recolor } from "../src/svg.ts";
import { buildTheme, iconId, iconSource, usedIcons } from "../src/theme.ts";

// Only the icons are cleared, so the gallery and comparison pages in dist/ are kept.
rmSync(paths.distIcons, { recursive: true, force: true });
mkdirSync(paths.distIcons, { recursive: true });

const errors: string[] = [];
for (const name of usedIcons) {
  try {
    const source = optimizeIcon(readFileSync(iconSource(name), "utf8"));
    for (const variant of variants) {
      writeFileSync(join(paths.distIcons, `${iconId(name, variant)}.svg`), recolor(source, variant, name));
    }
  } catch (error) {
    errors.push(`${name}: ${(error as Error).message}`);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

for (const variant of variants) writeFileSync(paths.themeFiles[variant], JSON.stringify(buildTheme(variant)));
console.log(`Built ${usedIcons.length} icons in ${variants.length} variants`);
