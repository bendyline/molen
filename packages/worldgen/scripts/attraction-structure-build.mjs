/**
 * Build one reusable attraction model (a module like attraction-bandstand-model.mjs) into its
 * validated mesh and GLB, exactly as the attraction driver ships it. Shared by
 * generate-attraction-structures.mjs (which writes the source bundles) and
 * preview-attraction-structure.mjs (which builds one module into .artifacts/ for review, so several
 * authors can work at once without touching the registered bundles).
 *
 * A model's `surfaces` map semantic component names to materials:
 *   { graph?, name?, slot, roughness, metallic, projection?,
 *     alphaMode?, alphaCutoff?, doubleSided?, baseColorFactor?, extras? }
 * - `graph` names a shared material graph (metric repeat UVs, vertex tints multiply it).
 * - Without `graph` the surface is a local PBR material; give each a distinct `name`. Several
 *   local materials may share a slot (a pool's water and its glass rail).
 * - `alphaMode: 'BLEND'` with an alpha in `baseColorFactor` is see-through glass.
 * - `extras` are written as material extras: `molenNightLight: { kind: 'lamp', color }` glows at
 *   night; `molenWater: true` marks a still water surface a walker swims in.
 *
 * Keep model ids out of this file: any file quoting a model's id counts toward that model's
 * recipe and review hash (structure-model-files.mjs).
 */
import './install-deterministic-math.mjs';
import { createHash } from 'node:crypto';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { cross, normalize, validateAuthoredMesh } from './authored-structure-mesh.mjs';
import { MATERIAL_REPEAT_METERS } from './standard-materials.mjs';

export const hashBytes = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;

/** Meters on each face divided by the shared repeat; round work takes arc length around Y. */
function metricProjection(points, faceNormal, surface) {
  const n = normalize(faceNormal);
  const repeat = MATERIAL_REPEAT_METERS[surface.graph];
  if (!repeat || repeat.some((value) => !Number.isFinite(value) || value <= 0))
    throw new Error(`Missing shared repeat for ${surface.graph}`);
  const horizontal = Math.abs(n[1]) >= 0.98;
  if (surface.projection === 'cylindrical' && !horizontal) {
    const center = points.reduce((sum, p) => [sum[0] + p[0], sum[1] + p[2]], [0, 0]);
    const reference = Math.atan2(center[1], center[0]);
    return (point) => {
      let angle = Math.atan2(point[2], point[0]);
      while (angle - reference > Math.PI) angle -= Math.PI * 2;
      while (angle - reference < -Math.PI) angle += Math.PI * 2;
      return [(angle * Math.hypot(point[0], point[2])) / repeat[0], point[1] / repeat[1]];
    };
  }
  let u;
  if (surface.projection === 'long-edge') {
    const edges = points.map((point, i) =>
      points[(i + 1) % points.length].map((v, axis) => v - point[axis]),
    );
    const lengthSquared = ([x, y, z]) => x * x + y * y + z * z;
    u = normalize(
      edges.reduce((best, edge) => (lengthSquared(edge) > lengthSquared(best) ? edge : best)),
    );
  } else u = horizontal ? [1, 0, 0] : normalize([n[2], 0, -n[0]]);
  const v = normalize(cross(n, u));
  const courses =
    (surface.projection === 'courses' || surface.projection === 'cylindrical') && !horizontal;
  return (point) => [
    point.reduce((sum, value, axis) => sum + value * u[axis], 0) / repeat[0],
    (courses ? point[1] : point.reduce((sum, value, axis) => sum + value * v[axis], 0)) / repeat[1],
  ];
}

/**
 * The mesh group a surface draws into: a shared graph, or a named local material. The ref only
 * groups and orders the mesh (graph refs sort before local ones within a slot); a local material's
 * GLB name is its `name`.
 */
function materialRefOf(surface) {
  if (surface.graph) return `matgraph:molen.worldgen.material.${surface.graph}`;
  return surface.name ? `palette:#ffffff/${surface.name}` : 'palette:#ffffff';
}

/** Semantic component names become legal mesh slots plus distinct shared references. */
function surfaceBuilder(builder, definitions, used) {
  const prepare = (component, points, normal) => {
    const surface = definitions[component];
    if (!surface) throw new Error(`Unassigned model surface: ${component}`);
    const materialRef = materialRefOf(surface);
    const key = `${surface.slot}:${materialRef}`;
    const previous = used.get(key);
    if (
      previous &&
      (previous.roughness !== surface.roughness ||
        previous.metallic !== surface.metallic ||
        previous.alphaMode !== surface.alphaMode ||
        JSON.stringify(previous.baseColorFactor) !== JSON.stringify(surface.baseColorFactor) ||
        JSON.stringify(previous.extras) !== JSON.stringify(surface.extras))
    )
      throw new Error(`${component}: one material, two finishes (${key})`);
    used.set(key, surface);
    return {
      surface,
      materialRef,
      uv: surface.graph ? metricProjection(points, normal, surface) : () => [0, 0],
    };
  };
  return {
    addQuad(component, _ref, points, normal, _uv, color) {
      const item = prepare(component, points, normal);
      builder.addQuad(
        item.surface.slot,
        item.materialRef,
        points,
        normal,
        points.map(item.uv),
        color,
      );
    },
    addTriangle(component, _ref, points, normal, _uv, color) {
      const item = prepare(component, points, normal);
      builder.addTriangle(
        item.surface.slot,
        item.materialRef,
        points,
        normal,
        points.map(item.uv),
        color,
      );
    },
    addConvexPolygon(component, _ref, points, normal, _uvOf, color) {
      const item = prepare(component, points, normal);
      builder.addConvexPolygon(item.surface.slot, item.materialRef, points, normal, item.uv, color);
    },
  };
}

/** The GLB material metadata of one surface. */
function materialMeta(surface, materialRef) {
  return {
    name: `${surface.graph ?? surface.name}-${surface.slot}`,
    roughness: surface.roughness,
    metallic: surface.metallic,
    ...(surface.baseColorFactor ? { baseColorFactor: surface.baseColorFactor } : {}),
    ...(surface.alphaMode ? { alphaMode: surface.alphaMode } : {}),
    ...(surface.alphaCutoff !== undefined ? { alphaCutoff: surface.alphaCutoff } : {}),
    ...(surface.doubleSided ? { doubleSided: true } : {}),
    ...(surface.extras ? { extras: surface.extras } : {}),
    ...(surface.graph
      ? { sharedSurface: { ref: materialRef, slot: surface.slot, uv: 'repeats' } }
      : {}),
  };
}

/**
 * Build a model module's mesh and GLB, validated as the driver validates it. Returns the mesh,
 * the GLB bytes and hash, the surfaces used (keyed `slot:materialRef`) and the bounds.
 */
export function buildAttractionModel(model) {
  const out = new MeshBufferBuilder(),
    used = new Map();
  model.build(surfaceBuilder(out, model.surfaces, used));
  const mesh = out.finalize();
  validateAuthoredMesh(mesh, model.id);
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < mesh.positions.length; i++) {
    const value = mesh.positions[i],
      axis = i % 3;
    if (!Number.isFinite(value)) throw new Error(`${model.id}: non-finite mesh coordinate`);
    min[axis] = Math.min(min[axis], value);
    max[axis] = Math.max(max[axis], value);
  }
  const glb = Buffer.from(
    encodeGlb(
      mesh,
      mesh.groups.map((group) => {
        const surface = used.get(`${group.slot}:${group.materialRef}`);
        if (!surface) throw new Error(`Missing surface metadata for ${group.materialRef}`);
        return materialMeta(surface, group.materialRef);
      }),
      `Molen original ${model.id}`,
    ),
  );
  // An old dist encoder would silently omit these opt-in references. Fail before
  // writing the source master instead of issuing a misleading shared-texture asset.
  const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
  for (const [index, group] of mesh.groups.entries()) {
    if (
      group.materialRef.startsWith('matgraph:') &&
      gltf.materials[index]?.extras?.molenSurface?.ref !== group.materialRef
    )
      throw new Error(
        `${model.id}: shared surface metadata missing; build @bendyline/molen-worldgen before generation`,
      );
    const surface = used.get(`${group.slot}:${group.materialRef}`);
    if (surface?.extras && !gltf.materials[index]?.extras)
      throw new Error(
        `${model.id}: material extras missing; build @bendyline/molen-worldgen before generation`,
      );
  }
  return { mesh, glb, sha256: hashBytes(glb), used, min, max };
}
