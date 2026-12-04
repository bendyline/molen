/** Three ribboned tower envelopes around the Wangjing SOHO plaza. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.17 },
  ribbon: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.14 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
};

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const glaze = [0.22, 0.37, 0.43];
const aluminum = [0.84, 0.89, 0.9];
const roof = [0.64, 0.67, 0.68];
const concrete = [0.55, 0.55, 0.53];
const tint = (color, amount) => color.map((v) => v * amount);

const towers = [
  { x: 72, z: 19, rx: 61, rz: 38, yaw: -0.86, height: 118, floors: 25, lean: 22, crown: 15 },
  { x: -70, z: -73, rx: 64, rz: 39, yaw: 0.64, height: 127, floors: 26, lean: -24, crown: 18 },
  { x: -16, z: 69, rx: 58, rz: 33, yaw: 0.12, height: 200, floors: 44, lean: 27, crown: 15 },
];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function towerPoint(tower, theta, h, rim = 0) {
  const { x, z, rx, rz, yaw, height, lean, crown } = tower;
  const taper = 1 + 0.08 * Math.sin(Math.PI * h) - 0.91 * Math.pow(h, 2.13);
  const shift = lean * Math.pow(h, 1.65);
  const sweep = 0.1 * Math.sin(2 * theta) * (1 - h);
  const across = shift + (rx * taper + rim) * Math.cos(theta) * (1 + sweep);
  const depth = (rz * taper + rim) * Math.sin(theta) * (1 - sweep) + 0.19 * shift;
  const peakDip = (crown * Math.pow(h, 2.7) * (1 + Math.cos(theta))) / 2;
  const sectionCurl = (1 - Math.cos(theta)) * Math.sin(Math.PI * h) * 3.2;
  return [
    x + Math.cos(yaw) * across - Math.sin(yaw) * depth,
    h * height - peakDip + sectionCurl,
    z + Math.sin(yaw) * across + Math.cos(yaw) * depth,
  ];
}

function shell(out, tower, segments, floors) {
  const step = -tau / segments;
  const bandWidth = Math.min(0.0089, 0.19 / floors);
  const ring = (theta, h, rim) => towerPoint(tower, theta, h, rim);
  const plinth = 1.25 / tower.height;
  const hAt = (level) => plinth + (level * (1 - plinth)) / floors;
  for (let i = 0; i < segments; i++) {
    const a = i * step;
    const b = a + step;
    panel(out, 'base', [ring(a, 0), ring(b, 0), ring(b, plinth), ring(a, plinth)], concrete);
    for (let floor = 0; floor < floors; floor++) {
      const low = hAt(floor);
      const high = hAt(floor + 1);
      const strip = high - bandWidth;
      const color = tint(glaze, 0.89 + ((i * 17 + floor * 23) % 11) * 0.021);
      panel(out, 'glass', [ring(a, low), ring(b, low), ring(b, strip), ring(a, strip)], color);
      panel(
        out,
        'ribbon',
        [ring(a, strip), ring(b, strip), ring(b, high), ring(a, high)],
        aluminum,
      );
    }
    const bump = tower.lean;
    const center = [
      tower.x + bump * (Math.cos(tower.yaw) - 0.19 * Math.sin(tower.yaw)),
      tower.height - tower.crown / 2,
      tower.z + bump * (Math.sin(tower.yaw) + 0.19 * Math.cos(tower.yaw)),
    ];
    const points = [ring(a, 1), ring(b, 1), center];
    out.addTriangle(
      'roof',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      roof,
    );
  }
}

function complex(out, tier) {
  const sides = tier === 'master' ? 36 : tier === 'district' ? 24 : 16;
  for (const tower of towers) {
    const floors =
      tier === 'master' ? tower.floors : tier === 'district' ? Math.ceil(tower.floors / 3) : 4;
    shell(out, tower, sides, floors);
  }
}

export const buildMaster = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
