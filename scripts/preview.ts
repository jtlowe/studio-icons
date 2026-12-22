/** Writes dist/gallery.html, showing every icon in every theme. Run `npm run build` first. */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Variant } from "../src/palette.ts";
import { paths } from "../src/paths.ts";
import { associations, iconId, usedIcons } from "../src/theme.ts";

const panes: [string, Variant, string, string][] = [
  ["Light", "light", "#FFFFFF", "#222222"],
  ["Dark", "dark", "#1F1F1F", "#CCCCCC"],
  ["High contrast dark", "contrast", "#000000", "#FFFFFF"],
  ["High contrast light", "contrast", "#FFFFFF", "#000000"],
  ["Studio Icons (High Contrast Dark)", "dark", "#000000", "#FFFFFF"],
  ["Studio Icons (High Contrast Light)", "light", "#FFFFFF", "#000000"],
];
const usedFor = (name: string) =>
  Object.entries({ ...associations.fileExtensions, ...associations.fileNames })
    .filter(([, icon]) => icon === name)
    .map(([key]) => key)
    .join(" ");
const source = (name: string, variant: Variant) =>
  `data:image/svg+xml;base64,${readFileSync(join(paths.distIcons, `${iconId(name, variant)}.svg`)).toString("base64")}`;

const html = panes
  .map(
    ([title, variant, background, color]) =>
      `<section style="background:${background};color:${color}"><h2>${title}</h2><div class="grid">${usedIcons
        .map((name) => {
          const src = source(name, variant);
          return `<figure title="${usedFor(name)}"><img src="${src}" width="32" height="32" alt=""><img src="${src}" width="16" height="16" alt=""><figcaption>${name}</figcaption></figure>`;
        })
        .join("")}</div></section>`,
  )
  .join("");
writeFileSync(
  paths.gallery,
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Studio Icons gallery</title><style>
body{margin:0;font:11px "Segoe UI",sans-serif}section{padding:16px}h2{margin:0 0 12px;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
figure{margin:0}img+img{margin-left:8px}figcaption{overflow:hidden;text-overflow:ellipsis}</style>${html}</html>`,
);
console.log(paths.gallery);
