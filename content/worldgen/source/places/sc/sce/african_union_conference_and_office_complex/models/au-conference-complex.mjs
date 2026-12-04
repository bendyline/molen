/** Tongji’s disc-shaped conference building, radial podium wings and north office slab. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.85, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.45, metallic: 0.2 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0.08 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.19 },
};
const glass = [0.252, 0.427, 0.423];
const teal = [0.286, 0.449, 0.428];
const canopy = [0.748, 0.743, 0.654];
const white = [0.793, 0.791, 0.715];
const silver = [0.669, 0.706, 0.673];
const plinth = [0.549, 0.553, 0.499];
const dark = [0.263, 0.35, 0.331];
const tau = 2 * Math.PI;
const tint = (c, s) => c.map((v) => v * s);
const ref = 'palette:#ffffff';

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function ellipse(x, z, y, count, center = [0, 0]) {
  return Array.from({ length: count }, (_, i) => {
    const a = (tau * i) / count;
    return [center[0] + x * Math.sin(a), y, center[1] + z * Math.cos(a)];
  });
}

function band(out, slot, first, last, color) {
  for (let i = 0; i < first.length; i++) {
    const j = (i + 1) % first.length;
    face(out, slot, [first[i], first[j], last[j], last[i]], tint(color, 0.936 + 0.021 * (i % 6)));
  }
}

function hall(out, tier) {
  const n = tier === 'skyline' ? 18 : tier === 'district' ? 42 : 64;
  const pairs = [
    [48.5, 42.2, 0, 'base', plinth],
    [51.2, 43.1, 4.13, 'stone', white],
    [52.3, 44.7, 9.84, 'glass', glass],
    [55.7, 47.3, 12.05, 'metal', canopy],
    [55, 46.9, 13.17, 'metal', white],
    [54.2, 46, 19.68, 'glass', teal],
    [55.93, 47.42, 23.15, 'metal', silver],
    [52.6, 45.1, 26.6, 'metal', white],
    [48.2, 42.1, 29.72, 'roof', silver],
    [37.9, 34.9, 31.81, 'roof', silver],
    [18.2, 16.5, 32.8, 'roof', silver],
  ];
  for (let i = 1; i < pairs.length; i++) {
    const [rx, rz, y, slot, color] = pairs[i];
    const [px, pz, py] = pairs[i - 1];
    band(out, slot, ellipse(px, pz, py, n), ellipse(rx, rz, y, n), color);
  }
  out.addConvexPolygon(
    'roof',
    ref,
    ellipse(18.2, 16.5, 32.8, n),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    silver,
  );
  if (tier === 'skyline') return;

  const rods = tier === 'district' ? 30 : 54;
  for (let i = 0; i < rods; i++) {
    const a = (i * tau) / rods;
    const p = (rx, rz, y, offset) => [rx * Math.sin(a + offset), y, rz * Math.cos(a + offset)];
    face(
      out,
      'metal',
      [
        p(55.3, 47.15, 13.1, -0.0019),
        p(55.3, 47.15, 13.1, 0.0019),
        p(54.36, 46.17, 20.1, 0.0019),
        p(54.36, 46.17, 20.1, -0.0019),
      ],
      dark,
    );
  }
}

function officeProfile(center, offset, y) {
  const [x, z] = center;
  const top = y >= 97.4;
  const lean = y * 0.0107;
  const w = top ? 7.5 : 8.5;
  return [
    [x - w + offset + lean, y, z + 28.1],
    [x - 5.85 + lean, y, z + 30.74 + offset],
    [x + 6.69 + lean, y, z + 30.74 + offset],
    [x + w + offset + lean, y, z + 27.94],
    [x + w + 1.45 + offset + lean, y, z + 3.15],
    [x + w - 0.6 + offset + lean, y, z - 26.64],
    [x + 5.21 + lean, y, z - 30.36 - offset],
    [x - 5.53 + lean, y, z - 30.36 - offset],
    [x - w - offset + lean, y, z - 26.95],
    [x - w - 1.2 - offset + lean, y, z - 1.92],
  ];
}

function office(out, tier) {
  const center = [66.3, -12.8];
  box(out, 'base', [55.65, 0, -44.85], [77.3, 8.56, 20.35], plinth);
  const stories = tier === 'skyline' ? 6 : 20;
  const top = 97.67;
  const floor = 8.45;
  for (let j = 0; j < stories; j++) {
    const a = floor + ((top - floor) * j) / stories;
    const b = floor + ((top - floor) * (j + 1)) / stories;
    band(
      out,
      'glass',
      officeProfile(center, 0, a),
      officeProfile(center, 0, b),
      tint(glass, 0.95 + (j % 4) * 0.047),
    );
    if (tier === 'skyline' || j % 2 !== 0) continue;
    band(out, 'metal', officeProfile(center, 0.16, a), officeProfile(center, 0.16, a + 0.18), dark);
  }
  const lower = officeProfile(center, 0, floor);
  const upper = officeProfile(center, 0, 97.39);
  for (const edge of [1, 3, 4, 6, 8, 9]) {
    const next = (edge + 1) % lower.length;
    const dx = lower[next][0] - lower[edge][0];
    const dz = lower[next][2] - lower[edge][2];
    const length = Math.hypot(dx, dz);
    const spacing = tier === 'master' ? 2.8 : tier === 'district' ? 4.1 : 8.5;
    const count = Math.round(length / spacing);
    const halfWidth = (tier === 'skyline' ? 0.37 : 0.24) / length;
    const locate = (profile, along) => [
      profile[edge][0] + along * dx - (dz / length) * 0.31,
      profile[edge][1],
      profile[edge][2] + along * dz + (dx / length) * 0.31,
    ];
    for (let i = 0; i < count; i++) {
      const a = (i + 0.4) / count - halfWidth;
      const b = a + 2 * halfWidth;
      face(
        out,
        'metal',
        [locate(lower, a), locate(lower, b), locate(upper, b), locate(upper, a)],
        tint(silver, 0.93 + (i % 5) * 0.037),
      );
    }
  }
  const crown = officeProfile(center, 0.12, 99.9);
  band(out, 'metal', officeProfile(center, 0.12, 97.6), crown, white);
  out.addConvexPolygon('roof', ref, crown, [0, 1, 0], (p) => [p[0], p[2]], plinth);
}

function podium(out, tier) {
  box(out, 'base', [-51.8, 0, -40.81], [74.5, 3.16, 32.52], plinth);
  box(out, 'glass', [21.72, 3.16, -31.42], [65.43, 13.94, -2.48], glass);
  box(out, 'stone', [27.15, 13.82, -31.51], [66.42, 15.27, -1.59], white);

  const segments = tier === 'skyline' ? 9 : tier === 'district' ? 18 : 28;
  const angle = (i) => -0.43 + (i / segments) * 1.91 + Math.PI;
  const point = (angle, r, y) => [r * Math.sin(angle), y, -3 + r * Math.cos(angle) * 0.79];
  for (const [r0, r1, height] of [
    [44, 52, 23.84],
    [56.5, 66.42, 16.4],
    [68.64, 74.6, 8.6],
  ]) {
    for (let i = 0; i < segments; i++) {
      const a = angle(i),
        b = angle(i + 1);
      const tone = tint(white, 0.9 + (i % 7) * 0.019);
      face(
        out,
        'glass',
        [
          point(a, r1, 0.18),
          point(b, r1, 0.18),
          point(b, r1, height - 0.57),
          point(a, r1, height - 0.57),
        ],
        glass,
      );
      face(
        out,
        'stone',
        [
          point(a, r1, height - 0.57),
          point(b, r1, height - 0.57),
          point(b, r1, height),
          point(a, r1, height),
        ],
        tone,
      );
      face(
        out,
        'roof',
        [point(a, r0, height), point(a, r1, height), point(b, r1, height), point(b, r0, height)],
        silver,
      );
      if (tier === 'skyline') continue;
      face(
        out,
        'metal',
        [
          point(a + 0.002, r1 + 0.08, 0.25),
          point(a + 0.007, r1 + 0.08, 0.25),
          point(a + 0.007, r1 + 0.08, height - 0.59),
          point(a + 0.002, r1 + 0.08, height - 0.59),
        ],
        tone,
      );
    }
    for (const [i, rev] of [
      [0, false],
      [segments, true],
    ]) {
      const a = angle(i);
      const p = [
        point(a, r0, 0.18),
        point(a, r1, 0.18),
        point(a, r1, height),
        point(a, r0, height),
      ];
      face(out, 'stone', rev ? p.reverse() : p, white);
    }
  }
  box(out, 'base', [-24.2, 0, 29.8], [20.9, 1.02, 62.08], plinth);
  box(out, 'metal', [-19.62, 8.64, 36.12], [20.4, 10.05, 51.2], white);
  for (const x of [-15.57, -5.35, 5.22, 15.55])
    box(out, 'stone', [x - 0.57, 1.02, 46.6], [x + 0.57, 8.9, 47.73], white);
}

function complex(out, tier) {
  podium(out, tier);
  hall(out, tier);
  office(out, tier);
}
export const buildMaster = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
