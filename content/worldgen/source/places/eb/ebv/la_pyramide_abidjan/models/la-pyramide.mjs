/** La Pyramide. Sloping triangular floors, market podium and the independent lift tower. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.13 },
};
const pale = [0.576, 0.553, 0.499],
  gray = [0.427, 0.431, 0.411],
  cream = [0.658, 0.625, 0.542];
const glass = [0.154, 0.246, 0.252],
  steel = [0.332, 0.355, 0.331],
  roof = [0.462, 0.459, 0.416];
const tint = (rgb, gain) => rgb.map((channel) => channel * gain);
const wall = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
function footprint(y, inset = 0) {
  const t = Math.max(0, Math.min(1, (y - 4.25) / 51.8));
  const scale = 1 - 0.72 * t - inset;
  const cx = -3.1 - 8.2 * t,
    cz = 1.4 - 6.4 * t;
  return [
    [-25, 18],
    [23, 22],
    [31, 12],
    [-3, -23],
    [-16, -17],
  ].map(([x, z]) => [cx + x * scale, y, cz + z * scale]);
}

function railing(out, a, b, y, tier) {
  const depth = b[2] - a[2],
    length = Math.hypot(b[0] - a[0], depth);
  const p = (t, y, offset = 0) => [
    a[0] + (b[0] - a[0]) * t - (depth * offset) / length,
    y,
    a[2] + depth * t + ((b[0] - a[0]) * offset) / length,
  ];
  const panel = (u, v, start, top, slot, c, offset) =>
    wall(
      out,
      slot,
      [p(u, start, offset), p(v, start, offset), p(v, top, offset), p(u, top, offset)],
      c,
    );
  if (tier === 'skyline') {
    panel(0, 1, y, y + 0.8, 'metal', tint(steel, 0.79), 0.06);
    return;
  }
  panel(0, 1, y + 0.81, y + 0.93, 'metal', steel, 0.07);
  panel(0, 1, y + 0.51, y + 0.56, 'metal', tint(steel, 0.9), 0.07);
  const n = Math.max(2, Math.round(length / (tier === 'master' ? 1.8 : 4.5)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.4) / n;
    const width = 0.13 / length;
    panel(t - width / 2, t + width / 2, y + 0.05, y + 0.89, 'metal', steel, 0.08);
  }
}

function floor(out, y, top, tier, index) {
  const outer = footprint(y),
    deck = footprint(y + 0.83, 0);
  loft(out, 'concrete', [outer, deck], tint(pale, 0.89 + (index % 5) * 0.033));
  const inner = footprint(y + 0.83, 0.087);
  const upper = inner.map(([x, _y, z]) => [x, top, z]);
  loft(out, 'glass', [inner, upper], tint(glass, 0.92 + (index % 6) * 0.025), { cap: false });
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    railing(out, deck[i], deck[j], y + 0.83, tier);
    if (tier === 'skyline') continue;
    const a = inner[i],
      b = inner[j];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const p = (t, h) => [
      a[0] + (b[0] - a[0]) * t - ((b[2] - a[2]) * 0.045) / length,
      h,
      a[2] + (b[2] - a[2]) * t + ((b[0] - a[0]) * 0.045) / length,
    ];
    const n = Math.round(length / (tier === 'master' ? 2.27 : 4.6));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n,
        v = u + Math.min(0.116 / length, 0.02);
      wall(
        out,
        'metal',
        [p(u, y + 0.45), p(v, y + 0.45), p(v, top), p(u, top)],
        tint(steel, 0.85 + (k % 4) * 0.075),
      );
    }
  }
}

function body(out, tier) {
  const levels =
    tier === 'skyline'
      ? [4.25, 10.67, 17.09, 23.51, 29.93, 36.35, 42.77, 49.19, 55.61]
      : Array.from({ length: 15 }, (_, i) => 4.25 + 3.67 * i);
  for (let i = 0; i < levels.length; i++) {
    const y = levels[i],
      next = levels[i + 1] ?? 58.02;
    floor(out, y, next, tier, i);
  }
  loft(out, 'roof', [footprint(58), footprint(58.65)], roof);
  if (tier === 'skyline') return;
  for (const [a, b] of [
    [
      [-25, 3, 13],
      [-14, 29, 10],
    ],
    [
      [19, 3, 12],
      [5.4, 27, 6.8],
    ],
    [
      [-8, 5, -20],
      [-12, 25, -15],
    ],
  ]) {
    beam(out, 'concrete', a, b, 0.63, 1.34, tint(gray, 0.89));
  }
}

function lobby(out, tier) {
  box(out, 'base', [-30.5, 0, -25.3], [29.5, 0.3, 26.2], tint(gray, 1.12));
  loft(out, 'glass', [footprint(0.3, 0.085), footprint(4.1, 0.085)], tint(glass, 0.83), {
    cap: false,
  });
  loft(out, 'concrete', [footprint(3.95, 0.018), footprint(4.32, 0.019)], cream);
  for (const x of [-24, -19, -11, -2, 9, 15]) {
    box(
      out,
      'concrete',
      [x - 0.39, 0.3, 17 + (x + 10) * 0.08],
      [x + 0.39, 4.07, 18 + (x + 10) * 0.08],
      pale,
    );
  }
  if (tier === 'skyline') return;
  const [a, b] = footprint(0.3, 0.085);
  const wallPoint = (t, y, shift = 0) => [
    a[0] + t * (b[0] - a[0]),
    y,
    a[2] + t * (b[2] - a[2]) + shift,
  ];
  for (let i = 0; i < 17; i++) {
    const u = (i + 0.025) / 17,
      v = (i + 0.94) / 17;
    wall(
      out,
      'glass',
      [
        wallPoint(u, 0.37, 0.07),
        wallPoint(v, 0.37, 0.07),
        wallPoint(v, 3.7, 0.07),
        wallPoint(u, 3.7, 0.07),
      ],
      tint(glass, 1 + (i % 6) * 0.072),
    );
    wall(
      out,
      'metal',
      [
        wallPoint(v, 0.34, 0.1),
        wallPoint(v + 0.003, 0.34, 0.1),
        wallPoint(v + 0.003, 3.82, 0.1),
        wallPoint(v, 3.82, 0.1),
      ],
      pale,
    );
  }
  wall(
    out,
    'metal',
    [
      wallPoint(0, 2.35, 0.12),
      wallPoint(1, 2.35, 0.12),
      wallPoint(1, 2.48, 0.12),
      wallPoint(0, 2.48, 0.12),
    ],
    pale,
  );
  for (let i = 0; i < 3; i++) {
    box(
      out,
      'base',
      [-12 - i * 0.55, 0.29, 17.5 + i * 0.8],
      [17 + i * 0.45, 0.72 - i * 0.13, 21.1 + i * 0.65],
      tint(gray, 1.15 - i * 0.061),
    );
  }
}

function service(out, tier) {
  const core = [
    [-20.4, -11.9],
    [-8.1, -0.9],
  ];
  box(
    out,
    'concrete',
    [core[0][0], 0, core[0][1]],
    [core[1][0], 59.84, core[1][1]],
    tint(cream, 0.94),
  );
  box(out, 'concrete', [-20.66, 59.46, -12.2], [-7.9, 61, -0.65], pale);
  box(out, 'metal', [-19.2, 0.32, -12.03], [-16.83, 58.85, -11.92], tint(gray, 0.75));
  box(out, 'metal', [-15.26, 0.32, -12.05], [-12.91, 58.85, -11.91], tint(gray, 0.92));
  const rows = tier === 'master' ? 30 : tier === 'district' ? 15 : 7;
  for (let i = 0; i < rows; i++) {
    const y = 0.73 + (57 * i) / rows;
    box(
      out,
      'metal',
      [-19.32, y, -12.15],
      [-12.75, y + 0.23, -11.96],
      tint(steel, 0.94 + (i % 4) * 0.08),
    );
  }
  box(out, 'concrete', [-20.6, 48.12, -14.15], [-8, 51.93, 1.14], tint(cream, 0.87));
}
function pyramide(out, tier) {
  lobby(out, tier);
  body(out, tier);
  service(out, tier);
}
export const buildMaster = (out) => pyramide(out, 'master');
export const buildDistrict = (out) => pyramide(out, 'district');
export const buildSkyline = (out) => pyramide(out, 'skyline');
