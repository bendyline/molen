import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  lathe,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  stair: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.98 },
  wing: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.98 },
  paved: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
};
const C = {
  stone: rgb('a39d8f'),
  pale: rgb('b8b2a5'),
  gray: rgb('949087'),
  carved: rgb('8d8880'),
  paved: rgb('b3a89b'),
};
const { u, v, W, D, grade } = site;
const F = facade(site.origin, site.axis);
const point = (a, b) => {
  const [x, , z] = F.P(a, 0, b);
  return [x, z];
};
const rect = (a, b, c, d) => [point(a, b), point(a, d), point(c, d), point(c, b)];
const y = (h) => grade + h;
const foot = v - D - 0.07;
const width = 7.94;
const height = 2.17;
const run = 4.12;

function balustrade(out, u, body, detail) {
  const n = detail < 1 ? 4 : detail === 1 ? 8 : 15;
  const radius = body ? 0.34 : 0.26;
  const pos = (t, h, x) => F.P(u + x, y(h), foot + t * run);
  for (let i = 1; i <= n; i++) {
    const a = (i - 1) / n,
      b = i / n;
    const top = (t) => t * height + 0.44 + (body ? Math.sin(Math.PI * 2 * t) * 0.11 : 0);
    const outer = (t, sign) => pos(t, top(t) - 0.045, sign * radius);
    const rim = (t, sign) => pos(t, top(t) + 0.092, sign * radius * 0.72);
    const quad = (a, b, c, d) => {
      tri(out, 'stair', a, b, c, C.carved);
      tri(out, 'stair', a, c, d, C.carved);
    };
    quad(outer(a, -1), outer(b, -1), rim(b, -1), rim(a, -1));
    quad(outer(b, 1), outer(a, 1), rim(a, 1), rim(b, 1));
    quad(rim(a, -1), rim(b, -1), rim(b, 1), rim(a, 1));
    quad(pos(a, -0.13, -radius), pos(b, -0.13, -radius), outer(b, -1), outer(a, -1));
    quad(pos(b, -0.13, radius), pos(a, -0.13, radius), outer(a, 1), outer(b, 1));
  }
  if (body) {
    const face = point(u, foot - 0.14);
    const head = [
      [0.02, 0.37],
      [0.22, 0.49],
      [0.54, 0.43],
      [0.75, 0.25],
    ];
    lathe(
      out,
      'stair',
      face,
      head.map(([h, r]) => [y(h), r, r * 0.97]),
      detail < 2 ? 8 : 14,
      C.carved,
    );
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'stone', site.core, y(-0.56), y(height - 0.08), C.stone, {
    topSlot: 'paved',
    topColor: C.paved,
  });
  const ring = outwardRing(site.core);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 0.18) continue;
    const x0 = W.P(0, y(height - 0.13), 0.13);
    const a = W.P(W.length, y(height - 0.13), 0.13);
    const b = W.P(W.length, y(height + 0.038), 0.12);
    const c = W.P(0, y(height + 0.038), 0.12);
    tri(out, 'wing', x0, a, b, C.gray);
    tri(out, 'wing', x0, b, c, C.gray);
  }
  const steps = detail ? 10 : 6;
  for (let i = 1; i <= steps; i++) {
    const a = foot + ((i - 1) * run) / steps;
    extrude(
      out,
      'stair',
      rect(u - width, a, u + width, a + run / steps),
      y(-0.22),
      y((height * i) / steps),
      C.gray,
      {
        topSlot: 'paved',
        topColor: C.pale,
      },
    );
  }
  for (const x of [-width, -width * 0.29, width * 0.29, width])
    balustrade(out, u + x, Math.abs(x) < width, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
