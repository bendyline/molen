/**
 * The code of a landmark LOD recipe: its module and every module that module imports, relatively and
 * transitively, followed as scripts/asset-inputs.mjs follows a generator's imports for the asset key
 * (engine `dist/` excluded). A recipe hash that named only the recipe's own text let a build keep
 * levels made before a helper the recipe imports (such as outward-faces.mjs) changed what it draws.
 */
import { readFile } from 'node:fs/promises';
import { posix, relative, resolve, sep } from 'node:path';
import { hashEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';
import { root } from '../../worldgen/scripts/structure-model-files.mjs';

// The same imports scripts/asset-inputs.mjs follows; importing it would make every generator that
// records its loaded modules depend on the asset key's code.
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
const texts = new Map();
const digests = new Map();

/** A module's text, hashed as evidence text so that a CRLF checkout hashes the same. */
function text(base, module) {
  const key = `${base}\0${module}`;
  if (!texts.has(key))
    texts.set(
      key,
      readFile(resolve(base, module)).then((bytes) => ({
        hash: hashEvidenceText(bytes),
        imports: [...bytes.toString('utf8').matchAll(IMPORT)]
          .map(([, specifier]) => posix.join(posix.dirname(module), specifier))
          .filter((path) => !path.includes('/dist/') && /\.(mjs|js|json)$/.test(path)),
      })),
    );
  return texts.get(key);
}

/** One hash of the module at `path` and every module it imports, each by its path in `base`. */
export function recipeModulesHash(path, base = root) {
  const script = relative(base, resolve(path)).split(sep).join('/');
  if (script.startsWith('../')) throw new Error(`${path}: recipe module outside the repository`);
  const key = `${base}\0${script}`;
  if (!digests.has(key))
    digests.set(
      key,
      (async () => {
        const found = new Map();
        const pending = [script];
        while (pending.length) {
          const module = pending.pop();
          if (found.has(module)) continue;
          const { hash, imports } = await text(base, module);
          found.set(module, hash);
          pending.push(...imports);
        }
        const modules = [...found].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
        return hashEvidenceText(Buffer.from(JSON.stringify(modules)));
      })(),
    );
  return digests.get(key);
}
