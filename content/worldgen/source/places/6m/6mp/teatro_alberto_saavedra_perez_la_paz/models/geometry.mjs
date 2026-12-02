/** Restored ochre municipal theatre, with brick Indaburo wall and public portals. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.67, metallic: 0.13 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
};
const ochre = rgb('d2c4aa');
const pale = rgb('e1d5ba');
const plasterDark = rgb('afa28a');
const masonry = rgb('87847a');
const brick = rgb('957266');
const brickDark = rgb('7e5c50');
const brickLight = rgb('a08070');
const roof = rgb('726e68');
const sky = rgb('5f655e');
const wood = rgb('665349');
const warmWood = rgb('816b57');
const recess = rgb('424842');
const yEave = 11.86;
const tau = 2 * Math.PI;
const point = ([x, z], y) => [x, y, z];

function panel(out, slot, F, l, r, a, b, d, color) {
  quad4(out, slot, F.P(l, a, d), F.P(r, a, d), F.P(r, b, d), F.P(l, b, d), color);
}
function faceNormal(a, b) {
  return wallFace(a, b).normal;
}
function cap(out, slot, r, high, color) {
  const indices = earcut(r.flat(), null, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => r[j]);
    const cross = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(cross) < 0.0001) continue;
    const [q, t] = cross > 0 ? [b, c] : [c, b];
    tri(out, slot, point(a, high(a)), point(q, high(q)), point(t, high(t)), color);
  }
}
function contour(out, slot, raw, lo, hi, col) {
  const r = outwardRing(raw);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, slot, point(a, lo), point(b, lo), point(b, hi), point(a, hi), col);
  }
  cap(out, slot, r, () => hi, col);
}
function clippedHalf(input, sign) {
  const x0 = 1.2;
  const r = [];
  for (let i = 0; i < input.length; i++) {
    const a = input[i],
      b = input[(i + 1) % input.length];
    const az = sign * (a[0] - x0),
      bz = sign * (b[0] - x0);
    if (az >= 0) r.push(a);
    if (az * bz < 0) r.push([x0, a[1] + ((b[1] - a[1]) * az) / (az - bz)]);
  }
  return r;
}
const roofY = ([x]) => yEave + 2.89 * Math.max(0, 1 - Math.abs((x - 1.2) / 19));
function shell(out, detail) {
  const exact = outwardRing(site.outline);
  const ridge = 1.2;
  const ring = exact.flatMap((a, i) => {
    const b = exact[(i + 1) % exact.length];
    if ((a[0] - ridge) * (b[0] - ridge) >= 0) return [a];
    return [a, [ridge, a[1] + ((b[1] - a[1]) * (ridge - a[0])) / (b[0] - a[0])]];
  });
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const [nx, nz] = faceNormal(a, b);
    const service = nx > 0.71 || nz < -0.8;
    const slot = service ? 'brick' : 'plaster';
    const tint = service ? (i % 2 ? brick : brickLight) : ochre;
    const base = (a[0] + b[0]) * 0.5 > 15 ? 3.9 : 0.15;
    quad4(
      out,
      'stone',
      point(a, site.foot),
      point(b, site.foot),
      point(b, base),
      point(a, base),
      masonry,
    );
    quad4(out, slot, point(a, base), point(b, base), point(b, yEave), point(a, yEave), tint);
    const aTip = point(a, roofY(a)),
      bTip = point(b, roofY(b));
    if (Math.min(roofY(a), roofY(b)) - yEave > 0.004)
      quad4(out, slot, point(a, yEave), point(b, yEave), bTip, aTip, tint);
    else {
      if (roofY(a) - yEave > 0.003) tri(out, slot, point(a, yEave), point(b, yEave), aTip, tint);
      if (roofY(b) - yEave > 0.003) tri(out, slot, point(a, yEave), point(b, yEave), bTip, tint);
    }
  }
  cap(out, 'roof', clippedHalf(ring, -1), roofY, roof);
  cap(
    out,
    'roof',
    clippedHalf(ring, 1),
    roofY,
    roof.map((x) => x * 0.93),
  );
  if (detail) {
    contour(
      out,
      'brick',
      [
        [-12, -19],
        [12, -19],
        [12, -15],
        [-12, -15],
      ],
      13.1,
      15.12,
      brickDark,
    );
    contour(
      out,
      'roof',
      [
        [-12.2, -19.12],
        [12.2, -19.12],
        [12.2, -14.86],
        [-12.2, -14.86],
      ],
      15.1,
      15.24,
      roof,
    );
  }
}
function arch(out, F, x, y, w, h, detail, slot = 'glass', color = sky) {
  const half = w * 0.5,
    spring = y + h * 0.65,
    r = h * 0.35;
  panel(out, slot, F, x - half, x + half, y, spring, 0.054, color);
  const n = detail >= 2 ? 10 : 5;
  const at = (a, thick, d) =>
    F.P(x + (half + thick) * Math.cos(a), spring + (r + thick) * Math.sin(a), d);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(out, slot, F.P(x, spring, 0.054), at(a, 0, 0.054), at(b, 0, 0.054), color);
    if (detail)
      quad4(
        out,
        'plaster',
        at(a, 0.14, 0.122),
        at(b, 0.14, 0.122),
        at(b, 0, 0.122),
        at(a, 0, 0.122),
        pale,
      );
  }
  if (detail) {
    panel(out, 'plaster', F, x - half - 0.14, x - half, y, spring, 0.121, pale);
    panel(out, 'plaster', F, x + half, x + half + 0.14, y, spring, 0.121, pale);
    panel(out, 'plaster', F, x - 0.038, x + 0.038, y, y + h * 0.93, 0.106, pale);
    panel(out, 'plaster', F, x - half, x + half, spring - 0.045, spring + 0.045, 0.107, pale);
    if (detail >= 2)
      fbox(
        out,
        'stone',
        F,
        x - half - 0.14,
        x + half + 0.14,
        y - 0.11,
        y + 0.01,
        0.027,
        0.21,
        masonry,
      );
  }
}
function post(out, F, x, y0, y1, detail) {
  fbox(out, 'plaster', F, x - 0.3, x + 0.3, y0, y1, 0.004, 0.31, pale);
  fbox(out, 'stone', F, x - 0.45, x + 0.45, y0 - 0.16, y0 + 0.19, 0.012, 0.39, masonry);
  fbox(out, 'plaster', F, x - 0.48, x + 0.48, y1 - 0.18, y1 + 0.09, 0.023, 0.48, pale);
  if (detail >= 2) {
    for (let j = -3; j <= 3; j++) {
      const t = x + j * 0.07;
      panel(out, 'plaster', F, t - 0.012, t + 0.012, y0 + 0.24, y1 - 0.24, 0.32, plasterDark);
    }
  }
}

function entrance(out, F, layout, detail, isMain) {
  const { u, width, depth, grade, crossfall = 0 } = layout;
  const start = u - width * 0.5,
    end = u + width * 0.5;
  const delta = Math.max(-0.11, Math.min(0.11, crossfall));
  const lower = (x, b) => grade + b + (x - u) * delta;
  const step = (near, far, inner, outer) => {
    const a = F.P(start, lower(start, inner), near),
      b = F.P(end, lower(end, inner), near);
    const c = F.P(end, lower(end, outer), far),
      d = F.P(start, lower(start, outer), far);
    quad4(out, 'stone', d, c, b, a, masonry);
    quad4(out, 'stone', F.P(start, site.foot, far), F.P(end, site.foot, far), c, d, masonry);
    quad4(out, 'stone', F.P(start, site.foot, near), F.P(start, site.foot, far), d, a, masonry);
    quad4(out, 'stone', F.P(end, site.foot, far), F.P(end, site.foot, near), b, c, masonry);
  };
  if (isMain) {
    step(0.01, 0.66, 0.31, 0.3);
    step(0.66, depth, 0.105, 0.088);
  } else {
    step(0.006, depth, 0.105, 0.1);
  }
  const bottom = grade + (isMain ? 0.31 : 0.1);
  const h = isMain ? 4.4 : 2.94;
  const top = bottom + h;
  const doorWidth = width * 0.84;
  arch(out, F, u, bottom, doorWidth, h, detail, 'wood', wood);
  if (detail === 3) {
    const half = doorWidth * 0.5;
    for (const x of [-half * 0.82, -half * 0.42, half * 0.42, half * 0.82]) {
      fbox(
        out,
        'wood',
        F,
        u + x - 0.031,
        u + x + 0.031,
        bottom + 0.12,
        bottom + h * 0.59,
        0.075,
        0.123,
        warmWood,
      );
    }
  }
  fbox(
    out,
    'plaster',
    F,
    u - doorWidth * 0.5 - 0.26,
    u - doorWidth * 0.5 - 0.05,
    bottom,
    top - 0.51,
    0.02,
    0.23,
    pale,
  );
  fbox(
    out,
    'plaster',
    F,
    u + doorWidth * 0.5 + 0.05,
    u + doorWidth * 0.5 + 0.26,
    bottom,
    top - 0.51,
    0.02,
    0.23,
    pale,
  );
  if (detail) {
    const count = isMain ? 8 : 4;
    const half = doorWidth * 0.5;
    for (let j = 0; j < count; j++) {
      const x = u - half + ((j + 0.5) * doorWidth) / count;
      const w = doorWidth / count;
      panel(
        out,
        'wood',
        F,
        x - w * 0.31,
        x + w * 0.31,
        bottom + 0.22,
        top - h * 0.43,
        0.077,
        j % 2 ? warmWood : wood,
      );
      if (detail >= 2)
        panel(
          out,
          'wood',
          F,
          x - w * 0.29,
          x + w * 0.29,
          top - h * 0.38,
          top - h * 0.26,
          0.078,
          warmWood,
        );
    }
    panel(out, 'wood', F, u - half, u + half, top - h * 0.63, top - h * 0.6, 0.082, recess);
  }
}
function front(out, detail) {
  const F = wallFace(site.face.a, site.face.b);
  const middle = F.length * 0.5;
  for (const [a, b, p] of [
    [4.72, 4.9, 0.27],
    [10.76, 10.98, 0.35],
    [11.56, 11.88, 0.47],
  ]) {
    fbox(out, 'plaster', F, 0.015, F.length - 0.015, a, b, 0.015, p, pale);
  }
  entrance(out, F, site.exterior.plaza, detail, true);
  for (const x of [middle - 3.23, middle + 3.23]) post(out, F, x, 5.0, 11.57, detail);
  if (detail) {
    for (const [x, l] of [
      [middle - 5.98, 2.55],
      [middle, 2.98],
      [middle + 5.98, 2.55],
    ])
      arch(out, F, x, 6.31, l, 3.56, detail);
    for (const x of [middle - 6.21, middle + 6.21]) {
      arch(out, F, x, 1.06, 2.27, 2.84, detail, 'wood', wood);
      if (detail >= 2) fbox(out, 'plaster', F, x - 1.44, x + 1.44, 4.0, 4.13, 0.015, 0.2, pale);
    }
    fbox(out, 'stone', F, middle - 2.18, middle + 2.18, 6.04, 6.28, 0.015, 0.67, masonry);
    fbox(out, 'plaster', F, middle - 2.16, middle + 2.16, 7.06, 7.16, 0.56, 0.71, pale);
    const n = detail >= 2 ? 13 : 7;
    for (let i = 0; i < n; i++) {
      const x = middle - 2.12 + ((i + 0.5) * 4.24) / n;
      panel(out, 'wood', F, x - 0.026, x + 0.026, 6.26, 7.065, 0.644, recess);
    }
  }
  const d = 0.36,
    base = 11.72,
    crown = 15.6,
    half = 6.35;
  const l = F.P(middle - half, base, d),
    m = F.P(middle, crown, d),
    r = F.P(middle + half, base, d);
  tri(out, 'plaster', l, r, m, ochre);
  tri(
    out,
    'plaster',
    F.P(middle - half, base, -0.025),
    F.P(middle, crown, -0.025),
    F.P(middle + half, base, -0.025),
    pale,
  );
  for (const [a, b] of [
    [l, m],
    [m, r],
  ]) {
    quad4(out, 'plaster', a, b, [b[0], b[1] - 0.22, b[2]], [a[0], a[1] - 0.22, a[2]], pale);
  }
  if (detail === 3) {
    for (let i = 1; i < 14; i++) {
      const x = middle + (i - 7) * 0.65;
      fbox(out, 'plaster', F, x - 0.08, x + 0.08, 11.51, 11.72, 0.36, 0.49, pale);
    }
  }
  if (detail) {
    const n = detail >= 2 ? 18 : 8;
    const x = middle,
      y = 13.43;
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        b = (tau * (i + 1)) / n;
      const p = (t) => F.P(x + 0.52 * Math.cos(t), y + 0.63 * Math.sin(t), 0.42);
      tri(out, 'stone', F.P(x, y, 0.42), p(a), p(b), masonry);
    }
  }
}
function service(out, detail) {
  const F = wallFace(site.flank.a, site.flank.b);
  const l = F.length;
  const entranceU = site.exterior.indaburo.u;
  for (const z of [5.48, 8.7, 11.5]) {
    fbox(out, 'brick', F, 0.015, l - 0.015, z, z + 0.17, 0.003, 0.115, brickLight);
  }
  entrance(out, F, site.exterior.indaburo, detail, false);
  if (detail) {
    const count = detail >= 2 ? 9 : 6;
    for (let i = 0; i < count; i++) {
      const mid = (l * (i + 0.5)) / count;
      if (Math.abs(mid - entranceU) > 2.35 && (i % 2 === 0 || detail >= 2)) {
        panel(out, 'brick', F, mid - 0.27, mid + 0.27, 8.34, 10.94, 0.115, brickDark);
        panel(out, 'brick', F, mid - 0.11, mid + 0.11, 8.51, 10.82, 0.125, brickLight);
      }
    }
  }
  const wing = wallFace(site.wing.a, site.wing.b);
  if (detail) {
    for (const x of [0.24, 0.61]) {
      arch(out, wing, wing.length * x, 6.43, 1.75, 2.73, detail);
      panel(
        out,
        'wood',
        wing,
        wing.length * x - 0.9,
        wing.length * x + 0.9,
        0.38,
        3.43,
        0.06,
        wood,
      );
    }
    fbox(out, 'plaster', wing, 0.015, wing.length - 0.015, 5.82, 6.01, 0.016, 0.18, pale);
  }
}
function build(out, detail) {
  shell(out, detail);
  front(out, detail);
  service(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
