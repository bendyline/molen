import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.87 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const {
  axis,
  front,
  shape: { shell, nave, sideRoof, windows, door, bell },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const limestone = rgb('aea089'),
  ashlar = rgb('baab92'),
  wash = rgb('938571'),
  clay = rgb('a65c43'),
  ridge = rgb('91503d'),
  iron = rgb('4b4540'),
  bronze = rgb('76604a'),
  timber = rgb('584331'),
  dark = rgb('3c382e');
const tint = (c, n) => c.map((x) => Math.max(0, Math.min(1, x + n)));
const rect = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const block = (out, slot, l, r, b, f, y0, y1, col, opts) =>
  extrude(out, slot, outwardRing(rect(l, r, b, f).map(X)), y0, y1, col, opts);
const q = (out, slot, p, c) => quad4(out, slot, ...p.map((a) => P(...a)), c);
const t = (out, slot, p, c) => tri(out, slot, ...p.map((a) => P(...a)), c);
const pane = (out, slot, f, x0, x1, y0, y1, d, c) =>
  quad4(out, slot, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);
const rY = (r, dx) => r * Math.sqrt(Math.max(0, 1 - (dx / r) * (dx / r)));

function archCourse(out, f, c, r, s, d, slot, col, tier, w = 0.147) {
  const n = [5, 8, 12, 17][tier];
  const point = (a, x) => f.P(c + (r + x) * Math.cos(a), s + (r + x) * Math.sin(a), d);
  for (let i = 1; i <= n; i++) {
    const sep = tier > 1 ? 0.007 : 0,
      a = (Math.PI * (i - 1)) / n + sep,
      b = (Math.PI * i) / n - sep;
    const color = tint(col, (((i * 7 + 4) % 13) - 6) * 0.009);
    quad4(out, slot, point(b, 0), point(a, 0), point(a, w), point(b, w), color);
  }
}
function arcade(out, f, bays, min, max, depth, tier, backOpen) {
  const sections = bays.flatMap((v) => [v.x - v.r, v.x + v.r]);
  const vertices = [0, ...sections, f.length];
  for (let i = 0; i < vertices.length - 1; i++) {
    const a = vertices[i],
      b = vertices[i + 1];
    if (i % 2 === 0) {
      fbox(out, 'rubble', f, a, b, min, max, -depth, 0, limestone);
      continue;
    }
    const { x, r, spring: s, sill } = bays[Math.floor(i / 2)],
      n = [5, 8, 12, 16][tier];
    if (sill > min) fbox(out, 'rubble', f, a, b, min, sill, -depth, 0, limestone);
    for (let j = 0; j < n; j++) {
      const k = a + ((b - a) * j) / n,
        l = a + ((b - a) * (j + 1)) / n;
      const u = rY(r, k - x) + s,
        v = rY(r, l - x) + s;
      quad4(out, 'rubble', f.P(k, u), f.P(l, v), f.P(l, max), f.P(k, max), limestone);
      quad4(
        out,
        'stone',
        f.P(l, v),
        f.P(k, u),
        f.P(k, u, -depth),
        f.P(l, v, -depth),
        tint(ashlar, -0.097),
      );
      if (backOpen)
        quad4(
          out,
          'rubble',
          f.P(l, v, -depth),
          f.P(k, u, -depth),
          f.P(k, max, -depth),
          f.P(l, max, -depth),
          tint(limestone, -0.039),
        );
    }
    if (tier > 0) archCourse(out, f, x, r, s, 0.071, 'stone', ashlar, tier);
    if (backOpen) continue;
    const d = -depth + 0.024,
      color = sill < s - 0.1 ? timber : dark,
      slot = sill < s - 0.1 ? 'wood' : 'recess';
    if (sill < s) pane(out, slot, f, a, b, sill, s, d, color);
    for (let j = 0; j < n; j++) {
      const k = a + ((b - a) * j) / n,
        l = a + ((b - a) * (j + 1)) / n;
      tri(out, slot, f.P(x, s, d), f.P(l, s + rY(r, l - x), d), f.P(k, s + rY(r, k - x), d), color);
    }
    if (tier > 0 && sill === s) {
      for (const p of [-0.81, -0.547, -0.271, 0, 0.271, 0.547, 0.81]) {
        const k = x + p * r;
        beam(
          out,
          'metal',
          f.P(k, s + 0.02, -0.074),
          f.P(k, s + rY(r, k - x) - 0.028, -0.074),
          0.023,
          0.021,
          iron,
        );
      }
      const y = s + r * 0.41,
        w = r * Math.sqrt(1 - 0.41 * 0.41) - 0.025;
      beam(out, 'metal', f.P(x - w, y, -0.058), f.P(x + w, y, -0.058), 0.038, 0.026, iron);
    }
    if (tier > 1 && sill < s - 0.1) {
      for (const y of [sill + 0.619, sill + 1.389])
        pane(out, 'stone', f, a + 0.124, b - 0.124, y, y + 0.027, d + 0.019, tint(timber, 0.059));
      const u = x + 0.24;
      beam(
        out,
        'metal',
        f.P(u, sill + 0.943, d + 0.029),
        f.P(u, sill + 1.064, d + 0.029),
        0.039,
        0.036,
        iron,
      );
    }
  }
}

function churchBody(out, tier) {
  const { left: l, right: r, front: f, rear: e, base, sill, shoulder } = shell;
  block(out, 'stone', l, r, e, f, base, sill, wash);
  block(out, 'rubble', nave.left, r, e, f, sill, nave.eave, limestone, { top: false });
  const side = F([l, f], [l, e]),
    cx = (v) => f - v;
  const openings = [
    ...windows.map((w) => ({ x: cx(w.center), r: w.r, spring: w.spring, sill: w.bottom })),
    { x: cx(door.center), r: door.r, spring: door.spring, sill: door.sill },
  ].sort((a, b) => a.x - b.x);
  arcade(out, side, openings, sill, shoulder, 0.378, tier, false);
  const stripL = l,
    stripR = nave.left + 0.014;
  for (const [v, thickness] of [
    [e, 0.34],
    [f, 0.405],
  ]) {
    block(
      out,
      'rubble',
      stripL,
      stripR,
      v - (v > 0 ? thickness : 0),
      v + (v < 0 ? thickness : 0),
      sill,
      shoulder,
      limestone,
      { top: false },
    );
  }
  const { left: a, right: b, front: c, rear: d, low: k, high: m } = sideRoof;
  q(
    out,
    'roof',
    [
      [a - 0.158, k - 0.043, d - 0.169],
      [b + 0.097, m, d - 0.169],
      [b + 0.097, m, c + 0.184],
      [a - 0.158, k - 0.043, c + 0.184],
    ],
    clay,
  );
  for (const v of [c + 0.169, d - 0.162]) {
    const section = [
      [a - 0.156, k - 0.041, v],
      [a - 0.156, shoulder - 0.059, v],
      [b + 0.092, shoulder - 0.059, v],
      [b + 0.092, m, v],
    ];
    q(out, 'rubble', v > 0 ? section.reverse() : section, limestone);
    const masonryEnd = v > 0 ? nave.front - 0.042 : nave.rear + 0.046;
    block(
      out,
      'rubble',
      b - 0.102,
      b + 0.103,
      Math.min(masonryEnd, v),
      Math.max(masonryEnd, v),
      shoulder - 0.071,
      m,
      limestone,
    );
  }
  gableRoof(
    out,
    'roof',
    X([(nave.left + nave.right) * 0.5, nave.rear]),
    X([(nave.left + nave.right) * 0.5, nave.front]),
    nave.right - nave.left,
    nave.eave,
    nave.ridge,
    tint(clay, -0.035),
    { overhang: 0.177, endSlot: 'rubble', endColor: limestone },
  );
  const back = F([nave.left, nave.rear], [nave.right, nave.rear]),
    middle = back.length * 0.48;
  const bottom = 0.392,
    spring = 2.213,
    radius = 0.723;
  pane(
    out,
    'stone',
    back,
    middle - radius,
    middle + radius,
    bottom,
    spring,
    0.016,
    tint(limestone, -0.091),
  );
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 12,
      b = ((i + 1) * Math.PI) / 12;
    tri(
      out,
      'stone',
      back.P(middle, spring, 0.016),
      back.P(middle + radius * Math.cos(a), spring + radius * Math.sin(a), 0.016),
      back.P(middle + radius * Math.cos(b), spring + radius * Math.sin(b), 0.016),
      tint(limestone, -0.091),
    );
  }
  if (tier > 0) {
    archCourse(out, back, middle, radius, spring, 0.114, 'stone', ashlar, tier, 0.219);
    for (const x of [middle - radius - 0.218, middle + radius])
      fbox(out, 'stone', back, x, x + 0.219, bottom, spring, -0.007, 0.112, ashlar);
  }
  const dv = door.center;
  block(
    out,
    'stone',
    l - 0.496,
    l - 0.256,
    dv - 0.701,
    dv + 0.706,
    sill - 0.563,
    sill - 0.245,
    ashlar,
  );
  block(
    out,
    'stone',
    l - 0.288,
    l + 0.102,
    dv - 0.64,
    dv + 0.641,
    sill - 0.353,
    sill - 0.071,
    ashlar,
  );
  if (tier > 0) {
    for (const x of [nave.left, nave.right]) {
      const roofEnd = nave.rear - 0.177;
      beam(
        out,
        'roof',
        P(x, nave.eave + 0.012, roofEnd),
        P((nave.left + nave.right) * 0.5, nave.ridge + 0.02, roofEnd),
        0.105,
        0.092,
        ridge,
      );
    }
  }
}

function belfry(out, tier) {
  const b = bell;
  for (const [a, z] of [
    [
      [b.right, b.front],
      [b.left, b.front],
    ],
    [
      [b.left, b.rear],
      [b.right, b.rear],
    ],
  ]) {
    const f = F(a, z);
    const west = a[0] > z[0];
    const p = b.aperture
      .map((u) => ({ x: west ? b.right - u : u - b.left, r: b.r, spring: b.spring, sill: b.sill }))
      .sort((a, b) => a.x - b.x);
    arcade(out, f, p, b.base, b.head, (b.front - b.rear) * 0.504, tier, true);
  }
  gableRoof(
    out,
    'roof',
    X([(b.left + b.right) * 0.5, b.rear]),
    X([(b.left + b.right) * 0.5, b.front]),
    b.right - b.left,
    b.head,
    b.ridge,
    ridge,
    { overhang: 0.116, endSlot: 'rubble', endColor: limestone },
  );
  const pos = (b.front + b.rear) * 0.5;
  for (const u of b.aperture) {
    const center = X([u, pos]);
    const cu = b.spring - 0.241;
    lathe(
      out,
      'bronze',
      center,
      [
        [cu - 0.152, 0.207, 0.193],
        [cu - 0.12, 0.18, 0.173],
        [cu + 0.044, 0.142, 0.138],
        [cu + 0.217, 0.091, 0.087],
      ],
      tier > 1 ? 14 : 8,
      bronze,
      { capTop: true, capBottom: false },
    );
    beam(out, 'metal', P(u, cu + 0.183, pos), P(u, cu + 0.425, pos), 0.035, 0.036, iron);
    if (tier > 1)
      beam(out, 'bronze', P(u, cu - 0.204, pos), P(u, cu - 0.061, pos), 0.042, 0.049, bronze);
  }
  const u = (b.left + b.right) * 0.5,
    y = b.ridge;
  beam(out, 'metal', P(u, y - 0.028, pos), P(u, y + 0.398, pos), 0.029, 0.028, iron);
  beam(
    out,
    'metal',
    P(u - 0.136, y + 0.263, pos),
    P(u + 0.136, y + 0.263, pos),
    0.026,
    0.029,
    iron,
  );
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  churchBody(out, tier);
  belfry(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
