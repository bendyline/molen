import { readFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { Box3, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { cockpitFontProfiles, cockpitFontTexture } from '../scripts/aircraft/cockpit-lettering.mjs';
import { cockpitFinishLibrary } from '../scripts/aircraft/cockpit-surfaces.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const root = new URL('../../../content/entities/', import.meta.url);
it.each(
  Object.keys(cockpitFinishLibrary.profiles),
)('%s keeps cockpit finishes portable, bounded and out of the airframe', async (slug) => {
  const profile = cockpitFinishLibrary.profiles[slug];
  const source = JSON.parse(await readFile(new URL(`source/aircraft/${slug}/source.json`, root)));
  const definition = JSON.parse(
    await readFile(new URL(`source/aircraft/${slug}/entity.types.json`, root)),
  );
  const interior = definition.types[source.id].components.aircraft.spec.visual.interior;
  // At least two finishes of three maps each, and what the legends are printed from.
  expect(source.files.textures.length).toBeGreaterThanOrEqual(7);
  // Up to eight shared finishes plus three explicit lettering roles.
  expect(source.files.textures.length).toBeLessThanOrEqual(27);
  const fontProfile = cockpitFontProfiles[slug];
  // Legends come from a font texture, or printed with the gauges in the aircraft's own atlas.
  const fontTextures = source.files.textures.filter((t) => t.id.startsWith('cockpit-font-'));
  const atlas = source.files.textures.some((t) => t.id === 'cockpit-gauges');
  expect(fontTextures.length + Number(atlas), `${slug} has printed legends`).toBeGreaterThan(0);
  expect(fontTextures.length).toBeLessThanOrEqual(3);
  const canonical = new Map();
  for (const texture of source.files.textures) {
    const bytes = await readFile(new URL(`source/aircraft/${slug}/${texture.path}`, root));
    if (texture.id.startsWith('cockpit-font-')) {
      expect(bytes.equals(cockpitFontTexture(texture.id.slice('cockpit-font-'.length)))).toBe(true);
      canonical.set(texture.id, bytes);
      continue;
    }
    if (texture.id === 'cockpit-gauges') {
      const { width, height } = PNG.sync.read(bytes);
      expect(Math.max(width, height), 'a gauge atlas phones can hold').toBeLessThanOrEqual(2048);
      canonical.set(texture.id, bytes);
      continue;
    }
    const shared = await readFile(new URL(`source/cockpit-materials/${texture.id}.png`, root));
    expect(bytes.equals(shared), `${texture.id} matches the shared library`).toBe(true);
    canonical.set(texture.id, shared);
    const png = PNG.sync.read(bytes);
    const finish = cockpitFinishLibrary.finishes[texture.id.split('-')[1]];
    const size = finish.size;
    expect([png.width, png.height]).toEqual([size, size]);
    let opaque = true,
      channels = true,
      minimumRoughness = 255,
      minimumNormalZ = 255;
    for (let i = 0; i < png.data.length; i += 4) {
      opaque &&= png.data[i + 3] === 255;
      if (texture.id.endsWith('roughness')) {
        channels &&= png.data[i] === 255 && png.data[i + 2] === 255;
        minimumRoughness = Math.min(minimumRoughness, png.data[i + 1]);
      }
      if (texture.id.endsWith('normal')) minimumNormalZ = Math.min(minimumNormalZ, png.data[i + 2]);
    }
    expect(opaque).toBe(true);
    expect(channels).toBe(true);
    expect(minimumRoughness).toBeGreaterThanOrEqual(Math.floor((finish.roughness - 0.1) * 255));
    expect(minimumNormalZ).toBeGreaterThan(225);
  }
  const bytes = await readFile(
    new URL(source.files.models[0].output.replace('asset.json', 'model.glb'), root),
  );
  for (const glb of [
    bytes,
    await readFile(new URL(`source/aircraft/${slug}/models/source.glb`, root)),
  ]) {
    const jsonSize = glb.readUInt32LE(12);
    const doc = JSON.parse(glb.subarray(20, 20 + jsonSize));
    const embedded = doc.images.filter((image) => image.name?.startsWith('cockpit-'));
    expect(new Set(embedded.map((image) => image.name)).size).toBe(embedded.length);
    expect(embedded.length).toBe(canonical.size);
    let textureBytes = 0;
    for (const image of embedded) {
      expect(image.uri).toBeUndefined();
      const view = doc.bufferViews[image.bufferView];
      const offset = 28 + jsonSize + (view.byteOffset ?? 0);
      textureBytes += view.byteLength;
      expect(glb.subarray(offset, offset + view.byteLength).equals(canonical.get(image.name))).toBe(
        true,
      );
    }
    expect(textureBytes).toBeLessThan(1500000);
  }
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const cabins = new Set([...interior.nodes, 'flight-controls']);
  // Consoles, walls and trim stand on both sides of the forward cabin, wherever a builder hangs
  // them: measured on the imported, transformed positions.
  const spec = definition.types[source.id].components.aircraft.spec;
  const [eyeX, eyeY, eyeZ] = spec.pilotEye;
  scene.updateMatrixWorld(true);
  const sides = new Set();
  let highestTrim = -Infinity;
  const point = new Vector3();
  for (const name of interior.nodes)
    scene.getObjectByName(name)?.traverse((mesh) => {
      if (!mesh.isMesh) return;
      let trim = mesh;
      while (trim && trim.name !== 'cockpit-side-trim') trim = trim.parent;
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
        if (Math.abs(point.z - eyeZ) > 0.6) continue;
        if (trim) highestTrim = Math.max(highestTrim, point.y);
        if (Math.abs(point.x) > Math.abs(eyeX) + 0.08 && point.y > eyeY - 1.15)
          sides.add(Math.sign(point.x));
      }
    });
  expect(sides, 'in reach on both sides of the forward cabin').toEqual(new Set([-1, 1]));
  expect(highestTrim, 'side trim below the eye line').toBeLessThan(eyeY - 0.17);
  let printed = 0;
  scene.traverse((mesh) => {
    const font = mesh.material?.userData.molenCockpitLettering;
    if (!font) return;
    printed++;
    expect([fontProfile.panel, fontProfile.dial, fontProfile.display]).toContain(font);
    if (mesh.userData.molenCockpitTextRole)
      expect(font).toBe(fontProfile[mesh.userData.molenCockpitTextRole]);
    expect(mesh.material.map).toBeTruthy();
    expect(mesh.material.emissiveMap).toBeTruthy();
    expect(mesh.material.depthWrite).toBe(false);
    expect(mesh.geometry.attributes.uv.count).toBe(mesh.geometry.attributes.position.count);
  });
  expect(printed > 0 || atlas).toBe(true);
  let finished = 0,
    backboards = 0;
  const kinds = new Set();
  scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.material.userData.molenCockpitFinish) return;
    finished++;
    let owner = mesh;
    while (owner && !cabins.has(owner.name)) owner = owner.parent;
    expect(owner, `${slug}: ${mesh.name} belongs to an interior root`).toBeTruthy();
    const kind = mesh.material.userData.molenCockpitFinish;
    kinds.add(kind);
    if (owner.name !== 'flight-controls' && mesh.userData.molenCockpitSurfaceRole === 'panel')
      backboards++;
    expect(mesh.material.name).not.toMatch(/lettering|legend|display|horizon-sky|horizon-earth/);
    const size = cockpitFinishLibrary.finishes[kind].size;
    expect(mesh.material.map.image.width).toBe(size);
    expect(mesh.material.normalMap.image.width).toBe(size);
    expect(mesh.material.roughnessMap.image.width).toBe(size);
    const uv = mesh.geometry.attributes.uv;
    expect(uv.count).toBe(mesh.geometry.attributes.position.count);
    expect(
      Array.from(
        { length: uv.count },
        (_, i) => Number.isFinite(uv.getX(i)) && Number.isFinite(uv.getY(i)),
      ).every(Boolean),
    ).toBe(true);
    const count = mesh.geometry.index?.count ?? uv.count;
    for (let i = 0; i < count; i += 3) {
      const indices = [0, 1, 2].map((j) => mesh.geometry.index?.getX(i + j) ?? i + j);
      const [a, b, c] = indices.map((j) => [uv.getX(j), uv.getY(j)]);
      expect(
        Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])),
      ).toBeGreaterThan(1e-10);
    }
  });
  expect(finished).toBeGreaterThanOrEqual(3);
  expect(backboards, `${slug}: original instrument backboard is finished`).toBeGreaterThan(0);
  for (const kind of [profile.panel, 'brushed', 'rubber']) expect(kinds.has(kind)).toBe(true);
});

it.each([
  // The gauge kit rolls one node and pitches a globe inside it; its fixed symbol is joined with
  // the cockpit's other still gauge parts.
  ['p-51', 'Mustang-attitude-bank', 'Mustang-attitude-pitch', 'cockpit-gauges'],
  ['oh-6', 'OH6-attitude-bank', 'OH6-attitude-pitch', 'cockpit-gauges'],
])('%s keeps curved horizon faces moving behind the fixed aircraft symbol', async (slug, bankName, pitchName, symbolName) => {
  const source = JSON.parse(await readFile(new URL(`source/aircraft/${slug}/source.json`, root)));
  const definition = JSON.parse(
    await readFile(new URL(`source/aircraft/${slug}/entity.types.json`, root)),
  );
  const c = definition.types[source.id].components;
  const bytes = await readFile(
    new URL(source.files.models[0].output.replace('asset.json', 'model.glb'), root),
  );
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const bank = scene.getObjectByName(bankName);
  const ball = scene.getObjectByName(pitchName);
  const symbol = scene.getObjectByName(symbolName);
  expect(ball).toBeDefined();
  // Nothing that turns the horizon turns the symbol.
  for (let part = symbol; part; part = part.parent) expect([bank, ball]).not.toContain(part);
  // One flattened globe: smooth all round, and it bulges toward the pilot.
  const globe = ball.getObjectByProperty('isMesh', true);
  const { position: p, normal: n } = globe.geometry.attributes;
  expect(p.count).toBeGreaterThan(100);
  expect(
    Math.max(...Array.from({ length: n.count }, (_, i) => Math.abs(n.getX(i)))),
  ).toBeGreaterThan(0.3);
  const size = new Box3().setFromObject(globe).getSize(new Vector3());
  expect(size.z).toBeGreaterThan(size.x * 0.1);
  const visual = createAircraftVisual(scene, c.aircraft.spec);
  scene.updateMatrixWorld(true);
  const rest = symbol.getWorldPosition(new Vector3());
  for (const direction of [-1, 1]) {
    visual.update(
      { ...c.aircraftState, pitch: direction * 0.2, roll: direction * 0.35 },
      c.aircraftInput,
      0,
      {},
      // Two seconds apart: a gauge follows its reading with a lag, and settles on it by then.
      2 + direction,
    );
    scene.updateMatrixWorld(true);
    // Nose up drops the pilot-facing front of the horizon below the fixed symbol (more sky).
    const front = new Vector3(0, 0, -0.01).applyQuaternion(ball.quaternion);
    expect(front.y * direction).toBeLessThan(-1e-4);
    // Its angle may come wrapped into a whole turn.
    expect(Math.sin(bank.rotation.z) * direction).toBeLessThan(-0.1);
    expect(symbol.getWorldPosition(new Vector3()).distanceTo(rest)).toBeLessThan(1e-8);
  }
});
