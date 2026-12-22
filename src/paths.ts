import { fileURLToPath } from "node:url";

const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export const paths = {
  root: at(""),
  originalIcons: at("icons/original"),
  microsoftIcons: at("icons/microsoft"),
  visualStudioMap: at("src/mappings/visual-studio.json"),
  dist: at("dist"),
  distIcons: at("dist/icons"),
  /** One theme file for each icon set that high contrast can use. */
  themeFiles: {
    contrast: at("dist/studio-icons-icon-theme.json"),
    dark: at("dist/studio-icons-hc-dark-icon-theme.json"),
    light: at("dist/studio-icons-hc-light-icon-theme.json"),
  },
  gallery: at("dist/gallery.html"),
  comparison: at("dist/comparison.html"),
};
