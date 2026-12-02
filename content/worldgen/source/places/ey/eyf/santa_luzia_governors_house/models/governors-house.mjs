import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  paving: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  wood: { slot: 'window', graph: 'wood_plain', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.37 },
};
const plaster = rgb('dfcd92');
const pale = rgb('e7d7a5');
const yellow = rgb('c6af73');
const pediment = rgb('d4bf87');
const shaded = rgb('9e8b62');
const slab = rgb('928575');
const stone = rgb('766c5b');
const white = rgb('e5e0d2');
const glazing = rgb('343c40');
const oak = rgb('554a38');
const tint = (c, a) => c.map((v) => v * a);
const { width, depth, approximatePlinthHeight: floor } = site;
const w = width / 2;
const d = depth / 2;
const panel = 1.13;
const spring = floor + 3.58;
const frieze = floor + 4.48;
const top = floor + 5.92;

function wallFaceWithOpening(out, F, surface, u, sill, width, head, color) {
  const a = u - width / 2;
  const b = u + width / 2;
  const p = (x, y, z = 0) => F.P(x, y, z);
  const face = (lo, hi, y0, y1) =>
    quad4(out, surface, p(lo, y0), p(hi, y0), p(hi, y1), p(lo, y1), color);
  if (sill > floor) face(0, F.length, floor, sill);
  face(0, a, sill, head);
  face(b, F.length, sill, head);
  face(0, F.length, head, top);
}
function window(out, F, center, entrance, detail) {
  const sill = floor + (entrance ? 0 : 0.47);
  const lintel = floor + (entrance ? 2.29 : 2.42);
  const a = center - (entrance ? 0.53 : 0.48);
  const b = center + (entrance ? 0.53 : 0.48);
  wallFaceWithOpening(out, F, 'plaster', center, sill, b - a, lintel, plaster);
  const set = entrance ? -0.14 : -0.19,
    end = 0.095;
  if (detail === 0) {
    const face = (slot, l, r, y0, y1, offset, color) =>
      quad4(
        out,
        slot,
        F.P(l, y0, offset),
        F.P(r, y0, offset),
        F.P(r, y1, offset),
        F.P(l, y1, offset),
        color,
      );
    face(entrance ? 'wood' : 'glass', a, b, sill, lintel, set, entrance ? oak : glazing);
    for (const [l, r] of [
      [a - 0.13, a + 0.06],
      [b - 0.06, b + 0.13],
    ])
      face('trim', l, r, sill, lintel + 0.11, 0.03, pale);
    face('trim', a - 0.13, b + 0.13, lintel, lintel + 0.11, 0.032, pale);
    if (!entrance) {
      face('wood', center - 0.044, center + 0.044, sill, lintel, set + 0.008, white);
      face(
        'wood',
        a,
        b,
        (sill + lintel) / 2 - 0.04,
        (sill + lintel) / 2 + 0.04,
        set + 0.008,
        white,
      );
    }
    return;
  }
  fbox(out, 'trim', F, a - 0.16, a, sill - 0.02, lintel + 0.17, set, end, pale);
  fbox(out, 'trim', F, b, b + 0.16, sill - 0.02, lintel + 0.17, set, end, pale);
  fbox(out, 'trim', F, a - 0.06, b + 0.06, lintel, lintel + 0.18, set, end, pale);
  if (!entrance)
    fbox(out, 'trim', F, a - 0.19, b + 0.19, sill - 0.12, sill, set, end + 0.03, yellow);
  fbox(
    out,
    entrance ? 'wood' : 'glass',
    F,
    a + 0.055,
    b - 0.055,
    sill + 0.053,
    lintel - 0.055,
    set - 0.03,
    set - 0.011,
    entrance ? oak : glazing,
  );
  const c = entrance ? oak : white;
  for (const [l, r] of [
    [a, a + 0.078],
    [b - 0.078, b],
    [center - 0.039, center + 0.039],
  ]) {
    fbox(out, 'wood', F, l, r, sill, lintel, set - 0.016, set + 0.032, c);
  }
  const bars = detail < 2 ? [0, 0.5, 1] : [0, 0.33, 0.66, 1];
  for (const proportion of bars) {
    const y = sill + proportion * (lintel - sill);
    fbox(out, 'wood', F, a, b, y - 0.032, y + 0.032, set - 0.005, set + 0.039, c);
  }
  if (!entrance || detail < 2) return;
  fbox(
    out,
    'trim',
    F,
    center + 0.355,
    center + 0.387,
    sill + 1.02,
    sill + 1.19,
    set + 0.04,
    set + 0.077,
    stone,
  );
}
function scallop(out, F, center, detail) {
  const divisions = [12, 26, 39, 52][detail];
  const radii = detail === 0 ? [0.46, 1] : [0.18, 0.42, 0.68, 0.86, 1];
  const startY = spring - 0.07;
  const point = (i, r, offset = 0) => {
    const angle = -1.51 + (i / divisions) * 3.02;
    const ridge = detail === 0 ? 0.01 : 0.046 * Math.cos((i / divisions) * 13 * 2 * Math.PI);
    const projection = 0.047 + (0.123 + ridge) * Math.sin(r * Math.PI * 0.83) + offset;
    return F.P(
      center + Math.sin(angle) * r * 1.14,
      startY + 0.11 * r + Math.cos(angle) * r * 1.36,
      projection,
    );
  };
  const root = F.P(center, startY, 0.047);
  for (let i = 0; i < divisions; i++) {
    const j = i + 1;
    const bevel = detail === 0 ? 0.99 : 1 + 0.035 * Math.sin((i / divisions) * 13 * 2 * Math.PI);
    const pigment = tint(pale, bevel);
    tri(out, 'plaster', root, point(j, radii[0]), point(i, radii[0]), pigment);
    for (let k = 1; k < radii.length; k++) {
      const a = point(i, radii[k - 1]),
        b = point(j, radii[k - 1]),
        c = point(j, radii[k]),
        d = point(i, radii[k]);
      tri(out, 'plaster', a, b, c, pigment);
      tri(out, 'plaster', a, c, d, pigment);
    }
    const lipA = point(i, 1.11, -0.032),
      lipB = point(j, 1.11, -0.032);
    const shellA = point(i, 1),
      shellB = point(j, 1);
    tri(out, 'plaster', shellA, shellB, lipB, pale);
    tri(out, 'plaster', shellA, lipB, lipA, pale);
  }
  fbox(
    out,
    'trim',
    F,
    center - 0.54,
    center + 0.54,
    startY - 0.095,
    startY + 0.032,
    0.003,
    0.107,
    pale,
  );
}
function facade(out, F, side, detail) {
  const C = F.length / 2;
  const entrance = side === 0;
  window(out, F, C, entrance, detail);
  for (const offset of [0.15, F.length - 0.53, C - panel - 0.42, C + panel + 0.06]) {
    const inner = offset > C - 1.6 && offset < C + 1.7;
    const width = inner ? 0.36 : 0.38;
    fbox(
      out,
      'plaster',
      F,
      offset,
      offset + width,
      floor,
      spring - 0.55,
      0.005,
      0.075,
      tint(plaster, 0.96),
    );
    if (detail > 0)
      fbox(
        out,
        'trim',
        F,
        offset - 0.067,
        offset + width + 0.067,
        floor,
        floor + 0.2,
        0.006,
        0.132,
        pale,
      );
    fbox(
      out,
      'trim',
      F,
      offset - 0.065,
      offset + width + 0.065,
      spring - 0.48,
      spring - 0.25,
      0.006,
      0.155,
      pale,
    );
    if (detail > 0) {
      fbox(
        out,
        'trim',
        F,
        offset - 0.105,
        offset + width + 0.105,
        spring - 0.25,
        spring - 0.11,
        0.006,
        0.191,
        pale,
      );
      fbox(
        out,
        'plaster',
        F,
        offset + 0.055,
        offset + width - 0.055,
        floor + 0.3,
        spring - 0.58,
        0.073,
        0.099,
        pediment,
      );
    }
  }
  for (const [l, r] of [
    [0, C - panel],
    [C + panel, F.length],
  ]) {
    if (detail > 0) fbox(out, 'trim', F, l, r, spring - 0.04, spring + 0.11, 0.002, 0.14, yellow);
    fbox(out, 'trim', F, l, r, spring + 0.11, spring + 0.29, 0.002, 0.24, pale);
    if (detail > 0) fbox(out, 'trim', F, l, r, spring + 0.29, spring + 0.35, 0.003, 0.18, pale);
    if (detail > 0) {
      fbox(
        out,
        'plaster',
        F,
        l + 0.38,
        r - 0.39,
        frieze + 0.05,
        top - 0.39,
        0.003,
        0.035,
        pediment,
      );
      fbox(out, 'trim', F, l + 0.33, r - 0.34, frieze - 0.015, frieze + 0.05, 0.002, 0.065, pale);
      fbox(out, 'trim', F, l + 0.33, r - 0.34, top - 0.39, top - 0.321, 0.002, 0.065, pale);
    }
  }
  if (detail === 3) {
    for (const offset of [0.4, 1.13, F.length - 1.13, F.length - 0.4]) {
      fbox(
        out,
        'plaster',
        F,
        offset,
        offset + 0.13,
        frieze + 0.142,
        top - 0.5,
        0.036,
        0.04,
        tint(shaded, 0.86),
      );
    }
  }
  scallop(out, F, C, detail);
  fbox(out, 'trim', F, 0, F.length, top - 0.13, top + 0.075, -0.018, 0.16, slab);
  fbox(out, 'paving', F, 0, F.length, top + 0.075, top + 0.185, -0.018, 0.21, stone);
}
function rooftop(out, detail) {
  abox(out, 'paving', [-w + 0.04, top - 0.24, -d + 0.04], [w - 0.04, top - 0.12, d - 0.04], slab, {
    bottom: false,
  });
  const y = top - 0.08;
  abox(out, 'trim', [-0.93, y, -0.91], [0.93, y + 0.13, 0.91], yellow, { bottom: false });
  for (const s of [-1, 1]) {
    const z = 0.78 * s;
    abox(out, 'plaster', [-0.81, y + 0.13, z - 0.075], [0.81, y + 0.98, z + 0.075], pediment, {
      bottom: false,
    });
    const x = 0.74 * s;
    abox(out, 'plaster', [x - 0.09, y + 0.13, -0.72], [x + 0.09, y + 0.98, 0.72], pediment, {
      bottom: false,
    });
  }
  abox(out, 'trim', [-0.96, y + 0.9, -0.94], [0.96, y + 1.05, 0.94], pale, { bottom: false });
  abox(out, 'paving', [-0.99, y + 1.05, -0.96], [0.99, y + 1.17, 0.96], stone, { bottom: false });
  abox(out, 'plaster', [-0.67, y + 1.17, -0.62], [0.67, y + 1.3, 0.62], pediment, {
    bottom: false,
  });
  if (detail < 1) return;
  abox(out, 'trim', [-0.12, y + 1.3, -0.12], [0.12, y + 1.52, 0.12], slab);
  abox(out, 'trim', [-0.07, y + 1.52, -0.07], [0.07, y + 1.62, 0.07], slab, { bottom: false });
  for (const x of [-0.57, 0.57]) {
    abox(out, 'trim', [x - 0.08, y + 0.25, 0.865], [x + 0.08, y + 0.93, 0.94], pale, {
      bottom: false,
    });
    abox(out, 'trim', [x - 0.08, y + 0.25, -0.94], [x + 0.08, y + 0.93, -0.865], pale, {
      bottom: false,
    });
  }
}
function plinth(out, detail) {
  abox(out, 'plaster', [-w - 0.66, -0.27, -d - 0.78], [w + 0.68, floor - 0.09, d + 0.6], plaster, {
    bottom: false,
  });
  abox(out, 'paving', [-w - 0.7, floor - 0.1, -d - 0.8], [w + 0.72, floor, d + 0.64], stone, {
    bottom: false,
  });
  const width = 1.92;
  const reach = 1.48;
  const rise = floor + 0.01,
    n = 5;
  for (let k = 0; k < n; k++) {
    const depth = reach / n;
    const z = -d - 0.79 - reach + k * depth;
    abox(
      out,
      'paving',
      [-width / 2, -0.1, z],
      [width / 2, ((k + 1) * rise) / n, z + depth + 0.008],
      tint(slab, 0.92 + 0.037 * k),
      { bottom: false },
    );
  }
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    const x = s * (width / 2 + 0.15);
    abox(
      out,
      'plaster',
      [x - 0.14, -0.21, -d - 2.18],
      [x + 0.14, floor - 0.06, -d - 0.72],
      plaster,
      { bottom: false },
    );
    abox(
      out,
      'paving',
      [x - 0.16, floor - 0.065, -d - 2.2],
      [x + 0.16, floor + 0.03, -d - 0.71],
      stone,
      { bottom: false },
    );
  }
}
function build(out, detail) {
  const ring = outwardRing([
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    facade(out, wallFace(a, b), Math.max(a[1], b[1]) < -d + 0.1 ? 0 : i + 1, detail);
  }
  rooftop(out, detail);
  plinth(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
