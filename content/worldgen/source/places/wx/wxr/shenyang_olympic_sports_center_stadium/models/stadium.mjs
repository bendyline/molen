/** The Crystal Crown's elliptical bowl and paired three-part canopy shells. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  shelter: { slot: 'roof', graph: 'metal_painted', metallic: 0.29, roughness: 0.54 },
  detail: { slot: 'trim', graph: 'metal_stainless', metallic: 0.33, roughness: 0.54 },
  paint: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.85 },
};

const pale = rgb('bfc4c1');
const silver = rgb('c9ced0');
const steel = rgb('a5afb1');
const darker = rgb('788585');
const shadow = rgb('626e71');
const glazing = rgb('4d696e');
const paving = rgb('aaa99b');
const green = rgb('678c63');
const grass = rgb('789571');
const track = rgb('a75e53');
const line = rgb('d5decf');
const seats = ['638c95', '67848e', '617981', '88a5a8', '72929a', '9daeb0'].map(rgb);

function patch(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function ringPatch(out, slot, inner, outer, tint) {
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    patch(
      out,
      slot,
      [outer[i], outer[j], inner[j], inner[i]],
      typeof tint === 'function' ? tint(i) : tint,
    );
  }
}

function ovalTrack(y, radius, count) {
  const straight = 42.195;
  const result = [];
  for (const end of [1, -1]) {
    for (let i = 0; i < count / 2; i++) {
      const t = (end > 0 ? Math.PI : 0) - (Math.PI * i) / (count / 2 - 1);
      result.push([-radius * Math.cos(t), y, -end * straight - radius * Math.sin(t)]);
    }
  }
  return result;
}

function bowlRing(y, rx, rz, n) {
  return ovalTrack(y, 36.68, n).map(([x, y, z]) => {
    const s = 1 / Math.hypot(x / rx, z / rz);
    return [x * s, y, z * s];
  });
}

function field(out, detail) {
  const n = detail.segments;
  const inner = ovalTrack(0.2, 36.66, n);
  loft(out, 'paint', [ovalTrack(0.13, 36.66, n), inner], grass);
  const outer = ovalTrack(0.202, 46.7, n);
  ringPatch(out, 'paint', inner, outer, track);
  const apron = ovalTrack(0.206, 49.84, n);
  ringPatch(out, 'base', outer, apron, paving);
  ringPatch(out, 'base', apron, bowlRing(0.28, 64, 107, n), paving);
  box(out, 'paint', [-34, 0.19, -52.5], [34, 0.252, 52.5], green);
  if (detail.rows < 6) return;
  for (let i = 0; i < 8; i += detail.lane) {
    const r = 36.75 + i * 1.22;
    ringPatch(out, 'paint', ovalTrack(0.22, r, n), ovalTrack(0.22, r + 0.073, n), line);
  }
  for (const x of [-33.93, 33.93])
    box(out, 'paint', [x - 0.067, 0.251, -52.5], [x + 0.067, 0.266, 52.5], line);
  for (const z of [-52.43, 0, 52.43])
    box(out, 'paint', [-34, 0.251, z - 0.067], [34, 0.266, z + 0.067], line);
  ringPatch(out, 'paint', radialRing(0.27, 9.05, 9.05, n), radialRing(0.27, 9.18, 9.18, n), line);
}

function bowl(out, detail) {
  const n = detail.segments;
  const ring = (y, rx, rz) => bowlRing(y, rx, rz, n);
  loft(
    out,
    'wall',
    [
      ring(-1.6, 120, 144),
      ring(1.7, 128, 153),
      ring(8.3, 126.5, 151),
      ring(29.1, 130.1, 154),
      ring(33.8, 127.45, 150.2),
    ],
    darker,
    { cap: false },
  );
  ringPatch(out, 'base', ring(0.075, 120.2, 144.2), ring(0.11, 136.2, 159.5), paving);
  for (let i = 0; i < detail.rows; i++) {
    const low = i / detail.rows;
    const high = (i + 1) / detail.rows;
    const y0 = 0.36 + 31.1 * low;
    const y1 = 0.36 + 31.1 * high;
    const rx = 64.0 + 61.0 * low;
    const rz = 107.0 + 42.0 * low;
    const top = ring(y1, rx, rz);
    ringPatch(out, 'wall', ring(y0, rx, rz), top, pale);
    ringPatch(out, 'paint', top, ring(y1, 64.0 + 61.0 * high, 107.0 + 42.0 * high), (p) => {
      if (
        i === Math.floor(detail.rows * 0.52) ||
        (detail.rows >= 10 && p % Math.floor(n / 9) === 0)
      )
        return pale;
      return seats[(Math.floor((p * 12) / n) + Math.floor(i * 0.14)) % seats.length];
    });
  }
  ringPatch(out, 'wall', ring(31.49, 125.0, 149.0), ring(33.81, 127.45, 150.2), pale);
}

const xy = (a, y, rx, rz) => [rx * Math.cos(a), y, rz * Math.sin(a)];

function outside(out, detail) {
  const n = detail.exterior;
  for (let i = 0; i < n; i++) {
    const a = (-i / n) * Math.PI * 2;
    const b = (-(i + 1) / n) * Math.PI * 2;
    const aa = a * 0.92 + b * 0.08;
    const bb = a * 0.08 + b * 0.92;
    patch(
      out,
      'paint',
      [
        xy(aa, 8.3, 128.7, 152.9),
        xy(bb, 8.3, 128.7, 152.9),
        xy(bb, 24.9, 130.68, 154.24),
        xy(aa, 24.9, 130.68, 154.24),
      ],
      i % 4 ? glazing : shadow,
    );
    if (detail.rows >= 6)
      beam(out, 'detail', xy(a, 1.07, 129, 152), xy(a, 32.92, 128.5, 151), 0.89, 0.82, steel);
  }
  // Each step stands on the one below it.
  const stepTop = (i) => (i < 0 ? -1.6 : 0.28 + (8.25 * i) / detail.steps);
  for (let i = 0; i < detail.steps; i++) {
    const t = i / detail.steps;
    box(
      out,
      'base',
      [-48 + 2.3 * t, stepTop(i - 1), 146.0],
      [48 - 2.3 * t, stepTop(i), 175.8 - 15.15 * t],
      i % 2 ? paving : pale,
    );
  }
  box(out, 'paint', [-34, 7.5, 150.7], [34, 13.3, 152.15], glazing);
  box(out, 'shelter', [-40.4, 12.95, 147], [40.4, 13.42, 158.1], pale);
}

function canopy(out, detail) {
  const maxAngle = 1.27;
  const sample = (theta, a, ring, drop = 0) => {
    const crest = Math.cos(((a / maxAngle) * Math.PI) / 2);
    const y =
      (ring === 0 ? 33.6 + 3.5 * crest : ring === 1 ? 36.9 + 14.1 * crest : 37.8 + 28.2 * crest) +
      drop;
    const rx = [133.25, 111.5, 74.7][ring];
    const rz = [157.8, 148.9, 130.0][ring];
    return xy(theta - a, y, rx, rz);
  };
  for (const side of [0, Math.PI]) {
    for (let section = 0; section < 3; section++) {
      const first = -maxAngle + ((2 * maxAngle) / 3) * section + 0.012;
      const span = (2 * maxAngle) / 3 - 0.024;
      for (let i = 0; i < detail.roof; i++) {
        const a = first + (span * i) / detail.roof;
        const b = first + (span * (i + 1)) / detail.roof;
        for (let j = 0; j < 2; j++) {
          patch(
            out,
            'shelter',
            [
              sample(side, a, j),
              sample(side, b, j),
              sample(side, b, j + 1),
              sample(side, a, j + 1),
            ],
            (i + j) % 6 === 1 ? pale : silver,
          );
        }
        patch(
          out,
          'shelter',
          [
            sample(side, a, 0, -0.61),
            sample(side, b, 0, -0.61),
            sample(side, b, 0),
            sample(side, a, 0),
          ],
          steel,
        );
        patch(
          out,
          'shelter',
          [
            sample(side, a, 2),
            sample(side, b, 2),
            sample(side, b, 2, -0.53),
            sample(side, a, 2, -0.53),
          ],
          pale,
        );

        // Each of the six sloping leaves has an end truss even in the distance.
        if (i === Math.floor(detail.roof / 2) || (detail.rows > 6 && i % 3 === 0)) {
          beam(
            out,
            'detail',
            xy(side - a, 29, 125, 151),
            sample(side, a, 1, -0.2),
            1.6,
            1.6,
            steel,
          );
          if (detail.rows > 6)
            beam(
              out,
              'detail',
              xy(side - a, 30, 124, 149),
              sample(side, a, 2, -0.25),
              0.9,
              0.9,
              steel,
            );
        }
        if (detail.rows < 8) continue;
        patch(
          out,
          'shelter',
          [
            sample(side, a, 2, -0.53),
            sample(side, b, 2, -0.53),
            sample(side, b, 0, -0.61),
            sample(side, a, 0, -0.61),
          ],
          darker,
        );
        if (i % 2 === 0) {
          beam(
            out,
            'detail',
            xy(side - a, 29.0, 128.5, 153.2),
            sample(side, a, 0, -0.36),
            0.68,
            1.02,
            darker,
          );
          beam(
            out,
            'detail',
            sample(side, a, 0, -0.66),
            sample(side, a, 2, -0.57),
            0.29,
            0.55,
            steel,
          );
        }
      }
    }
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  outside(out, detail);
  canopy(out, detail);
}

export const buildSkyline = layered(
  outward(
    (out) => build(out, { segments: 16, rows: 3, exterior: 14, steps: 2, roof: 3, lane: 8 }),
    { maxTriangles: 1000 },
  ),
  { grade: -1.6 },
);
export const buildDistrict = layered(
  outward((out) => build(out, { segments: 32, rows: 7, exterior: 28, steps: 7, roof: 7, lane: 3 })),
  { grade: -1.6 },
);
export const buildStreet = layered(
  outward((out) =>
    build(out, { segments: 44, rows: 11, exterior: 42, steps: 11, roof: 10, lane: 2 }),
  ),
  { grade: -1.6 },
);
export const buildCloseup = layered(
  outward((out) =>
    build(out, { segments: 64, rows: 16, exterior: 60, steps: 16, roof: 16, lane: 1 }),
  ),
  { grade: -1.6 },
);
