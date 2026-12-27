import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Original medium-fi exterior of the Fukuoka City Museum main building. */
import {
  ShapeUtils,
  Vector2,
} from '../../../../../../../../packages/client/node_modules/three/build/three.module.js';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_granite', roughness: 0.83 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
  barrel: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.63 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.3 },
};
const colors = {
  shell: rgb('91918b'),
  lightStone: rgb('c7c3b7'),
  darkerStone: rgb('9d9f99'),
  plinth: rgb('a9a69d'),
  roof: rgb('999d9d'),
  barrel: rgb('b8bfc1'),
  flash: rgb('828b8e'),
  frame: rgb('26353a'),
  glazing: ['374959', '415465', '3f535e', '50636e'].map(rgb),
};
const eaves = 20;
const front = fit.frontageZ;
const sideEdge = (a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  return { a, b, length, dx, dz, nx: dz / length, nz: -dx / length };
};
const face = (out, slot, a, b, lo, hi, tint) =>
  quad4(out, slot, [a[0], lo, a[1]], [a[0], hi, a[1]], [b[0], hi, b[1]], [b[0], lo, b[1]], tint);
const at = (e, t, push = 0) => [e.a[0] + e.dx * t + e.nx * push, e.a[1] + e.dz * t + e.nz * push];

function roofSurface(out) {
  const toVectors = (ring) => ring.map(([x, z]) => new Vector2(x, z));
  const points = [fit.outline, ...fit.holes].flat();
  const triangles = ShapeUtils.triangulateShape(toVectors(fit.outline), fit.holes.map(toVectors));
  for (const ids of triangles) {
    let [a, b, c] = ids.map((i) => [points[i][0], eaves, points[i][1]]);
    if ((b[2] - a[2]) * (c[0] - a[0]) < (b[0] - a[0]) * (c[2] - a[2])) [b, c] = [c, b];
    tri(out, 'roof', a, b, c, colors.roof);
  }
}
function glazing(out, e, lo, hi, maxBays, detail, range = [0.025, 0.975]) {
  const [start, end] = range;
  for (let i = 0; i < maxBays; i++) {
    const a = start + ((end - start) * i) / maxBays;
    const b = start + ((end - start) * (i + 1)) / maxBays;
    face(
      out,
      'glass',
      at(e, a, 0.026),
      at(e, b, 0.026),
      lo,
      hi,
      colors.glazing[i % colors.glazing.length],
    );
    if (detail === 0) continue;
    if (hi > 15) {
      const p = at(e, a, 0.32);
      box(out, 'metal', [p[0] - 0.19, 0, p[1] - 0.39], [p[0]+0.19, 19.42, p[1]+0.39], colors.frame);
    }
    const width = 0.085 / e.length;
    face(out, 'metal', at(e, a - width, 0.064), at(e, a + width, 0.064), lo, hi, colors.frame);
  }
  for (const y of [lo, (lo + hi) / 2, hi])
    face(out, 'metal', at(e, start, 0.064), at(e, end, 0.064), y - 0.055, y + 0.055, colors.frame);
}

function museumShell(out, detail) {
  for (const ring of [fit.outline, ...fit.holes]) {
    for (let i = 0; i < ring.length; i++) {
      const e = sideEdge(ring[i], ring[(i + 1) % ring.length]);
      if (e.length < 0.0005) continue;
      if (ring === fit.outline && fit.footStations) {
        const points = fit.footStations.filter(({ idx }) => idx === i);
        points.push(fit.footStations.find(({ idx }) => idx === (i + 1) % ring.length));
        for (let index = 0; index < points.length - 1; index++) {
          const a = points[index];
          const b = points[index + 1];
          const foot = (value) => [value.p[0], value.y, value.p[1]];
          const rim = (value) => [value.p[0], value.y + 0.84, value.p[1]];
          const top = (value) => [value.p[0], 18.4, value.p[1]];
          if (Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < 0.0001) continue;
          quad4(out, 'foundation', foot(a), rim(a), rim(b), foot(b), colors.plinth);
          quad4(out, 'masonry', rim(a), top(a), top(b), rim(b), colors.shell);
        }
      } else {
        face(out, 'foundation', e.a, e.b, fit.footing, 0.45, colors.plinth);
        face(out, 'masonry', e.a, e.b, 0.45, 18.4, colors.shell);
      }
      face(out, 'masonry', at(e, 0, 0.028), at(e, 1, 0.028), 18.4, eaves, colors.darkerStone);
      if (e.length < 18) continue;
      const frontWall = e.nz > 0.86 && Math.min(e.a[1], e.b[1]) > front - 0.3;
      if (frontWall) {
        glazing(
          out,
          e,
          0.55,
          18.18,
          detail === 2 ? Math.max(7, Math.round(e.length / 2.9)) : detail ? 8 : 3,
          detail,
          [0.075, 0.915],
        );
        continue;
      }
      if (detail && e.length > 28) {
        glazing(
          out,
          e,
          10.75,
          14.1,
          detail === 2 ? Math.round(e.length / 5.3) : 9,
          detail,
          [0.08, 0.93],
        );
        if (detail === 2) glazing(out, e, 2.24, 4.74, Math.round(e.length / 6), 0, [0.13, 0.89]);
      }
    }
  }
  roofSurface(out);
  for (const x of [-37.4, 27.6]) {
    box(out, 'roof', [x - 6, eaves, -28], [x + 9, eaves + 0.62, 8], colors.barrel);
    box(
      out,
      'barrel',
      [x - 6.15, eaves + 0.62, -28.15],
      [x + 9.15, eaves + 0.81, 8.15],
      colors.flash,
    );
  }
}

function entryCurtain(out, detail) {
  const entry = sideEdge([12.75, front + 0.18], [-12.75, front + 0.18]);
  glazing(out, entry, 4.05, 19.75, detail === 2 ? 12 : 6, detail, [0.02, 0.98]);
  const x = (fit.portalBounds[0] + fit.portalBounds[2]) / 2;
  const doorZ = front + 0.31;
  const floor = fit.doorFloor ?? 0;
  box(
    out,
    'glass',
    [x - 4.35, floor, doorZ],
    [x + 4.35, floor + 3.55, doorZ + 0.1],
    colors.glazing[0],
  );
  for (const offset of [-4.35, -2.17, 0, 2.17, 4.35]) {
    box(
      out,
      'metal',
      [x + offset - 0.046, floor, doorZ + 0.11],
      [x + offset + 0.046, floor + 3.55, doorZ + 0.2],
      colors.frame,
    );
  }
  box(
    out,
    'metal',
    [x - 4.38, floor + 2.43, doorZ + 0.11],
    [x + 4.38, floor + 2.515, doorZ + 0.2],
    colors.frame,
  );
  if (detail === 2) {
    for (const side of [-1, 1]) {
      const px = x + side * 7.8;
      box(
        out,
        'glass',
        [px - 2.32, 0.95, doorZ],
        [px + 2.32, 3.79, doorZ + 0.089],
        colors.glazing[2],
      );
    }
  }
}

function vaultedHall(out, detail) {
  const width = 24.7,
    rise = 9,
    z0 = -46.2,
    z1 = front - 0.1;
  const count = detail === 2 ? 32 : detail ? 14 : 8;
  const p = (i, z) => {
    const theta = (Math.PI * i) / count;
    return [(width / 2) * Math.cos(theta), eaves + rise * Math.sin(theta), z];
  };
  for (let i = 0; i < count; i++) {
    const su = p(i, z0),
      sv = p(i + 1, z0),
      tu = p(i, z1),
      tv = p(i + 1, z1);
    quad4(out, 'barrel', su, sv, tv, tu, colors.barrel);
    tri(out, 'masonry', [0, eaves, z0], sv, su, colors.darkerStone);
    tri(out, 'glass', [0, eaves, z1], tu, tv, colors.glazing[i % colors.glazing.length]);
    if (detail && i % 2 === 0) {
      const points = [su, sv, tv, tu].map(([x, y, z]) => [x, Math.min(28.998, y + 0.035), z]);
      const band = points.map(([x, y, z], j) => [x, y, z0 + (z - z0) / 70 + (j > 1 ? 22 : 21)]);
      quad4(out, 'barrel', ...band, colors.flash);
    }
  }
  box(out, 'glass', [-0.76, 28.72, z0 + 4], [0.76, 29, z1 - 2], colors.glazing[1]);
}

function gateway(out, detail) {
  const [left, z0, right, z1] = fit.portalBounds;
  const center = (left + right) / 2;
  const radius = 5.09,
    spring = 11.65,
    cap = 23.35;
  const toe = front + 0.32;
  const shell = (x0, x1, low, high, near, far, tint = colors.lightStone) =>
    box(out, 'masonry', [x0, low, near], [x1, high, far], tint);
  for (const [a, b] of [
    [left, center - radius],
    [center + radius, right],
  ]) {
    shell(a, b, fit.footing, spring, toe, z1 - 0.055);
    shell(a, b, spring, cap, toe, z1 - 0.055);
    shell(a, b, cap, cap + 0.31, toe, z1 - 0.03, colors.darkerStone);
  }
  shell(center-radius, center+radius, 17.73, cap, toe, z1 - 0.06);
  shell(center-radius, center+radius, cap, cap + 0.32, z1 - 2, z1, colors.darkerStone);
  const count = detail === 2 ? 22 : detail ? 14 : 8;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * i) / count,
      b = (Math.PI * (i + 1)) / count;
    const point = (theta, z) => [
      center + radius * Math.cos(theta),
      spring + radius * Math.sin(theta),
      z,
    ];
    const q0 = point(a, z1 - 0.065),
      q1 = point(b, z1 - 0.065);
    const t0 = [q0[0], 17.73, q0[2]],
      t1 = [q1[0], 17.73, q1[2]];
    quad4(out, 'masonry', q1, q0, t0, t1, colors.lightStone);
    quad4(out, 'masonry', point(a, toe), q0, q1, point(b, toe), colors.darkerStone);
    if (detail > 0) {
      const rim = (theta, r) => [
        center + r * Math.cos(theta),
        spring + r * Math.sin(theta),
        z1 - 0.015,
      ];
      quad4(
        out,
        'masonry',
        rim(b, radius),
        rim(a, radius),
        rim(a, radius + 0.29),
        rim(b, radius + 0.29),
        colors.lightStone,
      );
    }
  }
  if (fit.apron) {
    for (const { outline, height } of fit.apron) {
      const vertices = outline.map(([x, z], i) => [x, height[i], z]);
      quad4(out, 'foundation', vertices[0], vertices[1], vertices[2], vertices[3], colors.plinth);
    }
  }
}

function build(out, detail) {
  museumShell(out, detail);
  entryCurtain(out, detail);
  vaultedHall(out, detail);
  gateway(out, detail);
  for (const x of [-31.2,31.2]) {
    box(out,'metal',[x-18.25,18.14,56.1],[x+18.25,19.28,57.48],colors.frame);
    box(out,'metal',[x-17.95,3.02,56.05],[x+17.95,3.49,57.04],colors.frame);
  }
}
export const { buildMaster, buildDistrict, buildSkyline } = outwardLevels({
buildMaster: (out) => build(out, 2),
buildDistrict: (out) => build(out, 1),
buildSkyline: (out) => build(out, 0),
});
