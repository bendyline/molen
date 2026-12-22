/** Estádio 11 de Novembro, its curved steel shell, open bowl and ground entrances. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.11, roughness: 0.67 },
  rail: { slot: 'trim', graph: 'metal_stainless', metallic: 0.19, roughness: 0.62 },
  surface: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.84 },
};

const footprint = [
  { outer: [-63.917, 114.86], inner: [-55, 63.883], side: false, corner: true },
  { outer: [-81.973, 110.517], inner: [-65.019, 61.475], side: false, corner: true },
  { outer: [-99.116, 103.391], inner: [-74.815, 57.407], side: false, corner: false },
  { outer: [-114.946, 93.671], inner: [-83.854, 51.854], side: false, corner: false },
  { outer: [-129.05, 81.598], inner: [-91.914, 44.949], side: false, corner: false },
  { outer: [-141.084, 67.457], inner: [-98.793, 36.878], side: false, corner: false },
  { outer: [-150.757, 51.612], inner: [-104.315, 27.817], side: false, corner: false },
  { outer: [-157.826, 34.437], inner: [-108.356, 18.009], side: false, corner: false },
  { outer: [-162.123, 16.381], inner: [-110.816, 7.684], side: false, corner: false },
  { outer: [-163.537, -2.136], inner: [-111.617, -2.894], side: false, corner: false },
  { outer: [-162.023, -20.641], inner: [-110.76, -13.461], side: false, corner: false },
  { outer: [-157.637, -38.686], inner: [-108.256, -23.775], side: false, corner: false },
  { outer: [-150.479, -55.817], inner: [-104.159, -33.562], side: false, corner: false },
  { outer: [-140.727, -71.618], inner: [-98.593, -42.589], side: false, corner: false },
  { outer: [-128.616, -85.704], inner: [-91.669, -50.627], side: false, corner: false },
  { outer: [-114.456, -97.7], inner: [-83.576, -57.488], side: false, corner: false },
  { outer: [-98.582, -107.343], inner: [-74.515, -62.997], side: false, corner: true },
  { outer: [-81.405, -114.381], inner: [-64.696, -67.011], side: false, corner: true },
  { outer: [-63.327, -118.636], inner: [-54.889, -69.32], side: true, corner: false },
  { outer: [53.848, -118.438], inner: [49.172, -68.88], side: false, corner: true },
  { outer: [73.362, -115.183], inner: [58.312, -66.813], side: false, corner: true },
  { outer: [90.739, -108.223], inner: [68.219, -62.843], side: false, corner: false },
  { outer: [106.791, -98.591], inner: [77.37, -57.356], side: false, corner: false },
  { outer: [121.118, -86.55], inner: [85.541, -50.484], side: false, corner: false },
  { outer: [133.363, -72.388], inner: [92.52, -42.413], side: false, corner: false },
  { outer: [143.204, -56.466], inner: [98.131, -33.331], side: false, corner: false },
  { outer: [150.406, -39.191], inner: [102.238, -23.478], side: false, corner: false },
  { outer: [154.781, -20.993], inner: [104.732, -13.098], side: false, corner: false },
  { outer: [156.217, -2.322], inner: [105.556, -2.454], side: false, corner: false },
  { outer: [154.681, 16.326], inner: [104.676, 8.179], side: false, corner: false },
  { outer: [150.217, 34.503], inner: [102.138, 18.548], side: false, corner: false },
  { outer: [141.668, 52.624], inner: [97.975, 28.378], side: false, corner: false },
  { outer: [131.749, 68.491], inner: [92.32, 37.427], side: false, corner: false },
  { outer: [119.437, 82.598], inner: [85.296, 45.465], side: false, corner: false },
  { outer: [105.044, 94.573], inner: [77.091, 52.294], side: false, corner: false },
  { outer: [90.205, 103.237], inner: [67.908, 57.737], side: false, corner: true },
  { outer: [73.674, 110.989], inner: [57.978, 61.662], side: false, corner: true },
  { outer: [53.258, 115.905], inner: [48.738, 63.707], side: true, corner: false },
];
const pale = rgb('c1bdb0');
const silver = rgb('b9b6a9');
const roofRed = rgb('ba6b66');
const roofGold = rgb('c6ab70');
const darkSteel = rgb('3e5359');
const recess = rgb('38433d');
const seatsGold = rgb('b2955d');
const seatsRed = rgb('ae5d51');
const track = rgb('975849');
const grass = rgb('4e793d');
const turfLine = rgb('d2d6be');
const gray = rgb('89867f');
export const fieldY = -3.7;
const shellProfile = [
  [0.9, 0.06],
  [0.98, 5.0],
  [1, 10.5],
  [0.95, 16.7],
  [0.77, 22.6],
  [0.51, 27.5],
  [0.22, 30.5],
  [0, 31.45],
];
const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const tint = (color, factor) => color.map((value) => value * factor);

function patch(out, slot, points, color, outward) {
  let normal = normalFor(...points.slice(0, 3));
  if (outward && normal.reduce((sum, value, index) => sum + value * outward[index], 0) < 0) {
    points = points.toReversed();
    normal = normalFor(...points.slice(0, 3));
  }
  quad(out, slot, points, normal, color);
}

function annulus(out, slot, inside, outside, color, direction) {
  for (let index = 0; index < inside.length; index++) {
    const next = (index + 1) % inside.length;
    patch(
      out,
      slot,
      [inside[index], inside[next], outside[next], outside[index]],
      typeof color === 'function' ? color(index) : color,
      direction,
    );
  }
}

function trackCurve(y, radius, count) {
  const points = [];
  for (const side of [1, -1]) {
    for (let index = 0; index < count / 2; index++) {
      const a = (side > 0 ? Math.PI : 0) - (Math.PI * index) / (count / 2 - 1);
      points.push([side * 42.195 + radius * Math.sin(a), y, -radius * Math.cos(a)]);
    }
  }
  return points;
}

function field(out, detail) {
  const n = detail.segments;
  const field = trackCurve(fieldY, 36.66, n);
  for (let index = 0; index < field.length; index++) {
    const points = [[0, fieldY, 0], field[(index + 1) % field.length], field[index]];
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'surface',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      grass,
    );
  }
  const outer = trackCurve(fieldY, 46.9, n);
  annulus(out, 'surface', field, outer, track, [0, 1, 0]);
  annulus(out, 'base', outer, trackCurve(fieldY, 50.1, n), gray, [0, 1, 0]);
  if (detail.fieldLines) {
    for (let index = 0; index < 8; index += detail.trackLanes) {
      const r = 36.81 + 1.22 * index;
      annulus(
        out,
        'surface',
        trackCurve(fieldY + 0.019, r, n),
        trackCurve(fieldY + 0.019, r + 0.064, n),
        turfLine,
        [0, 1, 0],
      );
    }
    for (const z of [-34, 34])
      box(
        out,
        'surface',
        [-52.5, fieldY + 0.018, z - 0.058],
        [52.5, fieldY + 0.033, z + 0.058],
        turfLine,
      );
    for (const x of [-52.5, 0, 52.5])
      box(
        out,
        'surface',
        [x - 0.058, fieldY + 0.018, -34],
        [x + 0.058, fieldY + 0.033, 34],
        turfLine,
      );
    const circle = (radius) =>
      Array.from({ length: n }, (_, i) => [
        radius * Math.cos((i * Math.PI * 2) / n),
        fieldY + 0.024,
        radius * Math.sin((i * Math.PI * 2) / n),
      ]);
    annulus(out, 'surface', circle(9.08), circle(9.15), turfLine, [0, 1, 0]);
    for (const sign of [-1, 1]) {
      const [left, right] = [sign * 52.5, sign * 36].sort((a, b) => a - b);
      for (const z of [-20.16, 20.16])
        box(
          out,
          'surface',
          [left, fieldY + 0.018, z - 0.061],
          [right, fieldY + 0.035, z + 0.061],
          turfLine,
        );
      box(
        out,
        'surface',
        [sign * 36 - 0.06, fieldY + 0.018, -20.16],
        [sign * 36 + 0.06, fieldY + 0.035, 20.16],
        turfLine,
      );
      if (detail.slats) {
        for (const z of [-3.66, 3.66])
          tube(
            out,
            'surface',
            [sign * 52.58, fieldY, z],
            [sign * 52.58, fieldY + 2.44, z],
            0.058,
            turfLine,
            5,
          );
        tube(
          out,
          'surface',
          [sign * 52.58, fieldY + 2.44, -3.66],
          [sign * 52.58, fieldY + 2.44, 3.66],
          0.058,
          turfLine,
          5,
        );
      }
    }
  }
}

function bowl(out, detail) {
  const n = detail.segments;
  const frame = (y, cap, extent) =>
    trackCurve(y, cap, n).map(([x, y, z]) => [(x * extent) / (cap + 42.195), y, z]);
  const tiers = [
    { low: [fieldY + 0.27, 50.1, 92.3], high: [10.8, 73.1, 125.5], upper: false },
    { low: [15.4, 78.5, 130], high: [22.0, 93.1, 143], upper: true },
  ];
  for (const { low, high, upper } of tiers) {
    const count = upper ? detail.highRows : detail.lowRows;
    for (let row = 0; row < count; row++) {
      const a = mix(low, high, row / count),
        b = mix(low, high, (row + 1) / count);
      const lowRing = frame(...a),
        riser = frame(b[0], a[1], a[2]),
        highRing = frame(...b);
      if (detail.fieldLines) annulus(out, 'concrete', lowRing, riser, pale);
      annulus(
        out,
        'surface',
        detail.fieldLines ? riser : lowRing,
        highRing,
        (index) => {
          const z = lowRing[index][2];
          const x = lowRing[index][0];
          if (detail.fieldLines && index % Math.max(2, Math.floor(n / 20)) === 0) return pale;
          if (!upper && Math.abs(x) < 66 && Math.abs(z) > 45 && Math.floor(x / 12.8) % 3 !== 0)
            return seatsRed;
          return tint(seatsGold, 0.93 + 0.037 * ((row + index) % 3));
        },
        [0, 1, 0],
      );
    }
  }
  const lower = frame(...tiers[0].high),
    upper = frame(...tiers[1].low);
  const concourse = lower.map(([x, y, z]) => [x * 1.014, y + 0.62, z * 1.022]);
  annulus(out, 'concrete', lower, concourse, pale, [0, 1, 0]);
  annulus(
    out,
    'concrete',
    concourse,
    upper.map(([x, y, z]) => [x, y - 0.36, z]),
    recess,
  );
  annulus(
    out,
    'concrete',
    upper.map(([x, y, z]) => [x, y - 0.36, z]),
    upper,
    pale,
  );
  if (!detail.fieldLines) return;
  for (const sign of [-1, 1]) {
    const ends = [sign * 126.5, sign * 129.1].sort((a, b) => a - b);
    box(out, 'concrete', [ends[0], 21.7, -13.2], [ends[1], 26.25, 13.2], pale);
    box(out, 'surface', [ends[0] - 0.16, 22.42, -10.5], [ends[1] + 0.16, 25.63, 10.5], recess);
  }
}

function shellPoint(a, b, along, across, heightOffset = 0) {
  const i = Math.min(shellProfile.length - 2, Math.floor(across));
  const [reach, height] = mix(shellProfile[i], shellProfile[i + 1], across - i);
  const [x, z] = mix(mix(a.inner, b.inner, along), mix(a.outer, b.outer, along), reach);
  return [x, height + heightOffset, z];
}

function shellPanel(out, a, b, start, end, from, to, color, back = false) {
  const offset = back ? -0.1 : 0;
  const points = [
    shellPoint(a, b, start, from, offset),
    shellPoint(a, b, end, from, offset),
    shellPoint(a, b, end, to, offset),
    shellPoint(a, b, start, to, offset),
  ];
  const [x, , z] = points[0],
    side = back ? -1 : 1;
  patch(out, 'roof', points, color, [x * side, 105 * side, z * side]);
}

function shell(out, detail) {
  const openings = [];
  for (let i = 0; i < footprint.length; i++) {
    const a = footprint[i],
      b = footprint[(i + 1) % footprint.length];
    const count = a.side ? detail.sideBays : 1;
    for (let bay = 0; bay < count; bay++) {
      const l = bay / count,
        r = (bay + 1) / count;
      const isEntry = a.side && Math.abs((l + r) * 0.5 - 0.5) < 0.12;
      const from = isEntry ? 1 : 0;
      const strip = (a.side || a.corner) && (bay % 2 === 0 || !a.corner);
      for (let band = from; band < 7; band++) {
        if (!detail.slats) {
          const seam = l + (detail.shownRibs ? 0.029 / count : 0);
          if (strip && band >= 2 && detail.shownRibs) {
            const m = (r - l) * 0.16;
            shellPanel(out, a, b, seam, l + m, band, band + 1, roofGold);
            shellPanel(out, a, b, l + m, r - m, band, band + 1, roofRed);
            shellPanel(out, a, b, r - m, r, band, band + 1, roofGold);
          } else {
            const color = strip && band >= 2 ? (bay % 4 === 3 ? roofGold : roofRed) : silver;
            shellPanel(out, a, b, seam, r, band, band + 1, color);
          }
          if (detail.shownRibs) shellPanel(out, a, b, l, seam, band, band + 1, darkSteel);
          continue;
        }
        if (strip && band >= 2) {
          const m = (r - l) * (bay % 2 === 0 ? 0.17 : 0.21);
          shellPanel(out, a, b, l, l + m, band, band + 1, roofGold);
          shellPanel(out, a, b, l + m, r - m, band, band + 1, roofRed);
          shellPanel(out, a, b, r - m, r, band, band + 1, roofGold);
          shellPanel(out, a, b, l, r, band, band + 1, tint(roofRed, 0.58), true);
        } else {
          for (let slat = 0; slat < detail.slats; slat++) {
            const v = band + slat / detail.slats;
            shellPanel(out, a, b, l, r, v, v + 0.63 / detail.slats, silver);
            shellPanel(out, a, b, l, r, v, v + 0.63 / detail.slats, tint(silver, 0.75), true);
          }
        }
      }
      if (isEntry)
        openings.push([
          shellPoint(a, b, l + 0.06 / count, 0),
          shellPoint(a, b, r - 0.06 / count, 0),
        ]);
      if (!detail.frames) continue;
      beam(out, 'rail', shellPoint(a, b, l, 7), shellPoint(a, b, r, 7), 0.38, 0.42, pale);
      for (let band = 0; band < 7; band++) {
        beam(
          out,
          'rail',
          shellPoint(a, b, l, band, 0.025),
          shellPoint(a, b, l, band + 1, 0.025),
          0.41,
          0.52,
          darkSteel,
        );
      }
      const [x, , z] = shellPoint(a, b, l, 0);
      const support = [x * 1.023, -1.25, z * 1.023];
      beam(out, 'rail', support, shellPoint(a, b, l, 1), 0.72, 0.74, darkSteel);
      if (detail.slats > 2) {
        const [x, y, z] = shellPoint(a, b, l, 5.9, -0.18);
        const cross = shellPoint(a, b, r, 5.05, -0.46);
        beam(out, 'rail', [x, y, z], cross, 0.29, 0.35, darkSteel);
      }
    }
  }
  for (const [a, b] of openings) {
    const l = [a[0], 0.06, a[2]],
      r = [b[0], 0.06, b[2]],
      depth = 0.92;
    const lBack = [l[0], 0.06, l[2] * depth],
      rBack = [r[0], 0.06, r[2] * depth];
    patch(out, 'base', [l, r, rBack, lBack], pale, [0, 1, 0]);
    const up = ([x, , z]) => [x, 4.55, z];
    patch(out, 'surface', [lBack, rBack, up(rBack), up(lBack)], recess, [0, 0, l[2]]);
    patch(
      out,
      'concrete',
      [l, r, up(r), up(l)].map(([x, y, z]) => [x, 4.55 + (y > 1 ? 0.42 : 0), z]),
      pale,
      [0, 0, l[2]],
    );
    if (!detail.frames) continue;
    for (const t of [0.1, 0.36, 0.64, 0.9]) {
      const [x, y, z] = mix(l, r, t);
      beam(out, 'concrete', [x, y - 1, z], [x, 4.98, z], 0.57, 0.54, pale);
    }
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  shell(out, detail);
}
export const buildSkyline = outward((out) =>
  build(out, {
    segments: 16,
    lowRows: 2,
    highRows: 1,
    sideBays: 4,
    fieldLines: false,
    frames: false,
    slats: 0,
  }), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) =>
  build(out, {
    segments: 28,
    lowRows: 5,
    highRows: 3,
    sideBays: 7,
    fieldLines: false,
    shownRibs: true,
    frames: false,
    slats: 0,
  }), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) =>
  build(out, {
    segments: 42,
    lowRows: 10,
    highRows: 6,
    sideBays: 8,
    fieldLines: true,
    trackLanes: 3,
    frames: true,
    slats: 2,
  }), { grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) =>
  build(out, {
    segments: 64,
    lowRows: 16,
    highRows: 9,
    sideBays: 8,
    fieldLines: true,
    trackLanes: 1,
    frames: true,
    slats: 5,
  }), { grade: -4 });
