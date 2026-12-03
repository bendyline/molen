import { buildChineseHipRoof } from '../../../../packages/worldgen/scripts/chinese-roof-geometry.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const citadelSurfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  dark: { slot: 'window', graph: 'window_punched', roughness: 0.76 },
};
const C = {
  plaster: rgb('b6a476'),
  trim: rgb('ccbb91'),
  stone: rgb('a19783'),
  brick: rgb('8a6455'),
  wood: rgb('705345'),
  door: rgb('403a34'),
  roof: rgb('5c5954'),
  warmerRoof: rgb('846758'),
};

function citadelFrame(site) {
  const { origin, axis, cross } = site;
  const p = (u, v) => origin.map((o, i) => o + u * axis[i] + v * cross[i]);
  const rect = (u0, v0, u1, v1) =>
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ].map(([u, v]) => p(u, v));
  return { p, rect, angle: Math.atan2(axis[1], axis[0]) };
}

export function buildCitadelHipRoof(out, F, halfW, halfD, y, rise, detail, color) {
  const [x, z] = F.p(0, 0);
  const c = Math.cos(F.angle);
  const s = Math.sin(F.angle);
  const facet = (slot, points, direction) => {
    const swept = points.map(([X, height, Z]) => {
      const u = (X - x) * c + (Z - z) * s;
      const v = (Z - z) * c - (X - x) * s;
      const tip = detail && Math.abs(u) > halfW + 0.4 && Math.abs(v) > halfD + 0.4;
      return [X, height + (tip ? 0.26 : 0), Z];
    });
    const a = swept[0];
    for (let i = 1; i < swept.length - 1; i++) {
      const b = swept[i],
        c = swept[i + 1];
      const U = b.map((v, j) => v - a[j]),
        V = c.map((v, j) => v - a[j]);
      const area = [
        U[1] * V[2] - U[2] * V[1],
        U[2] * V[0] - U[0] * V[2],
        U[0] * V[1] - U[1] * V[0],
      ];
      const aligned = area.reduce((sum, v, j) => sum + v * direction[j], 0) > 0;
      tri(out, slot, a, aligned ? b : c, aligned ? c : b, color);
    }
  };
  buildChineseHipRoof(
    facet,
    { x, z, width: halfW * 2, depth: halfD * 2, low: y, rise, angle: F.angle },
    detail,
  );
}

function sunkenArch(out, F, u, base, width, height, detail) {
  const r = width * 0.5;
  const cap = Math.min(0.61, r * 0.74);
  const spring = base + height - cap;
  quad4(
    out,
    'wood',
    F.P(u - r, base, 0.027),
    F.P(u + r, base, 0.027),
    F.P(u + r, spring, 0.027),
    F.P(u - r, spring, 0.027),
    C.door,
  );
  if (detail > 1)
    for (const sign of [-1, 1]) {
      const edge = u + sign * (r + 0.078);
      fbox(out, 'wall', F, edge - 0.079, edge + 0.079, base, spring, 0.01, 0.105, C.trim);
    }
  const n = detail > 1 ? 12 : 7,
    center = F.P(u, spring, 0.027);
  const p = (a, border, d) =>
    F.P(u + (r + border) * Math.cos(a), spring + (cap + border) * Math.sin(a), d);
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / n,
      b = ((j + 1) * Math.PI) / n;
    tri(out, 'wood', center, p(a, 0, 0.027), p(b, 0, 0.027), C.door);
    if (detail > 1)
      quad4(
        out,
        'wall',
        p(a, 0, 0.08),
        p(a, 0.153, 0.08),
        p(b, 0.153, 0.08),
        p(b, 0, 0.08),
        C.trim,
      );
  }
}

function pavilion(out, site, detail, F) {
  const { grade: g, W, D, outline } = site;
  const base = site.foundation;
  extrude(out, 'stone', outline, Math.min(base, g - 0.31), g + 0.32, C.stone);
  extrude(out, 'wall', outline, g + 0.32, g + 5.22, C.plaster);
  const full = outwardRing(outline);
  for (const [i, p] of full.entries()) {
    const face = wallFace(p, full[(i + 1) % full.length]),
      len = face.length;
    fbox(out, 'wall', face, 0, len, g + 4.96, g + 5.34, 0, 0.24, C.trim);
    if (!detail) continue;
    const bays = len > 12 ? 3 : 1;
    for (let k = 0; k < bays; k++) {
      const x = (len * (k + 0.5)) / bays,
        width = k === 1 ? 2.1 : 1.45;
      sunkenArch(out, face, x, g + 0.62, width, 3.43, detail);
      if (detail > 1)
        fbox(
          out,
          'wall',
          face,
          x - width * 0.71,
          x + width * 0.71,
          g + 4.39,
          g + 4.6,
          0,
          0.11,
          C.trim,
        );
    }
  }
  const top = F.rect(-W * 0.53, -D * 0.72, W * 0.53, D * 0.72);
  buildCitadelHipRoof(out, F, W, D, g + 5.17, 1.35, detail, C.roof);
  extrude(out, 'wall', top, g + 5.6, g + 8.57, C.plaster);
  const upper = outwardRing(top);
  for (const [i, p] of upper.entries()) {
    const W = wallFace(p, upper[(i + 1) % upper.length]);
    if (detail)
      sunkenArch(out, W, W.length * 0.5, g + 6.36, Math.min(1.71, W.length * 0.42), 1.66, detail);
  }
  buildCitadelHipRoof(out, F, W * 0.53, D * 0.72, g + 8.49, 1.12, detail, C.roof);
}

function northGate(out, site, detail, F) {
  const { W, D, grade: g } = site;
  const rim = g + 8.71;
  const pathY = g - 0.44;
  const spring = g + 3.28;
  const span = 2.29;
  const F0 = facade(F.p(0, 0), site.axis);
  for (const [lo, hi] of [
    [-W, -span],
    [span, W],
  ]) {
    const ring = F.rect(lo, -D, hi, D);
    extrude(out, 'stone', ring, Math.min(site.foundation, pathY), g + 0.64, C.stone);
    extrude(out, 'brick', ring, g + 0.64, rim, C.brick);
  }
  const at = (u, y, v) => {
    const [x, z] = F.p(u, v);
    return [x, y, z];
  };
  const triangles = (slot, a, b, c, d, color) => {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  };
  const steps = detail === 0 ? 8 : detail === 1 ? 12 : 18;
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * i) / steps,
      b = (Math.PI * (i + 1)) / steps;
    const u = span * Math.cos(a),
      v = span * Math.cos(b);
    const y = spring + span * Math.sin(a),
      h = spring + span * Math.sin(b);
    triangles('brick', at(v, h, D), at(u, y, D), at(u, rim, D), at(v, rim, D), C.brick);
    triangles('brick', at(u, y, -D), at(v, h, -D), at(v, rim, -D), at(u, rim, -D), C.brick);
    triangles('stone', at(u, y, D), at(v, h, D), at(v, h, -D), at(u, y, -D), C.stone);
    if (detail) {
      const t = span + 0.34;
      const p = (angle, r) => at(r * Math.cos(angle), spring + r * Math.sin(angle), -D - 0.04);
      triangles('stone', p(a, span), p(b, span), p(b, t), p(a, t), C.trim);
    }
  }
  const under = F.rect(-span, -D, span, D);
  extrude(out, 'brick', under, rim - 0.115, rim, C.brick);
  for (const [a, b] of [
    [-W, -span],
    [span, W],
  ]) {
    fbox(out, 'stone', F0, a, b, g + 0.63, g + 0.88, -D - 0.16, D + 0.16, C.stone);
  }
  const terrace = outwardRing(F.rect(-W, -D, W, D));
  for (const [i, p] of terrace.entries()) {
    const side = wallFace(p, terrace[(i + 1) % terrace.length]);
    const length = side.length;
    fbox(out, 'stone', side, 0, length, rim, rim + 0.17, -0.39, -0.02, C.trim);
    fbox(out, 'stone', side, 0, length, rim + 0.71, rim + 0.89, -0.39, -0.02, C.trim);
    const sections = Math.ceil(length / (detail ? 1.58 : 3.6));
    for (let j = 0; j < sections; j++) {
      const u = (j * length) / sections;
      fbox(out, 'stone', side, u, u + 0.23, rim + 0.13, rim + 0.91, -0.36, -0.05, C.trim);
    }
  }
  fbox(out, 'stone', F0, -1.01, 1.01, g + 6.3, g + 6.89, -D - 0.1, -D + 0.04, C.trim);
  const hallW = Math.min(W * 0.68, 4.75),
    hallD = D * 0.42;
  const hall = F.rect(-hallW, -hallD, hallW, hallD);
  for (const [u, v] of [
    [-hallW, -hallD],
    [-hallW, hallD],
    [hallW, -hallD],
    [hallW, hallD],
  ]) {
    extrude(out, 'wood', F.rect(u - 0.16, v - 0.16, u + 0.16, v + 0.16), rim, rim + 3.08, C.wood);
  }
  extrude(out, 'wood', hall, rim + 2.94, rim + 3.24, C.wood);
  buildCitadelHipRoof(out, F, hallW, hallD, rim + 3.17, 1.22, detail, C.warmerRoof);
  extrude(
    out,
    'wood',
    F.rect(-hallW * 0.63, -hallD * 0.68, hallW * 0.63, hallD * 0.68),
    rim + 3.8,
    rim + 5.18,
    C.wood,
  );
  buildCitadelHipRoof(out, F, hallW * 0.66, hallD * 0.71, rim + 5.02, 1.19, detail, C.warmerRoof);
}

export function buildVietnameseCitadel(output, site, detail) {
  const out = withFootprintCaps(output);
  const F = citadelFrame(site);
  if (site.up) northGate(out, site, detail, F);
  else pavilion(out, site, detail, F);
}
