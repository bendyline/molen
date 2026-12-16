import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const [center, gateZ] = site.gateAxisPlan;
// Generic plan dimensions (see site-controls layout.rule); the pier, scroll, urn and trough forms follow
// the CC photograph by Sailko.
const L = site.layout;
const limestone = 'limestone',
  worn = 'worn',
  clay = 'clay';
const c = palette({
  limestone: 'a8a593',
  face: 'b5b3a3',
  coping: 'bcb6a5',
  riser: 'a19e8f',
  tread: 'b7ae98',
  aged: '8d8a7c',
  dark: '76766b',
  moss: '909281',
  mortar: '888478',
  inside: '514e45',
  clay: 'a17659',
  clayLit: 'b78c66',
  clayShade: '8d654e',
  urnCap: 'c19a70',
  relief: '9e9c89',
});
export const surfaces = {
  limestone: surface('trim', 'stone_limestone_raw', 0.94),
  worn: surface('wall', 'stone_limestone_weathered', 0.98),
  clay: surface('trim', 'stone_sandstone_raw', 0.93),
};

const up = [0, 1, 0],
  down = [0, -1, 0],
  front = [0, 0, 1];
const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const block = (out, slot, x, X, z, Z, y, Y, color) => box(out, slot, [x, y, z], [X, Y, Z], color);
const at = ([x, z], y) => [x, y, z];
const apronY = ([x, z]) => 0.224 + (x - center) * 0.028 - 0.033 * z;
const lipY = ([x, z]) => 0.055 + (x - center) * 0.029 - 0.039 * z;
const upperY = ([x, z]) =>
  0.776 +
  (x - center) * 0.034 +
  Math.max(0, (gateZ - z) / (gateZ - site.pavingJoin.z)) *
    (site.pavingJoin.height - 0.776 - (0 - center) * 0.034);
const rimBottom = () => site.base;
const pt = (x, z) => [center + x, z];

function triangulated(out, slot, points, top, target, color) {
  const triangles = earcut(points.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const verts = triangles.slice(i, i + 3).map((k) => at(points[k], top(points[k])));
    face(out, slot, verts, target, color);
  }
}

function shapedPlatform(out, polygon, bottom, top, topColor, wallColor) {
  const sign = areaSign(polygon);
  for (const [a, b] of pairs(closed(polygon))) {
    const f = edge(a, b, sign);
    face(
      out,
      worn,
      [at(a, bottom(a)), at(b, bottom(b)), at(b, top(b)), at(a, top(a))],
      f.normal,
      wallColor,
    );
  }
  triangulated(out, limestone, polygon, top, up, topColor);
}

const apron = Array.from({ length: 17 }, (_, i) => {
  const t = (Math.PI * i) / 16;
  return pt(L.apronHalf * Math.cos(t), L.flightFoot + L.apronDepth * Math.sin(t));
});
const apronInset = apron.map(([x, z]) => [mix(center, x, 0.928), mix(L.flightFoot, z, 0.879)]);

function stoneApron(out, lod) {
  shapedPlatform(out, apron, rimBottom, lipY, c.coping, c.riser);
  shapedPlatform(out, apronInset, (p) => lipY(p) - 0.028, apronY, c.tread, c.riser);
  if (lod > 1) {
    // Generic joint lines at 30, 55 and 80 % of the inset apron depth.
    const stripes = [0.3, 0.55, 0.8].map((f) => {
      const half = 0.85 * 0.928 * L.apronHalf * Math.sqrt(1 - f * f);
      return [-half, L.flightFoot + 0.879 * L.apronDepth * f, half];
    });
    for (const [x, z, X] of stripes) {
      const a = pt(x, z),
        b = pt(X, z + 0.013);
      face(
        out,
        worn,
        [
          at(a, apronY(a) + 0.002),
          at(b, apronY(b) + 0.002),
          at([b[0], b[1] + 0.026], apronY(b) + 0.002),
          at([a[0], a[1] + 0.027], apronY(a) + 0.002),
        ],
        up,
        c.mortar,
      );
    }
  }
}

function flight(s, t) {
  const inX = mix(L.flightInner[0], L.flightInner[1], t);
  const z = mix(L.flightFoot, L.flightTop, t);
  return [pt(s * inX, z), pt(s * L.flightOuter, z)];
}

function stepHeight(point, fraction) {
  return mix(apronY(point) - 0.035, upperY(point), fraction);
}

function flightGeometry(out, s, lod) {
  const count = 6;
  const parts = lod > 1 ? 4 : 2;
  const shape = (row, amount) => [
    mix(row[0][0], row[1][0], amount),
    mix(row[0][1], row[1][1], amount) + 0.12 * Math.sin(amount * Math.PI),
  ];
  for (let i = 0; i < count; i++) {
    const lo = i / count,
      hi = (i + 1) / count;
    const a = flight(s, lo),
      b = flight(s, hi);
    for (let j = 0; j < parts; j++) {
      const u = j / parts,
        v = (j + 1) / parts;
      const A = shape(a, u),
        B = shape(a, v),
        C = shape(b, v),
        D = shape(b, u);
      const y = (p) => stepHeight(p, hi);
      face(
        out,
        limestone,
        [at(A, y(A)), at(B, y(B)), at(C, y(C)), at(D, y(D))],
        up,
        i % 2 ? c.tread : c.coping,
      );
      face(
        out,
        worn,
        [
          at(A, stepHeight(A, lo) - 0.006),
          at(B, stepHeight(B, lo) - 0.006),
          at(B, y(B)),
          at(A, y(A)),
        ],
        front,
        c.riser,
      );
      if (lod > 1 && j % 2 === 0) {
        const seamA = shape(a, u + 0.003),
          seamB = shape(b, u + 0.003);
        const seamC = shape(b, u + 0.008),
          seamD = shape(a, u + 0.008);
        face(
          out,
          worn,
          [seamA, seamB, seamC, seamD].map((p) => at(p, y(p) + 0.0019)),
          up,
          c.mortar,
        );
      }
    }
    const [outside, end] = [a[1], b[1]];
    face(
      out,
      worn,
      [
        at(outside, site.base),
        at(end, site.base),
        at(end, stepHeight(end, hi)),
        at(outside, stepHeight(outside, hi)),
      ],
      [s, 0, 0],
      c.aged,
    );
  }
}

function landing(out, lod) {
  const inner = [
    ...Array.from({ length: 7 }, (_, i) => flight(-1, 1 - i / 6)[0]),
    ...[-0.75, -0.38, 0, 0.38, 0.75].map((f) =>
      pt(f * L.flightInner[0], L.flightFoot + L.landingBulge * (1 - f * f)),
    ),
    ...Array.from({ length: 7 }, (_, i) => flight(1, i / 6)[0]),
  ];
  const [o, back] = [L.flightOuter, L.landingBack];
  const behind = [
    pt(o, L.flightTop),
    pt(o, back + 0.4),
    pt(o - 0.4, back),
    pt(-(o - 0.4), back),
    pt(-o, back + 0.4),
    pt(-o, L.flightTop),
  ];
  const ring = [...inner, ...behind];
  shapedPlatform(out, ring, rimBottom, upperY, c.coping, c.aged);
  if (lod > 0) {
    const panel = inner.slice(6, 13);
    for (const [i, [a, b]] of pairs(panel).entries()) {
      const da = [a[0], a[1] + 0.015],
        db = [b[0], b[1] + 0.015];
      const y = lod > 1 ? 0.394 : 0.4;
      face(
        out,
        limestone,
        [at(da, y), at(db, y), at(db, y + 0.022), at(da, y + 0.022)],
        front,
        c.relief,
      );
      if (lod > 1) {
        const u = mix(da[0], db[0], 0.47),
          v = mix(da[1], db[1], 0.47) + 0.006;
        face(
          out,
          worn,
          [
            [u - 0.012, y + 0.028, v],
            [u + 0.012, y + 0.028, v],
            [u + 0.012, upperY([u, v]) - 0.03, v],
            [u - 0.012, upperY([u, v]) - 0.03, v],
          ],
          front,
          i % 2 ? c.moss : c.mortar,
        );
      }
    }
    const x = center,
      z = L.flightFoot + L.landingBulge + 0.016;
    face(
      out,
      worn,
      [
        [x - 0.15, 0.464, z],
        [x + 0.15, 0.464, z],
        [x + 0.15, 0.611, z],
        [x - 0.15, 0.611, z],
      ],
      front,
      c.inside,
    );
  }
}

function silhouetteTrough(out, lod) {
  const centerZ = L.troughZ;
  const n = lod > 1 ? 22 : 12;
  const axis = (y, rx, rz) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i * Math.PI * 2) / n;
      return [center + rx * Math.cos(t), y, centerZ - rz * Math.sin(t)];
    });
  const y = apronY([center, centerZ]);
  loft(
    out,
    limestone,
    [axis(y - 0.019, 0.66, 0.25), axis(y + 0.15, 0.79, 0.32), axis(y + 0.27, 0.93, 0.37)],
    c.aged,
    { cap: false },
  );
  const outer = axis(y + 0.27, 0.93, 0.37),
    inner = axis(y + 0.269, 0.83, 0.27),
    floor = axis(y + 0.16, 0.6, 0.18);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    face(out, limestone, [outer[i], outer[k], inner[k], inner[i]], up, c.coping);
    face(
      out,
      worn,
      [inner[i], inner[k], floor[k], floor[i]],
      [center - inner[i][0], 0.15, centerZ - inner[i][2]],
      c.aged,
    );
  }
  face(out, worn, floor, up, c.dark);
}

function thickness(out, outline, z, Z, bottom, faceColor) {
  const triangles = earcut(outline.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const ps = triangles.slice(i, i + 3).map((k) => outline[k]);
    face(
      out,
      limestone,
      ps.map(([x, y]) => [x, y + bottom, Z]),
      front,
      faceColor,
    );
    face(
      out,
      worn,
      ps.map(([x, y]) => [x, y + bottom, z]),
      [0, 0, -1],
      c.aged,
    );
  }
  const sign = areaSign(outline);
  for (const [a, b] of pairs(closed(outline))) {
    const target = [(b[1] - a[1]) * sign, (a[0] - b[0]) * sign, 0];
    face(
      out,
      limestone,
      [
        [a[0], a[1] + bottom, z],
        [b[0], b[1] + bottom, z],
        [b[0], b[1] + bottom, Z],
        [a[0], a[1] + bottom, Z],
      ],
      target,
      c.aged,
    );
  }
}

function sideScroll(out, x, s, bottom, lod) {
  const f = s > 0 ? x + 0.94 : x - 0.94;
  const outline = [
    [f, 0],
    [f + s * 0.89, 0],
    [f + s * 0.89, 1.27],
    [f + s * 0.93, 1.43],
    [f + s * 0.84, 1.58],
    [f + s * 0.66, 1.66],
    [f + s * 0.43, 1.61],
    [f + s * 0.23, 1.72],
    [f + s * 0.07, 1.99],
    [f, 2.36],
  ];
  thickness(out, outline, gateZ - 0.36, gateZ + 0.54, bottom, c.aged);
  block(
    out,
    limestone,
    Math.min(f, f + s * 0.95),
    Math.max(f, f + s * 0.95),
    gateZ - 0.38,
    gateZ + 0.6,
    bottom + 1.18,
    bottom + 1.31,
    c.coping,
  );
  if (lod === 0) return;
  const pivot = f + s * 0.67;
  const segments = lod === 3 ? 25 : lod === 2 ? 17 : 9;
  const points = Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments,
      angle = t * Math.PI * 3.7;
    const r = mix(0.243, 0.047, t);
    return [pivot + s * r * Math.cos(angle), bottom + 1.52 + r * Math.sin(angle), gateZ + 0.635];
  });
  for (const [a, b] of pairs(points))
    beam(out, limestone, a, b, lod > 1 ? 0.064 : 0.076, 0.062, c.relief);
}

function urn(out, x, z, y, lod) {
  const n = lod === 3 ? 16 : lod === 2 ? 9 : lod === 1 ? 6 : 4;
  const profile =
    lod === 0
      ? [
          [0, 0.15],
          [0.2, 0.18],
          [0.53, 0.22],
          [0.73, 0.068],
          [0.85, 0.021],
        ]
      : [
          [0, 0.166],
          [0.08, 0.174],
          [0.14, 0.109],
          [0.23, 0.102],
          [0.32, 0.163],
          [0.46, 0.239],
          [0.57, 0.23],
          [0.63, 0.19],
          [0.68, 0.161],
          [0.71, 0.174],
          [0.745, 0.121],
          [0.77, 0.094],
          [0.806, 0.065],
          [0.85, 0.037],
          [0.89, 0.016],
        ];
  const ring = ([h, r]) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i * Math.PI * 2) / n;
      return [x + r * Math.cos(t), y + h, z - r * Math.sin(t)];
    });
  const mid = Math.floor(profile.length * 0.59);
  loft(out, clay, profile.slice(0, mid + 1).map(ring), c.clay, { cap: false });
  loft(out, clay, profile.slice(mid).map(ring), c.clayLit, { cap: false });
  face(out, clay, ring(profile.at(-1)), up, c.urnCap);
  face(out, clay, ring(profile[0]), down, c.clayShade);
}

function pier(out, x, side, lod) {
  const y = upperY([x, gateZ]);
  const z = gateZ;
  block(out, worn, x - 1.023, x + 1.023, z - 0.69, z + 0.68, y - 0.1, y + 0.21, c.aged);
  block(out, limestone, x - 0.963, x + 0.963, z - 0.63, z + 0.65, y + 0.19, y + 0.37, c.coping);
  block(out, worn, x - 0.86, x + 0.86, z - 0.57, z + 0.59, y + 0.37, y + 3.24, c.dark);
  block(
    out,
    limestone,
    x - 0.525,
    x + 0.525,
    z + 0.545,
    z + 0.604,
    y + 0.43,
    y + 3.17,
    c.limestone,
  );
  const count = lod > 0 ? 8 : 3;
  for (const dx of [-0.765, 0.765])
    for (let i = 0; i < count; i++) {
      const low = y + 0.36 + (i * 2.88) / count;
      block(
        out,
        limestone,
        x + dx - 0.23,
        x + dx + 0.23,
        z - 0.63,
        z + 0.678,
        low,
        low + 2.88 / count - 0.013,
        i % 3 ? c.limestone : c.aged,
      );
    }
  for (const [h, w, d, t, color] of [
    [3.24, 0.975, 0.67, 0.13, c.aged],
    [3.36, 1.02, 0.73, 0.16, c.relief],
    [3.51, 1.115, 0.79, 0.16, c.coping],
    [3.67, 1.095, 0.78, 0.075, c.limestone],
  ]) {
    block(out, limestone, x - w, x + w, z - d, z + d, y + h, y + h + t, color);
  }
  if (lod > 0) {
    const zf = z + 0.615;
    for (const d of [-0.42, 0.42])
      beam(out, limestone, [x + d, y + 0.62, zf], [x + d, y + 3.0, zf], 0.088, 0.052, c.relief);
    for (const h of [0.62, 3.0])
      beam(out, limestone, [x - 0.42, y + h, zf], [x + 0.42, y + h, zf], 0.081, 0.058, c.relief);
    const n = lod === 3 ? 24 : lod === 2 ? 16 : 9;
    const medallion = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i * Math.PI * 2) / n;
      return [x + 0.25 * Math.cos(t), y + 1.91 + 0.31 * Math.sin(t), zf + 0.018];
    });
    for (const [a, b] of pairs(medallion)) beam(out, limestone, a, b, 0.036, 0.039, c.relief);
  }
  sideScroll(out, x, side, y, lod);
  for (const dx of [-0.66, 0.66]) urn(out, x + dx, z + 0.023, y + 3.74, lod);
}

function build(out, lod) {
  const local = {
    addConvexPolygon: (s, r, p, n, uv, c) =>
      out.addConvexPolygon(s, r, p.map(world), world(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(world), world(n), uv, c),
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(world), world(n), uv, c),
  };
  stoneApron(local, lod);
  landing(local, lod);
  for (const s of [-1, 1]) flightGeometry(local, s, lod);
  silhouetteTrough(local, lod);
  pier(local, center - L.pierCentre, -1, lod);
  pier(local, center + L.pierCentre, 1, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
