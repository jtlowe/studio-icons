import type { Variant } from "./palette.ts";

/** Source color -> replacement per theme. Colors are six-digit uppercase hex, such as "#DE590B". */
export type IconColors = Record<string, Partial<Record<Variant, string>>>;

/**
 * Colors that should differ from the calculated ones, by icon name and source color.
 *
 * Set only the themes you want to change. If you set `light`, dark and high contrast are
 * calculated from it unless you set them too. Run `npm run preview` to see the result.
 *
 *   // Brown instead of orange, in every theme
 *   RustFile: { "#DE590B": { light: "#A0522D" } },
 *   // Git's own orange in dark
 *   Git: { "#F05133": { dark: "#F05133" } },
 */
export const customColors: Record<string, IconColors> = {};
