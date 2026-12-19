import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  block,
  edge,
  face,
  mix,
  palette,
  panel,
  plane,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { outline } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);

export const surfaces = {
  brick: surface('wall', 'brick_flemish', 0.88),
  tile: surface('roof', 'tile_flat', 0.91),
  limestone: surface('trim', 'stone_limestone_raw', 0.86),
  granite: surface('foundation', 'stone_granite', 0.92),
  joinery: surface('trim', 'wood_plain', 0.84),
  enamel: surface('trim', 'metal_painted', 0.72),
};

const ink = palette({
  faceBrick: '95685c',
  shadedBrick: '80584d',
  fanBrick: 'a77665',
  fanShadow: '805b50',
  foundation: '666766',
  mortar: 'a28e7d',
  roof: '9b513a',
  flashing: '6e493e',
  limestone: 'e4e0cf',
  weathered: 'c3bca7',
  surround: 'eeeadd',
  shutter: '303f3a',
  glass: '4a6469',
  paleGlass: '788e90',
  curtain: 'b2b5ac',
  inside: '273332',
  plaque: '303c36',
  lettering: 'eae9e0',
  gold: 'be9a56',
  stork: 'e0dac3',
  birdPanel: '889393',
  iron: '41433d',
});
const facade = plane(0, 1);
const eaves = 6.36;
const basement = -0.33;
const roofHeight = 9.23;
const signY = 4.19;
const aperture = [
  { center: -1.76, width: 1.39, low: 1.32, high: 3.64, columns: 2, rows: 4 },
  { center: 0.21, width: 1.04, low: 0.04, high: 3.64, columns: 1, rows: 2, door: true },
  { center: 2.1, width: 1.32, low: 0.69, high: 3.6, columns: 2, rows: 4 },
  { center: -1.1, width: 1.22, low: 4.84, high: 6.56, columns: 2, rows: 3 },
  { center: 1.2, width: 1.23, low: 4.82, high: 6.53, columns: 2, rows: 3 },
  { center: 0.02, width: 0.83, low: 7.15, high: 8.26, columns: 2, rows: 3 },
  { center: -1.76, width: 1.34, low: 0.03, high: 0.6, columns: 2, rows: 1, basement: true },
];

function frontProfile(lod) {
  const [[left], [right]] = outline;
  const shoulder = [
    [3.22, 6.5],
    [2.96, 6.58],
    [2.64, 6.7],
    [2.35, 6.89],
    [2.1, 7.17],
    [1.88, 7.5],
    [1.7, 7.93],
    [1.55, 8.47],
    [1.43, 9.12],
    [1.43, 9.4],
  ];
  const shoulders = lod === 0 ? shoulder.filter((_, index) => index % 3 === 0) : shoulder;
  const samples = [6, 10, 16, 26, 32][lod];
  const crown = Array.from({ length: samples + 1 }, (_, i) => {
    const angle = Math.PI - (Math.PI * i) / samples;
    return [1.22 * Math.cos(angle), 9.42 + 0.59 * Math.sin(angle)];
  });
  return {
    top: [
      [left, 6.5],
      ...shoulders.map(([x, y]) => [-x, y]),
      ...crown,
      ...[...shoulders].reverse(),
      [right, 6.5],
    ],
    crown,
    shoulders,
  };
}

function facadeShape(out, slot, shell, holes, depth, color) {
  const points = [...shell];
  const starts = [];
  for (const hole of holes) {
    starts.push(points.length);
    points.push(...hole);
  }
  const index = earcut(points.flat(), starts);
  for (let i = 0; i < index.length; i += 3) {
    const triangle = index.slice(i, i + 3).map((k) => facade.p(...points[k], depth));
    face(out, slot, triangle, facade.normal, color);
  }
}

function volume(out, lod, gable, holes) {
  const [[left], [right]] = outline;
  const front = [[left, basement], [right, basement], ...[...gable.top].reverse()];
  facadeShape(out, 'brick', front, holes, 0, ink.faceBrick);
  const side = areaSign(outline);
  for (let i = 1; i < outline.length; i++) {
    const w = edge(outline[i], outline[(i + 1) % outline.length], side);
    panel(out, 'brick', w, 0, w.length, basement, eaves, 0, ink.shadedBrick);
  }
  for (let i = 0; i < gable.top.length - 1; i++) {
    const [a, b] = [gable.top[i], gable.top[i + 1]];
    face(
      out,
      'brick',
      [facade.p(...a, -0.28), facade.p(...b, -0.28), facade.p(...b, 0), facade.p(...a, 0)],
      [0, 1, 0],
      ink.fanBrick,
    );
  }
  const zBack = outline[2][1];
  const zFront = -0.28;
  const crest = (z) => [mix(0.01, -0.04, z / zBack), roofHeight, z];
  const atSide = (z, i) => [mix(outline[i][0], outline[3 - i][0], z / zBack), eaves, z];
  const bellBack = [[left, eaves], [right, eaves], ...[...gable.top].reverse()];
  const masonry = earcut(bellBack.flat());
  for (let i = 0; i < masonry.length; i += 3) {
    const points = masonry.slice(i, i + 3).map((index) => [...bellBack[index], zFront]);
    face(out, 'brick', points, [0, 0, -1], ink.shadedBrick);
  }
  // The shallower shoulders leave parts of the roof end visible. Close this end in brick.
  face(
    out,
    'brick',
    [atSide(zFront, 0), atSide(zFront, 1), crest(zFront)],
    [0, 0, 1],
    ink.shadedBrick,
  );
  for (const i of [0, 1]) {
    face(
      out,
      'tile',
      [atSide(zFront, i), atSide(zBack, i), crest(zBack), crest(zFront)],
      [0, 1, 0],
      ink.roof,
    );
    if (lod >= 2) {
      beam(out, 'enamel', atSide(zFront, i), atSide(zBack, i), 0.064, 0.087, ink.flashing);
    }
  }
  face(
    out,
    'brick',
    [atSide(zBack, 1), atSide(zBack, 0), crest(zBack)],
    [0, 0, -1],
    ink.shadedBrick,
  );
  if (lod >= 1) beam(out, 'tile', crest(zFront), crest(zBack), 0.11, 0.14, ink.roof);
  if (lod >= 3) {
    const seams = lod === 4 ? 44 : 28;
    for (let i = 0; i < seams; i++) {
      const z = mix(zFront, zBack + 0.04, (i + 0.66) / seams);
      const p = crest(z);
      beam(
        out,
        'tile',
        [p[0] - 0.071, p[1] + 0.046, z],
        [p[0] + 0.071, p[1] + 0.046, z],
        0.046,
        0.053,
        ink.flashing,
      );
    }
  }
}

function windowBounds({ center, width, low, high }) {
  return [
    [center - width / 2, low],
    [center + width / 2, low],
    [center + width / 2, high],
    [center - width / 2, high],
  ];
}

function sash(out, item, lod) {
  const [left, bottom] = windowBounds(item)[0];
  const [right, top] = windowBounds(item)[2];
  const depth = -0.15;
  const lining = item.basement ? 'granite' : 'limestone';
  const broad = item.basement ? 0.057 : 0.093;
  const broadTop = item.basement ? 0.065 : 0.094;
  const inset = 0.075;
  panel(
    out,
    'enamel',
    facade,
    left - 0.015,
    right + 0.015,
    bottom - 0.012,
    top + 0.012,
    depth - 0.021,
    ink.inside,
  );
  for (const [l, r, y0, y1] of [
    [left - broad, left + inset, bottom, top],
    [right - inset, right + broad, bottom, top],
    [left - broad, right + broad, top - inset, top + broadTop],
    [left - broad, right + broad, bottom - broad, bottom + inset],
  ]) {
    if (lod >= 1) trimBlock(out, lining, facade, l, r, y0, y1, depth, 0.037, ink.surround);
    else panel(out, lining, facade, l, r, y0, y1, 0.022, ink.surround);
  }
  panel(
    out,
    'joinery',
    facade,
    left + inset,
    right - inset,
    bottom + inset,
    top - inset,
    depth + 0.004,
    ink.shutter,
  );
  const pad = 0.13;
  if (item.door) {
    panel(
      out,
      'enamel',
      facade,
      left + pad,
      right - pad,
      bottom + (top - bottom) * 0.53,
      top - pad,
      depth + 0.022,
      ink.inside,
    );
    panel(
      out,
      'limestone',
      facade,
      left + inset,
      right - inset,
      bottom + (top - bottom) * 0.55,
      bottom + (top - bottom) * 0.55 + 0.08,
      depth + 0.03,
      ink.surround,
    );
    if (lod >= 2)
      beam(
        out,
        'enamel',
        [right - 0.19, bottom + 1.1, depth + 0.07],
        [right - 0.19, bottom + 1.24, depth + 0.07],
        0.04,
        0.035,
        ink.gold,
      );
  } else {
    panel(
      out,
      'enamel',
      facade,
      left + pad,
      right - pad,
      bottom + pad,
      top - pad,
      depth + 0.024,
      item.basement ? ink.inside : ink.glass,
    );
    if (!item.basement && lod >= 2 && item.low >= 4.5) {
      panel(
        out,
        'enamel',
        facade,
        left + pad,
        right - pad,
        bottom + pad,
        top - 0.26,
        depth + 0.027,
        ink.paleGlass,
      );
      if (lod >= 3)
        panel(
          out,
          'enamel',
          facade,
          left + pad,
          right - pad,
          bottom + pad,
          bottom + 0.47,
          depth + 0.029,
          ink.curtain,
        );
    }
  }
  const visibleRows = lod === 0 ? Math.min(item.rows, 2) : item.rows;
  if (!item.door) {
    for (let i = 1; i < visibleRows; i++) {
      const y = mix(bottom + pad, top - pad, i / visibleRows);
      panel(
        out,
        'joinery',
        facade,
        left + pad,
        right - pad,
        y - 0.024,
        y + 0.024,
        depth + 0.042,
        ink.shutter,
      );
    }
    for (let i = 1; i < item.columns; i++) {
      const x = mix(left + pad, right - pad, i / item.columns);
      panel(
        out,
        'joinery',
        facade,
        x - 0.024,
        x + 0.024,
        bottom + pad,
        top - pad,
        depth + 0.043,
        ink.shutter,
      );
    }
  }
  if (!item.door && !item.basement && lod >= 1) {
    trimBlock(
      out,
      lining,
      facade,
      left - 0.13,
      right + 0.13,
      bottom - 0.104,
      bottom - 0.05,
      -0.06,
      0.083,
      ink.surround,
    );
  }
  if (lod < 2) return;
  const archWidth = (right - left) / 2 + 0.12;
  const n = lod === 4 ? Math.ceil(archWidth * 30) : lod === 3 ? Math.ceil(archWidth * 17) : 8;
  const archPoint = (part, row) => {
    const u = part / n;
    return [
      item.center + (2 * u - 1) * (archWidth + row * 0.038),
      top + 0.086 + Math.sin(Math.PI * u) * 0.075 + 0.145 * row,
    ];
  };
  for (let i = 0; i < n; i++) {
    const a = [
      archPoint(i + 0.09, 0),
      archPoint(i + 0.91, 0),
      archPoint(i + 0.91, 1),
      archPoint(i + 0.09, 1),
    ];
    face(
      out,
      'brick',
      a.map((p) => facade.p(...p, 0.006)),
      facade.normal,
      i % 5 === 0 ? ink.fanShadow : ink.fanBrick,
    );
  }
}

function ornaments(out, lod, { crown, shoulders }) {
  const chosen = (i, ratio = 1) => [i * ratio, 6.51];
  for (const side of [-1, 1]) {
    const x = side * 3.22;
    block(out, 'limestone', x - 0.13, 6.44, -0.06, 0.26, 0.14, 0.155, ink.weathered);
    const points = Array.from({ length: lod >= 3 ? 15 : 7 }, (_, i) => {
      const t = i / ((lod >= 3 ? 15 : 7) - 1),
        a = (0.5 + 1.56 * t) * Math.PI;
      const radius = 0.142 * (1 - 0.47 * t);
      return [x + side * Math.cos(a) * radius, 6.71 + Math.sin(a) * radius, 0.034];
    });
    beamPath(out, 'limestone', points, 0.085, 0.115, ink.weathered);
    if (lod >= 2) {
      beamPath(
        out,
        'brick',
        [[x, 6.49, 0.02], ...shoulders.map(([u, y]) => [side * u, y, 0.02])].slice(1),
        0.055,
        0.105,
        ink.fanShadow,
      );
      for (const [y, xb] of [
        [6.12, 2.75],
        [7.93, 0.99],
      ]) {
        beam(
          out,
          'enamel',
          [side * xb, y - 0.27, 0.032],
          [side * xb, y + 0.26, 0.033],
          0.022,
          0.035,
          ink.iron,
        );
      }
    }
  }
  const capstones = [[-1.53, 9.42], ...crown, [1.53, 9.42]];
  beamPath(
    out,
    'limestone',
    capstones.map(([x, y]) => [x, y, 0.05]),
    0.12,
    0.22,
    ink.limestone,
  );
  if (lod >= 1)
    beamPath(
      out,
      'limestone',
      crown.map(([x, y]) => [x, y + 0.052, 0.075]),
      0.052,
      0.21,
      ink.weathered,
    );
  const [a, b] = [-0.22, 0.22];
  trimBlock(out, 'limestone', facade, a - 0.03, b + 0.03, 9.04, 9.69, 0.003, 0.037, ink.weathered);
  panel(out, 'enamel', facade, a, b, 9.08, 9.65, 0.044, ink.birdPanel);
  trimBlock(out, 'limestone', facade, -0.27, 0.27, 5.83, 6.57, 0.001, 0.038, ink.limestone);
  if (lod >= 1) {
    const feathers = [
      [0.03, 9.3],
      [0.13, 9.54],
      [0.12, 9.58],
      [-0.02, 9.54],
      [-0.14, 9.34],
      [-0.12, 9.24],
    ];
    facadeShape(out, 'limestone', feathers, [], 0.054, ink.stork);
    for (const side of [-1, 1])
      beam(
        out,
        'enamel',
        [side * 0.031, 9.26, 0.054],
        [side * 0.055, 9.1, 0.057],
        0.014,
        0.014,
        ink.gold,
      );
    beam(out, 'enamel', [0.115, 9.57, 0.055], [0.166, 9.548, 0.057], 0.014, 0.014, ink.gold);
  }
  if (lod >= 2) {
    const top = [0, 6.47, 0.056];
    for (let i = -3; i <= 3; i++)
      beam(
        out,
        'enamel',
        top,
        [0.069 * i, 5.91 + 0.035 * Math.abs(i), 0.057],
        0.009,
        0.012,
        ink.gold,
      );
    beam(out, 'enamel', top, [-0.045, 6.24, 0.102], 0.026, 0.026, ink.iron);
    if (lod >= 3) sphere(out, 'enamel', top, [0.064, 0.064, 0.023], ink.gold, 9, 5);
  }
}

function sign(out, lod) {
  trimBlock(
    out,
    'limestone',
    facade,
    -1.19,
    1.19,
    signY - 0.07,
    signY + 0.41,
    0.003,
    0.092,
    ink.surround,
  );
  const board = [
    [-1.1, signY + 0.031],
    [-1.03, signY - 0.018],
    [1.02, signY - 0.018],
    [1.1, signY + 0.039],
    [1.1, signY + 0.29],
    [1.02, signY + 0.35],
    [-1.02, signY + 0.35],
    [-1.1, signY + 0.29],
  ];
  facadeShape(out, 'enamel', board, [], 0.098, ink.plaque);
  if (lod >= 1) {
    const width = 1.99,
      height = 0.227,
      base = signY + 0.051,
      z = 0.112;
    lettering(out, 'PLANETARIUM', {
      width,
      height,
      y: base,
      z,
      color: ink.lettering,
      slot: 'enamel',
      stroke: 0.021,
    });
    // Shared figures have no U, so the local sign supplies the open rounded letter.
    const cell = width / 11,
      glyphWidth = 0.75 * cell,
      left = 3.5 * cell;
    const u = [
      [0, 1],
      [0, 0.26],
      [0.2, 0.05],
      [0.5, 0],
      [0.8, 0.05],
      [1, 0.26],
      [1, 1],
    ];
    beamPath(
      out,
      'enamel',
      u.map(([x, y]) => [left + x * glyphWidth, base + y * height, z]),
      0.021,
      0.02,
      ink.lettering,
    );
  }
}

function build(out, lod) {
  const gable = frontProfile(lod);
  volume(out, lod, gable, aperture.map(windowBounds));
  for (const item of aperture) sash(out, item, lod);
  ornaments(out, lod, gable);
  sign(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = outward((out) => build(out, 4));
