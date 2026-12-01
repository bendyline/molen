import { createRequire } from 'node:module';
import { facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../shore-plan.json' with { type: 'json' };

const require = createRequire(new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url));
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: .95 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: .96 },
  roof: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: .96 },
  carving: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: .96 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: .96 },
  dark: { slot: 'trim', graph: 'stone_basalt_raw', roughness: .9 },
};
const gray = rgb('8c7c68');
const buff = rgb('ae9577');
const sun = rgb('c2a98a');
const rubble = rgb('86755e');
const dark = rgb('332d29');
const { frame: { origin, along, across }, rim, rimGrade, mainAxisZ: axis, courtGrade: slope } = plan;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, k) => c.map(v => v * k);
const weather = i => ((i * 61 + 21 * (i % 17) + 19) % 131) / 131;
const ground = (u, z) => origin.map((v, i) => v + along[i] * u + across[i] * z);
const P = (u, z, y) => { const [x, w] = ground(u, z); return [x, y, w]; };
const line = (u, z, dx, dz) => facade(ground(u, z), along.map((v, i) => v * dx + across[i] * dz));
const F = line(0, 0, 1, 0);
const box = (out, slot, x0, x1, z0, z1, low, high, color) =>
  fbox(out, slot, F, x0, x1, low, high, z0, z1, color);
const gradePlane = (u, z) => slope.origin + slope.along * u + slope.across * (z - axis);
const courtY = (u, z) => Math.max(slope.minimum, gradePlane(u, z));

function lid(out, slot, outline, y, color) {
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map(j => outline[j]);
    tri(out, slot, P(...a, y), P(...c, y), P(...b, y), color);
  }
}

function rimAt(x, z, w, d, corner) {
  return corner === 0 ? [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]] :
    [[x - w + corner, z - d], [x + w - corner, z - d], [x + w, z - d + corner],
      [x + w, z + d - corner], [x + w - corner, z + d], [x - w + corner, z + d],
      [x - w, z + d - corner], [x - w, z - d + corner]];
}

// Successive stone courses, walked clockwise in plan. Groups share the small common stone palette.
function course(out, slot, x, z, layers, color, corner = 0, cap = false) {
  const rings = layers.map(([y, w, d]) => rimAt(x, z, w, d, corner).map(p => P(...p, y)));
  for (let j = 0; j + 1 < rings.length; j++) {
    for (let i = 0; i < rings[j].length; i++) {
      const k = (i + 1) % rings[j].length;
      quad4(out, slot, rings[j][i], rings[j + 1][i], rings[j + 1][k], rings[j][k],
        tint(color, .88 + .22 * weather(123 + i + j * 4)));
    }
  }
  if (cap) {
    const [y, w, d] = layers.at(-1);
    lid(out, slot, rimAt(x, z, w, d, corner), y, color);
  }
}

// A small hand-shaped loft for rounded stone caps, worn figures and the tapering pots.
function rounded(out, slot, x, z, layers, sides, color, cap = true, soffit = false) {
  const rings = layers.map(([y, w, d, shift = 0, sidestep = 0]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i + .5) * Math.PI * 2 / sides;
      return P(x + shift + w * Math.cos(a), z + sidestep + d * Math.sin(a), y);
    }));
  for (let j = 0; j + 1 < rings.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const shade = tint(color, .91 + weather(74 + j * 3 + i) * .18);
      if (layers[j + 1][1] === 0) tri(out, slot, rings[j][i], rings[j + 1][i], rings[j][k], shade);
      else quad4(out, slot, rings[j][i], rings[j + 1][i], rings[j + 1][k], rings[j][k], shade);
    }
  }
  if (cap && layers.at(-1)[1] > 0) {
    const ring = rings.at(-1);
    for (let i = 1; i < sides - 1; i++) tri(out, slot, ring[0], ring[i + 1], ring[i], color);
  }
  if (soffit) {
    const ring = rings[0];
    for (let i = 1; i < sides - 1; i++) tri(out, slot, ring[0], ring[i], ring[i + 1], tint(color, .77));
  }
}

function court(out, detail) {
  // The west court is shallow, then the paving follows the measured shoreward grade.
  for (const sign of [-1, 1]) {
    const outline = rim.flatMap((a, i) => {
      const b = rim[(i + 1) % rim.length];
      const low = gradePlane(...a) - slope.minimum, high = gradePlane(...b) - slope.minimum;
      const p = low * sign >= 0, q = high * sign >= 0;
      if (p === q) return p ? [a] : [];
      const t = low / (low - high), cut = a.map((v, j) => mix(v, b[j], t));
      return p ? [a, cut] : [cut];
    });
    const indices = earcut(outline.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const [a, c, b] = indices.slice(i, i + 3).map(j => outline[j]);
      tri(out, 'foundation', P(...a, courtY(...a)), P(...b, courtY(...b)), P(...c, courtY(...c)), tint(buff, .95));
    }
  }
  for (const [i, a] of rim.entries()) {
    const b = rim[(i + 1) % rim.length];
    quad4(out, 'foundation', P(...a, rimGrade[i] - .15), P(...b, rimGrade[(i + 1) % rim.length] - .15),
      P(...b, courtY(...b)), P(...a, courtY(...a)), tint(rubble, .90 + .18 * weather(i + 15)));
  }
  if (detail === 0) return;
  // Seaward shallow arrivals form a small terrace around the narrow axial opening.
  const count = detail === 1 ? 3 : 6;
  for (let i = 0; i < count; i++) {
    const u = 45.920 - i * 3.66 / count;
    const w = 2.55 + i * .33 / count;
    const low = courtY(u - 3.66 / count, axis + w) - .10;
    const high = courtY(u, axis - w) + .082;
    box(out, 'foundation', u - 3.66 / count, u, axis - w, axis + w, low, high, tint(buff, .87 + .23 * weather(i)));
  }
  if (detail < 2) return;
  for (let i = 0; i < 16; i++) {
    const u = 2 + i * 2.55;
    const length = i > 13 ? 4.6 : 8.6;
    for (const sign of [-1, 1]) {
      const b = sign > 0 ? -.61 : -20.43;
      const z = b - sign * (i > 13 ? 2.75 : 0);
      const point = (u, z) => P(u, z, courtY(u, z) + .006);
      const pts = [point(u - .015, z), point(u - .015, z - sign * length),
        point(u + .015, z - sign * length), point(u + .015, z)];
      if (sign > 0) pts.reverse();
      quad4(out, 'stone', ...pts, tint(rubble, .86));
    }
  }
}

function plinth(out, x, z, y, w, d, detail) {
  const floor = courtY(x - w, z + d) - .11;
  course(out, 'foundation', x, z, detail === 0 ? [[floor, w, d], [y, w - .16, d - .16]] :
    [[floor, w, d], [y - .30, w, d], [y - .23, w - .19, d - .19], [y - .09, w - .19, d - .19],
      [y, w - .24, d - .24]], rubble, 0, true);
}

function stoneDoor(out, F, half, y, top, detail) {
  fbox(out, 'dark', F, -half, half, y + .045, top - .015, -.68, -.64, tint(dark, .82));
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    const u = s * (half + .12);
    fbox(out, 'carving', F, u - .11, u + .11, y + .13, top + .19, -.065, .14, buff);
    if (detail > 1) {
      fbox(out, 'roof', F, u - .21, u + .21, y + .09, y + .34, -.04, .21, tint(gray, .98));
      fbox(out, 'roof', F, u - .18, u + .18, top - .25, top + .09, -.04, .23, tint(buff, .92));
    }
  }
  fbox(out, 'carving', F, -half - .26, half + .26, top + .04, top + .28, -.03, .23, tint(sun, .91));
}

function panel(out, F, u, low, high, width, detail, index) {
  const side = width * .5;
  const wall = tint(gray, .87 + weather(index) * .24);
  fbox(out, 'granite', F, u - side, u + side, low, high, -.018, .051, wall);
  for (const sign of [-1, 1]) {
    const c = u + sign * side * .77;
    fbox(out, 'carving', F, c - .12, c + .12, low + .03, high + .07, .033, .152, tint(buff, .89 + weather(index + sign) * .20));
    if (detail > 1) {
      fbox(out, 'stone', F, c - .175, c + .175, low, low + .20, .048, .21, tint(gray, 1.08));
      fbox(out, 'stone', F, c - .159, c + .159, high - .18, high + .035, .048, .20, buff);
    }
  }
  fbox(out, 'roof', F, u - side * .99, u + side * .99, high - .11, high + .10, .058, .26, tint(buff, .89));
  if (detail > 1) {
    // The shallow temple-wall relief reads as weathered forms at street scale.
    const v = .045 * (weather(index + 6) - .5);
    fbox(out, 'carving', F, u - .135, u + .14, low + .34, high - .30, .045, .14, tint(buff, .84 + weather(index) * .17));
    if (detail === 3) {
      fbox(out, 'carving', F, u + v - .103, u + v + .103, high - .315, high - .11, .08, .206, tint(buff, .95));
      for (const sign of [-1, 1]) {
        const c = u + v + sign * .076;
        fbox(out, 'carving', F, c - .036, c + .036, low + .11, low + .44, .071, .145, tint(buff, .85 + .21 * weather(index + sign)));
      }
    }
  }
}

function shaft(out, x, z, y, w, d, h, doorSign, detail) {
  const x0 = x - w, x1 = x + w, z0 = z - d, z1 = z + d;
  const half = d * .25, top = y + h * .66;
  const threshold = doorSign > 0 ? x1 : x0;
  const back = doorSign > 0 ? x0 : x1 - .74;
  const end = doorSign > 0 ? x0 + .74 : x1;
  box(out, 'granite', back, end, z0, z1, y, y + h, gray);
  box(out, 'granite', x0, x1, z0, z - half, y, y + h, gray);
  box(out, 'granite', x0, x1, z + half, z1, y, y + h, gray);
  box(out, 'granite', x0, x1, z - half, z + half, top, y + h, gray);
  stoneDoor(out, line(threshold, z, 0, -doorSign), half, y, top, detail);
  if (detail === 0) return;
  const faces = [
    [line(x, z0, -1, 0), 0, w], [line(x, z1, 1, 0), 0, w],
    [line(x0, z, 0, 1), doorSign === -1, d], [line(x1, z, 0, -1), doorSign === 1, d],
  ];
  for (const [i, [wall, opening, radius]] of faces.entries()) {
    const n = detail === 1 ? 3 : 5;
    const stride = (radius * 2 - .4) / n;
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * stride;
      if (opening && Math.abs(u) < half + .46) continue;
      panel(out, wall, u, y + .40, y + h - .43, stride * .76, detail, i * 31 + j);
    }
  }
}

function corniceRelief(out, x, z, y, w, d, height, detail, seed) {
  const facades = [
    [line(x, z - d, -1, 0), w], [line(x, z + d, 1, 0), w],
    [line(x - w, z, 0, 1), d], [line(x + w, z, 0, -1), d],
  ];
  for (const [i, [F, span]] of facades.entries()) {
    const n = span < 1.53 ? 3 : span < 3.35 ? 5 : 7;
    const stride = span * 1.80 / n;
    for (let j = 0; j < n; j++) {
      if (detail === 1 && (j % 2 || i > 1)) continue;
      const u = (j - (n - 1) / 2) * stride;
      const b = y + height * (.09 + .06 * weather(seed + j * 4));
      const h = height * (.60 + .13 * weather(seed + j * 7));
      const w = stride * (j % 2 === 0 ? .44 : .26);
      const c = tint(buff, .82 + .28 * weather(seed + j + i));
      const face = (a, b) => F.P(a, b, .12);
      if (detail > 1 && j % 2 === 0) {
        quad4(out, 'carving', face(u - w * .81, b), face(u + w * .81, b), face(u + w * .66, b + h * .66), face(u - w * .66, b + h * .66), c);
        tri(out, 'carving', face(u - w * .66, b + h * .66), face(u + w * .66, b + h * .66), face(u, b + h), c);
        fbox(out, 'stone', F, u - w * .33, u + w * .33, b + .035, b + h * .56, .114, .218, tint(c, .85));
      } else {
        fbox(out, 'carving', F, u - w * .64, u + w * .64, b, b + h, .011, .11, c);
      }
      if (detail === 3) {
        fbox(out, 'stone', F, u - w * .46, u + w * .46, y - .07, y + .08, .02, .14, tint(c, .88));
      }
    }
  }
}

function vimana(out, {x, z, scale, side, tiers}, detail) {
  const s = scale, y = courtY(x, z) + .70;
  const width = 4.70 * s, depth = 4.23 * s;
  plinth(out, x, z, y, width + .77, depth + .77, detail);
  shaft(out, x, z, y, width - .41, depth - .11, 3.83 * s, side, detail);
  const p = y + 3.65 * s;
  const e = p + 1.01 * s;
  course(out, 'roof', x, z, detail === 0 ?
    [[p, width - .17, depth], [p + .26 * s, width + .13, depth + .30], [e, width - .45, depth - .20]] :
    [[p, width - .25, depth], [p + .24 * s, width + .22, depth + .36], [p + .40 * s, width + .22, depth + .36],
      [p + .56 * s, width + .10, depth + .23], [p + .72 * s, width - .12, depth + .11], [e, width - .50, depth - .22]],
    tint(buff, .96));
  let h = e;
  let w = width - .54 * s, d = depth - .21 * s;
  for (let i = 0; i < tiers.length; i++) {
    const rise = tiers[i] * s;
    const nextW = w - Math.max(.43 * s, w * .20), nextD = d - Math.max(.40 * s, d * .20);
    const shelf = (.14 + .036 * (tiers.length - i)) * s;
    if (detail === 0) {
      course(out, 'roof', x, z, [[h, w, d], [h + rise * .71, w + shelf, d + shelf], [h + rise, nextW, nextD]],
        tint(buff, .81 + weather(i + 38) * .27));
    } else {
      course(out, 'granite', x, z, [[h, w, d], [h + rise * .62, w, d]], tint(gray, .98 + .12 * weather(i + 46)));
      course(out, 'roof', x, z,
        [[h + rise * .58, w, d], [h + rise * .69, w + shelf * .73, d + shelf * .73],
          [h + rise * .76, w + shelf, d + shelf], [h + rise * .86, w + shelf, d + shelf],
          [h + rise, nextW, nextD]], tint(buff, .92 + .16 * weather(i + 55)));
      corniceRelief(out, x, z, h + .046, w, d, rise * .52, detail, i + 22);
      if (detail > 1) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const a = x + sx * w * .92, b = z + sz * d * .87, base = h + rise * .83;
          const r = s * (.22 + .055 * (tiers.length - i));
          rounded(out, 'carving', a, b, [[base, r, r], [base + r * .58, r, r],
            [base + r * 1.54, r * .54, r * .55], [base + r * 2.12, r * .15, r * .14]],
            detail === 3 ? 8 : 4, tint(buff, .85 + .22 * weather(i)));
        }
      }
    }
    h += rise;
    w = nextW;
    d = nextD;
  }
  const collar = h + .84 * s, dome = collar + 2.19 * s;
  const r = 1.63 * s;
  rounded(out, 'granite', x, z, [[h, r * .58, r * .58], [collar, r * .56, r * .56]], detail > 1 ? 12 : 8, gray);
  rounded(out, 'roof', x, z, detail === 0 ?
    [[collar, r, r], [dome - .67 * s, r * .92, r * .92], [dome, r * .38, r * .38]] :
    [[collar, r * .91, r * .91], [collar + .20 * s, r, r], [collar + .55 * s, r, r],
      [dome - .87 * s, r * .93, r * .93], [dome - .39 * s, r * .72, r * .72], [dome, r * .42, r * .42]],
    detail === 3 ? 16 : 8, tint(buff, 1.03), true, true);
  rounded(out, 'dark', x, z, detail === 0 ?
    [[dome, .21 * s, .21 * s], [dome + .60 * s, .46 * s, .46 * s], [dome + 1.89 * s, 0, 0]] :
    [[dome, .26 * s, .26 * s], [dome + .23 * s, .31 * s, .31 * s], [dome + .55 * s, .48 * s, .48 * s],
      [dome + .91 * s, .45 * s, .45 * s], [dome + 1.10 * s, .26 * s, .26 * s],
      [dome + 1.27 * s, .22 * s, .22 * s], [dome + 1.48 * s, .11 * s, .11 * s], [dome + 1.94 * s, 0, 0]],
    detail === 3 ? 12 : detail === 0 ? 5 : 8, tint(dark, 1.14), false);
}

function porches(out, detail) {
  const floor = courtY(31.42, axis) - .035, connector = courtY(15.52, axis);
  plinth(out, 15.52, axis, connector + .64, 5.52, 4.84, detail);
  box(out, 'granite', 9.70, 19.95, axis - 4.47, axis + 4.39, connector + .63, connector + 4.28, tint(gray, .99));
  plinth(out, 31.42, axis, floor + .62, 3.37, 3.45, detail);
  // Stone porch reveals the east-facing entry under the solid lintel.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [axis - 2.83, axis - 1.25] : [axis + 1.25, axis + 2.83];
    box(out, 'granite', 28.45, 34.06, a, b, floor + .62, floor + 4.19, gray);
  }
  box(out, 'granite', 28.45, 34.06, axis - 1.25, axis + 1.25, floor + 3.13, floor + 4.19, gray);
  stoneDoor(out, line(34.06, axis, 0, -1), 1.25, floor + .62, floor + 3.13, detail);
  for (const [x, w, d, base] of [[15.0, 5.23, 4.55, connector], [31.66, 2.63, 3.06, floor]]) {
    const y = base + 4.15;
    course(out, 'roof', x, axis, detail === 0 ? [[y, w, d], [y + .83, w - .2, d - .2]] :
      [[y, w, d], [y + .19, w + .19, d + .20], [y + .41, w + .16, d + .19],
        [y + .68, w, d], [y + .96, w - .32, d - .33]], tint(buff, .91), 0, true);
    if (detail < 2) continue;
    for (const sign of [-1, 1]) {
      const F = line(x, axis + sign * (d - .09), sign, 0);
      for (let u = -w + .45; u < w - .31; u += detail === 3 ? .96 : 1.40) {
        const v = sign * (u + x);
        panel(out, F, u, base + 1.0, base + 3.86, .76, detail, Math.abs(Math.round(v * 7)));
        rounded(out, 'carving', x + sign * u, axis + sign * (d - .15),
          [[y + .47, .36, .31], [y + .82, .36, .30], [y + 1.10, .17, .16]],
          detail === 3 ? 7 : 5, tint(buff, .91 + .16 * weather(Math.abs(Math.round(v * 4)))));
      }
    }
  }
  if (detail < 1) return;
  for (let j = 0; j < 4; j++) {
    const a = axis + .96 * j / 4, b = floor + .09 + .125 * j;
    box(out, 'foundation', 34.52 + .41 * (3 - j), 35.10 + .41 * (3 - j),
      axis - 1.50 - .034 * j, a + 1.48 - .24 * j, floor - .05, b + .145, tint(rubble, .96 + .16 * weather(j)));
  }
  const west = courtY(7.05, axis);
  for (let j = 0; j < 4; j++) {
    const u = 1.35 + j * .43, y = west + j * .165;
    box(out, 'foundation', u, u + .45, axis - 1.06, axis + 1.06, courtY(u, axis) - .07,
      y + .166, tint(rubble, .94 + .16 * weather(j + 9)));
  }
}

function bull(out, x, z, y, facing, size, detail, i) {
  const s = size, c = tint(buff, .86 + .28 * weather(i * 11));
  const u = x + .14 * (weather(i + 12) - .5);
  const v = z + .12 * (weather(i + 33) - .5);
  if (detail === 0) return;
  const sides = detail === 3 ? 10 : detail === 2 ? 6 : 4;
  rounded(out, 'carving', u, v, detail === 1 ?
    [[y, .59 * s, .76 * s], [y + .46 * s, .54 * s, .69 * s], [y + .91 * s, .31 * s, .38 * s, 0, .21 * s * facing]] :
    [[y, .56 * s, .75 * s], [y + .35 * s, .57 * s, .77 * s], [y + .63 * s, .48 * s, .69 * s],
      [y + .87 * s, .31 * s, .46 * s, -.065 * s, .17 * s * facing],
      [y + 1.01 * s, .14 * s, .24 * s, -.10 * s, .27 * s * facing]], sides, c);
  rounded(out, 'stone', u, v + .48 * s * facing, [[y + .54 * s, .29 * s, .43 * s],
    [y + .82 * s, .37 * s, .41 * s], [y + 1.13 * s, .29 * s, .27 * s, -.02 * s, -.05 * s * facing],
    [y + 1.26 * s, .20 * s, .19 * s, -.04 * s, -.10 * s * facing]], sides, tint(c, 1.04));
  if (detail < 2) return;
  for (const sign of [-1, 1]) {
    const a = u + sign * .27 * s, b = v + .56 * s * facing;
    rounded(out, 'stone', a, b, [[y + .14 * s, .23 * s, .37 * s], [y + .29 * s, .23 * s, .36 * s],
      [y + .42 * s, .12 * s, .23 * s]], sides, tint(c, .90));
    if (detail < 3) continue;
    rounded(out, 'carving', u + sign * .155 * s, v + .35 * s * facing, [[y + 1.10 * s, .107 * s, .13 * s],
      [y + 1.35 * s, .069 * s, .069 * s, sign * .073 * s, -.10 * s * facing],
      [y + 1.43 * s, 0, 0, sign * .137 * s, -.12 * s * facing]], 6, tint(c, .86), false);
  }
}

function enclosure(out, detail) {
  const runs = [
    [[13.37, -19.15], [37.38, -18.93]], [[37.38, -18.93], [37.85, -16.97]],
    [[37.85, -16.97], [43.31, -16.73]], [[43.31, -16.73], [43.50, axis - 2.05]],
    [[13.16, -2.16], [37.35, -2.16]], [[37.35, -2.16], [37.89, -4.08]],
    [[37.89, -4.08], [41.81, -4.18]], [[41.81, -4.18], [43.09, axis + 2.02]],
  ];
  for (const [i, [a, b]] of runs.entries()) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const direction = b.map((v, j) => (v - a[j]) / length);
    const plane = line(...a, ...direction);
    const F = { P: (u, y, d) => plane.P(u, y + courtY(a[0] + u * direction[0], a[1] + u * direction[1]), d) };
    const y = .74 + .16 * weather(i + 1);
    fbox(out, 'foundation', F, 0, length, -.09, y, -.88, .88, rubble);
    if (detail === 0) continue;
    fbox(out, 'stone', F, 0, length, y - .19, y + .04, -.93, .93, tint(buff, .87));
    if (detail > 1) {
      for (let j = .62; j < length - .40; j += 1.07) {
        const k = Math.round((i + j) * 12);
        const shift = .20 * weather(k);
        fbox(out, 'carving', F, j - .71 + shift, j + .28 + shift, .11, .39 + shift,
          i > 3 ? .82 : -.928, i > 3 ? .942 : -.82, tint(rubble, .83 + .32 * weather(k + 4)));
      }
    }
    if (length < 3.2) continue;
    const count = Math.floor(length / (detail === 1 ? 3.05 : 2.07));
    for (let j = 0; j < count; j++) {
      const t = (j + .49) / count;
      const u = mix(a[0], b[0], t), z = mix(a[1], b[1], t);
      bull(out, u, z, courtY(u, z) + y + .025, i > 3 ? -1 : 1,
        .67 + .19 * weather(i * 23 + j), detail, i * 19 + j);
    }
  }
}

function build(out, detail) {
  court(out, detail);
  porches(out, detail);
  vimana(out, { x: 7.05, z: axis - .02, scale: .692, side: -1, tiers: [1.92, 1.69, 1.37, 1.14] }, detail);
  vimana(out, { x: 24.53, z: axis, scale: 1.02, side: 1, tiers: [2.02, 1.91, 1.62, 1.35, 1.10] }, detail);
  enclosure(out, detail);
}

export function buildSkyline(out) { build(out, 0); }
export function buildDistrict(out) { build(out, 1); }
export function buildStreet(out) { build(out, 2); }
export function buildCloseup(out) { build(out, 3); }
export function buildMaster(out) { buildCloseup(out); }
