import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.9 },
  brass: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.45 },
  glass: {
    slot: 'window',
    name: 'maicao-stained-glass',
    localRef: 'palette:#ffffff',
    roughness: 0.43,
  },
};

const C = {
  marble: rgb('dfd6c2'),
  band: rgb('e3dbcc'),
  upper: rgb('e8deca'),
  shade: rgb('c3b79e'),
  roof: rgb('d4c7a6'),
  amber: rgb('ad914c'),
  gold: rgb('c0a05a'),
  iron: rgb('424747'),
  recess: rgb('534941'),
  dark: rgb('344b57'),
  blue: rgb('416985'),
  teal: rgb('467d88'),
  royal: rgb('405675'),
  purple: rgb('757891'),
  paving: rgb('b4a18c'),
};
const F = facade(site.frame.origin, site.frame.axis);
const P = F.P;
const w = site.frame.width;
const podium = site.podium;
const yRoof = 9.82;
const spring = 6.05;
const archHalf = 2.29;
const archRise = 2.78;
const xz = ([x, , z]) => [x, z];
const front = [3.2, 8.12, 13.04, 17.96, 22.88];

function panel(out, slot, f, a, b, lo, hi, d, color) {
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), color);
}

function profile(out, slot, center, rings, sides, tint, options) {
  lathe(
    out,
    slot,
    center,
    rings.map(([y, r]) => [y, r, r]),
    sides,
    tint,
    options,
  );
}

function column(out, point, y, top, r, sides, detailed) {
  const rings = detailed
    ? [
        [y, r * 1.35],
        [y + 0.12, r * 1.35],
        [y + 0.25, r],
        [top - 0.32, r * 0.86],
        [top - 0.22, r * 1.07],
        [top - 0.1, r * 1.34],
        [top, r * 1.34],
      ]
    : [
        [y, r * 1.12],
        [top - 0.24, r * 0.87],
        [top, r * 1.29],
      ];
  profile(out, 'marble', point, rings, sides, C.marble, { capTop: false });
}

function rosette(out, f, u, y, r, d, level) {
  const n = [8, 12, 20, 28][level];
  const colors = [C.blue, C.royal, C.teal, C.blue, C.purple];
  const at = (i, radius, depth) => {
    const phi = (i / n) * 2 * Math.PI;
    return f.P(u + Math.cos(phi) * radius, y + Math.sin(phi) * radius, depth);
  };
  const center = f.P(u, y, d);
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    tri(out, 'glass', center, at(i, r, d), at(j, r, d), colors[Math.floor(i / 2) % colors.length]);
    if (level === 0) continue;
    quad4(
      out,
      'marble',
      at(i, r, d + 0.026),
      at(i, r + 0.12, d + 0.065),
      at(j, r + 0.12, d + 0.065),
      at(j, r, d + 0.026),
      C.band,
    );
  }
  if (level < 2) return;
  const tips = Array.from({ length: 8 }, (_, i) => at((i * n) / 8, r * 0.91, d + 0.043));
  for (const [i, p] of tips.entries()) {
    beam(out, 'iron', p, tips[(i + 3) % 8], 0.028, 0.029, C.dark);
  }
}

function arcade(out, level) {
  let edge = 0;
  for (const [i, u] of front.entries()) {
    const west = u - archHalf;
    panel(out, 'marble', F, edge, west, podium, yRoof, 0, C.marble);
    const steps = [2, 4, 7, 10][level];
    const head = pointedArch(archHalf, archRise, steps).map(([x, y]) => [x + u, y + spring]);
    for (let j = 1; j < head.length; j++) {
      const [a, y] = head[j - 1],
        [b, h] = head[j];
      quad4(out, 'marble', P(a, y), P(b, h), P(b, yRoof), P(a, yRoof), C.marble);
      quad4(out, 'marble', P(b, h), P(a, y), P(a, y, -2.32), P(b, h, -2.32), C.shade);
    }
    for (const [x, sign] of [
      [west, -1],
      [u + archHalf, 1],
    ]) {
      quad4(
        out,
        'marble',
        P(x, podium, -1.16 * sign - 1.16),
        P(x, podium, -1.16 + 1.16 * sign),
        P(x, spring, -1.16 + 1.16 * sign),
        P(x, spring, -1.16 * sign - 1.16),
        C.shade,
      );
    }
    edge = u + archHalf;
    rosette(out, F, u, 6.36, 1.14, -2.31, level);
    // The grilles and glass sit against the inner wall of the arcade.
    if (i === 2) {
      panel(out, 'glass', F, u - 1.06, u + 1.06, podium, 4.93, -2.295, C.recess);
      if (level >= 2) {
        fbox(out, 'iron', F, u - 0.037, u + 0.037, podium, 4.93, -2.295, -2.24, C.iron);
      }
    }
  }
  panel(out, 'marble', F, edge, w, podium, yRoof, 0, C.marble);
  panel(out, 'marble', F, 0, w, podium, yRoof, -2.34, C.shade);
  if (level === 0) return;
  for (const u of [0.68, 5.66, 10.58, 15.5, 20.42, 25.36]) {
    column(
      out,
      xz(P(u, 0, 0.16)),
      podium,
      spring + 0.14,
      0.265,
      [5, 8, 12, 16][level],
      level === 3,
    );
  }
}

function hall(out, level) {
  const ring = site.outline;
  extrude(out, 'stone', ring, site.streetGrade - 2.6, podium, C.paving);
  for (let i = 1; i < ring.length; i++) {
    const f = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const L = f.length;
    panel(out, 'marble', f, 0, L, podium, yRoof, 0, i === 2 ? C.band : C.marble);
    if (level >= 1) {
      for (let j = 1; j < 6; j++) {
        opening(out, f, (L * j) / 6, 3.8, 1.34, 3.22, {
          head: 'pointed',
          rise: 1.07,
          d: 0.031,
          glassSlot: 'glass',
          glass: j % 3 ? C.blue : C.teal,
          frameSlot: 'marble',
          frame: C.band,
          frameWidth: level >= 2 ? 0.114 : 0,
          mullions: level >= 2 ? 1 : 0,
        });
      }
    }
    if (level >= 2) fbox(out, 'marble', f, 0.027, L - 0.027, 3.15, 3.26, 0, 0.07, C.band);
  }
  extrude(out, 'marble', ring, yRoof, yRoof + 0.28, C.band);
  arcade(out, level);
  fbox(out, 'marble', F, -0.057, w + 0.057, 9.16, 9.38, 0, 0.13, C.upper);
  fbox(out, 'marble', F, -0.087, w + 0.087, 9.72, 10.105, -0.1, 0.21, C.upper);
  if (level < 2) return;
  for (let i = 1; i <= 30; i++) {
    const u = (i * w) / 31;
    const p = (a, b) => P(a, b, 0.016);
    quad4(
      out,
      'stone',
      p(u - 0.077, 9.526),
      p(u, 9.448),
      p(u + 0.077, 9.526),
      p(u, 9.604),
      C.shade,
    );
  }
}

function crescent(out, point, y, radius, level) {
  const f = facade(point, F.along);
  const n = level >= 2 ? 16 : 8;
  const frontDepth = 0.029;
  const curve = (i, inner, depth) => {
    const t = i / n;
    const a = ((155 + 230 * t) * Math.PI) / 180;
    const r = radius * (1 - (inner ? 0.45 * Math.sin(Math.PI * t) : 0));
    return f.P(r * Math.cos(a), y + r * Math.sin(a), depth);
  };
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    for (const d of [frontDepth, -frontDepth]) {
      const a = curve(i, false, d),
        b = curve(j, false, d),
        c = curve(j, true, d),
        e = curve(i, true, d);
      if (i === 0 || j === n) {
        const points = i === 0 ? [a, b, c] : [a, b, e];
        tri(out, 'brass', ...(d > 0 ? points : points.reverse()), C.gold);
      } else {
        const points = [a, b, c, e];
        quad4(out, 'brass', ...(d > 0 ? points : points.reverse()), C.gold);
      }
    }
    if (level === 0) continue;
    quad4(
      out,
      'brass',
      curve(i, false, -frontDepth),
      curve(j, false, -frontDepth),
      curve(j, false, frontDepth),
      curve(i, false, frontDepth),
      C.amber,
    );
    quad4(
      out,
      'brass',
      curve(j, true, -frontDepth),
      curve(i, true, -frontDepth),
      curve(i, true, frontDepth),
      curve(j, true, frontDepth),
      C.amber,
    );
  }
}

function dome(out, level) {
  const { center, radius, spring: y, rise } = site.dome;
  const sides = [12, 20, 30, 44][level];
  const n = [4, 6, 10, 16][level];
  profile(
    out,
    'marble',
    center,
    [
      [yRoof, radius - 0.16],
      [y - 0.23, radius + 0.045],
      [y, radius],
    ],
    sides,
    C.band,
  );
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const a = ((i / n) * Math.PI) / 2;
    return [y + rise * Math.sin(a), radius * Math.cos(a)];
  });
  profile(out, 'roof', center, rings, sides, C.roof);
  const peak = y + rise;
  const finial = [
    [0, 0.42],
    [0.27, 0.24],
    [0.35, 0.12],
    [0.44, 0.24],
    [0.7, 0.235],
    [0.78, 0.115],
    [0.91, 0.117],
    [1.03, 0.17],
    [1.18, 0.12],
    [1.26, 0.065],
    [1.39, 0.08],
    [1.57, 0.079],
  ];
  profile(
    out,
    'brass',
    center,
    (level === 0 ? [finial[0], finial[4], finial.at(-1)] : finial).map(([dy, r]) => [peak + dy, r]),
    level >= 2 ? 12 : 6,
    C.gold,
  );
  crescent(out, center, peak + 1.82, 0.39, level);
}

function minaret(out, level) {
  const { center, u, depth, top, balconyHeights: tiers } = site.tower;
  const sides = [7, 12, 18, 26][level];
  profile(
    out,
    'marble',
    center,
    [
      [yRoof, 1.32],
      [12.84, 1.27],
      [16.42, 1.12],
      [21.07, 0.99],
      [25.33, 0.77],
      [top - 1.55, 0.68],
    ],
    sides,
    C.marble,
  );
  for (const [i, y] of tiers.entries()) {
    const r = [2.35, 1.95, 1.57][i];
    const q = [1.21, 1.06, 0.92][i];
    if (level === 0) {
      profile(
        out,
        'marble',
        center,
        [
          [y - 1.35, q],
          [y - 0.23, r],
          [y + 0.71, r],
        ],
        sides,
        C.band,
      );
      continue;
    }
    const bases =
      level < 2
        ? [
            [y - 1.13, q],
            [y - 0.47, r * 0.9],
            [y - 0.23, r],
          ]
        : [
            [y - 1.41, q],
            [y - 1.26, q * 1.14],
            [y - 1.08, q * 1.15],
            [y - 1.0, q * 1.35],
            [y - 0.83, q * 1.36],
            [y - 0.74, r * 0.86],
            [y - 0.57, r * 0.88],
            [y - 0.49, r * 0.96],
            [y - 0.3, r],
            [y - 0.24, r * 0.98],
          ];
    profile(
      out,
      'marble',
      center,
      [...bases, [y, r], [y + 0.67, r - 0.02], [y + 0.71, r + 0.02]],
      sides,
      C.band,
      { capTop: false },
    );
    profile(
      out,
      'marble',
      center,
      [
        [y + 0.71, r + 0.02],
        [y + 0.71, r - 0.17],
        [y + 0.075, r - 0.17],
        [y + 0.075, q - 0.055],
      ],
      sides,
      C.shade,
      { capTop: false },
    );
    if (i === 0) {
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3,
          b = ((j + 1) * Math.PI) / 3;
        const point = (angle) => [
          center[0] + r * 0.84 * Math.cos(angle),
          center[1] + r * 0.84 * Math.sin(angle),
        ];
        const p = point(a),
          q = point(b);
        column(out, p, yRoof, y - 1.7, 0.185, level >= 2 ? 12 : 5, level === 3);
        const f = wallFace(p, q),
          L = f.length;
        const arch = pointedArch(L * 0.5, 0.94, level >= 2 ? 5 : 2);
        for (let k = 1; k < arch.length; k++) {
          const [x, h] = arch[k - 1],
            [v, g] = arch[k];
          quad4(
            out,
            'marble',
            f.P(x + L * 0.5, y - 1.73 + h),
            f.P(v + L * 0.5, y - 1.73 + g),
            f.P(v + L * 0.5, y - 0.42),
            f.P(x + L * 0.5, y - 0.42),
            C.marble,
          );
        }
      }
    }
    if (level < 2) continue;
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3,
        f = facade(
          [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)],
          [Math.sin(a), -Math.cos(a)],
        );
      fbox(out, 'marble', f, -0.12, 0.12, y - 0.48, y + 0.74, -0.11, 0.13, C.upper);
      panel(out, 'glass', f, -0.05, 0.05, y + 0.18, y + 0.33, 0.013, C.dark);
    }
  }
  const cap = [
    [top - 1.57, 0.695],
    [top - 1.44, 0.81],
    [top - 1.28, 0.86],
    [top - 1.11, 0.76],
    [top - 0.98, 0.47],
    [top - 0.88, 0.14],
    [top - 0.76, 0.058],
    [top - 0.64, 0.11],
    [top - 0.4, 0.05],
  ];
  profile(
    out,
    'brass',
    center,
    level === 0 ? [cap[0], cap[2], cap[5], cap.at(-1)] : cap,
    sides,
    C.gold,
  );
  crescent(out, xz(P(u, 0, depth)), top - 0.305 * Math.sin((25 * Math.PI) / 180), 0.305, level);
}

function stairAndGate(out, level) {
  const center = front[2],
    edge = center - 2.58,
    end = center + 2.58;
  const y = site.streetGrade;
  const steps = [3, 7, 13, 15][level];
  for (let i = 0; i < steps; i++) {
    const low = y + (i / steps) * (podium - y),
      high = y + ((i + 1) / steps) * (podium - y);
    fbox(out, 'stone', F, edge, end, low - 0.1, high, -0.13, 5.61 - (i * 5.62) / steps, C.paving);
  }
  if (level === 0) return;
  for (const u of [edge - 0.25, end + 0.25]) {
    fbox(out, 'marble', F, u - 0.24, u + 0.24, y - 0.3, y + 1.95, 6.69, 7.21, C.band);
    fbox(out, 'marble', F, u - 0.29, u + 0.29, y + 1.95, y + 2.05, 6.62, 7.28, C.upper);
    profile(
      out,
      'marble',
      xz(P(u, 0, 7)),
      [
        [y + 2.05, 0.08],
        [y + 2.16, 0.15],
        [y + 2.26, 0],
      ],
      level >= 2 ? 12 : 6,
      C.marble,
    );
    if (level >= 1) {
      const a = P(u, y + 1.03, 5.66),
        b = P(u, podium + 1.03, 0.05);
      beam(out, 'marble', a, b, 0.135, 0.25, C.band);
    }
  }
  for (const [a, b] of [
    [0.52, edge - 0.49],
    [edge - 0.012, center],
    [center + 0.016, end + 0.012],
    [end + 0.49, w - 0.52],
  ]) {
    const side = b - a > 4.5;
    const base = y + (side ? 0.48 : 0.045),
      h = y + (side ? 1.51 : 1.82),
      d = 6.96;
    if (side) fbox(out, 'stone', F, a, b, y - 0.9, base, d - 0.19, d + 0.19, C.band);
    for (const k of [base + 0.03, h - 0.03])
      fbox(out, 'iron', F, a, b, k - 0.032, k + 0.032, d - 0.04, d + 0.04, C.iron);
    const n = Math.ceil((b - a) / [1.24, 0.65, 0.34, 0.215][level]);
    for (let j = 0; j <= n; j++) {
      const u = a + ((b - a) * j) / n;
      if (level < 2) panel(out, 'iron', F, u - 0.025, u + 0.025, base, h, d, C.iron);
      else fbox(out, 'iron', F, u - 0.024, u + 0.024, base, h, d - 0.026, d + 0.026, C.iron);
    }
    if (level >= 2) {
      const m = (a + b) * 0.5,
        k = (base + h) * 0.5,
        r = Math.min(0.56, (b - a) * 0.25);
      const points = [
        [m - r, k],
        [m - r * 0.6, k + r * 0.55],
        [m + r * 0.6, k + r * 0.55],
        [m + r, k],
        [m + r * 0.6, k - r * 0.55],
        [m - r * 0.6, k - r * 0.55],
      ];
      for (const [i, [u, v]] of points.entries()) {
        const [x, z] = points[(i + 1) % points.length];
        beam(out, 'brass', P(u, v, d + 0.062), P(x, z, d + 0.062), 0.028, 0.028, C.gold);
      }
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  hall(out, level);
  minaret(out, level);
  dome(out, level);
  stairAndGate(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
