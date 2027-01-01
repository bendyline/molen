import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
  plaque: { slot: 'door', graph: 'metal_painted', roughness: 0.81 },
};
// Grey-brown andesite, a course at a time: read from Diego Delso's photographs of 2015.
const C = {
  stone: rgb('94857d'),
  top: rgb('a3958d'),
  paving: rgb('a9a19b'),
  plaque: rgb('706a61'),
  arms: rgb('857a72'),
  globe: rgb('4c5150'),
  ink: rgb('d0ae66'),
};
const { grade: g, center } = site;
/** Meters over the paved platform, measured in the photographs against the 24.7 m base. */
const H = { paving: 0.3, step: 0.53, block: 2.6, tier: 3.15, skirt: 3.75, pier: 6.1, tower: 24.1 };
const FLOOR = g + H.paving;
/** The tower narrows to this share of its base; the four piers to theirs. */
const TOWER_TOP = 0.79;
const PIER_TOP = 0.74;
const scaled = (ring, c, t) => ring.map((p) => p.map((x, i) => c[i] + (x - c[i]) * t));
const rect = (x0, z0, x1, z1) =>
  outwardRing([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);
/** The four corners of the surveyed base, which has a point midway along each side. */
const tower = outwardRing(site.outline.filter((_, i) => i % 2 === 0));
const spread = (axis, pick) => pick(...site.markers.flatMap((m) => m.ring.map((p) => p[axis])));
const base = {
  x0: spread(0, Math.min),
  z0: spread(1, Math.min),
  x1: spread(0, Math.max),
  z1: spread(1, Math.max),
};
const inset = (d) => rect(base.x0 + d, base.z0 + d, base.x1 - d, base.z1 - d);
const symbols = {
  E: [
    [
      [0.5, 1],
      [-0.5, 1],
    ],
    [
      [-0.5, 1],
      [-0.5, 0],
    ],
    [
      [-0.5, 0.53],
      [0.25, 0.53],
    ],
    [
      [-0.5, 0],
      [0.5, 0],
    ],
  ],
  N: [
    [
      [-0.5, 0],
      [-0.5, 1],
    ],
    [
      [-0.5, 1],
      [0.5, 0],
    ],
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  S: [
    [
      [0.5, 1],
      [-0.5, 1],
    ],
    [
      [-0.5, 1],
      [-0.5, 0.53],
    ],
    [
      [-0.5, 0.53],
      [0.5, 0.53],
    ],
    [
      [0.5, 0.53],
      [0.5, 0],
    ],
    [
      [0.5, 0],
      [-0.5, 0],
    ],
  ],
  O: [
    [
      [0.43, 1],
      [-0.43, 1],
    ],
    [
      [-0.43, 1],
      [-0.5, 0.12],
    ],
    [
      [-0.5, 0.12],
      [-0.39, 0],
    ],
    [
      [-0.39, 0],
      [0.43, 0],
    ],
    [
      [0.43, 0],
      [0.49, 0.89],
    ],
    [
      [0.49, 0.89],
      [0.43, 1],
    ],
  ],
};

/** Four sloping walls from one ring to another of as many corners, and a flat top. */
function taper(out, slot, low, high, y0, y1, color) {
  for (const [i, p] of low.entries()) {
    const j = (i + 1) % low.length;
    const a = [p[0], y0, p[1]],
      b = [low[j][0], y0, low[j][1]],
      c = [high[j][0], y1, high[j][1]],
      d = [high[i][0], y1, high[i][1]];
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
  extrude(out, slot, high, y1 - 0.08, y1, color);
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  // The paved platform round the monument, a step over the lawns.
  extrude(out, 'plinth', inset(-1.7), site.foundation, FLOOR, C.paving);

  // Five broad steps on every side, between the corner blocks, and a sloping skirt to the tower.
  const risers = detail ? 5 : 1;
  for (let k = 0; k < risers; k++) {
    const last = k === risers - 1;
    const height = last ? 5 : k + 1;
    extrude(
      out,
      'stone',
      inset(2 + (detail ? 0.65 * k : 1.3)),
      FLOOR - 0.05,
      FLOOR + H.step * height,
      C.stone,
    );
  }
  taper(
    out,
    'stone',
    inset(detail ? 4.65 : 3.4),
    scaled(tower, center, 1.02),
    FLOOR + H.step * 5 - 0.02,
    FLOOR + H.skirt,
    C.top,
  );

  // The tower, with its plaque, coat of arms and gold cardinal letter on every face.
  const y0 = FLOOR + H.skirt - 0.05,
    y1 = FLOOR + H.tower;
  const crown = scaled(tower, center, TOWER_TOP);
  taper(out, 'stone', tower, crown, y0, y1, C.stone);
  for (const [i, p] of tower.entries()) {
    if (!detail) break;
    const j = (i + 1) % tower.length;
    const lerp = (x, y, t) => x.map((v, k) => v + (y[k] - v) * t);
    const [x, z] = wallFace(p, tower[j]).normal;
    /** A point of the face: meters right of its middle, height over the platform, meters off it. */
    const at = (u, h, off) => {
      const t = (FLOOR + h - y0) / (y1 - y0);
      const left = lerp(p, crown[i], t),
        right = lerp(tower[j], crown[j], t);
      const width = Math.hypot(right[0] - left[0], right[1] - left[1]);
      const [px, pz] = lerp(left, right, 0.5 + u / width);
      return [px + x * off, FLOOR + h, pz + z * off];
    };
    const panel = (slot, u, h0, h1, off, color) => {
      const front = [at(-u, h0, off), at(u, h0, off), at(u, h1, off), at(-u, h1, off)];
      const back = [at(-u, h0, 0), at(u, h0, 0), at(u, h1, 0), at(-u, h1, 0)];
      quad4(out, slot, ...front, color);
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        quad4(out, slot, back[k], back[n], front[n], front[k], color);
      }
    };
    panel('plaque', 1.85, 8.9, 17, 0.09, C.plaque);
    if (detail > 1) {
      const sides = detail > 2 ? 14 : 8;
      const rim = (r, off) =>
        Array.from({ length: sides }, (_, k) => {
          const angle = (k / sides) * Math.PI * 2;
          return at(r * Math.cos(angle), 6.35 + r * Math.sin(angle), off);
        });
      const [outer, inner] = [rim(1.02, 0), rim(0.94, 0.14)];
      for (let k = 0; k < sides; k++) {
        const n = (k + 1) % sides;
        quad4(out, 'plaque', outer[k], outer[n], inner[n], inner[k], C.arms);
        tri(out, 'plaque', at(0, 6.35, 0.14), inner[k], inner[n], C.arms);
      }
    }
    const symbol = Math.abs(x) > Math.abs(z) ? (x > 0 ? 'E' : 'O') : z > 0 ? 'S' : 'N';
    const letter = (u, v) => at(u * 1.05, 20.3 + v * 1.35, 0.05);
    for (const [[u1, v1], [u2, v2]] of symbols[symbol]) {
      const h = v1 === v2 ? 0.094 : 0,
        w = h ? 0 : 0.092;
      const points = [
        letter(u1 - w, v1 - h),
        letter(u2 - w, v2 - h),
        letter(u2 + w, v2 + h),
        letter(u1 + w, v1 + h),
      ];
      if (h ? u2 < u1 : v2 > v1) points.reverse();
      quad4(out, 'trim', ...points, C.ink);
    }
  }

  // The stepped neck and the globe, whose top is 30 m up.
  extrude(out, 'stone', scaled(crown, center, 0.42), y1 - 0.05, y1 + 0.75, C.top);
  extrude(out, 'stone', scaled(crown, center, 0.29), y1 + 0.7, g + 25.8, C.top);
  const bands = detail ? [0, 0.16, 0.28, 0.41, 0.5, 0.59, 0.72, 0.84, 1] : [0, 0.2, 0.5, 0.8, 1];
  const radius = 2.3;
  lathe(
    out,
    'trim',
    center,
    bands.map((t) => {
      const h = radius * (2 * t - 1);
      const r = Math.sqrt(Math.max(0, radius * radius - h * h));
      return [g + 30 - radius + h, r, r];
    }),
    [9, 16, 22, 30][detail],
    C.globe,
  );

  // A block at each corner, a second tier at its inner corner, and a small tapered pier on that.
  for (const { ring } of site.markers) {
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    // From the corner nearest the tower, `near` to `far` meters outward on both axes.
    const [cx, sx] = x0 > center[0] ? [x0, 1] : [x1, -1];
    const [cz, sz] = z0 > center[1] ? [z0, 1] : [z1, -1];
    const square = (near, far) => {
      const [ax, bx, az, bz] = [cx + sx * near, cx + sx * far, cz + sz * near, cz + sz * far];
      return rect(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    };
    extrude(out, 'stone', ring, site.foundation, FLOOR + H.block, C.stone, { topColor: C.top });
    extrude(out, 'stone', square(0.06, 3.6), FLOOR + H.block - 0.05, FLOOR + H.tier, C.stone, {
      topColor: C.top,
    });
    const low = square(0.35, 2.75);
    const middle = [cx + sx * 1.55, cz + sz * 1.55];
    const high = scaled(low, middle, PIER_TOP);
    taper(out, 'stone', low, high, FLOOR + H.tier - 0.02, FLOOR + H.pier, C.stone);
    if (detail)
      extrude(
        out,
        'stone',
        scaled(high, middle, 0.62),
        FLOOR + H.pier - 0.05,
        FLOOR + H.pier + 0.3,
        C.top,
      );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
