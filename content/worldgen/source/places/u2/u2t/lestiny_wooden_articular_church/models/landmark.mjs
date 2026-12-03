import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  boards: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const {
  frame: { east, south },
  footprintUV: f,
  gradeGrid,
} = site;
const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const at = ([x, z], y) => [x, y, z];
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const tint = (col, factor) => col.map((c) => c * factor);
const wall = rgb('675343');
const oak = rgb('483b32');
const shaft = rgb('5b4d3f');
const foot = rgb('d3c9ac');
const limestone = rgb('9f987f');
const shadow = rgb('292520');
const iron = rgb('47483e');
const roof = rgb('5f584d');

function local(out) {
  return {
    addTriangle: (slot, ref, p, n, uv, color) =>
      out.addTriangle(slot, ref, p.map(P), P(n), uv, color),
    addQuad: (slot, ref, p, n, uv, color) => out.addQuad(slot, ref, p.map(P), P(n), uv, color),
    addConvexPolygon: (slot, ref, p, n, uv, color) =>
      out.addConvexPolygon(slot, ref, p.map(P), P(n), uv, color),
  };
}

function grade(u, v) {
  const { center, values } = gradeGrid;
  const x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z),
    a = x - i,
    b = z - j;
  return (
    (values[j][i] * (1 - a) + values[j][i + 1] * a) * (1 - b) +
    (values[j + 1][i] * (1 - a) + values[j + 1][i + 1] * a) * b
  );
}

function envelope(out, plan, floor, eaves, level, slot = 'boards', join = []) {
  const ring = outwardRing(plan);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (join.includes(a) && join.includes(b)) continue;
    const lo = Math.max(grade(...a), grade(...b)) + 0.125;
    quad4(
      out,
      'stone',
      at(a, grade(...a) - 0.17),
      at(b, grade(...b) - 0.17),
      at(b, lo),
      at(a, lo),
      limestone,
    );
    quad4(
      out,
      'plaster',
      at(a, lo),
      at(b, lo),
      at(b, floor),
      at(a, floor),
      tint(foot, 0.99 + i * 0.004),
    );
    quad4(
      out,
      slot,
      at(a, floor),
      at(b, floor),
      at(b, eaves),
      at(a, eaves),
      tint(wall, 0.95 + (i % 3) * 0.034),
    );
    if (level > 0) {
      const F = wallFace(a, b);
      fbox(out, 'trim', F, 0.014, F.length - 0.014, floor - 0.009, floor + 0.11, 0.003, 0.076, oak);
      fbox(out, 'trim', F, 0.014, F.length - 0.014, eaves - 0.19, eaves - 0.025, 0.004, 0.078, oak);
    }
  }
}

const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function pitch(out, points, tone, lower = true) {
  const [a, b, c] = points;
  const along = normalize(minus(b, a));
  const raw = normalize(cross(along, minus(c, a)));
  const up = raw[1] > 0;
  const n = up ? raw : raw.map((x) => -x);
  const plane = up ? points : [...points].reverse();
  const across = cross(n, along);
  const uv = plane.map((p) => [dot(minus(p, a), along), Math.abs(dot(minus(p, a), across))]);
  if (plane.length === 4) out.addQuad('roof', 'metric:uv', plane, n, uv, tone);
  else out.addTriangle('roof', 'metric:uv', plane, n, uv, tone);
  if (!lower) return;
  const underside = plane.map(([x, y, z]) => [x, y - 0.137, z]).reverse();
  if (underside.length === 4) quad4(out, 'trim', ...underside, tint(oak, 0.88));
  else tri(out, 'trim', ...underside, tint(oak, 0.88));
}

function cap(out, bounds, ridge, base, top, level, color = roof) {
  const [x0, x1, z0, z1] = bounds;
  const [p0, p1, z] = ridge;
  const l = [p0, top, z],
    r = [p1, top, z];
  const A = [x0, base, z0],
    B = [x1, base, z0],
    C = [x1, base, z1],
    D = [x0, base, z1];
  pitch(out, [A, B, r, l], color);
  pitch(out, [C, D, l, r], tint(color, 0.93));
  if (p0 > x0 + 1e-4) pitch(out, [D, A, l], tint(color, 0.98));
  if (p1 < x1 - 1e-4) pitch(out, [B, C, r], tint(color, 1.04));
  if (level === 0) return;
  for (const [a, b] of [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ]) {
    if ((a === B && p1 === x1) || (a === D && p0 === x0)) continue;
    beam(out, 'trim', a, b, 0.125, 0.135, oak);
  }
  beam(out, 'roof', l, r, 0.126, 0.123, tint(color, 0.9));
  if (level < 2) return;
  for (const [a, b] of [
    [A, l],
    [B, r],
    [C, r],
    [D, l],
  ])
    beam(out, 'trim', a, b, 0.102, 0.125, oak);
}

function insert(out, F, u, y, w, h, level, { head = 'flat', door = false } = {}) {
  const x = w / 2;
  if (head === 'flat') {
    fbox(out, 'trim', F, u - x, u + x, y, y + h, 0.01, 0.041, shadow);
    if (level === 0) return;
    for (const [a, b] of [
      [u - x - 0.06, u - x],
      [u + x, u + x + 0.06],
    ])
      fbox(out, 'trim', F, a, b, y, y + h, 0.02, 0.094, oak);
    fbox(out, 'trim', F, u - x - 0.06, u + x + 0.06, y + h, y + h + 0.067, 0.02, 0.1, oak);
  } else {
    opening(out, F, u, y, w, h, {
      head,
      glassSlot: 'trim',
      frameSlot: 'trim',
      frameWidth: 0.048,
      frameDepth: 0.085,
      glass: shadow,
      frame: oak,
      sill: false,
      d: 0.042,
    });
  }
  if (door || level === 0) return;
  fbox(out, 'trim', F, u - x - 0.09, u + x + 0.09, y - 0.073, y, 0.027, 0.144, oak);
  if (level < 2) return;
  fbox(out, 'trim', F, u - 0.023, u + 0.023, y, y + h - 0.065, 0.048, 0.079, tint(wall, 0.91));
  if (head === 'flat')
    fbox(
      out,
      'trim',
      F,
      u - x,
      u + x,
      y + h * 0.59,
      y + h * 0.59 + 0.038,
      0.051,
      0.083,
      tint(wall, 0.9),
    );
}

function church(out, level) {
  const nave = [f[0], f[1], f[4], f[5], f[6], f[7], f[8], f[9], f[12], f[13], f[14], f[15]];
  const chancel = f.slice(1, 5);
  envelope(out, nave, 2.35, 5.73, level, 'boards', [f[1], f[4]]);
  envelope(out, chancel, 2.31, 5.53, level, 'logs', [f[1], f[4]]);
  // Broad central ridge and a subordinate hipped sanctuary follow the two widest mapped ranges.
  cap(out, [-2.57, 8.77, -6.12, 6.5], [-2.57, 8.77, 0.18], 5.92, 11.46, level);
  cap(out, [-8.14, -2.45, -5.31, 4.37], [-7.92, -2.45, -0.35], 5.85, 9.65, level, tint(roof, 0.95));
  cap(out, [7.37, 18.42, -3.83, 5.68], [7.63, 14.21, 0.6], 5.69, 9.36, level, tint(roof, 0.98));
  const west = wallFace([-2.55, -6.09], [-2.55, 6.48]);
  tri(out, 'boards', west.P(0, 5.8), west.P(west.length, 5.8), [-2.55, 11.43, 0.18], wall);
  const east = wallFace([8.75, 6.48], [8.75, -6.1]);
  tri(
    out,
    'boards',
    east.P(0, 5.8),
    east.P(east.length, 5.8),
    [8.75, 11.43, 0.18],
    tint(wall, 0.94),
  );
  if (level > 0) {
    const back = wallFace([-8.02, -4.64], [-8.02, 3.75]);
    tri(out, 'boards', back.P(0, 5.74), back.P(back.length, 5.74), [-8.02, 9.58, -0.35], wall);
  }
  const s = wallFace(f[6], f[5]);
  for (const u of [2.12, 5.49, 8.63]) insert(out, s, u, 3.75, 0.53, 1.23, level);
  const n = wallFace(f[0], f[15]);
  for (const u of [1.58, 4.44, 7.15]) insert(out, n, u, 3.78, 0.51, 1.19, level);
  const end = wallFace(f[3], f[2]);
  insert(out, end, 3.62, 3.34, 0.48, 1.16, level);
  if (level > 1) {
    const wing = wallFace(f[8], f[7]);
    insert(out, wing, 2.71, 3.66, 0.38, 1.0, level);
    const inlet = wallFace([-7.49, -2.81], [-7.49, 0.83]);
    insert(out, inlet, 1.72, 2.308, 0.94, 1.92, level, { door: true });
  }
}

function walkway(out, level) {
  const low = -17.665,
    high = -7.4,
    z0 = -2.87,
    z1 = 1.25;
  const count = level > 0 ? 15 : 8;
  const yAt = (i) => -0.55 + (2.86 * i) / count;
  for (let i = 0; i < count; i++) {
    const l = low + ((high - low) * i) / count,
      r = low + ((high - low) * (i + 1)) / count;
    abox(
      out,
      'trim',
      [l, yAt(i) - 0.22, z0 + 0.17],
      [r, yAt(i + 1), z1 - 0.17],
      tint(oak, 0.86 + 0.013 * (i % 4)),
    );
  }
  for (const x of [-16.9, -13.64, -9.35, -7.79]) {
    for (const z of [z0 + 0.23, z1 - 0.25]) {
      const lo = grade(x, z) - 0.23;
      const y = -0.55 + (2.86 * (x - low)) / (high - low);
      abox(out, 'plaster', [x - 0.36, lo, z - 0.35], [x + 0.36, y + 0.42, z + 0.35], foot);
      abox(
        out,
        'trim',
        [x - 0.087, y + 0.39, z - 0.087],
        [x + 0.087, 3.26 + (1.61 * (x - low)) / (high - low), z + 0.087],
        oak,
      );
    }
  }
  for (const z of [z0 + 0.41, z1 - 0.48]) {
    beam(out, 'trim', [low, -0.72, z], [high, 2.14, z], 0.19, 0.29, oak);
    if (level < 3) continue;
    for (const [x, y] of [
      [low + 1.4, -0.42],
      [-13.64, 0.37],
      [-9.35, 1.52],
    ]) {
      beam(out, 'trim', [x, y, z], [x + 0.51, y + 0.3, z], 0.105, 0.102, oak);
    }
  }
  const left = [low - 0.31, 3.39, z0 - 0.44],
    right = [high + 0.32, 4.91, z0 - 0.44];
  const back = [low - 0.31, 3.39, z1 + 0.43],
    front = [high + 0.32, 4.91, z1 + 0.43];
  const a = [left[0], 4.74, -0.77],
    b = [right[0], 6.26, -0.77];
  pitch(out, [left, right, b, a], roof);
  pitch(out, [front, back, a, b], tint(roof, 0.93));
  if (level > 0) {
    for (const [p, q] of [
      [left, right],
      [back, front],
      [a, b],
    ])
      beam(out, 'trim', p, q, 0.114, 0.135, oak);
    for (const z of [z0 + 0.22, z1 - 0.25]) {
      beam(out, 'trim', [low, 0.31, z], [high, 3.17, z], 0.092, 0.113, oak);
      if (level > 1)
        for (let i = 1; i < 12; i++) {
          const x = low + ((high - low) * i) / 12,
            y = -0.55 + (2.86 * i) / 12;
          beam(out, 'trim', [x, y + 0.18, z], [x, y + 0.85, z], 0.052, 0.065, oak);
        }
    }
  }
}

function tower(out, level) {
  const a = -17.56;
  const base = [f[10], f[11], [a, -2.882], [a, 1.36]];
  envelope(out, base, -0.66, 2.42, level, 'logs');
  cap(
    out,
    [-22.68, -17.01, -3.41, 2.06],
    [-21.62, -18.04, -0.62],
    2.59,
    4.33,
    level,
    tint(roof, 0.925),
  );
  const chamber = outwardRing(rect(-21.76, -17.74, -2.41, 1.22));
  for (const [i, r] of chamber.entries()) {
    const p = chamber[(i + 1) % chamber.length];
    quad4(out, 'boards', at(r, 3.18), at(p, 3.18), at(p, 6.06), at(r, 6.06), shaft);
    const F = wallFace(r, p);
    for (const u of [F.length * 0.34, F.length * 0.67])
      insert(out, F, u, 4.1, 0.61, 1.32, level, { head: level > 0 ? 'round' : 'flat' });
    if (level > 1) {
      fbox(out, 'trim', F, 0.02, F.length - 0.03, 5.79, 5.92, 0.01, 0.128, oak);
      for (const x of [0.14, F.length - 0.27])
        fbox(out, 'trim', F, x, x + 0.11, 3.51, 5.93, 0.012, 0.075, oak);
    }
  }
  cap(
    out,
    [-22.34, -17.26, -3.0, 1.76],
    [-20.31, -19.37, -0.64],
    6.11,
    8.34,
    level,
    tint(roof, 0.94),
  );
  if (level > 0)
    beam(out, 'iron', [-19.84, 8.35, -0.63], [-19.84, 8.97, -0.63], 0.044, 0.044, iron);
  const front = wallFace([a, 1.36], f[10]);
  insert(out, front, front.length * 0.49, -0.64, 0.83, 1.89, level, { door: true });
}

function build(out, level) {
  const o = local(out);
  church(o, level);
  walkway(o, level);
  tower(o, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
