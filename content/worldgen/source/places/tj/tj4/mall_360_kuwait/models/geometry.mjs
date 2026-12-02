import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone_weathered', slot: 'wall', metallic: 0, roughness: 0.89 },
  base: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.92 },
  trim: { graph: 'metal_bronze_cast', slot: 'trim', metallic: 0.31, roughness: 0.63 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', metallic: 0.25, roughness: 0.62 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'low-reflective blue mall glazing',
    slot: 'window',
    metallic: 0.13,
    roughness: 0.29,
  },
};

const ochre = [0.73, 0.61, 0.45];
const sandstone = [0.83, 0.72, 0.53];
const darkBone = [0.58, 0.51, 0.42];
const darkMetal = [0.57, 0.48, 0.35];
const roof = [0.6, 0.59, 0.53];
const blue = [0.25, 0.37, 0.41];
const skylight = [0.38, 0.49, 0.52];

function panel(out, slot, p, normal, tint) {
  const check = normalFor(...p.slice(0, 3));
  const order = check.reduce((sum, n, i) => sum + n * normal[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function alcoves(out, sides, detail) {
  const point = (radiusX, radiusZ, a, y) => [radiusX * Math.cos(a), y, -9 + radiusZ * Math.sin(a)];
  for (let i = 0; i < sides; i++) {
    const mid = ((i + 0.5) * 2 * Math.PI) / sides;
    const width = ((detail ? 0.24 : 0.27) * 2 * Math.PI) / sides;
    const lower = 4.87;
    const upper = i % 3 === 0 ? 15.03 : 13.3;
    const p = (angle, y) => point(110.13, 85.05, angle, y);
    const trim = (angle, y) => point(110.42, 85.12, angle, y);
    const n = [Math.cos(mid), 0, Math.sin(mid)];
    panel(
      out,
      'glass',
      [p(mid - width, lower), p(mid + width, lower), p(mid + width, upper), p(mid - width, upper)],
      n,
      blue,
    );
    if (!detail) continue;
    panel(
      out,
      'wall',
      [
        trim(mid - width * 1.16, upper),
        trim(mid + width * 1.16, upper),
        trim(mid + width * 1.16, upper + 0.5),
        trim(mid - width * 1.16, upper + 0.5),
      ],
      n,
      sandstone,
    );
    panel(
      out,
      'trim',
      [
        trim(mid - 0.006, lower),
        trim(mid + 0.006, lower),
        trim(mid + 0.006, upper),
        trim(mid - 0.006, upper),
      ],
      n,
      darkMetal,
    );
  }
}

function mainVolume(out, detail) {
  const sides = [18, 36, 52][detail];
  profile(
    out,
    [
      [0, 111, 85.2, 'base', darkBone],
      [1.0, 111, 85.2, 'base', darkBone],
      [2.65, 109.3, 84.28, 'wall', sandstone],
      [17.3, 109.3, 84.28, 'wall', ochre],
      [18.0, 111.6, 85.85, 'wall', sandstone],
      [19.7, 111.6, 85.85, 'wall', sandstone],
      [20.4, 109.8, 84.98, 'trim', darkMetal],
      [22.6, 101.3, 78.4, 'roof', roof],
      [24.9, 86.2, 64.6, 'roof', roof],
    ],
    sides,
    [0, -9],
  );
  profile(
    out,
    [
      [24.52, 50.2, 32.4, 'trim', darkMetal],
      [25.63, 50.6, 32.8, 'trim', darkMetal],
      [28.55, 45.6, 29.7, 'glass', skylight],
      [29.42, 34.5, 21.8, 'roof', roof],
      [30.75, 12.1, 10.1, 'glass', skylight],
    ],
    sides,
    [-10.5, -8],
  );
  alcoves(out, detail ? 32 : 18, detail);
}

function arcade(out, x, z, detail) {
  const half = 4.92;
  const spring = 14.6;
  const spread = detail > 1 ? 12 : detail ? 8 : 5;
  const mouth = (slot, w, rise, front, tint) => {
    panel(
      out,
      slot,
      [
        [x - w, 3.18, front],
        [x + w, 3.18, front],
        [x + w, spring, front],
        [x - w, spring, front],
      ],
      [0, 0, 1],
      tint,
    );
    const crown = (i) => [
      x + Math.cos((Math.PI * i) / spread) * w,
      spring + Math.sin((Math.PI * i) / spread) * rise,
      front,
    ];
    for (let i = 0; i < spread; i++) {
      out.addTriangle(
        slot,
        'palette:#ffffff',
        [[x, spring, front], crown(i), crown(i + 1)],
        [0, 0, 1],
        [
          [0.5, 0],
          [1, 1],
          [0, 1],
        ],
        tint,
      );
    }
  };
  mouth('wall', half + 0.37, 4.54, z + 0.024, sandstone);
  mouth('glass', half, 4.11, z + 0.051, blue);
  if (!detail) return;
  box(out, 'trim', [x - 0.1, 2.87, z + 0.04], [x + 0.1, spring + 4.02, z + 0.11], darkMetal);
  box(out, 'trim', [x - half, 8.74, z + 0.03], [x + half, 8.91, z + 0.1], darkMetal);
}

function entry(out, detail) {
  box(out, 'base', [-37, 0, 67], [37, 1.12, 109.2], darkBone);
  box(out, 'wall', [-36, 1.12, 66.3], [36, 21.9, 103.1], ochre);
  box(out, 'roof', [-36.8, 21.9, 67.4], [36.8, 23.85, 103.7], roof);
  box(out, 'wall', [-26.6, 23.85, 75], [26.6, 25.8, 100.1], sandstone);
  for (const x of [-25.8, -12.9, 0, 12.9, 25.8]) arcade(out, x, 103.1, detail);
  const sides = detail > 1 ? 30 : detail ? 22 : 12;
  for (const x of [-46.8, 46.8]) {
    profile(
      out,
      [
        [0, 14.4, 15, 'base', darkBone],
        [1.04, 14.6, 15.3, 'base', darkBone],
        [18.0, 14.35, 15.05, 'wall', ochre],
        [20.8, 14.6, 15.3, 'glass', blue],
        [21.7, 15.3, 15.8, 'wall', sandstone],
        [24.9, 12.4, 12.5, 'roof', roof],
        [25.9, 5.8, 5.9, 'roof', roof],
      ],
      sides,
      [x, 77.3],
    );
  }
  const count = detail > 1 ? 8 : detail ? 5 : 0;
  for (let i = 0; i < count; i++) {
    const x = -34.2 + (68.4 * i) / Math.max(1, count - 1);
    box(out, 'wall', [x - 0.35, 1.12, 102.97], [x + 0.35, 20.23, 104.0], sandstone);
  }
}

function architecture(out, detail) {
  mainVolume(out, detail);
  entry(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
