import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.71 },
};
const C = {
  stone: rgb('c4b69a'),
  trim: rgb('cfbea1'),
  roof: rgb('a0806b'),
  slate: rgb('666d70'),
  wood: rgb('78604e'),
  glass: rgb('616869'),
  stoneDark: rgb('a89981'),
};
const { grade, foundation, churchParts: parts } = site,
  F = wallFace(...site.front);
const Y = (y) => grade + y,
  B = foundation - grade;
const P = (u, y, d) => F.P(u, Y(y), d);
const XZ = ([x, , z]) => [x, z];
const faces = (ring) => outwardRing(ring).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const center = (r) => r.reduce(([x, z], [a, b]) => [x + a / r.length, z + b / r.length], [0, 0]);
const wallPos = ([x, z]) => {
  const d = [x - F.origin[0], z - F.origin[1]];
  return [F.along, F.normal].map(([u, v]) => u * d[0] + v * d[1]);
};
function simplified(r, minimum = 1.6) {
  const q = [];
  for (const p of r)
    if (!q.length || Math.hypot(p[0] - q.at(-1)[0], p[1] - q.at(-1)[1]) > minimum) q.push(p);
  if (q.length > 3 && Math.hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < minimum) q.pop();
  return q.length >= 3 ? q : r;
}
function blocks(out, polys, y, h, slot = 'stone', tint = C.stone, roof = 'roof') {
  for (const [r, ...holes] of polys)
    extrude(out, slot, r, Y(y), Y(h), tint, { holes, topSlot: roof, topColor: C[roof] });
}
function rise(out, { u: [a, b], d: [d, e], low, high }, slot, level, across = false) {
  const c = (a + b) * 0.5,
    m = (d + e) * 0.5;
  const points = across ? [XZ(P(a, 0, m)), XZ(P(b, 0, m))] : [XZ(P(c, 0, d)), XZ(P(c, 0, e))];
  gableRoof(out, slot, ...points, across ? e - d : b - a, Y(low), Y(high), C[slot], {
    overhang: level === 0 ? 0.07 : 0.18,
    endSlot: 'stone',
    endColor: C.stone,
  });
}
function lip(out, F, l, r, y, h, d = 0.18) {
  fbox(out, 'trim', F, l, r, Y(y), Y(y + h), -0.15, d, C.trim);
}
function aperture(out, S, u, b, w, h, level, { door = false, round = false } = {}) {
  const slot = door ? 'wood' : 'glass';
  if (level <= 2) {
    const r = w * 0.5,
      s = b + h - r,
      at = (x, y) => S.P(u + x, Y(y), 0.047);
    const contour = round
      ? [
          [r, 0],
          [0.76 * r, 0.68 * r],
          [0, r],
          [-0.76 * r, 0.68 * r],
          [-r, 0],
        ]
      : [
          [r, 0],
          [0.72 * r, 0.8 * r],
          [0, 1.51 * r],
          [-0.72 * r, 0.8 * r],
          [-r, 0],
        ];
    const lo = round ? s : b + h - 1.51 * r;
    fan(out, slot, [at(-r, b), at(r, b), ...contour.map(([x, y]) => at(x, lo + y))], C[slot]);
    if (level === 2 && !door) {
      const d = 0.061;
      quad4(
        out,
        'trim',
        S.P(u - 0.033, Y(b), d),
        S.P(u + 0.033, Y(b), d),
        S.P(u + 0.02, Y(lo + r * 0.73), d),
        S.P(u - 0.02, Y(lo + r * 0.73), d),
        C.trim,
      );
    }
  } else {
    opening(out, S, u, Y(b), w, h, {
      head: round ? 'round' : 'pointed',
      d: 0.055,
      glassSlot: slot,
      glass: C[slot],
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: door ? 0.235 : 0.126,
      frameDepth: 0.13,
      mullions: door ? 0 : w > 1.6 ? 2 : 1,
      sill: !door,
      transoms: level === 3 && !door ? 1 : 0,
    });
  }
}
function rose(out, u, y, level) {
  const r = 3.25,
    d = 0.676,
    n = level === 0 ? 10 : level === 1 ? 16 : 28;
  const at = (a, b, z) => P(u + b * Math.cos(a), y + b * Math.sin(a), z);
  const disk = Array.from({ length: n }, (_, i) => at((Math.PI * 2 * i) / n, r, d));
  fan(out, 'glass', disk, C.glass);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    quad4(
      out,
      'trim',
      at(b, r, d + 0.019),
      at(a, r, d + 0.019),
      at(a, r + 0.22, d + 0.058),
      at(b, r + 0.22, d + 0.058),
      C.trim,
    );
  }
  if (level >= 1) {
    const rays = level === 1 ? 12 : 18;
    for (let j = 0; j < rays; j++) {
      const a = (j * Math.PI * 2) / rays;
      quad4(
        out,
        'trim',
        at(a - 0.048, 0.44, d + 0.043),
        at(a - 0.022, r, d + 0.043),
        at(a + 0.021, r, d + 0.043),
        at(a + 0.049, 0.44, d + 0.043),
        C.trim,
      );
    }
    fan(
      out,
      'trim',
      Array.from({ length: 10 }, (_, i) => at((i * Math.PI) / 5, 0.52, d + 0.063)),
      C.trim,
    );
  }
}
function west(out, mesh, level) {
  const L = F.length,
    low = L * 0.183,
    high = L * 0.815,
    u = L * 0.5;
  fbox(out, 'stone', F, low, high, Y(-0.02), Y(33.52), -1.58, 0.55, C.stone);
  tri(
    out,
    'stone',
    P(low - 0.34, 33.51, 0.548),
    P(high + 0.31, 33.51, 0.548),
    P(u, 39.18, 0.548),
    C.stone,
  );
  for (const [b, h] of [
    [7.69, 0.35],
    [17.2, 0.28],
    [22.07, 0.37],
    [30.9, 0.29],
    [33.31, 0.36],
  ])
    lip(out, F, low - 0.45, high + 0.45, b, h, 0.75);
  const front = wallFace(XZ(P(0, 0, 0.556)), XZ(P(L, 0, 0.556)));
  for (const [j, q] of [0.249, 0.5, 0.755].entries()) {
    aperture(out, front, L * q, 0.33, j === 1 ? 2.99 : 2.12, j === 1 ? 6.6 : 5.81, level, {
      door: true,
    });
    aperture(out, front, L * q, 9.11, j === 1 ? 2.39 : 1.78, j === 1 ? 7.48 : 6.68, level);
  }
  rose(out, u, 26.82, level);
  if (level >= 1) {
    for (const q of [0.273, 0.324, 0.687, 0.734])
      aperture(out, front, L * q, 19.52, 1.02, 3.83, level);
    aperture(out, front, u, 34.21, 1.91, 3.23, level);
    for (const q of [0.21, 0.348, 0.651, 0.786])
      fbox(out, 'trim', F, L * q - 0.12, L * q + 0.12, Y(7.8), Y(31.31), 0.53, 0.72, C.trim);
  }
  for (const [i, ps] of parts.westTowers.entries()) {
    const [r] = ps[0],
      g = level === 0 ? simplified(r, 2.4) : r;
    const e = 42.55 + i * 0.48,
      c = center(g),
      peak = 62.5 + i * 1.11;
    blocks(mesh, [[g]], B, e);
    lathe(
      out,
      'slate',
      c,
      [
        [Y(e - 0.04), 2.82, 2.82],
        [Y(e + 1.19), 2.65, 2.65],
        [Y(peak), 0.042, 0.042],
      ],
      level === 0 ? 6 : 8,
      C.slate,
      { rotation: Math.PI / 8 + Math.atan2(F.along[1], F.along[0]) },
    );
    if (level >= 1) {
      for (const S of faces(g).filter((S) => S.length > 2.4)) {
        for (const [b, h] of [
          [18.05, 0.26],
          [28.57, 0.28],
          [33.97, 0.25],
          [41.92, 0.43],
        ]) {
          lip(out, S, 0, S.length, b, h, 0.22);
        }
        const bays = S.length > 3.4 ? [0.3, 0.7] : [0.5];
        for (const q of bays) {
          aperture(out, S, S.length * q, 31.18, 1.29, 5.07, level, { round: true });
          aperture(out, S, S.length * q, 36.67, 1.32, 4.81, level, { round: true });
        }
      }
      for (const [j, p] of g
        .filter((_, j) => j % 2 === 0)
        .slice(0, 4)
        .entries()) {
        const n = level === 1 ? 4 : 6;
        const v = [c[0] + (p[0] - c[0]) * 0.88, c[1] + (p[1] - c[1]) * 0.88];
        lathe(
          out,
          'slate',
          v,
          [
            [Y(e - 0.1), 0.4, 0.4],
            [Y(e + 3.73 + j * 0.12), 0.025, 0.025],
          ],
          n,
          C.slate,
        );
      }
    }
  }
}
function polygonRoof(out, r, holes, y, slot) {
  const temp = new MeshBufferBuilder();
  if (!temp.addCap('roof', 'palette:#ffffff', r, holes, y, [0, 1, 0], () => [0, 0], C[slot]))
    return;
  const { positions, indices } = temp.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const p = [0, 1, 2].map((j) =>
      Array.from(positions.slice(indices[i + j] * 3, indices[i + j] * 3 + 3)),
    );
    tri(out, slot, ...p, C[slot]);
  }
}
function east(out, mesh, level) {
  const foundations = level === 0 ? simplified(site.outline, 4.3) : site.outline;
  blocks(mesh, [[foundations]], B, 12.76, 'stone', C.stone);
  for (const [shape, eave, ridge, range] of [
    [parts.nave, 25.47, 36.31, { u: [6.2, 23.85], d: [-62.45, -6.11] }],
    [parts.choir, 24.81, 34.64, { u: [5.41, 25.82], d: [-108.72, -80.89] }],
    [parts.cross, 23.17, 33.36, { u: [-11.81, 45.12], d: [-81.05, -62.3] }],
  ]) {
    blocks(mesh, shape, 12.7, eave);
    rise(out, { ...range, low: eave, high: ridge }, 'roof', level, shape === parts.cross);
    if (level >= 1) {
      for (const [r] of shape) {
        for (const S of faces(r).filter((S) => S.length > 7)) {
          const n = Math.floor(S.length / (level === 1 ? 7.2 : 5.25));
          for (let i = 0; i < n; i++)
            aperture(out, S, (S.length * (i + 0.52)) / n, eave - 7.12, 1.64, 4.72, level);
        }
      }
    }
  }
  for (const [r] of parts.apse) {
    const q = level === 0 ? simplified(r, 3.2) : r;
    blocks(mesh, [[q]], 12.71, 19.52);
    const c = center(q),
      a = outwardRing(q),
      hi = 29.2;
    const h = a.map(([x, z]) => [c[0] + (x - c[0]) * 0.2, Y(hi), c[1] + (z - c[1]) * 0.2]);
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      quad4(
        out,
        'roof',
        [a[i][0], Y(19.49), a[i][1]],
        [a[j][0], Y(19.49), a[j][1]],
        h[j],
        h[i],
        C.roof,
      );
    }
    polygonRoof(out, h.map(XZ), [], () => Y(hi), 'roof');
    if (level >= 1)
      for (const S of faces(q).filter((S) => S.length > 3.15))
        aperture(out, S, S.length * 0.5, 8.55, 1.62, 7.69, level);
  }
  if (level >= 1) {
    for (const side of [0, 1]) {
      const rail = side === 0 ? 0.57 : 31.13;
      for (let i = 0; i < 8; i++) {
        const d = -11.23 - i * 6.55,
          u = rail + (side === 0 ? -1 : 1) * 0.055 * i;
        const S = wallFace(XZ(P(u - 0.51, 0, d)), XZ(P(u + 0.51, 0, d)));
        fbox(out, 'stone', S, 0, S.length, Y(9.04), Y(16.3 + i * 0.043), -0.13, 0.91, C.stone);
        fbox(
          out,
          'trim',
          S,
          -0.07,
          S.length + 0.09,
          Y(16.21),
          Y(16.55 + i * 0.043),
          -0.14,
          0.97,
          C.trim,
        );
        if (level >= 2) {
          const s = side === 0 ? 1 : -1;
          const a = P(u, 16.45, d),
            b = P(u + s * 4.78, 22.15, d),
            c = P(u + s * 4.79, 21.05, d),
            e = P(u, 15.35, d);
          quad4(out, 'stone', a, b, c, e, C.stone);
          quad4(out, 'stone', e, c, b, a, C.stone);
        }
      }
    }
  }
}
function abbey(out, mesh, level) {
  const raw = level === 0 ? site.abbey.map((r) => r.map((x) => simplified(x, 2.5))) : site.abbey;
  blocks(mesh, raw, B, 10.81);
  for (const { sections, across, span, middle } of site.wings) {
    const half = (span[1] - span[0]) * 0.5;
    const height = (p) =>
      Y(10.78 + 4.84 * (1 - Math.min(1, Math.abs(wallPos(p)[across ? 0 : 1] - middle) / half)));
    for (const [r, ...holes] of sections) {
      const q = level === 0 ? simplified(r, 1.65) : r;
      polygonRoof(out, q, holes, height, 'roof');
      // Carry the walls on up to the roof wherever it passes over them above their top.
      const onRidge = (p) => Math.abs(wallPos(p)[across ? 0 : 1] - middle) < 0.1;
      const base = Y(10.78);
      const walls = outwardRing(q);
      for (const [i, a] of walls.entries()) {
        const b = walls[(i + 1) % walls.length];
        if (onRidge(a) && onRidge(b)) continue;
        const [ya, yb] = [height(a), height(b)];
        const [A, B] = [a, b].map(([x, z]) => [x, base, z]);
        if (yb - base > 0.06) tri(out, 'stone', A, B, [b[0], yb, b[1]], C.stone);
        if (ya - base > 0.06) tri(out, 'stone', A, [b[0], yb, b[1]], [a[0], ya, a[1]], C.stone);
      }
    }
  }
  if (level === 0) return;
  const court = outwardRing(site.courtyard).reverse();
  for (const ring of [site.abbey[0][0], court]) {
    for (const S of faces(ring)) {
      if (S.length < 5.3) continue;
      const inside = ring === court,
        F = inside
          ? wallFace(
              S.P(S.length, 0).filter((_, i) => i !== 1),
              S.origin,
            )
          : S;
      const n = Math.max(1, Math.round(F.length / (level === 1 ? 5.8 : 3.6)));
      for (let j = 0; j < n; j++) {
        const u = (F.length * (j + 0.5)) / n;
        if (level >= 2 || inside) aperture(out, F, u, 1.01, 1.46, 3.43, level, { round: inside });
        aperture(out, F, u, 6.09, 1.34, 2.89, level);
      }
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  east(out, mesh, level);
  west(out, mesh, level);
  abbey(out, mesh, level);
}
export const buildSkyline = outward((out) => draw(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => draw(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => draw(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => draw(out, 3), { grade: -5, maxTriangles: 64000 });
export const buildMaster = buildCloseup;
