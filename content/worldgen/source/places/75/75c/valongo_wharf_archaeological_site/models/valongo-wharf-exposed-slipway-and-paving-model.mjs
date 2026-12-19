import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  cobble: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.95 },
  setts: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  railing: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const ash = rgb('9c927f');
const ramp = rgb('aaa18d');
const edge = rgb('b2ac9d');
const metal = rgb('4c5251');
const fields = {
  slipway: ['cobble', rgb('817c6c')],
  rough: ['rubble', rgb('988c78')],
  cobbles: ['cobble', rgb('939082')],
  setts: ['setts', rgb('b0a290')],
  austere: ['rubble', rgb('a4977f')],
  ramp: ['setts', rgb('928d7e')],
};
const { origin, axis } = site.frame;
const uv = ([x, z], a) => (x - origin[0]) * a[0] + (z - origin[1]) * a[1];
const point = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const floor = (p, offset) => 0.035 * (uv(p, axis) + 15) + offset;

function pavement(out, detail) {
  for (const field of site.layout) {
    const [ring, ...holes] = field.rings;
    const [slot, tone] = fields[field.kind];
    const height = (p) => floor(p, field.height);
    if (!out.addCap(slot, 'metric:uv', ring, holes, height, [0, 1, 0], (p) => p, tone))
      throw Error('The Valongo pavement could not be triangulated');
    const r = outwardRing(ring);
    for (const [i, p] of r.entries()) {
      const q = r[(i + 1) % r.length];
      quad4(
        out,
        'rubble',
        point(p, height(p) - 0.42),
        point(q, height(q) - 0.42),
        point(q, height(q)),
        point(p, height(p)),
        ash,
      );
      if (!detail || field.kind === 'ramp' || field.kind === 'slipway') continue;
      const f = wallFace(p, q);
      const count = Math.floor(f.length / (detail > 1 ? 1.24 : 3.92));
      for (let j = 0; j < count; j++) {
        const u = (f.length * (j + 0.53)) / count;
        const [x, , z] = f.P(u, 0, -0.34);
        const y = height([x, z]);
        const width = Math.min(
          (f.length / count) * 0.366,
          0.53 + 0.19 * Math.sin(i * 11 + j * 2.2),
        );
        const rise = 0.08 + 0.13 * (1 + Math.cos(i + j * 1.6)) * 0.5;
        fbox(
          out,
          j % 3 === 0 ? 'setts' : 'rubble',
          f,
          u - width,
          u + width,
          y - 0.055,
          y + rise,
          -0.42,
          -0.09,
          j % 3 === 0 ? edge : ash,
        );
      }
    }
  }
  if (!detail) return;
  const r = site.outline;
  const f = wallFace(r[3], r[2]);
  // The stone slipway follows the long western edge.
  for (let i = 2; i < (detail > 1 ? 27 : 12); i++) {
    const n = detail > 1 ? 28 : 13;
    const u = (f.length * i) / n;
    const y = floor([f.P(u, 0)[0], f.P(u, 0)[2]], -1.59);
    const width = Math.min(5.22, 4.4 + 0.58 * Math.cos(i * 1.2));
    fbox(out, 'setts', f, u - 0.14, u + 0.14, y - 0.095, y + 0.086, -width, -0.31, ramp);
  }
}

function surround(out, detail) {
  for (const [i, [x, z, y]] of site.walls.entries()) {
    const [a, b, Y] = site.walls[(i + 1) % site.walls.length],
      p = [x, z],
      q = [a, b];
    const f = wallFace(p, q);
    const bottom = site.foundation;
    const P = f.P(0, y, -0.39),
      Q = f.P(f.length, Y, -0.39);
    const A = f.P(0, y, 0.038),
      B = f.P(f.length, Y, 0.038);
    quad4(out, 'ashlar', point(p, bottom), point(q, bottom), point(q, Y), point(p, y), edge);
    quad4(out, 'ashlar', f.P(f.length, bottom, -0.39), f.P(0, bottom, -0.39), P, Q, ash);
    tri(out, 'trim', A, B, Q, edge);
    tri(out, 'trim', A, Q, P, edge);
    const n = Math.max(1, Math.ceil(f.length / (detail > 1 ? 2.11 : detail ? 4.2 : 9.2)));
    for (let j = 0; j < n; j++) {
      const u = (f.length * j) / n,
        h = y + ((Y - y) * j) / n;
      fbox(out, 'railing', f, u - 0.037, u + 0.037, h - 0.035, h + 0.88, -0.08, 0.055, metal);
    }
    for (const height of detail > 1 ? [0.43, 0.83] : [0.83]) {
      const d = -0.016,
        U = f.length,
        bottom = 0.044;
      quad4(
        out,
        'railing',
        f.P(0, y + height - bottom, d),
        f.P(U, Y + height - bottom, d),
        f.P(U, Y + height, d),
        f.P(0, y + height, d),
        metal,
      );
      quad4(
        out,
        'railing',
        f.P(0, y + height, d - 0.028),
        f.P(U, Y + height, d - 0.028),
        f.P(U, Y + height - bottom, d - 0.028),
        f.P(0, y + height - bottom, d - 0.028),
        metal,
      );
    }
  }
}

function build(mesh, detail) {
  const out = withFootprintCaps(mesh);
  pavement(out, detail);
  surround(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
