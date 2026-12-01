/** The louvered library box, two glazed eyes and the spherical auditorium. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  louver: { graph: 'metal_painted', slot: 'trim', roughness: 0.61, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0 },
  shelf: { localRef: 'palette:#fffaff', slot: 'wall', roughness: 0.85, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.24,
    metallic: 0.045,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.31],
  },
};

const stone = [0.5, 0.514, 0.501];
const dark = [0.244, 0.277, 0.282];
const metal = [0.363, 0.4, 0.4];
const membrane = [0.495, 0.516, 0.522];
const glass = [0.22, 0.36, 0.397];
const white = [0.93, 0.918, 0.862];
const ivory = [0.83, 0.805, 0.75];
const ref = 'palette:#ffffff';

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function eyeWidth(y) {
  const q = (y - 15.2) / 13.3;
  return 29.1 * Math.pow(Math.max(0, 1 - q * q), 0.73);
}

function facade(out, tier, side) {
  const master = tier === 'master';
  const tierCount = master ? 32 : tier === 'district' ? 19 : 9;
  const z = side * 35;
  const patch = (slot, x0, x1, y0, y1, color) => {
    const front = z + side * 0.017;
    const p = [
      [x0, y0, front],
      [x1, y0, front],
      [x1, y1, front],
      [x0, y1, front],
    ];
    panel(out, slot, side === 1 ? p : p.reverse(), color);
  };
  for (let i = 0; i < tierCount; i++) {
    const y0 = 0.48 + (29.62 * i) / tierCount;
    const y1 = 0.48 + (29.62 * (i + 1)) / tierCount;
    const w0 = eyeWidth(y0);
    const w1 = eyeWidth(y1);
    const lip = eyeWidth(y0 + (y1 - y0) * 0.25);
    for (const x of [-1, 1]) {
      const face = [
        [x * w0, y0, z],
        [x * 46.6, y0, z],
        [x * 46.6, y1, z],
        [x * w1, y1, z],
      ];
      panel(out, 'louver', x * side > 0 ? face : face.reverse(), dark);
      const reach = Math.max(lip - 0.29, 0);
      box(
        out,
        'louver',
        [Math.min(x * 46.86, x * reach), y0, Math.min(z, side * 35.44)],
        [Math.max(x * 46.86, x * reach), y0 + 0.158, Math.max(z, side * 35.44)],
        metal,
      );
    }
    if (tier === 'skyline') continue;
    if (w0 > 0 || w1 > 0) {
      if (w0 > 0 && w1 > 0) {
        const p = [
          [-w0, y0, z],
          [w0, y0, z],
          [w1, y1, z],
          [-w1, y1, z],
        ];
        panel(out, 'glass', side === 1 ? p : p.reverse(), glass);
      } else {
        const p =
          w0 > 0
            ? [
                [-w0, y0, z],
                [w0, y0, z],
                [0, y1, z],
              ]
            : [
                [0, y0, z],
                [w1, y1, z],
                [-w1, y1, z],
              ];
        if (side < 0) p.reverse();
        out.addTriangle(
          'glass',
          ref,
          p,
          normalFor(...p),
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
          glass,
        );
      }
    }
  }
  if (tier === 'skyline') return;
  const span = master ? 4.2 : 7.0;
  for (let x = -span * 6; x <= span * 6 + 0.01; x += span) {
    if (Math.abs(x) > 28) continue;
    const h = 13.3 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / 29.1, 1 / 0.73)));
    const lo = 15.2 - h;
    const hi = 15.2 + h;
    if (hi - lo < 0.2) continue;
    patch('louver', x - 0.061, x + 0.061, lo, hi, metal);
  }
}

function shelves(out, tier) {
  const levels = tier === 'master' ? 17 : tier === 'district' ? 10 : 5;
  const segments = tier === 'master' ? 14 : tier === 'district' ? 10 : 6;
  for (const side of [-1, 1]) {
    for (let level = 0; level < levels; level++) {
      const t = level / levels;
      const y = 1.02 + 26.8 * t;
      const point = (u, edge) => {
        const drift = 7.3 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (t + 0.14));
        return [side * (12.5 + 18.5 * t + drift + edge), y, 29.6 * (2 * u - 1)];
      };
      for (let ix = 0; ix < segments; ix++) {
        const a = ix / segments;
        const b = (ix + 1) / segments;
        const p = point(a, 0);
        const q = point(b, 0);
        const outer = [p, point(a, 3.5), point(b, 3.5), q];
        panel(out, 'shelf', side === 1 ? outer.reverse() : outer, white);
        const riser = [p, q, [q[0], y - 0.52, q[2]], [p[0], y - 0.52, p[2]]];
        panel(out, 'shelf', side === 1 ? riser.reverse() : riser, level % 3 === 0 ? ivory : white);
      }
    }
  }
  const sides = tier === 'master' ? 46 : tier === 'district' ? 28 : 12;
  const sections = tier === 'master' ? 28 : tier === 'district' ? 16 : 6;
  const rings = Array.from({ length: sections + 1 }, (_, i) => {
    const angle = (Math.PI * i) / sections;
    const r = Math.max(0.028, 10.5 * Math.sin(angle));
    return [10.58 - 10.5 * Math.cos(angle), r, r, 'shelf', white];
  });
  profile(out, rings, sides, [0, -0.8]);
}

function library(out, tier) {
  box(out, 'foundation', [-46.8, 0, -35.56], [46.8, 0.48, 35.56], stone);
  for (const side of [-1, 1]) {
    facade(out, tier, side);
    const x = side * 44.55;
    box(out, 'louver', [x - 2.05, 0.48, -34.96], [x + 2.05, 29.98, 34.96], dark);
    if (tier !== 'skyline') {
      for (let y = 2.2; y < 28; y += tier === 'master' ? 0.92 : 1.51) {
        box(out, 'louver', [x - 2.15, y, -35.1], [x + 2.15, y + 0.14, 35.1], metal);
      }
    }
  }
  box(out, 'roof', [-46.9, 29.88, -35.18], [46.9, 30.49, 35.18], membrane);
  for (const x of [-26.5, 26.5]) {
    box(out, 'foundation', [x - 12.3, 30.48, -22.5], [x + 12.3, 31.01, 23.2], stone);
  }
  shelves(out, tier);
}

export const buildMaster = (out) => library(out, 'master');
export const buildDistrict = (out) => library(out, 'district');
export const buildSkyline = (out) => library(out, 'skyline');
