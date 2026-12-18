import { Document, NodeIO, VertexLayout } from '@gltf-transform/core';
import { weld } from '@gltf-transform/functions';

import { MeshBufferBuilder } from '../../worldgen/dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from '../../worldgen/scripts/architectural-surface-authoring.mjs';
import { validateAuthoredMesh } from '../../worldgen/scripts/authored-structure-mesh.mjs';

export function rotationTrack(key, axis, times, radians) {
  const values = radians.flatMap((angle) => [
    ...axis.map((component) => component * Math.sin(angle / 2)),
    Math.cos(angle / 2),
  ]);
  return { key, times, values };
}

/** Parts use model-space geometry and pivot origins. The first part is the stationary root. */
export async function encodeOperatingStructure({
  name,
  surfaces,
  parts,
  draw,
  tracks,
  sweptBounds,
  walkRamps,
}) {
  const authoring = createArchitecturalSurfaceAuthoring(surfaces);
  const builders = Object.fromEntries(parts.map(({ key }) => [key, new MeshBufferBuilder()]));
  draw(Object.fromEntries(parts.map(({ key }) => [key, authoring.wrap(builders[key])])));

  const document = new Document();
  const buffer = document.createBuffer();
  const accessor = (type, array) =>
    document.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const scene = document.createScene(name);
  scene.setExtras({
    ...(sweptBounds ? { molenOperatingBounds: sweptBounds } : {}),
    ...(walkRamps?.length ? { molenOperatingWalkRamps: walkRamps } : {}),
  });
  document.getRoot().setDefaultScene(scene);
  const skin = document.createSkin(`${name} joints`);
  const nodes = new Map();
  const originByKey = new Map(parts.map(({ key, origin }) => [key, origin]));
  const materials = new Map();
  const inverseBinds = [];
  const positions = [],
    normals = [],
    uv = [],
    tint = [],
    joints = [],
    weights = [];
  let vertices = 0;
  let triangles = 0;
  for (const [index, { key, name: jointName, parent, origin }] of parts.entries()) {
    const parentOrigin = originByKey.get(parent) ?? [0, 0, 0];
    const node = document
      .createNode(jointName)
      .setTranslation(origin.map((value, axis) => value - parentOrigin[axis]));
    (nodes.get(parent) ?? scene).addChild(node);
    nodes.set(key, node);
    skin.addJoint(node);
    inverseBinds.push(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -origin[0], -origin[1], -origin[2], 1);

    const mesh = builders[key].finalize();
    validateAuthoredMesh(mesh, `${name}/${jointName}`);
    const library = authoring.materials(mesh.groups);
    for (const [groupIndex, group] of mesh.groups.entries()) {
      const id = `${group.slot}:${group.materialRef}`;
      if (!materials.has(id)) materials.set(id, { indices: [], metadata: library[groupIndex] });
      const indices = materials.get(id).indices;
      for (const i of mesh.indices.subarray(group.start, group.start + group.count))
        indices.push(vertices + i);
    }
    for (const channel of mesh.positions) positions.push(channel);
    for (const channel of mesh.normals) normals.push(channel);
    for (const channel of mesh.uvs) uv.push(channel);
    for (const channel of mesh.colors) tint.push(channel);
    for (let i = 0; i < mesh.vertexCount; i++) {
      joints.push(index, 0, 0, 0);
      weights.push(255, 0, 0, 0);
    }
    vertices += mesh.vertexCount;
    triangles += mesh.triangleCount;
  }
  skin
    .setSkeleton(nodes.get(parts[0].key))
    .setInverseBindMatrices(accessor('MAT4', new Float32Array(inverseBinds)));
  const streams = {
    POSITION: accessor('VEC3', new Float32Array(positions)),
    NORMAL: accessor('VEC3', new Float32Array(normals)),
    TEXCOORD_0: accessor('VEC2', new Float32Array(uv)),
    COLOR_0: accessor('VEC3', new Uint8Array(tint)).setNormalized(true),
    JOINTS_0: accessor('VEC4', new Uint8Array(joints)),
    WEIGHTS_0: accessor('VEC4', new Uint8Array(weights)).setNormalized(true),
  };
  const IndexArray = vertices <= 65536 ? Uint16Array : Uint32Array;
  const rendered = document.createMesh(name);
  for (const [id, { metadata, indices }] of materials) {
    const material = document
      .createMaterial(metadata.name ?? id)
      .setRoughnessFactor(metadata.roughness ?? 0.9)
      .setMetallicFactor(metadata.metallic ?? 0);
    if (metadata.sharedSurface) material.setExtras({ molenSurface: metadata.sharedSurface });
    const primitive = document
      .createPrimitive()
      .setMaterial(material)
      .setIndices(accessor('SCALAR', new IndexArray(indices)));
    for (const [semantic, stream] of Object.entries(streams))
      primitive.setAttribute(semantic, stream);
    rendered.addPrimitive(primitive);
  }
  scene.addChild(document.createNode(name).setMesh(rendered).setSkin(skin));
  const motion = document.createAnimation('Operating');
  for (const { key, times, values } of tracks) {
    const node = nodes.get(key);
    if (!node) throw new Error(`${name}: animation joint ${key} does not exist`);
    const sampler = document
      .createAnimationSampler()
      .setInput(accessor('SCALAR', new Float32Array(times)))
      .setOutput(accessor('VEC4', new Float32Array(values)))
      .setInterpolation('LINEAR');
    motion
      .addSampler(sampler)
      .addChannel(
        document
          .createAnimationChannel()
          .setSampler(sampler)
          .setTargetNode(node)
          .setTargetPath('rotation'),
      );
  }
  await document.transform(weld({ tolerance: 0 }));
  const bytes = Buffer.from(
    await new NodeIO().setVertexLayout(VertexLayout.SEPARATE).writeBinary(document),
  );
  return { bytes, triangles, drawCalls: materials.size };
}
