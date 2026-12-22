import { fileURLToPath } from "node:url";

const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export const paths = {
  originalIcons: at("icons/original"),
  microsoftIcons: at("icons/microsoft"),
  visualStudioMap: at("src/mappings/visual-studio.json"),
  dist: at("dist"),
  distIcons: at("dist/icons"),
  themeFile: at("dist/studio-icons-icon-theme.json"),
  gallery: at("dist/gallery.html"),
};
