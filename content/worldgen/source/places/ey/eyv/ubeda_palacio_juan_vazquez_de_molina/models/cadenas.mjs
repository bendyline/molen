import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
};

const C = Object.fromEntries(
  Object.entries({
    wall: 'e6c7a4',
    plinth: 'ae8e70',
    trim: 'e6ca9e',
    shade: 'ba9b75',
    pale: 'e4dfd2',
    plaster: 'dedbd0',
    roof: 'bba88f',
    paving: 'a59e90',
    iron: '333234',
    glazed: '536677',
    recess: '282523',
    wood: '724737',
    grain: '9d624b',
  }).map(([k, tint]) => [k, rgb(tint)]),
);
const { u, v } = site.axes;
const world = ([x, z]) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const pt = ([x, y, z]) => {
  const [a, b] = world([x, z]);
  return [a, y, b];
};
const face = (a, b) => wallFace(world(a), world(b));
const { plan, court, eave } = site;
const { frontPortal, frontX, frontZ, width, frontGrade } = site.thresholds;
const front = face([frontX, frontZ], [frontX + width, frontZ]);
const foundation = -1.65;
const box = (o, s, F, x0, x1, y0, y1, d0, d1, color) =>
  fbox(o, s, F, x0, x1, y0, y1, d0, d1, color);
const flat = (o, s, F, a, b, y0, y1, d, color) =>
  quad4(o, s, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
const band = (o, F, h, t, d, bottom = false) =>
  fbox(o, 'trim', F, 0, F.length, h, h + t, -0.09, d, C.trim, { bottom });

function roof(out) {
  for (const [outer, ...holes] of site.roof) {
    const builder = new MeshBufferBuilder();
    const ring = (points) => points.map(([x, , z]) => [x, z]);
    if (
      !builder.addCap(
        'roof',
        'palette:#ffffff',
        ring(outer),
        holes.map(ring),
        () => 0,
        [0, 1, 0],
        (p) => p,
        C.roof,
      )
    )
      continue;
    const { positions, indices } = builder.finalize(),
      corners = [...outer, ...holes.flat()];
    const p = (i) => {
      const x = positions[i * 3],
        z = positions[i * 3 + 2];
      const src = corners.find((a) => Math.abs(a[0] - x) < 1e-5 && Math.abs(a[2] - z) < 1e-5);
      if (!src) throw Error('Roof vertex missing clipped slope');
      return pt(src);
    };
    for (let i = 0; i < indices.length; i += 3)
      tri(out, 'roof', p(indices[i]), p(indices[i + 1]), p(indices[i + 2]), C.roof);
  }
}

function window(out, F, x, y, w, h, stage, balcony) {
  if (stage === 0) {
    flat(out, 'iron', F, x - w / 2, x + w / 2, y, y + h, 0.025, C.recess);
    return;
  }
  opening(out, F, x, y, w, h, {
    glassSlot: 'iron',
    frameSlot: 'trim',
    glass: C.recess,
    frame: C.trim,
    frameWidth: stage === 1 ? 0.085 : 0.13,
    frameDepth: 0.15,
    d: 0.02,
    sill: true,
    mullions: stage > 1 ? 1 : 0,
  });
  if (stage < 2) return;
  const railTop = y + (balcony ? 0.73 : h - 0.12),
    railDepth = balcony ? 0.33 : 0.22;
  const a = x - w * 0.52,
    b = x + w * 0.52,
    railBottom = y + 0.07;
  for (const h of [railBottom, railTop])
    box(out, 'iron', F, a, b, h, h + 0.039, railDepth, railDepth + 0.038, C.iron);
  const bars = stage === 3 ? 7 : 4;
  for (let i = 0; i <= bars; i++) {
    const q = a + ((b - a) * i) / bars;
    box(
      out,
      'iron',
      F,
      q - 0.017,
      q + 0.017,
      railBottom,
      railTop,
      railDepth,
      railDepth + 0.034,
      C.iron,
    );
  }
}

function pediment(out, F, x, y, w, h, stage) {
  const a = x - w / 2,
    b = x + w / 2;
  tri(out, 'trim', F.P(a, y, 0.25), F.P(b, y, 0.25), F.P(x, y + h, 0.25), C.shade);
  box(out, 'trim', F, a - 0.07, b + 0.07, y - 0.16, y + 0.02, -0.02, 0.34, C.trim);
  const strip = (a, b, h0, h1) =>
    quad4(
      out,
      'trim',
      F.P(a, h0, 0.36),
      F.P(b, h1, 0.36),
      F.P(b, h1 + 0.119, 0.36),
      F.P(a, h0 + 0.119, 0.36),
      C.trim,
    );
  strip(a, x, y + 0.02, y + h);
  strip(x, b, y + h, y + 0.02);
  if (stage > 2) {
    bevelOval(out, F, x, y + h * 0.36, 0.22, 0.18, 8, 0.27, C.trim, C.shade);
  }
}

function bevelOval(out, F, x, y, w, h, n, d, edge, center) {
  const ring = (i, xrad, yrad, depth) => {
    const a = (i / n) * Math.PI * 2;
    return F.P(x + Math.cos(a) * xrad, y + Math.sin(a) * yrad, depth);
  };
  for (let i = 0; i < n; i++) {
    const a = ring(i, w, h, d),
      b = ring(i + 1, w, h, d);
    const c = ring(i, w * 0.79, h * 0.74, d - 0.052),
      e = ring(i + 1, w * 0.79, h * 0.74, d - 0.052);
    quad4(out, 'trim', a, b, e, c, edge);
    tri(out, 'iron', F.P(x, y, d - 0.052), c, e, center);
  }
}

function relief(out, F, x, y, stage) {
  const silhouette = [
    [-0.23, 0],
    [0.24, 0],
    [0.2, 0.34],
    [0.24, 0.61],
    [0.14, 0.96],
    [0.2, 1.29],
    [0.13, 1.42],
    [0.11, 1.63],
    [-0.12, 1.64],
    [-0.15, 1.43],
    [-0.23, 1.31],
    [-0.28, 1.13],
    [-0.13, 0.89],
    [-0.25, 0.58],
  ];
  const mid = F.P(x, y + 0.84, 0.285);
  for (let i = 0; i < silhouette.length; i++) {
    const [a, b] = silhouette[i],
      [c, d] = silhouette[(i + 1) % silhouette.length];
    tri(
      out,
      'trim',
      F.P(x + a, y + b, 0.075),
      F.P(x + c, y + d, 0.075),
      mid,
      i % 3 === 0 ? C.shade : C.trim,
    );
  }
  box(out, 'trim', F, x - 0.31, x + 0.31, y - 0.11, y + 0.035, -0.02, 0.26, C.trim);
  if (stage > 2) box(out, 'trim', F, x - 0.14, x + 0.13, y + 1.43, y + 1.65, 0.06, 0.24, C.trim);
}

function portal(out, F, x, stage) {
  const bottom = frontGrade + 0.405,
    w = 1.63;
  flat(out, 'wood', F, x - w, x + w, bottom, 4.22, -1.02, C.wood);
  for (const side of [-1, 1]) {
    const a = x + side * w,
      b = a + side * 0.13;
    box(out, 'trim', F, Math.min(a, b), Math.max(a, b), bottom, 4.23, -1.021, 0.035, C.shade);
    const center = x + side * 1.86;
    box(out, 'trim', F, center - 0.28, center + 0.28, bottom, 4.24, -0.025, 0.29, C.trim);
    if (stage > 0) {
      box(out, 'trim', F, center - 0.34, center + 0.34, bottom, bottom + 0.22, -0.07, 0.37, C.trim);
      box(out, 'trim', F, center - 0.34, center + 0.34, 4.05, 4.25, -0.06, 0.42, C.trim);
    }
  }
  box(out, 'trim', F, x - 2.21, x + 2.21, 4.14, 4.45, -1.04, 0.41, C.trim);
  if (stage > 0) pediment(out, F, x, 4.64, 4.5, 0.72, stage);
  for (const [i, depth] of [1.49, 1.01, 0.55].entries())
    box(
      out,
      'trim',
      F,
      x - 2.27 + i * 0.09,
      x + 2.27 - i * 0.09,
      frontGrade - 0.58,
      frontGrade + 0.135 * (i + 1),
      -0.16,
      depth,
      C.trim,
    );
  if (stage < 2) return;
  for (let i = 0; i < 10; i++) {
    const x0 = x - 1.51 + i * 0.302;
    for (let j = 0; j < 8; j++) {
      const y = bottom + 0.13 + j * 0.444;
      box(
        out,
        'wood',
        F,
        x0 + 0.016,
        x0 + 0.275,
        y,
        y + 0.385,
        -1.025,
        -0.981,
        i % 2 ? C.wood : C.grain,
      );
    }
  }
  box(out, 'iron', F, x - 0.026, x + 0.026, bottom + 0.05, 4.03, -1.022, -0.968, C.iron);
  bevelOval(out, F, x, 5.6, 0.42, 0.46, stage === 3 ? 12 : 8, 0.34, C.trim, C.shade);
}

function plazaFacade(out, stage) {
  const x = frontPortal - frontX;
  box(out, 'ashlar', front, 0, x - 1.64, foundation, eave, -0.53, 0, C.wall);
  box(out, 'ashlar', front, x + 1.64, width, foundation, eave, -0.53, 0, C.wall);
  box(out, 'ashlar', front, x - 1.64, x + 1.64, 4.4, eave, -0.53, 0, C.wall);
  for (const [a, b] of [
    [0, x - 1.65],
    [x + 1.65, width],
  ])
    box(out, 'ashlar', front, a, b, foundation, 0.43, -0.08, 0.052, C.plinth);
  for (const [h, t, d] of [
    [5.84, 0.29, 0.24],
    [11.04, 0.38, 0.31],
    [15.12, 0.43, 0.39],
  ])
    band(out, front, h, t, d, h === 15.12);
  if (stage > 0) {
    for (const [h, t, d] of [
      [6.15, 0.085, 0.26],
      [11.44, 0.1, 0.29],
      [14.93, 0.1, 0.35],
    ])
      band(out, front, h, t, d);
  }
  const bayFractions = [0.084, 0.221, 0.353, 0.5, 0.647, 0.779, 0.916];
  for (const [i, fraction] of bayFractions.entries()) {
    const p = fraction * width;
    if (i !== 3) window(out, front, p, 1.72, 1.39, 2.22, stage, false);
    window(out, front, p, 6.79, 1.62, 2.43, stage, true);
    if (stage === 0) {
      bevelOval(out, front, p, 13.08, 1.05, 0.67, 8, 0.093, C.trim, C.recess);
      continue;
    }
    bevelOval(out, front, p, 13.08, 1.05, 0.67, stage === 1 ? 10 : 16, 0.147, C.trim, C.recess);
    pediment(out, front, p, 9.82, 2.61, 0.72, stage);
    if (stage > 1 && i !== 3) {
      box(out, 'trim', front, p - 0.95, p + 0.95, 4.03, 4.2, -0.04, 0.23, C.trim);
      bevelOval(out, front, p, 4.39, 0.26, 0.2, 8, 0.185, C.trim, C.shade);
    }
  }
  if (stage > 0) {
    for (const fraction of [0.016, 0.155, 0.288, 0.425, 0.573, 0.714, 0.851, 0.983]) {
      const p = fraction * width;
      box(out, 'trim', front, p - 0.114, p + 0.114, 0.54, 5.75, -0.03, 0.207, C.trim);
      box(out, 'trim', front, p - 0.137, p + 0.137, 6.25, 10.96, -0.03, 0.196, C.trim);
      box(out, 'trim', front, p - 0.232, p + 0.232, 5.56, 5.76, -0.09, 0.29, C.trim);
      box(out, 'trim', front, p - 0.211, p + 0.211, 10.79, 10.98, -0.09, 0.25, C.trim);
      relief(out, front, p, 12.1, stage);
    }
  }
  portal(out, front, x, stage);
}

function outerWalls(out, stage) {
  for (const [a, b] of [
    [1, 0],
    [0, 7],
    [7, 6],
    [6, 5],
    [5, 4],
  ]) {
    const F = face(plan[a], plan[b]);
    box(out, 'ashlar', F, 0, F.length, foundation, eave, -0.53, 0, C.wall);
    if (F.length < 4) continue;
    band(out, F, 15.22, 0.33, 0.29, true);
    if (stage > 0) box(out, 'ashlar', F, 0, F.length, foundation, 0.37, -0.1, 0.046, C.plinth);
    const count = Math.floor(F.length / 6.3);
    for (let i = 0; i < count; i++) {
      const c = (F.length * (i + 0.5)) / count;
      flat(out, 'iron', F, c - 0.56, c + 0.56, 7.01, 8.57, 0.021, C.recess);
      if (stage > 1) {
        opening(out, F, c, 11.99, 0.92, 1.27, {
          glassSlot: 'iron',
          frameSlot: 'trim',
          glass: C.recess,
          frame: C.trim,
          frameWidth: 0.095,
          frameDepth: 0.11,
          d: 0.02,
          sill: false,
        });
        if (i % 2 === 0) window(out, F, c, 2.15, 1.18, 1.82, stage - 1, false);
      }
    }
  }
}

function lantern(out, x, z, stage) {
  const center = world([x, z]),
    n = stage > 1 ? 8 : 4;
  const turn = Math.atan2(u[1], u[0]) + Math.PI / 4;
  const rings = (layers, options) =>
    lathe(
      out,
      'trim',
      center,
      layers.map(([h, r]) => [h, r, r]),
      n,
      C.trim,
      { rotation: turn, ...options },
    );
  rings(
    [
      [15.11, 1.18],
      [16.46, 1.18],
      [16.61, 1.3],
      [16.82, 1.05],
    ],
    { capTop: true },
  );
  const columnCount = stage > 1 ? 6 : 4;
  for (let i = 0; i < columnCount; i++) {
    const angle = turn + (i / columnCount) * Math.PI * 2,
      offset = [center[0] + 0.69 * Math.cos(angle), center[1] + 0.69 * Math.sin(angle)];
    lathe(
      out,
      'trim',
      offset,
      [
        [16.65, 0.12, 0.12],
        [18.64, 0.1, 0.1],
      ],
      stage > 1 ? 6 : 4,
      C.trim,
      { capTop: false },
    );
  }
  rings([
    [18.6, 0.93],
    [18.8, 1.05],
    [19.04, 0.83],
    [19.42, 0.38],
    [19.56, 0.19],
    [20.08, 0.105],
    [20.21, 0],
  ]);
}

function arcade(out, F, x, y, spring, r, stage, glazed) {
  const n = stage === 3 ? 10 : stage === 2 ? 7 : 5;
  const curve = roundArch(r, n);
  const openRadius = r - 0.016;
  const ceiling = glazed ? 10.88 : 5.57;
  const v = (p, h, d) => F.P(x + p, h, d);
  if (glazed) {
    flat(out, 'iron', F, x - openRadius, x + openRadius, y, spring, -0.06, C.glazed);
    for (let i = 1; i < curve.length; i++) {
      const [a, b] = curve[i - 1],
        [c, d] = curve[i];
      tri(
        out,
        'iron',
        v(0, spring, -0.06),
        v(c, spring + d, -0.06),
        v(a, spring + b, -0.06),
        C.glazed,
      );
    }
    if (stage >= 2) {
      for (const offset of [-0.51, 0, 0.51]) {
        const q = r * offset,
          h = spring + Math.sqrt(r * r - q * q) - 0.08;
        box(out, 'iron', F, x + q - 0.012, x + q + 0.012, y, h, -0.065, -0.022, C.iron);
      }
      for (const h of [y + 0.69, spring - 0.04])
        box(out, 'iron', F, x - r + 0.018, x + r - 0.018, h, h + 0.026, -0.065, -0.02, C.iron);
    }
  }
  for (let i = 1; i < curve.length; i++) {
    const [a, b] = curve[i - 1],
      [c, d] = curve[i];
    const [e, f, g, h] = [a / 0.94, b * 1.13, c / 0.94, d * 1.13];
    quad4(
      out,
      'trim',
      v(a, spring + b, 0.075),
      v(c, spring + d, 0.075),
      v(g, spring + h, 0.075),
      v(e, spring + f, 0.075),
      C.pale,
    );
    quad4(
      out,
      'trim',
      v(a, spring + b, -0.5),
      v(c, spring + d, -0.5),
      v(c, spring + d, 0.075),
      v(a, spring + b, 0.075),
      C.shade,
    );
    quad4(
      out,
      'trim',
      v(e, spring + f, 0.035),
      v(g, spring + h, 0.035),
      v(g, ceiling, 0.035),
      v(e, ceiling, 0.035),
      C.trim,
    );
  }
}

function courtyard(out, stage) {
  for (let s = 0; s < court.length; s++) {
    const F = face(court[s], court[(s + 1) % court.length]),
      span = F.length / 5;
    const base = -0.16;
    box(out, 'plaster', F, -1.95, F.length + 1.95, foundation, eave, -1.94, -1.65, C.plaster);
    band(out, F, 5.56, 0.38, 0.16);
    band(out, F, 10.73, 0.27, 0.12);
    box(out, 'plaster', F, 0, F.length, 10.9, eave, -0.26, 0, C.plaster);
    if (!stage) continue;
    const colLayers =
      stage === 1
        ? [
            [base, 0.15],
            [3.67, 0.12],
          ]
        : [
            [base, 0.18],
            [0.12, 0.18],
            [0.2, 0.105],
            [3.4, 0.092],
            [3.57, 0.15],
            [3.67, 0.15],
          ];
    const uppers =
      stage === 1
        ? [
            [6.01, 0.13],
            [8.66, 0.12],
          ]
        : [
            [6.01, 0.15],
            [6.18, 0.105],
            [8.45, 0.086],
            [8.6, 0.135],
            [8.66, 0.135],
          ];
    for (let i = 0; i < 5; i++) {
      const x = (i + 0.5) * span,
        r = span * 0.47;
      arcade(out, F, x, base, 3.58, r, stage, false);
      arcade(out, F, x, 6.72, 8.63, r, stage, true);
      if (stage > 1) {
        flat(out, 'wood', F, x - 0.49, x + 0.49, 0.02, 2.47, -1.646, C.recess);
        box(out, 'trim', F, i * span, (i + 1) * span, 5.94, 6.75, -0.07, 0.12, C.pale);
        for (const f of [0.25, 0.5, 0.75]) {
          const a = (i + f) * span,
            y = 6.35,
            w = span * 0.099;
          quad4(
            out,
            'trim',
            F.P(a - w, y, 0.125),
            F.P(a, y - 0.22, 0.125),
            F.P(a + w, y, 0.125),
            F.P(a, y + 0.22, 0.125),
            C.shade,
          );
        }
      } else flat(out, 'trim', F, i * span, (i + 1) * span, 5.94, 6.75, 0.113, C.pale);
    }
    for (let i = 0; i < 5; i++) {
      const [x, , z] = F.P(i * span, 0, 0);
      for (const layers of [colLayers, uppers])
        lathe(
          out,
          'trim',
          [x, z],
          layers.map(([y, r]) => [y, r, r]),
          stage === 3 ? 8 : 5,
          C.pale,
          { capTop: false },
        );
    }
    box(out, 'trim', F, 0, F.length, 5.16, 5.56, -1.9, -0.012, C.pale);
  }
  if (stage > 1) {
    const pavedCorners = court.map(([x, z], i) => pt([x, site.thresholds.mainCourt[i] + 0.055, z]));
    tri(out, 'ashlar', pavedCorners[0], pavedCorners[2], pavedCorners[1], C.paving);
    tri(out, 'ashlar', pavedCorners[0], pavedCorners[3], pavedCorners[2], C.paving);
    const center = world([3.5, -0.8]),
      n = stage === 3 ? 16 : 10;
    lathe(
      out,
      'trim',
      center,
      [
        [0.05, 0.88, 0.88],
        [0.16, 0.88, 0.88],
        [0.23, 0.63, 0.63],
        [0.91, 0.54, 0.54],
        [1.07, 0.76, 0.76],
        [1.15, 0.77, 0.77],
        [1.15, 0.57, 0.57],
        [1.01, 0.55, 0.55],
      ],
      n,
      C.pale,
      { capTop: false },
    );
    lathe(
      out,
      'trim',
      center,
      [
        [1.01, 0.55, 0.55],
        [0.99, 0.5, 0.5],
      ],
      n,
      C.shade,
    );
  }
}

function build(out, stage) {
  roof(out);
  plazaFacade(out, stage);
  outerWalls(out, stage);
  courtyard(out, stage);
  lantern(out, frontX + 1.92, frontZ - 1.2, stage);
  lantern(out, frontX + width - 1.92, frontZ - 1.2, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
