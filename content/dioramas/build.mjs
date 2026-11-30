// Publishable JavaScript scenes. Content stays outside npm; no uploads happen here.
// Scenes are written as compact JSON: the generated rides are mostly numbers, and indentation
// doubled the fairground. A file whose bytes would not change is left alone, so its timestamp
// does not make the pack look stale to the development servers that repackage it.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripScriptTypes } from '../../packages/client/dist/vite.mjs';

const root = dirname(fileURLToPath(import.meta.url));

async function writeIfChanged(path, contents) {
  const bytes = typeof contents === 'string' ? Buffer.from(contents) : contents;
  const current = await readFile(path).catch(() => undefined);
  if (current?.equals(bytes)) return;
  await writeFile(path, bytes);
}

const project = JSON.parse(await readFile(resolve(root, 'project.json'), 'utf8'));
for (const [name, path] of Object.entries(project.scenes)) {
  const source = dirname(resolve(root, path));
  const out = resolve(root, 'dist', name);
  const scene = JSON.parse(await readFile(resolve(root, path), 'utf8'));
  await mkdir(out, { recursive: true });
  for (const script of scene.scripts ?? []) {
    if (!script.path) continue;
    const filename = resolve(source, script.path);
    const code = stripScriptTypes(await readFile(filename, 'utf8'), filename);
    script.path = script.path.replace(/\.ts$/, '.js');
    await mkdir(dirname(resolve(out, script.path)), { recursive: true });
    await writeIfChanged(resolve(out, script.path), code);
  }
  await writeIfChanged(resolve(out, 'scene.json'), `${JSON.stringify(scene)}\n`);
  await writeIfChanged(resolve(out, 'bounds.json'), await readFile(resolve(source, 'bounds.json')));
}
await writeIfChanged(
  resolve(root, 'dist/placements.json'),
  await readFile(resolve(root, 'placements.json')),
);
console.log(
  `Built ${Object.keys(project.scenes).length} JavaScript dioramas in content/dioramas/dist`,
);
