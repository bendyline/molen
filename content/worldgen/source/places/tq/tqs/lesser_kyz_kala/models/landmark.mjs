import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.99 },
  rammed: { slot: 'wall', graph: 'earth_rammed', roughness: 0.99 },
  brick: { slot: 'trim', graph: 'brick_stack', roughness: 0.96 },
  crust: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.98 },
};
const { axis, front, shape, terrainGrade } = site;
const { fragments, vaults, mound, floorY } = shape;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (p) => outwardRing(p.map(X));
const tone = rgb('c5a57c'),
  grey = rgb('b7a384'),
  pale = rgb('cbbb9e'),
  honey = rgb('c3a786');
const light = (c, v) => c.map((x) => Math.max(0, Math.min(1, x + v)));
const mix = (a, b, t) => a + (b - a) * t;
const bound = (x, a, b) => Math.min(b, Math.max(a, x));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
function height(u, v) {
  const { minimum, spacing, rows } = terrainGrade;
  const a = bound((u - minimum) / spacing, 0, rows[0].length - 1.0001),
    b = bound((v - minimum) / spacing, 0, rows.length - 1.0001);
  const x = Math.floor(a),
    z = Math.floor(b);
  return mix(
    mix(rows[z][x], rows[z][x + 1], a - x),
    mix(rows[z + 1][x], rows[z + 1][x + 1], a - x),
    b - z,
  );
}

function hill(out, tier) {
  const outer = outwardRing(mound.map(X));
  const uv = (p) => [dot(p, axis), dot(p, front)];
  const m = outer.map(uv);
  const y = m.map(([u, v]) => height(u, v) - 0.22);
  const inner = m.map(([u, v], i) => [u * (0.79 + (i % 4) * 0.015), v * (0.8 + (i % 3) * 0.022)]);
  const center = [-0.27, floorY, 1.35];
  for (let j = 0; j < m.length; j++) {
    const i = (j + 1) % m.length;
    const a = P(m[j][0], y[j], m[j][1]),
      b = P(m[i][0], y[i], m[i][1]);
    const c = P(inner[i][0], floorY, inner[i][1]),
      d = P(inner[j][0], floorY, inner[j][1]);
    quad4(out, 'rammed', a, b, c, d, light(grey, (((j * 7) % 9) - 4) * 0.018));
    tri(out, 'rammed', d, c, P(...center), light(grey, ((j % 3) - 1) * 0.013));
    if (tier > 0) {
      const H = (a, b, t) => a.map((x, k) => mix(x, b[k], t));
      const a0 = H(a, d, 0.42),
        a1 = H(b, c, 0.48),
        b0 = H(a, d, 0.48),
        b1 = H(b, c, 0.54);
      quad4(
        out,
        'crust',
        ...[a0, a1, b1, b0].map(([x, h, z]) => [x, h + 0.025, z]),
        light(honey, (((i * 7) % 4) - 1) * 0.025),
      );
    }
  }
}

function ruin(out, tier, section) {
  const raw = section.points.map(([u, v]) => X([u, v]));
  const reverse = outwardRing(raw)[0] !== raw[0];
  const corners = reverse ? [...section.points].reverse() : section.points;
  const n = corners.length,
    steps = tier === 0 ? 1 : tier === 1 ? 2 : tier === 2 ? 3 : 4;
  const profile = [];
  for (let i = 0; i < n; i++) {
    const a = corners[i],
      b = corners[(i + 1) % n];
    for (let j = 0; j < steps; j++) {
      const t = j / steps,
        k = i * steps + j,
        u = mix(a[0], b[0], t),
        v = mix(a[1], b[1], t);
      const x0 = u - section.center[0],
        z0 = v - section.center[1];
      const erosion = j ? Math.sin((k + section.seed) * 1.73) * 0.25 : 0;
      const top = mix(a[2], b[2], t) + erosion;
      const [nx, nz] = X([u, v]);
      const y0 = Math.min(floorY - 0.08, height(u, v) - 0.27);
      const factor = 1 - ((k * 11 + section.seed) % 7) * 0.015;
      const x1 = section.center[0] + x0 * (0.89 + factor * 0.058),
        z1 = section.center[1] + z0 * (0.86 + factor * 0.06);
      const x2 = section.center[0] + x0 * (0.77 + factor * 0.13),
        z2 = section.center[1] + z0 * (0.76 + factor * 0.15);
      const lip = P(x2, top, z2);
      profile.push([[nx, y0, nz], P(x1, mix(floorY, top, 0.42), z1), lip]);
    }
  }
  const roof = profile.map((p) => p[2]);
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i],
      b = profile[(i + 1) % profile.length],
      s = i + section.seed;
    const col = light(section.hue === 'pale' ? pale : tone, (((s * 13) % 10) - 5) * 0.011);
    if (tier) {
      quad4(out, 'rammed', a[0], b[0], b[1], a[1], light(col, -0.035));
      quad4(out, 'adobe', a[1], b[1], b[2], a[2], col);
      if (tier > 1 && s % 3 === 0) {
        const q = (u, v, t) => u.map((x, i) => mix(x, v[i], t));
        const F = (u, v) =>
          q(q(a[1], b[1], u), q(a[2], b[2], u), v).map((x, i) => (i === 1 ? x + 0.012 : x));
        if (Math.abs(a[2][1] - b[2][1]) < 2.4) {
          tri(out, 'rammed', F(0.15, 0.27), F(0.57, 0.29), F(0.31, 0.46), light(col, -0.075));
          tri(out, 'adobe', F(0.16, 0.67), F(0.53, 0.83), F(0.12, 0.79), light(col, 0.04));
        }
      }
    } else quad4(out, 'adobe', a[0], b[0], b[2], a[2], col);
  }
  const outline = roof.map(([x, , z]) => [x, z]);
  const cap = new MeshBufferBuilder();
  if (
    !cap.addCap(
      'roof',
      'palette:#ffffff',
      outline,
      [],
      (p) => {
        const i = outline.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.00002);
        return i < 0 ? floorY : roof[i][1];
      },
      [0, 1, 0],
      (p) => p,
      pale,
    )
  )
    throw new Error('Could not cap irregular earthen remnant');
  // Keep the broad worn crest from banding across triangulation diagonals.
  const { positions, indices } = cap.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const points = Array.from(indices.slice(i, i + 3), (j) =>
      Array.from(positions.slice(j * 3, j * 3 + 3)),
    );
    out.addTriangle(
      'rammed',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      light(pale, -0.045),
    );
  }
}

function vault(out, tier, control) {
  const { from, to, half, rise, spring, sill, length, cap, side } = control;
  const vu = from.map((x, i) => to[i] - x),
    F = facade(X(from), X(vu));
  // Pointed squinch and roof evidence survives as short open masonry barrels.
  const points = pointedArch(half, rise, tier === 0 ? 2 : tier === 1 ? 4 : tier === 2 ? 6 : 8);
  const opening = [[-half, sill], ...points.map(([u, h]) => [u, h + spring]), [half, sill]];
  const d1 = side * length;
  const ds = [Math.min(0, d1), Math.max(0, d1)];
  const capAt = (u) => cap + 0.14 * Math.sin(u * 4.31) + (u >= 0 ? 0.16 : -0.08);
  for (let j = 0; j < opening.length - 1; j++) {
    const [a, y] = opening[j],
      [b, k] = opening[j + 1];
    if (b - a > 1e-4) {
      for (const d of [0, d1]) {
        const ring = [F.P(a, y, d), F.P(b, k, d), F.P(b, capAt(b), d), F.P(a, capAt(a), d)];
        quad4(
          out,
          'adobe',
          ...(d === ds[1] ? ring : ring.toReversed()),
          light(tone, ((j % 5) - 2) * 0.019),
        );
      }
      quad4(
        out,
        'rammed',
        ...[
          F.P(a, capAt(a), ds[1]),
          F.P(b, capAt(b), ds[1]),
          F.P(b, capAt(b), ds[0]),
          F.P(a, capAt(a), ds[0]),
        ],
        pale,
      );
    }
    quad4(
      out,
      'rammed',
      F.P(a, y, ds[0]),
      F.P(b, k, ds[0]),
      F.P(b, k, ds[1]),
      F.P(a, y, ds[1]),
      light(grey, ((j % 3) - 1) * 0.026),
    );
  }
  fbox(out, 'adobe', F, -half - 0.62, -half, sill - 0.16, capAt(-half), ...ds, tone);
  fbox(out, 'adobe', F, half, half + 0.6, sill - 0.16, capAt(half), ...ds, tone);
  if (tier > 0) {
    const bands = tier === 1 ? 3 : tier === 2 ? 5 : 7;
    for (let i = 0; i < bands; i++) {
      const d = mix(ds[0] + 0.16, ds[1] - 0.16, i / (bands - 1));
      for (let j = 1; j < opening.length - 2; j++) {
        const [u, h] = opening[j],
          [v, k] = opening[j + 1];
        const a = F.P(u * 0.988, h - 0.048, d - 0.058),
          b = F.P(v * 0.988, k - 0.048, d - 0.058),
          c = F.P(v * 0.988, k - 0.048, d + 0.058),
          e = F.P(u * 0.988, h - 0.048, d + 0.058);
        quad4(out, 'brick', a, b, c, e, light(honey, ((i % 3) - 1) * 0.016));
      }
    }
  }
}

function geometry(sink, tier) {
  const out = withFootprintCaps(sink);
  hill(out, tier);
  for (const section of fragments) ruin(out, tier, section);
  for (const pair of vaults) vault(out, tier, pair);
  if (tier > 1)
    for (let i = 0; i < (tier === 2 ? 11 : 19); i++) {
      const u = -5.7 + ((i * i * 13 + i * 19 + 23) % 173) * 0.055,
        v = -8.6 + ((i * i * 11 + i * 71 + 31) % 241) * 0.065;
      const size = 0.12 + (i % 5) * 0.034,
        y = floorY + 0.036;
      const stone = ring([
        [u - size, v - 0.1],
        [u + 0.24, v - 0.19],
        [u + 0.26, v + 0.13],
        [u - size * 0.83, v + 0.15],
      ]);
      extrude(
        out,
        'crust',
        stone,
        y,
        y + 0.13 + (i % 3) * 0.027,
        light(honey, ((i % 5) - 2) * 0.024),
      );
    }
}
export const buildSkyline = (out) => geometry(out, 0);
export const buildDistrict = (out) => geometry(out, 1);
export const buildStreet = (out) => geometry(out, 2);
export const buildCloseup = (out) => geometry(out, 3);
export const buildMaster = buildCloseup;
