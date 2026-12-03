import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.63 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  timber: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.9 },
  blocks: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
};
const c = {
  warm: rgb('cdc6b5'),
  stone: rgb('c4baa8'),
  pale: rgb('ddd7c4'),
  plinth: rgb('b6b3a8'),
  dark: rgb('575f5f'),
  edging: rgb('717e7d'),
  steel: rgb('646f6f'),
  portalSoffit: rgb('76978f'),
  glass: rgb('708b90'),
  paleGlass: rgb('829b9e'),
  dimGlass: rgb('536c74'),
  orange: rgb('c07b52'),
  wood: rgb('977451'),
  lightWood: rgb('b19466'),
  porch: rgb('aca692'),
  darkBlock: rgb('79928e'),
  mortar: rgb('8e9892'),
  lightBlock: rgb('abbab2'),
  roof: rgb('aaa99c'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addQuad(slot, ref, p, n, uv, color) {
    out.addQuad(slot, ref, p.map(W), W(n), uv, color);
  },
  addTriangle(slot, ref, p, n, uv, color) {
    out.addTriangle(slot, ref, p.map(W), W(n), uv, color);
  },
});
const L = -23.91,
  R = 24.97,
  N = -5.68,
  S = 8.49,
  foundation = -1.33,
  base = 3.32;
const floors = [base, 6.43, 9.41, 12.39, 15.36, 18.4, 21.36, 24.3];
const north = wallFace([R, N], [L, N]),
  south = wallFace([L, S], [R, S]);
const west = wallFace([L, N], [L, S]),
  east = wallFace([R, S], [R, N]);
const sharedUV = [
  [0.17, 0.21],
  [0.83, 0.21],
  [0.83, 0.82],
  [0.17, 0.82],
];
const outer = site.plan;
const { entries } = site;
const rectangle = (l, r, n, s) => [
  [l, n],
  [l, s],
  [r, s],
  [r, n],
];
function face(out, key, f, a, b, lo, hi, d, color) {
  if (b - a < 0.005 || hi - lo < 0.005) return;
  const p = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (key === 'glass')
    out.addQuad(key, 'metric:uv', p, [f.normal[0], 0, f.normal[1]], sharedUV, color);
  else quad4(out, key, ...p, color);
}
function roof(out, r, h, color) {
  const ids = earcut(r.flat()),
    p = ([x, z]) => [x, h, z];
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => r[j]);
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
    if (cross < 0) tri(out, 'roof', p(a), p(b), p(d), color);
    else tri(out, 'roof', p(a), p(d), p(b), color);
  }
}
function pane(out, f, a, b, lo, hi, d, count, detail, seed) {
  const w = (b - a) / count;
  for (let i = 0; i < count; i++) {
    const x = a + i * w,
      edge = x + w;
    const shade =
      (5 * seed + i) % 13 < 3 ? c.paleGlass : (i + seed) % 7 === 3 ? c.dimGlass : c.glass;
    face(out, 'glass', f, x + 0.017, edge - 0.015, lo, hi, d, shade);
    face(out, 'steel', f, x - 0.017, x + 0.022, lo, hi, d + 0.017, c.dark);
    if (detail >= 2 && (i + seed) % 6 === 1)
      face(
        out,
        'steel',
        f,
        x + 0.021,
        edge - 0.022,
        lo + (hi - lo) * 0.58,
        lo + (hi - lo) * 0.58 + 0.03,
        d + 0.016,
        c.edging,
      );
  }
  for (const y of [lo, hi - 0.046]) face(out, 'steel', f, a, b, y, y + 0.048, d + 0.02, c.steel);
}
function bricks(out, f, a, b, lo, hi, d, detail) {
  face(out, 'blocks', f, a, b, lo, hi, d, c.mortar);
  const cols = detail >= 2 ? Math.ceil((b - a) / 0.36) : detail === 1 ? 5 : 1;
  const rows = detail >= 2 ? Math.ceil((hi - lo) / 0.33) : 2;
  const w = (b - a) / cols,
    h = (hi - lo) / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const x = a + i * w,
        y = lo + j * h;
      face(
        out,
        'blocks',
        f,
        x + w * 0.062,
        x + w * 0.942,
        y + h * 0.065,
        y + h * 0.942,
        d + 0.014,
        (i * 3 + j * 7) % 19 === 4 ? c.lightBlock : c.darkBlock,
      );
    }
}
function railing(out, f, a, b, lo, d, detail) {
  const height = 0.91,
    count = detail >= 2 ? Math.ceil((b - a) / (detail === 3 ? 0.73 : 1.01)) : detail === 1 ? 10 : 4;
  for (let i = 0; i <= count; i++) {
    const x = a + ((b - a) * i) / count;
    face(out, 'steel', f, x - 0.021, x + 0.021, lo, lo + height, d, c.steel);
  }
  for (const h of detail >= 2 ? [0.08, 0.38, 0.65, height] : [0.18, height])
    face(out, 'steel', f, a, b, lo + h, lo + h + 0.054, d + 0.012, c.dark);
}
function apartmentBands(out, f, detail, isNorth) {
  const width = f.length;
  face(out, 'concrete', f, 0, width, base, 24.31, -0.059, c.dark);
  for (let level = 0; level < floors.length - 1; level++) {
    const low = floors[level],
      top = floors[level + 1],
      balcony = level > 0 && level % 2 === (isNorth ? 0 : 1);
    const count = detail === 3 ? 26 : detail === 2 ? 21 : detail === 1 ? 15 : 9;
    const projection = balcony ? (isNorth ? 2.19 : 2.07) : 0.129;
    const y0 = low + 0.25,
      y1 = top - 0.268;
    pane(out, f, 0.07, width - 0.07, y0, y1, 0.015, count, detail, level + (isNorth ? 0 : 5));
    fbox(out, 'steel', f, 0, width, low - 0.176, low + 0.069, -0.11, projection, c.edging, {
      bottom: true,
    });
    if (balcony) {
      railing(out, f, 0.04, width - 0.04, low + 0.079, projection - 0.044, detail);
      if (detail >= 1)
        for (const j of [6, 13, 20]) {
          const x = (j / 26) * width;
          fbox(
            out,
            'steel',
            f,
            x - 0.035,
            x + 0.035,
            low + 0.071,
            low + 1.33,
            0.043,
            projection - 0.06,
            c.steel,
          );
        }
    }
    if (detail >= 1 && level >= 1) {
      const show = isNorth
        ? level % 2 === 1
          ? [2, 8, 13]
          : [5, 9, 17]
        : level % 2 === 1
          ? [4, 10, 19]
          : [6, 12, 20];
      for (const j of show) {
        const x = (j * width) / 26,
          b = x + (width * (j === 13 ? 2 : 1.35)) / 26;
        if (j % 3 === 0) {
          face(out, 'timber', f, x, b, y0 + 0.013, y1 - 0.064, 0.071, j % 2 ? c.wood : c.lightWood);
          if (detail >= 2)
            for (const k of [0.23, 0.48, 0.73]) {
              const y = y0 + (y1 - y0) * k;
              face(out, 'timber', f, x, b, y, y + 0.023, 0.079, c.lightWood);
            }
        } else {
          const y = y1 - 0.41,
            d = balcony ? 1.94 : 1.34;
          quad4(
            out,
            'timber',
            f.P(x, y, d),
            f.P(b, y, d),
            f.P(b, y1, 0.168),
            f.P(x, y1, 0.168),
            c.orange,
          );
          face(out, 'timber', f, x, b, y - 0.126, y, d, c.orange);
        }
      }
    }
    if (detail >= 1)
      face(out, 'steel', f, 0.04, width - 0.04, top - 0.243, top - 0.149, 0.07, c.steel);
  }
  for (const end of [0, width - 0.066])
    face(out, 'concrete', f, end, end + 0.066, base, 24.36, 0.109, c.steel);
}
function endWalls(out, detail) {
  for (const [f, isWest] of [
    [west, true],
    [east, false],
  ]) {
    face(out, 'limestone', f, 0, f.length, base, 24.35, 0, c.stone);
    if (detail >= 1) {
      const mid = f.length * (isWest ? 0.51 : 0.54);
      for (const [i, [lo, hi, w]] of [
        [5.19, 7.59, 4.41],
        [8.74, 9.94, 2.26],
        [11.25, 13.83, 4.43],
        [14.9, 16.08, 2.26],
        [17.48, 19.96, 4.43],
        [21.18, 22.54, 2.38],
      ].entries()) {
        const a = mid - w / 2,
          b = mid + w / 2;
        if (i % 2 === 0) bricks(out, f, a, b, lo, hi, 0.035, detail);
        else pane(out, f, a, b, lo, hi, 0.037, 2, detail, i);
        fbox(
          out,
          'limestone',
          f,
          a - 0.08,
          b + 0.08,
          lo - 0.083,
          lo + 0.008,
          -0.021,
          0.123,
          c.pale,
        );
      }
    } else {
      for (const h of [6, 12, 18.1])
        face(out, 'blocks', f, f.length * 0.34, f.length * 0.67, h, h + 1.8, 0.025, c.darkBlock);
    }
  }
}
function plinth(out, detail) {
  // The three sections on the north edge leave the original two recessed entrances uncovered.
  for (let i = 0; i < outer.length; i++) {
    const f = wallFace(outer[i], outer[(i + 1) % outer.length]);
    const northEdge = i === 11 || i === 12,
      rounded = i < 5,
      garage = i === 7;
    const intervals = northEdge
      ? entries
          .map(({ x, width }) => {
            const d = (x - f.origin[0]) / f.along[0];
            return [d - width / 2, d + width / 2];
          })
          .sort((a, b) => a[0] - b[0])
      : [];
    let at = 0;
    for (const [lo, hi] of [...intervals, [f.length, f.length]]) {
      const a = Math.max(0, at),
        b = Math.min(f.length, lo);
      if (b > a) {
        face(out, 'limestone', f, a, b, foundation, base - 0.023, 0, rounded ? c.stone : c.plinth);
        if (northEdge || rounded)
          pane(
            out,
            f,
            a + 0.12,
            b - 0.12,
            0.57,
            2.32,
            0.016,
            Math.max(1, Math.round((b - a) / (detail > 1 ? 1.27 : 3.3))),
            detail,
            i,
          );
      }
      at = Math.max(at, hi);
    }
    if (garage) {
      const count = detail === 0 ? 5 : 10;
      for (let j = 0; j < count; j++) {
        const a = 1.2 + (j * (f.length - 2.2)) / count,
          b = a + (f.length - 2.2) / count - 0.36;
        face(out, 'steel', f, a, b, 0.25, 2.53, 0.022, j % 3 === 1 ? c.steel : c.dark);
        if (detail >= 1) face(out, 'steel', f, a + 0.07, b - 0.06, 2.15, 2.42, 0.039, c.edging);
      }
    }
    if (!northEdge) face(out, 'concrete', f, 0, f.length, base - 0.22, base, 0.045, c.pale);
    if (rounded) {
      fbox(
        out,
        'roof',
        f,
        -0.024,
        f.length + 0.024,
        base - 0.06,
        base + 0.104,
        -0.22,
        0.07,
        c.warm,
      );
      railing(out, f, 0.06, f.length - 0.06, base + 0.105, -0.104, 0);
    }
  }
  const terrace = [...outer.slice(0, 12)];
  for (const { x, width } of entries.toReversed()) {
    const east = x + width / 2,
      west = x - width / 2;
    terrace.push([east, -11.57], [east, -6.72], [west, -6.72], [west, -11.57]);
  }
  roof(out, terrace, base, c.porch);
  for (const { x, grade, width, paving } of entries) {
    for (let i = 0; i + 1 < paving.length; i++) {
      const [[a, b], [d, e]] = paving.slice(i, i + 2);
      quad4(out, 'roof', a, b, e, d, c.porch);
    }
    const f = wallFace([x + width / 2, -11.59], [x - width / 2, -11.59]);
    const inner = -4.74,
      top = 4.61;
    for (const [a, b] of [
      [-0.19, 0.115],
      [f.length - 0.12, f.length + 0.2],
    ])
      fbox(out, 'limestone', f, a, b, grade - 0.16, top, inner, 0, c.pale, { bottom: true });
    fbox(
      out,
      'concrete',
      f,
      -0.231,
      f.length + 0.231,
      top - 0.22,
      top + 0.031,
      inner,
      0.071,
      c.pale,
      { bottom: true },
    );
    face(out, 'concrete', f, 0.105, f.length - 0.105, grade, top - 0.26, inner, c.porch);
    face(
      out,
      'glass',
      f,
      0.27,
      f.length - 0.27,
      grade + 0.059,
      grade + 2.33,
      inner + 0.019,
      c.dimGlass,
    );
    face(
      out,
      'steel',
      f,
      f.length / 2 - 0.027,
      f.length / 2 + 0.03,
      grade + 0.059,
      grade + 2.31,
      inner + 0.035,
      c.steel,
    );
    bricks(out, f, 0.23, f.length - 0.23, grade + 2.52, top - 0.3, inner + 0.031, detail);
    quad4(
      out,
      'concrete',
      f.P(0, top - 0.225, 0),
      f.P(0, top - 0.225, inner),
      f.P(f.length, top - 0.225, inner),
      f.P(f.length, top - 0.225, 0),
      c.portalSoffit,
    );
  }
}
function rooftop(out, detail) {
  const a = rectangle(L, R, N, S);
  roof(out, a, 24.3, c.roof);
  for (const f of [north, south]) {
    fbox(out, 'steel', f, 0, f.length, 24.04, 24.33, -0.06, 1.08, c.edging, { bottom: true });
    railing(out, f, 0.04, f.length - 0.055, 24.34, 0.99, detail);
  }
  const l = L + 1.2,
    r = R - 1.04,
    n = N + 1.84,
    s = S - 1.86,
    y = 26.47;
  roof(out, rectangle(l, r, n, s), y, c.roof);
  for (const f of [wallFace([r, n], [l, n]), wallFace([l, s], [r, s])]) {
    face(out, 'concrete', f, 0, f.length, 24.3, y, -0.033, c.dark);
    pane(
      out,
      f,
      0.08,
      f.length - 0.08,
      24.53,
      y - 0.16,
      0,
      detail === 3 ? 23 : detail === 2 ? 19 : 12,
      detail,
      2,
    );
    fbox(out, 'steel', f, 0, f.length, y - 0.11, y + 0.064, -0.12, 0.36, c.edging, {
      bottom: true,
    });
  }
  for (const f of [wallFace([l, n], [l, s]), wallFace([r, s], [r, n])]) {
    face(out, 'limestone', f, 0, f.length, 24.3, y, 0, c.stone);
    if (detail >= 1)
      pane(out, f, f.length * 0.39, f.length * 0.69, 24.74, 25.96, 0.019, 3, detail, 2);
  }
  for (const x of [-12.5, 12.1]) {
    const segments = detail === 3 ? 8 : detail === 2 ? 6 : 4,
      z = -0.46;
    for (let i = 0; i < segments; i++) {
      const a = i / segments,
        b = (i + 1) / segments;
      const az = z - 1.36 + 2.72 * a,
        bz = z - 1.36 + 2.72 * b,
        ay = y + 0.04 + 0.44 * Math.sin(Math.PI * a),
        by = y + 0.04 + 0.44 * Math.sin(Math.PI * b);
      quad4(
        out,
        'blocks',
        [x - 1.8, ay, az],
        [x - 1.8, by, bz],
        [x + 1.8, by, bz],
        [x + 1.8, ay, az],
        c.lightBlock,
      );
      if (detail >= 1)
        quad4(
          out,
          'steel',
          [x - 1.85, ay + 0.01, az],
          [x - 1.85, by + 0.01, bz],
          [x - 1.78, by + 0.01, bz],
          [x - 1.78, ay + 0.01, az],
          c.edging,
        );
    }
  }
  if (detail >= 2) {
    for (const x of [-20.15, 19.4])
      abox(out, 'concrete', [x, 26.45, 3.64], [x + 0.78, 27.13, 4.45], c.stone);
  }
}
function build(out, detail) {
  const mesh = rotate(out);
  plinth(mesh, detail);
  apartmentBands(mesh, north, detail, true);
  apartmentBands(mesh, south, detail, false);
  endWalls(mesh, detail);
  rooftop(mesh, detail);
}
export function buildSkyline(out) {
  const mesh = rotate(out);
  for (let i = 0; i < outer.length; i++) {
    const f = wallFace(outer[i], outer[(i + 1) % outer.length]);
    face(mesh, 'limestone', f, 0, f.length, foundation, base, 0, c.stone);
  }
  roof(mesh, outer, base, c.porch);
  for (const [f, odd] of [
    [north, false],
    [south, true],
  ]) {
    for (let level = 0; level < floors.length - 1; level++) {
      const lo = floors[level],
        hi = floors[level + 1],
        balcony = level > 0 && Boolean(level % 2) === odd;
      pane(mesh, f, 0.07, f.length - 0.07, lo + 0.24, hi - 0.22, 0, 6, 0, level);
      face(mesh, 'steel', f, 0, f.length, hi - 0.24, hi, 0.022, c.edging);
      fbox(
        mesh,
        'steel',
        f,
        0,
        f.length,
        lo - 0.157,
        lo + 0.06,
        -0.023,
        balcony ? 2.16 : 0.1,
        c.steel,
        { bottom: true },
      );
    }
  }
  endWalls(mesh, 0);
  rooftop(mesh, 0);
}
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
