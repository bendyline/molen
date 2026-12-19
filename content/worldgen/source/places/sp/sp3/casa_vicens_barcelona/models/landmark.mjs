import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: surface('wall', 'stone_limestone_raw', 0.87),
  brick: surface('wall', 'brick', 0.86),
  tile: surface('trim', 'tile_glazed', 0.58, 0.025),
  glass: surface('trim', 'glass_frit_triangular', 0.56, 0.025),
  wood: surface('trim', 'wood_painted_lap', 0.77),
  iron: surface('trim', 'metal_painted', 0.71, 0.16),
  roof: surface('roof', 'tile_ceramic', 0.86),
};
const C = palette({
  rubble: 'b3a58e',
  sandstone: 'beae93',
  joint: '80705b',
  rust: 'a75236',
  darkBrick: '914431',
  warm: 'b96043',
  skin: 'a55e45',
  brick: 'b46449',
  sill: 'd0bd97',
  graphite: '30342e',
  ivory: 'e7e1ca',
  blue: '5e9a90',
  leaf: '40867a',
  teal: '539688',
  lattice: 'c9bd88',
  coffee: '4a3830',
  glass: '536267',
  glassDark: '333b3b',
  reflect: '6b8389',
  gold: 'dbb65e',
  petal: 'eadd9b',
  paver: 'a8785e',
  verge: 'b7785a',
  earth: '918871',
});
const {
  axis: [U, V],
  core,
  court,
  wing,
  northeastWing,
  innerRoof,
  outline,
  outsideGround,
} = JSON.parse(readFileSync(new URL('../vicens-plan.json', import.meta.url), 'utf8'));
const DEG = 2 * Math.PI,
  down = [0, -1, 0],
  FLOOR = -0.7,
  ROOF = 10.82;
const high = [...core.slice(0, 13), core[19], core[20], core[21]];
const porch = [...core.slice(12, 20)];
const storedGrade = new Map(outline.map((p, i) => [p.join(','), outsideGround[i]]));
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const shade = (a, b, r) => a.map((v, i) => mix(v, b[i], r));
const noise = (x, y, k = 0) =>
  ((((x * 1031 + y * 229 + k * 307 + x * y * 137 + 5147) % 1237) + 1237) % 1237) / 1237;
function wrap(out) {
  return {
    addTriangle(slot, ref, p, n, uv, c) {
      out.addTriangle(slot, ref, p.map(turn), turn(n), uv, c);
    },
    addQuad(slot, ref, p, n, uv, c) {
      out.addQuad(slot, ref, p.map(turn), turn(n), uv, c);
    },
    addConvexPolygon(slot, ref, p, n, uv, c) {
      out.addConvexPolygon(slot, ref, p.map(turn), turn(n), uv, c);
    },
  };
}
function flat(out, slot, outer, holes, point, normal, color) {
  let start = outer.length;
  const offsets = holes.map((ring) => {
    const k = start;
    start += ring.length;
    return k;
  });
  const path = outer.concat(...holes);
  const tris = earcut(path.flat(), offsets);
  for (let i = 0; i < tris.length; i += 3) {
    const p = tris.slice(i, i + 3).map((j) => path[j]);
    const [[a, b], [c, d], [e, f]] = p;
    if (Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 0.000005)
      face(out, slot, p.map(point), normal, color);
  }
}
function quad(out, slot, w, l, r, b, t, d, c) {
  face(out, slot, [w.p(l, b, d), w.p(r, b, d), w.p(r, t, d), w.p(l, t, d)], w.normal, c);
}
function aperture(center, b, t, r, pointed) {
  return pointed
    ? [
        [center - r, b],
        [center + r, b],
        [center + r, t - 0.42],
        [center, t],
        [center - r, t - 0.42],
      ]
    : [
        [center - r, b],
        [center + r, b],
        [center + r, t],
        [center - r, t],
      ];
}
function faceTiles(out, w, x, y, L, H, cols, rows, lod, seed, motif = false, d = 0.032) {
  const W = L / cols,
    D = H / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const light = (i + j) % 2 === 1;
      const x0 = x + i * W,
        y0 = y + j * D;
      const color = light
        ? shade(C.ivory, C.sill, noise(i, j, seed) * 0.32)
        : shade(C.blue, C.leaf, noise(i, j, seed) * 0.49);
      quad(out, 'tile', w, x0 + 0.006, x0 + W - 0.006, y0 + 0.006, y0 + D - 0.006, d, color);
      if (!motif || lod !== 3 || light || (i + 2 * j + seed) % 3 !== 0) continue;
      const cx = x0 + W * 0.5,
        cy = y0 + D * 0.52;
      const tilePoint = (a, r) =>
        w.p(cx + W * r * Math.cos(a), cy + D * r * Math.sin(a), d + 0.006);
      for (let side = 0; side < 6; side++) {
        const a = (side * DEG) / 6;
        face(
          out,
          'tile',
          [tilePoint(a - 0.37, 0.08), tilePoint(a, 0.21), tilePoint(a + 0.37, 0.08)],
          w.normal,
          side % 2 ? C.petal : C.gold,
        );
      }
      face(
        out,
        'tile',
        [tilePoint(0, 0.047), tilePoint(DEG / 3, 0.047), tilePoint((2 * DEG) / 3, 0.047)],
        w.normal,
        C.petal,
      );
    }
}
function molding(out, w, start, end, y, drop, offset, lod) {
  const top = y + drop;
  quad(out, 'brick', w, start, end, y, top, offset, C.rust);
  face(
    out,
    'brick',
    [w.p(start, top), w.p(end, top), w.p(end, top, offset), w.p(start, top, offset)],
    up,
    C.verge,
  );
  face(
    out,
    'brick',
    [w.p(start, y), w.p(end, y), w.p(end, y, offset), w.p(start, y, offset)],
    down,
    C.darkBrick,
  );
  if (lod < 2) return;
  const n = Math.max(1, Math.floor((end - start) / 0.32));
  for (let i = 0; i < n; i++) {
    const a = mix(start, end, (i + 0.14) / n),
      b = mix(start, end, (i + 0.77) / n);
    face(
      out,
      'brick',
      [
        w.p(a, y + 0.008, offset),
        w.p(b, y + 0.008, offset),
        w.p(b - 0.018, y - 0.13, offset * 0.7),
        w.p(a + 0.016, y - 0.13, offset * 0.7),
      ],
      w.normal,
      C.warm,
    );
  }
}
function window(out, w, d, lod, seed) {
  const { c, b, t, r, pointed, shutter } = d;
  const ring = aperture(c, b, t, r, pointed);
  const depth = lod === 0 ? -0.037 : -0.25;
  flat(
    out,
    'glass',
    ring,
    [],
    ([x, y]) => w.p(x, y, depth),
    w.normal,
    shade(C.glass, C.glassDark, noise(seed, 4) * 0.67),
  );
  if (lod === 0) return;
  const opening = aperture(c, b - 0.075, t + 0.16, r + 0.118, pointed);
  for (const [[a, b], i] of pairs(closed(ring)).map((s, i) => [s, i])) {
    const j = (i + 1) % opening.length;
    face(
      out,
      'brick',
      [w.p(...opening[i], 0.045), w.p(...opening[j], 0.045), w.p(...b, depth), w.p(...a, depth)],
      w.normal,
      tintBrick(seed, i),
    );
  }
  molding(out, w, c - r - 0.15, c + r + 0.15, b - 0.13, 0.09, 0.167, 0);
  if (lod === 1) return;
  quad(out, 'wood', w, c - 0.031, c + 0.031, b, t - (pointed ? 0.32 : 0), depth + 0.014, C.coffee);
  quad(
    out,
    'wood',
    w,
    c - r,
    c + r,
    b + (t - b) * 0.49,
    b + (t - b) * 0.49 + 0.052,
    depth + 0.014,
    C.coffee,
  );
  if (shutter) {
    for (const side of [-1, 1]) {
      const x = c + side * (r + 0.153),
        L = r * 0.63;
      const a = x + (side === 1 ? 0 : -L),
        end = a + L;
      quad(out, 'wood', w, a, end, b + 0.025, t - 0.088, 0.115, C.lattice);
      const steps = lod === 3 ? 6 : 4;
      for (let j = 0; j < steps; j++) {
        const y = mix(b + 0.085, t - 0.16, (j + 0.4) / steps);
        quad(out, 'wood', w, a + 0.047, end - 0.047, y, y + 0.027, 0.123, C.coffee);
      }
    }
  }
}
function tintBrick(x, y) {
  return shade(C.brick, C.darkBrick, noise(x, y) * 0.41);
}
function rock(out, w, lo, hi, holes, lod, seed) {
  if (lod < 2) return;
  const scale = lod === 3 ? 0.41 : 1.12,
    H = lod === 3 ? 0.28 : 0.57;
  for (let j = 0; j < (hi - lo) / H - 1; j++) {
    const y = lo + (j + 0.18) * H;
    for (let i = 0; i < w.length / scale; i++) {
      const a = (i + (j % 3) * 0.23) * scale + 0.05;
      const b = a + scale * (0.75 + noise(i, j, seed) * 0.185);
      if (
        b > w.length - 0.019 ||
        holes.some(
          (q) =>
            a < q.c + q.r + 0.16 && b > q.c - q.r - 0.16 && y < q.t + 0.15 && y + H > q.b - 0.09,
        )
      )
        continue;
      const c = shade(C.rubble, noisestone(i, j, seed), 0.38);
      const h0 = 0.65 + noise(i + 2, j + 4, seed) * 0.19,
        d = 0.026 + noise(i, j, seed * 4) * 0.019;
      face(
        out,
        'stone',
        [
          w.p(a, y + 0.14 * H, d),
          w.p(a + scale * 0.22, y, d),
          w.p(b, y + H * 0.11, d),
          w.p(b - 0.07, y + H * h0, d),
          w.p(a + scale * 0.11, y + H * h0, d),
        ],
        w.normal,
        c,
      );
    }
  }
}
function noisestone(i, j, k) {
  return [C.sandstone, C.sill, C.joint, C.rubble][Math.floor(noise(i, j, k) * 4)];
}
function facade(out, ring, roof, lod, style) {
  const direction = areaSign(ring);
  for (const [[a, b], i] of pairs(closed(ring)).map((q, i) => [q, i])) {
    const w = edge(a, b, direction);
    const grade =
      Math.min(
        FLOOR,
        storedGrade.get(a.join(',')) ?? FLOOR,
        storedGrade.get(b.join(',')) ?? FLOOR,
      ) - 0.105;
    const short = w.length < 0.65;
    const street = style === 'house' && w.normal[2] > 0.89 && w.length > 8.6;
    const garden = style === 'porch' && w.normal[0] < -0.77;
    const decorative =
      (style === 'house' && (w.normal[2] > 0.55 || w.normal[0] < -0.64 || w.length > 6.5)) ||
      garden;
    const windows = [];
    if (!short && style !== 'party' && w.length > 0.98) {
      const fields = street ? 5 : Math.max(1, Math.round(w.length / 2.78));
      for (let f = 0; f < fields; f++) {
        const c = (w.length * (f + 0.5)) / fields,
          r = Math.min(0.59, (w.length / fields) * 0.26);
        const b0 = style === 'utility' ? 1.23 : 0.5;
        windows.push({
          c,
          b: b0,
          t: style === 'porch' ? 3.46 : 2.47,
          r,
          pointed: style !== 'utility',
          shutter: decorative && f % 2 === 0,
        });
        if (style === 'house')
          windows.push({ c, b: 3.46, t: 5.9, r: r * 0.94, pointed: true, shutter: decorative });
      }
      if (style === 'house' && decorative) {
        const bays = Math.max(1, Math.round(w.length / (street ? 1.13 : 1.06)));
        for (let f = 0; f < bays; f++) {
          const c = (w.length * (f + 0.5)) / bays;
          windows.push({
            c,
            b: 6.73,
            t: 8.3,
            r: Math.min(0.31, (w.length / bays) * 0.31),
            pointed: true,
          });
        }
      }
    }
    const renderWindows =
      lod === 0
        ? street
          ? windows.filter((q) => q.b === 3.46)
          : []
        : lod === 1
          ? windows.filter((q) => street || (decorative && q.b < 6.7))
          : windows;
    const holes = renderWindows.map((q) => aperture(q.c, q.b, q.t, q.r, q.pointed));
    if (style === 'house' && decorative) {
      const y = 6.39;
      flat(
        out,
        'stone',
        [
          [0, grade],
          [w.length, grade],
          [w.length, y],
          [0, y],
        ],
        holes.filter((r) => r[0][1] < y),
        (p) => w.p(...p),
        w.normal,
        C.rubble,
      );
      flat(
        out,
        'brick',
        [
          [0, y],
          [w.length, y],
          [w.length, roof],
          [0, roof],
        ],
        holes.filter((r) => r[0][1] > y),
        (p) => w.p(...p),
        w.normal,
        C.warm,
      );
    } else {
      flat(
        out,
        'stone',
        [
          [0, grade],
          [w.length, grade],
          [w.length, roof],
          [0, roof],
        ],
        holes,
        (p) => w.p(...p),
        w.normal,
        C.rubble,
      );
    }
    for (const [n, q] of renderWindows.entries()) window(out, w, q, lod, i * 7 + n);
    rock(out, w, grade, Math.min(roof - 0.14, style === 'house' ? 6.48 : roof), windows, lod, i);
    if ((lod === 0 && !street && !(garden && w.length > 4)) || (!decorative && style !== 'house'))
      continue;
    const bands =
      style === 'house'
        ? lod === 0
          ? [6.38, 8.53, 10.39]
          : lod === 3 && decorative
            ? [0.1, 2.88, 3.14, 6.06, 6.38, 8.53, 10.39]
            : [2.88, 6.38, 8.53, 10.39]
        : lod === 3 && garden
          ? [0.14, 3.64, 4.59]
          : [0.53, 3.64, 4.59];
    for (const [n, y] of bands.entries()) {
      const rows = lod > 1 && (n === 1 || n === 3) ? 2 : 1;
      const centers = Math.max(
        1,
        Math.ceil(w.length / (lod === 0 ? 0.97 : lod === 1 ? 1.05 : lod === 2 ? 0.36 : 0.28)),
      );
      faceTiles(
        out,
        w,
        0,
        y,
        w.length,
        n === 0 ? 0.194 : 0.291,
        centers,
        rows,
        lod,
        i + n * 31,
        n === 0 || n === 3,
      );
    }
    if (lod < 2 || short) continue;
    const piers = Math.max(1, Math.round(w.length / (street ? 2.9 : 3.02)));
    for (let j = 0; j <= piers; j++) {
      const x = (j * w.length) / piers;
      const a = Math.max(0.0, x - 0.15),
        b = Math.min(w.length, x + 0.15);
      if (b - a < 0.038) continue;
      const y0 = style === 'house' ? 6.71 : 3.4;
      faceTiles(
        out,
        w,
        a,
        y0,
        b - a,
        roof - y0 - 0.26,
        1,
        Math.ceil((roof - y0) / (lod === 3 ? 0.251 : 0.42)),
        lod,
        i + j,
        true,
        0.031,
      );
      const dl = Math.max(0, a - 0.052),
        dr = Math.min(w.length, b + 0.042);
      if (lod >= 2) molding(out, w, dl, dr, y0 + 0.047, 0.113, 0.125, 0);
    }
    if (decorative && style === 'house') {
      const range = 8.89,
        height = 1.26;
      faceTiles(
        out,
        w,
        0,
        range,
        w.length,
        height,
        Math.max(2, Math.floor(w.length / (lod === 3 ? 0.27 : 0.45))),
        lod === 3 ? 5 : 3,
        lod,
        i * 73 + 4,
        false,
        0.042,
      );
      if (lod >= 2)
        for (let j = 0; j < Math.floor(w.length / 0.46); j++) {
          const start = (j + 0.18) * 0.46,
            end = (j + 0.42) * 0.46;
          molding(out, w, start, end, range, 0.98, 0.114, 0);
        }
    }
    if ((street || (garden && w.length > 3.1)) && lod === 3) {
      const defining = street ? [0.018, 0.32, 0.64, 0.982] : [0.04, 0.51, 0.96];
      for (const [k, t] of defining.entries()) {
        const x = t * w.length,
          a = Math.max(0.006, x - 0.34),
          b = Math.min(w.length - 0.005, x + 0.34);
        const bottom = street ? 2.72 : 3.5,
          top = roof + (street ? 0.29 : 0.06);
        for (let j = 0; j < 3; j++) {
          const c = mix(a, b, j * 0.14),
            d = mix(a, b, 1 - j * 0.14);
          quad(
            out,
            'brick',
            w,
            c,
            d,
            bottom + j * 0.17,
            top - j * 0.055,
            0.135 + j * 0.101,
            j === 1 ? C.darkBrick : C.warm,
          );
          face(
            out,
            'brick',
            [
              w.p(c, bottom + j * 0.17, 0.135 + j * 0.101),
              w.p(c, top - j * 0.055, 0.135 + j * 0.101),
              w.p(c, top - j * 0.055, 0.015 + j * 0.098),
              w.p(c, bottom + j * 0.17, 0.015 + j * 0.098),
            ],
            [-w.normal[2], 0, w.normal[0]],
            C.rust,
          );
          face(
            out,
            'brick',
            [
              w.p(d, bottom + j * 0.17, 0.135 + j * 0.101),
              w.p(d, top - j * 0.055, 0.135 + j * 0.101),
              w.p(d, top - j * 0.055, 0.015 + j * 0.098),
              w.p(d, bottom + j * 0.17, 0.015 + j * 0.098),
            ],
            [w.normal[2], 0, -w.normal[0]],
            C.rust,
          );
        }
        faceTiles(
          out,
          w,
          a + 0.1,
          bottom + 0.44,
          b - a - 0.2,
          top - bottom - 0.57,
          Math.max(1, Math.floor((b - a - 0.2) / 0.18)),
          Math.ceil((top - bottom - 0.57) / 0.23),
          lod,
          k + 3,
          true,
          0.351,
        );
      }
    }
    if (lod >= 2) molding(out, w, 0, w.length, roof - 0.12, 0.152, 0.109, lod);
  }
}
function roofSurface(out, ring, holes, y, lod, index) {
  flat(out, 'roof', ring, holes, (p) => at(p, y), up, index === 0 ? C.paver : C.sill);
  if (lod === 0) return;
  const sign = areaSign(ring);
  for (const [[a, b], n] of pairs(closed(ring)).map((p, i) => [p, i])) {
    const w = edge(a, b, sign),
      h = index === 0 ? 0.65 : 0.4;
    const base = y - 0.015,
      Y = y + h;
    quad(out, 'brick', w, 0, w.length, base, Y, -0.057, C.brick);
    const back = { ...w, normal: w.normal.map((v) => -v) };
    quad(out, 'brick', back, 0, w.length, base, Y, -0.3, C.rust);
    const count = Math.max(1, Math.ceil(w.length / (lod === 1 ? 0.55 : 0.28)));
    for (let j = 0; j < count; j++) {
      const a = (j * w.length) / count,
        b = ((j + 1) * w.length) / count;
      face(
        out,
        'tile',
        [w.p(a, Y, -0.007), w.p(b, Y, -0.007), w.p(b, Y + 0.03, -0.321), w.p(a, Y + 0.03, -0.321)],
        up,
        (j + n) % 2 ? C.ivory : C.leaf,
      );
    }
  }
}
function lightwell(out, lod) {
  const y = 4.18,
    normal = areaSign(court) * -1;
  flat(out, 'roof', court, [], (p) => at(p, y), up, C.paver);
  for (const [a, b] of pairs(closed(court))) {
    const w = edge(a, b, normal);
    quad(out, 'brick', w, 0, w.length, y, ROOF, 0, C.warm);
    if (lod < 2) continue;
    for (const h of [5.61, 8.69]) {
      const x = w.length * 0.22,
        x2 = w.length * 0.78;
      quad(out, 'glass', w, x, x2, h, h + 1.2, 0.016, C.glassDark);
      window(
        out,
        w,
        { c: w.length * 0.5, r: w.length * 0.28, b: h, t: h + 1.2, pointed: false, shutter: false },
        1,
        1,
      );
    }
  }
}
const streetWall = edge(high[10], high[11], areaSign(high));
function balcony(out, w, x, z, lod) {
  const radiusX = 1.22,
    radiusZ = 0.68,
    Y = z,
    H = 0.79,
    steps = lod === 1 ? 7 : lod === 2 ? 12 : 18;
  const footprint = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i * Math.PI) / steps;
    return [x + radiusX * Math.cos(a), radiusZ * Math.sin(a) + 0.07];
  });
  footprint.unshift([x + radiusX, -0.075]);
  footprint.push([x - radiusX, -0.075]);
  flat(out, 'brick', footprint, [], ([x, z]) => w.p(x, Y, z), up, C.rust);
  for (const [[p, q], i] of pairs(footprint).map((v, i) => [v, i])) {
    face(
      out,
      'tile',
      [
        w.p(p[0], Y - 0.15, p[1]),
        w.p(q[0], Y - 0.15, q[1]),
        w.p(q[0], Y, q[1]),
        w.p(p[0], Y, p[1]),
      ],
      w.normal,
      i % 2 ? C.ivory : C.teal,
    );
    if (lod < 2) continue;
    const lift = ([a, b], y) => w.p(a, Y + y, b);
    tube(out, 'iron', lift(p, H), lift(q, H), 0.026, C.graphite, 5);
    tube(out, 'iron', lift(p, 0.075), lift(q, 0.075), 0.02, C.graphite, 4);
    if (i % 2 === 0 && i > 0 && i < footprint.length - 2) {
      const x = (p[0] + q[0]) * 0.5,
        d = (p[1] + q[1]) * 0.5;
      const rail = [
        w.p(x, Y + 0.08, d),
        w.p(x - 0.04, Y + 0.3, d + 0.032),
        w.p(x + 0.034, Y + 0.52, d + 0.018),
        w.p(x, Y + 0.78, d),
      ];
      tubePath(out, 'iron', rail, 0.018, C.graphite, 4);
    }
  }
}
function turrets(out, lod) {
  for (const [k, [x, z, curved]] of [
    [-6.81, 10.2, false],
    [6.81, 9.96, true],
  ].entries()) {
    const towerR = 0.77,
      n = lod === 0 ? 6 : 8,
      base = ROOF - 0.48;
    const sides = Array.from({ length: n }, (_, j) => {
      const a = ((j + 0.5) * DEG) / n;
      return [x + towerR * Math.cos(a), z + towerR * Math.sin(a)];
    });
    for (const [[a, b], i] of pairs(closed(sides)).map((v, i) => [v, i])) {
      const w = edge(a, b, 1),
        height = 12.8;
      quad(out, 'brick', w, 0, w.length, base, height, 0, C.warm);
      faceTiles(
        out,
        w,
        0.026,
        base + 0.018,
        w.length - 0.052,
        height - base - 0.04,
        lod === 3 ? 3 : 2,
        lod === 0 ? 3 : lod === 1 ? 5 : 10,
        lod,
        i + 41 * k,
        true,
      );
      if (lod >= 2) {
        molding(out, w, 0, w.length, height - 0.21, 0.17, 0.14, 0);
        quad(out, 'brick', w, 0.0, 0.084, base - 0.29, height + 0.11, 0.104, C.rust);
        if (i % 2 === 0)
          quad(
            out,
            'glass',
            w,
            w.length * 0.31,
            w.length * 0.66,
            base + 1.04,
            base + 1.91,
            0.039,
            C.glassDark,
          );
      }
    }
    const sections = curved
      ? [
          [12.8, 0.74],
          [12.95, 0.84],
          [13.23, 0.68],
          [13.61, 0.3],
          [13.86, 0.039],
        ]
      : [
          [12.8, 0.74],
          [12.95, 0.88],
          [13.2, 0.84],
          [13.36, 0.43],
          [13.4, 0.033],
        ];
    const f = lod === 0 ? 6 : lod === 1 ? 8 : lod === 2 ? 14 : 24;
    const p = (y, r, i) => [x + r * Math.cos((i * DEG) / f), y, z + r * Math.sin((i * DEG) / f)];
    for (const [[[a, b], [c, d]], j] of pairs(sections).map((v, i) => [v, i])) {
      for (let i = 0; i < f; i++)
        face(
          out,
          'tile',
          [p(a, b, i), p(a, b, i + 1), p(c, d, i + 1), p(c, d, i)],
          [Math.cos(((i + 0.5) * DEG) / f), +0.4, Math.sin(((i + 0.5) * DEG) / f)],
          (i + j) % 2 === 0 ? C.leaf : C.ivory,
        );
    }
    if (lod >= 2) {
      const Y = sections.at(-1)[0];
      tube(out, 'iron', [x, Y, z], [x, Y + 0.33, z], 0.032, C.graphite, 5);
    }
  }
  if (lod < 1) return;
  for (const [[x, z], i] of [
    [-4.02, 7.98],
    [1.5, -3.84],
    [-3.97, -3.21],
  ].map((p, i) => [p, i])) {
    const a = 0.22,
      y = ROOF + 0.83 + i * 0.063;
    box(out, 'brick', [x - a, ROOF, z - a], [x + a, y, z + a], C.rust);
    box(
      out,
      'tile',
      [x - 0.29, y, z - 0.29],
      [x + 0.29, y + 0.137, z + 0.29],
      i % 2 ? C.leaf : C.ivory,
    );
    if (lod >= 2)
      box(out, 'brick', [x - 0.14, y + 0.137, z - 0.14], [x + 0.14, y + 0.32, z + 0.14], C.brick);
  }
}
function build(raw, lod) {
  const out = wrap(raw);
  facade(out, high, ROOF, lod, 'house');
  facade(out, porch, 4.94, lod, 'porch');
  facade(out, wing, 4.22, lod, 'utility');
  roofSurface(out, high, [court], ROOF, lod, 0);
  roofSurface(out, porch, [], 4.94, lod, 1);
  roofSurface(out, wing, [], 4.22, lod, 2);
  const lowWingTop = 4.55;
  const wingDirection = areaSign(northeastWing);
  for (const [a, b] of pairs(closed(northeastWing))) {
    const w = edge(a, b, wingDirection);
    quad(out, 'brick', w, 0, w.length, FLOOR, lowWingTop, 0, C.brick);
    if (lod > 1 && w.length > 1.2) {
      const c = w.length * 0.5;
      quad(out, 'glass', w, c - 0.36, c + 0.36, 1.54, 2.88, 0.012, C.glassDark);
    }
  }
  roofSurface(out, northeastWing, [], lowWingTop, Math.min(lod, 1), 2);
  flat(out, 'roof', innerRoof, [], ([x, z]) => [x, 4.58 + 0.13 * (x - 3.65), z], up, C.verge);
  lightwell(out, lod);
  if (lod > 0) {
    balcony(out, streetWall, 3.38, 3.46, lod);
    balcony(out, streetWall, 9.88, 3.46, lod);
  }
  turrets(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
