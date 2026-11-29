import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export function bastionSurfaces(roof) {
  return {
    base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
    wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
    trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
    roof: { slot: 'roof', graph: roof, roughness: 0.95 },
    glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
    wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
    metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  };
}
const C = {
  base: rgb('9e9482'),
  trim: rgb('c6b99f'),
  dark: rgb('4b4940'),
  metal: rgb('515954'),
  glass: rgb('535f60'),
  wood: rgb('665644'),
  slate: rgb('625f58'),
  tile: rgb('9b5843'),
  powder: rgb('d2cab7'),
  merchant: rgb('bdab89'),
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const project = (p, F) =>
  [F.along, F.normal].map(
    (axis) => axis[0] * (p[0] - F.origin[0]) + axis[1] * (p[1] - F.origin[1]),
  );
const xz = ([x, , z]) => [x, z];

function roofAt(site, F, point) {
  const [u, d] = project(point, F);
  return site.grade + Math.min(...site.roof.ceilings.map(([a, b, c]) => a + b * u + c * d));
}

function shell(out, site, F, level) {
  const G = site.grade;
  const eave = G + site.eave - 0.23;
  const ring = outwardRing(site.outline);
  const color = C[site.kind];
  const roofColor = site.kind === 'powder' ? C.tile : C.slate;
  extrude(out, 'base', ring, site.foundation, G + 0.53, C.base, { top: false });
  extrude(out, 'wall', ring, G + 0.53, eave, color, { top: false });
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const [u, d] = project(a, F),
      [v, e] = project(b, F);
    const points = [0, 1];
    for (const [k, [h, x, z]] of site.roof.ceilings.entries()) {
      for (const [j, p, q] of site.roof.ceilings.slice(k + 1)) {
        const A = h - j + (x - p) * u + (z - q) * d;
        const B = h - j + (x - p) * v + (z - q) * e;
        if (A * B < 0) points.push(A / (A - B));
      }
    }
    points.sort((a, b) => a - b);
    for (let j = 0; j + 1 < points.length; j++) {
      const p = mix(a, b, points[j]),
        q = mix(a, b, points[j + 1]);
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.00015) continue;
      quad4(
        out,
        'wall',
        [p[0], eave, p[1]],
        [q[0], eave, q[1]],
        [q[0], roofAt(site, F, q), q[1]],
        [p[0], roofAt(site, F, p), p[1]],
        color,
      );
    }
  }
  for (const { plane, ring } of site.roof.panels) {
    const H = (p) => {
      const [u, d] = project(p, F);
      return G + plane[0] + plane[1] * u + plane[2] * d;
    };
    if (!out.addCap('roof', 'palette:#ffffff', ring, [], H, [0, 1, 0], (p) => p, roofColor))
      throw new Error('A bastion roof panel does not match its mapped perimeter');
  }
  for (const [i, edge] of site.roof.profile.entries()) {
    const a = site.outline[i],
      b = site.outline[(i + 1) % site.outline.length];
    const order = ring[0] === site.outline[0] ? edge : edge.slice().reverse();
    const wallOrder = ring[0] === site.outline[0] ? [a, b] : [b, a];
    const W = wallFace(...wallOrder);
    const plate = (p, d) => [p[0], G + p[1] - d, p[2]];
    for (let j = 0; j + 1 < order.length; j++) {
      const p = order[j],
        q = order[j + 1];
      if (Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.0002) continue;
      quad4(out, 'roof', plate(p, 0.16), plate(q, 0.16), plate(q, 0), plate(p, 0), roofColor);
    }
    if (site.kind !== 'powder' || level < 1 || W.length < 2.1) continue;
    const count = Math.round(W.length / 1.16);
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) * W.length) / count;
      const y = roofAt(site, F, xz(W.P(x, 0)));
      beam(out, 'wood', W.P(x, y - 0.86, -0.067), W.P(x, y - 0.13, 0.48), 0.135, 0.14, C.wood);
    }
  }
}

function pane(out, W, site, level, u, y, width, height, head = 'flat', door = false) {
  opening(out, W, u, site.grade + y, width, height, {
    head,
    glassSlot: door ? 'wood' : 'glass',
    glass: door ? C.wood : C.dark,
    frame: C.trim,
    frameDepth: 0.127,
    frameWidth: level > 0 ? 0.099 : 0,
    sill: !door && level > 1,
    mullions: Number(!door && width > 0.73 && level > 1),
  });
}

function slits(out, site, F, level) {
  const ring = outwardRing(site.outline);
  const powder = site.kind === 'powder';
  for (const [i, a] of ring.entries()) {
    const W = wallFace(a, ring[(i + 1) % ring.length]);
    if (W.length < 3.3) continue;
    const street = W.normal[0] * F.normal[0] + W.normal[1] * F.normal[1] > 0.59;
    const count = Math.max(1, Math.round(W.length / (powder ? 3.35 : 4.1)));
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * W.length) / count;
      if (powder) {
        pane(out, W, site, level, u, 8.14 + (j % 2) * 0.54, 0.34, 0.54);
        if (level > 0 && j % 2 === 0)
          pane(out, W, site, level, u + 0.19, 5.59, 0.45, 0.68, 'round');
        if (!street && level > 1) pane(out, W, site, level, u - 0.16, 3.03, 0.26, 0.41);
      } else if (street || level > 0) {
        pane(
          out,
          W,
          site,
          level,
          u,
          3.29 + (j % 2) * 0.46,
          0.43 + (j % 2) * 0.13,
          0.67,
          j % 2 === 0 ? 'round' : 'flat',
        );
        if (level > 0 && street && j === 0)
          pane(out, W, site, level, u + 0.44, 0.56, 0.89, 1.06, 'round', true);
        if (level >= 2 && W.length > 6.3) pane(out, W, site, level, u - 0.59, 5.16, 0.26, 0.35);
      }
    }
  }
}

function raisedEntrance(out, site, F, level) {
  const G = site.grade;
  const F0 = wallFace(...site.front);
  const ring = outwardRing(site.outline);
  const notch = ring
    .map((a, i) => wallFace(a, ring[(i + 1) % ring.length]))
    .filter((w) => w.normal[1] > 0.86 && w.length > 2)
    .sort((a, b) => b.length - a.length)[0];
  const entry = notch ?? F0;
  pane(out, entry, site, level, entry.length * 0.53, 0.21, 1.55, 2.25, 'round', true);
  pane(out, entry, site, level, entry.length * 0.61, 4.14, 0.95, 1.99, 'round', true);
  if (level === 0) return;
  const [doorU, doorDepth] = project(xz(entry.P(entry.length * 0.61, 0)), F);
  const end = doorU + 0.63,
    start = end + 4.72,
    d0 = 0.55,
    d1 = 1.78,
    t = 14;
  const y0 = G + 0.27,
    y1 = G + 4.12;
  for (let i = 0; i < t; i++) {
    const a = start + ((end - start) * i) / t,
      b = start + ((end - start) * (i + 1)) / t;
    const y = y0 + ((y1 - y0) * (i + 1)) / t;
    fbox(out, 'metal', F, b, a + 0.024, y - 0.075, y, d0, d1, C.metal);
  }
  fbox(out, 'metal', F, end - 1.22, end + 0.03, y1 - 0.14, y1, doorDepth - 0.045, d1, C.metal);
  const handrail = (u, y, d) => F.P(u, y + 0.92, d);
  for (const d of [d0 + 0.037, d1 - 0.037]) {
    beam(out, 'metal', F.P(start, y0 - 0.19, d), F.P(end, y1 - 0.196, d), 0.12, 0.105, C.metal);
    beam(out, 'metal', handrail(start, y0, d), handrail(end, y1, d), 0.06, 0.06, C.metal);
    beam(out, 'metal', handrail(end, y1, d), handrail(end - 1.21, y1, d), 0.06, 0.06, C.metal);
    const sections = level > 1 ? 8 : 4;
    for (let i = 0; i <= sections; i++) {
      const u = start + ((end - start) * i) / sections,
        y = y0 + ((y1 - y0) * i) / sections;
      beam(out, 'metal', F.P(u, y, d), handrail(u, y, d), 0.046, 0.048, C.metal);
    }
  }
}

function roofWindows(out, site, F, level) {
  if (level < 1) return;
  const [min, max] = site.roof.span;
  for (const side of [-1, 1]) {
    const u = site.roof.center + side * (max[0] - min[0]) * 0.281;
    for (const d of [-5.25, -8.96, -12.32]) {
      const rect = (half, along) => [
        [u - half, d - along],
        [u + half, d - along],
        [u + half, d + along],
        [u - half, d + along],
      ];
      const lift = ([a, b], offset) => {
        const [x, , z] = F.P(a, 0, b);
        return [x, roofAt(site, F, [x, z]) + offset, z];
      };
      const dark = rect(0.44, 0.49)
        .map((p) => lift(p, 0.081))
        .reverse();
      const pale = rect(0.52, 0.58)
        .map((p) => lift(p, 0.05))
        .reverse();
      quad4(out, 'metal', ...pale, C.metal);
      quad4(out, 'glass', ...dark, C.glass);
    }
  }
}

function terraceAccess(out, site, F, level) {
  if (level < 2) return;
  const G = site.grade;
  const p = (u, d, y) => F.P(u, G + y, d);
  const left = 10.69,
    right = 12.24,
    a = -10.61,
    b = -5.22,
    y = 1.86,
    shoulder = 3.77,
    crest = 4.72;
  fbox(out, 'base', F, left, right, G - 0.67, G + y + 0.07, a, b, C.base);
  quad4(
    out,
    'glass',
    p(right, b, y),
    p(right, a, y),
    p(right, a, shoulder),
    p(right, b, shoulder),
    C.glass,
  );
  quad4(
    out,
    'metal',
    p(left, a, crest),
    p(left, b, crest),
    p(right, b, shoulder),
    p(right, a, shoulder),
    C.metal,
  );
  for (const d of [a, b]) {
    const rim = [p(left, d, y), p(right, d, y), p(right, d, shoulder), p(left, d, crest)];
    quad4(out, 'glass', ...(d === b ? rim : rim.reverse()), C.glass);
  }
  for (let i = 0; i <= 7; i++) {
    const d = a + ((b - a) * i) / 7;
    beam(
      out,
      'metal',
      p(right + 0.025, d, y),
      p(right + 0.025, d, shoulder),
      0.039,
      0.049,
      C.metal,
    );
  }
  beam(out, 'metal', p(right + 0.028, a, y), p(right + 0.028, b, y), 0.051, 0.048, C.metal);
  beam(
    out,
    'metal',
    p(right + 0.029, a, shoulder),
    p(right + 0.029, b, shoulder),
    0.051,
    0.048,
    C.metal,
  );
}

function merchantSign(out, site, level) {
  if (level < 2) return;
  const ring = outwardRing(site.outline);
  const candidate = ring
    .map((p, i) => wallFace(p, ring[(i + 1) % ring.length]))
    .filter((w) => w.normal[0] > 0.56 && w.length > 3.6)
    .sort((a, b) => b.length - a.length)[0];
  if (!candidate) return;
  const letters = [
    [
      [0, 0, 0, 5],
      [0, 5, 2, 5],
      [2, 5, 2, 3],
      [0, 3, 2, 3],
      [2, 3, 2, 0],
      [0, 0, 2, 0],
    ],
    [
      [0, 0, 1, 5],
      [1, 5, 2, 0],
      [0.4, 2.1, 1.6, 2.1],
    ],
    [
      [2, 5, 0, 5],
      [0, 5, 0, 2.5],
      [0, 2.5, 2, 2.5],
      [2, 2.5, 2, 0],
      [2, 0, 0, 0],
      [0.2, 6.2, 1, 5.7],
      [1, 5.7, 1.8, 6.2],
    ],
    [
      [0, 5, 2, 5],
      [1, 5, 1, 0],
    ],
    [
      [0, 0, 1, 5],
      [1, 5, 2, 0],
      [0.4, 2.1, 1.6, 2.1],
    ],
  ];
  const P = (x, y) =>
    candidate.P(candidate.length * 0.32 + x * 0.075, site.grade + 4.78 + y * 0.075, 0.082);
  for (const [i, letter] of letters.entries())
    for (const [a, b, c, d] of letter)
      beam(out, 'metal', P(i * 3.19 + a, b), P(i * 3.19 + c, d), 0.029, 0.029, C.dark);
}

export function buildBastion(sink, site, level) {
  const out = withFootprintCaps(sink),
    F = facade(site.frame.origin, site.frame.axis);
  shell(out, site, F, level);
  slits(out, site, F, level);
  if (site.kind === 'powder') {
    raisedEntrance(out, site, F, level);
    roofWindows(out, site, F, level);
    terraceAccess(out, site, F, level);
  } else {
    merchantSign(out, site, level);
  }
}
