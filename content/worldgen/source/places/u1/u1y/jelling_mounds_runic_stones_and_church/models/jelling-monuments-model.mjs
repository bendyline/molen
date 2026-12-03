import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  masonry: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#d7e4dc',
    roughness: 0.59,
    baseColorFactor: [1, 1, 1, 0.13],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
};

const C = {
  lime: rgb('e8e5d9'),
  zinc: rgb('a9b2b2'),
  redTile: rgb('806359'),
  masonry: rgb('9c9787'),
  sill: rgb('bbb6a5'),
  wood: rgb('4d413d'),
  glass: rgb('4b5154'),
  rune: rgb('766c5a'),
  turf: ['838f67', '818e67', '86926a', '84916a', '82906a'].map(rgb),
};

const g = site.grade;
const F = facade(site.origin, site.axis);
const mix = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const interpolate = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const dataBox = (out, slot, frame, [u0, u1, v0, v1], low, high, tint) =>
  fbox(out, slot, frame, u0, u1, low, high, v0, v1, tint);

function church(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'masonry', site.church, site.foundation, g + 0.22, C.masonry);
  for (const part of site.portions) {
    const { name, outline, bounds, eave, high } = part;
    const [u0, u1, v0, v1] = bounds;
    const porch = name === 'porch',
      tower = name === 'belfry';
    const ridgeAlongDepth = porch || tower;
    const point = (u, v) => xz(F.P(u, 0, v));
    extrude(mesh, 'lime', outline, g + 0.2, g + eave, C.lime);
    const [a, b, width] = ridgeAlongDepth
      ? [point((u0 + u1) / 2, v0), point((u0 + u1) / 2, v1), u1 - u0]
      : [point(u0, (v0 + v1) / 2), point(u1, (v0 + v1) / 2), v1 - v0];
    gableRoof(
      out,
      porch ? 'slate' : 'roof',
      a,
      b,
      width,
      g + eave,
      g + high,
      porch ? C.redTile : C.zinc,
      { overhang: porch ? 0.13 : 0.17, endSlot: 'lime', endColor: C.lime },
    );
    if (level === 0) continue;
    const front = wallFace(point(u0, v1), point(u1, v1));
    const addOpening = (face, u, y, w, h, trim = C.sill) =>
      opening(out, face, u, g + y, w, h, {
        head: 'round',
        glassSlot: 'trim',
        glass: C.wood,
        frameSlot: 'lime',
        frame: trim,
        frameWidth: 0.095,
        frameDepth: 0.087,
        mullions: level >= 2 && h > 1.6 ? 1 : 0,
        sill: false,
      });
    if (porch) {
      addOpening(front, front.length * 0.5, 0.24, 1.63, 2.51, C.lime);
      const round = front.P(front.length * 0.5, g + 3.47, 0.026);
      const r = 0.32,
        n = level >= 2 ? 16 : 8;
      const points = Array.from({ length: n }, (_, i) => {
        const angle = (i / n) * Math.PI * 2;
        return front.P(
          front.length * 0.5 + r * Math.cos(angle),
          round[1] + r * Math.sin(angle),
          0.035,
        );
      });
      fan(out, 'trim', points, C.wood);
      continue;
    }
    if (tower) {
      const west = wallFace(point(u0, v0), point(u0, v1));
      const north = wallFace(point(u1, v0), point(u0, v0));
      for (const face of [front, west, north]) {
        addOpening(face, face.length * 0.5, 8.38, 1.09, 1.52);
        if (level >= 2)
          for (let i = 0; i < 4; i++)
            fbox(
              out,
              'trim',
              face,
              face.length * 0.5 - 0.45,
              face.length * 0.5 + 0.45,
              g + 8.59 + i * 0.23,
              g + 8.65 + i * 0.23,
              0.1,
              0.14,
              C.glass,
            );
      }
      continue;
    }
    if (name === 'nave') {
      // The south porch projects into two of the nave's bays.
      for (const u of [10.2, 15.25]) {
        if (u < front.length - 0.45) addOpening(front, u, 3.33, 1.03, 2.21);
      }
      const back = wallFace(point(u1, v0), point(u0, v0));
      for (const u of [0.21, 0.47, 0.73]) addOpening(back, back.length * u, 3.37, 1.12, 2.21);
    } else {
      addOpening(front, front.length * 0.5, 2.38, 0.85, 1.91);
      const east = wallFace(point(u1, v1), point(u1, v0));
      addOpening(east, east.length * 0.49, 2.24, 0.81, 1.71);
    }
  }
}

function mound(out, part, level) {
  const { outline, bases, base, height, center, stair } = part;
  const profile =
    level === 0
      ? [
          [1, 0],
          [0.71, 0.51],
          [0.43, 1],
        ]
      : [
          [1, 0],
          [0.91, 0.078],
          [0.79, 0.262],
          [0.65, 0.628],
          [0.53, 0.902],
          [0.43, 1],
        ];
  const rows = profile.map(([r, t]) =>
    outline.map(([x, z], i) => [
      mix(center[0], x, r),
      mix(bases[i], base, t) + height * t,
      mix(center[1], z, r),
    ]),
  );
  const faces = [];
  const emit = (a, b, c, tint) => {
    const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    faces.push(ny > 0 ? [a, b, c] : [a, c, b]);
    tri(out, 'turf', ...faces.at(-1), tint);
  };
  for (let j = 1; j < rows.length; j++) {
    for (let i = 0; i < outline.length; i++) {
      const n = (i + 1) % outline.length,
        tint = C.turf[(i * 7 + j) % C.turf.length];
      emit(rows[j - 1][i], rows[j - 1][n], rows[j][n], tint);
      emit(rows[j - 1][i], rows[j][n], rows[j][i], tint);
    }
  }
  const peak = [center[0], base + height, center[1]],
    top = rows.at(-1);
  for (let i = 0; i < top.length; i++) emit(top[i], top[(i + 1) % top.length], peak, C.turf[2]);
  const [a, b] = stair.path,
    slope = wallFace(a, b),
    width = 0.66;
  const heightAt = ([x, z]) => {
    for (const [A, B, D] of faces) {
      const V = [B[0] - A[0], B[2] - A[2]],
        W = [D[0] - A[0], D[2] - A[2]];
      const X = x - A[0],
        Z = z - A[2],
        det = V[0] * W[1] - V[1] * W[0];
      const u = (X * W[1] - Z * W[0]) / det,
        v = (V[0] * Z - V[1] * X) / det;
      if (u >= -1e-7 && v >= -1e-7 && u + v <= 1.0000001)
        return A[1] + u * (B[1] - A[1]) + v * (D[1] - A[1]);
    }
    return stair.base;
  };
  const count = [5, 12, 24, stair.steps][level];
  for (let i = 0; i < count; i++) {
    const u = (i * slope.length) / count,
      U = ((i + 1) * slope.length) / count;
    const levels = [u, U].flatMap((s) =>
      [-width, width].map((v) => heightAt(xz(slope.P(s, 0, v)))),
    );
    const y = Math.max(...levels) + 0.065;
    fbox(out, 'masonry', slope, u, U, Math.min(...levels) - 0.15, y, -width, width, C.masonry);
  }
}

function protectiveCase(out, F, stone, level) {
  const { grade, caseWidth, caseDepth, caseHeight } = stone;
  const w = caseWidth * 0.5,
    d = caseDepth * 0.5,
    y = grade + caseHeight;
  dataBox(out, 'masonry', F, [-w, w, -d, d], grade - 0.28, grade + 0.17, C.sill);
  dataBox(out, 'granite', F, [-w, w, -d, d], y - 0.135, y, rgb('514f48'));
  if (level === 0) return;
  const rail = 0.058;
  for (const side of [-1, 1]) {
    const u = side * (w - rail / 2);
    for (const end of [-1, 1]) {
      const v = end * (d - rail / 2);
      dataBox(
        out,
        'granite',
        F,
        [u - rail / 2, u + rail / 2, v - rail / 2, v + rail / 2],
        grade + 0.17,
        y - 0.12,
        rgb('53524c'),
      );
    }
  }
  dataBox(out, 'granite', F, [-w, -w + 0.2, -d, d], grade + 0.17, y - 0.12, rgb('514f48'));
  const glassBottom = grade + 0.18,
    glassTop = y - 0.138;
  const panel = (a, b) =>
    quad4(
      out,
      'glass',
      F.P(a[0], glassBottom, a[1]),
      F.P(b[0], glassBottom, b[1]),
      F.P(b[0], glassTop, b[1]),
      F.P(a[0], glassTop, a[1]),
      rgb('d5e1d9'),
    );
  panel([-w, d - 0.024], [w, d - 0.024]);
  panel([w, -d + 0.024], [-w, -d + 0.024]);
  panel([w - 0.024, d], [w - 0.024, -d]);
}

function runeStone(out, stone, level) {
  const { center, grade, height, width, depth, node } = stone;
  const big = node === site.stones[0].node;
  const F = facade(center, site.axis),
    n = level >= 2 ? 12 : 8;
  const profile = big
    ? [
        [0, 0.78, 0],
        [0.18, 1, 0],
        [0.54, 0.88, 0.04],
        [0.76, 0.65, 0.14],
        [0.93, 0.38, 0.26],
        [1, 0.13, 0.32],
      ]
    : [
        [0, 0.88, 0],
        [0.21, 1, -0.051],
        [0.44, 0.9, -0.08],
        [0.78, 0.88, -0.06],
        [0.95, 0.72, -0.01],
        [1, 0.59, 0.02],
      ];
  const rows = profile
    .filter((_, i) => level >= 2 || i % 2 === 0 || i === profile.length - 1)
    .map(([y, r, offset]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n,
          edge = 1 + Math.sin(7 * a) * 0.071 + Math.cos(5 * a) * 0.047;
        return F.P(
          width * (offset + Math.cos(a) * r * 0.5 * edge),
          grade + 0.16 + y * height,
          depth * Math.sin(a) * r * 0.5 * edge,
        );
      }),
    );
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      tri(out, 'granite', rows[j - 1][i], rows[j][i], rows[j][next], C.sill);
      tri(out, 'granite', rows[j - 1][i], rows[j][next], rows[j - 1][next], C.sill);
    }
  fan(out, 'granite', [...rows.at(-1)].reverse(), C.sill);
  if (level >= 2) {
    // Angular grooves follow individual flat facets of the thin stone's inscribed face.
    const i = n / 4 - 1;
    for (let j = 1; j < rows.length - 1; j++) {
      const [x, y] = [rows[j - 1], rows[j]];
      const a = interpolate(x[i], x[i + 1], 0.28),
        b = interpolate(y[i], y[i + 1], 0.64);
      const c = interpolate(x[i], x[i + 1], 0.81),
        d = interpolate(y[i], y[i + 1], 0.31);
      const lift = (p) => p.map((q, k) => q + (k === 1 ? 0 : F.normal[k === 0 ? 0 : 1] * 0.011));
      for (const [p, q] of [
        [a, b],
        [c, interpolate(a, b, 0.52)],
        [d, interpolate(a, b, 0.72)],
      ]) {
        tri(out, 'granite', lift(p), lift(q), lift([q[0], q[1] + 0.019, q[2]]), C.rune);
      }
    }
  }
  protectiveCase(out, F, stone, level);
}

function build(out, level) {
  church(out, level);
  for (const part of site.mounds) mound(out, part, level);
  for (const part of site.stones) runeStone(out, part, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
