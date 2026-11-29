import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  rgb,
  ribbon,
  tower,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  recess: { slot: 'window', localRef: 'palette:#34352e', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
};
const chalk = rgb('d8d4c5');
const blue = rgb('8cb2b6');
const yellow = rgb('d7bc81');
const sand = rgb('a69b85');
const tawny = rgb('9b7766');
const clay = rgb('91614f');
const slate = rgb('8a9894');
const jade = rgb('698a79');
const brass = rgb('b3985e');
const recess = rgb('404540');
const at = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const P = (f, u, d, y) => f.P(u, y, d);
const plan = (f, u, v) => {
  const [x, , z] = P(f, u, v, 0);
  return [x, z];
};
const along = (p, c, t) => (p[0] - c[0]) * t[0] + (p[1] - c[1]) * t[1];
const faces = (r) => outwardRing(r).map((p, i, ps) => wallFace(p, ps[(i + 1) % ps.length]));
const fit = (p, [a, b], k) => [a + (p[0] - a) * k, b + (p[1] - b) * k];

function mold(out, f, y, depth, color = chalk) {
  fbox(out, 'trim', f, 0, f.length, y - 0.18, y + 0.04, -0.035, depth, color);
}

function column(out, center, y, top, radius, level, color = chalk) {
  lathe(
    out,
    'trim',
    center,
    [
      [y, radius * 1.24, radius * 1.24],
      [y + 0.17, radius, radius],
      [top - 0.25, radius * 0.8, radius * 0.8],
      [top, radius * 1.31, radius * 1.31],
    ],
    level > 1 ? 8 : 4,
    color,
  );
}

function facadeBays(out, r, low, h, level, style) {
  if (!level) return;
  const ornate = style === 'baroque' || style === 'neoclassical';
  for (const f of faces(r)) {
    if (f.length < 1.75) continue;
    const columns = Math.max(1, Math.round(f.length / (level === 1 ? 6.6 : ornate ? 3.75 : 4.85)));
    const span = f.length / columns;
    const rows = h > 8.7 ? 2 : 1;
    for (let i = 0; i < columns; i++) {
      const u = span * (i + 0.5);
      for (let j = 0; j < rows; j++) {
        const y = low + ((h - 0.75) * (j + 0.17)) / rows + 0.55;
        opening(
          out,
          f,
          u,
          y,
          Math.min(span * 0.52, style === 'gothic' ? 2.15 : 1.73),
          Math.min(3.52, (h / rows) * 0.66),
          {
            head: style === 'gothic' ? 'pointed' : style === 'box' ? 'flat' : 'round',
            glassSlot: 'recess',
            glass: recess,
            frameSlot: 'trim',
            frame: ornate ? chalk : sand,
            frameWidth: level > 2 ? 0.127 : 0,
            frameDepth: 0.11,
            sill: level > 2,
            mullions: level > 2 && ornate ? 1 : 0,
          },
        );
      }
      if (ornate && level > 1) {
        const center = plan(f, span * (i + 0.07), 0.135);
        column(out, center, low + 0.66, low + h - 0.44, style === 'baroque' ? 0.26 : 0.19, level);
        if (level > 2 && style === 'baroque')
          fbox(
            out,
            'gold',
            f,
            span * (i + 0.07) - 0.21,
            span * (i + 0.07) + 0.21,
            low + h - 0.86,
            low + h - 0.58,
            0.2,
            0.32,
            brass,
          );
      }
    }
    if (level > 1) {
      mold(out, f, low + h - 0.24, 0.15, ornate ? chalk : sand);
      if (ornate) mold(out, f, low + 0.48, 0.08);
    }
  }
}

function roofRings(out, rings, slot, color) {
  const exterior = rings.map(({ ring, y }) => [outwardRing(ring), y]);
  for (let k = 0; k + 1 < exterior.length; k++) {
    const [a, y] = exterior[k],
      [b, h] = exterior[k + 1];
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      const A = at(a[i], y);
      const B = at(a[j], y);
      const C = at(b[j], h);
      const D = at(b[i], h);
      tri(out, slot, A, B, C, color);
      tri(out, slot, A, C, D, color);
    }
  }
  const [r, y] = exterior.at(-1);
  if (
    !out.addCap(
      slot,
      'metric:uv',
      r,
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw Error('Could not close the roof cap');
}

function hip(out, part, y, height, color, detail, curved = false) {
  const { ring, center, bounds, origin, axis, cross } = part;
  const F = facade(origin, axis);
  const [[l, r], [a, b]] = bounds;
  const u = (l + r) * 0.5,
    v = (a + b) * 0.5;
  const peak = (p, k, w) =>
    plan(F, u + (along(p, origin, axis) - u) * k, v + (along(p, origin, cross) - v) * w);
  const top = ring.map((p) => peak(p, 0.58, 0.11));
  const eaves = ring.map((p) => fit(p, center, curved ? 1.11 : 1.028));
  const layers = [
    { ring: eaves, y },
    ...(curved && detail > 0
      ? [{ ring: ring.map((p) => fit(p, center, 0.89)), y: y + height * 0.27 }]
      : []),
    { ring: top, y: y + height },
  ];
  roofRings(out, layers, 'roof', color);
}

function cupola(out, center, y, w, height, detail, material, color) {
  const sections = detail > 1 ? [0, 0.11, 0.38, 0.63, 0.85, 0.98, 1] : [0, 0.38, 0.77, 1];
  const shape = sections.map((t) => {
    const r = t === 1 ? 0 : w * Math.cos(t * Math.PI * 0.5);
    return [y + t * height, r, r];
  });
  lathe(out, material, center, shape, detail > 1 ? 16 : 8, color);
}

function gallery(out, s, level) {
  const p = s.components[0],
    F = facade(p.origin, p.axis);
  const base = s.grade + 6;
  for (const r of s.galleryBase) {
    extrude(out, 'stone', r, s.foundation, base, sand);
    facadeBays(out, r, s.grade, 5.9, level, 'roman');
  }
  const [l, h] = s.roofEnds,
    [[,], [a, b]] = p.bounds,
    middle = (a + b) * 0.5,
    w = s.upperWidth;
  const top = base + 6;
  const footing = [
    plan(F, l, middle - w * 0.5),
    plan(F, h, middle - w * 0.5),
    plan(F, h, middle + w * 0.5),
    plan(F, l, middle + w * 0.5),
  ];
  extrude(out, 'trim', footing, base - 0.075, base + 0.22, chalk);
  const columns = level > 1 ? 21 : level ? 16 : 7;
  for (const v of [middle - w * 0.45, middle + w * 0.45]) {
    for (let i = 0; i <= columns; i++) {
      const u = l + 0.41 + ((h - l - 0.82) * i) / columns;
      column(out, plan(F, u, v), base + 0.2, top - 0.4, level > 1 ? 0.33 : 0.36, level);
    }
    fbox(out, 'trim', F, l, h, top - 0.57, top - 0.024, v - 0.51, v + 0.51, chalk);
    if (level) fbox(out, 'trim', F, l, h, base + 0.12, base + 0.91, v - 0.11, v + 0.11, chalk);
  }
  fbox(out, 'trim', F, l, h, top - 0.44, top, middle - w * 0.53, middle + w * 0.53, chalk);
  gableRoof(out, 'roof', plan(F, l, middle), plan(F, h, middle), w * 1.06, top, top + 2, slate, {
    overhang: 0.33,
    endSlot: 'trim',
    endColor: chalk,
  });
  const stairs = facade(s.stairOrigin, s.stairAxis);
  const n = level > 1 ? 16 : level ? 10 : 4;
  const length = s.stairLength;
  for (let i = 0; i < n; i++) {
    const u = (i * length) / n,
      a = ((i + 1) * length) / n,
      y = s.grade + 6 * (1 - i / n);
    const width = s.stairWidth * 0.5 - (i / n) * 1.4;
    for (const j of [-1, 1]) {
      const side = j * width * 0.57;
      fbox(
        out,
        'stone',
        stairs,
        u,
        a,
        y - 6 / n - 0.26,
        y,
        side - width * 0.43,
        side + width * 0.43,
        sand,
      );
      if (level > 1)
        fbox(
          out,
          'trim',
          stairs,
          u,
          a,
          y - 0.02,
          y + 0.64,
          side - 0.13 + j * width * 0.43,
          side + 0.13 + j * width * 0.43,
          chalk,
        );
    }
  }
}

function agate(out, s, level) {
  const p = s.components[0],
    y = s.grade;
  extrude(out, 'stone', p.ring, p.foundation, y + 6.02, sand);
  extrude(out, 'plaster', p.ring, y + 6.02, y + p.height, yellow);
  hip(out, p, y + p.height, p.rise, jade, level);
  facadeBays(out, p.ring, y, 6, level, 'roman');
  facadeBays(out, p.ring, y + 6.3, 5.58, level, 'neoclassical');
  if (level) ribbon(out, 'trim', p.ring, y + 5.9, y + 6.26, chalk, { offset: 0.085 });
}

function rococo(out, s, level) {
  const hermitage = s.kind === 'tsHermitage';
  const visible = hermitage ? s.components : s.components.slice(0, 1);
  for (const p of visible) {
    const y = hermitage ? s.groundPlan : p.grade;
    const h = y + p.height;
    extrude(out, 'plaster', p.ring, p.foundation, h, blue);
    facadeBays(out, p.ring, y + 0.49, p.height - 0.51, level, 'baroque');
    if (level > 0) ribbon(out, 'stone', p.ring, y - 0.06, y + 0.51, sand, { offset: 0.106 });
    if (hermitage || p.kind === 'grotto') hip(out, p, h - 0.012, p.rise * 0.69, slate, level);
  }
  if (hermitage) {
    const p = s.components[0],
      y = s.groundPlan + p.height + p.rise * 0.53;
    const r = s.domeRadius;
    lathe(
      out,
      'roof',
      s.dome,
      [
        [y, r, r],
        [y + 0.65, r * 1.04, r * 1.04],
        [y + 1.4, r * 0.87, r * 0.87],
        [y + 2.61, r * 0.6, r * 0.6],
        [y + 3.2, r * 0.55, r * 0.55],
        [y + 4.21, r * 0.4, r * 0.4],
        [y + 4.78, 0, 0],
      ],
      level ? 12 : 8,
      slate,
    );
    tower(out, 'gold', s.dome, 0.25, 6, y + 4.44, y + 5.16, brass);
  } else {
    for (const p of s.components.slice(1)) {
      const y = visible[0].grade + p.height;
      if (p.kind === 'mansard') {
        const r = Math.min(p.bounds[0][1] - p.bounds[0][0], p.bounds[1][1] - p.bounds[1][0]) * 0.52;
        cupola(out, p.center, y, r, p.rise, level, 'roof', slate);
        if (level)
          for (const f of faces(p.ring)) {
            if (f.length < 3) continue;
            const u = f.length * 0.5;
            fbox(out, 'trim', f, u - 0.97, u + 0.97, y - 0.05, y + 2.03, -0.91, 0.11, chalk);
            opening(out, f, u, y + 0.43, 1.26, 1.18, {
              head: 'round',
              glassSlot: 'recess',
              glass: recess,
              frameWidth: 0,
              sill: false,
              d: 0.135,
            });
          }
        tower(out, 'trim', p.center, 0.28, 6, y + p.rise - 0.15, y + p.rise + 0.92, chalk);
      } else hip(out, p, y + 0.083, p.rise, slate, level);
    }
  }
}

function bath(out, s, level) {
  const p = s.components[0],
    y = s.grade,
    top = y + p.height;
  extrude(out, 'plaster', p.ring, p.foundation, top, chalk);
  hip(out, p, top, p.rise * 0.78, slate, level);
  const r = s.radius;
  for (const [center, w, h] of [
    [s.mainDome, r, r * 0.73],
    [s.porchDome, r * 0.44, r * 0.41],
  ]) {
    tower(out, 'trim', center, w, level ? 12 : 8, top + 0.34, top + 1.38, chalk);
    cupola(out, center, top + 1.36, w, h, level, 'gold', brass);
    tower(out, 'gold', center, 0.124, 6, top + 1.3 + h, top + 2.11 + h, brass);
  }
  const shaft = y + 15.56,
    q = s.tower;
  lathe(
    out,
    'trim',
    q,
    [
      [y, 0.88, 0.88],
      [top, 0.72, 0.72],
      [shaft - 0.44, 0.57, 0.57],
      [shaft - 0.31, 0.91, 0.91],
      [shaft + 0.2, 0.85, 0.85],
      [shaft + 0.43, 0.48, 0.48],
      [shaft + 1.24, 0.46, 0.46],
    ],
    level > 1 ? 12 : 8,
    chalk,
  );
  lathe(
    out,
    'gold',
    q,
    [
      [shaft + 1.2, 0.48, 0.48],
      [shaft + 3.56, 0.09, 0.09],
      [shaft + 4.12, 0, 0],
    ],
    level > 1 ? 12 : 8,
    brass,
  );
  facadeBays(out, p.ring, y + 0.33, p.height - 0.32, level, 'neoclassical');
}

function arsenal(out, s, level) {
  const p = s.components[0],
    y = s.grade;
  extrude(out, 'brick', p.ring, p.foundation, y + p.height, clay, {
    topSlot: 'roof',
    topColor: slate,
  });
  facadeBays(out, p.ring, y + 0.17, p.height - 0.2, level, 'gothic');
  for (const center of s.towers) {
    const h = y + s.turretHeight;
    const r = tower(out, 'brick', center, s.radius, 8, y - 1.1, h, clay, {
      rotation: Math.atan2(p.axis[1], p.axis[0]) + Math.PI / 8,
      topSlot: 'roof',
      topColor: slate,
    });
    for (const f of faces(r)) {
      fbox(
        out,
        'brick',
        f,
        f.length * 0.16,
        f.length * 0.78,
        h - 0.07,
        h + 0.86,
        -0.47,
        0.08,
        clay,
      );
      if (level > 1) mold(out, f, h - 0.62, 0.22, tawny);
    }
    if (level > 1) facadeBays(out, r, y + 6.52, 6.4, level, 'gothic');
  }
}

function theatre(out, s, level) {
  const p = s.components[0],
    y = s.grade,
    eave = y + p.height;
  extrude(out, 'brick', p.ring, p.foundation, eave, tawny);
  hip(out, p, eave, p.rise, slate, level);
  facadeBays(out, p.ring, y + 0.18, p.height - 0.46, level, 'roman');
  if (level > 1)
    for (const f of faces(p.ring)) {
      if (f.length < 4.5) continue;
      const posts = Math.ceil(f.length / 4.65);
      for (let i = 0; i < posts; i++) {
        const u = ((i + 0.46) * f.length) / posts;
        fbox(out, 'timber', f, u - 0.12, u + 0.12, y - 0.015, eave + 0.25, 0.15, 0.39, tawny);
      }
    }
}

function village(out, s, level) {
  for (const p of s.components) {
    const y = p.grade;
    const type = p.kind === 'observatory';
    const h = y + p.height;
    extrude(out, 'plaster', p.ring, p.foundation, h, type ? chalk : yellow);
    hip(out, p, h, p.rise * (type ? 0.67 : 1), jade, level, true);
    if (type) {
      const r = Math.min(p.bounds[0][1] - p.bounds[0][0], p.bounds[1][1] - p.bounds[1][0]) * 0.126;
      lathe(
        out,
        'trim',
        p.center,
        [
          [h + 3.5, r, r],
          [h + 6.02, r * 0.87, r * 0.87],
        ],
        8,
        chalk,
      );
      lathe(
        out,
        'roof',
        p.center,
        [
          [h + 5.93, r * 1.24, r * 1.24],
          [h + 6.39, r * 0.91, r * 0.91],
          [h + 7.08, r * 0.3, r * 0.3],
          [h + p.rise, 0, 0],
        ],
        8,
        jade,
      );
      if (level > 1)
        tower(out, 'gold', p.center, 0.19, 6, h + p.rise - 0.1, h + p.rise + 0.77, brass);
    }
    if (level > 0)
      facadeBays(out, p.ring, y + 0.09, p.height - 0.13, level, type ? 'neoclassical' : 'box');
  }
}

const buildings = {
  tsCameron: gallery,
  tsAgate: agate,
  tsHermitage: rococo,
  tsGrotto: rococo,
  tsBath: bath,
  tsArsenal: arsenal,
  tsTheatre: theatre,
  tsVillage: village,
};
export function buildParkLandmark(mesh, site, detail) {
  buildings[site.kind](withFootprintCaps(mesh), site, detail);
}
