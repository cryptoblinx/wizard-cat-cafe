// Packs the game into one folder that any static host can serve.
// Usage: node bin/build.mjs [public path, default /game/]
//
// The page in src/ loads three.js from node_modules, which only exists on this computer.
// The packed copy carries its own three.js and only the models the game really loads.

import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SOURCE = path.join(ROOT, 'src');
const THREE_DIR = path.join(ROOT, 'node_modules', 'three');
const PUBLIC_PATH = process.argv[2] ?? '/game/';
const OUTPUT = path.join(ROOT, 'var', 'dist', PUBLIC_PATH.replaceAll('/', ''));

const CODE_FOLDERS = ['game', 'content'];
const PAGE_FILES = ['main.js', 'styles.css'];
const THREE_FILES = [
  ['build/three.module.min.js', 'vendor/three/three.module.min.js'],
  ['examples/jsm/loaders/GLTFLoader.js', 'vendor/three/addons/loaders/GLTFLoader.js'],
  ['examples/jsm/utils/BufferGeometryUtils.js', 'vendor/three/addons/utils/BufferGeometryUtils.js'],
  ['examples/jsm/utils/SkeletonUtils.js', 'vendor/three/addons/utils/SkeletonUtils.js'],
  ['LICENSE', 'vendor/three/LICENSE'],
];
const DEV_IMPORT_MAP = /<script type="importmap">[\s\S]*?<\/script>/;
const MODEL_NAME = /[\w-]+\.glb/g;

async function usedModels() {
  const names = new Set();
  for (const folder of CODE_FOLDERS) {
    for (const file of await readdir(path.join(SOURCE, folder))) {
      const code = await readFile(path.join(SOURCE, folder, file), 'utf8');
      for (const name of code.match(MODEL_NAME) ?? []) names.add(name);
    }
  }
  return [...names].sort();
}

async function writePage() {
  const page = await readFile(path.join(SOURCE, 'index.html'), 'utf8');
  if (!DEV_IMPORT_MAP.test(page)) throw new Error('index.html has no import map to replace');
  const importMap = JSON.stringify({
    imports: { three: './vendor/three/three.module.min.js', 'three/addons/': './vendor/three/addons/' },
  });
  // The base tag keeps every relative path working whether the host serves /game or /game/.
  const packed = page
    .replace(DEV_IMPORT_MAP, `<script type="importmap">${importMap}</script>`)
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  <base href="${PUBLIC_PATH}">`);
  await writeFile(path.join(OUTPUT, 'index.html'), packed);
}

async function main() {
  await rm(OUTPUT, { recursive: true, force: true });
  await mkdir(path.join(OUTPUT, 'assets', 'models'), { recursive: true });
  for (const folder of CODE_FOLDERS) {
    await cp(path.join(SOURCE, folder), path.join(OUTPUT, folder), { recursive: true });
  }
  for (const file of PAGE_FILES) await cp(path.join(SOURCE, file), path.join(OUTPUT, file));
  for (const [from, to] of THREE_FILES) {
    await mkdir(path.dirname(path.join(OUTPUT, to)), { recursive: true });
    await cp(path.join(THREE_DIR, from), path.join(OUTPUT, to));
  }
  const models = await usedModels();
  for (const name of models) {
    await cp(path.join(SOURCE, 'assets', 'models', name), path.join(OUTPUT, 'assets', 'models', name));
  }
  await cp(path.join(SOURCE, 'assets', 'sounds'), path.join(OUTPUT, 'assets', 'sounds'), { recursive: true });
  await writePage();
  console.log(`Packed ${models.length} models into ${OUTPUT} for ${PUBLIC_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
