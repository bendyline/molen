import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sheet: surface('roof', 'metal_corrugated', 0.85, 0.12),
  frame: surface('trim', 'metal_painted', 0.87, 0.14),
  support: surface('foundation', 'metal_stainless', 0.85, 0.12),
};

const colors = palette({ frame: '545755', support: '777a77', backing: 'b9bbb8', seam: 'd2d2cc' });
const sheetColors = plan.panels.map((panel) => palette({ face: panel.skin }).face);
const [nw, ne, se, sw] = plan.outline;
const shellCourse = [4, 8, 12, 20];
const stockPitch = (u, v) => plan.eave + plan.pitch[0] * (u - 0.5) + plan.pitch[1] * (v - 0.5);
const point = (u, y, v) => [
  mix(mix(nw[0], ne[0], u), mix(sw[0], se[0], u), v),
  y,
  mix(mix(nw[1], ne[1], u), mix(sw[1], se[1], u), v),
];

function archPoint(panel, t, v, offset) {
  const u = mix(panel.left, panel.right, t);
  const s = t * 2 - 1;
  return point(u, stockPitch(u, v) + panel.rise * (1 - s * s) + offset, v);
}

function roofPanel(out, panel, tint, tier) {
  const count = shellCourse[tier];
  const { north, south } = plan;
  function face(slot, corners, offset, color) {
    const points = corners.map(([t, v]) => archPoint(panel, t, v, offset));
    const uv = corners.map(([t, v]) => [
      v * plan.length,
      mix(panel.left, panel.right, t) * plan.width,
    ]);
    out.addQuad(slot, 'metric:uv', points, normalFor(points[0], points[1], points[2]), uv, color);
  }
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    const edge = [
      [a, north],
      [a, south],
      [b, south],
      [b, north],
    ];
    face('sheet', edge, 0.033, tint);
    face('sheet', [...edge].reverse(), -0.013, colors.backing);
  }
  for (const end of [north, south]) {
    const path = Array.from({ length: count + 1 }, (_, i) =>
      archPoint(panel, i / count, end, -0.004),
    );
    beamPath(out, 'frame', path, 0.043, 0.065, colors.frame);
  }
  if (tier > 0) {
    const archCentres =
      tier === 1 ? [0.5] : tier === 2 ? [0.25, 0.5, 0.75] : [0.17, 0.34, 0.5, 0.67, 0.84];
    for (const v of archCentres) {
      const path = Array.from({ length: count + 1 }, (_, i) =>
        archPoint(panel, i / count, v, -0.085),
      );
      beamPath(out, 'frame', path, 0.066, 0.09, colors.frame);
    }
  }
  if (tier >= 2) {
    for (const v of plan.joints) {
      const seam = Array.from({ length: count + 1 }, (_, i) =>
        archPoint(panel, i / count, v, 0.037),
      );
      beamPath(out, 'sheet', seam, 0.028, 0.014, colors.seam);
    }
    for (const fraction of [0.28, 0.72]) {
      const start = archPoint(panel, fraction, 0.026, -0.084);
      const end = archPoint(panel, fraction, 0.974, -0.084);
      beam(out, 'frame', start, end, 0.044, 0.056, colors.frame);
    }
  }
}

function supportFrame(out, tier) {
  const keys = [...new Set(plan.pads.map(({ u }) => u))];
  for (const u of keys) {
    beam(
      out,
      'frame',
      point(u, stockPitch(u, 0.025) - 0.055, 0.025),
      point(u, stockPitch(u, 0.975) - 0.055, 0.975),
      0.114,
      0.143,
      colors.frame,
    );
  }
  for (const { u, v, grade } of plan.pads) {
    const top = stockPitch(u, v) - 0.045;
    beam(
      out,
      'support',
      point(u, grade - 0.071, v),
      point(u, top, v),
      0.084,
      0.084,
      colors.support,
    );
    if (tier < 2) continue;
    const du = 0.075 / plan.width;
    const dv = 0.075 / plan.length;
    const ring = [
      [u - du, v - dv],
      [u - du, v + dv],
      [u + du, v + dv],
      [u + du, v - dv],
    ];
    loft(
      out,
      'support',
      [grade - 0.03, grade + 0.015].map((y) => ring.map(([a, b]) => point(a, y, b))),
      colors.support,
    );
  }
}

function build(out, tier) {
  for (const [index, panel] of plan.panels.entries())
    roofPanel(out, panel, sheetColors[index], tier);
  supportFrame(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
