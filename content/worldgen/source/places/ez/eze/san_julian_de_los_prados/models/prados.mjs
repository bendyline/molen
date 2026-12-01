import { ShapeUtils, Vector2 } from 'three';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './prados-fit.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.57, metallic: 0.35 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const limestone = rgb('b1a084'),
  trim = rgb('bdab8b'),
  brick = rgb('b48062');
const tile = rgb('9b6049'),
  shadow = rgb('413933'),
  bronze = rgb('74614b');
const xz = (u, v) => site.east.map((value, i) => value * u + site.south[i] * v);
const face = (p, q) => wallFace(xz(...p), xz(...q));
const eave = 8.6,
  naveCenter = 1.49,
  naveWidth = 8.14;

function arch(u, y, spring, radius, rise, lod) {
  return [
    [u - radius, y],
    ...roundArch(radius, [3, 6, 10, 14][lod]).map(([x, h]) => [
      u + x,
      spring + (h * rise) / radius,
    ]),
    [u + radius, y],
  ];
}
function rect(u, y, w, h) {
  return [
    [u - w / 2, y],
    [u - w / 2, y + h],
    [u + w / 2, y + h],
    [u + w / 2, y],
  ];
}
function outlinePanel(out, F, edge, holes, slot = 'wall', color = limestone) {
  const points = edge.concat(holes.flat());
  const vec = ([a, b]) => new Vector2(a, b);
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    edge.map(vec),
    holes.map((r) => r.map(vec)),
  )) {
    const [p, q, r] = [points[a], points[b], points[c]];
    const forward = (q[0] - p[0]) * (r[1] - p[1]) > (r[0] - p[0]) * (q[1] - p[1]);
    tri(out, slot, F.P(...p), F.P(...(forward ? q : r)), F.P(...(forward ? r : q)), color);
  }
}
function wall(out, F, bottom, top, holes = []) {
  outlinePanel(
    out,
    F,
    [
      [0, bottom],
      [F.length, bottom],
      [F.length, top],
      [0, top],
    ],
    holes,
  );
}
function gable(out, F, eave, ridge, holes = []) {
  outlinePanel(
    out,
    F,
    [
      [0, eave],
      [F.length, eave],
      [F.length / 2, ridge],
    ],
    holes,
  );
}
function reveal(out, F, ring, depth, { back = true, slot = 'shade', color = shadow } = {}) {
  const mid = ring.reduce(([x, y], [u, v]) => [x + u / ring.length, y + v / ring.length], [0, 0]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    quad4(out, 'ashlar', F.P(...a), F.P(...a, -depth), F.P(...b, -depth), F.P(...b), trim);
    if (back) tri(out, slot, F.P(...b, -depth), F.P(...a, -depth), F.P(...mid, -depth), color);
  }
}
function voussoirs(out, F, ring, u, spring) {
  const crown = ring.slice(1, -1);
  const offset = ([x, y]) => [u + (x - u) * 1.16, spring + (y - spring) * 1.18];
  for (let i = 1; i < crown.length; i++) {
    const a = crown[i - 1],
      b = crown[i];
    quad4(
      out,
      'brick',
      F.P(...b, 0.043),
      F.P(...a, 0.043),
      F.P(...offset(a), 0.043),
      F.P(...offset(b), 0.043),
      brick,
    );
  }
}
function lattice(out, F, u, y, w, h, lod) {
  reveal(out, F, rect(u, y, w, h), 0.24);
  if (lod === 0) return;
  for (const x of [u - w / 2, u + w / 2])
    fbox(out, 'ashlar', F, x - 0.055, x + 0.055, y - 0.07, y + h + 0.07, 0, 0.063, trim);
  for (const h0 of [y, y + h])
    fbox(
      out,
      'ashlar',
      F,
      u - w / 2 - 0.053,
      u + w / 2 + 0.053,
      h0 - 0.047,
      h0 + 0.047,
      0,
      0.064,
      trim,
    );
  if (lod === 1) return;
  const left = u - w * 0.42,
    right = u + w * 0.42;
  for (let i = 0; i < 4; i++) {
    const y0 = y + (h * i) / 4,
      y1 = y + (h * (i + 1)) / 4;
    beam(out, 'ashlar', F.P(left, y0, -0.115), F.P(right, y1, -0.115), 0.03, 0.038, trim);
    beam(out, 'ashlar', F.P(right, y0, -0.114), F.P(left, y1, -0.114), 0.03, 0.038, trim);
  }
}
function buttress(out, F, u, bottom, top, width = 0.38, depth = 0.34) {
  fbox(out, 'ashlar', F, u - width * 0.5, u + width * 0.5, bottom, top, 0, depth, trim);
}
function roof(out, a, b, width, low, high, ends = [true, true]) {
  gableRoof(out, 'tile', xz(...a), xz(...b), width, low, high, tile, {
    overhang: 0.22,
    endSlot: 'wall',
    endColor: limestone,
    ends,
  });
}
function lean(out, u0, u1, inner, outer, high, low, side) {
  const P = (u, y, v) => {
    const [x, z] = xz(u, v);
    return [x, y, z];
  };
  const patch = [P(u0, low, outer), P(u1, low, outer), P(u1, high, inner), P(u0, high, inner)];
  quad4(out, 'tile', ...(side === 1 ? patch : patch.toReversed()), tile);
  const underside = patch.map(([x, y, z]) => [x, y - 0.06, z]);
  quad4(out, 'tile', ...(side === 1 ? underside.toReversed() : underside), tile);
}
function porch(out, lod) {
  const u0 = -16.54,
    u1 = -12.01,
    n = -1.23,
    s = 4.26,
    mid = (n + s) / 2;
  const front = face([u0, n], [u0, s]),
    center = front.length / 2;
  const opening = arch(center, 0.365, 2.84, 1.13, 1.1, lod);
  const rose = lod > 0 ? rect(center, 5.16, 0.34, 0.31) : null;
  wall(out, front, -0.72, 5.78, rose ? [opening, rose] : [opening]);
  reveal(out, front, opening, 0.49, { slot: 'timber', color: rgb('4d392b') });
  if (rose) reveal(out, front, rose, 0.19);
  if (lod > 0) voussoirs(out, front, opening, center, 2.84);
  if (lod > 1)
    for (const u of [-0.82, -0.61, -0.4, -0.2, 0, 0.2, 0.4, 0.61, 0.82])
      fbox(
        out,
        'timber',
        front,
        center + u - 0.018,
        center + u + 0.018,
        0.4,
        2.66,
        -0.47,
        -0.425,
        shadow,
      );
  wall(out, face([u1, n], [u0, n]), -0.72, 5.78);
  wall(out, face([u0, s], [u1, s]), -0.72, 5.78);
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'ashlar',
      front,
      center - 1.35,
      center + 1.35,
      -0.29,
      0.085 + i * 0.14,
      -0.508,
      1.06 - i * 0.3,
      trim,
    );
  roof(out, [u0, mid], [u1, mid], s - n, 5.78, 6.8);
}
function nave(out, lod) {
  const w = -12.01,
    t = 0.535,
    n = naveCenter - naveWidth / 2,
    s = naveCenter + naveWidth / 2;
  const west = face([w, n], [w, s]);
  wall(out, west, -0.72, eave);
  gable(out, west, eave, 9.93);
  roof(out, [w, naveCenter], [t, naveCenter], naveWidth, eave, 9.93, [false, false]);
  for (const [side, inside, outside] of [
    [-1, n, -6.245],
    [1, s, 9.15],
  ]) {
    const F = side === 1 ? face([w, inside], [t, inside]) : face([t, inside], [w, inside]);
    const lower = side === 1 ? face([w, outside], [t, outside]) : face([t, outside], [w, outside]);
    const nose = side === 1 ? face([w, inside], [w, outside]) : face([w, outside], [w, inside]);
    const clerestory =
      lod > 0 ? [0.2, 0.49, 0.78].map((p) => ({ u: F.length * p, y: 7.1, w: 0.54, h: 0.86 })) : [];
    wall(
      out,
      F,
      6.45,
      eave,
      clerestory.map((k) => rect(k.u, k.y, k.w, k.h)),
    );
    for (const k of clerestory) lattice(out, F, k.u, k.y, k.w, k.h, lod);
    const lights =
      lod > 0
        ? [0.27, 0.62, 0.87].map((p) => ({ u: lower.length * p, y: 2.62, w: 0.4, h: 0.82 }))
        : [];
    wall(
      out,
      lower,
      -0.71,
      4.98,
      lights.map((k) => rect(k.u, k.y, k.w, k.h)),
    );
    for (const k of lights) lattice(out, lower, k.u, k.y, k.w, k.h, lod);
    wall(out, nose, -0.7, 5.01);
    const edge =
      side === 1
        ? [
            [0, 5.01],
            [nose.length, 5.01],
            [0, 6.63],
          ]
        : [
            [0, 5.01],
            [nose.length, 5.01],
            [nose.length, 6.63],
          ];
    outlinePanel(out, nose, edge, []);
    lean(out, w - 0.2, t + 0.01, inside, outside + side * 0.2, 6.63, 4.91, side);
    for (const p of [0.38, 0.75]) buttress(out, lower, lower.length * p, -0.49, 3.16, 0.38, 0.28);
  }
}
function bell(out, F, u, lod) {
  const profile = [
    [10.71, 0.32],
    [10.79, 0.31],
    [10.87, 0.22],
    [11.21, 0.17],
    [11.36, 0.08],
  ];
  const segments = lod < 3 ? 8 : 12;
  const point = (i, y, r) => {
    const theta = (i * Math.PI * 2) / segments;
    return F.P(u + Math.cos(theta) * r, y, -0.335 + Math.sin(theta) * r * 0.74);
  };
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < segments; i++) {
      const [a, r] = profile[j - 1],
        [b, s] = profile[j];
      quad4(
        out,
        'bronze',
        point(i, a, r),
        point(i + 1, a, r),
        point(i + 1, b, s),
        point(i, b, s),
        bronze,
      );
    }
  fbox(out, 'bronze', F, u - 0.045, u + 0.045, 11.32, 11.48, -0.375, -0.295, bronze);
  fbox(out, 'timber', F, u - 0.39, u + 0.39, 11.45, 11.55, -0.48, -0.17, shadow);
}
function belfry(out, lod) {
  const at = -11.97,
    width = 2.87,
    n = naveCenter - width / 2,
    s = naveCenter + width / 2;
  const floor = 9.54,
    shoulder = 12.29,
    top = 12.66;
  const front = face([at, n], [at, s]),
    back = face([at + 0.66, s], [at + 0.66, n]);
  const sections = [0.78, 2.09].map((u) => arch(u, 10.29, 11.67, 0.45, 0.43, lod));
  for (const F of [front, back]) {
    wall(out, F, floor, shoulder, sections);
    gable(out, F, shoulder, top);
  }
  for (const cut of sections) reveal(out, front, cut, 0.66, { back: false });
  for (const F of [face([at + 0.66, n], [at, n]), face([at, s], [at + 0.66, s])])
    wall(out, F, floor, shoulder);
  roof(out, [at, naveCenter], [at + 0.66, naveCenter], width, shoulder, top, [false, false]);
  for (const u of [0.78, 2.09]) {
    fbox(out, 'ashlar', front, u - 0.18, u + 0.18, 11.99, 12.09, -0.2, 0.058, trim);
    if (lod > 0) bell(out, front, u, lod);
  }
  if (lod > 0) {
    fbox(
      out,
      'bronze',
      front,
      width * 0.5 - 0.037,
      width * 0.5 + 0.037,
      top,
      top + 0.47,
      -0.38,
      -0.31,
      shadow,
    );
    fbox(
      out,
      'bronze',
      front,
      width * 0.5 - 0.17,
      width * 0.5 + 0.17,
      top + 0.25,
      top + 0.32,
      -0.38,
      -0.31,
      shadow,
    );
  }
}
function transept(out, lod) {
  const w = 0.535,
    e = 6.08,
    n = -6.23,
    s = 9.15,
    u = (w + e) / 2;
  const height = 10.08,
    ridge = 11.68;
  for (const [tail, side] of [
    [n, -1],
    [s, 1],
  ]) {
    const F = side === 1 ? face([w, tail], [e, tail]) : face([e, tail], [w, tail]);
    const open = arch(F.length * 0.5, 6.14, 8.18, 0.67, 0.68, lod);
    wall(out, F, -1.11, height, [open]);
    reveal(out, F, open, 0.27);
    if (lod > 0) {
      voussoirs(out, F, open, F.length * 0.5, 8.18);
      for (let j = -3; j <= 3; j++)
        fbox(
          out,
          'ashlar',
          F,
          F.length * 0.5 + j * 0.155 - 0.032,
          F.length * 0.5 + j * 0.155 + 0.032,
          6.18,
          8.24,
          -0.16,
          -0.092,
          trim,
        );
    }
    buttress(out, F, 0.21, -0.8, height - 0.62, 0.47, 0.19);
    buttress(out, F, F.length - 0.21, -0.8, height - 0.62, 0.47, 0.19);
    const end = side === 1 ? 13.68 : -12.2;
    const annex = side === 1 ? face([w, end], [e, end]) : face([e, end], [w, end]);
    const low = 4.67;
    const door = lod > 0 ? [arch(annex.length * 0.5, 0.12, 1.95, 0.53, 0.51, lod)] : [];
    wall(out, annex, -0.72, low, door);
    for (const ring of door) reveal(out, annex, ring, 0.25, { slot: 'timber' });
    wall(out, side === 1 ? face([w, tail], [w, end]) : face([w, end], [w, tail]), -0.75, low);
    wall(out, side === 1 ? face([e, end], [e, tail]) : face([e, tail], [e, end]), -0.75, low);
    roof(out, [u, Math.min(end, tail)], [u, Math.max(end, tail)], e - w, low, 5.54);
  }
  wall(out, face([e, s], [e, n]), -1.06, height);
  wall(out, face([w, n], [w, s]), -1.06, height);
  roof(out, [u, n], [u, s], e - w, height, ridge);
}
function apse(out, lod) {
  const w = 6.08,
    e = 12.755,
    n = -5.47,
    s = 8.49,
    c = 1.49,
    a = 2.21;
  const east = face([e, s], [e, n]);
  const positions = [2.31, east.length / 2, east.length - 2.31];
  const windowY = 3.56;
  const central = face([e, c + a], [e, c - a]);
  for (const [side, edge, inner, windows] of [
    [-1, n, c - a, positions[2]],
    [1, s, c + a, positions[0]],
  ]) {
    const outerWall = side === 1 ? face([w, edge], [e, edge]) : face([e, edge], [w, edge]);
    const end = side === 1 ? face([e, edge], [e, inner]) : face([e, inner], [e, edge]);
    const peak = 6.83,
      low = 5.0,
      station = side === 1 ? windows : windows - (east.length - end.length);
    wall(out, outerWall, -1.33, low);
    wall(out, end, -1.33, low, [rect(station, windowY, 0.78, 1.24)]);
    const gableEdge =
      side === 1
        ? [
            [0, low],
            [end.length, low],
            [end.length, peak],
          ]
        : [
            [0, low],
            [end.length, low],
            [0, peak],
          ];
    outlinePanel(out, end, gableEdge, []);
    lattice(out, end, station, windowY, 0.78, 1.24, lod);
    lean(out, w, e + 0.2, inner, edge + side * 0.18, peak, 4.94, side);
  }
  const small = rect(central.length * 0.5, windowY, 0.91, 1.3);
  const triforium = [0.96, 2.21, 3.46].map((u, i) =>
    arch(u, 7.39, 8.13, i === 1 ? 0.44 : 0.37, i === 1 ? 0.49 : 0.38, lod),
  );
  wall(out, central, -1.33, 9.28, [small, ...triforium]);
  lattice(out, central, central.length * 0.5, windowY, 0.91, 1.3, lod);
  for (const opening of triforium) reveal(out, central, opening, 0.45);
  for (const p of [0.04, 0.96]) buttress(out, central, central.length * p, -0.75, 7.3, 0.43, 0.23);
  // The higher sanctuary bay projects through the two low side roofs.
  for (const [v, side] of [
    [c - a, -1],
    [c + a, 1],
  ]) {
    const F = side === 1 ? face([w, v], [e, v]) : face([e, v], [w, v]);
    wall(out, F, 6.78, 9.28);
  }
  roof(out, [w, c], [e, c], a * 2, 9.28, 10.38);
}
function build(out, lod) {
  extrude(out, 'wall', site.native.outline, -1.55, -0.73, limestone, { top: false });
  nave(out, lod);
  porch(out, lod);
  transept(out, lod);
  apse(out, lod);
  belfry(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
