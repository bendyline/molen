import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import {
  encodeGlb,
  MeshBufferBuilder,
} from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from '../../../../../../../../packages/worldgen/scripts/architectural-surface-authoring.mjs';
import { validateAuthoredMesh } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { buildDistrict, buildMaster, buildSkyline, buildStreet, surfaces } from './geometry.mjs';

const check = process.argv.includes('--check');
const dir = new URL('..', import.meta.url);
const file = (name) => new URL(name, dir);
const hash = (bytes) => 'sha256:' + createHash('sha256').update(bytes).digest('hex');
const readJson = async (name) => JSON.parse(await readFile(file(name), 'utf8'));
const source = await readJson('source.json');
const spec = await readJson('spec.json');

function encode(build, maximum) {
  const materials = createArchitecturalSurfaceAuthoring(surfaces);
  const builder = new MeshBufferBuilder();
  build(materials.wrap(builder));
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, spec.id);
  assert(mesh.triangleCount > 0 && mesh.triangleCount <= maximum);
  const resolved = materials.materials(mesh.groups);
  return { mesh, materials: resolved, bytes: Buffer.from(encodeGlb(mesh, resolved, spec.title)) };
}

const master = encode(buildMaster, 64_000);
const street = encode(buildStreet, 16_000);
const district = encode(buildDistrict, 4_000);
const skyline = encode(buildSkyline, 1_000);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < master.mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], master.mesh.positions[i]);
  max[axis] = Math.max(max[axis], master.mesh.positions[i]);
}
assert(min[1] <= 0 && min[1] >= -3, 'Foundation crosses authored grade');
if (spec.sourceFacts.architecturalHeightMeters !== undefined) {
  assert.equal(max[1], Math.fround(spec.sourceFacts.architecturalHeightMeters));
}
if (spec.sourceFacts.architecturalWidthMeters !== undefined) {
  assert(Math.abs(max[0] - min[0] - spec.sourceFacts.architecturalWidthMeters) < 0.01);
}
source.files.models[0].sha256 = hash(master.bytes);
const level = (name, errorMeters) => ({ export: name, errorMeters, surfaces });
spec.runtimeLodOverlay.surfaces = surfaces;
spec.runtimeLodOverlay.authoredLevels = {
  district: level('buildDistrict', 2),
  street: level('buildStreet', 0.1),
  closeup: level('buildMaster', 0),
};
spec.size = max.map((v, i) => v - min[i]);
spec.actualBounds = { min, max };
spec.sharedSurfaces = master.materials.flatMap((material) =>
  material.sharedSurface ? [material.sharedSurface] : [],
);
spec.mesh = {
  triangles: master.mesh.triangleCount,
  vertices: master.mesh.vertexCount,
  materials: master.mesh.groups.length,
  bytes: master.bytes.length,
  sha256: hash(master.bytes),
};

const json = (value) => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const outputs = {
  'models/source.glb': master.bytes,
  'source.json': json(source),
  'spec.json': json(spec),
};
if (process.argv.includes('--stage-lods')) {
  outputs['models/stage-district.glb'] = district.bytes;
  outputs['models/stage-skyline.glb'] = skyline.bytes;
}
for (const [name, bytes] of Object.entries(outputs)) {
  if (check)
    assert(bytes.equals(await readFile(file(name))), `${name} differs from deterministic build`);
  else await writeFile(file(name), bytes);
}
console.log(
  `${spec.id}: master ${master.mesh.triangleCount}, street ${street.mesh.triangleCount}, district ${district.mesh.triangleCount}, skyline ${skyline.mesh.triangleCount} triangles. ${hash(master.bytes)}`,
);
