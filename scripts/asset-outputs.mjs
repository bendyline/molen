// What the asset build writes into the checkout, and nothing else: GLBs, and the asset.json sidecar
// beside each runtime GLB. Git ignores both (.gitignore says the same as this file, and
// scripts/test/asset-overlay.test.mjs compares the two). A bundle's release restores them.
// Everything a generator writes besides is committed, and a build leaves it alone
// (scripts/asset-overlay.mjs).

/** Sidecars that are source: no import writes them, and the props generator reads them. */
export const AUTHORED_SIDECARS = new Set([
  'content/worldgen/assets/prop/canale/asset.json',
  'content/worldgen/assets/prop/chimney.brick/asset.json',
  'content/worldgen/assets/prop/rooftop.hvac/asset.json',
]);

/** Whether a repository-relative POSIX path is a sidecar that the asset build writes. */
export const isBuiltSidecar = (path) =>
  /(?:^|\/)assets\/(?:.*\/)?asset\.json$/.test(path) && !AUTHORED_SIDECARS.has(path);

/** Whether the asset build may write this path. `masters` are the committed GLBs. */
export const isBuildOutput = (path, masters = new Set()) =>
  path.endsWith('.glb') ? !masters.has(path) : isBuiltSidecar(path);
