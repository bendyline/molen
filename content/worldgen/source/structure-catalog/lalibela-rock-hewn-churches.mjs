import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.98 },
  cut: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.97 },
  wood: { slot: 'window', graph: 'wood_vertical', roughness: 0.93 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
  canopy: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
};

const rock = rgb('ab876b');
const rose = rgb('ad7e62');
const lip = rgb('bc9c81');
const dark = rgb('4b3b33');
const soil = rgb('a18972');
const mica = ['ae9275', 'a68b70', '9a7d65', 'a88c73', 'b1977a'].map(rgb);
const canopy = rgb('b7b7ac');
const steel = rgb('77766b');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const point = ([x, z], y) => [x, y, z];
const faces = (r) => outwardRing(r).map((p, i, ps) => wallFace(p, ps[(i + 1) % ps.length]));
const panel = (out, mat, p, a, b, y, z, d, tone) =>
  quad4(out, mat, p(a, y, d), p(b, y, d), p(b, z, d), p(a, z, d), tone);

function lintelWindow(out, f, a0, a1, row0, row1, width, sill, height, detail, tone) {
  const p = f.P;
  const u = (a0 + a1) * 0.5;
  const l = u - width * 0.5,
    r = u + width * 0.5;
  const top = sill + height,
    reveal = -Math.min(0.58, width * 0.44);
  panel(out, 'rock', p, a0, a1, row0, sill, 0, tone);
  panel(out, 'rock', p, a0, l, sill, top, 0, tone);
  panel(out, 'rock', p, r, a1, sill, top, 0, tone);
  panel(out, 'rock', p, a0, a1, top, row1, 0, tone);
  panel(out, 'wood', p, l, r, sill, top, reveal, dark);
  quad4(out, 'cut', p(l, sill, reveal), p(l, sill, 0), p(l, top, 0), p(l, top, reveal), lip);
  quad4(out, 'cut', p(r, sill, 0), p(r, sill, reveal), p(r, top, reveal), p(r, top, 0), rock);
  quad4(out, 'cut', p(l, sill, 0), p(l, sill, reveal), p(r, sill, reveal), p(r, sill, 0), lip);
  quad4(out, 'cut', p(l, top, reveal), p(l, top, 0), p(r, top, 0), p(r, top, reveal), rock);
  if (detail > 1) {
    const w = Math.min(width * 0.1, 0.094);
    for (const x of [l - w, r])
      fbox(out, 'cut', f, x, x + w, sill - 0.09, top + 0.095, -0.004, 0.13, lip);
    fbox(out, 'cut', f, l - w, r + w, top, top + 0.095, -0.006, 0.134, lip);
    if (detail > 2 && height < 2.2) {
      fbox(out, 'cut', f, u - w * 0.58, u + w * 0.58, sill, top, reveal - 0.01, reveal + 0.17, lip);
      fbox(
        out,
        'cut',
        f,
        l,
        r,
        sill + 0.56 * height - w * 0.58,
        sill + 0.56 * height + w * 0.58,
        reveal - 0.01,
        reveal + 0.174,
        lip,
      );
    }
  }
}

function carvedMass(out, body, detail) {
  const { ring, base, top, entrances, type } = body;
  const height = top - base;
  const bodyColor = type === 'aksumite' ? rose : rock;
  if (
    !out.addCap(
      'rock',
      '',
      outwardRing(ring),
      [],
      () => top,
      [0, 1, 0],
      (p) => p,
      lip,
    )
  )
    throw Error('Lalibela rock roof does not triangulate');
  for (const [i, f] of faces(ring).entries()) {
    const { length: l, P: p } = f;
    if (!detail || l < 2.25) {
      panel(out, 'rock', p, 0, l, base, top, 0, bodyColor);
      continue;
    }
    const door = entrances.some((axis) => axis[0] * f.normal[0] + axis[1] * f.normal[1] > 0.96);
    const h = base + height * (type === 'aksumite' ? 0.39 : 0.55);
    if (door) {
      lintelWindow(
        out,
        f,
        0,
        l,
        base,
        h,
        Math.min(1.69, l * 0.4),
        base + 0.31,
        Math.min(2.75, (h - base) * 0.72),
        detail,
        bodyColor,
      );
    } else panel(out, 'rock', p, 0, l, base, h, 0, bodyColor);
    const n = Math.max(1, Math.round(l / (detail === 1 ? 5.18 : 3.58))),
      stride = l / n;
    for (let j = 0; j < n; j++) {
      const s = h + (top - h) * 0.27;
      lintelWindow(
        out,
        f,
        j * stride,
        (j + 1) * stride,
        h,
        top,
        Math.min(stride * 0.49, type === 'aksumite' ? 1.01 : 1.34),
        s,
        (top - h) * 0.43,
        detail,
        bodyColor,
      );
    }
    if (type === 'aksumite') {
      for (const t of [0.13, 0.41, 0.7, 0.92])
        fbox(out, 'cut', f, 0, l, base + t * height, base + t * height + 0.144, -0.008, 0.16, lip);
      if (detail > 1)
        for (const t of [0.11, 0.24, 0.37, 0.5, 0.63, 0.76, 0.89]) {
          const u = t * l;
          for (const y of [base + height * 0.424, base + height * 0.714])
            fbox(out, 'cut', f, u - 0.09, u + 0.09, y - 0.08, y + 0.08, 0.08, 0.265, rose);
        }
    } else if (i % 2 === 0 && detail > 1)
      fbox(out, 'cut', f, 0, l, top - 0.34, top - 0.16, -0.006, 0.091, lip);
  }
}

function colonnade(out, s, body, detail) {
  if (detail)
    for (const f of faces(s.outline)) {
      if (f.length < 5) continue;
      const n = Math.max(2, Math.round(f.length / 4.09));
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * f.length) / n;
        fbox(out, 'rock', f, u - 0.61, u + 0.61, body.base, body.top - 0.81, -1.57, -0.41, rock);
        fbox(out, 'cut', f, u - 0.72, u + 0.72, body.base, body.base + 0.43, -1.67, -0.31, lip);
        fbox(
          out,
          'cut',
          f,
          u - 0.73,
          u + 0.73,
          body.top - 1.18,
          body.top - 0.71,
          -1.68,
          -0.33,
          lip,
        );
      }
    }
  extrude(out, 'rock', s.outline, body.top - 0.86, body.top + 0.43, lip, { bottom: true });
}

function trench(out, site, detail) {
  const { lip: rim, toe, top, floor } = site.trench;
  extrude(out, 'earth', toe, floor - 0.33, floor, soil);
  const n = toe.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const layers = detail > 1 ? [0, 0.27, 0.61, 0.84, 1] : [0, 0.55, 1];
    const p = (k, t) => point(mix(toe[k], rim[k], t), floor + (top[k] - floor) * t);
    for (let z = 0; z + 1 < layers.length; z++)
      quad4(
        out,
        'rock',
        p(i, layers[z]),
        p(j, layers[z]),
        p(j, layers[z + 1]),
        p(i, layers[z + 1]),
        mica[(i + z) % mica.length],
      );
  }
}

function shelter(out, structure, detail) {
  const { ring, height, origin, axis, ridgeRise } = structure;
  const f = wallFace(origin, [origin[0] + axis[0], origin[1] + axis[1]]);
  const side = (p) => (p[0] - origin[0]) * f.normal[0] + (p[1] - origin[1]) * f.normal[1];
  const corners = outwardRing(ring);
  const ridge = 0.5 * (Math.min(...corners.map(side)) + Math.max(...corners.map(side)));
  const half = Math.max(...corners.map((p) => Math.abs(side(p) - ridge)));
  const y = (p) => height + ridgeRise * (1 - Math.abs(side(p) - ridge) / half);
  const top = (p) => point(p, y(p));
  const mid = point(origin, height + ridgeRise);
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i],
      b = corners[(i + 1) % corners.length];
    const aa = top(a),
      bb = top(b);
    const lower = (p) => [p[0], p[1] - 0.19, p[2]];
    quad4(out, 'canopy', lower(aa), lower(bb), bb, aa, steel);
    // The slender roof is double sided so it remains legible from the courtyard floor.
    tri(out, 'canopy', aa, bb, mid, canopy);
    tri(out, 'canopy', lower(bb), lower(aa), lower(mid), canopy);
  }
  for (const { foot, elevation, support } of structure.posts) {
    const h = point(support, y(support) - 0.08),
      b = point(foot, elevation),
      top = mix(b, h, 0.72);
    beam(out, 'canopy', b, top, 0.26, 0.26, steel);
    beam(out, 'canopy', top, h, 0.183, 0.178, steel);
    if (detail > 1) beam(out, 'canopy', top, mix(h, mid, 0.24), 0.125, 0.125, steel);
  }
}

export function buildLalibela(target, s, detail) {
  const out = withFootprintCaps(target);
  trench(out, s, detail);
  for (const body of s.churches) {
    carvedMass(out, body, detail);
    if (body.type === 'colonnade') colonnade(out, s, body, detail);
  }
  for (const r of s.rockBacks) extrude(out, 'rock', r.ring, r.bottom, r.top, rock);
  if (s.shelter) shelter(out, s.shelter, detail);
  if (s.steps) {
    const f = wallFace(s.steps.a, s.steps.b);
    for (let i = 0; i < 4; i++) {
      const t = i / 4,
        u = (i + 1) / 4,
        y = s.trench.floor + s.steps.rise * u;
      fbox(
        out,
        'cut',
        f,
        f.length * t,
        f.length * u,
        s.trench.floor - 0.13,
        y,
        -s.steps.width * 0.5,
        s.steps.width * 0.5,
        lip,
      );
    }
  }
}
