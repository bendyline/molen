import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { hashEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';
import { hashBytes, writeIndex } from '../../worldgen/scripts/structure-model-files.mjs';
import { LANDMARK_LOD_LEVELS, LANDMARK_LOD_RECIPE } from './landmark-lods.mjs';
import { encodeOperatingStructure } from './operating-structure-glb.mjs';

export async function operatingLodRecipeHash(definition) {
  const inputs = [
    new URL(import.meta.url),
    new URL('./operating-structure-glb.mjs', import.meta.url),
    new URL('../../worldgen/scripts/architectural-surface-authoring.mjs', import.meta.url),
    new URL('../../worldgen/scripts/standard-materials.mjs', import.meta.url),
    new URL('../../worldgen/scripts/authored-structure-mesh.mjs', import.meta.url),
    new URL('../../worldgen/scripts/structure-mesh.mjs', import.meta.url),
    new URL('../../worldgen/scripts/install-deterministic-math.mjs', import.meta.url),
    ...definition.inputs,
  ];
  return hashBytes(
    JSON.stringify(
      await Promise.all(inputs.map(async (path) => hashEvidenceText(await readFile(path)))),
    ),
  );
}

export async function buildOperatingLods(sidecarPath, before, definition) {
  const directory = dirname(sidecarPath);
  const master = await readFile(resolve(directory, before.files.main));
  if (hashBytes(master) !== before.hash)
    throw new Error(`${before.id}: stale operating master import`);
  const imported = readGlbJson(master);
  if (!imported.animations?.some((clip) => clip.name === 'Operating') || !imported.skins?.length) {
    throw new Error(`${before.id}: imported operating master lost its joints or clip`);
  }
  const recipeHash = await operatingLodRecipeHash(definition);
  const derivatives = [];
  for (const [index, { name, triangles: limit }] of LANDMARK_LOD_LEVELS.entries()) {
    const { bytes, triangles, drawCalls } = await encodeOperatingStructure(definition.level(index));
    const file = `model.${name}.glb`;
    if (name === 'closeup' && hashBytes(bytes) !== before.sourceHash) {
      throw new Error(
        `${before.id}: regenerate and import the current operating master before building its LODs`,
      );
    }
    if (!(triangles > 0 && triangles <= limit && drawCalls <= 12)) {
      throw new Error(
        `${before.id}/${name}: ${triangles} triangles and ${drawCalls} draws exceed their budget`,
      );
    }
    if (name === 'skyline' && bytes.length > 200_000)
      throw new Error(`${before.id} skyline byte budget`);
    const gltf = readGlbJson(bytes);
    const memory = gltf.bufferViews.reduce((total, view) => total + view.byteLength, 0);
    // The loader adds fixed-base collision indices and, for stairs, separate small ramps.
    const collisionBytes = triangles * 3 * 4 + 4096;
    const cost = {
      name,
      file,
      hash: hashBytes(bytes),
      bytes: bytes.length,
      gzipBytes: gzipSync(bytes, { level: 6 }).length,
      triangles,
      drawCalls,
      cpuBytes: memory + collisionBytes,
      gpuBytes: memory + collisionBytes,
      errorMeters: definition.errors[index],
    };
    derivatives.push({ bytes, cost });
  }
  for (const { bytes, cost } of derivatives) await writeIndex(resolve(directory, cost.file), bytes);
  const levels = derivatives.map(({ cost }) => cost);
  return { recipe: LANDMARK_LOD_RECIPE, recipeHash, masterHash: before.hash, levels };
}

export function readGlbJson(bytes) {
  return JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
}
