import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { test } from "node:test";
import { folders, overrides } from "../src/mappings/overrides.ts";
import { backgrounds, contrast, themeColor, variants } from "../src/palette.ts";
import { paths } from "../src/paths.ts";
import { colorsOf } from "../src/svg.ts";
import { associate, associations, iconSource, usedIcons, visualStudioMap } from "../src/theme.ts";
import previous from "./associations-1.6.6.json" with { type: "json" };

type Section = Record<string, string | Record<string, string>>;
const theme = JSON.parse(readFileSync(paths.themeFile, "utf8"));
const sections: Record<string, Section> = { dark: theme, light: theme.light, contrast: theme.highContrast };

const iconIds = (section: Section) =>
  Object.entries(section)
    .filter(([key]) => !["iconDefinitions", "light", "highContrast"].includes(key))
    .flatMap(([, value]) => (typeof value === "string" ? [value] : Object.values(value)));

test("every association points to a definition of its own variant", () => {
  for (const [variant, section] of Object.entries(sections)) {
    const ids = iconIds(section);
    assert.ok(ids.length > 300, variant);
    for (const id of ids) {
      assert.ok(theme.iconDefinitions[id], `${id} is undefined`);
      assert.ok(id.endsWith(`.${variant}`), `${id} is used in ${variant}`);
    }
  }
});

test("every definition has a file, and every file has a definition", () => {
  const defined = Object.values<{ iconPath: string }>(theme.iconDefinitions).map((d) => d.iconPath);
  for (const path of defined) assert.ok(existsSync(join(dirname(paths.themeFile), path)), path);
  assert.deepEqual(defined.map((p) => basename(p)).sort(), readdirSync(paths.distIcons).sort());
});

test("file names match exactly, including case, for Linux", () => {
  const files = new Set([paths.originalIcons, paths.microsoftIcons].flatMap((d) => readdirSync(d)));
  for (const name of usedIcons) assert.ok(files.has(`${name}.svg`), name);
});

test("no unused library artwork is kept in the repository", () => {
  const used = new Set(usedIcons.map((n) => `${n}.svg`));
  assert.deepEqual(readdirSync(paths.microsoftIcons).filter((f) => !used.has(f)), []);
});

test("conflicting mappings are rejected", () => {
  assert.throws(() => associate({}, [{ icon: "A", extensions: ["x"] }, { icon: "B", extensions: ["x"] }]), /both A and B/);
  assert.throws(() => associate({}, [{ icon: "A", fileNames: ["Makefile"] }]), /lowercase/);
});

test("replacing a Visual Studio choice needs a reason, and only then", () => {
  for (const rule of overrides) {
    const replaced = (rule.extensions ?? []).filter((e) => visualStudioMap[e]);
    const redundant = replaced.filter((e) => visualStudioMap[e] === rule.icon);
    assert.deepEqual(redundant, [], `${rule.icon} repeats Visual Studio's own mapping`);
    if (!rule.reason) assert.deepEqual(replaced, [], `${rule.icon} replaces Visual Studio's icon without a reason`);
  }
});

test("nothing supported in 1.6.6 was dropped", () => {
  const removed = new Set(["xsls", "rootfolder"]); // a typo, and a folder name that only existed for testing
  const missing = (keys: string[], map: Record<string, unknown>) => keys.filter((k) => !map[k] && !removed.has(k));
  assert.deepEqual(missing(previous.fileExtensions, associations.fileExtensions), []);
  assert.deepEqual(missing(previous.fileNames, associations.fileNames), []);
  const folderNames = Object.fromEntries(folders.named.flatMap((f) => f.names.map((n) => [n, true])));
  assert.deepEqual(missing(previous.folderNames, folderNames), []);
});

test("every icon is readable on its background", () => {
  const minimum = { light: 3, dark: 3, contrast: 4.5 };
  for (const name of usedIcons) {
    const colors = [...colorsOf(readFileSync(iconSource(name), "utf8"))];
    for (const variant of variants) {
      for (const background of backgrounds[variant]) {
        // An icon may have low-contrast details, but its strongest color must stand out.
        const best = Math.max(...colors.map((c) => contrast(themeColor(c, variant), background)));
        assert.ok(best >= minimum[variant], `${name} ${variant} on ${background}: ${best.toFixed(2)}`);
      }
    }
  }
});

test("shared colors are at least as readable on dark as on light", () => {
  const uses = new Map<string, number>();
  for (const name of usedIcons)
    for (const c of colorsOf(readFileSync(iconSource(name), "utf8"))) uses.set(c, (uses.get(c) ?? 0) + 1);
  for (const [color, count] of uses) {
    if (count < 2) continue;
    const ratio = contrast(themeColor(color, "dark"), "#1F1F1F");
    // Shading that is faint in the original may stay faint, but never fainter.
    const minimum = Math.min(4.5, contrast(color, "#FFFFFF"));
    assert.ok(ratio >= minimum, `${color} (${count} icons): ${ratio.toFixed(2)}`);
  }
});
