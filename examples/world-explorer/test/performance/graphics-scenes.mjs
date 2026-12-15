// Deterministic material fixtures for run-graphics-effects.mjs. Vite serves
// this module to a fresh page per scene so materials and programs cannot leak.

import { applyEnvironment, Renderer } from '@bendyline/molen-client';
import {
  createStaticVisibility,
  InstanceBatch,
  LodFade,
  lodFadeReady,
  lodFadeValue,
  markLodFadeVariants,
} from '@bendyline/molen-client/instancing';
import {
  createTerrainGroundTextureMaterialAsync,
  createTerrainPavementMaterialAsync,
  createTerrainWaterMaterialAsync,
  setTerrainPavementRain,
  setTerrainWaterTime,
  WaterWakeField,
} from '@bendyline/molen-terrain/client';
import * as T from 'three';
import { paintLandcoverRaster } from '../../../../packages/terrain/src/landcover-raster.ts';

export async function setup({ backend, w, h, scene }) {
  const r = await Renderer.create({
    canvas: document.querySelector('canvas'),
    backend,
    width: w,
    height: h,
    reflections: false,
  });
  if (r.backend !== backend || r.softwareRasterizer) throw Error(`Expected hardware ${backend}`);
  if (scene === 'visibility') return stand(r);
  if (scene === 'fade') return fade(r);
  if (scene === 'hills') return land(r, backend);
  return street(r, backend, scene);
}
async function street(r, backend, scene) {
  const wakes = scene === 'wake' ? new WaterWakeField() : undefined;
  applyEnvironment(r, {
    ambient: { sky: '#a2bbff', ground: '#6b83bb', intensity: 0.63 },
    sun: { direction: [1, 1, -1], intensity: 0.05, color: '#9aaeff' },
    background: '#364c79',
    fog: { color: '#425580', near: 9, far: 68 },
    toneMapping: 'aces',
    exposure: 1.15,
  });
  const sc = r.scene;
  const eye = [1.3, 1.62, 10],
    focus = [-0.65, 1.16, -10];
  r.camera.position.set(...eye);
  r.camera.lookAt(...focus);
  r.camera.fov = 47;
  r.camera.updateProjectionMatrix();
  const mats = new Map();
  function mat(c, roughness = 0.84, metalness = 0) {
    const key = [c, roughness, metalness].join('/');
    if (!mats.has(key))
      mats.set(
        key,
        roughness < 0
          ? new T.MeshBasicMaterial({ color: c, toneMapped: false })
          : new T.MeshStandardMaterial({ color: c, roughness, metalness }),
      );
    return mats.get(key);
  }
  const boxG = new T.BoxGeometry(1, 1, 1);
  function box(x, y, z, dx, dy, dz, c, rough, metal) {
    const m = new T.Mesh(boxG, typeof c === 'object' ? c : mat(c, rough, metal));
    m.position.set(x, y, z);
    m.scale.set(dx, dy, dz);
    sc.add(m);
    return m;
  }

  if (scene === 'night') {
    const road = await createTerrainPavementMaterialAsync({}, backend);
    setTerrainPavementRain(road, 1, 0);
    const geom = new T.PlaneGeometry(10, 90);
    geom.rotateX(-Math.PI / 2);
    const colors = [],
      detail = [];
    for (let i = 0; i < 4; i++) {
      colors.push(...new T.Color(0x636370).toArray());
      detail.push(
        45 - geom.attributes.position.getZ(i),
        5 + geom.attributes.position.getX(i),
        138,
        2,
      );
    }
    geom.setAttribute('surfaceDetail', new T.Float32BufferAttribute(detail, 4));
    geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const ground = new T.Mesh(geom, road);
    ground.position.z = -27;
    sc.add(ground);
    for (let j = 0; j < 13; j++) {
      box(-0.23, 0.006, 7 - j * 5, 0.1, 0.01, 2, 0xe0c89d, 0.37);
    }
  } else {
    const road = await createTerrainWaterMaterialAsync(
      {
        wakes,
        color: 0x245267,
        roughness: 0.35,
        waveStrength: 0.032,
        waveScale: 0.028,
        waveSpeed: 0.5,
        swells: [],
      },
      backend,
    );
    setTerrainWaterTime(road, 24, [0, 0], 0);
    const geom = new T.PlaneGeometry(10.35, 90, 8, 1);
    geom.rotateX(-Math.PI / 2);
    const shore = [];
    for (let i = 0; i < geom.attributes.position.count; i++) {
      const x = geom.attributes.position.getX(i);
      shore.push(1 - (5.175 - Math.abs(x)) / 256, 0.18, -Math.sign(x), 0);
    }
    geom.setAttribute('waterShore', new T.Float32BufferAttribute(shore, 4));
    const ground = new T.Mesh(geom, road);
    ground.position.set(0, -0.19, -27);
    sc.add(ground);
  }
  for (const s of [-1, 1]) {
    if (scene !== 'night') {
      box(s * 5.4, -0.18, -22, 0.9, 0.62, 80, 0x615951);
      for (let i = 0; i < 24; i++) {
        const z = 8 - i * 3;
        box(s * 5.02, 0.58, z, 0.065, 0.86, 0.065, 0x41495f, 0.4, 0.5);
        box(s * 5.02, 1, z - 1.5, 0.065, 0.08, 3, 0x6b6872, 0.42, 0.58);
        box(s * 5.02, 0.48, z - 1.5, 0.05, 0.045, 3, 0x6b6872, 0.45, 0.55);
      }
    }
    box(s * 6.6, 0.01, -22, 3.2, 0.27, 80, 0x8a8891);
    box(s * 5.05, 0.09, -22, 0.19, 0.22, 80, 0xb1aaa4);
    for (let i = 0; i < 11; i++) {
      const z = 7 - i * 6.15;
      const floors = 2 + (((i + (s === 1 ? 1 : 0)) * 7) % 4);
      const high = 2.7 * floors + 3.7;
      const c = [0x915342, 0xc1a391, 0x81909a, 0xb2795a, 0x81837b][(i + (s + 1)) % 5];
      box(s * 11, high / 2, z, 6.6, high, 6.1, c);
      box(s * 10.9, high, z, 6.9, 0.23, 6.17, 0xa59988);
      box(s * 7.65, 3.42, z, 0.4, 0.25, 6.14, 0xb8a394);
      for (let f = 0; f < floors; f++)
        for (let k = -1; k <= 1; k++) {
          const y = 4.96 + f * 2.7;
          const l = (f * 3 + 3 * i + k + 2 + (s + 1)) % 5 < 2;
          box(s * 7.64, y, z + 1.84 * k, 0.185, 1.78, 1.32, 0x2e343c);
          box(s * 7.53, y, z + 1.84 * k, 0.13, 1.58, 1.13, l ? 0xf7c981 : 0x304960, l ? -1 : 0.19);
          box(s * 7.43, y - 0.87, z + 1.84 * k, 0.4, 0.12, 1.46, 0xa39689);
        }
      for (let k = -2; k <= 2; k++) {
        box(s * 7.58, 1.55, z + 1.1 * k, 0.34, 2.74, 1.12, 0x253b44);
        box(
          s * 7.39,
          1.57,
          z + 1.1 * k,
          0.11,
          2.18,
          0.98,
          (k + i) % 3 ? 0x365565 : 0xeeaa62,
          (k + i) % 3 ? 0.2 : -1,
        );
      }
      box(s * 7.1, 2.93, z, 1.32, 0.24, 5.78, [0xb75232, 0x4b9185, 0x8c5143][i % 3]);
      box(s * 6.47, 2.79, z, 0.17, 0.15, 5.77, 0xeccca4, 0.5);
    }
  }
  const lamps = [
    [-4, 4.5, 0, 0xffb061, 128],
    [4, 4.5, -5, 0x86c9ff, 142],
    [-4, 4.5, -15, 0xffae63, 124],
    [4, 4.5, -24, 0xffbf75, 124],
  ];
  const levels = [],
    palette = [undefined];
  for (const [x, y, z, color, power] of lamps) {
    const pole = Math.sign(x) * 5.45;
    box(pole, y / 2, z, 0.13, y, 0.13, 0x374253, 0.52, 0.54);
    box(pole, 0.45, z, 0.24, 0.9, 0.24, 0x4e6370, 0.42, 0.55);
    box((pole + x) / 2, y + 0.25, z, Math.abs(x - pole) + 0.12, 0.13, 0.15, 0x414659, 0.45, 0.45);
    box(x, y + 0.2, z, 0.67, 0.16, 0.51, 0x253843);
    box(x, y + 0.11, z, 0.55, 0.08, 0.46, color, -1);
    levels.push(x, y, z, 64 * palette.length + power / 128);
    palette.push({ color, reach: 22 });
  }
  const paint = new T.MeshPhysicalMaterial({
    color: 0xc74928,
    roughness: 0.36,
    metalness: 0.4,
    clearcoat: 0.9,
    clearcoatRoughness: 0.18,
  });
  function car(x, z) {
    const shell = (y, z0, width, height, length, bevel, m) => {
      const g = new T.ExtrudeGeometry(
        new T.Shape([
          new T.Vector2(-width / 2, -height / 2),
          new T.Vector2(width / 2, -height / 2),
          new T.Vector2(width / 2, height / 2),
          new T.Vector2(-width / 2, height / 2),
        ]),
        { depth: length, bevelSegments: 2, bevelThickness: bevel, bevelSize: bevel },
      );
      g.center();
      g.computeVertexNormals();
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z + z0);
      sc.add(o);
    };
    shell(0.68, 0, 1.66, 0.53, 3.98, 0.14, paint);
    shell(1.17, -0.18, 1.36, 0.41, 2.24, 0.14, mat(0x243b52, 0.15, 0.18));
    shell(1.47, -0.23, 1.4, 0.02, 1.94, 0.056, paint);
    box(x, 0.48, z + 2.14, 1.74, 0.14, 0.09, 0x383b42, 0.35, 0.54);
    box(x, 0.67, z + 2.15, 0.79, 0.26, 0.085, 0x151520, 0.45);
    for (const s of [-1, 1]) {
      box(x + s * 0.67, 0.81, z + 2.147, 0.33, 0.13, 0.085, 0xffeac6, -1);
      box(x + s * 0.765, 1.2, z, 0.08, 0.55, 0.11, 0x141821);
      for (const j of [-1, 1]) {
        const wheel = new T.Mesh(new T.CylinderGeometry(0.341, 0.341, 0.21, 16), mat(0x151523));
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x + 0.92 * s, 0.354, z + 1.29 * j);
        sc.add(wheel);
        const hub = new T.Mesh(
          new T.CylinderGeometry(0.201, 0.201, 0.232, 12),
          mat(0x8b8e95, 0.31, 0.7),
        );
        hub.rotation.z = Math.PI / 2;
        hub.position.copy(wheel.position);
        sc.add(hub);
      }
    }
  }

  if (scene === 'night') car(-3.49, 1.15);
  r.lampField.setPalette(palette);
  r.lampField.setLamps(levels);
  r.lampField.setView({ anchor: [0, 0, 0], eye, focus, intensity: 128 });
  return async (enable) => {
    r.lampField.setHighlights(enable || wakes ? 4 : 0);
    if (wakes && enable)
      for (let i = 0; i < 57; i++) {
        wakes.disturb(-1.6 + i * 0.06, 3 - i * 0.14, 1);
        wakes.update(i / 24, 0, 0, [0, 0]);
      }
    for (let i = 0; i < 9; i++) {
      await new Promise(requestAnimationFrame);
      r.render();
    }
  };
}
async function land(r, backend) {
  applyEnvironment(r, {
    ambient: { sky: '#e2edff', ground: '#c4c3b9', intensity: 1.5 },
    sun: { direction: [-5, 4, -2], color: '#fff2d6', intensity: 2.4 },
    background: '#bad3db',
    fog: { color: '#bccdd2', near: 270, far: 1150 },
    toneMapping: 'aces',
    exposure: 1.08,
  });
  const sc = r.scene;
  r.camera.position.set(10, 224, 255);
  r.camera.lookAt(-5, -6, 0);
  r.camera.fov = 39;
  r.camera.updateProjectionMatrix();
  const size = 256,
    span = 1024,
    geom = new T.PlaneGeometry(span, span, 112, 112);
  geom.rotateX(-Math.PI / 2);
  const alt = (x, z) =>
    24 * Math.cos((x + 0.4 * z) / 138) +
    11 * Math.cos((z - 0.4 * x) / 55) +
    7 * Math.cos((x + z) / 41) +
    8 * Math.sin((x - z) / 72);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, alt(x, z));
    geom.attributes.uv.setXY(i, x / span + 0.5, z / span + 0.5);
  }
  geom.computeVertexNormals();
  const poly = (points) => ({
    polygons: [{ outer: points.map(([x, z]) => [x / span + 0.5, z / span + 0.5]) }],
  });
  const full = poly([
      [-512, -512],
      [512, -512],
      [512, 512],
      [-512, 512],
    ]),
    brown = poly([
      [-248, -512],
      [512, -512],
      [512, 512],
      [174, 512],
      [55, 138],
      [10, 79],
      [29, 6],
      [-57, -62],
      [-50, -185],
    ]),
    meadow = poly([
      [-512, -512],
      [-317, -512],
      [-204, -55],
      [-65, 54],
      [-181, 221],
      [-512, 485],
    ]);
  const field = poly([
      [105, -100],
      [276, -146],
      [310, -17],
      [139, 29],
    ]),
    track = poly([
      [-512, 124],
      [512, -158],
      [512, -152],
      [-512, 130],
    ]);
  const colors = [0x8c9f55, 0xba875b, 0x698357, 0xbfa35d, 0xbab2a1].map((x) => new T.Color(x)),
    features = [full, brown, meadow, field, track];
  ['grass', 'scrub', 'meadow', 'farmland', 'pavement'].forEach((kind, i) => {
    features[i].class = kind;
  });
  const base = paintLandcoverRaster(features, size, colors).pixels;
  const terrain = await createTerrainGroundTextureMaterialAsync({}, backend);
  const texture = new T.DataTexture(base, size, size, T.RGBAFormat);
  texture.colorSpace = T.SRGBColorSpace;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  terrain.map = texture;
  sc.add(new T.Mesh(geom, terrain));
  let seed = 5;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
  const cube = new T.DodecahedronGeometry(1, 0),
    trunk = new T.CylinderGeometry(0.19, 0.28, 3, 5);
  const trees = [0x456540, 0x486943, 0x37593c, 0x546d37, 0x456542].map(
    (color) => new T.MeshStandardMaterial({ color, flatShading: true }),
  );
  const foot = new T.MeshStandardMaterial({ color: 0x644c38 });
  const shade = new T.MeshBasicMaterial({
    color: 0x1b2b27,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
  });
  const blob = new T.CircleGeometry(1, 9);
  blob.rotateX(-Math.PI / 2);
  for (let i = 0; i < 24; i++) {
    const x0 = random() * 540 - 290,
      z0 = random() * 365 - 245;
    for (let j = 0; j < 9; j++) {
      const x = x0 + random() * 34,
        z = z0 + random() * 19,
        y = alt(x, z);
      if (Math.abs(z + 0.275 * x + 14) < 10 || (x > 102 && x < 316 && z < 35 && z > -147)) continue;
      const h = 2.8 + random() * 3.6;
      const o = new T.Mesh(cube, trees[(random() * 5) | 0]);
      o.position.set(x, y + h * 0.7, z);
      o.scale.set(h * 0.6, h * 0.8, h * 0.63);
      o.rotation.y = random() * 5;
      sc.add(o);
      const a = new T.Mesh(trunk, foot);
      a.position.set(x, y + 1, z);
      sc.add(a);
      const sh = new T.Mesh(blob, shade);
      sh.position.set(x + h * 0.28, y + 0.32, z + h * 0.14);
      sh.scale.set(h * 1.05, 1, h * 0.6);
      const normal = new T.Vector3(
        (alt(x - 1, z) - alt(x + 1, z)) * 0.5,
        1,
        (alt(x, z - 1) - alt(x, z + 1)) * 0.5,
      ).normalize();
      sh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), normal);
      sc.add(sh);
    }
  }
  const altMap = paintLandcoverRaster(features, size, colors, {
    origin: [-512, -512],
    tileSize: 1024,
  }).pixels;
  return async (enable) => {
    texture.image.data = enable ? altMap : base;
    texture.needsUpdate = true;
    for (let i = 0; i < 7; i++) {
      await new Promise(requestAnimationFrame);
      r.render();
    }
  };
}
async function fade(r) {
  r.scene.background = new T.Color(0);
  r.camera.position.set(0, 0, 3);
  r.camera.lookAt(0, 0, 0);
  // Two coincident opaque layers with the same program. A hole reads black.
  const plane = new T.PlaneGeometry(16, 16);
  const pair = [0xff8228, 0x1769ff].map(
    (emissive) => new T.Mesh(plane, new T.MeshStandardMaterial({ emissive, color: 0 })),
  );
  const layers = new T.Group();
  layers.add(...pair);
  r.scene.add(layers);
  markLodFadeVariants(layers);
  let ok = false;
  void r.prepareObject(layers).then(() => {
    ok = true;
  });
  for (let i = 0; i < 120; i++) {
    await new Promise(requestAnimationFrame);
    r.render();
    if (ok && lodFadeReady(pair)) break;
  }
  if (!ok || !lodFadeReady(pair)) throw Error('fade was not prepared');
  let value = 0;
  for (const [i, direction] of ['in', 'out'].entries()) {
    const f = new LodFade(direction, performance.now(), 4000);
    f.value = () => lodFadeValue(direction, value);
    f.attach(pair[i]);
  }
  return async (enable) => {
    value = enable ? 0.75 : 0.25;
    for (let i = 0; i < 4; i++) {
      await new Promise(requestAnimationFrame);
      r.render();
    }
  };
}
async function stand(r) {
  r.scene.background = new T.Color(0x233645);
  r.camera.position.set(0, 15, 25);
  r.camera.lookAt(0, 0, -25);
  r.camera.far = 185;
  r.camera.updateProjectionMatrix();
  const model = new T.ConeGeometry(1.2, 5, 8, 3);
  model.clearGroups();
  const count = 256 * 256;
  const material = new T.MeshStandardMaterial({ color: 0x8dae64, flatShading: true });
  const source = new InstanceBatch(model, material, count);
  const matrix = new T.Matrix4();
  for (let i = 0; i < count; i++) {
    const x = 3 * ((i % 256) - 128),
      z = 3 * (Math.floor(i / 256) - 128);
    matrix.makeTranslation(x, Math.sin(x / 8) + 1.4 * Math.cos(z / 11), z);
    source.setMatrixAt(i, matrix);
  }
  r.scene.add(new T.HemisphereLight(0xffffed, 0x91a2a9, 1.4));
  const sun = new T.DirectionalLight(0xffe885, 2);
  sun.position.set(-2, 5, 1);
  r.scene.add(sun);
  const visibility = await createStaticVisibility(r, source);
  if (!visibility) throw Error('Unavailable');
  r.scene.add(source, visibility.mesh);
  const device = r.three.backend.device;
  return async (enable) => {
    source.visible = !enable;
    visibility.mesh.visible = enable;
    for (let i = 0; i < 7; i++) {
      if (enable) visibility.update(r.camera);
      r.render();
    }
    await device.queue.onSubmittedWorkDone();
    const start = performance.now();
    for (let i = 0; i < 40; i++) {
      r.camera.position.x = Math.sin(i * 0.16) * 10;
      r.camera.updateMatrixWorld();
      if (enable) visibility.update(r.camera);
      r.render();
    }
    r.camera.position.x = 0;
    if (enable) visibility.update(r.camera);
    r.render();
    await device.queue.onSubmittedWorkDone();
    const submitted = (performance.now() - start) / 41;
    const buffer = enable
      ? await r.three.getArrayBufferAsync(visibility.mesh.geometry.indirect)
      : null;
    const visible = enable ? new Uint32Array(buffer)[1] : count;
    if (enable) visibility.dispose();
    return { enable, submitted, visible };
  };
}
