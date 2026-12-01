import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  sandstone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.85, alphaMode: 'OPAQUE' },
};

const {
  axes: { u, v },
  outline,
  terrainDatum,
  floorControls: { perimeter },
} = site;
const XZ = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const base = (i) => perimeter[i] - terrainDatum;
const mix = (a, b, t) => a + (b - a) * t;
const tints = Object.fromEntries(
  Object.entries({
    lime: 'c1bcb0',
    stone: 'b7a88d',
    polished: 'ae9f87',
    plinth: '605a4f',
    copper: '4a5650',
    fascia: '5c7167',
    roofEdge: '424b44',
    door: '63523b',
    doorInset: '51452f',
    jamb: '544e3d',
    glass: '4d544f',
    pull: '8a7752',
  }).map(([key, value]) => [key, rgb(value)]),
);
const sandstoneTints = ['bbad93', 'c3b59e', 'b7aa91', 'bfb197', 'b6a990'].map(rgb);
const panelTints = ['505d55', '4b5650', '4d594f', '4b574e', '515e56'].map(rgb);

const lowRoof = 3.19;
const upperRoof = 6.98;
const entranceSide = 1;
const portalLeft = -5.69;
const portalRight = 4.81;
const portalFront = -7.08;
const portalBack = 3.32;
const portal = wallFace(XZ(portalRight, portalFront), XZ(portalLeft, portalFront));
const entranceU = 6.2;
const entranceSpan = 1.92;
const entryBase = -0.082;
const entryHead = entryBase + 2.55;

function roofCap(out, ring, ceiling, roof, roofColor) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((k) => ring[k]);
    const orient = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const [p, q, r] = (orient < 0 ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, ceiling, z]);
    tri(out, roof, p, q, r, roofColor);
  }
}

function withRoof(out, role, ring, floor, ceiling, color, roof = role, roofColor = color) {
  extrude(out, role, ring, floor, ceiling, color, { top: false });
  roofCap(out, ring, ceiling, roof, roofColor);
}

function wallStrip(out, F, a, b, fa, fb, ceiling, detail, i) {
  const P = F.P;
  const ledgeA = Math.min(fa + 0.96, 1.66),
    ledgeB = Math.min(fb + 0.96, 1.66);
  quad4(
    out,
    'base',
    P(a, fa - 0.27),
    P(b, fb - 0.27),
    P(b, fb + 0.15),
    P(a, fa + 0.15),
    tints.plinth,
  );
  if (detail < 2) {
    quad4(
      out,
      'sandstone',
      P(a, fa + 0.15),
      P(b, fb + 0.15),
      P(b, ledgeB),
      P(a, ledgeA),
      tints.stone,
    );
  } else {
    const count = Math.max(1, Math.ceil((b - a) / (detail === 2 ? 1.69 : 1.24)));
    for (let j = 0; j < count; j++) {
      const lo = j / count,
        hi = (j + 1) / count,
        pa = mix(a, b, lo),
        pb = mix(a, b, hi);
      quad4(
        out,
        'sandstone',
        P(pa, mix(fa, fb, lo) + 0.15, 0.014),
        P(pb, mix(fa, fb, hi) + 0.15, 0.014),
        P(pb, mix(ledgeA, ledgeB, hi) - 0.008, 0.014),
        P(pa, mix(ledgeA, ledgeB, lo) - 0.008, 0.014),
        sandstoneTints[(i * 11 + j * 3) % sandstoneTints.length],
      );
      if (j > 0)
        quad4(
          out,
          'sandstone',
          P(pa - 0.008, mix(fa, fb, lo) + 0.15, 0.019),
          P(pa + 0.008, mix(fa, fb, lo) + 0.15, 0.019),
          P(pa + 0.008, mix(ledgeA, ledgeB, lo), 0.019),
          P(pa - 0.008, mix(ledgeA, ledgeB, lo), 0.019),
          tints.polished,
        );
    }
  }
  if (i === 1 || i === 3 || i === 5) {
    const columns = detail > 1 ? Math.ceil((b - a) / 1.15) : 1;
    const courses = detail > 1 ? 3 : 1;
    quad4(
      out,
      'sandstone',
      P(a, ledgeA, -0.009),
      P(b, ledgeB, -0.009),
      P(b, ceiling, -0.009),
      P(a, ceiling, -0.009),
      tints.stone,
    );
    for (let j = 0; j < courses; j++)
      for (let k = 0; k < columns; k++) {
        const lo = k / columns,
          hi = (k + 1) / columns;
        const baseA = mix(ledgeA, ledgeB, lo),
          baseB = mix(ledgeA, ledgeB, hi);
        const x = mix(a, b, lo),
          end = mix(a, b, hi) - 0.007;
        const y0 = j / courses,
          y1 = (j + 1) / courses;
        quad4(
          out,
          'sandstone',
          P(x, mix(baseA, ceiling, y0)),
          P(end, mix(baseB, ceiling, y0)),
          P(end, mix(baseB, ceiling, y1) - 0.007),
          P(x, mix(baseA, ceiling, y1) - 0.007),
          sandstoneTints[(j * 7 + k * 3) % sandstoneTints.length],
        );
      }
  } else {
    quad4(out, 'wall', P(a, ledgeA), P(b, ledgeB), P(b, ceiling), P(a, ceiling), tints.lime);
  }
}

function lowWing(out, detail) {
  const insetA = XZ(portalLeft, portalFront),
    insetB = XZ(portalRight, portalFront);
  const rim = [
    ...outline.slice(0, entranceSide + 1),
    insetA,
    insetB,
    ...outline.slice(entranceSide + 1),
  ];
  for (let i = 0; i < rim.length; i++) {
    const F = wallFace(rim[(i + 1) % rim.length], rim[i]);
    const a = i <= entranceSide ? i : i - 2,
      b = (a + 1) % outline.length;
    if (i !== entranceSide + 1) {
      const fa = i === entranceSide + 2 ? -0.37 : base(a);
      const fb = i === entranceSide ? -0.37 : base(b);
      wallStrip(out, F, 0, F.length, fb, fa, lowRoof, detail, i);
      fbox(
        out,
        'roof',
        F,
        0,
        F.length,
        lowRoof - 0.075,
        lowRoof + 0.15,
        -0.075,
        0.052,
        tints.fascia,
      );
    }
  }
  roofCap(
    out,
    rim.map((p, i) =>
      i === entranceSide + 1
        ? XZ(portalLeft, portalFront + 0.025)
        : i === entranceSide + 2
          ? XZ(portalRight, portalFront + 0.025)
          : p,
    ),
    lowRoof + 0.083,
    'roof',
    tints.copper,
  );
}

function quietCourt(out, detail) {
  const nearA = outline[entranceSide],
    nearB = outline[entranceSide + 1];
  const farA = XZ(portalLeft, portalFront),
    farB = XZ(portalRight, portalFront);
  const P = ([x, z], y) => [x, y, z];
  const corners = [
    P(nearB, base(entranceSide + 1) + 0.075),
    P(nearA, base(entranceSide) + 0.075),
    P(farA, 0.077),
    P(farB, -0.29),
  ];
  tri(out, 'sandstone', corners[0], corners[1], corners[2], tints.polished);
  tri(out, 'sandstone', corners[0], corners[2], corners[3], tints.polished);
  const west = wallFace(nearA, nearB);
  const opening = 2.35;
  for (const [a, b] of [
    [0, 4.33 - opening / 2],
    [4.33 + opening / 2, west.length],
  ]) {
    const y = Math.min(base(entranceSide), base(entranceSide + 1)) + 0.31;
    fbox(out, 'sandstone', west, a, b, y - 0.75, y + 0.47, -0.19, 0.06, tints.stone);
    fbox(out, 'sandstone', west, a, b, y + 0.47, y + 0.52, -0.227, 0.098, tints.polished);
    if (detail > 0) {
      fbox(out, 'frame', west, a + 0.06, b - 0.06, y + 0.96, y + 0.993, -0.041, 0.008, tints.jamb);
      for (let x = a + 0.09; x < b - 0.05; x += detail > 1 ? 0.147 : 0.35)
        fbox(
          out,
          'frame',
          west,
          x - 0.008,
          x + 0.008,
          y + 0.5,
          y + 1.01,
          -0.038,
          0.002,
          tints.jamb,
        );
    }
  }

  const shelters = [
    { a: 2.1, b: 4.77, c: -14.78, d: -8.01, side: 1 },
    { a: -5.67, b: -3.27, c: -14.86, d: -8.62, side: -1 },
  ];
  for (const span of shelters) {
    const at = (x, z) => P(XZ(x, z), 2.53 + (span.side === 1 ? x - span.a : span.b - x) * 0.142);
    const addRoof = (a, b, c, d, offset, color) => {
      const p0 = at(a, c),
        p1 = at(a, d),
        p2 = at(b, d),
        p3 = at(b, c);
      for (const p of [p0, p1, p2, p3]) p[1] += offset;
      quad4(out, 'roof', p0, p1, p2, p3, color);
    };
    addRoof(span.a, span.b, span.c, span.d, 0, tints.copper);
    const ceiling = (x, z) => {
      const p = at(x, z);
      p[1] -= 0.105;
      return p;
    };
    quad4(
      out,
      'wood',
      ceiling(span.b, span.c),
      ceiling(span.b, span.d),
      ceiling(span.a, span.d),
      ceiling(span.a, span.c),
      tints.doorInset,
    );
    quad4(
      out,
      'roof',
      at(span.a, span.c),
      ceiling(span.a, span.c),
      ceiling(span.b, span.c),
      at(span.b, span.c),
      tints.fascia,
    );
    quad4(
      out,
      'roof',
      at(span.b, span.d),
      ceiling(span.b, span.d),
      ceiling(span.a, span.d),
      at(span.a, span.d),
      tints.fascia,
    );
    quad4(
      out,
      'roof',
      at(span.a, span.c),
      at(span.a, span.d),
      ceiling(span.a, span.d),
      ceiling(span.a, span.c),
      tints.fascia,
    );
    if (detail > 1)
      for (let z = span.c + 0.3; z < span.d - 0.03; z += 0.36)
        addRoof(span.a + 0.042, span.b - 0.06, z, z + 0.021, 0.014, tints.roofEdge);
  }
}

function mainChamber(out, detail) {
  const a = portalLeft,
    b = portalRight,
    c = portalFront,
    d = portalBack;
  const ring = [XZ(a, c), XZ(a, d), XZ(b, d), XZ(b, c)];
  for (let i = 0; i < 3; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    fbox(
      out,
      'sandstone',
      F,
      0,
      F.length,
      lowRoof - 0.055,
      upperRoof - 0.13,
      -0.12,
      0,
      tints.stone,
    );
  }
  const back = [XZ(-9.9, 4.61), XZ(-9.9, 18.51), XZ(3.92, 18.51), XZ(3.92, 4.61)];
  withRoof(out, 'wall', back, lowRoof - 0.03, 4.58, tints.lime, 'roof', tints.copper);
  withRoof(out, 'roof', ring, upperRoof - 0.13, upperRoof, tints.copper);
  if (detail > 0) {
    const face = wallFace(ring[2], ring[3]);
    fbox(out, 'frame', face, 6.25, 6.68, 3.78, 5.98, 0, 0.045, tints.jamb);
    const sample = [
      face.P(6.327, 3.87, 0.048),
      face.P(6.603, 3.87, 0.048),
      face.P(6.603, 5.86, 0.048),
      face.P(6.327, 5.86, 0.048),
    ];
    out.addQuad(
      'glass',
      'metric:uv',
      sample,
      [face.normal[0], 0, face.normal[1]],
      [
        [0.35, 0.38],
        [0.66, 0.38],
        [0.66, 0.63],
        [0.35, 0.63],
      ],
      tints.glass,
    );
  }
  if (detail > 0)
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      fbox(
        out,
        'roof',
        F,
        0,
        F.length,
        upperRoof - 0.15,
        upperRoof + 0.03,
        -0.079,
        0.04,
        tints.fascia,
      );
    }
  if (detail > 1)
    for (let i = 0; i < Math.floor(b - a); i++) {
      const x = a + i + 0.09,
        end = x + 0.945;
      const p0 = XZ(x, c + 0.102),
        p1 = XZ(x, d - 0.1),
        p2 = XZ(end, d - 0.1),
        p3 = XZ(end, c + 0.102);
      const P = ([gx, gz]) => [gx, upperRoof + 0.004, gz];
      quad4(out, 'roof', P(p0), P(p1), P(p2), P(p3), panelTints[(i * 3) % panelTints.length]);
      const S = wallFace(p0, p1);
      fbox(
        out,
        'roof',
        S,
        0,
        S.length,
        upperRoof + 0.004,
        upperRoof + 0.019,
        -0.009,
        0.009,
        tints.roofEdge,
      );
    }
}

function publicEntry(out, detail) {
  const F = portal;
  const a = entranceU - entranceSpan / 2,
    b = entranceU + entranceSpan / 2;
  const p = F.P;
  const door = -0.34;
  for (const [x, end] of [
    [0, a],
    [b, F.length],
  ])
    quad4(
      out,
      'sandstone',
      p(x, -0.62),
      p(end, -0.62),
      p(end, entryBase),
      p(x, entryBase),
      tints.polished,
    );
  const lo = entranceU - 1.56,
    hi = entranceU + 1.56,
    sill = 2.68,
    head = 4.32;
  const around = [
    [0, a, entryBase, entryHead],
    [b, F.length, entryBase, entryHead],
    [0, F.length, entryHead, sill],
    [0, lo, sill, head],
    [hi, F.length, sill, head],
    [0, F.length, head, upperRoof - 0.13],
  ];
  for (const [left, right, y0, y1] of around) {
    const columns = detail > 1 ? Math.max(1, Math.ceil((right - left) / 1.64)) : 1;
    const courses = detail > 1 ? Math.max(1, Math.ceil((y1 - y0) / 0.73)) : 1;
    quad4(
      out,
      'sandstone',
      p(left, y0, -0.009),
      p(right, y0, -0.009),
      p(right, y1, -0.009),
      p(left, y1, -0.009),
      tints.polished,
    );
    for (let j = 0; j < courses; j++)
      for (let i = 0; i < columns; i++) {
        const A = mix(left, right, i / columns),
          B = mix(left, right, (i + 1) / columns) - (detail > 1 ? 0.012 : 0);
        const Y = mix(y0, y1, j / courses),
          H = mix(y0, y1, (j + 1) / courses) - (detail > 1 ? 0.009 : 0);
        quad4(
          out,
          'sandstone',
          p(A, Y),
          p(B, Y),
          p(B, H),
          p(A, H),
          sandstoneTints[(i * 3 + j * 7) % sandstoneTints.length],
        );
      }
  }
  fbox(out, 'frame', F, lo, hi, sill, head, -0.071, 0.013, tints.jamb);
  if (detail > 0)
    for (let x = lo + 0.065; x < hi - 0.03; x += detail === 1 ? 0.23 : 0.08)
      fbox(
        out,
        'frame',
        F,
        x - 0.014,
        x + 0.014,
        sill + 0.03,
        head - 0.03,
        0.014,
        0.047,
        tints.pull,
      );

  quad4(
    out,
    'sandstone',
    p(a, entryBase, 0),
    p(a, entryBase, door),
    p(a, entryHead, door),
    p(a, entryHead, 0),
    tints.stone,
  );
  quad4(
    out,
    'sandstone',
    p(b, entryBase, door),
    p(b, entryBase, 0),
    p(b, entryHead, 0),
    p(b, entryHead, door),
    tints.stone,
  );
  quad4(
    out,
    'sandstone',
    p(a, entryHead, door),
    p(b, entryHead, door),
    p(b, entryHead, 0),
    p(a, entryHead, 0),
    tints.stone,
  );
  fbox(
    out,
    'sandstone',
    F,
    a - 0.1,
    b + 0.1,
    entryBase - 0.155,
    entryBase,
    door,
    0.33,
    tints.polished,
  );
  fbox(out, 'wood', F, a, b, entryBase, entryHead, door - 0.075, door, tints.door);
  if (detail === 0) return;
  fbox(out, 'frame', F, a, a + 0.07, entryBase, entryHead, door, door + 0.039, tints.jamb);
  fbox(out, 'frame', F, b - 0.07, b, entryBase, entryHead, door, door + 0.039, tints.jamb);
  fbox(
    out,
    'frame',
    F,
    a + 0.07,
    b - 0.07,
    entryHead - 0.07,
    entryHead,
    door,
    door + 0.039,
    tints.jamb,
  );
  fbox(
    out,
    'frame',
    F,
    entranceU - 0.012,
    entranceU + 0.012,
    entryBase,
    entryHead,
    door,
    door + 0.022,
    tints.jamb,
  );
  for (const sign of [-1, 1]) {
    const pull = entranceU + sign * 0.19;
    fbox(
      out,
      'frame',
      F,
      pull - 0.017,
      pull + 0.017,
      entryBase + 0.88,
      entryBase + 1.09,
      door + 0.018,
      door + 0.077,
      tints.pull,
    );
    if (detail > 1) {
      const center = entranceU + sign * 0.465;
      for (let i = 0; i < 4; i++) {
        const y = entryBase + 0.19 + i * 0.535;
        fbox(
          out,
          'wood',
          F,
          center - 0.34,
          center + 0.34,
          y,
          y + 0.431,
          door,
          door + 0.016,
          tints.doorInset,
        );
      }
    }
  }
}

function lowWindows(out, detail) {
  const panes = [
    { edge: 3, centers: [3.41], width: 2.08, height: 0.55, base: 1.16 },
    { edge: 8, centers: [1.38, 4.15], width: 0.9, height: 0.71, base: 1.31 },
    { edge: 10, centers: [3.22, 7.3, 13.1], width: 1.22, height: 0.78, base: 1.42 },
  ];
  for (const row of panes) {
    const F = wallFace(outline[(row.edge + 1) % outline.length], outline[row.edge]);
    for (const offset of row.centers) {
      const center = F.length - offset;
      const a = center - row.width / 2,
        b = center + row.width / 2,
        y = row.base,
        h = y + row.height,
        p = F.P;
      fbox(out, 'frame', F, a - 0.063, b + 0.063, y - 0.066, h + 0.066, 0, 0.043, tints.jamb);
      const corners = [p(a, y, 0.044), p(b, y, 0.044), p(b, h, 0.044), p(a, h, 0.044)];
      const uv = [
        [0.35, 0.38],
        [0.66, 0.38],
        [0.66, 0.63],
        [0.35, 0.63],
      ];
      out.addQuad('glass', 'metric:uv', corners, [F.normal[0], 0, F.normal[1]], uv, tints.glass);
      if (detail > 0)
        fbox(
          out,
          'sandstone',
          F,
          a - 0.082,
          b + 0.082,
          y - 0.085,
          y - 0.048,
          0,
          0.09,
          tints.polished,
        );
      if (detail > 1 && row.edge !== 3) {
        fbox(out, 'frame', F, center - 0.012, center + 0.012, y, h, 0.044, 0.066, tints.jamb);
        fbox(
          out,
          'frame',
          F,
          a,
          b,
          (y + h) / 2 - 0.012,
          (y + h) / 2 + 0.012,
          0.044,
          0.066,
          tints.jamb,
        );
      }
    }
  }
}

function build(out, detail) {
  lowWing(out, detail);
  mainChamber(out, detail);
  quietCourt(out, detail);
  publicEntry(out, detail);
  if (detail > 0) lowWindows(out, detail);
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
