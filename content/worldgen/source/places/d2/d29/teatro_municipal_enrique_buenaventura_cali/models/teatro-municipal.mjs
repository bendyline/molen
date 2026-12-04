/** Carrera 5 theatre frontage and its connected auditorium and service wings. */
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  box,
  profile,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  limestone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.82 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.39 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.47, roughness: 0.73 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
};

const yellow = rgb('e7bd6d');
const golden = rgb('dfb05f');
const ivory = rgb('f2e9d9');
const shadow = rgb('b6a597');
const base = rgb('ae9d8d');
const extension = rgb('d4c3aa');
const slate = rgb('a36e58');
const glass = rgb('3a4c51');
const door = rgb('49372d');
const iron = rgb('383c38');
const frontZ = 37.1;
const entry = -0.65;

export const outline = [
  [-17.047, 33.658],
  [-14.588, -30.652],
  [20.999, -34.269],
  [25.18, 33.734],
  [13.223, 34.91],
  [11.269, 37.1],
  [-13.143, 37.1],
];
export const stair = [-12.45, 36.9, 10.8, 39.72];
export const footing = -8.65;

function ledge(out, a, b, y, height, depth, color = ivory) {
  beam(out, 'limestone', [a[0], y, a[1]], [b[0], y, b[1]], depth, height, color);
}

function perimeter(out, y, height, depth, color = ivory, from = 0, count = outline.length) {
  for (let edge = from; edge < from + count; edge++) {
    const i = edge % outline.length;
    ledge(out, outline[i], outline[(i + 1) % outline.length], y, height, depth, color);
  }
}

function pointOnEdge(a, b, t, y, offset = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const d = Math.hypot(dx, dz);
  return [a[0] + t * dx + (offset * dz) / d, y, a[1] + t * dz - (offset * dx) / d];
}

function wallOpening(out, point, width, base, spring, archHeight, tier, slot, face) {
  const segments = [5, 8, 12, 16][tier];
  const inside = (a, r, depth) => point(r * Math.cos(a), spring + archHeight * Math.sin(a), depth);
  const outer = (a, depth) =>
    point((width + 0.16) * Math.cos(a), spring + (archHeight + 0.18) * Math.sin(a), depth);
  const depth = 0.024;
  const mold = 0.091;
  quad4(
    out,
    slot,
    point(-width, base, depth),
    point(width, base, depth),
    point(width, spring, depth),
    point(-width, spring, depth),
    face,
  );
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * i) / segments,
      b = (Math.PI * (i + 1)) / segments;
    tri(out, slot, point(0, spring, depth), inside(a, width, depth), inside(b, width, depth), face);
    quad4(
      out,
      'limestone',
      inside(a, width, mold),
      outer(a, mold),
      outer(b, mold),
      inside(b, width, mold),
      ivory,
    );
  }
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -width - 0.16 : width;
    quad4(
      out,
      'limestone',
      point(x0, base, mold),
      point(x0 + 0.16, base, mold),
      point(x0 + 0.16, spring, mold),
      point(x0, spring, mold),
      ivory,
    );
  }
  if (tier) {
    beam(
      out,
      slot,
      point(0, base + 0.04, 0.052),
      point(0, spring + archHeight - 0.04, 0.052),
      0.064,
      0.064,
      slot === 'timber' ? shadow : iron,
    );
    beam(
      out,
      'limestone',
      point(-width - 0.26, base - 0.07, 0.07),
      point(width + 0.26, base - 0.07, 0.07),
      0.22,
      0.13,
      ivory,
    );
  }
  if (tier >= 2)
    beam(
      out,
      slot,
      point(-width, spring, 0.054),
      point(width, spring, 0.054),
      0.06,
      0.074,
      slot === 'timber' ? shadow : iron,
    );
}

function column(out, x, bottom, top, r, z, tier) {
  const pedestal = 0.72 * r;
  box(
    out,
    'limestone',
    [x - r * 1.14, bottom, z - r * 1.14],
    [x + r * 1.14, bottom + pedestal, z + r * 1.14],
    ivory,
  );
  const rings = [
    [bottom + pedestal, r, r, 'limestone', ivory],
    [bottom + 1.2 * r, r * 0.77, r * 0.77, 'limestone', ivory],
    [top - 1.04 * r, r * 0.62, r * 0.62, 'limestone', ivory],
    [top - 0.5 * r, r * 0.92, r * 0.92, 'limestone', ivory],
    [top, r * 0.98, r * 0.98, 'limestone', ivory],
  ];
  profile(out, rings, [6, 8, 12, 16][tier], [x, z]);
  if (tier >= 2) {
    const detailCount = tier === 2 ? 5 : 8;
    for (let i = 0; i < detailCount; i++) {
      const a = (2 * Math.PI * i) / detailCount;
      const p0 = [x + Math.cos(a) * r * 0.77, bottom + 1.37 * r, z + Math.sin(a) * r * 0.77];
      const p1 = [x + Math.cos(a) * r * 0.63, top - 1.0 * r, z + Math.sin(a) * r * 0.63];
      tube(out, 'limestone', p0, p1, 0.024, shadow, 3);
    }
  }
}

function steps(out) {
  const [a, back, b, front] = stair;
  box(out, 'plinth', [a, -1.57, back], [b, -0.35, front], base);
  for (let i = 0; i < 4; i++) {
    const bottom = -0.36 + i * 0.155;
    box(out, 'limestone', [a, bottom, back], [b, bottom + 0.16, front - i * 0.56], ivory);
  }
}

function solid(out, slot, footprint, low, high, tint, cover = slot, topColor = tint) {
  extrude(out, slot, footprint, low, high, tint, { top: false });
  const [x, z] = footprint.reduce(
    ([sumX, sumZ], [u, v]) => [sumX + u / footprint.length, sumZ + v / footprint.length],
    [0, 0],
  );
  const center = [x, high, z];
  for (let i = 0; i < footprint.length; i++) {
    const a = footprint[i],
      b = footprint[(i + 1) % footprint.length];
    tri(out, cover, center, [b[0], high, b[1]], [a[0], high, a[1]], topColor);
  }
}

function massing(out, tier) {
  solid(out, 'plinth', outline, footing, 0.19, base);
  solid(out, 'stucco', outline, 0.17, 15.95, extension, 'roof', slate);
  solid(
    out,
    'stucco',
    [
      [-12.5, -20],
      [10.9, -24],
      [12.75, 20],
      [-12.9, 23],
    ],
    15.93,
    18.3,
    golden,
    'roof',
    slate,
  );
  solid(
    out,
    'stucco',
    [
      [-11.3, -29.1],
      [11.5, -30.12],
      [11.5, -14.9],
      [-11.6, -14.9],
    ],
    15.93,
    20.2,
    extension,
    'roof',
    slate,
  );
  box(out, 'stucco', [-13.16, 0.19, 36.89], [11.28, 15.94, 37.12], yellow);
  box(out, 'stucco', [-13.75, 15.76, 34.77], [11.87, 17.2, 37.42], golden);
  perimeter(out, 15.42, 0.6, 0.37, shadow);
  perimeter(out, 15.9, 0.35, 0.54);
  ledge(out, [-13.82, 37.54], [11.9, 37.54], 17.21, 0.28, 0.52);
  if (tier) {
    perimeter(out, 6.46, 0.22, 0.18, ivory, 3, 4);
    perimeter(out, 1.44, 0.32, 0.18, shadow, 3, 4);
    ledge(out, [-13.51, 37.36], [11.58, 37.36], 13.74, 0.23, 0.34);
  }
}

function flags(out, tier) {
  const flags = [
    [entry - 4.25, ['f7d94a', '3353a1', 'ad2f34']],
    [entry, ['f8f2e6', '52974d', '4782b3']],
    [entry + 4.25, ['64a7cb', 'bb4b4e', '7daf46']],
  ];
  for (const [x, colors] of flags) {
    tube(out, 'metal', [x, 17.29, 36.2], [x, 20.48, 36.2], 0.046, iron, tier < 2 ? 4 : 6);
    for (let i = 0; i < 3; i++) {
      const y = 20.4 - i * 0.35;
      const a = [x, y, 36.2],
        b = [x + 1.38, y + 0.04, 36.1],
        c = [x + 1.36, y - 0.31, 36.1],
        e = [x, y - 0.35, 36.2];
      quad4(out, 'pane', a, e, c, b, rgb(colors[i]));
      quad4(out, 'pane', b, c, e, a, rgb(colors[i]));
    }
  }
}

function frontage(out, tier) {
  steps(out);
  const center = [-8.15, entry, 6.85];
  const piers = [-12.2, -4.43, 3.22, 10.79];
  const point = (x, z) => (dx, y, depth) => [x + dx, y, z + depth];
  for (const x of center) {
    wallOpening(out, point(x, 37.122), 2.12, 0.26, 3.25, 1.71, tier, 'timber', door);
    wallOpening(out, point(x, 37.122), 1.74, 7.66, 10.21, 1.44, tier, 'pane', glass);
  }
  for (const x of piers) {
    column(out, x, 0.26, 6.24, 0.67, 37.53, tier);
    if (tier) column(out, x, 7.18, 13.29, 0.51, 37.34, tier);
    else box(out, 'limestone', [x - 0.39, 7.18, 37.13], [x + 0.39, 13.29, 37.68], ivory);
  }
  box(out, 'limestone', [-13.06, 6.12, 37.04], [11.63, 6.72, 38.42], ivory);
  box(out, 'limestone', [-12.13, 6.72, 37.78], [10.71, 7.07, 38.32], shadow);
  box(out, 'limestone', [-13.42, 13.29, 37.01], [11.95, 13.82, 38.13], ivory);
  box(out, 'limestone', [-2.6, 15.91, 37.41], [1.24, 16.68, 37.66], ivory);
  if (tier) {
    flags(out, tier);
    for (const x of [-8.2, -6.9, -5.6, -4.3, -3, -1.7, -0.4, 0.9, 2.2, 3.5, 4.8, 6.1, 7.4, 8.7]) {
      box(out, 'limestone', [x - 0.1, 6.81, 38.12], [x + 0.1, 7.58, 38.34], ivory);
    }
    box(out, 'limestone', [-9.08, 7.49, 38.11], [9.8, 7.65, 38.37], ivory);
    for (const x of [-11.8, 9.65]) {
      box(out, 'metal', [x - 0.16, 3.29, 37.93], [x + 0.16, 3.88, 38.21], iron);
      box(out, 'pane', [x - 0.13, 3.39, 38.197], [x + 0.13, 3.78, 38.214], rgb('e0b470'));
      beam(out, 'metal', [x, 3.3, 37.12], [x, 3.58, 38.12], 0.09, 0.09, iron);
    }
  }
  if (tier >= 2) {
    const crest = (x, y, w, h) => {
      const p = [x, y - h, 37.725],
        q = [x - w, y + 0.25 * h, 37.725],
        r = [x, y + h, 37.725],
        s = [x + w, y + 0.25 * h, 37.725];
      quad4(out, 'limestone', p, s, r, q, shadow);
      tube(out, 'limestone', q, r, 0.145, ivory, 6);
      tube(out, 'limestone', r, s, 0.145, ivory, 6);
    };
    crest(entry, 16.57, 1.26, 1.19);
    crest(entry - 2.43, 16.11, 1.17, 0.52);
    crest(entry + 2.43, 16.11, 1.17, 0.52);
    for (let i = 0; i < 22; i++) {
      const x = -12.4 + i * 1.08;
      box(out, 'limestone', [x - 0.136, 13.92, 37.15], [x + 0.136, 14.15, 37.51], ivory);
    }
  }
}

function rectangle(out, point, y, w, h) {
  quad4(
    out,
    'pane',
    point(-w, y, 0.025),
    point(w, y, 0.025),
    point(w, y + h, 0.025),
    point(-w, y + h, 0.025),
    glass,
  );
  beam(
    out,
    'limestone',
    point(-w - 0.13, y - 0.08, 0.064),
    point(w + 0.13, y - 0.08, 0.064),
    0.16,
    0.13,
    ivory,
  );
}

function sideDetail(out, tier) {
  const fronts = [3, 4, 6];
  for (const i of fronts) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bays = i === 3 ? 3 : 1;
    for (let j = 0; j < bays; j++) {
      const t = (j + 1) / (bays + 1);
      const point = (x, y, depth) => pointOnEdge(a, b, t - x / length, y, depth);
      wallOpening(out, point, i === 3 ? 1.19 : 0.64, 1.12, 3.16, 1.16, tier, 'pane', glass);
      wallOpening(out, point, i === 3 ? 1.21 : 0.65, 7.75, 10.24, 1.15, tier, 'pane', glass);
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = outline[i],
      b = outline[i + 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = i === 1 ? 7 : 10;
    for (let j = 1; j < count; j++) {
      const point = (x, y, depth) => pointOnEdge(a, b, j / count - x / l, y, depth);
      rectangle(out, point, 9.26, i === 1 ? 1.23 : 0.93, i === 1 ? 2.06 : 2.73);
      if (i !== 1) rectangle(out, point, 4.13, 0.84, 1.64);
      if (tier >= 2 && j % 2 === 0 && i === 0) rectangle(out, point, -1.24, 1.04, 1.28);
      if (tier >= 2 && j % 2 === 0 && i === 1) rectangle(out, point, -3.23, 1.2, 0.82);
    }
  }
  if (tier >= 2) {
    perimeter(out, 11.91, 0.17, 0.15, ivory, 0, 3);
    perimeter(out, 6.83, 0.22, 0.15, shadow, 0, 3);
  }
}

function build(out, tier) {
  massing(out, tier);
  frontage(out, tier);
  if (tier) sideDetail(out, tier);
  if (tier === 3) {
    for (const [x, z] of [
      [-12.7, -17.4],
      [11.2, 7.2],
      [19.1, 13.6],
      [17.2, -16.1],
    ])
      box(out, 'roof', [x - 0.85, 15.92, z - 0.77], [x + 0.85, 16.42, z + 0.77], slate);
    for (const x of [-8.15, entry, 6.85]) {
      beam(out, 'timber', [x - 1.55, 0.77, 37.174], [x + 1.55, 0.77, 37.174], 0.055, 0.062, shadow);
      beam(out, 'timber', [x - 1.55, 2.37, 37.174], [x + 1.55, 2.37, 37.174], 0.055, 0.062, shadow);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
