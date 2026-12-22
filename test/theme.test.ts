import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { customColors } from "../src/custom-colors.ts";
import { folders, overrides, replacesVisualStudio } from "../src/mappings/overrides.ts";
import { backgrounds, contrast, themeColor, variants } from "../src/palette.ts";
import { paths } from "../src/paths.ts";
import { colorsOf } from "../src/svg.ts";
import { associate, associations, iconSource, usedIcons, visualStudioMap } from "../src/theme.ts";
import manifest from "../package.json" with { type: "json" };
import previous from "./associations-1.6.6.json" with { type: "json" };

type Section = Record<string, string | Record<string, string>>;
const theme = JSON.parse(readFileSync(paths.themeFiles.contrast, "utf8"));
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
  for (const path of defined) assert.ok(existsSync(join(dirname(paths.themeFiles.contrast), path)), path);
  assert.deepEqual(defined.map((p) => basename(p)).sort(), readdirSync(paths.distIcons).sort());
});

test("the optional themes differ only in their high contrast icons", () => {
  for (const variant of ["dark", "light"] as const) {
    const { iconDefinitions, highContrast, ...rest } = JSON.parse(readFileSync(paths.themeFiles[variant], "utf8"));
    const { iconDefinitions: allDefinitions, highContrast: _, ...expected } = theme;
    const { light, ...dark } = expected;
    assert.deepEqual(rest, expected);
    assert.deepEqual(highContrast, { light, dark }[variant]);
    for (const id of [rest, rest.light, highContrast].flatMap(iconIds)) {
      assert.ok(iconDefinitions[id], `${id} is undefined`);
      assert.deepEqual(iconDefinitions[id], allDefinitions[id]);
    }
  }
});

test("package.json registers every theme file", () => {
  const registered = manifest.contributes.iconThemes.map((t) => resolve(dirname(paths.dist), t.path));
  assert.deepEqual(registered, Object.values(paths.themeFiles).map((f) => resolve(f)));
});

test("file names match exactly, including case, for Linux", () => {
  const files = new Set([paths.originalIcons, paths.microsoftIcons].flatMap((d) => readdirSync(d)));
  for (const name of usedIcons) assert.ok(files.has(`${name}.svg`), name);
});

test("no unused library artwork is kept in the repository", () => {
  const originals = new Set(readdirSync(paths.originalIcons));
  const used = new Set(usedIcons.map((n) => `${n}.svg`).filter((f) => !originals.has(f)));
  assert.deepEqual(readdirSync(paths.microsoftIcons).filter((f) => !used.has(f)), []);
});

test("conflicting mappings are rejected", () => {
  assert.throws(() => associate({}, [{ icon: "A", extensions: ["x"] }, { icon: "B", extensions: ["x"] }]), /both A and B/);
  assert.throws(() => associate({}, [{ icon: "A", fileNames: ["Makefile"] }]), /lowercase/);
});

/** The icon a file gets from its extension, trying the longest one first as VS Code does. */
const iconByExtension = (name: string, map: Record<string, string>) => {
  const parts = name.split(".");
  return parts.slice(1).map((_, i) => map[parts.slice(i + 1).join(".")]).find(Boolean);
};

test("Visual Studio's icon wins unless it is a blank document or a listed exception", () => {
  const names = overrides.flatMap((r) => [...(r.fileNames ?? []), ...(r.extensions ?? []).map((e) => `file.${e}`)]);
  const replaced = names.filter((n) => (iconByExtension(n, visualStudioMap) ?? "Document") !== "Document");
  assert.deepEqual(replaced.sort(), [...replacesVisualStudio].sort());
});

test("dark colors match a Visual Studio 2026 screenshot", () => {
  const measured = { "#202020": "#E3E3E3", "#B27C00": "#FFDF94", "#DE590B": "#F68F52", "#006CBF": "#58B6FF", "#C50F1F": "#F25361", "#9529C2": "#B455DB" };
  for (const [light, dark] of Object.entries(measured)) assert.equal(themeColor(light, "dark"), dark);
});

test("custom colors win, and a custom light color carries over to other themes", () => {
  assert.equal(themeColor("#DE590B", "dark", { "#DE590B": { dark: "#ABCDEF" } }), "#ABCDEF");
  assert.equal(themeColor("#DE590B", "light", { "#DE590B": { dark: "#ABCDEF" } }), "#DE590B");
  assert.equal(themeColor("#DE590B", "dark", { "#DE590B": { light: "#A0522D" } }), themeColor("#A0522D", "dark"));
});

test("every custom color applies to a color its icon really uses", () => {
  for (const [name, colors] of Object.entries(customColors)) {
    assert.ok(usedIcons.includes(name), `${name} is not an icon in the theme`);
    const used = colorsOf(readFileSync(iconSource(name), "utf8"));
    for (const [source, replacements] of Object.entries(colors)) {
      assert.ok(used.has(source), `${name} does not use ${source}; it uses ${[...used].join(", ")}`);
      for (const color of Object.values(replacements)) assert.match(color, /^#[0-9A-F]{6}$/, `${name}: ${color}`);
    }
  }
});

test("nothing supported in 1.6.6 was dropped", () => {
  const removed = new Set(["xsls", "rootfolder"]); // a typo, and a folder name that only existed for testing
  const names = [...previous.fileNames, ...previous.fileExtensions.map((e) => `file.${e}`)];
  const missing = names.filter((n) => !associations.fileNames[n] && !iconByExtension(n, associations.fileExtensions));
  assert.deepEqual(missing.filter((n) => !removed.has(n.replace("file.", ""))), []);
  const folderNames = new Set(folders.named.flatMap((f) => f.names));
  assert.deepEqual(previous.folderNames.filter((n) => !folderNames.has(n) && !removed.has(n)), []);
});

test("every icon is readable on its background", () => {
  const minimum = { light: 3, dark: 3, contrast: 4.5 };
  const faintInVisualStudio = new Set(["Module"]); // 2.5:1 on dark; kept to match Visual Studio
  for (const name of usedIcons) {
    const colors = [...colorsOf(readFileSync(iconSource(name), "utf8"))];
    for (const variant of variants) {
      if (variant === "dark" && faintInVisualStudio.has(name)) continue;
      for (const background of backgrounds[variant]) {
        // An icon may have low-contrast details, but its strongest color must stand out.
        const best = Math.max(...colors.map((c) => contrast(themeColor(c, variant, customColors[name]), background)));
        assert.ok(best >= minimum[variant], `${name} ${variant} on ${background}: ${best.toFixed(2)}`);
      }
    }
  }
});
