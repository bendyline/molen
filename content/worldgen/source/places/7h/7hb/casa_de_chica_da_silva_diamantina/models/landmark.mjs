import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.89 },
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
const ivory = rgb('e7e3d5');
const rubble = rgb('898276');
const green = rgb('4c5e50');
const ochre = rgb('bf9556');
const buff = rgb('bda98e');
const clay = rgb('8f7961');
const iron = rgb('444c43');
const shade = rgb('3e3931');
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
function trimOpening(out, f, { a, b, y, top, type }, tier) {
  const width = type === 'gallery' ? 0.118 : 0.087;
  const color = type === 'gallery' ? tone(green, 0.052) : green;
  if (tier === 0) {
    panel(out, 'wood', f, a - width, a, y - 0.031, top + 0.064, 0.039, color);
    panel(out, 'wood', f, b, b + width, y - 0.031, top + 0.064, 0.039, color);
    panel(out, 'wood', f, a - width, b + width, top, top + 0.102, 0.044, color);
  } else {
    for (const x of [a - width, b])
      fbox(out, 'wood', f, x, x + width, y - 0.041, top + 0.082, -0.02, 0.054, color);
    fbox(
      out,
      'wood',
      f,
      a - width - 0.038,
      b + width + 0.038,
      top - 0.025,
      top + 0.111,
      -0.042,
      0.077,
      color,
      { bottom: true },
    );
  }
}
function shutters(out, f, o, d, tier) {
  const { a, b, y, top, type } = o,
    w = b - a;
  const h = top - y,
    dark = type === 'lower',
    col = dark ? tone(green, -0.073) : ochre;
  panel(out, 'wood', f, a, b, y, top, d, col);
  panel(
    out,
    'wood',
    f,
    a + w * 0.487,
    a + w * 0.512,
    y + 0.02,
    top - 0.023,
    d + 0.006,
    tone(col, -0.098),
  );
  if (type === 'glazed' || dark) {
    const rows = dark ? 3 : 4;
    const y0 = dark ? y + h * 0.178 : y + h * 0.44,
      y1 = top - 0.21;
    for (const leaf of [0, 1]) {
      const l = a + w * (0.057 + leaf * 0.5),
        r = a + w * (0.442 + leaf * 0.5);
      panel(out, 'recess', f, l, r, y0, y1, d + 0.009, dark ? shade : tone(shade, 0.033));
      panel(out, 'wood', f, (l + r) * 0.5 - 0.014, (l + r) * 0.5 + 0.014, y0, y1, d + 0.016, col);
      for (let i = 1; i < rows; i++) {
        const h = y0 + ((y1 - y0) * i) / rows;
        panel(out, 'wood', f, l, r, h - 0.016, h + 0.016, d + 0.017, col);
      }
    }
  }
  if (tier > 1) {
    for (const leaf of [0, 1]) {
      const x = a + (leaf * 0.5 + 0.071) * w;
      const inset = dark ? 0.17 : 0.198;
      panel(out, 'wood', f, x, x + 0.027, y + 0.109, y + h * 0.331, d + 0.015, tone(col, -0.083));
      panel(
        out,
        'wood',
        f,
        x,
        x + w * 0.357,
        y + inset,
        y + inset + 0.027,
        d + 0.016,
        tone(col, -0.094),
      );
    }
  }
  if (type === 'door' && tier > 1) {
    for (const x of [a + w * 0.45, a + w * 0.55])
      fbox(
        out,
        'metal',
        f,
        x - 0.021,
        x + 0.021,
        y + 1.214,
        y + 1.301,
        d + 0.004,
        d + 0.031,
        iron,
        { bottom: true },
      );
  }
}
function balcony(out, f, o, tier) {
  const { a, b, y } = o,
    side = 0.061,
    far = 0.582;
  const l = a - 0.019,
    r = b + 0.019;
  if (tier === 0) {
    panel(out, 'trim', f, l - 0.052, r + 0.053, y - 0.13, y + 0.021, far, pale);
    for (const h of [y + 0.169, y + 0.993])
      panel(out, 'metal', f, l, r, h, h + 0.05, far + 0.019, iron);
  } else {
    fbox(out, 'trim', f, l - 0.052, r + 0.053, y - 0.141, y + 0.032, -0.095, far + 0.038, pale, {
      bottom: true,
    });
    for (const h of [y + 0.131, y + 0.995]) {
      fbox(out, 'metal', f, l, r, h, h + 0.049, far - 0.026, far + 0.019, iron, { bottom: true });
      for (const x of [l, r])
        fbox(out, 'metal', f, x - 0.026, x + 0.027, h, h + 0.049, side, far, iron, {
          bottom: true,
        });
    }
  }
  const count = tier > 1 ? 10 : tier === 1 ? 8 : 5;
  for (let k = 0; k <= count; k++) {
    const x = l + ((r - l) * k) / count,
      w = k === 0 || k === count ? 0.044 : 0.025;
    if (tier < 2) panel(out, 'metal', f, x - w, x + w, y + 0.11, y + 1.065, far + 0.005, iron);
    else fbox(out, 'metal', f, x - w, x + w, y + 0.082, y + 1.055, far - 0.021, far + 0.014, iron);
  }
  if (tier > 1)
    for (const x of [l, r])
      for (const d of [0.184, 0.356])
        fbox(
          out,
          'metal',
          f,
          x - 0.022,
          x + 0.022,
          y + 0.101,
          y + 1.033,
          d - 0.021,
          d + 0.021,
          iron,
        );
}
function decoratedOpening(out, f, o, tier) {
  const { a, b, y, top, type } = o;
  const d = type === 'gallery' ? -1.526 : type === 'door' ? -0.36 : -0.287;
  reveal(out, f, a, b, y, top, d, type === 'gallery' ? tone(pale, -0.137) : pale);
  trimOpening(out, f, o, tier);
  if (type === 'gallery') {
    panel(out, 'recess', f, a, b, y, top, d, shade);
    if (tier > 0) {
      for (let i = 1; i < 5; i++) {
        const x = a + ((b - a) * i) / 5;
        panel(
          out,
          'wood',
          f,
          x - 0.031,
          x + 0.031,
          y + 0.03,
          top - 0.093,
          d + 0.042,
          tone(green, -0.079),
        );
      }
      for (const x of [a + 0.043, b - 0.107])
        fbox(
          out,
          'wood',
          f,
          x,
          x + 0.071,
          y + 0.063,
          top - 0.055,
          d + 0.092,
          -0.101,
          tone(ochre, -0.079),
        );
    }
  } else shutters(out, f, o, d, tier);
  if (type === 'gallery' || type === 'upper' || type === 'glazed') balcony(out, f, o, tier);
  if (type === 'lower' && tier > 0)
    fbox(
      out,
      'wood',
      f,
      a - 0.104,
      b + 0.104,
      y - 0.089,
      y + 0.013,
      -0.029,
      0.106,
      tone(green, -0.039),
      { bottom: true },
    );
}
function frontWall(out, f, tier) {
  const { portal, upper, lower, wallTop, stoneCourse } = shape;
  const x0 = shape.outline[5][0];
  const aperture = (u, o, type) => {
    const x = x0 - u;
    return { a: x - o.width * 0.5, b: x + o.width * 0.5, y: o.sill, top: o.sill + o.height, type };
  };
  const apertures = [
    aperture(portal.u, portal, 'door'),
    ...upper.centers.map((u, i) =>
      aperture(u, upper, i === 0 ? 'upper' : i === 4 ? 'gallery' : 'glazed'),
    ),
    ...lower.centers.map((u) => aperture(u, lower, 'lower')),
  ].sort((a, b) => a.a - b.a);
  const beds = [...new Set([stoneCourse, wallTop, ...apertures.flatMap((o) => [o.y, o.top])])].sort(
    (a, b) => a - b,
  );
  for (let i = 0; i < beds.length - 1; i++) {
    const y = beds[i],
      h = beds[i + 1],
      center = (y + h) * 0.5;
    let from = 0;
    for (const o of apertures.filter((o) => o.y < center && o.top > center)) {
      panel(out, 'lime', f, from, o.a, y, h, 0, ivory);
      from = o.b;
    }
    panel(out, 'lime', f, from, f.length, y, h, 0, ivory);
  }
  for (const o of apertures) decoratedOpening(out, f, o, tier);
  const hinge = x0 - 9.672;
  for (const x of [0.021, hinge, f.length - 0.191]) {
    const end = x + 0.156;
    if (tier === 0) panel(out, 'wood', f, x, end, stoneCourse, wallTop, 0.046, green);
    else fbox(out, 'wood', f, x, end, stoneCourse - 0.081, wallTop + 0.031, -0.016, 0.057, green);
  }
  if (tier > 1)
    panel(out, 'recess', f, x0 - 11.822, x0 - 11.391, 3.474, 3.624, 0.044, tone(shade, 0.06));
}
const eaveBands = [
  { lo: 8.218, hi: 8.375, d: 0.125, color: ochre },
  { lo: 8.375, hi: 8.592, d: 0.247, color: green },
  { lo: 8.592, hi: 8.838, d: 0.369, color: tone(green, -0.078) },
  { lo: 8.838, hi: 9.042, d: 0.503, color: tone(pale, -0.127) },
  { lo: 9.042, hi: 9.207, d: 0.699, color: tone(pale, -0.084) },
];
function walls(out, tier) {
  const q = shape.outline.slice(0, 6);
  for (const [i, a] of q.entries()) {
    const j = (i + 1) % q.length,
      f = F(a, q[j]);
    const y = shape.stoneCourse,
      z0 = Math.min(shape.ground[i] - 0.501, y - 0.226),
      z1 = Math.min(shape.ground[j] - 0.501, y - 0.226);
    quad4(out, 'stone', f.P(0, z0), f.P(f.length, z1), f.P(f.length, y), f.P(0, y), rubble);
    if (i === 5) frontWall(out, f, tier);
    else {
      panel(out, 'lime', f, 0, f.length, y, shape.wallTop, 0, ivory);
      if (tier > 0) {
        const count = i === 2 ? 0 : Math.max(1, Math.round(f.length / 6.1));
        for (let k = 0; k < count; k++) {
          const x = (f.length * (k + 0.5)) / count,
            w = 0.63,
            lo = 4.538,
            hi = 6.792;
          panel(out, 'wood', f, x - w, x + w, lo, hi, 0.029, tone(green, -0.025));
          fbox(
            out,
            'wood',
            f,
            x - w - 0.086,
            x + w + 0.089,
            hi - 0.049,
            hi + 0.112,
            -0.011,
            0.087,
            green,
            { bottom: true },
          );
          if (tier > 1)
            panel(
              out,
              'wood',
              f,
              x - 0.024,
              x + 0.024,
              lo + 0.043,
              hi - 0.034,
              0.037,
              tone(green, 0.072),
            );
        }
      }
    }
    for (const band of eaveBands) {
      if (tier === 0 && band.d < 0.25) continue;
      fbox(out, 'wood', f, 0, f.length, band.lo, band.hi, -0.037, band.d, band.color, {
        bottom: true,
      });
    }
    if (tier > 1) {
      const count = Math.round(f.length / (tier > 2 ? 0.37 : 0.59));
      for (let k = 0; k < count; k++) {
        const x = (f.length * (k + 0.5)) / count;
        fbox(
          out,
          'wood',
          f,
          x - 0.041,
          x + 0.042,
          8.852,
          9.117,
          0.284,
          0.792,
          tone(pale, ((k % 4) - 2) * 0.035),
          { bottom: true },
        );
      }
    }
  }
  const { u, from, out: v, base, top, width } = shape.step;
  block(out, 'trim', u - width * 0.5, u + width * 0.5, from, v, base, top, tone(pale, -0.121));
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
    beam(out, 'tile', P(...p), P(...q), 0.091, 0.07, tone(clay, 0.051));
  }
  const course = tier > 2 ? 0.272 : 0.366;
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
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  walls(out, tier);
  mainRoof(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
