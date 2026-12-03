import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const profile = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const ivory = rgb('e5e1d5');
const rubble = rgb('81736e');
const green = rgb('475b55');
const ochre = rgb('b68a4e');
const buff = rgb('bda98e');
const clay = rgb('a26951');
const iron = rgb('535147');
const shade = rgb('423b32');
const pale = rgb('d1c7ac');
const tone = (c, n) => c.map((v) => Math.max(0, Math.min(1, v + n)));
const block = (out, slot, u0, u1, v0, v1, y, h, c) =>
  extrude(out, slot, outwardRing(profile(u0, u1, v0, v1).map(X)), y, h, c);
function panel(out, slot, f, x0, x1, y0, y1, d, c) {
  quad4(out, slot, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);
}
function reveal(out, f, x0, x1, y0, y1, d, c) {
  quad4(out, 'trim', f.P(x0, y0, 0), f.P(x0, y0, d), f.P(x0, y1, d), f.P(x0, y1, 0), c);
  quad4(out, 'trim', f.P(x1, y0, d), f.P(x1, y0, 0), f.P(x1, y1, 0), f.P(x1, y1, d), c);
  quad4(out, 'trim', f.P(x0, y0, 0), f.P(x1, y0, 0), f.P(x1, y0, d), f.P(x0, y0, d), c);
  quad4(out, 'trim', f.P(x0, y1, d), f.P(x1, y1, d), f.P(x1, y1, 0), f.P(x0, y1, 0), c);
}
function opening(out, f, o, tier) {
  const { a, b, y, top, type } = o,
    lower = type === 'lower',
    door = type === 'door';
  const trim = lower && o.unpainted ? buff : green;
  const tintSlot = lower && o.unpainted ? 'trim' : 'wood';
  const w = door ? 0.131 : 0.078,
    d = door ? -0.273 : -0.207;
  const width = b - a;
  reveal(out, f, a, b, y, top, d, lower ? buff : pale);
  panel(out, lower ? 'shadow' : 'wood', f, a, b, y, top, d, lower ? shade : ochre);
  if (tier === 0) {
    for (const c of [a - w, b])
      panel(out, tintSlot, f, c, c + w, y - 0.025, top + 0.117, 0.038, trim);
    panel(out, tintSlot, f, a - w - 0.066, b + w + 0.066, top - 0.012, top + 0.184, 0.042, trim);
    panel(
      out,
      'trim',
      f,
      a - w - 0.042,
      b + w + 0.042,
      y - 0.083,
      y + 0.035,
      0.051,
      lower ? trim : pale,
    );
  } else {
    for (const c of [a - w, b])
      fbox(out, tintSlot, f, c, c + w, y - 0.025, top + 0.117, -0.005, 0.054, trim);
    fbox(
      out,
      tintSlot,
      f,
      a - w - 0.066,
      b + w + 0.066,
      top - 0.012,
      top + 0.184,
      -0.004,
      0.148,
      trim,
      { bottom: true },
    );
    fbox(
      out,
      'trim',
      f,
      a - w - 0.042,
      b + w + 0.042,
      y - 0.083,
      y + 0.035,
      -0.052,
      door ? 0.128 : 0.112,
      lower ? trim : pale,
    );
  }
  if (!lower) {
    panel(
      out,
      'wood',
      f,
      a + width * 0.484,
      a + width * 0.508,
      y + 0.018,
      top - 0.009,
      d + 0.003,
      tone(ochre, -0.118),
    );
    if (tier > 1) {
      const boards = tier > 2 ? 13 : 9;
      for (let i = 1; i < boards; i++) {
        const x = a + (width * i) / boards;
        panel(
          out,
          'wood',
          f,
          x,
          x + 0.013,
          y + 0.023,
          top - 0.021,
          d + 0.006,
          tone(ochre, (i % 2) * 0.083 - 0.042),
        );
      }
      if (door)
        for (const x of [a + width * 0.44, a + width * 0.55])
          fbox(
            out,
            'metal',
            f,
            x - 0.018,
            x + 0.018,
            y + 1.105,
            y + 1.187,
            d + 0.007,
            d + 0.034,
            iron,
            { bottom: true },
          );
    }
  }
  if (door) return;
  if (lower) {
    const rows = tier > 1 ? 6 : tier === 1 ? 4 : 2,
      columns = tier > 1 ? 6 : tier === 1 ? 4 : 2;
    for (let i = 1; i < columns; i++) {
      const x = a + (width * i) / columns;
      if (tier < 2) panel(out, 'metal', f, x - 0.027, x + 0.027, y, top, -0.114, iron);
      else
        fbox(out, 'metal', f, x - 0.024, x + 0.024, y + 0.019, top - 0.017, -0.142, -0.104, iron);
    }
    for (let i = 1; i < rows; i++) {
      const h = y + (i * (top - y)) / rows;
      if (tier < 2) panel(out, 'metal', f, a, b, h - 0.026, h + 0.026, -0.102, iron);
      else fbox(out, 'metal', f, a, b, h - 0.022, h + 0.022, -0.103, -0.062, iron);
    }
    return;
  }
  const rail = y + 0.649;
  if (tier === 0) panel(out, 'trim', f, a - 0.012, b + 0.018, rail, rail + 0.081, 0.044, pale);
  else
    fbox(out, 'trim', f, a - 0.012, b + 0.018, rail, rail + 0.081, -0.076, 0.057, pale, {
      bottom: true,
    });
  const spindleCount = tier > 1 ? 6 : tier === 1 ? 5 : 3;
  for (let i = 1; i <= spindleCount; i++) {
    const x = a + (width * i) / (spindleCount + 1);
    if (tier < 2) panel(out, 'lime', f, x - 0.042, x + 0.042, y + 0.045, rail, -0.007, ivory);
    else {
      fbox(out, 'lime', f, x - 0.032, x + 0.032, y + 0.05, rail, -0.033, 0.022, ivory);
      fbox(out, 'trim', f, x - 0.048, x + 0.048, y + 0.147, y + 0.28, -0.044, 0.032, pale);
      fbox(out, 'trim', f, x - 0.046, x + 0.046, y + 0.459, y + 0.531, -0.045, 0.031, pale);
    }
  }
}
function frontWall(out, f, tier) {
  const { portal, upper, lower, wallTop, stoneCourse } = shape;
  const { u } = portal,
    width = shape.outline[5][0];
  const open = (m, spec, type, unpainted = false) => {
    const x = width - m;
    return {
      a: x - spec.width * 0.5,
      b: x + spec.width * 0.5,
      y: spec.sill,
      top: spec.sill + spec.height,
      type,
      unpainted,
    };
  };
  const openings = [
    open(u, portal, 'door'),
    ...upper.offsets.map((dx) => open(u + dx, upper, 'upper')),
    ...lower.offsets.map((dx) => open(u + dx, lower, 'lower', dx > 0)),
  ].sort((a, b) => a.a - b.a);
  const heights = [
    ...new Set([stoneCourse, wallTop, ...openings.flatMap((o) => [o.y, o.top])]),
  ].sort((a, b) => a - b);
  for (let i = 0; i < heights.length - 1; i++) {
    const y = heights[i],
      h = heights[i + 1],
      center = (h + y) * 0.5;
    let x = 0;
    for (const o of openings.filter((o) => o.y < center && o.top > center)) {
      panel(out, 'lime', f, x, o.a, y, h, 0, ivory);
      x = o.b;
    }
    panel(out, 'lime', f, x, f.length, y, h, 0, ivory);
  }
  for (const o of openings) opening(out, f, o, tier);
  if (tier > 0) {
    const x = width - u,
      y = 5.312;
    const p = [
      [-0.233, 0.135],
      [-0.11, 0.244],
      [0.095, 0.244],
      [0.238, 0.14],
      [0.192, -0.193],
      [0.006, -0.283],
      [-0.186, -0.193],
    ];
    for (let i = 1; i < p.length - 1; i++)
      tri(
        out,
        'trim',
        f.P(x + p[0][0], y + p[0][1], 0.043),
        f.P(x + p[i + 1][0], y + p[i + 1][1], 0.043),
        f.P(x + p[i][0], y + p[i][1], 0.043),
        buff,
      );
  }
}
function walls(out, tier) {
  const q = shape.outline;
  for (let i = 0; i < q.length; i++) {
    const j = (i + 1) % q.length;
    const f = F(q[i], q[j]);
    const end = shape.stoneCourse;
    quad4(
      out,
      'stone',
      f.P(0, shape.ground[i] - 0.484),
      f.P(f.length, shape.ground[j] - 0.484),
      f.P(f.length, end),
      f.P(0, end),
      rubble,
    );
    if (i === 5) frontWall(out, f, tier);
    else {
      panel(out, 'lime', f, 0, f.length, end, shape.wallTop, 0, ivory);
      if (tier > 0 && (i === 0 || i === 1 || i === 3 || i === 4)) {
        const n = Math.round(f.length / 5.2);
        for (let a = 0; a < n; a++) {
          const x = (f.length * (a + 0.5)) / n,
            y = 4.553,
            w = 1.08;
          panel(out, 'wood', f, x - w / 2, x + w / 2, y, y + 1.802, 0.024, tone(ochre, -0.131));
          fbox(
            out,
            'wood',
            f,
            x - w / 2 - 0.107,
            x - w / 2,
            y - 0.024,
            y + 1.886,
            0.005,
            0.049,
            green,
          );
          fbox(
            out,
            'wood',
            f,
            x + w / 2,
            x + w / 2 + 0.107,
            y - 0.024,
            y + 1.886,
            0.005,
            0.049,
            green,
          );
          fbox(
            out,
            'wood',
            f,
            x - w / 2 - 0.129,
            x + w / 2 + 0.126,
            y + 1.8,
            y + 1.906,
            0.001,
            0.098,
            green,
          );
        }
      }
    }
    fbox(
      out,
      'wood',
      f,
      0,
      f.length,
      shape.wallTop - 0.215,
      shape.roof.base + 0.018,
      -0.021,
      0.159,
      tone(pale, -0.086),
      { bottom: true },
    );
    if (tier > 1) {
      const n = Math.round(f.length / 0.641);
      for (let k = 0; k < n; k++) {
        const x = (f.length * (k + 0.5)) / n;
        fbox(
          out,
          'wood',
          f,
          x - 0.061,
          x + 0.061,
          shape.wallTop - 0.288,
          shape.wallTop - 0.111,
          -0.002,
          0.298,
          tone(pale, -0.134),
          { bottom: true },
        );
      }
    }
  }
  const c = shape.portal.u;
  for (const { out: v, top } of shape.steps)
    block(out, 'stone', c - 1.445, c + 1.468, 6.956, v, -0.887, top, tone(rubble, -0.021));
}
function face(out, slot, pts, col) {
  const ring = pts.map(([u, y, v]) => P(u, y, v));
  const winding = ring.reduce((s, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return s + a[0] * b[2] - b[0] * a[2];
  }, 0);
  for (let i = 1; i < ring.length - 1; i++) {
    const [a, b] = winding < 0 ? [i, i + 1] : [i + 1, i];
    tri(out, slot, ring[0], ring[a], ring[b], col);
  }
}
function mainRoof(out, tier) {
  const {
    west: a,
    east: e,
    north: f,
    shortRear: r,
    longRear: s,
    notch: b,
    base: y,
    pitch,
  } = shape.roof;
  const hR = (f - r) * 0.5,
    hL = (f - s) * 0.5,
    mR = f - hR,
    mL = f - hL;
  const l = [a + hL, y + pitch * hL, mL],
    q = [b - hL, y + pitch * hL, mL],
    c = [b - hR, y + pitch * hR, mR],
    n = [e - hR, y + pitch * hR, mR];
  const A = [a, y, f],
    B = [a, y, s],
    D = [b, y, s],
    E = [b, y, r],
    G = [e, y, r],
    H = [e, y, f];
  const faces = [
    [A, H, n, c, q, l],
    [H, G, n],
    [G, E, c, n],
    [E, D, q, c],
    [D, B, l, q],
    [B, A, l],
  ];
  for (const [i, p] of faces.entries()) face(out, 'tile', p, tone(clay, (i % 3) * 0.029 - 0.018));
  for (const [u0, u1, v] of [
    [a, e, f],
    [a, b, s],
    [b, e, r],
  ]) {
    const f1 = v === f ? F([u1, v], [u0, v]) : F([u0, v], [u1, v]);
    fbox(out, 'tile', f1, 0, f1.length, y - 0.104, y + 0.028, -0.147, -0.001, tone(clay, -0.065), {
      bottom: true,
    });
  }
  if (tier < 2) return;
  const ridges = [
    [l, q],
    [q, c],
    [c, n],
    [l, A],
    [l, B],
    [q, D],
    [c, E],
    [n, G],
    [n, H],
  ];
  for (const [start, end] of ridges) {
    const p = start.map((v, i) => v + (i === 1 ? 0.054 : 0)),
      q = end.map((v, i) => v + (i === 1 ? 0.054 : 0));
    beam(out, 'tile', P(...p), P(...q), 0.121, 0.084, tone(clay, 0.057));
  }
  const course = tier > 2 ? 0.282 : 0.351;
  for (let i = 1; i <= Math.floor(hL / course); i++) {
    const d = i * course;
    if (d >= hL) break;
    const h = y + d * pitch + 0.015,
      v = f - d;
    const x0 = a + d,
      x1 = d < hR ? e - d : b - d;
    face(
      out,
      'tile',
      [
        [x0, h, v],
        [x1, h, v],
        [x1 - 0.047, h + 0.014, v - 0.047],
        [x0 + 0.047, h + 0.014, v - 0.047],
      ],
      tone(clay, ((i % 4) - 2) * 0.027),
    );
  }
}
function archWall(out, f, y0, y1, tier) {
  const m = f.length * 0.5,
    w = 0.36,
    spring = y0 + 0.817;
  const arch = roundArch(w, tier > 1 ? 8 : 4);
  for (const [j, [a, z]] of arch.entries()) {
    if (j === arch.length - 1) break;
    const [b, v] = arch[j + 1];
    quad4(
      out,
      'lime',
      f.P(m + a, spring + z),
      f.P(m + b, spring + v),
      f.P(m + b, y1),
      f.P(m + a, y1),
      ivory,
    );
    quad4(
      out,
      'trim',
      f.P(m + a, spring + z),
      f.P(m + b, spring + v),
      f.P(m + b, spring + v, -0.143),
      f.P(m + a, spring + z, -0.143),
      pale,
    );
  }
  fbox(out, 'lime', f, 0, m - w, y0, y1, -0.149, 0, ivory, { bottom: true });
  fbox(out, 'lime', f, m + w, f.length, y0, y1, -0.149, 0, ivory, { bottom: true });
  fbox(out, 'trim', f, 0, f.length, y1 - 0.082, y1 + 0.091, -0.172, 0.105, pale, { bottom: true });
}
function lantern(out, tier) {
  const { u, v, width, depth, base, top } = shape.lantern;
  const hx = width * 0.5,
    hz = depth * 0.5;
  const pts = [
    [u + hx, v + hz],
    [u - hx, v + hz],
    [u - hx, v - hz],
    [u + hx, v - hz],
  ];
  const floor = top - 1.702,
    eave = top - 0.239;
  block(out, 'lime', u - hx, u + hx, v - hz, v + hz, base, floor + 0.089, ivory);
  for (let i = 0; i < pts.length; i++)
    archWall(out, F(pts[i], pts[(i + 1) % pts.length]), floor, eave, tier);
  const a = u - hx - 0.184,
    b = u + hx + 0.184,
    c = v - hz - 0.176,
    d = v + hz + 0.176;
  const corners = [
    [a, eave + 0.081, c],
    [b, eave + 0.081, c],
    [b, eave + 0.081, d],
    [a, eave + 0.081, d],
  ];
  for (let i = 0; i < 4; i++)
    face(
      out,
      'tile',
      [corners[i], corners[(i + 1) % 4], [u, top + 0.217, v]],
      tone(clay, (i % 2) * 0.034),
    );
  if (tier > 0) {
    const bellPts = outwardRing(profile(u - 0.152, u + 0.152, v - 0.147, v + 0.147).map(X));
    extrude(out, 'metal', bellPts, floor + 0.384, floor + 0.64, tone(iron, 0.079));
    beam(out, 'metal', P(u, floor + 0.612, v), P(u, floor + 1.305, v), 0.035, 0.038, iron);
    beam(out, 'metal', P(u, top + 0.183, v), P(u, top + 0.973, v), 0.037, 0.037, iron);
    if (tier > 1)
      beam(
        out,
        'metal',
        P(u - 0.196, top + 0.864, v),
        P(u + 0.194, top + 0.864, v),
        0.027,
        0.027,
        iron,
      );
  }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  walls(out, tier);
  mainRoof(out, tier);
  lantern(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
