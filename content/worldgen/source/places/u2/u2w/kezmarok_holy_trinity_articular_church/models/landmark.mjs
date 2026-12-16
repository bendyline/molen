import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.91 },
  boarding: { slot: 'wall', graph: 'wood_vertical', roughness: 0.91 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};

const {
  frame: { east, south },
  footprintUV: f,
  annexUV: annex,
  gradeGrid,
} = site;
const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const at = ([u, v], h) => [u, h, v];
const sub = (a, b) => a.map((n, i) => n - b[i]);
const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const tint = (a, n) => a.map((v) => v * n);
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const l = rgb('d8cdb6');
const masonry = rgb('d6cabc');
const plinth = rgb('a99d81');
const shingle = rgb('68594b');
const oldWood = rgb('45362d');
const dark = rgb('292522');
const frame = rgb('534238');
const iron = rgb('444239');

function shifted(out) {
  return {
    addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(P), P(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(P), P(n), uv, c),
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(P), P(n), uv, c),
  };
}

function grade(u, v) {
  const { center, values } = gradeGrid;
  const x = u + center;
  const z = v + center;
  const i = Math.floor(x);
  const j = Math.floor(z);
  const p = x - i;
  const q = z - j;
  return (
    (values[j][i] * (1 - p) + values[j][i + 1] * p) * (1 - q) +
    (values[j + 1][i] * (1 - p) + values[j + 1][i + 1] * p) * q
  );
}

function stockWalls(out, ring, cap, color, stoneHeight) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const sill = Math.max(grade(...a), grade(...b)) + stoneHeight;
    quad4(
      out,
      'stone',
      at(a, grade(...a) - 0.17),
      at(b, grade(...b) - 0.17),
      at(b, sill),
      at(a, sill),
      plinth,
    );
    quad4(
      out,
      'lime',
      at(a, sill),
      at(b, sill),
      at(b, cap),
      at(a, cap),
      tint(color, 0.995 + 0.014 * Math.sin(i * 4.77)),
    );
  }
}

function roofPanel(out, points, color) {
  const [a, b, c] = points;
  const u = normalize(sub(b, a));
  const n0 = normalize(cross(u, sub(c, a)));
  const n = n0[1] < 0 ? n0.map((x) => -x) : n0;
  const across = cross(n, u);
  const vertices = n0[1] < 0 ? [...points].reverse() : points;
  const uv = vertices.map((p) => [dot(sub(p, a), u), Math.abs(dot(sub(p, a), across))]);
  if (vertices.length === 4) out.addQuad('shingle', 'metric:uv', vertices, n, uv, color);
  else out.addTriangle('shingle', 'metric:uv', vertices, n, uv, color);
}

function fascia(out, a, b, h, level, apron = false) {
  const q = wallFace(a, b);
  const d = apron ? 0.13 : 0.19;
  fbox(out, 'timber', q, 0, q.length, h - d, h + 0.008, -0.16, 0.012, oldWood, { bottom: true });
  if (level === 0) return;
  fbox(
    out,
    'timber',
    q,
    0.012,
    q.length - 0.012,
    h - d - 0.065,
    h - d + 0.014,
    -0.22,
    -0.058,
    frame,
    { bottom: true },
  );
  if (level < 2 || apron) return;
  for (let i = 0.28; i < q.length - 0.13; i += 0.66)
    fbox(
      out,
      'timber',
      q,
      i - 0.048,
      i + 0.048,
      h - 0.25,
      h - 0.17,
      -0.69,
      -0.063,
      tint(oldWood, 0.9),
      { bottom: true },
    );
}

function soffit(out, a, b, c, d) {
  for (const [p, q, r] of [
    [a, b, c],
    [a, c, d],
  ]) {
    const face = cross(sub(q, p), sub(r, p));
    if (face[1] < 0) tri(out, 'timber', p, q, r, tint(oldWood, 0.83));
    else tri(out, 'timber', p, r, q, tint(oldWood, 0.83));
  }
}

function light(out, F, u, y, w, h, level, mullions = 1, transoms = 2) {
  const half = w / 2;
  fbox(
    out,
    'timber',
    F,
    u - half - 0.1,
    u + half + 0.1,
    y - 0.089,
    y + h + 0.115,
    0.013,
    0.074,
    frame,
  );
  fbox(out, 'timber', F, u - half, u + half, y, y + h, 0.076, 0.091, dark);
  if (level === 0) return;
  fbox(
    out,
    'timber',
    F,
    u - half - 0.14,
    u + half + 0.14,
    y - 0.1,
    y - 0.045,
    0.064,
    0.171,
    oldWood,
  );
  for (const a of [-half, half - 0.046])
    fbox(out, 'timber', F, u + a, u + a + 0.046, y, y + h, 0.087, 0.14, tint(frame, 1.01));
  if (level < 2) return;
  for (let i = 1; i <= mullions; i++) {
    const x = u - half + (i * w) / (mullions + 1);
    fbox(out, 'timber', F, x - 0.023, x + 0.023, y, y + h, 0.086, 0.111, frame);
  }
  for (let i = 1; i <= transoms; i++) {
    const a = y + (i * h) / (transoms + 1);
    fbox(out, 'timber', F, u - half, u + half, a - 0.023, a + 0.023, 0.087, 0.112, frame);
  }
  if (level > 2) {
    fbox(
      out,
      'iron',
      F,
      u - 0.015,
      u + 0.015,
      y + 0.028,
      y + h - 0.025,
      0.111,
      0.127,
      tint(iron, 0.86),
    );
    fbox(
      out,
      'iron',
      F,
      u - half + 0.022,
      u + half - 0.022,
      y + h * 0.5 - 0.017,
      y + h * 0.5 + 0.017,
      0.112,
      0.128,
      tint(iron, 0.86),
    );
  }
}

function door(out, F, u, w, h, level, tall = false) {
  const y = grade(...F.P(u, 0, 0.02).filter((_, j) => j !== 1)) + (tall ? 0.19 : 0.13);
  fbox(out, 'stone', F, u - w * 0.66, u + w * 0.66, y - 0.22, y + 0.012, 0.01, 0.3, plinth);
  fbox(out, 'boarding', F, u - w / 2, u + w / 2, y, y + h, 0.047, 0.094, oldWood);
  if (level === 0) return;
  for (const [x, d] of [
    [u - w / 2 - 0.107, -0.003],
    [u + w / 2, 0.107],
  ])
    fbox(out, 'timber', F, x, x + 0.107, y, y + h, d, 0.154, frame);
  fbox(
    out,
    'timber',
    F,
    u - w / 2 - 0.107,
    u + w / 2 + 0.107,
    y + h,
    y + h + 0.104,
    0.043,
    0.155,
    frame,
  );
  if (level < 2) return;
  for (const a of [0.28, 0.71])
    fbox(
      out,
      'iron',
      F,
      u - w * 0.45,
      u - w * 0.13,
      y + a * h,
      y + a * h + 0.043,
      0.093,
      0.124,
      iron,
    );
  fbox(out, 'iron', F, u + w * 0.27, u + w * 0.31, y + 0.85, y + 0.99, 0.091, 0.14, iron);
  if (tall) fbox(out, 'timber', F, u - 0.025, u + 0.025, y, y + h, 0.092, 0.128, oldWood);
}

const eave = 7.67;
const ridge = 15.1;
const h = 0.88;
const k = -0.53;
const E = {
  northWest: [-7.23, -8.59],
  northEast: [8.96, -8.59],
  southEast: [8.87, 7.55],
  southWest: [-7.33, 7.65],
};
const peak = [h, ridge, k];
// The pairs meet at four valleys and four ridges. The hips belong only to the lower masonry range.
const arms = [
  {
    wall: [f[13], f[0]],
    wide: [
      [-7.23, -17.28],
      [8.96, -17.28],
    ],
    elbow: [E.northWest, E.northEast],
    apex: [h, -17.28],
    nominalPoint: [h, -16.49],
    lights: [1.96, 5.4, 9.18, 12.67],
  },
  {
    wall: [f[2], f[3]],
    wide: [
      [17.18, -8.59],
      [17.18, 7.55],
    ],
    elbow: [E.northEast, E.southEast],
    apex: [17.18, k],
    nominalPoint: [16.4, k],
    lights: [1.96, 5.4, 9.18, 12.67],
  },
  {
    wall: [f[5], f[6]],
    wide: [
      [8.87, 17.84],
      [-7.33, 17.84],
    ],
    elbow: [E.southEast, E.southWest],
    apex: [h, 17.84],
    nominalPoint: [h, 17.04],
    lights: [1.96, 5.4, 9.18, 12.67],
  },
  {
    wall: [f[8], f[11]],
    wide: [
      [-18.26, 7.65],
      [-18.26, -8.59],
    ],
    elbow: [E.southWest, E.northWest],
    apex: [-18.26, k],
    nominalPoint: [-17.16, k],
    lights: [1.56, 4.51, 10.06, 13.08],
  },
];

function crossFinial(out, apex, angle, level) {
  const [x, y, z] = apex;
  const height = 0.61;
  const width = 0.44;
  const d = level > 1 ? 0.033 : 0.054;
  beam(out, 'iron', [x, y - 0.02, z], [x, y + height, z], d, d, iron);
  const v = [(Math.cos(angle) * width) / 2, 0, (Math.sin(angle) * width) / 2];
  beam(out, 'iron', [x - v[0], y + 0.42, z - v[2]], [x + v[0], y + 0.42, z + v[2]], d, d, iron);
  if (level > 1) {
    beam(out, 'iron', [x, y + 0.085, z], [x, y + 0.183, z], 0.067, 0.065, iron);
  }
}

function crossRoof(out, level) {
  for (const [i, { wall, wide, elbow, apex, nominalPoint, lights }] of arms.entries()) {
    const F = wallFace(wall[1], wall[0]);
    const cap = at(apex, ridge);
    for (let j = 0; j < 2; j++) {
      const a = at(elbow[j], eave);
      const b = at(wide[j], eave);
      roofPanel(out, [a, b, cap, peak], tint(shingle, j === 0 ? 1.01 : 0.948));
      const p = elbow[j];
      const q = wide[j];
      const side = wallFace(p, q);
      if (dot(side.normal, sub([h, k], p)) >= 0) fascia(out, q, p, eave, level);
      else fascia(out, p, q, eave, level);
      const innerJoints = [
        [f[12], f[1]],
        [f[1], f[4]],
        [f[4], f[7]],
        [f[7], f[12]],
      ];
      const soffitHeight = eave - 0.176;
      soffit(
        out,
        at(elbow[j], soffitHeight),
        at(wide[j], soffitHeight),
        at(wall[j], soffitHeight),
        at(innerJoints[i][j], soffitHeight),
      );
      soffit(
        out,
        at(wide[j], eave - 0.124),
        at(wall[j], eave - 0.127),
        at(nominalPoint, ridge - 0.164),
        at(apex, ridge - 0.129),
      );
      if (level > 0) {
        beam(out, 'timber', b, cap, 0.135, 0.165, oldWood);
        if (j === 0) beam(out, 'shingle', a, peak, 0.078, 0.085, tint(shingle, 0.86));
      }
    }
    // The gable wall sits behind the projecting rake and above the horizontal cornice.
    const a = F.P(0, eave - 0.12);
    const b = F.P(F.length, eave - 0.12);
    const c = at(nominalPoint, ridge - 0.16);
    const n = normalize(cross(sub(b, a), sub(c, a)));
    out.addTriangle(
      'boarding',
      'metric:uv',
      [a, b, c],
      n,
      [
        [0, 0],
        [F.length, 0],
        [F.length * 0.5, ridge - eave],
      ],
      oldWood,
    );
    fascia(out, wall[1], wall[0], eave - 0.09, level);

    if (level > 0) {
      beam(out, 'shingle', cap, peak, 0.126, 0.13, tint(shingle, 0.89));
      crossFinial(out, cap, i % 2 === 0 ? 0 : Math.PI / 2, level);
    }
    if (level > 1) {
      const peakX = dot(sub(nominalPoint, F.origin), F.along);
      for (let x = 0.35; x <= F.length - 0.28; x += 0.64) {
        const t = Math.min(x / peakX, (F.length - x) / (F.length - peakX));
        fbox(
          out,
          'timber',
          F,
          x - 0.04,
          x + 0.04,
          eave - 0.11,
          eave + (ridge - eave - 0.3) * t,
          0.008,
          0.055,
          tint(frame, 0.9),
        );
      }
    }
    for (const u of lights) light(out, F, u, 3.67, 0.65, 3.09, level, 1, 4);
  }
  if (level > 1) crossFinial(out, peak, Math.PI * 0.25, level);
}

function hips(out, plan, inner, start, top, color, level) {
  const rim = outwardRing(plan);
  const crown = outwardRing(inner);
  for (const [i, a] of rim.entries()) {
    const j = (i + 1) % rim.length;
    roofPanel(
      out,
      [at(a, start), at(rim[j], start), at(crown[j], top), at(crown[i], top)],
      tint(color, i % 2 ? 0.94 : 1.015),
    );
    fascia(out, a, rim[j], start, level, true);
    if (level > 1)
      beam(out, 'shingle', at(a, start), at(crown[i], top), 0.063, 0.068, tint(color, 0.91));
  }
}

function sacristy(out, level) {
  const base = outwardRing(annex);
  stockWalls(out, base, 2.98, masonry, 0.106);
  // Roof tiers keep fixed offsets from the generic elbow envelope in site-controls annexUV.
  const [[u0, v0], , [u1, v1]] = annex;
  const mid = (u0 + u1) / 2;
  const lower = rect(u0 - 0.43, u1 + 0.56, v0 - 0.44, v1 + 0.56);
  const frieze = rect(u0 + 0.57, u1 - 0.88, v0 + 0.64, v1 - 0.91);
  const upper = rect(u0 + 0.42, u1 - 0.71, v0 + 0.48, v1 - 0.75);
  const top = rect(mid - 0.255, mid - 0.035, v0 + 2.95, v1 - 3.22);
  hips(out, lower, frieze, 2.96, 4.74, tint(shingle, 1.07), level);
  const r = outwardRing(frieze);
  for (const [i, a] of r.entries()) {
    const b = r[(i + 1) % r.length];
    quad4(out, 'boarding', at(a, 4.71), at(b, 4.71), at(b, 5.18), at(a, 5.18), tint(oldWood, 0.82));
    if (level > 1) {
      const F = wallFace(a, b);
      for (let u = 0.46; u < F.length - 0.29; u += 0.74)
        fbox(out, 'timber', F, u - 0.049, u + 0.049, 4.77, 5.105, 0.012, 0.077, frame);
    }
  }
  hips(out, upper, top, 5.19, 7.04, tint(shingle, 1.025), level);
  quad4(
    out,
    'shingle',
    at(top[3], 7.04),
    at(top[2], 7.04),
    at(top[1], 7.04),
    at(top[0], 7.04),
    shingle,
  );
  if (level > 0)
    beam(
      out,
      'shingle',
      [mid - 0.145, 7.075, v0 + 2.92],
      [mid - 0.145, 7.075, v1 - 3.19],
      0.28,
      0.12,
      tint(shingle, 0.88),
    );

  const long = wallFace(annex[2], annex[1]);
  for (const k of [0.113, 0.361, 0.601, 0.837])
    light(out, long, k * long.length, 1.21, 0.56, 0.71, level, 1, 0);
  const short = wallFace(annex[3], annex[2]);
  door(out, short, 0.287 * short.length, 0.9, 2.0, level);
  light(out, short, 0.764 * short.length, 1.31, 0.46, 0.59, level, 0, 0);
}

function addLowerDoors(out, level) {
  const entry = wallFace(f[10], f[9]);
  door(out, entry, 0.585, 0.85, 2.34, level, true);
  const northern = wallFace(f[0], f[13]);
  door(out, northern, 7.38, 1.24, 2.39, level, true);
  const coat = wallFace(f[1], f[0]);
  light(out, coat, 4.32, 4.14, 0.77, 2.34, level, 1, 3);
  const west = wallFace(f[7], f[6]);
  light(out, west, 5.08, 4.14, 0.77, 2.34, level, 1, 3);
}

function build(out, level) {
  const local = shifted(out);
  stockWalls(local, outwardRing(f), eave - 0.14, l, 0.12);
  crossRoof(local, level);
  sacristy(local, level);
  addLowerDoors(local, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
