/**
 * Studio Icons' own choices, layered on top of visual-studio.json.
 * A rule that replaces a Visual Studio mapping must say why in `reason`.
 */
export interface Rule {
  icon: string;
  extensions?: string[];
  fileNames?: string[];
  languageIds?: string[];
  reason?: string;
}

const words = (text: string) => text.trim().split(/\s+/);

export const overrides: Rule[] = [
  // Replacing Visual Studio's choice
  { icon: "ArchiveFile", extensions: words("zip 7z rar tar gz cab ace"), reason: "Visual Studio shows a blank document" },
  { icon: "PugFile", extensions: words("pug jade"), languageIds: ["jade"], reason: "Visual Studio shows a generic web file" },
  { icon: "MasterPage", extensions: ["master"], reason: "The library has a dedicated icon" },
  { icon: "Table", extensions: ["csv"], reason: "Plain data, not an Excel file" },
  { icon: "Database", extensions: ["mdf"], reason: "SQL Server database, shown as a CD" },
  { icon: "VisualStudioSettingsFile", extensions: ["vstemplate"], reason: "Shown as a performance wizard" },
  { icon: "ConfigurationFile", extensions: ["csdef"], reason: "Azure service definition, not C#" },
  { icon: "CPPProjectNode", extensions: ["vcproj"], reason: "Project, not a source file" },

  // File types Visual Studio does not register
  { icon: "ArchiveFile", extensions: words("xz bz2 bzip2 tgz zst") },
  { icon: "LayeredImageFile", extensions: words("psd psb") },
  { icon: "VectorFile", extensions: ["ai"] },
  { icon: "PageLayoutFile", extensions: words("indd indl indt inml") },
  { icon: "PdfFile", extensions: ["pdf"] },
  { icon: "DiagramFile", extensions: ["vsdx"] },
  { icon: "RustFile", extensions: words("rs rlib"), fileNames: words("cargo.toml cargo.lock"), languageIds: ["rust"] },
  { icon: "GoFile", extensions: ["go"], fileNames: words("go.mod go.sum go.work"), languageIds: ["go"] },
  { icon: "LuaFile", extensions: ["lua"], languageIds: ["lua"] },
  { icon: "DartFile", extensions: ["dart"], fileNames: words("pubspec.yaml pubspec.lock"), languageIds: ["dart"] },
  { icon: "Sound", extensions: words("aac mp3 flac m4a wma aiff wav") },
  { icon: "Media", extensions: words("flv f4v vob ogg gifv qt yuv rm rmvb mp2 mpv m2v") },
  {
    icon: "Image",
    extensions: words(
      "svg webp avif tif tiff ami apx bpg brk dds dng eps exr fpx gbr img jbig2 jb2 jng jxr pbm pgf pic raw",
    ),
  },
  { icon: "FontFile", extensions: words("woff woff2 ttf ttc otf eot suit sui bmap fnt odttf font fonts ntf mrf") },
  { icon: "OfficeAccess2013", extensions: words("accdb accda accde mdb") },
  { icon: "OfficeProject2013", extensions: words("mpp mpd mpt") },
  { icon: "FSFileNode", extensions: ["fs"], languageIds: ["fsharp"] },
  { icon: "FSSignatureFile", extensions: ["fsi"] },
  { icon: "ASMFile", extensions: words("asm s") },
  { icon: "ASPFile", extensions: ["asp"] },
  { icon: "JavaSource", extensions: ["jsp"], languageIds: ["java"] },
  { icon: "JSCoffeeScript", extensions: ["coffee"], languageIds: ["coffeescript"] },
  { icon: "JSScript", extensions: words("ejs esx"), languageIds: ["javascript"] },
  { icon: "JSXScript", languageIds: ["javascriptreact"] },
  {
    icon: "TSFileNode",
    extensions: ["d.ts"],
    fileNames: words("tsconfig.json tslint.json"),
    languageIds: words("typescript typescriptreact"),
  },
  {
    icon: "JSONScript",
    extensions: words("graphql jsonc map"),
    fileNames: words(".jscsrc .jshintrc .babelrc appsettings.json global.json launchsettings.json"),
    languageIds: words("json jsonc jsonl"),
  },
  { icon: "SASSStyleSheet", extensions: ["sass"], languageIds: words("sass scss") },
  { icon: "LESSStyleSheet", languageIds: ["less"] },
  { icon: "StyleSheet", languageIds: ["css"] },
  { icon: "BuildStyle", extensions: ["styl"] },
  { icon: "Console", extensions: words("sh bash zsh fish"), languageIds: words("shellscript bat") },
  { icon: "PowershellFile", extensions: words("ps1 psm1 psd1"), languageIds: ["powershell"] },
  { icon: "MakeFile", extensions: words("make mk nmake"), fileNames: words("makefile gnumakefile make mak"), languageIds: ["makefile"] },
  { icon: "CMakeTargets", extensions: ["cmake"], fileNames: ["cmakelists.txt"], languageIds: ["cmake"] },
  { icon: "ConfigurationFile", extensions: ["conf"] },
  { icon: "EditorConfigFile", fileNames: [".editorconfig"] },
  {
    icon: "SettingsFile",
    extensions: words("toml dlc"),
    fileNames: words(".jshintignore .buildignore procfile dub.sdl"),
    languageIds: words("ini properties"),
  },
  { icon: "Property", extensions: words("properties prop"), fileNames: ["directory.build.props"] },
  { icon: "TargetFile", fileNames: ["directory.build.targets"] },
  { icon: "VisualStudioSettingsFile", extensions: words("suo vscodeignore") },
  { icon: "NuGet", extensions: ["nupkg"], fileNames: words("nuget.config directory.packages.props packages.config") },
  { icon: "NPM", fileNames: words("package-lock.json .npmrc .npmignore") },
  { icon: "NodejsProject", fileNames: ["package.json"] },
  { icon: "Bower", fileNames: ["bower.json"] },
  { icon: "NextDocument", fileNames: words("web.debug.config web.release.config") },
  { icon: "Key", extensions: words("key pem pub asc") },
  {
    icon: "Certificate",
    extensions: words("cert crt"),
    fileNames: words("license license.md license.md.rendered license.txt licence licence.md copying"),
  },
  { icon: "VirtualMachine", extensions: words("vdi vbox vbox-prev vhd vhdx") },
  { icon: "Database", extensions: words("sqlite sqlite3 db"), languageIds: ["sql"] },
  { icon: "Library", extensions: ["lib"] },
  { icon: "Lock", extensions: ["lock"] },
  { icon: "Calendar", extensions: ["ics"] },
  { icon: "Message", extensions: ["mailmap"] },
  { icon: "XmlFile", extensions: words("iml xquery"), languageIds: words("xml xsl") },
  { icon: "TextFile", extensions: words("rtf bib log"), fileNames: ["readme"] },
  { icon: "MarkdownFile", extensions: words("markdown md.rendered"), languageIds: ["markdown"] },
  { icon: "YamlFile", languageIds: words("yaml dockercompose") },
  { icon: "WebURL", extensions: ["url"] },
  { icon: "Extension", extensions: ["vsix"] },
  { icon: "Android", fileNames: ["androidmanifest.xml"] },
  { icon: "Git", fileNames: words(".gitignore .gitconfig .gitattributes .gitmodules .gitkeep") },
  {
    icon: "Docker",
    extensions: ["dockerfile"],
    fileNames: words(
      "dockerfile containerfile .dockerignore docker-compose.yml docker-compose.yaml compose.yml compose.yaml",
    ),
    languageIds: ["dockerfile"],
  },

  // Languages, for files whose name and extension are not mapped
  { icon: "CSFileNode", languageIds: ["csharp"] },
  { icon: "CSRazorFile", languageIds: words("razor aspnetcorerazor") },
  { icon: "VBFileNode", languageIds: ["vb"] },
  { icon: "CFile", languageIds: ["c"] },
  { icon: "CPPFileNode", languageIds: ["cpp"] },
  { icon: "PyFileNode", languageIds: ["python"] },
  { icon: "RBFileNode", fileNames: words("gemfile rakefile"), languageIds: ["ruby"] },
  { icon: "PHPFile", languageIds: ["php"] },
  { icon: "HTMLFile", languageIds: ["html"] },
];

export const folders = {
  defaults: {
    file: "Document",
    folder: "FolderClosed",
    folderExpanded: "FolderOpened",
    rootFolder: "SpecialFolderClosed",
    rootFolderExpanded: "SpecialFolderOpened",
  },
  named: [
    { names: ["properties"], closed: "PropertiesFolderClosed", open: "PropertiesFolderOpen" },
    { names: ["references"], closed: "ReferenceFolderClosed", open: "ReferenceFolderOpened" },
    { names: ["packages"], closed: "PackageFolderClosed", open: "PackageFolderOpened" },
    // The library has no closed web folder; its other open and closed folders are identical.
    { names: ["wwwroot"], closed: "WebFolderOpened", open: "WebFolderOpened" },
  ],
};
