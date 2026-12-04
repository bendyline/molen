import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { foundation, gates, outline } from './plan.mjs';

export const surfaces = {
  stone: { graph: 'concrete_panel', slot: 'wall', roughness: 0.89 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  arch: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.92 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.72 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.39 },
};

const light = rgb('bbb9ad');
const warm = rgb('a8a698');
const stoneShadow = rgb('8d8e84');
const pale = rgb('bdbdb0');
const silver = rgb('9c9e97');
const smoke = rgb('415256');
const cool = rgb('596e70');
const dark = rgb('574f42');
const roofY = 20.06;
const height = 21.2;
const wallY = 15.27;

function quad(out, slot, a, b, c, d, tint) {
  for (const [p, q] of [
    [b, c],
    [c, d],
  ]) {
    const [x, y, z] = p.map((v, i) => v - a[i]),
      [u, v, w] = q.map((n, i) => n - a[i]);
    if (Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) > 0.00004)
      tri(out, slot, a, p, q, tint);
  }
}
function point(g, u, y, d) {
  return [
    g.mid[0] + g.tangent[0] * u + g.out[0] * d,
    y,
    g.mid[1] + g.tangent[1] * u + g.out[1] * d,
  ];
}
function face(out, slot, g, left, right, bottom, top, depth, tint) {
  quad(
    out,
    slot,
    point(g, right, bottom, depth),
    point(g, left, bottom, depth),
    point(g, left, top, depth),
    point(g, right, top, depth),
    tint,
  );
}
function top(out, slot, ring, y, tint) {
  const [a, b, c, d] = ring.toReversed().map(([x, z]) => [x, y, z]);
  quad(out, slot, a, b, c, d, tint);
}

function portal(out, g, detail) {
  const radius = g.name === 'west' || g.name === 'south' ? 6.25 : 5.32;
  const frame = 0.85,
    reveal = 1.92;
  const spring = g.threshold + (g.name === 'east' ? 5.8 : 5.2);
  const rise = 3.55,
    half = g.len / 2;
  const portalTop = (u, r, h) => spring + h * Math.sqrt(Math.max(0, 1 - (u / r) * (u / r)));
  face(out, 'stone', g, -half, -radius, foundation, wallY, 0, light);
  face(out, 'stone', g, radius, half, foundation, wallY, 0, light);
  face(out, 'foundation', g, -radius, radius, foundation, g.threshold, 0, stoneShadow);
  face(out, 'glass', g, -radius, radius, g.threshold, spring, -reveal, smoke);
  face(out, 'arch', g, -radius - frame, -radius, g.threshold, spring, 0.12, pale);
  face(out, 'arch', g, radius, radius + frame, g.threshold, spring, 0.12, pale);
  const left = (y, d) => point(g, -radius, y, d);
  const right = (y, d) => point(g, radius, y, d);
  quad(
    out,
    'arch',
    left(g.threshold, -reveal),
    left(g.threshold, 0),
    left(spring, 0),
    left(spring, -reveal),
    warm,
  );
  quad(
    out,
    'arch',
    right(g.threshold, 0),
    right(g.threshold, -reveal),
    right(spring, -reveal),
    right(spring, 0),
    warm,
  );
  const count = [8, 12, 18, 24][detail];
  for (let i = 0; i < count; i++) {
    const t = (i * Math.PI) / count,
      v = ((i + 1) * Math.PI) / count;
    const a = -radius * Math.cos(t),
      b = -radius * Math.cos(v);
    const ya = portalTop(a, radius, rise),
      yb = portalTop(b, radius, rise);
    const oa = -(radius + frame) * Math.cos(t),
      ob = -(radius + frame) * Math.cos(v);
    const y0 = portalTop(oa, radius + frame, rise + frame),
      y1 = portalTop(ob, radius + frame, rise + frame);
    quad(
      out,
      'stone',
      point(g, b, yb, 0),
      point(g, a, ya, 0),
      point(g, a, wallY, 0),
      point(g, b, wallY, 0),
      light,
    );
    quad(
      out,
      'arch',
      point(g, b, yb, 0.12),
      point(g, a, ya, 0.12),
      point(g, oa, y0, 0.12),
      point(g, ob, y1, 0.12),
      i % 3 === 0 ? warm : pale,
    );
    quad(
      out,
      'arch',
      point(g, a, ya, 0),
      point(g, b, yb, 0),
      point(g, b, yb, -reveal),
      point(g, a, ya, -reveal),
      warm,
    );
    quad(
      out,
      'glass',
      point(g, b, spring, -reveal),
      point(g, a, spring, -reveal),
      point(g, a, ya, -reveal),
      point(g, b, yb, -reveal),
      cool,
    );
  }
  if (detail === 0) return;
  for (const u of [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map((v) => v * radius))
    face(
      out,
      'trim',
      g,
      u - 0.034,
      u + 0.034,
      g.threshold + 0.024,
      portalTop(u, radius, rise) - 0.1,
      -reveal + 0.032,
      silver,
    );
  face(out, 'trim', g, -radius, radius, spring - 0.045, spring + 0.037, -reveal + 0.038, silver);
  face(
    out,
    'trim',
    g,
    -radius,
    radius,
    g.threshold + 2.37,
    g.threshold + 2.42,
    -reveal + 0.042,
    silver,
  );
}
function facade(out, g, detail) {
  const half = g.len / 2;
  face(out, 'stone', g, -half, half, wallY, wallY + 0.48, -0.035, pale);
  face(out, 'glass', g, -half + 0.46, half - 0.46, wallY + 0.48, roofY - 0.38, -0.56, smoke);
  face(out, 'stone', g, -half, half, roofY - 0.38, roofY, -0.12, pale);
  if (detail === 0) return;
  const bays = [0, 11, 15, 18][detail];
  for (let i = 0; i < bays; i++) {
    const center = ((i + 0.5) * g.len) / bays - half,
      width = i % 3 === 0 ? 0.65 : 0.26;
    face(
      out,
      'trim',
      g,
      center - width,
      center + width,
      wallY + 0.49,
      roofY - 0.37,
      -0.23,
      i % 3 === 0 ? stoneShadow : silver,
    );
  }
  face(out, 'trim', g, -half + 0.06, half - 0.06, 17.42, 17.53, -0.22, dark);
  face(out, 'trim', g, -half + 0.06, half - 0.06, 18.69, 18.79, -0.22, dark);
  for (const center of [-0.52 * half, 0.52 * half]) {
    face(out, 'arch', g, center - 3.2, center + 3.2, wallY - 4.06, wallY - 1.33, 0.11, warm);
    if (detail < 2) continue;
    for (let j = 0; j < 7; j++) {
      const u = center + (j - 3) * 0.8;
      face(
        out,
        'arch',
        g,
        u - 0.27,
        u + 0.27,
        wallY - 3.83,
        wallY - 1.67,
        0.15,
        j % 2 === 0 ? pale : stoneShadow,
      );
    }
  }
}
function stair(out, g, detail) {
  const nodes = g.offsets;
  const steps = detail === 0 ? 4 : g.name === 'west' || g.name === 'south' ? 9 : 6;
  const base = -5.45;
  const run = g.depth / steps;
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      ya = g.y[i - 1],
      yb = g.y[i];
    const stairY = (y, j) => y + ((g.threshold - y) * j) / steps;
    for (let j = 0; j < steps; j++) {
      const rear = g.depth - j * run,
        forward = rear - run,
        lo0 = stairY(ya, j),
        lo1 = stairY(yb, j);
      const hi0 = stairY(ya, j + 1),
        hi1 = stairY(yb, j + 1);
      quad(
        out,
        'foundation',
        point(g, a, lo0, forward),
        point(g, b, lo1, forward),
        point(g, b, lo1, rear),
        point(g, a, lo0, rear),
        pale,
      );
      quad(
        out,
        'foundation',
        point(g, b, lo1, forward),
        point(g, a, lo0, forward),
        point(g, a, hi0, forward),
        point(g, b, hi1, forward),
        warm,
      );
      if (i === 1)
        quad(
          out,
          'foundation',
          point(g, a, base, forward),
          point(g, a, base, rear),
          point(g, a, lo0, rear),
          point(g, a, lo0, forward),
          warm,
        );
      if (i === nodes.length - 1)
        quad(
          out,
          'foundation',
          point(g, b, base, rear),
          point(g, b, base, forward),
          point(g, b, lo1, forward),
          point(g, b, lo1, rear),
          warm,
        );
    }
    quad(
      out,
      'foundation',
      point(g, a, g.threshold, -2.0),
      point(g, b, g.threshold, -2.0),
      point(g, b, g.threshold, 0),
      point(g, a, g.threshold, 0),
      pale,
    );
    quad(
      out,
      'foundation',
      point(g, b, base, g.depth),
      point(g, a, base, g.depth),
      point(g, a, ya, g.depth),
      point(g, b, yb, g.depth),
      warm,
    );
  }
}
function make(out, detail) {
  for (const g of gates) {
    portal(out, g, detail);
    facade(out, g, detail);
    stair(out, g, detail);
  }
  top(out, 'roof', outline, roofY, warm);
  abox(out, 'roof', [-18, roofY, -18], [18, 20.34, 18], stoneShadow);
  abox(out, 'glass', [-14.6, 20.34, -14.6], [14.6, 20.99, 14.6], cool);
  abox(out, 'roof', [-18.2, 20.32, -18.2], [18.2, 21.04, -16.6], stoneShadow);
  abox(out, 'roof', [-18.2, 20.32, 16.6], [18.2, 21.04, 18.2], stoneShadow);
  abox(out, 'roof', [-18.2, 20.32, -16.6], [-16.6, 21.04, 16.6], stoneShadow);
  abox(out, 'roof', [16.6, 20.32, -16.6], [18.2, 21.04, 16.6], stoneShadow);
  const cross = [0, 4, 6, 8][detail];
  for (let j = 0; j < cross; j++) {
    const u = ((j + 0.5) * 29.1) / cross - 14.55;
    abox(out, 'trim', [u - 0.035, 20.97, -14.6], [u + 0.035, 21.035, 14.6], silver);
    abox(out, 'trim', [-14.6, 20.97, u - 0.035], [14.6, 21.035, u + 0.035], silver);
  }
  abox(out, 'roof', [-2.75, 21.015, -16.75], [2.75, height, -15.8], stoneShadow);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
