import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint);
const quad = (out, slot, a, b, c, d, paint) => {
  tri(out, slot, a, b, c, paint);
  tri(out, slot, a, c, d, paint);
};
function shell(out, slot, profile, detail, paint, inner = 0) {
  const section = tier(detail, 8, 16, 24);
  const points = profile.map(([z, span, bottom, crown]) =>
    Array.from({ length: section + 1 }, (_, i) => {
      const angle = (Math.PI * i) / section;
      return [span * Math.cos(angle), bottom + (crown - bottom) * Math.sin(angle), z];
    }),
  );
  for (let j = 0; j < points.length - 1; j++)
    for (let i = 0; i < section; i++) {
      const a = points[j][i],
        b = points[j][i + 1],
        c = points[j + 1][i + 1],
        d = points[j + 1][i];
      quad(out, slot, a, d, c, b, paint);
      if (inner) {
        const sink = ([x, y, z]) => [x * 0.986, y - inner, z];
        quad(out, slot, sink(a), sink(b), sink(c), sink(d), paint);
      }
    }
  return points;
}

function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const deck = rgb('b8baae'),
  wall = rgb('c6cbbf'),
  rim = rgb('a8b7b3'),
  glass = rgb('688d8c'),
  roof = rgb('8c9e9b'),
  white = rgb('e7e6d8');
function make(out, detail) {
  box(out, 'base', 0, 0, 540, 133, 0, 1.21, deck);
  box(out, 'wall', -124, -4, 282, 110, 1.21, 19.4, wall);
  box(out, 'wall', 132, -7, 224, 115, 1.21, 25.75, wall);
  box(out, 'base', 126, -5, 228, 124, 25.2, 26.55, roof);
  box(out, 'base', -122, 1.4, 283, 112, 18.96, 20.24, roof);
  box(out, 'wall', -120, -2, 162, 54, 20, 23.37, wall);
  box(out, 'glass', -120, -2, 161, 54, 22.54, 30.83, glass);
  for (const off of [-197, -150, -103, -56]) {
    box(out, 'base', off, 54, 30, 26, 1.21, 2.08, deck);
    box(out, 'base', off, -62, 38, 16, 1.21, 3.07, deck);
  }
  const n = tier(detail, 10, 24, 45);
  for (let i = 0; i < n; i++) {
    const x = -264 + ((i + 0.5) * 526) / n;
    const front = x < 0 ? 53.1 : 51.1;
    box(out, 'glass', x, front, (526 / n) * 0.79, 0.14, 3.05, x < 0 ? 14.45 : 18.51, glass);
    if (detail) box(out, 'trim', x, front + 0.46, (527 / n) * 0.84, 0.52, 14.8, 15.08, rim);
  }
  for (const x of [-204, -159, -113, -66, -20]) {
    const profiles = [
      [50, 18.2, 10.3, 18.4],
      [55.4, 18.2, 9.7, 17.9],
      [59.2, 17.2, 9.7, 16.25],
    ];
    const variant = profiles.map((r) => r.slice());
    const spun = {
      addTriangle(slot, ref, pts, n, uv, col) {
        out.addTriangle(
          slot,
          ref,
          pts.map(([u, y, z]) => [u + x, y, z]),
          n,
          uv,
          col,
        );
      },
    };
    shell(spun, 'glass', variant, detail, glass, 0.13);
  }
  const sails = 6,
    left = -201,
    span = 27;
  for (let i = 0; i < sails; i++) {
    const x = left + (i + 0.5) * span,
      y = 29.9;
    const profile = [
      [x - span * 0.5, y, -29],
      [x + span * 0.5, y, -29],
      [x + span * 0.49, y, 25.05],
      [x - span * 0.48, y, 25.05],
    ];
    const p = [x - 3.1, 41.4, 2.54],
      ridge = [x + 7.9, 35.1, 17];
    for (let j = 0; j < 4; j++) {
      const a = profile[j],
        b = profile[(j + 1) % 4];
      const summit = j === 2 ? ridge : p;
      tri(out, 'membrane', a, summit, b, white);
      tri(out, 'membrane', b, summit, a, white);
    }
    tri(out, 'membrane', profile[2], p, ridge, white);
    tri(out, 'membrane', ridge, p, profile[3], white);
    beam(out, 'trim', [p[0], 27, p[2]], p, 0.35, 0.35, rim);
    if (detail) {
      for (const point of profile)
        beam(out, 'trim', [p[0], p[1] - 0.2, p[2]], point, 0.18, 0.2, rim);
    }
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(layered(outward(make)));
