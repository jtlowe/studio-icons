import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { folders, overrides, type Rule } from "./mappings/overrides.ts";
import { variants, type Variant } from "./palette.ts";
import { paths } from "./paths.ts";

export type Associations = Record<"fileExtensions" | "fileNames" | "languageIds", Record<string, string>>;

export const visualStudioMap: Record<string, string> = JSON.parse(readFileSync(paths.visualStudioMap, "utf8"));

/** Layers the overrides on top of Visual Studio's own mappings. Values are icon names. */
export function associate(base: Record<string, string>, rules: Rule[]): Associations {
  const own: Associations = { fileExtensions: {}, fileNames: {}, languageIds: {} };
  const add = (kind: keyof Associations, keys: string[] = [], icon: string) => {
    for (const key of keys) {
      if (kind !== "languageIds" && key !== key.toLowerCase()) throw new Error(`${key} must be lowercase`);
      const existing = own[kind][key];
      if (existing) throw new Error(`${kind} "${key}" is mapped to both ${existing} and ${icon}`);
      own[kind][key] = icon;
    }
  };
  for (const rule of rules) {
    add("fileExtensions", rule.extensions, rule.icon);
    add("fileNames", rule.fileNames, rule.icon);
    add("languageIds", rule.languageIds, rule.icon);
  }
  return { ...own, fileExtensions: { ...base, ...own.fileExtensions } };
}

export const associations = associate(visualStudioMap, overrides);

export const usedIcons: string[] = [
  ...new Set([
    ...Object.values(associations).flatMap((map) => Object.values(map)),
    ...Object.values(folders.defaults),
    ...folders.named.flatMap((f) => [f.closed, f.open]),
  ]),
].sort();

/** Original artwork wins over the library, so a drawn icon can replace a Microsoft one. */
export function iconSource(name: string): string {
  for (const directory of [paths.originalIcons, paths.microsoftIcons]) {
    const file = join(directory, `${name}.svg`);
    if (existsSync(file)) return file;
  }
  throw new Error(`No artwork for "${name}" in icons/original or icons/microsoft`);
}

export const iconId = (name: string, variant: Variant) => `${name}.${variant}`;

/**
 * VS Code applies `highContrast` to both its black and white high contrast themes, so the
 * default icons are a compromise. Passing "dark" or "light" uses those brighter or darker
 * icons instead, for a theme that suits only one of the two.
 */
export function buildTheme(highContrast: Variant = "contrast") {
  const section = (variant: Variant) => {
    const ids = (map: Record<string, string>) =>
      Object.fromEntries(Object.entries(map).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, name]) => [key, iconId(name, variant)]));
    return {
      ...ids(folders.defaults),
      folderNames: ids(Object.fromEntries(folders.named.flatMap((f) => f.names.map((n) => [n, f.closed])))),
      folderNamesExpanded: ids(Object.fromEntries(folders.named.flatMap((f) => f.names.map((n) => [n, f.open])))),
      fileExtensions: ids(associations.fileExtensions),
      fileNames: ids(associations.fileNames),
      languageIds: ids(associations.languageIds),
    };
  };
  const used = variants.filter((v) => v !== "contrast" || v === highContrast);
  return {
    iconDefinitions: Object.fromEntries(
      usedIcons.flatMap((name) => used.map((v) => [iconId(name, v), { iconPath: `./icons/${iconId(name, v)}.svg` }])),
    ),
    ...section("dark"),
    light: section("light"),
    highContrast: section(highContrast),
  };
}
