/** Sloping cantilever, split curtain wall and stone podium of the W Hotel. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.78 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.51, roughness: 0.5 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.31, roughness: 0.65 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'cool blue-grey curtain wall',
    slot: 'window',
    metallic: 0.42,
    roughness: 0.21,
  },
};
const glass = [0.21, 0.32, 0.39];
const shadedGlass = [0.17, 0.25, 0.29];
const frame = [0.26, 0.32, 0.35];
const lightFrame = [0.61, 0.64, 0.63];
const limestone = [0.71, 0.67, 0.57];
const red = [0.58, 0.18, 0.16];
const scale = (v, f) => v.map((x) => x * f);
const lerp = (a, b, t) => a + (b - a) * t;

function shape(y) {
  const shift = 12 * Math.max(0, Math.min(1, (y - 19) / (146.6 - 19)));
  return [
    [-15.3, 13.0],
    [7.0 + shift, 13.0],
    [10.1 + shift, 8.75],
    [10.1 + shift, -14.5],
    [-15.3, -14.5],
  ];
}

function curtain(out, slot, point, a, b, low, high, depth, color) {
  const corners = [
    point(a, low, depth),
    point(b, low, depth),
    point(b, high, depth),
    point(a, high, depth),
  ];
  quad(out, slot, corners, normalFor(...corners.slice(0, 3)), color);
}

function tower(out, tier) {
  const rows = [9, 28, 37][tier];
  for (let side = 0; side < 5; side++) {
    const next = (side + 1) % 5;
    const count = (side === 1 ? [2, 3, 4] : [5, 10, 20])[tier];
    function point(t, y, depth) {
      const plan = shape(y);
      const [x, z] = plan[side];
      const [u, v] = plan[next];
      const l = Math.hypot(u - x, v - z);
      return [lerp(x, u, t) + ((z - v) * depth) / l, y, lerp(z, v, t) + ((u - x) * depth) / l];
    }
    const color = side === 0 || side === 2 ? glass : shadedGlass;
    for (let i = 0; i < count; i++) {
      const f = i / count;
      const g = (i + 1) / count;
      for (let floor = 0; floor < rows; floor++) {
        const low = lerp(19, 146.6, floor / rows);
        const high = lerp(19, 146.6, (floor + 1) / rows);
        curtain(
          out,
          'glazing',
          point,
          f,
          g,
          low,
          high,
          0,
          scale(color, 0.88 + ((floor * 11 + i * 5 + side) % 13) * 0.022),
        );
        if (tier === 2 || (tier === 1 && i === 0)) {
          curtain(out, 'metal', point, f, g, high - 0.11, high, 0.045, frame);
        }
      }
      if (tier > 0 && i > 0)
        curtain(out, 'metal', point, f - 0.003, f + 0.003, 19, 146.6, 0.075, frame);
    }
    if (side === 0 || side === 3) {
      const darkEdge = side === 0 ? 0.13 : 0.86;
      const sign = side === 0 ? 1 : -1;
      curtain(
        out,
        'metal',
        point,
        darkEdge - 0.04,
        darkEdge + 0.04,
        18.95,
        147.0,
        0.11,
        lightFrame,
      );
      const redEdge = darkEdge + sign * 0.04;
      curtain(out, 'metal', point, redEdge - 0.013, redEdge + 0.013, 18.95, 147.0, 0.14, red);
    }
    curtain(out, 'metal', point, 0, 1, 146.6, 148.15, 0, frame);
  }
  const roofPlan = shape(146.6).map(([x, z]) => [x, 148.15, z]);
  for (let i = 1; i + 1 < roofPlan.length; i++) {
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      [roofPlan[0], roofPlan[i], roofPlan[i + 1]],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      [0.27, 0.3, 0.31],
    );
  }
  box(out, 'roof', [-9.6, 147.95, -8.4], [15.8, 153, 8.75], shadedGlass);
  if (tier > 0) {
    const bands = tier === 1 ? 7 : 21;
    for (let i = 0; i < bands; i++) {
      const x = lerp(-9.3, 15.45, (i + 0.5) / bands);
      box(out, 'metal', [x - 0.048, 148.4, 8.71], [x + 0.048, 152.81, 8.83], frame);
    }
  }
}

function podium(out, tier) {
  box(out, 'base', [-28, 0, -22], [29, 0.72, 21], limestone);
  box(out, 'wall', [-26.6, 0.6, -21.2], [28.5, 8.55, 16.6], limestone);
  box(out, 'wall', [-25.6, 8.02, -19.8], [24.6, 18.9, 16.1], limestone);
  box(out, 'glazing', [-21, 6.08, -19.15], [24.65, 16.95, 16.19], glass);
  box(out, 'wall', [-26.0, 17.45, -20.05], [25.2, 20.15, 16.45], limestone);
  box(out, 'roof', [-26.2, 19.9, -20.28], [25.6, 20.4, 16.78], frame);
  box(out, 'glazing', [-15.0, 0.83, 16.55], [9.8, 6.3, 16.9], shadedGlass);
  box(out, 'metal', [-18.8, 5.42, 16.5], [11.4, 6.06, 21.2], frame);
  box(out, 'metal', [-18.8, 6.045, 21.07], [11.4, 6.22, 21.23], red);
  box(out, 'wall', [12.2, 0.72, 16.5], [20, 17.65, 19.7], limestone);
  box(out, 'metal', [-18.3, 6.18, 16.1], [-17.9, 20.16, 16.48], red);
  if (tier === 0) return;
  for (const y of [3.72, 8.3, 11.4, 14.52]) {
    box(out, 'metal', [-21.3, y, 16.15], [24.7, y + 0.17, 16.35], frame);
    box(out, 'metal', [24.6, y, -19.1], [24.79, y + 0.17, 16.3], frame);
  }
  const count = [0, 17, 34][tier];
  for (let i = 0; i < count; i++) {
    const x = lerp(-20.6, 24.1, (i + 0.5) / count);
    box(out, 'metal', [x - 0.065, 7.95, 16.15], [x + 0.065, 17.45, 16.31], frame);
  }
  for (const x of [-14, -9.4, -5.1, 0.3, 4.9, 9.2]) {
    box(out, 'metal', [x - 0.07, 0.75, 16.82], [x + 0.07, 5.45, 16.98], frame);
  }
}
function build(out, tier) {
  podium(out, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
