/**
 * Studio Icons' own choices, layered on top of visual-studio.json.
 * Visual Studio's choice always wins: rules only cover files it does not register or shows as
 * a blank document. The tests enforce this, except for the names in `replacesVisualStudio`.
 */
export interface Rule {
  icon: string;
  extensions?: string[];
  fileNames?: string[];
  languageIds?: string[];
}

const words = (text: string) => text.trim().split(/\s+/);

/** File names that deliberately replace Visual Studio's icon: Helm charts, which it shows as plain YAML and JSON, and CMakeLists.txt, which it shows as plain text. */
export const replacesVisualStudio = words("chart.yaml chart.yml values.yaml values.yml values.schema.json cmakelists.txt");

export const overrides: Rule[] = [
  // Visual Studio registers these, but only with a blank document
  { icon: "ArchiveFile", extensions: words("zip 7z rar tar gz cab ace") },

  // File types Visual Studio does not register
  { icon: "ArchiveFile", extensions: words("xz bz2 bzip2 tgz zst txz tbz2 lz lz4 lzma z br") },
  { icon: "LayeredImageFile", extensions: words("psd psb") },
  { icon: "VectorFile", extensions: ["ai"] },
  { icon: "PageLayoutFile", extensions: words("indd indl indt inml") },
  { icon: "PdfFile", extensions: ["pdf"] },
  { icon: "DiagramFile", extensions: ["vsdx"] },
  { icon: "RustFile", extensions: ["rs"], languageIds: ["rust"] },
  {
    icon: "RustConfig",
    extensions: ["rlib"],
    fileNames: words(
      "cargo.toml cargo.lock rust-toolchain rust-toolchain.toml rustfmt.toml .rustfmt.toml clippy.toml .clippy.toml",
    ),
  },
  { icon: "GoFile", extensions: ["go"], fileNames: words("go.mod go.sum go.work"), languageIds: ["go"] },
  { icon: "LuaFile", extensions: ["lua"], languageIds: ["lua"] },
  { icon: "DartFile", extensions: ["dart"], fileNames: ["pubspec.lock"], languageIds: ["dart"] },
  { icon: "HelmChart", fileNames: words("chart.yaml chart.yml chart.lock values.yaml values.yml values.schema.json .helmignore") },
  { icon: "Sound", extensions: words("aac mp3 flac m4a wma aiff wav opus oga mid midi") },
  { icon: "Media", extensions: words("flv f4v vob ogg gifv qt yuv rm rmvb mp2 mpv m2v") },
  {
    icon: "Image",
    extensions: words(
      "svg svgz webp avif heic heif jfif ami apx bpg brk dds dng eps exr fpx gbr img jbig2 jb2 jng jxr pbm pgf pic raw",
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
  { icon: "JSScript", extensions: words("ejs esx jsm es6"), languageIds: ["javascript"] },
  { icon: "JSXScript", languageIds: ["javascriptreact"] },
  { icon: "TSFileNode", languageIds: words("typescript typescriptreact") },
  {
    icon: "JSONScript",
    extensions: words("graphql gql jsonc json5 jsonl ndjson geojson har map"),
    fileNames: words(".jscsrc .jshintrc .babelrc"),
    languageIds: words("json jsonc jsonl"),
  },
  { icon: "SASSStyleSheet", extensions: ["sass"], languageIds: words("sass scss") },
  { icon: "LESSStyleSheet", languageIds: ["less"] },
  { icon: "StyleSheet", extensions: words("pcss postcss"), languageIds: words("css postcss") },
  { icon: "BuildStyle", extensions: ["styl"] },
  { icon: "Console", extensions: words("sh bash zsh fish ksh csh"), languageIds: words("shellscript bat") },
  { icon: "PowershellFile", extensions: words("ps1 ps1xml"), languageIds: ["powershell"] },
  { icon: "PowerShellModule", extensions: words("psm1 psd1") },
  { icon: "PowerShellProject", extensions: ["pssproj"] },
  { icon: "MakeFile", extensions: words("make mk nmake"), fileNames: words("makefile gnumakefile make mak"), languageIds: ["makefile"] },
  { icon: "CMakeTargets", extensions: ["cmake"], fileNames: ["cmakelists.txt"], languageIds: ["cmake"] },
  { icon: "ConfigurationFile", extensions: ["conf"] },
  { icon: "EditorConfigFile", extensions: ["globalconfig"], fileNames: [".editorconfig"] },
  {
    icon: "SettingsFile",
    extensions: words("toml dlc env"),
    fileNames: words(".jshintignore .buildignore procfile .env .env.local .env.development .env.production .env.test"),
    languageIds: words("ini properties"),
  },
  { icon: "Property", extensions: words("properties prop") },
  { icon: "VisualStudioSettingsFile", extensions: words("suo vscodeignore vsconfig") },
  { icon: "NuGet", extensions: words("nupkg snupkg nuspec") },
  { icon: "NPM", fileNames: words(".npmrc .npmignore") },
  { icon: "Key", extensions: words("key pem pub asc ppk gpg jks keystore") },
  {
    icon: "Certificate",
    extensions: words("cert crt der p12 p7b p7c"),
    fileNames: words("license license.md.rendered licence copying"),
  },
  { icon: "VirtualMachine", extensions: words("vdi vbox vbox-prev vhd vhdx vmdk ova ovf qcow2") },
  { icon: "Database", languageIds: ["sql"] },
  { icon: "DatabaseFile", extensions: words("sqlite sqlite3 db db3 s3db ldf ndf dacpac bacpac") },
  { icon: "Library", extensions: words("lib a") },
  { icon: "DynamicLibrary", extensions: words("so dylib") },
  { icon: "Lock", extensions: ["lock"] },
  { icon: "Calendar", extensions: ["ics"] },
  { icon: "Message", extensions: ["mailmap"] },
  { icon: "XmlFile", extensions: words("iml xquery"), languageIds: words("xml xsl") },
  { icon: "TextFile", extensions: words("rtf bib rst nfo"), fileNames: ["readme"] },
  { icon: "MarkdownFile", extensions: words("markdown md.rendered mdx rmd"), languageIds: ["markdown"] },
  { icon: "YamlFile", languageIds: words("yaml dockercompose") },
  { icon: "WebURL", extensions: ["url"] },
  { icon: "Extension", extensions: ["vsix"] },
  { icon: "Android", extensions: words("apk aab") },
  { icon: "Git", fileNames: words(".gitignore .gitconfig .gitattributes .gitmodules .gitkeep .git-blame-ignore-revs"), languageIds: words("ignore git-commit git-rebase") },
  {
    icon: "Docker",
    extensions: words("dockerfile dockerignore dcproj"),
    fileNames: words("dockerfile containerfile .dockerignore"),
    languageIds: ["dockerfile"],
  },

  // Library icons that name the file type directly. Visual Studio registers no extension for
  // them, because it assigns them by project type or uses them only inside its designers.
  { icon: "AssemblyInfoFile", fileNames: ["assemblyinfo.fs"] },
  { icon: "CPPProjectFilterFile", extensions: ["vcxproj.filters"] },
  { icon: "WindowsApplicationPackagingProject", extensions: ["wapproj"] },
  { icon: "CCTProject", extensions: ["ccproj"] },
  { icon: "JSProjectNode", extensions: ["esproj"] },
  { icon: "Solution", extensions: ["slnlaunch"] },
  { icon: "TestSettings", extensions: ["runsettings"] },
  { icon: "WebTest", extensions: ["webtest"] },
  { icon: "LoadTest", extensions: ["loadtest"] },
  { icon: "PerformanceReport", extensions: words("diagsession vsp vspx") },
  { icon: "ActivityDiagram", extensions: ["activitydiagram"] },
  { icon: "ComponentDiagram", extensions: ["componentdiagram"] },
  { icon: "LayerDiagram", extensions: ["layerdiagram"] },
  { icon: "SequenceDiagram", extensions: ["sequencediagram"] },
  { icon: "UseCaseDiagram", extensions: ["usecasediagram"] },
  { icon: "WF", extensions: words("xoml xamlx") },
  { icon: "COMContractFile", extensions: ["odl"] },
  { icon: "ActiveX", extensions: ["ocx"] },
  { icon: "Report", extensions: ["rdl"] },
  { icon: "CrystalReport", extensions: ["rpt"] },
  { icon: "SharedDataSource", extensions: ["rds"] },
  { icon: "DataSource", extensions: ["ds"] },
  { icon: "DataSourceView", extensions: ["dsv"] },
  { icon: "BinaryFile", extensions: words("bin dat hex o obj pyc wasm res pch ilk exp") },
  { icon: "FileSystemDriverFile", extensions: ["sys"] },
  { icon: "SymlinkFile", extensions: ["lnk"] },
  { icon: "CompiledHelpFile", extensions: ["chm"] },
  { icon: "HelpIndexFile", extensions: ["hhk"] },
  { icon: "ManifestFile", extensions: words("appxmanifest mf") },
  { icon: "Package", extensions: words("appx appxbundle msix msixbundle deb rpm") },
  { icon: "JARFile", extensions: words("war ear") },
  { icon: "Script", extensions: words("vbs wsf") },
  { icon: "Log", extensions: ["log"], languageIds: ["log"] },
  { icon: "Diff", extensions: words("diff patch"), languageIds: ["diff"] },
  { icon: "Table", extensions: ["tsv"] },
  { icon: "Template", extensions: words("hbs handlebars mustache liquid twig njk jinja jinja2 j2"), languageIds: ["handlebars"] },
  { icon: "Localize", extensions: words("po mo xlf xliff strings") },
  { icon: "Dictionary", extensions: ["dic"] },
  { icon: "Books", extensions: words("epub mobi") },
  { icon: "RSS", extensions: words("rss atom") },
  { icon: "ClosedCaption", extensions: words("srt vtt") },
  { icon: "TIFFile", extensions: words("tif tiff") },
  { icon: "FXGFile", extensions: ["fxg"] },
  { icon: "PlistFile", extensions: ["plist"] },
  { icon: "StoryboardFile", extensions: ["storyboard"] },
  { icon: "ColorPalette", extensions: words("pal aco ase gpl") },
  { icon: "Brush", extensions: ["abr"] },
  { icon: "Shader", extensions: words("hlsl hlsli fx fxh glsl vert frag wgsl shader"), languageIds: words("hlsl shaderlab") },
  { icon: "ModelThreeD", extensions: words("stl gltf glb 3mf 3ds dae blend usd usdz") },
  { icon: "MTLFile", extensions: ["mtl"] },
  { icon: "UnrealEngine", extensions: words("uplugin uasset umap") },
  { icon: "CD", extensions: words("iso dmg") },
  { icon: "OfficeOutlook2013", extensions: words("pst ost oft") },
  { icon: "EditNotebook", extensions: words("ipynb dib") },
  { icon: "AzureResourceGroup", extensions: words("bicep bicepparam deployproj"), languageIds: words("bicep bicep-params") },
  { icon: "GitHub", fileNames: ["codeowners"] },

  // Languages, for files whose name and extension are not mapped
  { icon: "CSFileNode", languageIds: ["csharp"] },
  { icon: "CSRazorFile", languageIds: words("razor aspnetcorerazor") },
  { icon: "VBFileNode", languageIds: ["vb"] },
  { icon: "CFile", languageIds: ["c"] },
  { icon: "CPPFileNode", extensions: words("c++ cp"), languageIds: ["cpp"] },
  { icon: "CPPHeaderFile", extensions: words("h++ ipp tpp") },
  { icon: "PyFileNode", extensions: words("pyw pyi pyx"), languageIds: ["python"] },
  { icon: "RBFileNode", extensions: words("rake gemspec erb"), fileNames: words("gemfile rakefile"), languageIds: ["ruby"] },
  { icon: "PHPFile", extensions: words("phtml php4 php5"), languageIds: ["php"] },
  { icon: "HTMLFile", extensions: words("xhtml shtml"), languageIds: ["html"] },
];

export const folders = {
  defaults: {
    file: "Document",
    folder: "FolderClosed",
    folderExpanded: "FolderOpened", // our own drawing; the library's looks the same as FolderClosed
    rootFolder: "SpecialFolderClosed",
    rootFolderExpanded: "SpecialFolderOpened",
  },
  named: [
    { names: ["properties", "my project"], closed: "PropertiesFolderClosed", open: "PropertiesFolderOpen" },
    { names: ["references"], closed: "ReferenceFolderClosed", open: "ReferenceFolderOpened" },
    { names: ["packages"], closed: "PackageFolderClosed", open: "PackageFolderOpened" },
    { names: ["web references"], closed: "WebReferenceFolder", open: "WebReferenceFolder" },
    { names: ["connected services", "service references"], closed: "ConnectedServices", open: "ConnectedServices" },
    // The library has no closed web folder; its other open and closed folders are identical.
    { names: ["wwwroot"], closed: "WebFolderOpened", open: "WebFolderOpened" },
  ],
};
