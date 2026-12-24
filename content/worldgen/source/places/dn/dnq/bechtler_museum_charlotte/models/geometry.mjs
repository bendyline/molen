/** Botta's terracotta gallery and sculptural column above the open corner plaza. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  clay: { slot: 'wall', graph: 'clay_fired', roughness: 0.77, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.36 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.84, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18, metallic: 0.19 },
};
const tone = {
  terra: rgb('b9704f'),
  bright: rgb('c57a58'),
  shadow: rgb('a06449'),
  seam: rgb('98573d'),
  stone: rgb('514842'),
  roof: rgb('777673'),
  steel: rgb('635c56'),
  glass: rgb('4e6f7a'),
  darkGlass: rgb('344e55'),
};

function face(out, slot, points, direction, color) {
  const normal = normalFor(...points);
  const ring =
    normal.reduce((n, component, i) => n + component * direction[i], 0) > 0
      ? points
      : [...points].reverse();
  if (ring.length === 3) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      ring,
      normalFor(...ring),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  } else {
    quad(out, slot, ring, normalFor(...ring), color);
  }
}

function deck(out, slot, ring, y, up, color) {
  const points = triangulate(ring.flat());
  for (let i = 0; i < points.length; i += 3) {
    const triangle = points.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    face(out, slot, triangle, [0, up, 0], color);
  }
}

function edges(ring) {
  return ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const length = Math.hypot(u - x, v - z);
    const dx = (u - x) / length;
    const dz = (v - z) / length;
    return {
      normal: [dz, 0, -dx],
      length,
      point: (s, y, offset = 0) => [x + s * dx + offset * dz, y, z + s * dz - offset * dx],
    };
  });
}

function panel(out, slot, edge, left, right, low, high, offset, color) {
  const p = edge.point;
  face(
    out,
    slot,
    [p(left, low, offset), p(right, low, offset), p(right, high, offset), p(left, high, offset)],
    edge.normal,
    color,
  );
}

function terraLines(out, edge, lo, hi, detail) {
  panel(out, 'clay', edge, 0, edge.length, lo, hi, 0, tone.terra);
  if (!detail) return;
  const rows = Math.round((hi - lo) / (detail === 1 ? 1.04 : 0.43));
  for (let i = 0; i < rows; i++) {
    const y = lo + ((hi - lo) * (i + 0.16)) / rows;
    panel(
      out,
      'clay',
      edge,
      0.018,
      edge.length - 0.018,
      y,
      y + (detail === 1 ? 0.033 : 0.022),
      0.018,
      tone.seam,
    );
    if (detail < 2 || i % 4 !== 2) continue;
    const sections = Math.round(edge.length / 1.35);
    for (let j = 1; j < sections; j++) {
      const x = (edge.length * (j + 0.18 * (i % 2))) / sections;
      panel(
        out,
        'clay',
        edge,
        x - 0.012,
        x + 0.012,
        y + 0.025,
        Math.min(hi - 0.02, y + 0.38),
        0.021,
        tone.shadow,
      );
    }
  }
}

function glazing(out, edge, profileIndex, detail) {
  const profile = site.entryProfiles[profileIndex];
  const grade = (s) => {
    const p = edge.point(s, 0);
    return profile.intercept + profile.slope * p[profileIndex === 0 ? 0 : 2];
  };
  const relativePanel = (slot, left, right, lo, hi, offset, color) => {
    const p = edge.point;
    const a = grade(left),
      b = grade(right);
    face(
      out,
      slot,
      [
        p(left, a + lo, offset),
        p(right, b + lo, offset),
        p(right, b + hi, offset),
        p(left, a + hi, offset),
      ],
      edge.normal,
      color,
    );
  };
  const span = Math.max(2, Math.round(edge.length / 2.35));
  relativePanel('glass', 0.13, edge.length - 0.13, 0.018, 13.13, 0.041, tone.darkGlass);
  relativePanel('stone', 0, edge.length, site.foot, 0, 0.034, tone.stone);
  for (const y of [3.72, 7.96, 12.85])
    panel(out, 'metal', edge, 0.12, edge.length - 0.12, y - 0.083, y + 0.083, 0.08, tone.steel);
  for (let i = 0; i <= span; i++) {
    const x = 0.16 + ((edge.length - 0.32) * i) / span;
    if (detail < 2 && i % 2 && i !== span) continue;
    relativePanel('metal', x - 0.043, x + 0.043, 0.03, 13.13, 0.085, tone.steel);
  }
  if (detail < 2) return;
  // Banded return wall seen under the Tryon cantilever.
  if (profileIndex === 0) {
    for (const y of [3.93, 5.22, 6.51]) {
      panel(out, 'clay', edge, edge.length * 0.38, edge.length - 0.04, y, y + 0.92, 0.19, tone.terra);
      panel(out, 'clay', edge, edge.length * 0.38, edge.length - 0.04, y, y + 0.075, 0.20, tone.shadow);
    }
  }
  const left = edge.length * 0.5 - 1.86;
  const right = edge.length * 0.5 + 1.86;
  relativePanel('glass', left, right, 0.012, 3.32, 0.104, tone.glass);
  relativePanel('stone', left, right, -0.035, 0.016, 0.11, tone.stone);
  for (const x of [left, edge.length * 0.5, right])
    relativePanel('metal', x - 0.027, x + 0.027, 0.025, 3.36, 0.131, tone.steel);
  relativePanel('metal', left, right, 3.28, 3.37, 0.128, tone.steel);
  relativePanel('metal', left, right, 1.11, 1.16, 0.147, tone.steel);
}

function upperGallery(out, detail) {
  for (const edge of edges(site.outline)) terraLines(out, edge, site.soffit, site.parapet, detail);
  deck(out, 'roof', site.outline, site.parapet, 1, tone.roof);
  deck(out, 'clay', site.outline, site.soffit, -1, tone.shadow);
  if (!detail) return;
  for (const edge of edges(site.outline)) {
    panel(
      out,
      'clay',
      edge,
      0.008,
      edge.length - 0.008,
      site.parapet - 0.22,
      site.parapet - 0.07,
      0.036,
      tone.bright,
    );
    panel(
      out,
      'clay',
      edge,
      0.008,
      edge.length - 0.008,
      site.soffit + 0.085,
      site.soffit + 0.23,
      0.032,
      tone.shadow,
    );
  }
}

function base(out, detail) {
  for (const edge of edges(site.base)) {
    const middle = edge.point(edge.length / 2, 0);
    const recessed = Math.abs(middle[0] - 3.18) < 0.01 || Math.abs(middle[2] + 9.58) < 0.01;
    if (recessed) {
      panel(out, 'stone', edge, 0, edge.length, site.foot, site.soffit, 0, tone.stone);
      glazing(out, edge, Math.abs(middle[2] + 9.58) < 0.01 ? 0 : 1, detail);
    } else {
      terraLines(out, edge, site.foot, site.soffit, detail);
      panel(out, 'stone', edge, 0, edge.length, site.foot, 0.26, 0.015, tone.stone);
      if (detail && middle[0] > 7 && edge.length > 12) {
        const start = 3.1;
        const end = Math.min(edge.length - 2.6, edge.length * 0.69);
        for (const [y, roof] of [
          [2.15, 4.82],
          [6.46, 8.67],
          [10.23, 12.15],
        ]) {
          panel(out, 'glass', edge, start, end, y, roof, 0.035, tone.darkGlass);
          if (detail > 1)
            for (let i = 1; i < 6; i++) {
              const x = start + ((end - start) * i) / 6;
              panel(out, 'metal', edge, x - 0.036, x + 0.036, y, roof, 0.063, tone.steel);
            }
        }
      }
    }
  }
}

function column(out, detail) {
  const { column, soffit } = site;
  const sides = [10, 16, 28, 36][detail];
  const levels = [5, 9, 15, 19][detail];
  const rings = [radialRing(column.foot, 0.6096, 0.6096, sides, column.center)];
  for (let i = 0; i <= levels; i++) {
    const t = i / levels;
    const r = 0.6096 * (1 + Math.sin(Math.PI * t));
    rings.push(
      radialRing(column.grade + (soffit - column.grade - 0.003) * t, r, r, sides, column.center),
    );
  }
  loft(out, 'clay', rings, tone.terra);
  if (detail < 2) return;
  for (let i = 1; i < levels; i++) {
    const t = i / levels;
    const h = column.grade + (soffit - column.grade - 0.003) * t;
    const r = 0.6096 * (1 + Math.sin(Math.PI * t)) + 0.009;
    const band = [h - 0.016, h + 0.012].map((y) => radialRing(y, r, r, sides, column.center));
    loft(out, 'clay', band, tone.seam, { cap: false });
  }
}

function skylights(out, detail) {
  const at = site.parapet;
  for (const x of [-4.8, -0.35, 4.1]) {
    const left = x - 1.25;
    const right = x + 1.25;
    const profile = [
      [left, at + 0.24],
      [x - 0.75, site.height - 0.33],
      [x, site.height],
      [x + 0.75, site.height - 0.33],
      [right, at + 0.24],
    ];
    const front = 1.15;
    const back = -11.7;
    box(
      out,
      'metal',
      [left - 0.05, at - 0.01, back - 0.07],
      [right + 0.05, at + 0.24, front + 0.07],
      tone.steel,
    );
    for (let i = 1; i < profile.length; i++) {
      const [a, h] = profile[i - 1];
      const [b, t] = profile[i];
      face(
        out,
        'glass',
        [
          [a, h, back],
          [b, t, back],
          [b, t, front],
          [a, h, front],
        ],
        [h - t, 1, 0],
        tone.glass,
      );
      if (detail < 2) continue;
      for (let j = 0; j <= 6; j++) {
        const z = back + ((front - back) * j) / 6;
        face(
          out,
          'metal',
          [
            [a, h + 0.014, z - 0.042],
            [b, t + 0.014, z - 0.042],
            [b, t + 0.014, z + 0.042],
            [a, h + 0.014, z + 0.042],
          ],
          [h - t, 1, 0],
          tone.steel,
        );
      }
    }
    for (const z of [back, front])
      for (let i = 1; i < profile.length; i++) {
        const [a, h] = profile[i - 1],
          [b, t] = profile[i];
        face(
          out,
          'glass',
          [
            [a, at + 0.22, z],
            [b, at + 0.22, z],
            [b, t, z],
            [a, h, z],
          ],
          [0, 0, z === back ? -1 : 1],
          tone.glass,
        );
      }
  }
}

function build(out, detail) {
  upperGallery(out, detail);
  base(out, detail);
  column(out, detail);
  skylights(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
