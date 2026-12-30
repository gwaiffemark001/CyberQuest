"use strict";

const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const outputRoot = path.join(projectRoot, "dist-desktop");
const realProjectRoot = fs.realpathSync(projectRoot);
const serviceWorkerPath = path.join(projectRoot, "sw.js");
const serviceWorker = fs.readFileSync(serviceWorkerPath, "utf8");
const appFilesMatch = serviceWorker.match(/const APP_FILES = \[([\s\S]*?)\n\];/);

if (!appFilesMatch) {
  throw new Error("Could not find the offline APP_FILES allow-list in sw.js.");
}

const assets = [...appFilesMatch[1].matchAll(/"([^"]+)"/g)]
  .map((match) => match[1])
  .filter((asset) => asset !== "./");

if (!assets.includes("./index.html") || !assets.includes("./professional-academy.js") || !assets.includes("./professional-academy-data.js")) {
  throw new Error("The offline asset allow-list must include the index and both Professional Academy entry scripts.");
}

fs.mkdirSync(outputRoot, { recursive: true });
const realOutputRoot = fs.realpathSync(outputRoot);

if (!realOutputRoot.startsWith(`${realProjectRoot}${path.sep}`)) {
  throw new Error("The desktop output directory must remain inside the project.");
}

for (const asset of new Set(assets)) {
  const relativeAsset = asset.replace(/^\.\//, "");
  const segments = relativeAsset.split(/[\\/]/);

  if (!relativeAsset || path.isAbsolute(relativeAsset) || segments.includes("..")) {
    throw new Error(`Unsafe path in offline asset allow-list: ${asset}`);
  }

  const sourcePath = path.resolve(projectRoot, relativeAsset);
  const outputPath = path.resolve(outputRoot, relativeAsset);
  const realSourcePath = fs.realpathSync(sourcePath);

  if (!realSourcePath.startsWith(`${realProjectRoot}${path.sep}`) ||
      !outputPath.startsWith(`${outputRoot}${path.sep}`)) {
    throw new Error(`Asset path escapes its allowed directory: ${asset}`);
  }

  if (!fs.statSync(realSourcePath).isFile()) {
    throw new Error(`Offline asset is not a regular file: ${asset}`);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const realOutputParent = fs.realpathSync(path.dirname(outputPath));
  if (realOutputParent !== realOutputRoot &&
      !realOutputParent.startsWith(`${realOutputRoot}${path.sep}`)) {
    throw new Error(`Output path escapes the desktop asset directory: ${asset}`);
  }

  if (fs.existsSync(outputPath) && fs.lstatSync(outputPath).isSymbolicLink()) {
    throw new Error(`Refusing to overwrite a symbolic link: ${asset}`);
  }

  fs.copyFileSync(realSourcePath, outputPath);
}

const desktopIndexPath = path.join(outputRoot, "index.html");
const desktopIndex = fs.readFileSync(desktopIndexPath, "utf8");
const desktopMarker = '<meta name="cyberquest-runtime" content="desktop">';

if (!desktopIndex.includes(desktopMarker)) {
  if (!desktopIndex.includes("  </head>")) {
    throw new Error("Could not add the desktop runtime marker to index.html.");
  }
  fs.writeFileSync(
    desktopIndexPath,
    desktopIndex.replace("  </head>", `  ${desktopMarker}\n  </head>`)
  );
}

console.log(`Prepared ${new Set(assets).size} allow-listed offline assets in dist-desktop/.`);
