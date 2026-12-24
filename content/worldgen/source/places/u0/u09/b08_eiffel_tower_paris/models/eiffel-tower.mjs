import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.45 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  panels: { slot: 'wall', graph: 'metal_painted', roughness: 0.7, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.15 },
};

const iron = rgb('76614e');
const brace = rgb('6d5846');
const crest = rgb('96816a');
const floor = rgb('5a4d3f');
const stone = rgb('b6a992');
const glass = rgb('4d5553');
const steel = rgb('9d9c96');
const red = rgb('a4573d');
// The ironwork behind the bracing, as the far levels draw it: in shade, and part sky.
const shade = rgb('5e4f41');
// A whole pillar from afar: its lit bracing and the shade behind it as one color.
const afar = rgb('6a5746');
const [ex, ez] = site.east;
const d = Math.SQRT1_2;
const A = [(ex - ez) * d, (ex + ez) * d];
const B = [-A[1], A[0]];
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const local = (x, y, z) => [A[0] * x + B[0] * z, y, A[1] * x + B[1] * z];
const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const boxRing = (half) =>
  corners.map(([x, z]) => {
    const p = local(x * half, 0, z * half);
    return [p[0], p[2]];
  });
const y1 = 57.63;
const y2 = 115.73;
const y3 = 276.13;

const profile = [
  [3.4, 1, 10.2],
  [15, 0.896, 9.2],
  [28, 0.793, 8.4],
  [44, 0.685, 7.5],
  [y1, 0.608, 7.0],
  [76, 0.496, 6.0],
  [96, 0.397, 5.3],
  [y2, 0.314, 4.5],
];

function legRing(center, y, scale = 1) {
  const i = profile.findIndex((row) => row[0] >= y);
  const [yB, rB, wB] = profile[Math.max(i, 0)];
  const [yA, rA, wA] = profile[Math.max(i - 1, 0)];
  const t = yA === yB ? 0 : (y - yA) / (yB - yA);
  const r = mix(rA, rB, t);
  const w = mix(wA, wB, t) * scale;
  return corners.map(([x, z]) => {
    const p = local(x * w, y, z * w);
    return [p[0] + r * center[0], y, p[2] + r * center[1]];
  });
}

const trunkRings = [
  [y2, 17.4],
  [140, 13.0],
  [167, 10.1],
  [193, 8.3],
  [218, 6.9],
  [250, 5.8],
  [y3, 5.1],
];

function trunkHalf(y) {
  const at = trunkRings.findIndex((p) => p[0] >= y - 1e-7);
  const [B, wB] = trunkRings[at],
    [A, wA] = trunkRings[Math.max(0, at - 1)];
  return at === 0 ? wB : mix(wA, wB, (y - A) / (B - A));
}

function trunkRing(y, scale = 1) {
  const half = trunkHalf(y) * scale;
  return corners.map(([x, z]) => local(x * half, y, z * half));
}

/** The closeup's lattice, every member a box. */
function lattice(out, rings, lower) {
  for (let corner = 0; corner < 4; corner++)
    beamPath(
      out,
      'iron',
      rings.map((r) => r[corner]),
      lower ? 1.25 : 1.12,
      lower ? 1.6 : 1.2,
      iron,
    );
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i];
    const thickness = lower ? 0.46 : 0.34;
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      beam(out, 'iron', a[j], a[k], thickness, 0.62, brace);
      const swap = (i + j) % 2 === 0;
      beam(out, 'iron', a[swap ? j : k], b[swap ? k : j], thickness, 0.54, brace);
      beam(out, 'iron', a[swap ? k : j], b[swap ? j : k], thickness * 0.89, 0.46, iron);
      const left = between(a[j], b[j], 0.5);
      const right = between(a[k], b[k], 0.5);
      beam(out, 'iron', left, right, 0.21, 0.34, crest);
      beam(out, 'iron', between(a[j], a[k], 0.5), between(b[j], b[k], 0.5), 0.19, 0.29, brace);
    }
  }
}

/*
 * The far levels. The tower's ironwork covers well over half of what lies behind it, so from a
 * distance the legs and the spire read as solid, not as wires. Drawing only the main members
 * leaves about a tenth of that. These levels keep the closeup's outline and put the weight back:
 * flat bracing as broad as the real lattice girders, over a recessed core that slims from level to
 * level until the closeup's own members carry it alone.
 */

/** Heights from y0 to y1 whose bays shorten as the shaft narrows from w0 to w1. */
const bayHeights = (y0, y1, w0, w1, bays) => {
  const r = (w1 / w0) ** (1 / bays);
  return Array.from({ length: bays + 1 }, (_, i) => y0 + ((y1 - y0) * (1 - r ** i)) / (1 - r ** bays));
};

/** A closed shaft through four-cornered rings, facing out. */
const shaft = (out, slot, rings, color) => {
  const [a, b, , d] = rings[0];
  const up = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
  loft(out, slot, up > 0 ? rings.map((ring) => [...ring].reverse()) : rings, color, { cap: false });
};

/** A flat member from a to b on the plane facing n, `lift` metres in front of it. */
function strap(out, a, b, width, n, color, lift = 0, both = false) {
  const along = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...along);
  const across = [
    n[1] * along[2] - n[2] * along[1],
    n[2] * along[0] - n[0] * along[2],
    n[0] * along[1] - n[1] * along[0],
  ].map((v) => (v * width) / (2 * length));
  const at = (p, sign) => p.map((v, i) => v + across[i] * sign + n[i] * lift);
  const face = [at(a, 1), at(a, -1), at(b, -1), at(b, 1)];
  quad4(out, 'iron', ...face, color);
  if (both) quad4(out, 'iron', ...face.reverse(), color);
}

/** One side of a shaft between two rings: its frame, and points on it by share of its width. */
function side(a, b, j) {
  const k = (j + 1) % 4;
  let n = normalFor(a[j], a[k], b[k]);
  const middle = [0, 1, 2].map((i) => (a[0][i] + a[2][i]) / 2);
  if (n[0] * (a[j][0] - middle[0]) + n[2] * (a[j][2] - middle[2]) < 0) n = n.map((v) => -v);
  const width = Math.hypot(...a[k].map((v, i) => v - a[j][i]));
  return { n, width, low: (u) => between(a[j], a[k], u), high: (u) => between(b[j], b[k], u) };
}

/**
 * Corner posts, a tie and crossed braces on each side of a shaft. `split(y)` is where the inner
 * posts of the four pillars stand, as a share of the width, until they meet at one half. Each
 * kind of member lies at a depth of its own: two colors on one plane flicker.
 */
function webbing(out, rings, { post, cross: girder, tie, both = false, rail = 0, color = brace, split }) {
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < 4; j++) {
      const { n, width, low, high } = side(rings[i - 1], rings[i], j);
      const top = Math.hypot(...high(1).map((v, q) => v - high(0)[q]));
      const at = post / 2;
      strap(out, low(at / width), high(at / top), post, n, iron, 0, both);
      strap(out, low(1 - at / width), high(1 - at / top), post, n, iron, 0, both);
      const y = rings[i - 1][0][1],
        inner = split?.(y) ?? 0.5,
        upper = split?.(rings[i][0][1]) ?? 0.5;
      const panels =
        inner < 0.47
          ? [
              [0, inner, 0, upper],
              [inner, 1 - inner, upper, 1 - upper],
              [1 - inner, 1, 1 - upper, 1],
            ]
          : [[0, 1, 0, 1]];
      if (panels.length > 1) {
        strap(out, low(inner), high(upper), post * 0.8, n, iron, -0.1, both);
        strap(out, low(1 - inner), high(1 - upper), post * 0.8, n, iron, -0.1, both);
      }
      for (const [a, b, c, d] of panels) {
        const w = girder * (panels.length > 1 ? 0.8 : 1);
        strap(out, low(a), high(d), w, n, color, -0.3, both);
        strap(out, low(b), high(c), w, n, color, -0.3, both);
      }
      strap(out, high(0), high(1), tie, n, crest, -0.2, both);
      if (rail)
        strap(out, between(low(0), high(0), 0.5), between(low(1), high(1), 0.5), rail, n, crest, -0.4, both);
    }
}

/** How much of a leg's and the spire's width the core fills, from skyline to street. */
const LEG_CORE = [0.88, 0.62, 0.36];
const SPIRE_CORE = [0.92, 0.66, 0.3];

function abutments(out, level) {
  for (let i = 0; i < site.footings.length; i++) {
    const [x, z] = site.centers[i];
    if (level === 0) {
      const ring = boxRing(10).map(([u, v]) => [u + x, v + z]);
      extrude(out, 'stone', ring, -3.4, 3.4, stone);
    } else {
      const ring = site.footings[i];
      extrude(out, 'stone', ring, -3.4, 2.86, stone);
      if (level >= 2) {
        const cap = ring.map(([u, v]) => [mix(x, u, 1.012), mix(z, v, 1.012)]);
        extrude(out, 'stone', cap, 2.86, 3.4, stone);
      }
    }
    const rise = (bays) => bayHeights(3.4, y2, profile[0][2], profile.at(-1)[2], bays);
    const ring = (scale) => (y) => legRing([x, z], y, scale);
    if (level === 3)
      lattice(
        out,
        Array.from({ length: 19 }, (_, j) => legRing([x, z], mix(3.4, y2, j / 18))),
        true,
      );
    else shaft(out, 'iron', profile.map(([y]) => ring(LEG_CORE[level])(y)), level ? shade : afar);
    if (level === 1) webbing(out, rise(7).map(ring(1)), { post: 2.3, cross: 1.9, tie: 1.5, color: iron });
    if (level === 2)
      webbing(out, rise(13).map(ring(1)), { post: 1.6, cross: 0.95, tie: 0.85, both: true, rail: 0.4 });
  }
  if (level >= 1) for (const ring of site.booths) extrude(out, 'panels', ring, -1.9, 3.1, floor);
}

/** The arch as one deep band over the closeup's chords, its rims lighter than its lattice. */
function archBand(out, points, level) {
  const last = points.at(-1);
  const length = Math.hypot(last[0] - points[0][0], last[2] - points[0][2]);
  let n = [(points[0][2] - last[2]) / length, 0, (last[0] - points[0][0]) / length];
  const crown = points[points.length >> 1];
  if (n[0] * crown[0] + n[2] * crown[2] < 0) n = n.map((v) => -v);
  const half = level === 2 ? 0.7 : 1.1;
  const at = ([x, y, z], up, off) => [x + n[0] * off, y + up, z + n[2] * off];
  const [low, high] = level === 2 ? [-1.2, 3.4] : [-1.4, 3.6];
  const color = level ? brace : iron;
  for (let j = 1; j < points.length; j++) {
    const a = points[j - 1],
      b = points[j];
    const [p, q, r, s] = [at(a, low, half), at(b, low, half), at(b, high, half), at(a, high, half)];
    const [t, u, v, w] = [at(a, low, -half), at(b, low, -half), at(b, high, -half), at(a, high, -half)];
    const out4 = (face, normal) => {
      const m = normalFor(face[0], face[1], face[2]);
      const facing = m[0] * normal[0] + m[1] * normal[1] + m[2] * normal[2];
      quad4(out, 'iron', ...(facing < 0 ? face.reverse() : face), color);
    };
    out4([p, q, r, s], n);
    out4([t, u, v, w], n.map((c) => -c));
    out4([p, q, u, t], [0, -1, 0]);
    out4([s, r, v, w], [0, 1, 0]);
    if (level)
      for (const [face, sign] of level === 1
        ? [[half, 1]]
        : [
            [half, 1],
            [-half, -1],
          ]) {
        const m = n.map((c) => c * sign);
        strap(out, at(a, low + 0.4, face), at(b, low + 0.4, face), 0.8, m, iron, 0.12);
        strap(out, at(a, high - 0.4, face), at(b, high - 0.4, face), 0.8, m, crest, 0.12);
      }
  }
}

function arches(out, level) {
  const segments = [8, 10, 16, 24][level];
  for (let i = 0; i < 4; i++) {
    const a = site.centers[i],
      b = site.centers[(i + 1) % 4];
    const patches = Array.from({ length: segments + 1 }, (_, j) => {
      const t = j / segments;
      const y = 20 + 33 * Math.sin(Math.PI * t);
      const span = mix(0.86, 0.747, Math.sin(Math.PI * t));
      const [x, z] = between(a, b, t);
      return [x * span, y, z * span];
    });
    if (level < 3) {
      archBand(out, patches, level);
      continue;
    }
    beamPath(out, 'iron', patches, 1.38, 1.35, iron);
    const band = patches.map(([x, y, z]) => [x * 0.997, y + 2.95, z * 0.997]);
    beamPath(out, 'iron', band, 0.72, 0.83, crest);
    for (let j = 0; j < segments; j++) {
      beam(out, 'iron', patches[j], band[j + 1], 0.42, 0.47, brace);
      beam(out, 'iron', band[j], patches[j + 1], 0.35, 0.41, iron);
      beam(out, 'iron', patches[j], band[j], 0.25, 0.38, crest);
      const p = patches[j].map((x, k) => (k === 1 ? x - 1.05 : x * 1.003));
      beam(
        out,
        'iron',
        p,
        patches[j + 1].map((x, k) => (k === 1 ? x - 1.05 : x * 1.003)),
        0.31,
        0.39,
        brace,
      );
    }
  }
}

function platform(out, y, half, level, height) {
  const outline = boxRing(half);
  extrude(out, 'panels', outline, y - 2.3, y + 1.1, floor, { bottom: true });
  const crown = boxRing(half + 0.45);
  extrude(out, 'iron', crown, y + height, y + height + 0.54, crest, { bottom: true });
  const count = level === 0 ? 2 : Math.max(4, Math.ceil(half / [0, 7, 3, 3][level]));
  for (let i = 0; i < 4; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % 4];
    const p = (j, y, scale = 1) => [mix(x, u, j / count) * scale, y, mix(z, v, j / count) * scale];
    for (let j = 0; j < count; j++) {
      const a = p(j, y + 0.4),
        b = p(j + 1, y + 0.4),
        c = p(j + 1, y + height),
        d = p(j, y + height);
      // From the top of the slab: lower, the glass and the slab's edge are one plane and flicker.
      if (half <= 8 || y > 100)
        quad4(out, 'glass', d, c, p(j + 1, y + 1.1), p(j, y + 1.1), glass);
      if (level >= 1) {
        beam(out, 'iron', a, d, 0.2, 0.24, crest);
        if (level >= 2 && half > 8) {
          beam(out, 'iron', p(j, y - 2.2, 1.006), p(j + 1, y + 0.7, 1.006), 0.25, 0.32, crest);
          beam(out, 'iron', p(j + 1, y - 2.2, 1.006), p(j, y + 0.7, 1.006), 0.25, 0.32, brace);
        }
      }
    }
  }
}

/** Above the second floor four pillars close in on each other and meet about halfway up. */
const PILLARS_MEET = 200;
const split = (y) => mix(0.27, 0.5, Math.min(1, (y - y2) / (PILLARS_MEET - y2)));

function spire(out, level) {
  const scale = SPIRE_CORE[level];
  const heights = trunkRings.map(([y]) => y);
  const core = level ? shade : afar;
  if (level === 2) shaft(out, 'iron', heights.map((y) => trunkRing(y, scale)), core);
  else {
    // The pillars apart below, one shaft above, and the lifts between them.
    const [lower, upper] = [heights.filter((y) => y <= 193), heights.filter((y) => y >= 193)];
    shaft(out, 'iron', upper.map((y) => trunkRing(y, scale)), core);
    for (const [x, z] of corners)
      shaft(
        out,
        'iron',
        lower.map((y) => {
          const half = trunkHalf(y) * scale,
            width = half * split(y);
          return corners.map(([u, v]) =>
            local(x * (half - width) + u * width, y, z * (half - width) + v * width),
          );
        }),
        core,
      );
    shaft(out, 'iron', lower.map((y) => trunkRing(y, 0.3)), shade);
  }
  if (level === 0) return;
  webbing(
    out,
    bayHeights(y2, y3, trunkHalf(y2), trunkHalf(y3), level === 1 ? 8 : 20).map((y) => trunkRing(y)),
    level === 1
      ? { post: 1.9, cross: 1.3, tie: 1.1, color: iron, split }
      : { post: 1.3, cross: 0.75, tie: 0.65, both: true, rail: 0.32, split },
  );
}

function summit(out, level) {
  if (level === 3)
    lattice(
      out,
      Array.from({ length: 25 }, (_, i) => trunkRing(mix(y2, y3, i / 24))),
      false,
    );
  else spire(out, level);
  platform(out, y3, 8.35, level, 5);
  extrude(out, 'panels', boxRing(4.6), y3 + 4.8, 292.5, iron, { bottom: true });
  if (level >= 1) platform(out, 290.4, 4.5, level, 2);
  extrude(out, 'iron', boxRing(2.6), 292.5, 305.4, iron);
  extrude(out, 'panels', boxRing(1.65), 305.4, 315, steel);
  extrude(out, 'panels', boxRing(1.15), 315, 321.8, red);
  extrude(out, 'panels', boxRing(0.72), 321.8, site.roofHeight, steel);
  if (level >= 2) {
    for (const [x, z] of corners) {
      beam(
        out,
        'iron',
        local(3.1 * x, 292, 3.1 * z),
        local(1.85 * x, 309, 1.85 * z),
        0.19,
        0.24,
        crest,
      );
      beam(
        out,
        'iron',
        local(3.7 * x, 288.1, 3.7 * z),
        local(3.7 * x, 294.3, 3.7 * z),
        0.24,
        0.3,
        steel,
      );
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  abutments(out, level);
  arches(out, level);
  platform(out, y1, 34.3, level, 5.2);
  platform(out, y2, 19.6, level, 4.2);
  if (level >= 1) {
    for (const ring of site.pavilions) {
      extrude(out, 'glass', ring, y1 + 1.12, y1 + 6.42, glass);
      extrude(out, 'panels', ring, y1 + 6.42, y1 + 6.8, iron);
    }
  }
  summit(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
