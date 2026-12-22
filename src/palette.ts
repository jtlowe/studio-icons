import type { IconColors } from "./custom-colors.ts";

/** Icon color sets. VS Code uses one set for both of its high contrast themes. */
export const variants = ["light", "dark", "contrast"] as const;
export type Variant = (typeof variants)[number];

/** Backgrounds each variant has to stay readable on. */
export const backgrounds: Record<Variant, string[]> = {
  light: ["#FFFFFF"],
  dark: ["#1F1F1F", "#000000"],
  contrast: ["#000000", "#FFFFFF"],
};

type Rgb = [number, number, number];

const parse = (hex: string): Rgb => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const format = (rgb: Rgb): string =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

const toLinear = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number) => 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function luminance(hex: string): number {
  const [r, g, b] = parse(hex).map(toLinear) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

type Hsl = [hue: number, saturation: number, lightness: number];

function toHsl(rgb: Rgb): Hsl {
  const [r, g, b] = rgb.map((c) => c / 255) as Rgb;
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const lightness = max - range / 2;
  if (range === 0) return [0, 0, lightness];
  const sector = max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return [sector * 60, range / (1 - Math.abs(2 * lightness - 1)), lightness];
}

function fromHsl([hue, saturation, lightness]: Hsl): Rgb {
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    return 255 * (lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return [channel(0), channel(8), channel(4)];
}

/** Lightness of Visual Studio's dark tool windows, #282828. */
const VS_DARK = 0x28 / 0xff;

/**
 * Visual Studio ships only light icons and works out the dark ones when it draws them. This
 * is the same calculation: it inverts lightness but keeps the hue, inverting ambers
 * (hue near 37) less so folders stay warm. Checked against a Visual Studio 2026 screenshot.
 */
function invertLightness([hue, saturation, lightness]: Hsl): Hsl {
  const nearWhite = 82 / 85;
  if (lightness >= nearWhite) return [hue, saturation, (VS_DARK * (1 - lightness)) / (1 - nearWhite)];
  const unsaturated = Math.min(1, Math.max(0, (0.3 - saturation) / 0.1));
  const notAmber = Math.max(Math.min(1, Math.abs(hue - 37) / 20), unsaturated);
  const middle = (((VS_DARK - 1) * 0.66) / nearWhite + 1) * notAmber + 0.66 * (1 - notAmber);
  const inverted =
    lightness < 0.66
      ? ((middle - 1) / 0.66) * lightness + 1
      : ((middle - VS_DARK) / (0.66 - nearWhite)) * (lightness - nearWhite) + VS_DARK;
  return [hue, saturation, inverted];
}

/** The luminance with equal contrast (about 4.6:1) against black and white. */
const BALANCED = Math.sqrt(1.05 * 0.05) - 0.05;

/**
 * Keeps a color's hue but moves it to the balanced luminance. Both high contrast themes
 * share these icons, so pure white or pure black would disappear in one of them.
 */
function balance(hex: string): string {
  const linear = parse(hex).map(toLinear) as Rgb;
  const l = luminance(hex);
  const adjusted = linear.map((c) =>
    l > BALANCED ? (c * BALANCED) / l : c + ((1 - c) * (BALANCED - l)) / (1 - l),
  );
  return format(adjusted.map(toSrgb) as Rgb);
}

/** An icon color in a theme: a custom color if there is one, otherwise calculated. */
export function themeColor(source: string, variant: Variant, custom: IconColors = {}): string {
  const override = custom[source.toUpperCase()];
  if (override?.[variant]) return override[variant];
  const hex = override?.light ?? source.toUpperCase();
  if (variant === "light") return hex;
  if (variant === "dark") return format(fromHsl(invertLightness(toHsl(parse(hex)))));
  return hex === "#FFFFFF" ? hex : balance(hex);
}
