// Production materials on a repeatable patch of ground. The camera, clump
// count and placements are identical on both backends and between builds.
import { applyEnvironment, Renderer } from '@bendyline/molen-client';
import { lodFadeValue } from '@bendyline/molen-client/instancing';
import { earthTerrainFades } from '@bendyline/molen-earth/client';
import {
  createTerrainGroundMaterialAsync,
  setTerrainGroundOrigin,
  terrainGroundTurfColor,
} from '@bendyline/molen-terrain/client';
import * as T from 'three';
import { appendAgricultureAttributes } from '../../../../packages/terrain/src/agriculture-surface.ts';
import { TerrainLayerFades } from '../../../../packages/terrain/src/stream-fades.ts';
import { createTuftGeometry } from '../../../../packages/worldgen/src/client/turf-geometry.ts';

export async function setup({ backend, width, height }) {
  const r = await Renderer.create({
    backend,
    width,
    height,
    canvas: document.querySelector('canvas'),
    reflections: false,
  });
  if (r.backend !== backend || r.softwareRasterizer) throw Error(`Expected hardware ${backend}`);
  applyEnvironment(r, {
    ambient: { sky: '#e2edff', ground: '#c4c3b9', intensity: 1.45 },
    sun: { direction: [-5, 4, -2], color: '#fff2d6', intensity: 2.35 },
    background: '#b7d6e5',
    fog: { color: '#c4d4d7', near: 28, far: 117 },
    toneMapping: 'aces',
    exposure: 1.05,
  });
  r.camera.fov = 52;
  r.camera.updateProjectionMatrix();
  const ground = await createTerrainGroundMaterialAsync({ agriculture: true }, backend);
  const land = new T.Group();
  const patches = [];
  const tufts = [];
  const colors = { meadow: 0x88994d, scrub: 0xa09460, pavement: 0xbfb9aa };
  const h = (x, z) =>
    0.34 * Math.sin(x / 5 + z / 8) + 0.18 * Math.cos(z / 3) + Math.max(0, -z - 9) * 0.12;
  const plane = new T.PlaneGeometry(120, 120, 128, 128).rotateX(-Math.PI / 2);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, h(pos.getX(i), pos.getZ(i)));
  plane.computeVertexNormals();
  const constant = (geom, name, values) => {
    const data = new Float32Array(pos.count * values.length);
    for (let i = 0; i < data.length; i += values.length) data.set(values, i);
    geom.setAttribute(name, new T.BufferAttribute(data, values.length));
  };
  let seed = 8199;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (const kind of ['meadow', 'scrub', 'pavement']) {
    const group = new T.Group();
    const g = plane.clone();
    appendAgricultureAttributes(
      {
        context: { origin: [0, 0], tileSize: 120 },
        fillAttributeSince(name, _size, _start, values) {
          constant(g, name, values);
        },
      },
      0,
      { class: kind },
    );
    constant(g, 'color', new T.Color(colors[kind]).toArray());
    constant(g, 'landcoverDetail', kind === 'scrub' ? [0.56, 0.08] : [0, 0]);
    constant(g, 'landcoverBlend', [0, 0, 0, 0]);
    group.add(new T.Mesh(g, ground));
    if (kind !== 'pavement') {
      const cover = new T.Group();
      const grass = kind === 'meadow';
      const material = new T.MeshStandardMaterial({ vertexColors: grass, flatShading: !grass });
      const count = grass ? 940 : 90;
      const mesh = new T.InstancedMesh(
        grass ? createTuftGeometry(0) : new T.DodecahedronGeometry(1),
        material,
        count,
      );
      const tone = terrainGroundTurfColor(new T.Color(colors[kind]));
      const obj = new T.Object3D();
      for (let i = 0; i < count; i++) {
        const x = 28 * random() - 14,
          z = 5 - random() * 26,
          size = grass ? 0.24 + random() * 0.19 : 0.35 + random() * 0.65;
        obj.position.set(x, h(x, z) + (grass ? -0.02 : size * 0.38), z);
        obj.rotation.y = random() * 6.28;
        obj.scale.set(size, grass ? size * 0.88 : size * 0.63, size * 0.9);
        obj.updateMatrix();
        mesh.setMatrixAt(i, obj.matrix);
        mesh.setColorAt(
          i,
          (grass ? tone.clone() : new T.Color(0x697439)).multiplyScalar(0.76 + 0.45 * random()),
        );
      }
      cover.add(mesh);
      group.add(cover);
      tufts.push(cover);
    }
    patches.push(group);
    land.add(group);
  }
  const tree = new T.ConeGeometry(1, 1, 7);
  tree.clearGroups();
  const grove = new T.InstancedMesh(tree, new T.MeshStandardMaterial({ flatShading: true }), 200);
  for (let i = 0; i < grove.count; i++) {
    const x = 106 * random() - 53,
      z = -18 - random() * 28,
      tall = 4 + 8 * random();
    grove.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(tall * 0.23, tall, tall * 0.23)
        .setPosition(x, h(x, z) + tall / 2 - 0.5, z),
    );
    grove.setColorAt(i, new T.Color(0x395c39).multiplyScalar(0.5 + random()));
  }
  land.add(grove);
  r.scene.add(land);
  function render() {
    r.render();
    return r.stats();
  }
  async function draw() {
    for (let i = 0; i < 5; i++) {
      await new Promise(requestAnimationFrame);
      render();
    }
  }
  async function frame(kind) {
    for (const p of patches) p.visible = false;
    for (const t of tufts) t.visible = kind !== 'roots' && kind !== 'shift';
    patches[kind === 'scrub' ? 1 : kind === 'pavement' ? 2 : 0].visible = true;
    const shift = kind === 'shift' ? 4096 : 0;
    setTerrainGroundOrigin(ground, [shift, -shift]);
    const high = kind === 'overlook';
    r.camera.position.set(0, high ? 12 : 1.55, high ? 16 : 5);
    r.camera.lookAt(0, high ? 0 : -0.35, high ? -4 : -0.9);
    await draw();
    const s = render();
    return { draws: s.drawCalls, triangles: s.triangles };
  }
  // Request one timer sample per frame and collect only completed queries.
  // Keep readbacks and preparation out of the timed window.
  async function measure(kind) {
    await frame(kind);
    const timer = r.createGpuTimer();
    const cpu = [],
      gpu = [],
      times = [];
    for (let i = 0; i < 150; i++) {
      const now = await new Promise(requestAnimationFrame);
      const elapsed = timer?.poll();
      timer?.begin();
      const start = performance.now();
      r.render();
      const work = performance.now() - start;
      timer?.end();
      if (i < 30) continue;
      if (elapsed !== undefined) gpu.push(elapsed);
      cpu.push(work);
      times.push(now);
    }
    timer?.dispose();
    const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? null;
    return {
      fps: (1000 * (times.length - 1)) / (times.at(-1) - times[0]),
      cpuMs: median(cpu),
      gpuMs: median(gpu),
      gpuSamples: gpu.length,
    };
  }
  return { frame, measure, transition: () => transition(r, land, draw) };
}

// A visible family of four children and their parent in each of two
// layers. Freeze the clocks after the real stream has assigned its twins.
async function transition(r, land, draw) {
  land.visible = false;
  const root = new T.Group();
  r.scene.add(root);
  const ground = new T.Mesh(
    new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0x939959 }),
  );
  root.add(ground);
  r.camera.position.set(0, 10, 25);
  r.camera.lookAt(0, 2, 0);
  const matte = (color) => new T.MeshStandardMaterial({ color, roughness: 1, flatShading: true });
  const walls = matte(0xecd4ae),
    glass = matte(0x3a595a),
    red = matte(0xa75233),
    leaf = matte(0x4d7734);
  const cube = new T.BoxGeometry(1, 1, 1);
  const roof = new T.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
  const tree = new T.ConeGeometry(1, 1, 7);
  const add = (p, g, m, x, y, z, sx, sy, sz) => {
    const o = new T.Mesh(g, m);
    o.scale.set(sx, sy, sz);
    o.position.set(x, y, z);
    p.add(o);
  };
  const budget = earthTerrainFades(true);
  const fades = new TerrainLayerFades(
    budget.fadeMilliseconds,
    budget.maxFadingLayers,
    budget.maxFadingTiles,
  );
  const layers = [];
  for (const kind of ['houses', 'trees']) {
    const parents = new T.Group();
    const layer = (o, level, x, z) => {
      layers.push({ o, kind, address: { level, x, z }, key: [level, x, z].join('/') });
      root.add(o);
    };
    layer(parents, 0, 0, 0);
    for (let i = 0; i < 4; i++) {
      const near = new T.Group();
      layer(near, 1, i % 2, Math.floor(i / 2));
      for (let j = 0; j < 4; j++) {
        const x = (i % 2) * 15 + (j % 2) * 7 - 11,
          z = Math.floor(i / 2) * 13 + Math.floor(j / 2) * 5 - 9;
        const d = 2.6 + ((i + j) % 3) * 0.5;
        if (kind === 'houses') {
          for (const p of [parents, near]) add(p, cube, walls, x, d / 2, z, 4, d, 3);
          add(parents, cube, red, x, d + 0.16, z, 4.1, 0.32, 3.1);
          add(near, roof, red, x, d + 0.78, z, 3.18, 1.56, 2.47);
          for (const s of [-1, 1])
            add(near, cube, glass, x + 1.21 * s, d * 0.58, z + 1.52, 0.83, 1.1, 0.12);
          add(near, cube, glass, x, 0.95, z + 1.55, 0.8, 1.9, 0.2);
        } else {
          add(parents, tree, leaf, x - 2.9, 2.4, z + 1, 1.3, 4.8, 1.3);
          for (let k = 0; k < 3; k++)
            add(
              near,
              tree,
              leaf,
              x - 2.9,
              1.9 + k * 1.42,
              z + 1,
              1.25 - 0.22 * k,
              2.8,
              1.25 - 0.22 * k,
            );
        }
      }
    }
  }
  for (const { o } of layers) fades.prepare(o);
  let ready = false;
  const compiling = r.prepareObject(root).then(() => {
    ready = true;
  });
  for (let i = 0; i < 100; i++) {
    await draw();
    if (ready) break;
  }
  if (!ready) throw Error('Preparation did not settle');
  await compiling;
  for (let i = 0; i < 4; i++) {
    for (const { o } of layers) fades.warm(o);
    await draw();
  }
  for (const { o, address } of layers) o.visible = address.level === 0;
  await draw();
  let started = false;
  return async (fraction) => {
    if (!started && fraction > 0) {
      for (const { o, address, kind, key } of layers)
        fades.request(o, address.level === 1, key, root, kind, address);
      fades.commit();
      started = true;
    }
    if (started) {
      for (const { fade } of fades.active.values())
        fade.value = () => lodFadeValue(fade.direction, fraction);
      if (fraction === 1) fades.step(performance.now() + 1000);
    }
    await draw();
    return fades.size;
  };
}
