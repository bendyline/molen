import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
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
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.99 },
  render: { slot: 'wall', graph: 'stucco', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_log', roughness: 0.96 },
  shadow: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.98 },
};

const { axis, front, shape } = site;
const { building, courts } = shape;
const ochre = rgb('c09a76'),
  gold = rgb('c8a985'),
  lime = rgb('e8dfca'),
  shadow = rgb('6e5541');
const dark = rgb('463b32'),
  deck = rgb('c6bab1'),
  wood = rgb('987251'),
  pale = rgb('c3ae94');
const trim = rgb('bb996e'),
  red = rgb('915446'),
  tau = Math.PI * 2;
const tint = (c, d) => c.map((p) => Math.min(1, Math.max(0, p + d)));
const W = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => W([u, 0, v]).filter((_, i) => i !== 1);
const ring = (p) => outwardRing(p.map(X));
const normals = (a, b) => a[0] * b[0] + a[1] * b[1];
const reverse = (F) =>
  facade(
    F.P(F.length, 0, 0).filter((_, i) => i !== 1),
    F.along.map((x) => -x),
  );
const box = (out, slot, F, a, b, y, h, d, e, col) => fbox(out, slot, F, a, b, y, h, d, e, col);
const panel = (out, slot, F, a, b, y, h, d, col) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), col);
const triangle = (out, slot, F, a, b, c, d, tone) =>
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), tone);
const faces = (p) => p.map((a, i) => wallFace(a, p[(i + 1) % p.length]));

function ventBand(out, F, n, y, h, col, w, depth, pattern) {
  const step = (F.length - 0.91) / n;
  let start = 0;
  for (let j = 0; j < n; j++) {
    if (pattern && j % 5 === 4) continue;
    const x = 0.455 + (j + 0.5) * step,
      d = w * (1 + (((j * 7) % 5) - 2) * 0.045),
      a = x - d,
      b = x + d;
    panel(out, 'render', F, start, a, y, y + h, 0, col);
    triangle(out, 'render', F, [a, y], [x, y + h], [a, y + h], 0, col);
    triangle(out, 'render', F, [b, y], [b, y + h], [x, y + h], 0, col);
    const hole = [
      [a, y],
      [b, y],
      [x, y + h],
    ];
    triangle(out, 'shadow', F, ...hole, -depth, tint(dark, (j % 5) * 0.015));
    for (const [i, p] of hole.entries()) {
      const q = hole[(i + 1) % hole.length];
      quad4(out, 'adobe', F.P(...p, 0), F.P(...q, 0), F.P(...q, -depth), F.P(...p, -depth), trim);
    }
    start = b;
  }
  panel(out, 'render', F, start, F.length, y, y + h, 0, col);
}

function merlons(out, tier, F, y, tone) {
  if (F.length < 1.12) return;
  const n = Math.max(2, Math.round(F.length / [1.48, 1.05, 0.67, 0.58][tier]));
  const step = F.length / n;
  for (let j = 0; j < n; j++) {
    const a = (j + 0.14) * step,
      b = (j + 0.89) * step,
      c = (a + b) / 2,
      t = y + 0.27 + (j % 4) * 0.019;
    const lo = [a, y],
      hi = [b, y],
      top = [c, t];
    triangle(out, 'lime', F, lo, hi, top, 0.024, tone);
    triangle(out, 'lime', F, hi, lo, top, -0.132, tone);
    if (tier > 1) {
      quad4(
        out,
        'lime',
        F.P(...lo, -0.132),
        F.P(...lo, 0.024),
        F.P(...top, 0.024),
        F.P(...top, -0.132),
        tone,
      );
      quad4(
        out,
        'lime',
        F.P(...top, -0.132),
        F.P(...top, 0.024),
        F.P(...hi, 0.024),
        F.P(...hi, -0.132),
        tone,
      );
    }
  }
}

function door(out, tier, F, u, y, w, h, d, closed) {
  const a = u - w / 2,
    b = u + w / 2,
    top = y + h;
  panel(out, closed ? 'wood' : 'shadow', F, a, b, y, top, -d, closed ? wood : dark);
  for (const x of [a, b]) {
    box(out, 'lime', F, x - 0.119, x + 0.117, y - 0.017, top + 0.177, -d, 0.063, lime);
  }
  box(out, 'lime', F, a - 0.121, b + 0.119, top, top + 0.177, -d, 0.073, lime);
  box(out, 'stone', F, a - 0.144, b + 0.141, y - 0.122, y - 0.012, -d, 0.247, pale);
  if (tier > 1 && closed) {
    const count = 7;
    for (let j = 0; j < count; j++) {
      const x = a + ((j + 0.46) * w) / count,
        spacing = w / count;
      panel(
        out,
        'wood',
        F,
        x - 0.017,
        x + 0.014,
        y + 0.08,
        top - 0.06,
        -d + 0.011,
        tint(wood, -0.069),
      );
      for (const p of [0.33, 0.63]) {
        const z = y + h * p;
        triangle(
          out,
          'shadow',
          F,
          [x - spacing * 0.3, z - 0.022],
          [x + spacing * 0.23, z - 0.022],
          [x, z + 0.048],
          -d + 0.019,
          red,
        );
        triangle(
          out,
          'shadow',
          F,
          [x + spacing * 0.23, z + 0.022],
          [x - spacing * 0.3, z + 0.022],
          [x, z - 0.048],
          -d + 0.02,
          red,
        );
      }
    }
    for (const r of [0.17, 0.49, 0.81])
      box(
        out,
        'wood',
        F,
        a + 0.09,
        b - 0.072,
        y + h * r - 0.034,
        y + h * r + 0.031,
        -d,
        -d + 0.035,
        tint(wood, -0.103),
      );
  }
}

function outerWalls(out, tier, outside) {
  const rim = building.roof;
  const matrix = building.outer.map(X);
  const grade = (p) => building.skirt[matrix.findIndex((q) => q[0] === p[0] && q[1] === p[1])];
  for (const [i, F] of faces(outside).entries()) {
    const tone = tint(ochre, (((i * 5) % 8) - 4) * 0.012),
      publicSide = normals(F.normal, front) > 0.97;
    const backSide = normals(F.normal, front) < -0.9;
    const mass = (a, b, y, h) => panel(out, 'render', F, a, b, y, h, 0, tone);
    const d = building.streetDoor,
      u = d.fraction * F.length,
      a = u - d.width / 2,
      b = u + d.width / 2,
      doorTop = d.sill + d.height;
    const x = grade(outside[i]),
      z = grade(outside[(i + 1) % outside.length]);
    const [lo, hi] = [-1.48, 3.33];
    if (publicSide) {
      mass(0, a, lo, hi);
      mass(b, F.length, lo, hi);
      mass(a, b, lo, d.sill);
      mass(a, b, doorTop, hi);
      door(out, tier, F, u, d.sill, d.width, d.height, d.depth, true);
    } else mass(0, F.length, lo, hi);
    const foundation = (a, b) => {
      const g = (q) => x + (z - x) * (q / F.length);
      const pa = F.P(a, g(a) - 0.268, 0.014),
        qa = F.P(a, g(a) + 0.22, 0.017);
      const pb = F.P(b, g(b) - 0.33, 0.014),
        qb = F.P(b, g(b) + 0.21, 0.017);
      quad4(out, 'stone', pa, pb, qb, qa, pale);
    };
    if (publicSide) {
      foundation(0, a);
      foundation(b, F.length);
    } else foundation(0, F.length);
    const detail = F.length > 9 && (publicSide || !backSide);
    if (tier === 0 || !detail) {
      mass(0, F.length, hi, rim + 0.24);
    } else {
      const n = Math.max(7, Math.round(F.length / (tier === 1 ? 0.94 : 0.72)));
      const rows =
        tier === 1
          ? [5.36]
          : tier === 2
            ? [3.46, 5.04, 5.38, 5.72, 6.06]
            : [3.46, 5.02, 5.34, 5.66, 5.98, 6.3, 6.62];
      let start = hi;
      for (const y of rows) {
        mass(0, F.length, start, y);
        const low = y < 4,
          h = low ? 0.14 : 0.196;
        ventBand(out, F, n, y, h, tone, low ? 0.096 : 0.072, 0.225, !low);
        start = y + h;
      }
      mass(0, F.length, start, rim + 0.24);
      for (const s of [0.18, 0.38, 0.63, 0.83]) {
        const u = s * F.length;
        box(out, 'timber', F, u - 0.064, u + 0.068, 7.31, 7.438, -0.072, 0.6, wood);
      }
    }
    if (tier > 0) {
      const n = Math.max(3, Math.round(F.length / 1.4));
      for (let j = 0; j < n; j++) {
        const a = ((j + 0.06) * F.length) / n,
          b = ((j + 0.92) * F.length) / n;
        const h = 0.53 + ((j * 13 + i * 7) % 8) * 0.274;
        panel(out, 'adobe', F, a, b, h, h + 0.041, 0.013, tint(gold, ((j % 5) - 3) * 0.012));
      }
    }
    merlons(out, tier, F, rim + 0.22, tint(gold, 0.044));
  }
}

function gallery(out, tier, { rim, floor, galleryWidth }, i) {
  const loop = ring(rim),
    height = building.roof;
  const walls = faces(loop),
    ceiling = floor + 2.92;
  const backRim = loop.map((p, j) => {
    const left = walls.at(j - 1).normal,
      right = walls[j].normal;
    const bisector = left.map((v, k) => v + right[k]);
    const reach = galleryWidth / normals(bisector, right);
    return p.map((v, k) => v + reach * bisector[k]);
  });
  extrude(out, 'stone', backRim, floor - 0.42, floor, pale, { topSlot: 'lime', topColor: deck });
  extrude(out, 'lime', backRim, ceiling - 0.1, ceiling + 0.11, tint(lime, -0.073), {
    holes: [loop],
    bottom: true,
  });
  for (const [k, F] of walls.entries()) {
    const G = reverse(F),
      color = tint(ochre, 0.034 - k * 0.01);
    const backFace = wallFace(backRim[k], backRim[(k + 1) % backRim.length]),
      rear = reverse(backFace);
    panel(out, 'render', G, 0, F.length, ceiling, height + 0.15, 0, color);
    box(
      out,
      'lime',
      G,
      0,
      F.length,
      ceiling - 0.145,
      ceiling + 0.025,
      -0.133,
      0.075,
      tint(lime, -0.025),
    );
    const slots = tier > 0 && F.length > 1.43 ? Math.max(1, Math.round(backFace.length / 3.41)) : 0;
    const slice = slots ? backFace.length / slots : 0;
    let cursor = 0;
    for (let j = 0; j < slots; j++) {
      const u = (j + 0.53) * slice,
        w = Math.min(0.96, slice * 0.54),
        a = u - w / 2,
        b = u + w / 2;
      const sill = floor + 0.033,
        head = sill + 2.28;
      panel(out, 'render', rear, cursor, a, floor, ceiling, 0, color);
      panel(out, 'render', rear, a, b, head, ceiling, 0, color);
      door(out, tier, rear, u, sill, w, 2.28, 0.155, true);
      cursor = b;
    }
    panel(out, 'render', rear, cursor, backFace.length, floor, ceiling, 0, color);
    if (F.length < 1.43) continue;
    const n = Math.max(1, Math.round(F.length / 2.2));
    for (let j = 0; j <= n; j++) {
      const a = (F.length * (j + 0.1)) / (n + 0.2);
      if (j === n && k > 0) continue;
      const [x, , z] = G.P(a, floor, -0.122),
        r = 0.133;
      const footing = Array.from({ length: tier ? 8 : 4 }, (_, i) => {
        const a = (tau * i) / (tier ? 8 : 4);
        return [x + Math.cos(a) * r, z + Math.sin(a) * r];
      });
      extrude(out, 'lime', footing, floor, ceiling - 0.088, lime);
      if (tier > 0)
        box(
          out,
          'lime',
          G,
          a - 0.205,
          a + 0.205,
          ceiling - 0.243,
          ceiling - 0.141,
          -0.299,
          0.055,
          tint(lime, 0.035),
        );
    }
    if (tier > 0) {
      if (i === 0 && k === 1 && F.length > 4) {
        box(
          out,
          'stone',
          G,
          0.27,
          Math.min(F.length - 0.17, 3.0),
          floor,
          floor + 0.124,
          -galleryWidth + 0.028,
          -galleryWidth + 0.394,
          pale,
        );
        box(
          out,
          'lime',
          G,
          0.31,
          Math.min(F.length - 0.2, 2.96),
          floor + 0.12,
          floor + 0.451,
          -galleryWidth + 0.046,
          -galleryWidth + 0.431,
          lime,
        );
      }
      if (tier > 1) {
        for (let j = 0; j < Math.floor(F.length / 0.35); j++) {
          const x = 0.18 + j * 0.35;
          box(
            out,
            'timber',
            G,
            x - 0.032,
            x + 0.033,
            ceiling - 0.145,
            ceiling - 0.082,
            -galleryWidth - 0.022,
            -0.024,
            wood,
          );
          if (j % 3 === 1)
            triangle(
              out,
              'shadow',
              G,
              [x - 0.069, ceiling - 0.394],
              [x + 0.07, ceiling - 0.394],
              [x, ceiling - 0.272],
              -galleryWidth + 0.006,
              shadow,
            );
        }
      }
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  const outside = ring(building.outer),
    roofs = courts.map((c) => ring(c.rim));
  extrude(out, 'roof', outside, building.roof - 0.17, building.roof, deck, {
    holes: roofs,
    topSlot: 'roof',
    topColor: deck,
  });
  outerWalls(out, tier, outside);
  for (const [i, court] of courts.entries()) gallery(out, tier, court, i);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
