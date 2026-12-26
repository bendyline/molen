/** Edificio Mirador: ten stacked apartment blocks, red stair slots and the open plaza in the sky. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import native from './native-frame.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  slate: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.8, metallic: 0 },
  mosaic: { slot: 'wall', graph: 'tile_mosaic', roughness: 0.62, metallic: 0 },
  red: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.13 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.12 },
};

const white = rgb('d8d7d1');
const silver = rgb('979b98');
const gray = rgb('838685');
const slate = rgb('54585c');
const black = rgb('484b4e');
const speckled = rgb('6b6f71');
const red = rgb('b2372a');
const redBox = rgb('cf4d38');
const orange = rgb('d6822b');
const pane = rgb('46535a');
const shade = rgb('23282c');
const vent = rgb('8f2c20');
const corrugated = rgb('8f9596');
const frame = rgb('e3e3df');
const rail = rgb('cfd2d0');
const soffitTint = rgb('8d867b');
const roofTint = rgb('b9b8b1');
const paving = rgb('b1aa9b');
const balustrade = rgb('a9c5c8');

/** Mapped outline, model meters: southwest and northeast end, northwest and southeast face. */
const X0 = -35.6;
const X1 = 35.9;
const Z0 = -7;
const Z1 = 7.8;
const bottom = native.foundation.bottom;
const top = 63.4;

/** The four faces: `at(u, y, d)` runs along the face, up, and d meters out of it. */
const faces = {
  southeast: { at: (x, y, d) => [x, y, Z1 + d], normal: [0, 0, 1], flip: false, lo: X0, hi: X1 },
  northwest: { at: (x, y, d) => [x, y, Z0 - d], normal: [0, 0, -1], flip: true, lo: X0, hi: X1 },
  northeast: { at: (z, y, d) => [X1 + d, y, z], normal: [1, 0, 0], flip: true, lo: Z0, hi: Z1 },
  southwest: { at: (z, y, d) => [X0 - d, y, z], normal: [-1, 0, 0], flip: false, lo: Z0, hi: Z1 },
};

/** A panel in a face, seen from outside. */
function panel(out, slot, face, [u0, u1, y0, y1], d, color) {
  const [a, b] = face.flip ? [u1, u0] : [u0, u1];
  const points = [face.at(a, y0, d), face.at(b, y0, d), face.at(b, y1, d), face.at(a, y1, d)];
  quad(out, slot, points, face.normal, color);
}

/** Any upright or level panel, turned towards `normal`. */
function plate(out, slot, points, normal, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  const facing =
    (u[1] * v[2] - u[2] * v[1]) * normal[0] +
    (u[2] * v[0] - u[0] * v[2]) * normal[1] +
    (u[0] * v[1] - u[1] * v[0]) * normal[2];
  quad(out, slot, facing < 0 ? points.toReversed() : points, normal, color);
}

// ---- Blocks -----------------------------------------------------------------------------------

/**
 * Patches of one face: extent [u0, u1, y0, y1], look and windows. `rows` counts the storeys, `bays`
 * lists centre and width of the openings in meters from u0 (a third entry marks a pale perforated
 * shutter), `sill` and `rise` their height range, `from` and `to` the range that the rows divide.
 */
const plaza = 35.3;
const bridge = 49.2;
const blocks = {
  slateEnd: { slot: 'slate', color: slate },
  silver: { slot: 'concrete', color: silver },
  white: { slot: 'stone', color: white },
  black: { slot: 'slate', color: black },
  gray: { slot: 'concrete', color: gray },
  speckled: { slot: 'mosaic', color: speckled },
};

/** Repeat a group of openings along a face. */
const repeat = (group, step, count, start = 0) =>
  Array.from({ length: count }, (_, i) => group.map(([u, w]) => [start + i * step + u, w])).flat();

const mixed = [
  [
    [1.6, 1.7],
    [4.3, 0.8],
    [6.4, 0.8],
    [9.1, 1.7],
  ],
  [
    [1.2, 0.8],
    [3.6, 1.7],
    [7, 0.8],
    [9.4, 0.8],
  ],
  [
    [2.2, 1.7],
    [5.4, 0.8],
    [7.8, 1.7],
    [10, 0.8],
  ],
  [
    [1, 0.7],
    [2.4, 0.7],
    [6, 1.5],
    [9.6, 0.7],
  ],
];
const mixedRows = (step, count) => mixed.map((group) => repeat(group, step, count));
const narrow = [
  [
    [1.7, 1.9],
    [5.2, 0.7],
    [6.6, 0.7],
  ],
  [
    [1, 0.6],
    [2.2, 0.6],
    [4.9, 0.6],
    [6.4, 0.6],
  ],
];
const narrowRows = (step, count) => narrow.map((group) => repeat(group, step, count));
const slots = [
  [
    [0.9, 0.75],
    [2.1, 0.75],
    [4.3, 0.75],
  ],
  [
    [0.9, 0.75],
    [3.2, 0.75],
    [4.4, 0.75],
  ],
  [
    [1.4, 0.75],
    [3, 0.75],
  ],
];
const slotRows = (step, count) => slots.map((group) => repeat(group, step, count));

const southeast = [
  { block: 'slateEnd', at: [X0, -19.6, plaza, top], rows: 9, bays: [[4.1, 1.6], [7, 2.7], [9.7, 1.2], [12, 2], [14.4, 2.2]], dark: true }, // prettier-ignore
  { block: 'silver', at: [-19.6, X1, bridge, top], from: 50.1, to: 61.8, rows: 4, bays: mixedRows(11.1, 5) },
  { block: 'white', at: [19.5, X1, 28.9, bridge], rows: 7, bays: narrowRows(8, 2) },
  { block: 'black', at: [-14.5, 19.5, 26.4, plaza], to: 33.9, rows: 3, bays: slotRows(5.6, 6), sill: 0.12, rise: 0.72, dark: true }, // prettier-ignore
  { block: 'white', at: [X0, -14.5, 11.7, plaza], rows: 8, bays: [[1.6, 1], [3.7, 1.6], [7.2, 1.8, 1], [9.7, 1], [13, 1.1], [14.6, 1.5]] }, // prettier-ignore
  { block: 'white', at: [-14.5, 5.2, bottom, 26.4], from: 0, rows: 9, bays: [[1.4, 2], [3.4, 1.1], [5.9, 1.5, 1], [7.9, 1.7, 1], [10.6, 1.3], [12.7, 2.2], [17.3, 4]], band: true }, // prettier-ignore
  { block: 'white', at: [9.6, 14.5, bottom, 26.4], from: 0, rows: 9, bays: [[2.5, 3.8]], band: true }, // prettier-ignore
  { block: 'gray', at: [14.5, X1, 17.4, 26.4], rows: 3, bays: [[7.6, 1.2], [10.4, 1.4], [13.6, 1], [15, 1.2], [18.6, 1.1], [20.2, 1.1]] }, // prettier-ignore
  { block: 'speckled', at: [14.5, 20.5, bottom, 17.4], from: 0, rows: 6, bays: [[1.2, 1], [2.9, 1], [4.6, 1]] }, // prettier-ignore
  { block: 'speckled', at: [25.4, X1, bottom, 14.9], from: 0, rows: 5, bays: [[2.4, 1.1], [5, 1.1], [8.4, 1.1]] }, // prettier-ignore
  { block: 'speckled', at: [X0, -14.5, bottom, 11.7], from: 0, rows: 4, bays: [[2, 2.6], [6.3, 1.2], [10.6, 1.2], [13.6, 1.4], [18.4, 3]], dark: true }, // prettier-ignore
];

const northwest = [
  { block: 'slateEnd', at: [X0, -26.2, 37.6, top], rows: 8, bays: [[3.6, 0.95], [6, 0.95], [7.7, 0.95]], dark: true }, // prettier-ignore
  { block: 'silver', at: [-19.6, X1, bridge, top], from: 50.1, to: 61.8, rows: 4, bays: mixedRows(11.1, 5) },
  { block: 'white', at: [19.5, X1, 28.9, bridge], rows: 7, bays: narrowRows(8, 2) },
  { block: 'black', at: [-13.8, 19.5, 26.4, plaza], to: 33.9, rows: 3, bays: slotRows(5.5, 6), sill: 0.12, rise: 0.72, dark: true }, // prettier-ignore
  { block: 'white', at: [X0, -21, 14.1, plaza], rows: 7, bays: [[1.1, 1.1], [2.7, 1.1], [6.2, 1.6, 1], [10.3, 1.1], [11.9, 1.1]] }, // prettier-ignore
  { block: 'white', at: [-21, -13.8, 11.7, plaza], to: 34, rows: 8, bays: [[3, 1.1], [4.6, 1.1]] },
  { block: 'white', at: [-13.8, -9, bottom, 26.4], from: 0, rows: 9, bays: [[2.4, 3.6]], band: true }, // prettier-ignore
  { block: 'white', at: [-4.5, 14.5, bottom, 26.4], from: 0, rows: 9, bays: [[2.4, 3.8], [6.1, 1.7], [8.2, 1.7, 1], [12.2, 1.9], [15.6, 2.4], [17.8, 1.2]], band: true }, // prettier-ignore
  { block: 'gray', at: [14.5, X1, 17.4, 26.4], rows: 3, bays: [[2.6, 1.6], [6.2, 1], [8.4, 1.4], [13, 1.1], [15.6, 1.6], [19.2, 1.6]] }, // prettier-ignore
  { block: 'speckled', at: [14.5, X1, bottom, 17.4], from: 0, rows: 6, bays: [[1.6, 1.6], [4.1, 1.7, 1], [6.3, 1], [8.3, 1], [10.4, 1], [12.9, 1], [14.9, 1.7, 1]] }, // prettier-ignore
  { block: 'speckled', at: [X0, -26.8, bottom, 11.7], from: 0, rows: 4, bays: [[2.4, 1], [5.2, 1], [6.8, 1]] }, // prettier-ignore
  { block: 'speckled', at: [-22, -13.8, bottom, 11.7], from: 0, rows: 4, bays: [[1.5, 1.1], [4, 1], [6, 1.2]] }, // prettier-ignore
];

/** Red slots in the narrow ends, along z. */
const northeastSlot = [-1.8, 2.6];
const southwestSlot = [-2.6, 2];

const northeast = [
  { block: 'silver', at: [2.6, Z1, bridge, top], from: 50.1, to: 61.8, rows: 4, bays: [[1.2, 0.8], [3.2, 1.3]] },
  { block: 'silver', at: [Z0, -1.8, bridge, top], from: 50.1, to: 61.8, rows: 4, bays: [[2.8, 1]] },
  { block: 'white', at: [2.6, Z1, 28.9, bridge], rows: 7, bays: [[0.9, 0.8]] },
  { block: 'white', at: [Z0, -1.8, 28.9, bridge], rows: 4, bays: [[3.4, 0.8]] },
  { block: 'gray', at: [2.6, Z1, 17.4, 26.4], rows: 3, bays: [] },
  { block: 'gray', at: [Z0, -1.8, 14.9, 26.4], rows: 4, bays: [] },
  { block: 'speckled', at: [Z0, Z1, bottom, 14.9], from: 0, rows: 5, bays: [[2, 1.9], [6.8, 2.2], [9, 1], [11.8, 0.8], [13.2, 0.8]] }, // prettier-ignore
];

const southwest = [
  { block: 'slateEnd', at: [Z0, 2, 37.6, top], rows: 9, bays: [[1.7, 0.8], [6.2, 3.2]], dark: true }, // prettier-ignore
  { block: 'slateEnd', at: [2, Z1, plaza, top], rows: 10, bays: [[0.9, 0.8]], dark: true },
  { block: 'white', at: [Z0, -2.6, 14.1, plaza], rows: 7, bays: [] },
  { block: 'white', at: [2, Z1, 11.7, plaza], rows: 8, bays: [] },
  { block: 'speckled', at: [Z0, Z1, bottom, 11.7], from: 0, rows: 4, bays: [[1.8, 1.2], [6.6, 3], [11.4, 2.4]], dark: true }, // prettier-ignore
];

function patches(out, face, list, detail) {
  for (const [index, patch] of list.entries()) {
    const { slot, color } = blocks[patch.block];
    const [u0, u1, y0, y1] = patch.at;
    panel(out, slot, face, patch.at, 0, color);
    const floor = patch.from ?? y0;
    const storey = ((patch.to ?? y1) - floor) / patch.rows;
    const several = Array.isArray(patch.bays[0]?.[0]);
    const strip = patch.band ? 0.9 : 1.15;
    for (let row = 0; row < patch.rows; row++) {
      const bays = several ? patch.bays[(row + index) % patch.bays.length] : patch.bays;
      if (!bays.length) continue;
      const low = floor + storey * (row + (patch.sill ?? 0.36));
      const high = patch.rise ? low + storey * patch.rise : low + strip;
      if (detail.far) {
        // One strip a storey with the glass area of all its windows.
        const area = bays.reduce((sum, [, width]) => sum + width, 0) / (u1 - u0);
        const middle = (low + high) / 2;
        const half = ((high - low) * area) / 2;
        const tint = patch.block === 'slateEnd' ? shade : pane;
        panel(out, 'glass', face, [u0 + 0.4, u1 - 0.4, middle - half, middle + half], 0.06, tint);
        continue;
      }
      const glass = patch.block === 'slateEnd' ? shade : pane;
      for (const [centre, width, pale] of bays) {
        const a = Math.max(u0 + 0.15, u0 + centre - width / 2);
        const b = Math.min(u1 - 0.15, u0 + centre + width / 2);
        if (b - a < 0.3) continue;
        if (detail.frames && !patch.dark)
          panel(out, 'stone', face, [a - 0.09, b + 0.09, low - 0.09, high + 0.09], 0.04, frame);
        if (pale) {
          panel(out, 'stone', face, [a, b, low, high], 0.08, frame);
          continue;
        }
        panel(out, 'glass', face, [a, b, low, high], 0.08, glass);
        // Roller shutters stand at different heights.
        const drop = [0.55, 0, 0.3, 0.55, 0.75, 0, 0.4][(row * 5 + Math.round(centre * 7)) % 7];
        if (detail.shutters && !patch.dark && !patch.rise && drop)
          panel(out, 'stone', face, [a, b, high - (high - low) * drop, high], 0.12, frame);
      }
    }
  }
}

/** Column of loggias: dark openings with a pale rail. */
function loggias(out, face, [u0, u1, y0, y1], rows, detail, railing = rail) {
  const storey = (y1 - y0) / rows;
  panel(out, 'glass', face, [u0, u1, y0 + 0.25, y1 - 0.25], 0.05, railing === rail ? pane : shade);
  if (detail.far) return;
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * storey;
    const parapet = railing === rail ? 1.3 : 0.95;
    panel(out, railing === rail ? 'stone' : 'slate', face, [u0, u1, y - 0.05, y + parapet], 0.1, railing);
  }
}

// ---- Red circulation ----------------------------------------------------------------------------

/** A slot cut into a face: back, both reveals, sill and lintel. */
function recess(out, face, [u0, u1, y0, y1], depth, color, reveal = color) {
  panel(out, 'red', face, [u0, u1, y0, y1], -depth, color);
  const inward = face.at(1, 0, 0).map((v, i) => v - face.at(0, 0, 0)[i]);
  const side = (u, normal) =>
    plate(
      out,
      'red',
      [face.at(u, y0, -depth), face.at(u, y0, 0), face.at(u, y1, 0), face.at(u, y1, -depth)],
      normal,
      reveal,
    );
  side(u0, inward);
  side(
    u1,
    inward.map((v) => -v),
  );
  const level = (y, normal) =>
    plate(
      out,
      'red',
      [face.at(u0, y, -depth), face.at(u1, y, -depth), face.at(u1, y, 0), face.at(u0, y, 0)],
      normal,
      reveal,
    );
  level(y0, [0, 1, 0]);
  level(y1, [0, -1, 0]);
}

/** Red box or balcony standing out of a slot. */
function landing(out, face, [u0, u1, y0, y1], from, to, color) {
  const a = face.at(u0, y0, from);
  const b = face.at(u1, y1, to);
  box(
    out,
    'red',
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    color,
  );
}

/** Closed landing with a ventilation grille in its front. */
function cabin(out, face, [u0, u1, y0, y1], from, to, detail) {
  landing(out, face, [u0, u1, y0, y1], from, to, redBox);
  if (!detail.frames) return;
  const middle = (u0 + u1) / 2;
  panel(out, 'red', face, [middle - 0.75, middle + 0.75, y0 + 1, y1 - 0.5], to + 0.05, vent);
}

/** Enclosed stair from `upper` down to `lower` (along the face, height), standing in front of it. */
function slope(out, face, upper, lower, height, from, to, color) {
  const at = ([u, y], d, up = 0) => face.at(u, y + up, d);
  const side = (d, sign) =>
    plate(
      out,
      'red',
      [at(lower, d), at(upper, d), at(upper, d, height), at(lower, d, height)],
      face.normal.map((v) => v * sign),
      color,
    );
  side(to, 1);
  side(from, -1);
  for (const [up, sign] of [
    [height, 1],
    [0, -1],
  ]) {
    const [a, b, c] = [at(lower, from, up), at(upper, from, up), at(upper, to, up)];
    const u = b.map((v, i) => v - a[i]);
    const v = c.map((w, i) => w - b[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const scale = (Math.sign(n[1]) * sign) / Math.hypot(...n);
    const normal = n.map((w) => w * scale);
    plate(out, 'red', [a, b, c, at(lower, to, up)], normal, color);
  }
  const foot = [at(lower, from), at(lower, to), at(lower, to, height), at(lower, from, height)];
  const outward = Math.sign(lower[0] - upper[0]);
  const along = face.at(1, 0, 0).map((v, i) => (v - face.at(0, 0, 0)[i]) * outward);
  plate(out, 'red', foot, along, color);
}

/** Open storey round a corner: floor, ceiling, a red core set back, and red columns on the edge. */
function openStorey(out, { x, z, y, inner, columns }, detail) {
  const [x0, x1] = x;
  const [z0, z1] = z;
  const [y0, y1] = y;
  const [ix0, ix1] = inner.x;
  const [iz0, iz1] = inner.z;
  const level = (height, normal, color) => {
    for (const [a, b, c, d] of [
      [x0, x1, iz1, z1],
      [x0, x1, z0, iz0],
      [x0, ix0, iz0, iz1],
      [ix1, x1, iz0, iz1],
    ])
      if (b - a > 0.01 && d - c > 0.01)
        plate(
          out,
          'red',
          [
            [a, height, c],
            [b, height, c],
            [b, height, d],
            [a, height, d],
          ],
          normal,
          color,
        );
  };
  level(y0, [0, 1, 0], red);
  level(y1, [0, -1, 0], red);
  const upright = (a, b, normal) =>
    plate(
      out,
      'red',
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      normal,
      red,
    );
  if (iz1 < z1) upright([ix0, iz1], [ix1, iz1], [0, 0, 1]);
  if (iz0 > z0) upright([ix0, iz0], [ix1, iz0], [0, 0, -1]);
  if (ix1 < x1) upright([ix1, iz0], [ix1, iz1], [1, 0, 0]);
  if (ix0 > x0) upright([ix0, iz0], [ix0, iz1], [-1, 0, 0]);
  // Closed ends where the storey stops against a neighboring block.
  for (const [a, b, normal] of inner.ends) upright(a, b, normal);
  if (detail.far) return;
  for (const [cx, cz] of columns)
    box(out, 'red', [cx - 0.22, y0, cz - 0.22], [cx + 0.22, y1, cz + 0.22], redBox);
}

function circulation(out, detail) {
  // Stairs in the two long faces, with landings and an orange panel at the foot.
  for (const [face, u0, u1] of [
    [faces.southeast, 5.2, 9.6],
    [faces.northwest, -9, -4.5],
  ]) {
    recess(out, face, [u0, u1, bottom, 26.4], 1.9, red);
    landing(out, face, [u0 + 0.1, u1 - 0.1, bottom + 0.1, 4.4], -1.7, -0.25, orange);
    if (detail.far) continue;
    for (let i = 0; i < 7; i++) {
      const y = 5.8 + i * 2.93;
      landing(out, face, [u0 + 0.2, u1 - 0.9 + 0.7 * (i % 2), y, y + 1.05], -1.7, 0.35, redBox);
    }
  }

  // Northwest: the stair beside the slate block, from the sky plaza to the roof.
  recess(out, faces.northwest, [-26.2, -19.6, 37.6, top - 0.6], 3.4, red, slate);
  panel(out, 'red', faces.northwest, [-26.2, -19.6, top - 0.6, top], 0, red);
  for (let i = 0; i < 4; i++) {
    const y = 38.4 + i * 5.85;
    cabin(out, faces.northwest, [-25.7, -22.3, y, y + 3.1], -3.2, 1.1, detail);
    if (!detail.far)
      landing(out, faces.northwest, [-25.2, -21.4, y + 4.2, y + 5.1], -3.2, 0.7, red);
  }

  // Northeast end: one slot from the roof down to the open storey above the speckled base.
  recess(out, faces.northeast, [...northeastSlot, 28.9, top - 0.6], 3, red);
  panel(out, 'red', faces.northeast, [...northeastSlot, top - 0.6, top], 0, red);
  recess(out, faces.northeast, [...northeastSlot, 14.9, 26.4], 3, red);
  for (const y of [17.9, 23.3, 29.2, 34.9, 40.6, 46.3])
    cabin(out, faces.northeast, [-1.4, 2.2, y, y + 2.9], -2.8, 1.25, detail);

  // Southwest end: the slot in the white block, with four boxes flush with the wall.
  recess(out, faces.southwest, [...southwestSlot, 14.1, plaza], 2.6, red);
  for (const y of [15.4, 20.7, 26, 31.3])
    cabin(out, faces.southwest, [-2.2, 1.6, y, y + 3.1], -2.4, 0.12, detail);

  // Southeast corner: boxes and stairs beside the speckled base.
  recess(out, faces.southeast, [20.5, 25.4, bottom, 14.9], 2.4, red);
  for (const y of [1.4, 6, 10.6])
    cabin(out, faces.southeast, [21, 24.9, y, y + 2.9], -2.2, 0.9, detail);
  // Northwest corner: one box over an enclosed stair that comes down along the wall.
  recess(out, faces.northwest, [-26.8, -22, bottom, 11.7], 2.4, red);
  cabin(out, faces.northwest, [-26.4, -22.4, 7.4, 11.2], -2.2, 1.6, detail);
  landing(out, faces.northwest, [-26.4, -22.4, 3.4, 5.9], -2.2, 1.9, redBox);
  slope(out, faces.northwest, [-26.4, 3.4], [-31.4, bottom], 2.5, 0.35, 1.9, redBox);

  // Open storeys between the blocks.
  const inset = 2.6;
  openStorey(
    out,
    {
      x: [19.5, X1],
      z: [Z0, Z1],
      y: [26.4, 28.9],
      inner: {
        x: [19.5, X1 - inset],
        z: [Z0 + inset, Z1 - inset],
        ends: [
          [[19.5, Z1 - inset], [19.5, Z1], [1, 0, 0]],
          [[19.5, Z0], [19.5, Z0 + inset], [1, 0, 0]],
        ],
      },
      columns: [
        [35.5, 7.4],
        [31, 7.4],
        [26.8, 7.4],
        [22.8, 7.4],
        [35.5, 3],
        [35.5, -2.4],
        [35.5, -6.6],
        [31, -6.6],
        [26.8, -6.6],
        [22.8, -6.6],
      ],
    },
    detail,
  );
  openStorey(
    out,
    {
      x: [20.5, X1],
      z: [2.6, Z1],
      y: [14.9, 17.4],
      inner: {
        x: [20.5, X1 - inset],
        z: [2.6, Z1 - inset],
        ends: [
          [[20.5, Z1 - inset], [20.5, Z1], [1, 0, 0]],
          [[X1 - inset, 2.6], [X1, 2.6], [0, 0, 1]],
        ],
      },
      columns: [
        [35.5, 7.4],
        [31, 7.4],
        [26.8, 7.4],
        [35.5, 3.1],
      ],
    },
    detail,
  );
  for (const [y0, y1, z1] of [
    [35.3, 37.6, 2],
    [11.7, 14.1, 2],
  ])
    openStorey(
      out,
      {
        x: [X0, -21],
        z: [Z0, z1],
        y: [y0, y1],
        inner: {
          x: [X0 + inset, -21],
          z: [Z0 + inset, z1],
          ends: [
            [[-21, Z0], [-21, Z0 + inset], [-1, 0, 0]],
            [[X0, z1], [X0 + inset, z1], [0, 0, -1]],
          ],
        },
        columns: [
          [-35.2, -6.6],
          [-31.4, -6.6],
          [-27.6, -6.6],
          [-24, -6.6],
          [-35.2, -2.8],
          [-35.2, 1.6],
        ],
      },
      detail,
    );
  // The slot runs up into the open storey; its last meters close against the slate block.
  panel(out, 'slate', faces.northwest, [-21, -19.6, plaza, 37.6], 0, slate);
}

// ---- Sky plaza and roof -----------------------------------------------------------------------

function level(out, slot, x0, x1, y, up, color) {
  plate(
    out,
    slot,
    [
      [x0, y, Z0],
      [x1, y, Z0],
      [x1, y, Z1],
      [x0, y, Z1],
    ],
    [0, up, 0],
    color,
  );
}

function skyPlaza(out, detail) {
  const [x0, x1] = [-19.6, 19.5];
  level(out, 'paving', x0, x1, plaza, 1, paving);
  level(out, 'stone', x0, x1, bridge, -1, soffitTint);
  level(out, 'paving', X0, X1, top, 1, roofTint);
  // Jambs of the opening: slate to the southwest, white to the northeast.
  const jamb = (x, normal, slot, color) =>
    plate(
      out,
      slot,
      [
        [x, plaza, Z0],
        [x, plaza, Z1],
        [x, bridge, Z1],
        [x, bridge, Z0],
      ],
      normal,
      color,
    );
  jamb(x0, [1, 0, 0], 'slate', slate);
  jamb(x1, [-1, 0, 0], 'stone', white);
  for (const z of [Z0 + 0.15, Z1 - 0.15])
    box(out, 'glass', [x0, plaza - 0.02, z - 0.05], [x1, plaza + 1.5, z + 0.05], balustrade);
  if (detail.far) return;
  for (const [x, normal] of [
    [x0 + 0.06, [1, 0, 0]],
    [x1 - 0.06, [-1, 0, 0]],
  ])
    for (const y of [37, 40, 43, 46])
      for (const z of [-3.4, 3.8])
        plate(
          out,
          'glass',
          [
            [x, y, z - 0.45],
            [x, y, z + 0.45],
            [x, y + 1.15, z + 0.45],
            [x, y + 1.15, z - 0.45],
          ],
          normal,
          pane,
        );
}

function build(out, detail) {
  patches(out, faces.southeast, southeast, detail);
  patches(out, faces.northwest, northwest, detail);
  patches(out, faces.northeast, northeast, detail);
  patches(out, faces.southwest, southwest, detail);
  loggias(out, faces.southeast, [-19.7, -15.2, 11.9, 33.8], 8, detail);
  loggias(out, faces.southeast, [15, 19.4, 17.6, 26.2], 3, detail);
  loggias(out, faces.southeast, [-34.9, -32.5, plaza + 0.2, top - 0.6], 9, detail, slate);
  // Corrugated parapet of the sky plaza, under the glass balustrade.
  for (const face of [faces.southeast, faces.northwest])
    panel(out, 'concrete', face, [-19.6, 19.5, 33.95, plaza], 0.15, corrugated);
  circulation(out, detail);
  skyPlaza(out, detail);
}

export const buildSkyline = (out) => build(out, { far: true });
export const buildDistrict = (out) => build(out, {});
export const buildStreet = (out) => build(out, { frames: true });
export const buildCloseup = (out) => build(out, { frames: true, shutters: true });
