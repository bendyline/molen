import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe as loft,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  carving: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.95 },
  lead: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#deddd8', roughness: 0.67 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
};
const C = {
  gold: rgb('c7b092'),
  honey: rgb('ccb79b'),
  darkStone: rgb('ac9071'),
  gray: rgb('aeaaa0'),
  grayLight: rgb('c1bbae'),
  cut: rgb('c7b498'),
  cream: rgb('d2bd9a'),
  tile: rgb('a7674d'),
  tileLight: rgb('b17554'),
  lead: rgb('666767'),
  timber: rgb('6e4a37'),
  shade: rgb('473a30'),
  glass: rgb('555755'),

  bronze: rgb('4c493e'),
};

const {
  axes: { u, v },
  plan,
  porticoPart,
} = site;
const world = ([x, y, z]) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const foundation = -4.6;
const arcadeFloor = 1.77;
const arcadeSpring = 6.43;
const arcadeWidth = 3.08;
const arcadeOuter = porticoPart[2][1];
const arcadeWest = porticoPart[2][0];
const arcadeEast = porticoPart[4][0];
const columns = 9;
const arcadeSpan = (arcadeEast - arcadeWest) / columns;
const naveNorth = plan[15][1];
const naveSouth = plan[13][1];
const west = plan[14][0];
const westEnd = -23.14;

const crossingWest = 7.2;
const naveEast = 17.95;
const northFront = plan[17][1];
const eastAxis = -1.07;
const archSteps = [3, 4, 9, 16];

function lathe(out, slot, center, profile, color, { sides }) {
  return loft(
    out,
    slot,
    center,
    profile.map(([r, y]) => [y, r, r]),
    sides,
    color,
    { capBottom: true },
  );
}
function between(p, q, t) {
  return p.map((x, i) => x + (q[i] - x) * t);
}
function tint(color, seed, strength = 0.039) {
  const f = 1 + strength * ((Math.imul(seed + 1, 0x6ebed9d) >>> 16) / 32768 - 1);
  return color.map((x) => f * x);
}
function topQuad(out, slot, a, b, c, d, color) {
  const positive = (b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0]);
  quad4(out, slot, a, positive ? d : b, c, positive ? b : d, color);
}
function topTriangle(out, slot, a, b, c, color) {
  const positive = (b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0]);
  tri(out, slot, a, positive ? c : b, positive ? b : c, color);
}
function sheet(out, F, a, b, y0, y1, d, slot, color) {
  if (b <= a + 0.002 || y1 <= y0 + 0.002) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
function cornice(out, F, y, depth, tier, color = C.cut) {
  if (!tier) return;
  fbox(out, 'carving', F, 0, F.length, y - 0.16, y, -0.12, depth, color);
  if (tier < 2 || F.length < 1.1) return;
  const n = Math.floor(F.length / (tier === 2 ? 1.63 : 0.94));
  for (let j = 0; j < n; j++) {
    const s = (F.length * (j + 0.5)) / n;
    fbox(
      out,
      'carving',
      F,
      s - 0.095,
      s + 0.095,
      y - 0.39,
      y - 0.14,
      -0.01,
      depth - 0.025,
      tint(color, j, 0.07),
    );
  }
}
function wallArch(out, F, span0, span1, center, half, y0, spring, y1, depth, tier, opts = {}) {
  const {
    pointed,
    rise,
    archWidth = 0.18,
    ring = true,
    backdrop,
    slot = 'timber',
    stone = C.gold,
    cut = C.cut,
  } = opts;
  const shape = pointed
    ? pointedArch(half, rise, Math.max(3, Math.floor(archSteps[tier] / 2)))
    : roundArch(half, archSteps[tier]);
  const P = ([a, b], d) => F.P(center + a, spring + b, d);
  const left = center - half,
    right = center + half;
  for (const d of tier ? [0, -depth] : [0]) {
    if (d === -depth && !depth) continue;
    const strip = (a, b) =>
      d < 0
        ? quad4(out, 'stone', F.P(b, y0, d), F.P(a, y0, d), F.P(a, y1, d), F.P(b, y1, d), stone)
        : sheet(out, F, a, b, y0, y1, d, 'stone', stone);
    if (left - span0 > 0.001) strip(span0, left);
    if (span1 - right > 0.001) strip(right, span1);
    for (let i = 1; i < shape.length; i++) {
      const a = shape[i - 1],
        b = shape[i],
        A = F.P(center + a[0], y1, d),
        B = F.P(center + b[0], y1, d);
      quad4(out, 'stone', ...(d < 0 ? [P(b, d), P(a, d), A, B] : [P(a, d), P(b, d), B, A]), stone);
    }
  }
  if (depth) {
    const jamb = (a, b, reverse) => {
      const q = [F.P(a, y0, 0), F.P(a, b, 0), F.P(a, b, -depth), F.P(a, y0, -depth)];
      quad4(out, 'carving', ...(reverse ? q.reverse() : q), cut);
    };
    jamb(left, spring, true);
    jamb(right, spring, false);
  }
  for (let i = 1; i < shape.length; i++) {
    const a = shape[i - 1],
      b = shape[i];
    if (depth) quad4(out, 'carving', P(a, 0), P(a, -depth), P(b, -depth), P(b, 0), tint(cut, i));
    if (ring && tier) {
      const outer = (p) => [
        p[0] * (1 + archWidth / half),
        p[1] + (archWidth * p[1]) / (rise ?? half),
      ];
      quad4(
        out,
        'carving',
        P(a, 0.026),
        P(b, 0.026),
        P(outer(b), 0.026),
        P(outer(a), 0.026),
        tint(cut, i, 0.06),
      );
    }
  }
  if (backdrop) {
    const d = -depth - 0.025;
    sheet(out, F, left, right, y0, spring, d, slot, backdrop);
    fan(
      out,
      slot,
      shape.map((p) => P(p, d)),
      backdrop,
    );
  }
}
function pier(out, x, z, y0, y1, r, tier, color = C.cut) {
  if (tier < 2) {
    abox(out, 'carving', [x - r, y0, z - r], [x + r, y1, z + r], color, { bottom: false });
    return;
  }
  if (tier === 2) {
    lathe(
      out,
      'carving',
      [x, z],
      [
        [r * 1.39, y0],
        [r, y0 + 0.25],
        [r, y1 - 0.31],
        [r * 1.36, y1],
      ],
      color,
      { sides: 6 },
    );
    return;
  }
  lathe(
    out,
    'carving',
    [x, z],
    [
      [r * 1.47, y0],
      [r * 1.47, y0 + 0.15],
      [r * 1.16, y0 + 0.28],
      [r, y0 + 0.34],
      [r * 0.97, y1 - 0.39],
      [r * 1.18, y1 - 0.33],
      [r * 1.38, y1 - 0.15],
      [r * 1.38, y1],
    ],
    color,
    { sides: tier === 3 ? 12 : 8 },
  );
}
function bevelRoof(
  out,
  x0,
  x1,
  z0,
  z1,
  eave,
  ridge,
  tier,
  style = 'gable',
  slot = 'tile',
  color = C.tile,
) {
  const d = 0.2,
    a = x0 - d,
    b = x1 + d,
    c = z0 - d,
    d2 = z1 + d,
    m = (z0 + z1) / 2;
  const hip = style === 'hip' ? Math.min((x1 - x0) * 0.26, (z1 - z0) * 0.3) : 0;
  const L = [a + hip, ridge, m],
    R = [b - hip, ridge, m],
    A = [a, eave, c],
    B = [b, eave, c],
    D = [a, eave, d2],
    E = [b, eave, d2];
  topQuad(out, slot, A, B, R, L, color);
  topQuad(out, slot, D, E, R, L, tint(color, 13, 0.11));
  if (hip) {
    topTriangle(out, slot, D, A, L, tint(color, 18, 0.1));
    topTriangle(out, slot, B, E, R, tint(color, 6, 0.1));
  } else {
    tri(out, 'stone', [a, eave, d2], L, [a, eave, c], C.gold);
    tri(out, 'stone', [b, eave, c], R, [b, eave, d2], C.gold);
  }
  if (tier >= 2 && slot === 'tile') roofBars(out, A, B, L, R, tier);
  if (tier >= 2 && slot === 'tile') roofBars(out, D, E, L, R, tier);
  if (tier >= 1) beam(out, slot, L, R, 0.15, 0.15, color);
}
function roofBars(out, A, B, L, R, tier) {
  const n = Math.floor(Math.hypot(B[0] - A[0], B[2] - A[2]) / (tier === 3 ? 0.55 : 1.55));
  const dim = tier === 3 ? 0.068 : 0.09;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n,
      a = between(A, B, f),
      b = between(L, R, f);
    a[1] += 0.03;
    b[1] += 0.03;
    beam(out, 'tile', a, b, dim, dim, tint(C.tileLight, i, 0.16));
  }
}
function greyFooting(out, a, b, y, tier) {
  const F = wallFace(a, b);
  if (F.length < 0.15) return;
  fbox(out, 'granite', F, 0, F.length, foundation, y, -0.13, 0.012, C.gray);
  if (tier >= 1)
    fbox(out, 'carving', F, 0, F.length, y - 0.17, y + 0.036, -0.02, 0.08, C.grayLight);
}
function blind(out, F, u, y, w, h, tier, color = C.darkStone) {
  if (tier < 3) {
    const half = w / 2,
      spring = y + h - half,
      d = 0.025;
    const a = roundArch(half, tier === 2 ? 5 : 3);
    const ring = [
      [half, y],
      ...a
        .slice()
        .reverse()
        .map(([x, z]) => [x, spring + z]),
      [-half, y],
    ];
    fan(
      out,
      'glass',
      ring.map(([x, z]) => F.P(u + x, z, d)),
      color,
    );
    const path = [[-half, y], ...a.map(([x, z]) => [x, spring + z]), [half, y]];
    for (let i = 1; i < path.length; i++) {
      const [x, y0] = path[i - 1],
        [z, y1] = path[i],
        l = Math.hypot(z - x, y1 - y0),
        vx = (-(y1 - y0) * 0.105) / l,
        vy = ((z - x) * 0.105) / l;
      quad4(
        out,
        'carving',
        F.P(u + x, y0, 0.063),
        F.P(u + z, y1, 0.063),
        F.P(u + z + vx, y1 + vy, 0.063),
        F.P(u + x + vx, y0 + vy, 0.063),
        C.cut,
      );
    }
    return;
  }
  opening(out, F, u, y, w, h, {
    head: 'round',
    d: 0.024,
    steps: archSteps[tier],
    frameSlot: 'carving',
    glassSlot: 'glass',
    frame: C.cut,
    glass: color,
    reveal: 0.13,
    frameWidth: 0.12,
  });
}
function narthex(out, tier) {
  const n = -6.7,
    s = 2.61,
    m = (n + s) / 2,
    floor = 0.24,
    deck = 16.1;
  const front = wallFace([west, n], [west, s]);
  wallArch(out, front, 0, front.length, front.length / 2, 3.56, floor, 6.52, 13.7, 0.62, tier, {
    pointed: true,
    rise: 4.25,
    archWidth: 0.23,
    cut: C.cream,
    stone: C.honey,
  });
  const door = wallFace([west + 5.1, n], [west + 5.1, s]);
  wallArch(out, door, 0, door.length, door.length / 2, 2.82, floor, 4.95, 11.0, 0.42, tier, {
    archWidth: 0.45,
    backdrop: C.honey,
    slot: 'timber',
    cut: C.cream,
  });
  abox(out, 'stone', [west, 13.69, n], [westEnd + 0.15, deck, s], C.gold, { bottom: false });
  abox(
    out,
    'granite',
    [west + 0.16, foundation, n + 0.16],
    [westEnd + 0.2, floor, s - 0.16],
    C.gray,
  );
  for (let j = 0; j < 6; j++) {
    const x = west - 0.18 - j * 0.34,
      y = floor - j * 0.177;
    abox(
      out,
      'granite',
      [x - 0.35, foundation, m - 2.89 - j * 0.14],
      [x + 0.04, y, m + 2.89 + j * 0.14],
      C.grayLight,
      { bottom: false },
    );
  }
  if (tier >= 1) {
    const F = front;
    for (const [q, r] of [
      [2.47, 0.78],
      [4.67, 0.69],
      [6.77, 0.78],
    ])
      blind(out, F, q, 14.0, r, 1.57, tier, C.darkStone);
    cornice(out, front, 16.15, 0.17, tier);
    const turn = wallFace([west + 5.0, n], [west + 5.0, s]);
    for (const q of [-1, 1]) {
      const a = turn.length / 2 + q * 0.96;
      opening(out, door, door.length / 2 + q * 0.98, 0.26, 1.86, 4.16, {
        head: 'round',
        frameSlot: 'carving',
        glassSlot: 'timber',
        glass: C.timber,
        frame: C.cream,
        d: 0.065,
        steps: archSteps[tier],
        mullions: 0,
      });
      if (tier >= 2) {
        for (let j = 0; j < 5; j++) {
          fbox(
            out,
            'timber',
            door,
            a - 0.86,
            a + 0.86,
            0.55 + j * 0.54,
            0.64 + j * 0.54,
            0.067,
            0.098,
            tint(C.timber, j, 0.13),
          );
        }
      }
    }
    fbox(
      out,
      'carving',
      door,
      door.length / 2 - 0.16,
      door.length / 2 + 0.16,
      0.23,
      4.68,
      0.045,
      0.37,
      C.cream,
    );
  }
  if (tier >= 2) {
    for (let j = 0; j < 3; j++) {
      const rr = 2.66 + j * 0.23,
        sh = roundArch(rr, archSteps[tier]),
        z = door.length / 2;
      for (let i = 1; i < sh.length; i++) {
        const a = sh[i - 1],
          b = sh[i];
        beam(
          out,
          'carving',
          door.P(z + a[0], 4.63 + a[1], 0.19 + j * 0.087),
          door.P(z + b[0], 4.63 + b[1], 0.19 + j * 0.087),
          0.11,
          0.1,
          tint(C.cream, i + j, 0.12),
        );
      }
    }
    for (const off of [-3.22, 3.22, -2.91, 2.91]) {
      const t = door.P(door.length / 2 + off, 0.0, 0.23);
      pier(out, t[0], t[2], 0.24, 4.68, 0.12, tier, C.cream);
    }
  }
}
function westTowers(out, tier) {
  for (const [north, a, b, y0] of [
    [true, naveNorth, -6.7, 17.05],
    [false, 2.61, naveSouth, 15.97],
  ]) {
    abox(out, 'stone', [west, foundation, a], [westEnd, y0, b], north ? C.honey : C.gold, {
      bottom: false,
    });
    const faces = [
      wallFace([west, a], [west, b]),
      wallFace([westEnd, a], [west, a]),
      wallFace([westEnd, b], [westEnd, a]),
      wallFace([west, b], [westEnd, b]),
    ];
    for (const F of faces) {
      if (tier >= 1) {
        for (const f of [0.245, 0.5, 0.755])
          blind(out, F, F.length * f, 11.5, 0.99, 3.65, tier, C.darkStone);
        cornice(out, F, y0, 0.22, tier);
        fbox(out, 'carving', F, 0, F.length, 10.72, 10.92, -0.01, 0.21, C.cut);
      }
      if (tier >= 2 && F.length > 4.0) {
        for (const r of [0.12, 0.88])
          fbox(
            out,
            'carving',
            F,
            F.length * r - 0.18,
            F.length * r + 0.18,
            2.6,
            10.79,
            -0.02,
            0.13,
            C.cut,
          );
      }
    }
    if (!north) {
      bevelRoof(out, west, westEnd, a, b, y0, 18.35, tier, 'hip', 'tile', C.tileLight);
      continue;
    }
    const mx = (west + westEnd) / 2,
      mz = (a + b) / 2,
      e = 22.5,
      peak = 26.08;
    for (const q of faces) {
      const step = q.length / 3,
        cap = 21.95;
      for (let j = 0; j < 3; j++) {
        if (!tier && j !== 1) {
          sheet(out, q, step * j, step * (j + 1), 18.15, cap, 0, 'stone', C.honey);
          continue;
        }
        const c = step * (j + 0.5),
          r = j === 1 ? 0.63 : 0.44;
        wallArch(
          out,
          q,
          step * j,
          step * (j + 1),
          c,
          r,
          18.15,
          j === 1 ? 20.65 : 19.96,
          cap,
          0.35,
          tier,
          { pointed: true, rise: j === 1 ? 0.92 : 0.61, archWidth: 0.115, cut: C.cream },
        );
      }
      sheet(out, q, 0, q.length, y0, 18.15, 0, 'stone', C.honey);
      sheet(out, q, 0, q.length, cap, e, 0, 'stone', C.honey);
      tri(out, 'stone', q.P(0, e), q.P(q.length, e), q.P(q.length / 2, peak), C.honey);
      if (tier >= 2)
        for (let j = 0; j < 9; j++)
          for (const sign of [-1, 1]) {
            const u = q.length / 2 + (sign * q.length * 0.5 * (j + 0.5)) / 9,
              y = peak - ((peak - e) * (j + 0.5)) / 9;
            fbox(
              out,
              'carving',
              q,
              u - 0.095,
              u + 0.095,
              y - 0.04,
              y + 0.215,
              -0.16,
              0.16,
              tint(C.cream, j, 0.11),
            );
          }
    }
    const wa = west - 0.15,
      ea = westEnd + 0.15,
      na = a - 0.14,
      sa = b + 0.14;
    const corners = [
      [wa, e, na],
      [ea, e, na],
      [ea, e, sa],
      [wa, e, sa],
    ];
    const ridges = [
      [mx, peak, na],
      [ea, peak, mz],
      [mx, peak, sa],
      [wa, peak, mz],
    ];
    for (let k = 0; k < 4; k++) {
      topTriangle(
        out,
        'lead',
        corners[k],
        ridges[(k + 3) % 4],
        [mx, peak, mz],
        tint(C.lead, k, 0.06),
      );
      topTriangle(out, 'lead', corners[k], ridges[k], [mx, peak, mz], tint(C.lead, k + 3, 0.06));
    }
    if (tier >= 1) {
      for (const [i, r] of [
        [-1, 0.34],
        [0, 0.51],
        [1, 0.34],
      ]) {
        lathe(
          out,
          'bell',
          [mx, mz + i * 1.65],
          [
            [r, 19.44],
            [r * 0.99, 19.58],
            [r * 0.65, 19.89],
            [r * 0.54, 20.56],
            [r * 0.31, 20.67],
          ],
          C.bronze,
          { sides: tier === 3 ? 14 : 8 },
        );
        if (tier >= 2)
          beam(
            out,
            'timber',
            [mx - 1.25, 20.72, mz + i * 1.65],
            [mx + 1.25, 20.72, mz + i * 1.65],
            0.16,
            0.18,
            C.timber,
          );
      }
    }
  }
  narthex(out, tier);
}
function naveAndCrossing(out, tier) {
  const a = westEnd + 0.01,
    b = naveEast;
  const y = 15.58,
    slitLo = 12.5;
  abox(out, 'stone', [a, foundation, naveNorth], [1.66, 11.62, naveSouth], C.gold, {
    bottom: false,
  });
  abox(out, 'stone', [1.62, foundation, naveNorth], [22.416, 11.62, naveSouth], C.honey, {
    bottom: false,
  });
  const side1 = wallFace([a, naveSouth], [1.6, naveSouth]),
    side2 = wallFace([1.59, naveNorth], [a, naveNorth]);
  for (const F of [side1, side2]) {
    if (tier >= 1)
      for (let i = 0; i < 5; i++) {
        const q = (F.length * (i + 0.47)) / 5;
        blind(out, F, q, 6.65, 0.84, 3.02, tier, C.glass);
        if (tier >= 2 && i < 4)
          fbox(out, 'stone', F, q + 1.78, q + 2.15, 1.59, 10.62, 0, 0.32, C.cut);
      }
    cornice(out, F, 11.67, 0.11, tier);
  }
  const ns = -5.77,
    ss = 3.39;
  abox(out, 'stone', [a, 11.62, ns], [b, y, ss], C.honey, { bottom: false });
  for (const F of [wallFace([b, ns], [a, ns]), wallFace([a, ss], [b, ss])]) {
    if (tier >= 1)
      for (let i = 0; i < 9; i++) {
        const q = (F.length * (i + 0.52)) / 9;
        blind(out, F, q, slitLo, 0.93, 2.47, tier, C.glass);
        if (tier >= 2) fbox(out, 'carving', F, q + 1.3, q + 1.49, 12.3, 15.46, 0, 0.12, C.cut);
      }
    cornice(out, F, y + 0.05, 0.14, tier);
  }
  bevelRoof(out, a, b, ns, ss, y, 18.63, tier);
  for (const [e, h, q] of [
    [naveNorth, ns, -1],
    [naveSouth, ss, 1],
  ]) {
    const A = [a, 11.71, e + q * 0.16],
      B = [1.74, 11.71, e + q * 0.16],
      L = [a, 13.44, h],
      R = [1.74, 13.44, h];
    topQuad(out, 'tile', A, B, R, L, C.tileLight);
    if (tier >= 2) roofBars(out, A, B, L, R, tier);
  }
  const transeptEast = 22.416,
    crossN = -5.53,
    crossS = 4.35;
  for (const [x, z, w, d, roof, peak] of [
    [1.62, northFront, 20.796, 17.88, 14.63, 18.36],
    [6.874, 4.34, 14.96, 14.01, 12.79, 15.97],
  ]) {
    const footprint =
      z < 0
        ? [...plan.slice(16, 38), [22.416, z + d], [x, z + d]]
        : [...plan.slice(0, 11), [x, z], [x + w, z]];
    extrude(out, 'stone', footprint, foundation, roof, C.honey, { top: false });
    const F = z < 0 ? wallFace([x + w, z], [x, z]) : wallFace([x, z + d], [x + w, z + d]);
    if (tier >= 1) {
      blind(out, F, F.length * 0.54, 7.3, 1.25, 5.4, tier, C.glass);
      cornice(out, F, roof - 0.04, 0.13, tier);
    }
    if (tier >= 2)
      for (const q of [0.12, 0.5, 0.86]) {
        const p = q * F.length;
        fbox(out, 'stone', F, p - 0.4, p + 0.4, foundation, roof - 0.25, -0.14, 0.33, C.gold);
      }
    gableRoof(
      out,
      'tile',
      [x + w * 0.5, z - 0.13],
      [x + w * 0.5, z + d + 0.13],
      w + 0.06,
      roof,
      peak,
      C.tile,
      { overhang: 0.19, endSlot: 'stone', endColor: C.gold },
    );
  }
  const box = [
    [crossingWest, crossN],
    [transeptEast, crossN],
    [transeptEast, crossS],
    [crossingWest, crossS],
  ];
  extrude(out, 'stone', box, 12.7, 21.43, C.gold, { top: false });
  for (const F of outwardRing(box).map((q, i, a) => wallFace(q, a[(i + 1) % a.length]))) {
    if (tier >= 1) {
      if (tier === 1) blind(out, F, F.length / 2, 17.8, 1.37, 3.01, tier, C.glass);
      else
        opening(out, F, F.length / 2, 17.8, 1.37, 3.01, {
          head: 'pointed',
          frameSlot: 'carving',
          glassSlot: 'glass',
          glass: C.glass,
          frame: C.cream,
          d: 0.034,
          steps: archSteps[tier],
        });
      cornice(out, F, 21.48, 0.21, tier);
    }
  }
  bevelRoof(out, crossingWest, transeptEast, crossN, crossS, 21.47, 23.32, tier, 'hip');
}
function apses(out, tier) {
  const sections = [
    { rim: [...plan.slice(37, 43), [22.416, -6.495]], base: 12.49, center: [22.56, -8.57] },
    {
      rim: [[22.416, -6.495], ...plan.slice(42, 49), [22.416, 4.258]],
      base: 16.47,
      center: [23.46, eastAxis],
    },
    { rim: [[22.416, 4.258], ...plan.slice(48), plan[0]], base: 12.69, center: [22.48, 6.82] },
  ];
  for (const { rim, base, center } of sections) {
    const ring = outwardRing(rim);
    extrude(out, 'stone', ring, foundation, base, C.honey, { top: false });
    const easterly = ring
      .map((a, i) => [a, ring[(i + 1) % ring.length]])
      .filter(
        ([a, b]) =>
          Math.min(a[0], b[0]) > 21.7 &&
          Math.max(a[0], b[0]) > 24 &&
          Math.hypot(a[0] - b[0], a[1] - b[1]) < 6.45,
      );
    for (const [i, [a, b]] of easterly.entries()) {
      const F = wallFace(a, b),
        r = F.length;
      cornice(out, F, base - 0.1, 0.14, tier, C.cream);
      if (tier >= 2)
        fbox(out, 'carving', F, 0, r, base * 0.59 - 0.07, base * 0.59 + 0.04, -0.025, 0.07, C.cut);
      if (tier >= 1 && i % 2 === 0 && r > 1.7) {
        blind(out, F, r / 2, base * 0.63, Math.min(r * 0.61, 0.9), base * 0.24, tier, C.glass);
        if (tier >= 2) blind(out, F, r / 2, base * 0.125, 0.39, 1.33, tier, C.shade);
      }
      if (tier >= 2) {
        const [x, , z] = F.P(0.05, 0, 0.145);
        pier(out, x, z, Math.max(-0.72, base * 0.6), base - 0.26, 0.146, tier, C.cut);
      }
    }
    for (let j = 0; j < ring.length; j++) {
      const p = ring[j],
        q = ring[(j + 1) % ring.length];
      topTriangle(
        out,
        'tile',
        [p[0], base, p[1]],
        [q[0], base, q[1]],
        [center[0], base + 1.52, center[1]],
        tint(C.tile, j, 0.132),
      );
    }
  }
  if (tier >= 1) {
    for (const [a, b] of [
      [plan[15], plan[14]],
      [plan[12], plan[13]],
      [plan[36], plan[37]],
      [plan[0], plan[50]],
    ]) {
      greyFooting(out, a, b, 0.53, tier);
    }
  }
}
function gallery(out, tier) {
  const back = 9.92;
  const front = wallFace([arcadeWest, arcadeOuter], [arcadeEast, arcadeOuter]);
  const floor = arcadeFloor,
    top = 8.03,
    depth = 0.53;
  extrude(out, 'granite', porticoPart, foundation, floor, C.grayLight, { top: false });
  const floorTriangles = earcut(porticoPart.flat());
  for (let i = 0; i < floorTriangles.length; i += 3) {
    const [a, b, c] = floorTriangles
      .slice(i, i + 3)
      .map((j) => [porticoPart[j][0], floor, porticoPart[j][1]]);
    topTriangle(out, 'granite', a, b, c, C.grayLight);
  }
  for (let i = 0; i < columns; i++) {
    const s = i * arcadeSpan,
      e = (i + 1) * arcadeSpan,
      m = (s + e) / 2,
      r = arcadeWidth / 2;
    wallArch(out, front, s, e, m, r, floor, arcadeSpring, top, depth, tier, {
      cut: C.grayLight,
      stone: C.cut,
      archWidth: 0.117,
    });
    if (tier >= 1 && i < columns - 1) {
      const x = arcadeWest + e;
      for (const q of [-0.105, 0.105]) {
        pier(out, x + q, arcadeOuter + 0.01, floor, arcadeSpring + 0.02, 0.115, tier, C.grayLight);
        if (tier >= 2)
          pier(
            out,
            x + q,
            arcadeOuter - depth - 0.015,
            floor,
            arcadeSpring + 0.02,
            0.112,
            tier,
            C.grayLight,
          );
      }
    }
    if (tier >= 2) {
      fbox(
        out,
        'carving',
        front,
        m - r - 0.11,
        m - r + 0.045,
        arcadeSpring - 0.14,
        arcadeSpring + 0.041,
        -0.034,
        0.041,
        C.gray,
      );
      fbox(
        out,
        'carving',
        front,
        m + r - 0.045,
        m + r + 0.11,
        arcadeSpring - 0.14,
        arcadeSpring + 0.041,
        -0.034,
        0.041,
        C.gray,
      );
    }
  }
  cornice(out, front, top + 0.082, 0.16, tier, C.gray);
  const returnWall = wallFace([arcadeWest, 10.08], [arcadeWest, arcadeOuter]);
  wallArch(out, returnWall, 0, returnWall.length, 4.62, 1.27, floor, 5.48, top - 0.22, 0.61, tier, {
    cut: C.grayLight,
    stone: C.cut,
  });
  cornice(out, returnWall, top - 0.06, 0.145, tier, C.gray);
  const roofWest = -18.22,
    roofEast = arcadeEast + 0.055;
  const A = [roofWest, top + 0.055, arcadeOuter + 0.14],
    B = [roofEast, top + 0.055, arcadeOuter + 0.14];
  const L = [roofWest, 10.42, back - 0.075],
    R = [roofEast, 10.42, back - 0.075];
  topQuad(out, 'tile', A, B, R, L, C.tileLight);
  const bottom = [A, B, R, L].map(([x, y, z]) => [x, y - 0.13, z]);
  quad4(out, 'timber', bottom[3], bottom[2], bottom[1], bottom[0], C.shade);
  beam(out, 'timber', A, B, 0.16, 0.2, C.timber);
  if (tier >= 2) {
    roofBars(out, A, B, L, R, tier);
    const n = tier === 3 ? 38 : 16;
    for (let j = 0; j < n; j++) {
      const a = between(A, B, j / n),
        b = between(L, R, j / n);
      beam(
        out,
        'timber',
        [a[0], a[1] - 0.17, a[2] - 0.2],
        [b[0], b[1] - 0.17, b[2] + 0.21],
        0.095,
        0.13,
        tint(C.shade, j, 0.11),
      );
    }
  }
  if (tier >= 1) {
    for (let j = 0; j < 3; j++) {
      const z = arcadeOuter + 0.18 + 0.216 * j,
        y = floor - 0.172 * (j + 0.88);
      abox(
        out,
        'granite',
        [arcadeWest + 0.2, foundation, z - 0.2],
        [arcadeEast - 0.08, y, z + 0.043],
        C.gray,
        { bottom: false },
      );
    }
    fbox(
      out,
      'granite',
      front,
      0,
      front.length,
      floor - 0.21,
      floor + 0.008,
      -0.13,
      0.09,
      C.grayLight,
    );
  }
}
function ashlarPanel(out, slot, ref, points, normal, uv, color, tier) {
  const [a, b, c, d] = points;
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]),
    height = d[1] - a[1];
  const emit = (quad, col) => out.addQuad(slot, ref, quad.map(world), world(normal), uv, col);
  if (
    tier !== 3 ||
    slot !== 'stone' ||
    Math.abs(normal[1]) > 0.002 ||
    height < 1 ||
    length < 1.3 ||
    Math.abs(a[1] - b[1]) > 0.001 ||
    Math.abs(c[1] - d[1]) > 0.001
  ) {
    emit(points, color);
    return;
  }
  // Slightly recessed mortar and shallow varied Caleno blocks on broad wall planes.
  // Capstone and sculptural trim use their own authored faces.
  emit(
    points,
    color.map((x) => x * 0.951),
  );
  const rows = Math.max(1, Math.round(height / 0.672)),
    span = height / rows,
    near = 0.0018;
  for (let j = 0; j < rows; j++) {
    const y0 = a[1] + j * span + 0.011,
      y1 = a[1] + (j + 1) * span - 0.011;
    const block = 1.24;
    const offset = (j % 2) * block * 0.51;
    const vertex = (x, y) => [
      a[0] + ((b[0] - a[0]) * x) / length + near * normal[0],
      y,
      a[2] + ((b[2] - a[2]) * x) / length + near * normal[2],
    ];
    for (let i = -1; i * block + offset < length; i++) {
      const start = i * block + offset;
      const seed = Math.round(a[0] * 29 + a[2] * 19 + a[1] * 23) + j * 73;
      const split = (k) => 0.12 * ((Math.imul(seed + j * 177 + k, 0x5ed2a7) >>> 17) / 16384 - 1);
      const x0 = Math.max(0.011, start + split(i) + 0.011),
        x1 = Math.min(length - 0.011, start + block + split(i + 1) - 0.011);
      if (x1 - x0 < 0.06) continue;
      emit(
        [vertex(x0, y0), vertex(x1, y0), vertex(x1, y1), vertex(x0, y1)],
        tint(color, seed + i, 0.055),
      );
    }
  }
}
function build(out, tier) {
  const transformed = {
    addTriangle: (slot, ref, verts, n, uv, col) =>
      out.addTriangle(slot, ref, verts.map(world), world(n), uv, col),
    addQuad: (slot, ref, verts, n, uv, col) => ashlarPanel(out, slot, ref, verts, n, uv, col, tier),
    addConvexPolygon: (slot, ref, verts, n, uv, col) =>
      out.addConvexPolygon(slot, ref, verts.map(world), world(n), uv, col),
  };
  naveAndCrossing(transformed, tier);
  apses(transformed, tier);
  westTowers(transformed, tier);
  gallery(transformed, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
