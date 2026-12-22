import { optimize } from "svgo";
import { customColors } from "./custom-colors.ts";
import { themeColor, type Variant } from "./palette.ts";

const NAMED: Record<string, string> = { white: "#FFFFFF", black: "#000000" };
const PAINT = /\b(fill|stroke)="([^"]*)"/g;

const normalize = (value: string) => NAMED[value] ?? value.toUpperCase();

/** Colors painted by an icon, ignoring clip paths because they are never drawn. */
export function colorsOf(svg: string): Set<string> {
  const visible = svg.replace(/<clipPath[\s\S]*?<\/clipPath>/g, "");
  return new Set([...visible.matchAll(PAINT)].map((m) => normalize(m[2]!)).filter((c) => c !== "NONE"));
}

/** Shrinks an icon. Colors keep their source values so `recolor` can still find them. */
export const optimizeIcon = (svg: string): string =>
  optimize(svg, {
    multipass: true,
    plugins: [{ name: "preset-default", params: { overrides: { convertColors: false } } }],
  }).data;

export function recolor(svg: string, variant: Variant, name = "icon"): string {
  return svg.replace(PAINT, (whole, attribute: string, value: string) => {
    if (value === "none") return whole;
    const color = normalize(value);
    if (!/^#[0-9A-F]{6}$/.test(color)) throw new Error(`${name}: unsupported ${attribute} "${value}"`);
    return `${attribute}="${themeColor(color, variant, customColors[name])}"`;
  });
}
