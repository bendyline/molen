import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  centroid,
  gableOverQuad,
  loft,
  oculus,
  pane,
} from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  cream: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  bronze: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const red = rgb('a67360'),
  warm = rgb('a96e55'),
  light = rgb('d5c5ab');
const limestone = rgb('cbb99d'),
  shadow = rgb('5c5147'),
  panes = rgb('56676a'),
  roof = rgb('9c6855');
const greyRoof = rgb('736a61'),
  copper = rgb('709284'),
  basin = rgb('788477');
const { parts, floor, axis } = site;
const place = (u, v) => [u * axis[0] - v * axis[1], u * axis[1] + v * axis[0]];
const west = (u) => facade(place(u, 0), [-axis[1], axis[0]]);
const tintRoof = { overhang: 0.23, endSlot: 'brick', endColor: red };
const roofEdge = { overhang: 0.07, endSlot: 'cream', endColor: light };

function flat(out, slot, f, l, r, y0, y1, d, color) {
  if (r - l > 0.001 && y1 - y0 > 0.001)
    quad4(out, slot, f.P(l, y0, d), f.P(r, y0, d), f.P(r, y1, d), f.P(l, y1, d), color);
}
function sash(out, f, u, y, w, h, level, head = 'round') {
  if (level < 3) {
    pane(out, f, u, floor + y, w, h, {
      head,
      level,
      panel: 'glass',
      frame: 'stone',
      field: panes,
      surround: limestone,
      depth: 0.057,
    });
    return;
  }
  opening(out, f, u, floor + y, w, h, {
    head,
    glassSlot: 'glass',
    frameSlot: 'stone',
    glass: panes,
    frame: limestone,
    frameWidth: 0.12,
    frameDepth: 0.125,
    d: 0.057,
    sill: false,
    mullions: level > 2 ? 1 : 0,
    mullionColor: limestone,
  });
}
function rose(out, f, u, y, r, level, pattern = false) {
  oculus(out, f, u, floor + y, r, {
    level,
    frame: 'stone',
    border: limestone,
    panel: 'glass',
    field: panes,
    ribs: pattern ? 6 : 0,
    depth: 0.08,
  });
}

function front(out, mesh, level) {
  const f = west(-23.43);
  const left = -13.19,
    right = 18.15,
    middle = 2.2,
    eave = floor + 13.8,
    peak = floor + 23;
  fbox(out, 'brick', f, left, right, floor - 0.77, eave, -2.52, 0.032, red);
  tri(out, 'brick', f.P(left, eave, 0.031), f.P(right, eave, 0.031), f.P(middle, peak, 0.031), red);
  tri(out, 'brick', f.P(right, eave, -0.42), f.P(left, eave, -0.42), f.P(middle, peak, -0.42), red);
  for (const [a, b, y] of [
    [left, middle, peak],
    [middle, right, eave],
  ]) {
    const aY = a === middle ? peak : eave;
    quad4(
      out,
      'brick',
      f.P(b, y, 0.031),
      f.P(a, aY, 0.031),
      f.P(a, aY, -0.42),
      f.P(b, y, -0.42),
      red,
    );
    quad4(
      out,
      'stone',
      f.P(a, aY - 0.28, 0.17),
      f.P(b, y - 0.28, 0.17),
      f.P(b, y + 0.11, 0.17),
      f.P(a, aY + 0.11, 0.17),
      limestone,
    );
    if (level > 1) {
      for (let i = 1; i < 14; i++) {
        const u = a + ((b - a) * i) / 14,
          h = aY + ((y - aY) * i) / 14;
        fbox(out, 'stone', f, u - 0.115, u + 0.115, h - 0.66, h - 0.25, 0.019, 0.29, limestone);
      }
    }
  }
  if (level === 0) return;
  for (const u of [left + 0.29, -6.34, 10.64, right - 0.27])
    fbox(out, 'brick', f, u - 0.23, u + 0.23, floor, floor + 17.35, -0.02, 0.42, warm);
  for (const u of [-9.85, 7.11, 13.42]) {
    flat(out, 'cream', f, u - 1.29, u + 1.29, floor + 2.36, floor + 8.95, 0.047, light);
    sash(out, f, u, 2.6, 1.91, 6.13, level, 'pointed');
  }
  for (const [u, y, r] of [
    [2.06, 11.47, 2.22],
    [2.11, 19.26, 0.98],
    [-8.9, 13.58, 0.92],
    [8.7, 15.27, 0.92],
    [14.62, 13.3, 0.87],
  ])
    rose(out, f, u, y, r, level, u === 2.06);
  const u = 2.11,
    half = 2.26;
  opening(out, f, u, floor + 0.26, 3.46, 5.57, {
    head: 'round',
    glassSlot: 'oak',
    frameSlot: 'stone',
    glass: shadow,
    frame: light,
    frameWidth: 0.32,
    frameDepth: 0.22,
    sill: false,
    d: 0.11,
  });
  for (const sign of [-1, 1]) {
    const [x, , z] = f.P(u + sign * 2.17, 0, 1.13);
    tower(mesh, 'stone', [x, z], 0.25, level > 1 ? 12 : 7, floor + 0.12, floor + 5.04, light);
    fbox(
      out,
      'stone',
      f,
      u + sign * 2.17 - 0.41,
      u + sign * 2.17 + 0.41,
      floor - 0.06,
      floor + 0.2,
      0.71,
      1.55,
      limestone,
    );
  }
  const curve = roundArch(half, level === 1 ? 8 : 14);
  for (let i = 1; i < curve.length; i++) {
    const a = curve[i - 1],
      b = curve[i];
    quad4(
      out,
      'bronze',
      f.P(u + b[0], floor + 5.04 + b[1], 1.4),
      f.P(u + a[0], floor + 5.04 + a[1], 1.4),
      f.P(u + a[0], floor + 5.04 + a[1], 0.14),
      f.P(u + b[0], floor + 5.04 + b[1], 0.14),
      copper,
    );
  }
  fbox(out, 'stone', f, u - 2.43, u + 2.43, floor + 4.77, floor + 5.1, 0.016, 1.43, limestone);
}

function apse(out, id, level) {
  const p = parts[id];
  const rim = outwardRing(p.ring).filter((_, i) => level > 1 || i % (level === 0 ? 3 : 2) === 0);
  if (level < 2) {
    loft(
      out,
      'brick',
      rim,
      [
        [floor - 0.75, 1],
        [floor + 11.8, 1],
      ],
      red,
    );
    loft(
      out,
      'cream',
      rim,
      [
        [floor + 11.8, 1],
        [floor + 15.45, 1],
      ],
      light,
    );
    loft(
      out,
      'tile',
      rim,
      [
        [floor + 15.45, 1.056],
        [floor + 19.03, 0],
      ],
      greyRoof,
    );
    return;
  }
  loft(
    out,
    'brick',
    rim,
    [
      [floor - 0.86, 1],
      [floor + 4.86, 1],
      [floor + 5.2, 1.017],
      [floor + 5.43, 1],
      [floor + 11.6, 1],
      [floor + 11.87, 1.026],
    ],
    red,
  );
  loft(
    out,
    'cream',
    rim,
    [
      [floor + 11.86, 1.025],
      [floor + 15.38, 1],
    ],
    light,
  );
  loft(
    out,
    'tile',
    rim,
    [
      [floor + 15.36, 1],
      [floor + 15.37, 1.055],
      [floor + 15.84, 1.06],
      [floor + 18.7, 0.53],
      [floor + 19.12, 0],
    ],
    greyRoof,
  );
  if (level === 0) return;
  for (let i = 0; i < rim.length; i++) {
    const f = wallFace(rim[i], rim[(i + 1) % rim.length]);
    if (f.length < 0.59 || f.length > 2.9) continue;
    fbox(out, 'brick', f, -0.07, 0.075, floor + 5.35, floor + 15.55, 0.012, 0.16, warm);
    if (i % (level === 2 ? 3 : 2) === 0)
      rose(out, f, f.length * 0.5, 13.82, Math.min(0.39, f.length * 0.29), level, true);
    if (level === 3 && i % 2 === 0)
      rose(out, f, f.length * 0.5, 3.15, Math.min(0.43, f.length * 0.29), level, false);
  }
  for (const y of [5.43, 11.3, 11.84, 15.51])
    loft(
      out,
      'stone',
      rim,
      [
        [floor + y - 0.11, 1.025],
        [floor + y + 0.11, 1.035],
      ],
      limestone,
    );
}

function tribune(out, mesh, level) {
  const south = place(31.01, 1.18);
  const square = [
    place(19.4, -10.65),
    place(42.47, -10.65),
    place(42.47, 12.92),
    place(19.4, 12.92),
  ];
  extrude(mesh, 'brick', square, floor - 0.62, floor + 27.01, red);
  const datum = outwardRing(square);
  if (level > 0)
    for (let i = 0; i < datum.length; i++) {
      const f = wallFace(datum[i], datum[(i + 1) % datum.length]);
      for (const y of [15.4, 20, 26.53])
        fbox(
          out,
          'stone',
          f,
          0.015,
          f.length - 0.015,
          floor + y - 0.13,
          floor + y + 0.16,
          0.016,
          0.38,
          limestone,
        );
      const field = (f.length - 0.9) / 5;
      for (let j = 0; j < 5; j++) {
        const u = 0.45 + (j + 0.5) * field;
        flat(
          out,
          'cream',
          f,
          u - field * 0.42,
          u + field * 0.42,
          floor + 20.4,
          floor + 25.25,
          0.027,
          light,
        );
        if (level > 1) rose(out, f, u, 22.84, 0.49, level);
        fbox(
          out,
          'brick',
          f,
          u - field * 0.5 - 0.1,
          u - field * 0.5 + 0.1,
          floor + 15.6,
          floor + 26.4,
          0,
          0.18,
          warm,
        );
      }
    }
  const drum = parts[1137607944].ring.filter((_, i) => level > 1 || i % 2 === 0);
  const plaza = outwardRing(drum);
  loft(
    out,
    'brick',
    drum,
    [
      [floor + 26.9, 1.018],
      [floor + 28.24, 1],
      [floor + 34.57, 1],
    ],
    red,
  );
  loft(
    out,
    'stone',
    drum,
    [
      [floor + 28.41, 1.023],
      [floor + 28.6, 1.032],
    ],
    limestone,
  );
  loft(
    out,
    'stone',
    drum,
    [
      [floor + 30.32, 1.025],
      [floor + 30.52, 1.039],
    ],
    limestone,
  );
  loft(
    out,
    'tile',
    drum,
    [
      [floor + 34.52, 1],
      [floor + 34.56, 1.042],
      [floor + 35.12, 1.054],
      [floor + 37.59, 0.65],
      [floor + 39.84, 0.21],
    ],
    greyRoof,
    true,
  );
  if (level > 0)
    for (let i = 0; i < plaza.length; i++) {
      const f = wallFace(plaza[i], plaza[(i + 1) % plaza.length]);
      if (f.length < 1.58) continue;
      sash(out, f, f.length * 0.5, 30.74, Math.min(1.35, 0.44 * f.length), 3.22, level);
      for (const u of [0.16, f.length - 0.16])
        fbox(
          out,
          'stone',
          f,
          u - 0.065,
          u + 0.065,
          floor + 30.45,
          floor + 34.3,
          0.017,
          0.19,
          light,
        );
      if (level > 1)
        flat(out, 'cream', f, 0.24, f.length - 0.24, floor + 29.11, floor + 29.79, 0.018, light);
    }
  const towerBase = parts[1416828585].ring;
  const lantern = parts[1416828584].ring;
  loft(
    out,
    'stone',
    towerBase,
    [
      [floor + 37.45, 0.66],
      [floor + 39.83, 1],
      [floor + 40.3, 0.84],
    ],
    limestone,
  );
  loft(
    out,
    'stone',
    lantern,
    [
      [floor + 40.12, 1],
      [floor + 44.53, 1],
    ],
    light,
  );
  loft(
    out,
    'tile',
    lantern,
    [
      [floor + 44.49, 1.083],
      [floor + 45.13, 1.05],
      [floor + 46.25, 0.23],
    ],
    greyRoof,
    true,
  );
  if (level > 0) {
    const edges = outwardRing(lantern);
    for (let i = 0; i < edges.length; i++) {
      const f = wallFace(edges[i], edges[(i + 1) % edges.length]);
      sash(out, f, f.length * 0.5, 40.81, Math.min(0.46, f.length * 0.55), 3.21, level);
    }
  }
  const tip = facade(south, axis);
  fbox(out, 'stone', tip, -0.065, 0.065, floor + 46.1, floor + 48.02, -0.068, 0.068, limestone);
  fbox(out, 'stone', tip, -0.41, 0.41, floor + 47.48, floor + 47.6, -0.06, 0.06, limestone);
}

function cloisterArcade(out, mesh, ring, level) {
  const inner = outwardRing(ring).reverse();
  for (let e = 0; e < inner.length; e++) {
    const f = wallFace(inner[e], inner[(e + 1) % inner.length]);
    if (f.length < 4.15) continue;
    const num = Math.max(1, Math.round(f.length / 3.15));
    const pitch = f.length / num,
      half = (pitch - 0.34) * 0.5;
    const arch = roundArch(half, [3, 4, 4, 12][level]);
    const high = floor + 4.18,
      spring = floor + 2.35;
    for (let j = 0; j < num; j++) {
      const center = (j + 0.5) * pitch;
      for (let k = 1; k < arch.length; k++) {
        const [a, y] = arch[k - 1],
          [b, h] = arch[k];
        quad4(
          out,
          'cream',
          f.P(center + a, spring + y, 0),
          f.P(center + b, spring + h, 0),
          f.P(center + b, high, 0),
          f.P(center + a, high, 0),
          light,
        );
        if (level > 2) {
          quad4(
            out,
            'stone',
            f.P(center + b, spring + h, 0),
            f.P(center + a, spring + y, 0),
            f.P(center + a, spring + y, -0.28),
            f.P(center + b, spring + h, -0.28),
            limestone,
          );
          const du = 0.11 / half;
          quad4(
            out,
            'brick',
            f.P(center + a, spring + y, 0.032),
            f.P(center + b, spring + h, 0.032),
            f.P(center + b * (1 + du), spring + h + 0.114, 0.032),
            f.P(center + a * (1 + du), spring + y + 0.114, 0.032),
            warm,
          );
        }
      }
      const u = j * pitch + 0.045;
      const [x, , z] = f.P(u, 0, -0.02);
      tower(
        mesh,
        'stone',
        [x, z],
        0.177,
        level === 3 ? 9 : 6,
        floor + 0.09,
        spring + 0.06,
        limestone,
      );
      if (level > 0)
        fbox(
          out,
          'stone',
          f,
          u - 0.23,
          u + 0.23,
          spring - 0.18,
          spring + 0.055,
          -0.27,
          0.19,
          light,
        );
    }
  }
}

function monastery(out, mesh, level) {
  const { monastery, courts } = site;
  if (level < 2) {
    extrude(mesh, 'cream', site.monasteryCoarse, floor - 0.69, floor + 8.55, light, {
      holes: courts,
      topSlot: 'tile',
      topColor: roof,
    });
    return;
  }
  const width = level === 0 ? 1 : 1.093;
  const expanded = courts.map((court, i) => {
    if (i === 2) return court;
    const [x, z] = centroid(court);
    return court.map(([a, b]) => [x + (a - x) * width, z + (b - z) * width]);
  });
  extrude(mesh, 'cream', monastery, floor - 0.69, floor + 4.15, light, {
    holes: expanded,
    top: false,
  });
  extrude(mesh, 'cream', monastery, floor + 4.15, floor + 8.55, light, {
    holes: courts,
    topSlot: 'tile',
    topColor: roof,
  });
  const outer = outwardRing(monastery);
  if (level > 0) {
    for (let i = 0; i < outer.length; i++) {
      const f = wallFace(outer[i], outer[(i + 1) % outer.length]);
      if (f.length < 3.4) continue;
      const n = Math.max(1, Math.round(f.length / (level === 2 ? 6.8 : 4.6)));
      for (let j = 0; j < n; j++)
        sash(out, f, (f.length * (j + 0.5)) / n, 5.39, 0.81, 1.62, level, 'flat');
      if (level > 1)
        fbox(
          out,
          'stone',
          f,
          0.04,
          f.length - 0.04,
          floor + 8.31,
          floor + 8.55,
          -0.12,
          0.18,
          limestone,
        );
    }
    if (level > 1) for (const court of courts.slice(0, 2)) cloisterArcade(out, mesh, court, level);
    const [x, z] = site.fountain;
    const sides = level === 2 ? 12 : 24;
    const rim = Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * i) / sides;
      return [x + 1.43 * Math.cos(t), z + 1.43 * Math.sin(t)];
    });
    const pool = rim.map(([a, b]) => [x + (a - x) * 0.82, z + (b - z) * 0.82]);
    const grade = site.fountainGrade;
    extrude(mesh, 'stone', rim, grade - 0.12, grade + 0.67, limestone, { holes: [pool] });
    extrude(mesh, 'glass', pool, grade + 0.09, grade + 0.44, basin);
  }
  // Main roofs are low and leave all three traced courts completely open.
  for (const { start, end, width } of site.cloisterRoofs)
    gableRoof(
      out,
      'tile',
      start,
      end,
      width,
      floor + 8.48,
      floor + 8.48 + width * 0.34,
      roof,
      roofEdge,
    );
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(
    mesh,
    'brick',
    level === 0 ? site.outlineCoarse : site.outline,
    floor - 0.84,
    floor + 4.51,
    red,
    { top: false },
  );
  extrude(mesh, 'brick', parts[19382651].ring, floor - 0.38, floor + 11.61, red);
  const nave = parts[19382637].ring;
  extrude(mesh, 'brick', nave, floor + 8.24, floor + 19.05, red, { top: false });
  if (nave.length === 4)
    gableOverQuad(out, 'tile', nave, floor + 19.05, floor + 22.23, roof, tintRoof);
  else
    gableRoof(
      out,
      'tile',
      place(-21.08, 2.18),
      place(19.4, 2.18),
      11.14,
      floor + 19.05,
      floor + 22.23,
      roof,
      tintRoof,
    );
  for (const v of [-8.9, 13.15])
    gableRoof(
      out,
      'tile',
      place(-21.17, v),
      place(19.6, v),
      9.74,
      floor + 11.27,
      floor + 14.09,
      roof,
      tintRoof,
    );
  if (level > 1)
    for (const [sign, v] of [
      [-1, -15.23],
      [1, 18.24],
    ]) {
      const f = facade(place(-0.38, v), sign > 0 ? axis : axis.map((x) => -x));
      for (const u of [-17.4, -11.6, -5.8, 0, 5.8, 11.6, 17.4]) {
        sash(out, f, u, 3.38, 1.77, 5.09, level, 'pointed');
        if (level > 1)
          fbox(out, 'brick', f, u + 2.5, u + 2.89, floor + 0.67, floor + 11.42, 0.018, 0.57, warm);
      }
    }
  front(out, mesh, level);
  tribune(out, mesh, level);
  for (const id of [19382648, 19382649, 19382650]) apse(out, id, level);
  for (const id of [19382640, 19382641, 19382644, 19382645, 19382646, 19382647]) {
    if (level === 0 && id !== 19382647) continue;
    const p = parts[id],
      y = p.height;
    extrude(mesh, 'brick', p.ring, floor - 0.52, floor + y, red);
    loft(
      out,
      'tile',
      p.ring,
      [
        [floor + y - 0.06, 1.08],
        [floor + y + 1.35, 0],
      ],
      greyRoof,
    );
  }
  monastery(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
