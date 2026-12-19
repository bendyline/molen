import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.95 },
  floor: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  timber: { slot: 'foundation', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  ashlar: rgb('998775'),
  granite: rgb('aca08e'),
  apron: rgb('908779'),
  floor: rgb('a59984'),
  damp: rgb('756e60'),
  iron: rgb('545853'),
  gate: rgb('565d5b'),
  edge: rgb('706c5f'),
  timber: rgb('8f775b'),
  ochre: rgb('a39363'),
  grey: rgb('777d77'),
  rail: rgb('6f736a'),
};
const { stage, floor } = site;
const point = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a + (b - a) * t;
const perimeter = outwardRing(site.outline);
const crest = new Map(site.profile.map((entry) => [entry.point.join(','), entry]));

function upperBank(out, W, A, B, d) {
  const L = W.length;
  const a = Math.max(0, A.bank - A.top - 0.08);
  const b = Math.max(0, B.bank - B.top - 0.08);
  const cover = (u, y) => W.P(u, y, d);
  if (a > 0.02 && b > 0.02)
    quad4(
      out,
      'ashlar',
      cover(L, B.top),
      cover(0, A.top),
      cover(0, A.top + a),
      cover(L, B.top + b),
      C.apron,
    );
  else if (a > 0.02)
    tri(out, 'ashlar', cover(L, B.top), cover(0, A.top), cover(0, A.top + a), C.apron);
  else if (b > 0.02)
    tri(out, 'ashlar', cover(L, B.top), cover(0, A.top), cover(L, B.top + b), C.apron);
}

function masonry(out, level) {
  for (const [outline, ...holes] of site.dry)
    extrude(out, 'floor', outline, floor - 0.51, floor, C.floor, { holes });
  for (const [outline, ...holes] of site.wet)
    extrude(out, 'ashlar', outline, floor - 0.67, floor - 0.39, C.damp, { holes });
  for (const [i, a] of perimeter.entries()) {
    const b = perimeter[(i + 1) % perimeter.length],
      W = wallFace(a, b);
    if (W.length <= 0.025) continue;
    const A = crest.get(a.join(',')),
      B = crest.get(b.join(','));
    const h = (u) => mix(A.top, B.top, u / W.length);
    const { P } = W;
    const face = (slot, y0, y1, d, color, u0 = 0, u1 = W.length) =>
      quad4(
        out,
        slot,
        P(u1, y0(u1), d),
        P(u0, y0(u0), d),
        P(u0, y1(u0), d),
        P(u1, y1(u1), d),
        color,
      );
    face(
      'ashlar',
      () => floor - 0.66,
      () => stage - 0.32,
      0,
      C.damp,
    );
    face(
      'ashlar',
      () => stage - 0.32,
      (u) => h(u) - 0.24,
      0,
      C.ashlar,
    );
    face('granite', (u) => h(u) - 0.24, h, -0.1, C.granite);
    if (W.length < 1.3) continue;
    const ends = [0.11, W.length - 0.11];
    const [l, r] = ends;
    const apronWidth = level >= 1 ? 1.21 : 0.72;
    quad4(
      out,
      'granite',
      P(l, h(l), apronWidth),
      P(r, h(r), apronWidth),
      P(r, h(r), -0.1),
      P(l, h(l), -0.1),
      C.granite,
    );
    upperBank(out, W, A, B, apronWidth);
    if (level === 0) continue;
    // Stepped foundations project inward, leaving the middle of each basin clear.
    const shelves =
      level === 1
        ? [[stage - 1.58, 0.7]]
        : [
            [stage - 1.58, 0.7],
            [stage - 0.36, 0.43],
          ];
    for (const [y, width] of shelves) {
      const a = 0.22,
        b = W.length - 0.22;
      face(
        'ashlar',
        () => y - 0.245,
        () => y,
        -width,
        C.ashlar,
        a,
        b,
      );
      quad4(out, 'granite', P(a, y, 0), P(b, y, 0), P(b, y, -width), P(a, y, -width), C.granite);
    }
    if (W.length < 6.3) continue;
    const n = Math.max(2, Math.round((W.length - 0.5) / [12, 9.6, 3.75, 2.4][level]));
    const handrail = (u, y) => P(u, h(u) + y, 0.86);
    for (let j = 0; j < n; j++) {
      const u = 0.33 + ((W.length - 0.66) * j) / (n - 1);
      beam(out, 'steel', handrail(u, -0.09), handrail(u, 0.889), 0.034, 0.038, C.rail);
    }
    for (const v of level >= 2 ? [0.44, 0.89] : [0.89])
      beam(out, 'steel', handrail(0.32, v), handrail(W.length - 0.32, v), 0.044, 0.042, C.rail);
    if (level >= 2)
      for (let j = 1; j < 4; j++) {
        const u = (j / 4) * W.length;
        fbox(
          out,
          'timber',
          W,
          u - 0.085,
          u + 0.085,
          stage - 0.85,
          h(u) - 0.1,
          -0.18,
          -0.01,
          C.timber,
        );
      }
  }
}

function caisson(out, definition, inner, level) {
  const ring = outwardRing(definition.ring);
  const mid = ring.reduce((p, [x, z]) => [p[0] + x / ring.length, p[1] + z / ring.length], [0, 0]);
  const top = stage + (inner ? 2.76 : 2.37);
  const sections = inner
    ? [
        [floor + 0.29, 0.54],
        [floor + 0.98, 0.79],
        [stage - 0.15, 0.98],
        [top, 1],
      ]
    : [
        [floor - 0.4, 1],
        [top, 1],
      ];
  const P = ([x, z], [y, r]) => [mid[0] + r * (x - mid[0]), y, mid[1] + r * (z - mid[1])];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.001) continue;
    for (let j = 0; j + 1 < sections.length; j++)
      quad4(
        out,
        'steel',
        P(a, sections[j]),
        P(b, sections[j]),
        P(b, sections[j + 1]),
        P(a, sections[j + 1]),
        j < sections.length - 2 ? C.edge : C.gate,
      );
    if (level < 1) continue;
    const W = wallFace(a, b);
    if (W.length < 0.55) continue;
    const n = Math.round(W.length / [9, 5.9, 2.57, 1.43][level]);
    for (let j = 0; j < n; j++) {
      const k = ((j + 0.5) * W.length) / n;
      fbox(out, 'steel', W, k - 0.045, k + 0.045, stage + 0.03, top - 0.08, 0.007, 0.093, C.edge);
      if (level >= 2)
        fbox(
          out,
          'steel',
          W,
          k - 0.034,
          k + 0.034,
          top - 0.021,
          top + 0.77,
          -0.089,
          -0.021,
          C.rail,
        );
    }
    if (level >= 2)
      beam(
        out,
        'steel',
        W.P(0, top + 0.78, -0.056),
        W.P(W.length, top + 0.78, -0.056),
        0.039,
        0.043,
        C.rail,
      );
  }
  if (
    !out.addCap(
      'steel',
      'palette:#ffffff',
      ring,
      [],
      () => top,
      [0, 1, 0],
      (p) => p,
      C.iron,
    )
  )
    throw new Error('A Suomenlinna dock door rim cannot be capped');
}

function access(out, stair, level) {
  const F = facade(stair.origin, stair.axis),
    r = stair.width / 2;
  const n = level === 0 ? 4 : level === 1 ? 8 : Math.ceil((stair.top - stair.floor) / 0.235);
  for (let j = 0; j < n; j++) {
    const a = (j * stair.run) / n,
      b = ((j + 1) * stair.run) / n;
    const H = mix(stair.top, stair.floor, j / n);
    const Y = mix(stair.top, stair.floor, (j + 1) / n);
    fbox(out, 'granite', F, -r, r, Y - 0.12, H, a, b, C.granite);
  }
  if (level < 1) return;
  for (const u of [-r + 0.07, r - 0.07]) {
    const rail = (t) => F.P(u, mix(stair.top, stair.floor, t) + 0.84, t * stair.run);
    for (const t of [0, 0.24, 0.5, 0.74, 0.98]) {
      const q = rail(t);
      beam(out, 'steel', [q[0], q[1] - 0.88, q[2]], q, 0.052, 0.045, C.iron);
    }
    beam(out, 'steel', rail(0), rail(0.99), 0.065, 0.055, C.rail);
  }
}

function crane(out, c, level) {
  const F = facade(c.point, c.axis),
    { P } = F,
    Y = c.base,
    H = Y + c.height;
  const wide = c.color === 'ochre' ? 1.06 : 0.76,
    cab = c.color === 'ochre' ? 1.68 : 1.4;
  const color = C[c.color];
  fbox(out, 'granite', F, -2.5, 2.5, Y - 0.22, Y + 0.26, -2.12, 2.12, C.granite);
  fbox(out, 'steel', F, -1.88, 1.88, Y + 0.251, Y + 1.27, -1.62, 1.62, C.iron);
  fbox(out, 'steel', F, -1.42, 1.42, H - 3.13, H - 1.11, -1.22, cab, C.iron);
  if (level === 0) {
    beam(out, 'steel', P(0, Y + 1.12, 0), P(0, H - 0.47, 0), 0.53, 0.6, color);
    beam(out, 'steel', P(-2.8, H - 1.8, 0), P(c.reach, H + 2.36, 0), 0.37, 0.36, color);
    return;
  }
  for (const u of [-wide, wide])
    for (const d of [-wide, wide])
      beam(out, 'steel', P(u, Y + 1.12, d), P(u * 0.82, H - 0.71, d * 0.82), 0.137, 0.121, color);
  const n = level === 1 ? 3 : level === 2 ? 7 : 10;
  for (let i = 0; i < n; i++) {
    const low = mix(Y + 1.2, H - 0.87, i / n),
      high = mix(Y + 1.2, H - 0.87, (i + 1) / n);
    const a = wide * (1 - (0.18 * i) / n),
      b = wide * (1 - (0.18 * (i + 1)) / n);
    for (const side of [-1, 1]) {
      beam(out, 'steel', P(-a, low, side * a), P(b, high, side * b), 0.094, 0.093, color);
      beam(out, 'steel', P(side * a, low, -a), P(side * b, high, b), 0.094, 0.093, color);
      if (level >= 2)
        beam(out, 'steel', P(-b, high, side * b), P(b, high, side * b), 0.123, 0.103, color);
    }
  }
  const arm = (t, y, d) =>
    P(mix(-3.9, c.reach, t), mix(H - 2.18, H + 2.04, t) + y, d * (1 - 0.64 * t));
  for (const side of [-1, 1]) {
    beam(out, 'steel', arm(0, 0.43, 0.49 * side), arm(1, 0.43, 0.49 * side), 0.114, 0.104, color);
    beam(out, 'steel', arm(0, -0.5, 0.48 * side), arm(1, -0.5, 0.48 * side), 0.12, 0.1, color);
    for (let i = 0; i < n; i++)
      beam(
        out,
        'steel',
        arm(i / n, -0.5, 0.48 * side),
        arm((i + 1) / n, 0.43, 0.49 * side),
        0.072,
        0.068,
        color,
      );
  }
  beam(out, 'steel', P(0.05, H - 0.47, 0), P(-0.19, H + 3.1, 0), 0.13, 0.15, color);
  beam(out, 'steel', P(-0.19, H + 3.1, 0), arm(0.041, 0.46, 0), 0.046, 0.047, C.iron);
  beam(out, 'steel', P(-0.19, H + 3.1, 0), arm(0.92, 0.46, 0), 0.044, 0.044, C.iron);
  const tip = arm(0.985, -0.45, 0),
    hook = [tip[0], tip[1] - 7.31, tip[2]];
  beam(out, 'steel', tip, hook, 0.029, 0.029, C.iron);
  if (level >= 2)
    fbox(
      out,
      'steel',
      F,
      c.reach - 0.52,
      c.reach - 0.11,
      hook[1] - 0.25,
      hook[1] + 0.08,
      -0.13,
      0.14,
      C.iron,
    );
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  masonry(out, level);
  caisson(out, site.outerGate, false, level);
  caisson(out, site.innerGate, true, level);
  for (const s of site.stairs) access(out, s, level);
  for (const c of site.cranes) crane(out, c, level);
  if (level === 0) return;
  for (const [i, c] of site.cribs.entries()) {
    if (level === 1 && i % 2 !== 0) continue;
    const f = facade(c.point, c.axis);
    fbox(out, 'timber', f, -0.66, 0.66, floor - 0.014, floor + 0.24, -0.49, 0.49, C.timber);
    if (level >= 2)
      fbox(out, 'timber', f, -0.42, 0.42, floor + 0.22, floor + 0.48, -0.37, 0.37, C.timber);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['granite'], grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['granite'], grade: -6 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['granite'], grade: -6 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['granite'], grade: -6 });
export const buildMaster = buildCloseup;
