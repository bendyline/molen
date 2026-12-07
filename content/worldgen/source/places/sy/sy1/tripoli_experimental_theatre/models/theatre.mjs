import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shell: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  opening: { slot: 'trim', graph: 'concrete_boardformed', roughness: 0.98 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.87, metallic: 0.09 },
};
const full = Math.PI * 2,
  radius = site.radius,
  rise = site.risetoCrown;
const sphere = (radius * radius + rise * rise) / (2 * rise);
const base = rgb('c1bcb0'),
  recess = rgb('353330'),
  reveal = rgb('8d877b'),
  frame = rgb('4d443d');
const joint = rgb('a19f97'),
  landing = rgb('b1aa9c');
const entryHeight = 2.28,
  entryHalf = 0.048;
// The second recess appears on the photographed pool-facing side.
const doorAngles = [0, 3.61];
const normalized = (a) => ((a % full) + full) % full;
function rimHeight(angle) {
  const sample = (normalized(angle) / full) * site.rim.length;
  const index = Math.floor(sample),
    fraction = sample - index;
  return (
    (1 - fraction) * site.rim[index] +
    fraction * site.rim[(index + 1) % site.rim.length] -
    site.datum -
    0.09
  );
}
function radiusAt(y) {
  const depth = sphere - rise + y;
  return Math.sqrt(Math.max(0, sphere * sphere - depth * depth));
}
function point(angle, y, inset = 0, verticalOffset = 0) {
  const r = radiusAt(y) - inset;
  return [
    Math.sin(angle) * r,
    y + rimHeight(angle) * (1 - y / rise) + verticalOffset,
    Math.cos(angle) * r,
  ];
}
function panel(out, material, points, tint, target) {
  const normal = normalFor(...points);
  if (normal.reduce((sum, v, i) => sum + v * target[i], 0) < 0) points.reverse();
  const outward = normalFor(...points);
  quad(out, material, points, outward, tint);
}
function angularCuts(sectors) {
  const angles = Array.from({ length: sectors + 1 }, (_, i) => (full * i) / sectors);
  for (const angle of doorAngles)
    for (const offset of [-entryHalf, entryHalf]) angles.push(normalized(angle + offset));
  return angles.sort((a, b) => a - b).filter((v, i, a) => i === 0 || v - a[i - 1] > 0.00002);
}
function inOpening(a) {
  return doorAngles.some(
    (door) => Math.abs(Math.atan2(Math.sin(a - door), Math.cos(a - door))) < entryHalf,
  );
}
function concrete(angle, fraction, detail) {
  const broad =
    0.95 +
    0.045 * Math.sin(7 * angle + 2.7 * fraction) +
    0.035 * Math.sin(13 * angle - 1.4 * fraction);
  const fine = detail >= 2 ? 0.025 * Math.cos(29 * angle + 4.1 * fraction) : 0;
  const low = 0.042 * (1 - fraction) * Math.cos(11 * angle + 3.7 * fraction);
  return base.map((v) => v * (broad + fine + low));
}

function portal(out, axis, detail) {
  const left = axis - entryHalf,
    right = axis + entryHalf;
  const inside = 1.07,
    up = entryHeight;
  const side = [Math.cos(axis), 0, -Math.sin(axis)];
  for (const [a, sign] of [
    [left, 1],
    [right, -1],
  ]) {
    panel(
      out,
      'opening',
      [point(a, 0), point(a, up), point(a, up, inside), point(a, 0, inside)],
      reveal,
      side.map((v) => v * sign),
    );
  }
  panel(
    out,
    'opening',
    [point(left, up), point(right, up), point(right, up, inside), point(left, up, inside)],
    reveal,
    [0, -1, 0],
  );
  const threshold = [
    point(left, 0, -0.88, 0.15),
    point(right, 0, -0.88, 0.15),
    point(right, 0, inside, 0.15),
    point(left, 0, inside, 0.15),
  ];
  panel(out, 'opening', threshold, landing, [0, 1, 0]);
  panel(
    out,
    'opening',
    [
      point(left, 0, inside),
      point(right, 0, inside),
      point(right, up, inside),
      point(left, up, inside),
    ],
    recess,
    [Math.sin(axis), 0, Math.cos(axis)],
  );
  if (detail >= 1) {
    for (const a of [left, right]) {
      const insideAngle = a + (a === left ? 0.0038 : -0.0038);
      panel(
        out,
        'frame',
        [
          point(a, 0, 0.16),
          point(insideAngle, 0, 0.16),
          point(insideAngle, up, 0.16),
          point(a, up, 0.16),
        ],
        frame,
        [Math.sin(axis), 0, Math.cos(axis)],
      );
    }
    panel(
      out,
      'frame',
      [
        point(left, up, 0.07),
        point(right, up, 0.07),
        point(right, up - 0.115, 0.07),
        point(left, up - 0.115, 0.07),
      ],
      frame,
      [Math.sin(axis), 0, Math.cos(axis)],
    );
  }
}

function formwork(out, start, end, index, detail) {
  if (detail < 2) return;
  const middle = (start + end) / 2;
  const normal = [Math.sin(middle), 0.53, Math.cos(middle)];
  // The darker short joint traces break around weathered pours at street range.
  const bands = [3.55, 6.18, 8.76, 11.24, 13.31];
  for (const [row, y] of bands.entries()) {
    const weathering = Math.sin(index * 2.31 + row * 4.03);
    if (weathering < -0.39) continue;
    const h = y + 0.074 * Math.sin(5 * middle + row),
      width = 0.036 + 0.018 * weathering;
    panel(
      out,
      'shell',
      [
        point(start, h, -0.019, 0.023),
        point(end, h, -0.019, 0.023),
        point(end, h + width, -0.019, 0.023),
        point(start, h + width, -0.019, 0.023),
      ],
      joint,
      normal,
    );
  }
  if (index % 5 === 2) {
    const from = 3.63 + (index % 4) * 1.67,
      to = from + 3.42;
    const a = middle - 0.001,
      b = middle + 0.001;
    panel(
      out,
      'shell',
      [
        point(a, from, -0.022, 0.031),
        point(b, from, -0.022, 0.031),
        point(b, to, -0.022, 0.031),
        point(a, to, -0.022, 0.031),
      ],
      joint,
      normal,
    );
  }
}

function build(out, detail) {
  const sectors = [36, 64, 96, 144][detail],
    ringCount = [8, 14, 24, 32][detail];
  const angles = angularCuts(sectors);
  const heights = [
    0,
    entryHeight,
    ...Array.from(
      { length: ringCount - 1 },
      (_, i) => entryHeight + ((rise - entryHeight) * (i + 1)) / ringCount,
    ),
  ];
  for (let i = 1; i < angles.length; i++) {
    const start = angles[i - 1],
      end = angles[i],
      mid = (start + end) / 2;
    const radial = [Math.sin(mid), 0, Math.cos(mid)];
    for (let j = 1; j < heights.length; j++) {
      if (j === 1 && inOpening(mid)) continue;
      const low = heights[j - 1],
        high = heights[j];
      panel(
        out,
        'shell',
        [point(start, low), point(end, low), point(end, high), point(start, high)],
        concrete(mid, (low + high) / (2 * rise), detail),
        [radial[0], 0.5, radial[2]],
      );
    }
    const top = [point(start, heights.at(-1)), point(end, heights.at(-1)), [0, rise, 0]];
    const n = normalFor(...top);
    if (n[1] < 0) top.reverse();
    out.addTriangle(
      'shell',
      'palette:#ffffff',
      top,
      normalFor(...top),
      [
        [0, 0],
        [0.1, 0],
        [0, 0.1],
      ],
      concrete(mid, 1, detail),
    );
    if (!inOpening(mid))
      panel(
        out,
        'opening',
        [point(start, 0, 0, -0.52), point(end, 0, 0, -0.52), point(end, 0), point(start, 0)],
        base,
        radial,
      );
    formwork(out, start, end, i, detail);
  }
  for (const angle of doorAngles) portal(out, angle, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
