/** Modern open shelter above the west side of lower Sector A. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  frame: surface('trim', 'metal_painted', 0.83),
  steel: surface('foundation', 'metal_stainless', 0.88),
  canvas: surface('roof', 'fabric_canvas', 0.89),
};
const color = palette({
  charcoal: '686971',
  charcoalMid: '73737a',
  oxidized: '625955',
  steel: '898e90',
  base: '7d8486',
  panel: 'e4ddd0',
  seam: 'c7c4bb',
});
const [nw, ne, se, sw] = plan.outline;
const axisLength = [
  Math.hypot(ne[0] - nw[0], ne[1] - nw[1]),
  Math.hypot(sw[0] - nw[0], sw[1] - nw[1]),
];
const elevation = (u, v) => plan.eave + plan.pitch[0] * (u - 0.5) + plan.pitch[1] * (v - 0.5);
const point = (u, y, v) => [
  mix(mix(nw[0], ne[0], u), mix(sw[0], se[0], u), v),
  y,
  mix(mix(nw[1], ne[1], u), mix(sw[1], se[1], u), v),
];

function rectangular(out, slot, ink, u0, u1, v0, v1, low, high) {
  const corners = [
    [u0, v0],
    [u0, v1],
    [u1, v1],
    [u1, v0],
  ];
  const face = (h) => corners.map(([u, v]) => point(u, h(u, v), v));
  loft(out, slot, [face(low), face(high)], ink);
}

function roofPrism(out, slot, ink, u0, u1, v0, v1, low, high) {
  rectangular(
    out,
    slot,
    ink,
    u0,
    u1,
    v0,
    v1,
    (u, v) => elevation(u, v) + low,
    (u, v) => elevation(u, v) + high,
  );
}
function roof(out, tier) {
  roofPrism(out, 'frame', color.charcoal, 0, 1, 0, 1, -0.095, 0.02);
  for (const { u0, u1, v0, v1 } of plan.panels) {
    const ridge = (u0 + u1) / 2;
    const raised = (u, v) =>
      elevation(u, v) + 0.046 + 0.105 * (1 - Math.abs((u - ridge) / (u1 - ridge)));
    rectangular(
      out,
      'canvas',
      color.panel,
      u0,
      ridge,
      v0,
      v1,
      (u, v) => elevation(u, v) + 0.021,
      raised,
    );
    rectangular(
      out,
      'canvas',
      color.panel,
      ridge,
      u1,
      v0,
      v1,
      (u, v) => elevation(u, v) + 0.021,
      raised,
    );
    if (tier >= 2) {
      roofPrism(out, 'frame', color.oxidized, u0 - 0.006, u0 + 0.004, v0, v1, 0.018, 0.065);
      roofPrism(out, 'frame', color.oxidized, u1 - 0.003, u1 + 0.006, v0, v1, 0.018, 0.065);
    }
    if (tier === 3) {
      const half = 0.0017;
      rectangular(
        out,
        'canvas',
        color.seam,
        ridge - half,
        ridge + half,
        v0,
        v1,
        raised,
        (u, v) => raised(u, v) + 0.012,
      );
    }
  }
  if (tier < 1) return;
  for (const u of [0.038, 0.962]) {
    roofPrism(out, 'frame', color.oxidized, u - 0.009, u + 0.009, 0, 1, -0.221, -0.075);
  }
  const ribs = tier === 1 ? [0.055, 0.5, 0.945] : [0.055, 0.255, 0.5, 0.745, 0.945];
  for (const v of ribs) {
    roofPrism(out, 'frame', color.oxidized, 0.032, 0.968, v - 0.006, v + 0.006, -0.211, -0.087);
  }
  if (tier >= 2) {
    for (const u of [0.22, 0.5, 0.79]) {
      roofPrism(
        out,
        'frame',
        color.charcoalMid,
        u - 0.004,
        u + 0.004,
        0.038,
        0.962,
        -0.156,
        -0.081,
      );
    }
  }
  if (tier === 3) {
    for (const u of [0.05, 0.949]) {
      roofPrism(out, 'frame', color.steel, u - 0.003, u + 0.003, 0.055, 0.945, -0.112, -0.045);
    }
  }
}

function supports(out, tier) {
  const halfWidths = axisLength.map((m) => 0.057 / m);
  for (const { u, v, grade } of plan.pads) {
    const [uw, vw] = halfWidths;
    const upper = (x, z) => elevation(x, z) - 0.081;
    rectangular(
      out,
      'steel',
      color.steel,
      u - uw,
      u + uw,
      v - vw,
      v + vw,
      () => grade - 0.076,
      upper,
    );
    if (tier >= 2) {
      rectangular(
        out,
        'steel',
        color.base,
        u - uw * 1.53,
        u + uw * 1.53,
        v - vw * 1.53,
        v + vw * 1.53,
        () => grade - 0.036,
        () => grade + 0.017,
      );
    }
    if (tier === 3) {
      roofPrism(
        out,
        'frame',
        color.oxidized,
        u - uw * 1.43,
        u + uw * 1.43,
        v - vw * 1.43,
        v + vw * 1.43,
        -0.241,
        -0.187,
      );
    }
  }
}

function build(out, tier) {
  roof(out, tier);
  supports(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
