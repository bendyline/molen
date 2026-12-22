import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  coral: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.85 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
};

const { east, south } = site.axes;
const xyz = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const plan = (x, z) => {
  const p = xyz(x, 0, z);
  return [p[0], p[2]];
};
const rectangle = (x0, x1, z0, z1) =>
  outwardRing([plan(x0, z0), plan(x0, z1), plan(x1, z1), plan(x1, z0)]);
const dot = ([x, z], [a, b]) => x * a + z * b;
const lime = rgb('d7c9ac');
const ochre = rgb('cbb28a');
const shadow = rgb('605449');
const coral = rgb('b3a589');
const stone = rgb('c1b498');
const clay = rgb('886352');
const wood = rgb('6a5141');
const iron = rgb('5c534a');
const white = 'palette:#ffffff';

function box(out, slot, x0, x1, y0, y1, z0, z1, tone) {
  const f = facade(plan(x0, z1), east);
  fbox(out, slot, f, 0, x1 - x0, y0, y1, z0 - z1, 0, tone, { bottom: true });
}

function merlon(out, f, u, width, y, depth, level, tone) {
  const h = 0.37;
  const a = u - width / 2;
  const b = u + width / 2;
  if (level > 0) fbox(out, 'lime', f, a, b, y - 0.04, y + h, -depth, 0, tone);
  const base = level > 0 ? y + h : y - 0.03;
  const outerA = f.P(a, base),
    outerB = f.P(b, base),
    crest = f.P(u, y + h + 0.19);
  const innerA = f.P(a, base, -depth),
    innerB = f.P(b, base, -depth);
  const innerTop = f.P(u, y + h + 0.19, -depth);
  tri(out, 'lime', outerA, outerB, crest, tone);
  tri(out, 'lime', innerB, innerA, innerTop, tone);
  quad4(out, 'lime', outerA, crest, innerTop, innerA, tone);
  quad4(out, 'lime', crest, outerB, innerB, innerTop, tone);
}

function battlements(out, f, y, level, tone, omitBastions = false) {
  const count = Math.max(1, Math.floor(f.length / [3.9, 1.94, 1.18, 1.0][level]));
  const space = f.length / count;
  for (let i = 0; i < count; i++) {
    const u = space * (i + 0.5);
    const [x, , z] = f.P(u, y);
    if (
      omitBastions &&
      site.bastions.some((b) => {
        const [bx, bz] = plan(b.x, b.z);
        return Math.hypot(x - bx, z - bz) < b.radius * 0.92;
      })
    )
      continue;
    merlon(out, f, u, Math.min(space * 0.68, 0.64), y, 0.48, level, tone);
  }
}

function panel(out, f, a, b, low, highA, highB, slot, tone, depth = 0) {
  if (b - a < 0.0001 || Math.min(highA, highB) - low < 0.0001) return;
  quad4(
    out,
    slot,
    f.P(a, low, depth),
    f.P(b, low, depth),
    f.P(b, highB, depth),
    f.P(a, highA, depth),
    tone,
  );
}

function wallRow(out, f, y0, y1, openings, level, material, tone) {
  let last = 0;
  for (const opening of openings) {
    const { u, w, sill, height, rise = 0, through = false, depth = 0.62, bars = false } = opening;
    const left = u - w / 2;
    const right = u + w / 2;
    const spring = sill + height - rise;
    const samples = rise === 0 ? 1 : [3, 5, 7, 10][level];
    const cut = Array.from({ length: samples + 1 }, (_, i) => {
      const t = i / samples;
      return [left + w * t, spring + rise * Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1)))];
    });
    panel(out, f, last, left, y0, y1, y1, material, tone);
    panel(out, f, left, right, y0, sill, sill, material, tone);
    const reveal = (a, y, b, h) =>
      quad4(out, 'coral', f.P(a, y), f.P(b, h), f.P(b, h, -depth), f.P(a, y, -depth), coral);
    reveal(left, cut[0][1], left, sill);
    reveal(right, sill, right, cut.at(-1)[1]);
    if (!through || sill > 0.12) reveal(left, sill, right, sill);
    for (let i = 0; i < samples; i++) {
      const [a, h] = cut[i];
      const [b, j] = cut[i + 1];
      quad4(out, material, f.P(a, h), f.P(b, j), f.P(b, y1), f.P(a, y1), tone);
      reveal(b, j, a, h);
      if (!through) panel(out, f, a, b, sill, h, j, 'wood', shadow, -depth);
    }
    if (bars && level >= 2) {
      for (let j = 1; j <= 3; j++) {
        const x = left + (w * j) / 4;
        fbox(out, 'metal', f, x - 0.018, x + 0.018, sill, spring - 0.02, -0.13, -0.08, iron);
      }
    }
    last = right;
  }
  panel(out, f, last, f.length, y0, y1, y1, material, tone);
}

function atIntervals(length, count, w, sill, height, bars = false) {
  const span = length / (count + 1);
  return Array.from({ length: count }, (_, i) => ({ u: span * (i + 1), w, sill, height, bars }));
}

function faceRing(out, bounds, inside, level) {
  const ring = rectangle(...bounds);
  const points = inside ? ring.toReversed() : ring;
  const top = inside ? 10.48 : 11.65;
  for (let i = 0; i < points.length; i++) {
    const f = wallFace(points[i], points[(i + 1) % points.length]);
    const entrance = inside ? dot(f.normal, east) < -0.95 : dot(f.normal, east) > 0.95;
    const axis = dot(
      plan(0, -0.07).map((v, k) => v - f.origin[k]),
      f.along,
    );
    const gate = entrance
      ? [{ u: axis, w: 2.0, sill: inside ? 0.04 : 2.1, height: 2.5, rise: 0.84, through: true }]
      : [];
    if (inside && !gate.length)
      gate.push(...atIntervals(f.length, 3, 1.14, 0.04, 2.12).map((o) => ({ ...o, rise: 0.47 })));
    const lowWindows =
      level >= 2 && !inside && !entrance ? atIntervals(f.length, 3, 0.46, 3.15, 0.62, true) : [];
    const lower = level === 0 && !entrance ? [] : [...gate, ...lowWindows];
    const mid = inside ? 4.6 : 5.16;
    const upper =
      level === 0
        ? []
        : atIntervals(f.length, inside ? 4 : 5, inside ? 1.04 : 0.88, 6.0, 1.48, true);
    wallRow(out, f, -0.82, mid, lower, level, 'coral', inside ? ochre : coral);
    wallRow(out, f, mid, 8.5, upper, level, 'lime', inside ? ochre : lime);
    const high = !inside && level >= 2 ? atIntervals(f.length, 5, 0.37, 9.56, 0.42) : [];
    wallRow(out, f, 8.5, top, high, level, 'lime', inside ? ochre : lime);
    if (!inside) {
      fbox(out, 'stone', f, 0.08, f.length - 0.08, -0.05, 0.38, -0.57, 0.11, stone);
      fbox(out, 'lime', f, 0.02, f.length - 0.02, 11.37, 11.66, -0.74, 0.09, lime);
      battlements(out, f, 11.64, level, lime, true);
      if (level >= 2 && !entrance)
        fbox(out, 'stone', f, 0.04, f.length - 0.04, 5.04, 5.22, -0.1, 0.087, stone);
    }
  }
}

function bastion(out, x, z, radius, y, level) {
  const c = plan(x, z);
  const sides = [10, 18, 24, 34][level];
  const ring = (r) =>
    outwardRing(
      Array.from({ length: sides }, (_, i) => {
        const a = i * ((Math.PI * 2) / sides);
        return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
      }),
    );
  lathe(
    out,
    'coral',
    c,
    [
      [-0.8, radius, radius],
      [0.38, radius, radius],
      [y * 0.62, radius * 0.91, radius * 0.91],
    ],
    sides,
    coral,
    { capTop: false },
  );
  lathe(
    out,
    'lime',
    c,
    [
      [y * 0.62, radius * 0.91, radius * 0.91],
      [y - 0.63, radius * 0.85, radius * 0.85],
    ],
    sides,
    ochre,
  );
  const rim = ring(radius * 0.85);
  extrude(out, 'coral', rim, y - 0.64, y - 0.05, coral, { holes: [ring(radius * 0.7)] });
  for (let i = 0; i < rim.length; i++) {
    if (level <= 1 && i % 2) continue;
    const f = wallFace(rim[i], rim[(i + 1) % rim.length]);
    merlon(out, f, f.length / 2, f.length * 0.66, y - 0.06, 0.56, level, lime);
  }
  if (level === 0) return;
  const slitCount = level === 1 ? 6 : 10;
  for (let i = 0; i < slitCount; i++) {
    const a = (2 * Math.PI * i) / slitCount;
    const direction = [Math.cos(a), Math.sin(a)];
    const r = radius * 0.869;
    const f = facade(
      c.map((v, k) => v + direction[k] * r),
      [direction[1], -direction[0]],
    );
    fbox(out, 'wood', f, -0.113, 0.113, y * 0.753, y * 0.753 + 0.56, -0.042, 0.027, shadow);
  }
}

function crossRail(out, f, a, b, y) {
  for (const t of [y, y + 0.68]) fbox(out, 'wood', f, a, b, t - 0.035, t + 0.035, -0.09, 0, wood);
  beam(out, 'wood', f.P(a, y, -0.04), f.P(b, y + 0.68, -0.04), 0.06, 0.055, wood);
  beam(out, 'wood', f.P(a, y + 0.68, -0.04), f.P(b, y, -0.04), 0.06, 0.055, wood);
}

function stairs(out, x0, x1, z0, z1, height, level) {
  const n = Math.ceil(height / [0.48, 0.32, 0.19, 0.18][level]);
  const tread = (x1 - x0) / n;
  for (let j = 0; j < n; j++) {
    box(
      out,
      'stone',
      x0 + j * tread,
      x0 + (j + 1) * tread,
      0.02,
      (height * (j + 1)) / n,
      z0,
      z1,
      stone,
    );
  }
}

function porch(out, level) {
  const lowX = 17.52,
    frontX = 20.77;
  const z0 = -16.44,
    z1 = 13.45;
  box(out, 'coral', lowX, frontX, -0.76, 2.09, z0, z1, ochre);
  // Entrance stair climbs westward from Mkunguni Square to the porch deck.
  const count = level === 0 ? 3 : 11;
  const run = 4.9;
  for (let i = 0; i < count; i++) {
    box(
      out,
      'stone',
      frontX + (run * i) / count,
      frontX + (run * (i + 1)) / count,
      -0.01,
      2.09 * (1 - i / count),
      -1.63,
      1.43,
      stone,
    );
  }
  const pillars = [z0, -11.72, -7.52, -3.16, -2.62, 2.48, 3.08, 7.45, 11.79, z1];
  for (const z of level === 0 ? [z0, -2.62, 2.48, z1] : pillars)
    box(out, 'lime', frontX - 0.56, frontX + 0.04, 2.06, 4.12, z - 0.27, z + 0.27, lime);
  for (const [x0, x1] of [
    [z0, -2.45],
    [2.35, z1],
  ]) {
    quad4(
      out,
      'clay',
      xyz(frontX + 0.5, 4.0, x0),
      xyz(lowX - 0.18, 5.03, x0),
      xyz(lowX - 0.18, 5.03, x1),
      xyz(frontX + 0.5, 4.0, x1),
      clay,
    );
    gableRoof(out, 'clay', plan(lowX, x0 + 0.1), plan(lowX, x1 - 0.07), 0.61, 4.84, 5.08, clay, {
      overhang: 0.2,
    });
  }
  gableRoof(
    out,
    'clay',
    plan(lowX - 0.18, -0.07),
    plan(frontX + 0.18, -0.07),
    4.82,
    4.15,
    6.0,
    clay,
    { overhang: 0.38, endSlot: 'lime', endColor: lime },
  );
  if (level < 2) return;
  const f = facade(
    plan(frontX - 0.11, 0),
    south.map((v) => -v),
  );
  for (let i = 1; i < pillars.length; i++) {
    const a = pillars[i - 1],
      b = pillars[i];
    if (b - a > 1 && !(a < 0 && b > 0)) crossRail(out, f, -b + 0.31, -a - 0.31, 2.28);
  }
  for (const z of [-1.83, 1.62]) {
    beam(out, 'lime', xyz(frontX, 2.16, z), xyz(frontX + run, 0.27, z), 0.27, 0.38, lime);
  }
}

function passage(out, level) {
  const [near, far] = [site.court[1], site.core[1]];
  const w = 0.98;
  // Lime-vaulted passage slopes down to the courtyard through the thick east range.
  for (const side of [-1, 1]) {
    const z = side * w - 0.07;
    const points = [xyz(near, 0.04, z), xyz(far, 2.1, z), xyz(far, 3.76, z), xyz(near, 1.66, z)];
    quad4(out, 'coral', ...(side === 1 ? points : points.reverse()), coral);
  }
  quad4(
    out,
    'stone',
    xyz(near, 0.04, -w - 0.07),
    xyz(near, 0.04, w - 0.07),
    xyz(far, 2.1, w - 0.07),
    xyz(far, 2.1, -w - 0.07),
    stone,
  );
  const count = level <= 1 ? 5 : 10;
  const profile = (x, floor, i) => {
    const a = (Math.PI * i) / count;
    return xyz(x, floor + 1.66 + 0.84 * Math.sin(a), -0.07 - w * Math.cos(a));
  };
  for (let i = 1; i <= count; i++) {
    quad4(
      out,
      'coral',
      profile(far, 2.1, i - 1),
      profile(near, 0.04, i - 1),
      profile(near, 0.04, i),
      profile(far, 2.1, i),
      coral,
    );
  }
}

function courtyardStairWall(out, z, level) {
  const f = facade(
    plan(5.17, z),
    east.map((v) => -v),
  );
  const length = 11.02;
  const crest = (u) => 4.3 - (3.91 * u) / length;
  const fill = (a, b, aLow, bLow) =>
    quad4(out, 'lime', f.P(a, aLow), f.P(b, bLow), f.P(b, crest(b)), f.P(a, crest(a)), ochre);
  if (level === 1) {
    fill(0, length, 0.04, 0.04);
    return;
  }
  // Photographed pointed alcove in the thick, court-facing stair cheek.
  const opening = pointedArch(0.61, 0.57, level === 2 ? 4 : 7).map(([x, y]) => [
    x + 1.37,
    y + 1.38,
  ]);
  const [a, b] = [opening[0][0], opening.at(-1)[0]];
  fill(0, a, 0.04, 0.04);
  fill(b, length, 0.04, 0.04);
  const alcoveDepth = 0.112;
  const reveal = (x, y, u, h) =>
    quad4(
      out,
      'coral',
      f.P(x, y),
      f.P(u, h),
      f.P(u, h, -alcoveDepth),
      f.P(x, y, -alcoveDepth),
      coral,
    );
  reveal(a, 1.38, a, 0.04);
  reveal(b, 0.04, b, 1.38);
  for (let i = 1; i < opening.length; i++) {
    const [[left, low], [right, high]] = opening.slice(i - 1, i + 1);
    fill(left, right, low, high);
    reveal(right, high, left, low);
    panel(out, f, left, right, 0.04, low, high, 'coral', shadow, -alcoveDepth);
  }
}

function courtyard(out, level) {
  const [x0, x1, z0, z1] = site.court;
  const floor = rectangle(x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06);
  out.addCap(
    'stone',
    white,
    floor,
    [],
    () => 0.039,
    [0, 1, 0],
    (p) => p,
    stone,
  );
  if (level === 0) return;
  stairs(out, -5.85, 5.17, z1 - 2.5, z1 - 0.2, 3.55, level);
  courtyardStairWall(out, z1 - 2.66, level);
  for (const z of [z1 - 2.54, z1 - 0.16]) {
    beam(out, 'lime', xyz(-5.99, 0.35, z), xyz(5.21, 4.32, z), 0.24, 0.55, ochre);
  }
  for (const [za, zb] of [
    [z0, z0 + 2.23],
    [z1 - 2.27, z1],
  ]) {
    const inside = za === z0 ? zb : za;
    const outside = za === z0 ? za : zb;
    const f = facade(plan(0, inside), za === z0 ? east : east.map((v) => -v));
    box(out, 'coral', x0 + 0.18, x1 - 0.28, 3.4, 3.6, za, zb, coral);
    const roof = [
      xyz(x0 + 0.08, 6.4, inside),
      xyz(x0 + 0.08, 7.16, outside),
      xyz(x1, 7.16, outside),
      xyz(x1, 6.4, inside),
    ];
    quad4(out, 'clay', ...(za === z0 ? roof.reverse() : roof), clay);
    const posts = [-5.94, -2.85, 0.24, 3.35, 6.55];
    for (const x of posts)
      box(out, 'lime', x - 0.169, x + 0.169, 3.53, 6.46, inside - 0.12, inside + 0.12, ochre);
    if (level >= 2) {
      for (let i = 1; i < posts.length; i++) {
        const a = posts[i - 1] + 0.18,
          b = posts[i] - 0.18;
        crossRail(out, f, ...(za === z0 ? [a, b] : [-b, -a]), 3.81);
      }
    }
  }
}

function build(target, level) {
  const out = withFootprintCaps(target);
  const outer = rectangle(...site.core);
  const court = rectangle(...site.court);
  out.addCap(
    'stone',
    white,
    outer,
    [court],
    () => 10.48,
    [0, 1, 0],
    (p) => p,
    stone,
  );
  faceRing(out, site.core, false, level);
  faceRing(out, site.court, true, level);
  // Raised northern museum range is visible above the lower curtain crest.
  box(out, 'lime', -2.95, 17.24, 10.42, 14.52, -17.57, -10.82, lime);
  box(out, 'stone', -3.07, 17.39, 14.49, 14.72, -17.69, -10.7, stone);
  battlements(out, wallFace(plan(17.4, -10.71), plan(17.4, -17.64)), 14.69, level, lime);
  for (const { x, z, radius, height } of site.bastions) bastion(out, x, z, radius, height, level);
  porch(out, level);
  passage(out, level);
  courtyard(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
