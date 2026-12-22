/** Theme variants. VS Code uses one icon set for both of its high contrast themes. */
export const variants = ["light", "dark", "contrast"] as const;
export type Variant = (typeof variants)[number];

/** Backgrounds each variant has to stay readable on. */
export const backgrounds: Record<Variant, string[]> = {
  light: ["#FFFFFF"],
  dark: ["#1F1F1F"],
  contrast: ["#000000", "#FFFFFF"],
};

/**
 * Source color -> dark theme color. The library only ships light artwork, so every
 * color used by an icon must be listed here (grays are handled by `darkGray`).
 * Accents carry over the hand-tuned dark colors from Studio Icons 1.x.
 */
export const darkColors: Record<string, string> = {
  "#202020": "#C5C5C5", // outlines
  "#006CBF": "#40A9F0", // blue
  "#B27C00": "#DCB67A", // folder amber
  "#11910D": "#87CF84", // C# green
  "#159195": "#4CC2C4", // teal
  "#C50F1F": "#F1707B", // red
  "#3487C7": "#6FB3E8", // database blue
  "#5C2E91": "#C08BE8", // F# purple
  "#DE590B": "#FA7B41", // script orange
  "#A33FB1": "#CF69C8", // C++ purple
  "#9529C2": "#D294E2", // Visual Studio purple
  "#8661C5": "#B394E8", // module purple
  "#E43BA6": "#FF80BF", // Sass pink
  // Brand colors
  "#217346": "#9AE2BA", // Excel
  "#2B579A": "#769DD9", // Word
  "#D24726": "#DD6145", // PowerPoint
  "#A4373A": "#D95356", // Access
  "#31752F": "#88E8B2", // Project
  "#F05133": "#F05133", // Git
  "#5FA04E": "#7FC06E", // Node.js
  "#0091E2": "#3FB0F2", // Docker
  "#5AC5C5": "#5AC5C5", // gRPC
  "#244B5A": "#7FB2C4", // gRPC
  "#CC0000": "#F1707B", // CMake
  "#73D216": "#73D216", // CMake
  "#3465A4": "#6FA3E8", // CMake
  "#34A853": "#5CC57A", // Android
  "#00ACEE": "#3FBDF2", // Bower
  "#FFCC2F": "#FFCC2F", // Bower
  "#EF5734": "#EF5734", // Bower
  "#543729": "#A9805F", // Bower
  "#2BAF2B": "#4CC04C", // Bower
  "#004880": "#5BA8E0", // NuGet
  "#0072C6": "#5AA8E8", // Outlook
  "#0078D4": "#3F9FEF", // Azure
  "#005BA1": "#2B83D0", // Azure
  "#5EA0EF": "#8CBDF5", // Azure
  "#1490DF": "#3FA9EC", // Azure
  "#FEA11B": "#FEA11B", // Azure Functions
  "#2FA2C8": "#2FA2C8", // Azure resource group
  "#32BEDD": "#32BEDD",
  "#32D4F5": "#32D4F5",
  "#50E6FF": "#50E6FF",
  "#9CEBFF": "#9CEBFF",
  "#7C52AB": "#9A72C8", // Aspire
  "#9A70C9": "#B08ADB",
  "#B88EE7": "#C6A2EE",
  "#CCA2EB": "#D6B4F0",
  "#E0B6F5": "#E6C6F8",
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

/** Flips a gray so dark outlines become light and white knockouts become the background. */
function darkGray(level: number): string {
  const t = Math.min(1, Math.max(0, (level - 0x20) / (0xff - 0x20)));
  const c = 0xc5 + t * (0x1f - 0xc5);
  return format([c, c, c]);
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

export function themeColor(source: string, variant: Variant): string {
  const hex = source.toUpperCase();
  if (variant === "light") return hex;
  const [r, g, b] = parse(hex);
  const gray = r === g && g === b;
  if (variant === "contrast") return hex === "#FFFFFF" ? hex : balance(hex);
  const mapped = darkColors[hex] ?? (gray ? darkGray(r) : undefined);
  if (!mapped) throw new Error(`No dark color for ${hex}. Add it to darkColors in src/palette.ts.`);
  return mapped;
}
