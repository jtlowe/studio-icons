/** Writes dist/comparison.html, showing 1.6.6 and the current icons side by side. Needs the full git history. */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { folders } from "../src/mappings/overrides.ts";
import type { Variant } from "../src/palette.ts";
import { paths } from "../src/paths.ts";
import { optimizeIcon, recolor } from "../src/svg.ts";
import { associations, iconSource, usedIcons } from "../src/theme.ts";

/** The last commit that changed the 1.6.6 icons. */
const V1_COMMIT = "5624f03";

/** Reads files from the 1.6.6 commit in one git call, which is much faster than one call each. */
function readV1(files: string[]): string[] {
  const output = execFileSync("git", ["cat-file", "--batch"], {
    cwd: paths.root,
    input: files.map((f) => `${V1_COMMIT}:fileicons/${f}\n`).join(""),
    maxBuffer: 2 ** 26,
  });
  let at = 0;
  return files.map((file) => {
    const end = output.indexOf("\n", at);
    const header = output.toString("utf8", at, end);
    const size = Number(/ blob (\d+)$/.exec(header)?.[1] ?? Number.NaN);
    if (Number.isNaN(size)) throw new Error(`Cannot read ${file} from ${V1_COMMIT}: ${header}`);
    at = end + 1 + size + 1;
    return output.toString("utf8", end + 1, end + 1 + size).replace(/^\uFEFF/, "");
  });
}

type Names = Record<string, string>;
interface V1Section {
  file: string;
  folder: string;
  folderExpanded: string;
  rootFolder: string;
  rootFolderExpanded: string;
  folderNames: Names;
  folderNamesExpanded: Names;
  fileExtensions: Names;
  fileNames: Names;
}
const v1: { iconDefinitions: Record<string, unknown>; light: V1Section } = JSON.parse(readV1(["studio-icons.json"])[0]!);
const L = v1.light;
const icons1 = Object.keys(v1.iconDefinitions).filter((k) => !/_(inverse|contrast)\.svg$/.test(k)).sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1));

const lowerKeys = (map: Names): Names => Object.fromEntries(Object.entries(map).map(([k, v]) => [k.toLowerCase(), v]));
const oldExtensions = lowerKeys(L.fileExtensions);
const oldNames = lowerKeys(L.fileNames);
const exts = Object.keys(oldExtensions).sort();
const names = Object.keys(oldNames).sort();

/** 1.6.6 listed some files with icons it never defined, so they showed the blank document. */
const defined = (icon?: string) => (icon && v1.iconDefinitions[icon] ? icon : undefined);
const byExtension = (name: string, get: (extension: string) => string | undefined) => {
  const parts = name.split(".");
  return parts.slice(1).map((_, i) => get(parts.slice(i + 1).join("."))).find(Boolean);
};
const old = (file: string) => defined(oldNames[file]) ?? byExtension(file, (e) => defined(oldExtensions[e]));
const now = (file: string) => associations.fileNames[file] ?? byExtension(file, (e) => associations.fileExtensions[e]);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const uri = (svg: string) => `url(data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")})`;
const variantSuffixes: [Variant, string][] = [["light", ""], ["dark", "_inverse"], ["contrast", "_contrast"]];
const v1Files = icons1.flatMap((id) => variantSuffixes.map(([, suffix]) => id.replace(".svg", `${suffix}.svg`)));
const v1Svgs = new Map(readV1(v1Files.map((f) => `images/${f}`)).map((svg, i) => [v1Files[i]!, svg]));

/** Each image is embedded once, as a CSS class. */
const css: string[] = [];
const classes = new Map<string, string>();
const optimized = new Map<string, string>();
function iconClass(version: 1 | 2, id: string, variant: Variant, suffix: string): string {
  const key = `${version}${id}${variant}`;
  const existing = classes.get(key);
  if (existing) return existing;
  let svg: string;
  if (version === 1) {
    const file = id.replace(".svg", `${suffix}.svg`);
    svg = v1Svgs.get(file) ?? "";
    if (!svg) throw new Error(`1.6.6 has no ${file}`);
  } else {
    if (!optimized.has(id)) optimized.set(id, optimizeIcon(readFileSync(iconSource(id), "utf8")));
    svg = recolor(optimized.get(id)!, variant, id);
  }
  const name = `i${classes.size}`;
  classes.set(key, name);
  css.push(`.${name}{background-image:${uri(svg)}}`);
  return name;
}
function chips(version: 1 | 2, name?: string) {
  const id = name ?? (version === 1 ? L.file : folders.defaults.file);
  const [light, dark, contrast] = variantSuffixes.map(([variant, suffix]) => iconClass(version, id, variant, suffix));
  // In 2.0 the high contrast chip holds all three icon sets; body[data-hc] picks the one shown.
  return `<span class="chips"><i class="l"><b class="${light}"></b></i><i class="d"><b class="${dark}"></b></i><i class="h">` +
    (version === 1 ? `<b class="${contrast}"></b>` : `<b class="${contrast} set-s"></b><b class="${dark} set-d"></b><b class="${light} set-l"></b>`) + `</i></span>`;
}
const nice = (x?: string) => (x ? x.replace(/_16x(_color)?\.svg$/, "") : "Document");
// The v2 icon that carries on each 1.6.6 icon's subject. Any other pairing counts as a different icon.
const same: Record<string, string> = Object.fromEntries(`ASPXFile ASPFile;AssemblerSourceFile ASMFile;AudioOn Sound;Application Application;BuildStyle BuildStyle;CFile CFile;CPPATLWebService CPPATLWebService;CPPApplication CPPProjectNode;CPPHeaderFile CPPHeaderFile;CPP CPPFileNode;CSApplication CSProjectNode;CS CSFileNode;Certificate Certificate;ConfigurationFile ConfigurationFile;Console Console;CursorFile CursorFile;Database Database;ExtensionManagerManifest ExtensionManifest;Extension Extension;FSApplication FSProjectNode;FS FSFileNode;FileGroup DocumentGroup;Font FontFile;GitLogo Git;HTMLFile HTMLFile;Image Image;JARFile JARFile;JSCoffeeScript JSCoffeeScript;JSONScript JSONScript;JSScript JSScript;JSXScript JSXScript;JavaFile JavaSource;Key Key;LessStyleSheet LESSStyleSheet;Library Library;Lock Lock;Mail Message;MakeFile MakeFile;Media Media;OfficeAccess2013Logo OfficeAccess2013;OfficePowerPoint2013Logo OfficePowerPoint2013;OfficeProject2013Logo OfficeProject2013;OfficeWord2013Logo OfficeWord2013;PDFFile PdfFile;PHPFile PHPFile;PY PyFileNode;Property Property;RB_FileSENode RBFileNode;RustFile RustFile;SassStyleSheet SASSStyleSheet;SettingsFile SettingsFile;Settings Settings;SitemapFile SiteMap;StyleSheet StyleSheet;TS_FileSENode TSFileNode;Text TextFile;VBApplication VBProjectNode;VirtualMachine VirtualMachine;VisualStudioSettingFile VisualStudioSettingsFile;WebService WebService;WebURL WebURL;WebUserControl UserControl;XMLFile XmlFile;XMLSchema XMLSchema;XSLTTransformFile XSLTransform;ZipFile ArchiveFile`.split(";").map((p) => p.split(" ") as [string, string]));
type Status = "same" | "diff" | "gain" | "none" | "lost";
const LABEL: Record<Status, string> = { same: "Redrawn", diff: "Different icon", gain: "New icon", none: "Blank in both", lost: "Now blank" };
const status = (a?: string, b?: string): Status => !a && !b ? "none" : !a ? "gain" : !b ? "lost" : same[nice(a)] === b ? "same" : "diff";
const count: Record<"e" | "n", Partial<Record<Status, number>>> = { e: {}, n: {} };
const row = (label: string, a: string | undefined, b: string | undefined, st: Status) =>
  `<li data-s="${st}" data-q="${esc((label + " " + nice(a) + " " + (b ?? "Document")).toLowerCase())}"><code>${esc(label)}</code>${chips(1, a)}${chips(2, b)}<span class="n"><em class="${st}">${LABEL[st]}</em> ${nice(a)} → ${b ?? "Document"}</span></li>`;
const list = (kind: "e" | "n", keys: string[], file: (k: string) => string, label: (k: string) => string) =>
  keys.map((k) => { const a = old(file(k)), b = now(file(k)), st = status(a, b); count[kind][st] = (count[kind][st] ?? 0) + 1; return row(label(k), a, b, st); }).join("");
const extRows = list("e", exts, (e) => "file." + e, (e) => "." + e);
const nameRows = list("n", names, (n) => n, (n) => n);

const d = folders.defaults, nf = (n: string) => folders.named.find((f) => f.names.includes(n));
const F: [string, string | undefined, string | undefined][] = [
  ["Any file with no match", L.file, d.file], ["Folder", L.folder, d.folder], ["Folder, expanded", L.folderExpanded, d.folderExpanded],
  ["Workspace root", L.rootFolder, d.rootFolder], ["Workspace root, expanded", L.rootFolderExpanded, d.rootFolderExpanded]];
for (const n of Object.keys(L.folderNames)) {
  const f = nf(n.toLowerCase());
  F.push([n, L.folderNames[n], f?.closed ?? d.folder], [n + ", expanded", L.folderNamesExpanded[n], f?.open ?? d.folderExpanded]);
}
const known = new Set(Object.keys(L.folderNames).map((n) => n.toLowerCase()));
for (const f of folders.named) for (const n of f.names) if (!known.has(n)) F.push([n, L.folder, f.closed], [n + ", expanded", L.folderExpanded, f.open]);
const cap = (label: string, a?: string, b?: string) => `<li><code>${esc(label)}</code>${chips(1, a)}${chips(2, b)}<span class="n">${nice(a)} → ${b}</span></li>`;
const folderRows = F.map((f) => cap(...f)).join("");

// Every 1.6.6 icon and what replaced it
const uses = new Map<string, Map<string, string[]>>();
const use = (a: string, b: string, what: string) => { const m = uses.get(a) ?? uses.set(a, new Map()).get(a)!; m.set(b, [...(m.get(b) ?? []), what]); };
for (const e of exts) { const a = old("file." + e); if (a) use(a, now("file." + e) ?? "Document", "." + e); }
for (const n of names) { const a = old(n); if (a) use(a, now(n) ?? "Document", n); }
for (const [n, a, b] of F.slice(0, 5 + 2 * known.size)) use(a!, b!, n);
const iconRows = icons1.map((a) => {
  const m = [...(uses.get(a) ?? [])].sort((x, y) => y[1].length - x[1].length);
  return `<article data-q="${esc((nice(a) + " " + m.map(([b, u]) => b + " " + u.join(" ")).join(" ")).toLowerCase())}"><div class="was">${chips(1, a)}<strong>${nice(a)}</strong></div><div>` +
    (m.length ? m.map(([b, u]) => `<div class="to">${chips(2, b)}<p><strong>${b}</strong> <span>${esc(u.join("  "))}</span></p></div>`).join("") : `<p class="un">Shipped in 1.6.6 but never assigned to a file type.</p>`) + `</div></article>`;
}).join("");

const seen = new Set([...exts.map((e) => "." + e), ...names]);
const added = new Map<string, string[]>(); let nAdd = 0;
for (const [m, p] of [[associations.fileExtensions, "."], [associations.fileNames, ""]] as const)
  for (const [k, b] of Object.entries(m)) if (!seen.has(p + k) && b !== "Document") { nAdd++; added.set(b, [...(added.get(b) ?? []), p + k]); }
const addRows = [...added].sort().map(([b, u]) => `<div class="to">${chips(2, b)}<p><strong>${b}</strong> <span>${esc(u.sort().join("  "))}</span></p></div>`).join("");
const c = (k: Status) => (count.e[k] ?? 0) + (count.n[k] ?? 0);
const btn = (["all", "diff", "gain", "same", "lost", "none"] as const).map((k) => `<button type="button" data-f="${k}" aria-pressed="${k === "all"}">${k === "all" ? "All" : LABEL[k]} ${k === "all" ? exts.length + names.length : c(k)}</button>`).join("");
const head = `<li class="hd" aria-hidden="true"><span></span><span>1.6.6</span><span>2.0.0</span><span></span></li>`;

mkdirSync(paths.dist, { recursive: true });
writeFileSync(paths.comparison, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Studio Icons 1.6.6 and 2.0</title><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#181818);--ink:light-dark(#1b1b1b,#e6e6e6);--dim:light-dark(#5c5c5c,#a6a6a6);--line:light-dark(#e2e2e2,#333);--hi:light-dark(#68217a,#d294e2)}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 "Segoe UI",system-ui,sans-serif}
main{max-width:1240px;margin:auto;padding:32px 20px 80px}h1{font-size:34px;line-height:1.1;margin:0 0 10px;font-weight:600}h2{font-size:23px;font-weight:600;margin:52px 0 6px}p{margin:0;max-width:75ch}
.key{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center}.key label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}.key i{width:18px;height:18px}.key input{flex:none;width:18px;height:18px;margin:0;accent-color:var(--hi)}
.no-l .chips .l,.no-d .chips .d,.no-h .chips .h{display:none}main{--n:3}.no-l main,.no-d main,.no-h main{--n:2}.no-l.no-d main,.no-l.no-h main,.no-d.no-h main{--n:1}
nav{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;flex-wrap:wrap;gap:6px 16px;padding:12px 0;border-bottom:1px solid var(--line);margin-top:20px;align-items:center}nav a{color:var(--hi)}html{scroll-padding-top:110px}
input{font:16px "Segoe UI",system-ui;padding:7px 11px;border:1px solid var(--dim);border-radius:4px;background:var(--bg);color:var(--ink);flex:1 1 200px;max-width:340px}
.f{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0}button{font:14px "Segoe UI",system-ui;padding:7px 12px;border:1px solid var(--line);border-radius:4px;background:none;color:var(--ink);cursor:pointer}button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
ul{list-style:none;margin:10px 0 0;padding:0;columns:2;column-gap:44px}li{display:grid;--w:max(40px,calc(var(--n)*34px - 4px));grid-template-columns:minmax(0,1fr) var(--w) var(--w);gap:2px 16px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line);break-inside:avoid}
li.hd{font-weight:600;padding:4px 0}code{font:14px Consolas,ui-monospace,monospace;overflow-wrap:anywhere}.n{grid-column:1/-1;font-size:13px;color:var(--dim);overflow-wrap:anywhere}li.hd .n,li.hd span:last-child{display:none}
em{font-style:normal;color:var(--ink);margin-right:6px}em.diff,em.gain,em.lost{color:var(--hi);font-weight:600}
.chips{display:flex;gap:4px;flex:none}i{width:30px;height:30px;display:grid;place-items:center;border-radius:3px;border:1px solid var(--line)}i b{width:20px;height:20px;background:center/contain no-repeat}.l{background:#fff}.d{background:#1f1f1f}.h{background:#000;border-color:#6fc3df}
[data-hc$=white] .h{background:#fff;border-color:#0f4a85}.set-s,.set-d,.set-l{display:none}[data-hc^=s] .set-s,[data-hc^=d] .set-d,[data-hc^=l] .set-l{display:block}select{font:14px "Segoe UI",system-ui;padding:6px 8px;border:1px solid var(--dim);border-radius:4px;background:var(--bg);color:var(--ink);max-width:100%}
article{display:grid;grid-template-columns:320px minmax(0,1fr);gap:8px 32px;padding:14px 0;border-bottom:1px solid var(--line)}.was,.to{display:flex;gap:14px;align-items:center}.to{padding:3px 0}.to p{overflow-wrap:anywhere}.to span,.un{color:var(--dim);font-size:14px;white-space:pre-wrap}article i,.to i{width:42px;height:42px}article i b,.to i b{width:32px;height:32px}strong{font-weight:600;overflow-wrap:anywhere}
[hidden]{display:none!important}@media(max-width:900px){ul{columns:1}article{grid-template-columns:1fr}article>div+div{padding-left:20px}}@media(max-width:480px){.to{flex-wrap:wrap}}
${css.join("\n")}
</style></head><body data-hc="s-black"><main>
<h1>Studio Icons 1.6.6 and 2.0, side by side</h1>
<p>Everything 1.6.6 listed: ${exts.length} extensions, ${names.length} file names, ${icons1.length} icons, and its folders. Of the ${exts.length + names.length} file types, ${c("same")} keep the same subject in new artwork, ${c("diff")} show a different icon, ${c("gain")} gain an icon, ${c("lost")} goes blank, and ${c("none")} are blank in both.</p>
<p style="margin-top:10px">2.0 also adds two optional themes, Studio Icons (High Contrast Dark) and Studio Icons (High Contrast Light). Choose one below to see its icons in the high contrast column. The background changes for 1.6.6 too, which had one set of high contrast icons.</p>
<nav><a href="#folders">Folders</a><a href="#types">Extensions and file names</a><a href="#icons">Icons</a><a href="#new">Added in 2.0</a><input id="q" type="search" placeholder="Filter, such as .cs or Library" aria-label="Filter"><div class="key" role="group" aria-label="Show themes">Show ${[["l", "Light"], ["d", "Dark"], ["h", "High contrast"]].map(([k, t]) => `<label><input type="checkbox" id="show-${k}" data-v="${k}" checked><i class="${k}"></i>${t}</label>`).join("")}<label>2.0 high contrast icons <select id="hc"><option value="s-black">Studio Icons, on black</option><option value="s-white">Studio Icons, on white</option><option value="d-black">High Contrast Dark, on black</option><option value="l-white">High Contrast Light, on white</option></select></label></div></nav>
<h2 id="folders">Folders</h2><ul>${head}${folderRows}</ul>
<h2 id="types">Extensions and file names</h2><p>1.6.6 listed ${c("none") + c("gain")} of these without ever giving them an icon, so they showed the blank document.</p>
<div class="f">${btn}</div><h3>${exts.length} extensions</h3><ul>${head}${extRows}</ul><h3>${names.length} file names</h3><ul>${head}${nameRows}</ul>
<h2 id="icons">All ${icons1.length} original icons</h2><p>Each 1.6.6 icon, then every 2.0 icon that took over its files.</p>${iconRows}
<h2 id="new">Added in 2.0</h2><p>${nAdd} extensions and file names that 1.6.6 did not list.</p>${addRows}
</main><script>{let f="all";const q=document.getElementById("q"),run=()=>{const t=q.value.trim().toLowerCase();for(const e of document.querySelectorAll("[data-q]"))e.hidden=!(e.dataset.q.includes(t)&&(!e.dataset.s||f==="all"||e.dataset.s===f))};q.oninput=run;for(const b of document.querySelectorAll("[data-f]"))b.onclick=()=>{f=b.dataset.f;for(const x of document.querySelectorAll("[data-f]"))x.setAttribute("aria-pressed",x===b);run()};run();
// At least one theme stays on: the last one checked is disabled.
const boxes=[...document.querySelectorAll("[data-v]")],show=()=>{const on=boxes.filter(b=>b.checked);for(const b of boxes){document.body.classList.toggle("no-"+b.dataset.v,!b.checked);b.disabled=on.length===1&&b.checked}};for(const b of boxes)b.onchange=show;show();const hc=document.getElementById("hc"),pick=()=>{document.body.dataset.hc=hc.value};hc.onchange=pick;pick()}</script></body></html>`);
console.log(`${paths.comparison}: 1.6.6 has ${icons1.length} icons, now ${usedIcons.length}`);
