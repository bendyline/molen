import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  pale: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.09 },
  windows: {
    localRef: 'palette:#c2d5d5',
    name: 'translucent canopy glass',
    slot: 'roof',
    roughness: 0.29,
    metallic: 0.07,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.76, 0.87, 0.89, 0.37],
  },
  opaqueRoof: {
    localRef: 'palette:#ffffff',
    name: 'distant canopy glass tone',
    slot: 'roof',
    roughness: 0.57,
    metallic: 0.08,
  },
  rail: { graph: 'metal_painted', slot: 'foundation', roughness: 0.72, metallic: 0.14 },
};
const pale = [0.77, 0.75, 0.7],
  light = [0.88, 0.86, 0.8],
  neutral = [0.64, 0.62, 0.57],
  grey = [0.34, 0.37, 0.36],
  sky = [0.66, 0.76, 0.76],
  tint = [0.8, 0.86, 0.84];
const dx = 17,
  dz = 238 / 15;
function tri(out, slot, pts, c) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    pts,
    normalFor(...pts),
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    c,
  );
}
function flatRib(out, a, b, height, c) {
  const surface = [[a[0], a[1] - height, a[2]], [b[0], b[1] - height, b[2]], b, a];
  quad(out, 'steel', surface, normalFor(...surface.slice(0, 3)), c);
}
function tree(out, x, z, detail) {
  const ctl = [x, 19.04, z];
  const top = [x, 22.86, z];
  const l = dx / 2,
    m = dz / 2;
  const corners = [
    [x - l, 27.47, z + m],
    [x + l, 27.47, z + m],
    [x + l, 27.47, z - m],
    [x - l, 27.47, z - m],
  ];
  const middle = [
    [x, 27.99, z + m],
    [x + l, 27.99, z],
    [x, 27.99, z - m],
    [x - l, 27.99, z],
  ];
  if (detail === 2) tube(out, 'steel', [x, 10.74, z], ctl, 0.23, light, 6);
  else if (detail === 1)
    box(out, 'steel', [x - 0.16, 10.76, z - 0.16], [x + 0.16, 19.21, z + 0.16], light);
  for (let i = 0; i < corners.length; i++) {
    const neighboring = corners[(i + 1) % 4];
    const p = corners[i],
      seam = middle[i];
    const roofMaterial = detail ? 'windows' : 'opaqueRoof';
    tri(out, roofMaterial, [p, seam, top], detail ? sky : tint);
    tri(out, roofMaterial, [seam, neighboring, top], detail ? sky : tint);
    if (detail === 2) {
      const wrist = [x + (p[0] - x) * 0.62, 24.2, z + (p[2] - z) * 0.62];
      tube(out, 'steel', ctl, wrist, 0.112, light, 4);
      tube(out, 'steel', wrist, p, 0.089, light, 4);
      flatRib(out, top, seam, 0.21, light);
      flatRib(out, p, seam, 0.16, light);
      flatRib(out, neighboring, seam, 0.16, light);
    } else if (detail === 1) {
      flatRib(out, ctl, p, 0.29, light);
      const transverse = [
        [ctl[0] - 0.14, ctl[1], ctl[2]],
        [p[0] - 0.14, p[1], p[2]],
        [p[0] + 0.14, p[1], p[2]],
        [ctl[0] + 0.14, ctl[1], ctl[2]],
      ];
      quad(out, 'steel', transverse, normalFor(...transverse.slice(0, 3)), light);
    }
  }
}
function station(out, detail) {
  const length = 117.7;
  box(out, 'pale', [-34, 8.3, -length], [34, 10.65, length], pale);
  box(out, 'concrete', [-32.2, 10.64, -length], [32.2, 10.88, length], neutral);
  for (const x of [-26.2, -8.61, 8.61, 26.2]) {
    box(out, 'concrete', [x - 3.08, 10.8, -115.4], [x + 3.08, 11.19, 115.4], pale);
  }
  const n = detail === 2 ? 7 : detail === 1 ? 5 : 3;
  for (let j = 0; j < n; j++) {
    const z = -108 + (216 * j) / (n - 1);
    for (const x of [-24.0, 0, 24.0]) {
      box(out, 'concrete', [x - 1.72, 0, z - 1.95], [x + 1.72, 0.64, z + 1.95], neutral);
      box(out, 'pale', [x - 1.14, 0.57, z - 1.02], [x + 1.14, 8.35, z + 1.02], pale);
    }
    box(out, 'pale', [-32.9, 7.36, z - 1.62], [32.9, 8.46, z + 1.62], pale);
  }
  if (detail)
    for (const x of [-31.58, -20.2, -15.6, -2.78, 2.78, 15.6, 20.2, 31.58]) {
      for (const offset of [-0.74, 0.74])
        box(
          out,
          'rail',
          [x + offset - 0.048, 10.899, -116.9],
          [x + offset + 0.048, 11.01, 116.9],
          grey,
        );
    }
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 15; iz++) {
      const x = (ix - 1.5) * dx,
        z = (iz - 7) * dz;
      tree(out, x, z, detail);
    }
  }
  if (detail === 0) {
    for (const x of [-25.5, -8.5, 8.5, 25.5])
      for (const z of [-88, -32, 32, 88])
        box(out, 'steel', [x - 0.17, 10.85, z - 0.17], [x + 0.17, 20.8, z + 0.17], light);
  }
}
export function buildMaster(out) {
  station(out, 2);
}
export const buildDistrict = outward(function buildDistrict(out) {
  station(out, 1);
}, { open: ['windows'], maxTriangles: 4000 });
export const buildSkyline = outward(function buildSkyline(out) {
  station(out, 0);
}, { maxTriangles: 1000 });
