import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.97 },
  boards: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  paper: { slot: 'window', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
};
const straws = ['908268', '918369', '93856a', '8e8168', '95876d', '8e826b'].map(rgb);
const strawEnds = ['75664e', '8c7857', '827057', '8f7a57'].map(rgb);
const wood = rgb('504339'),
  coal = rgb('36342c'),
  sap = rgb('605040'),
  trim = rgb('6d5943');
const stone = rgb('767466'),
  grain = rgb('afa496'),
  paper = rgb('c7c4ad'),
  dark = rgb('322f2a');
const tile = rgb('525656');
const { wallX, wallZ, eave, ridge } = site.roof;
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const horizontal = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const rect = (x, z) =>
  [
    [-x, -z],
    [-x, z],
    [x, z],
    [x, -z],
  ].map(([a, b]) => horizontal(a, b));
const faces = (x, z) => {
  const ring = rect(x, z);
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
};
const slab = (out, slot, x, z, lo, hi, c) =>
  extrude(withFootprintCaps(out), slot, rect(x, z), lo, hi, c, { bottom: true });
const block = (out, slot, f, a, b, c, d, e, h, color) =>
  fbox(out, slot, f, a, b, c, d, e, h, color, { bottom: true });
const panel = (out, slot, f, a, b, lo, hi, d, color) =>
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), color);
const mix = (a, b, t) => a + (b - a) * t;
const wiggle = (a, b) =>
  (((Math.imul(a + 195, 173914621) ^ Math.imul(b + 219, 90327191)) >>> 0) % 1499) / 1498;

function undercroft(out, level) {
  slab(out, 'stone', wallX + 0.2, wallZ + 0.18, -2.04, site.deck, stone);
  if (level === 0) return;
  for (const [i, f] of faces(wallX + 0.2, wallZ + 0.18).entries()) {
    const count = Math.ceil(f.length / (level === 1 ? 2.4 : 0.97)),
      rows = level === 1 ? 1 : 3;
    for (let row = 0; row < rows; row++) {
      const y = -0.89 + row * (1.63 / rows);
      for (let j = 0; j < count; j++) {
        const a = ((j + 0.055) * f.length) / count,
          b = ((j + 0.974) * f.length) / count;
        const light = 0.67 + 0.29 * wiggle(j + row * 57, 88 + i);
        panel(
          out,
          'stone',
          f,
          a,
          b,
          y,
          y + 1.55 / rows,
          0.014,
          grain.map((c) => c * light),
        );
      }
    }
  }
}

function gallery(out, f, level) {
  const { deck, stairs } = site;
  const entry = wallZ + stairs.z,
    half = stairs.width / 2;
  const top = 0.82;
  block(out, 'timber', f, 0.12, f.length - 0.14, deck - 0.13, top, -0.15, 0.58, sap);
  const startGround = stairs.floor - site.terrainDatum;
  const rows = [2, 4, 7, 7][level];
  const reach = Math.abs(stairs.x) - wallX;
  for (let j = 0; j < rows; j++) {
    const far = reach - (j * (reach - 0.53)) / rows;
    const near = reach - ((j + 1) * (reach - 0.53)) / rows - 0.012;
    const riser = mix(startGround, top, (j + 1) / rows);
    block(
      out,
      'stone',
      f,
      entry - half,
      entry + half,
      startGround - 0.1,
      riser,
      near,
      far,
      j % 2 ? grain : stone,
    );
  }
  if (level > 1) {
    const count = Math.ceil(f.length / 0.27);
    for (let i = 1; i < count; i++) {
      const u = (i * f.length) / count;
      panel(out, 'timber', f, u, u + 0.012, deck - 0.095, top - 0.03, 0.587, coal);
    }
  }
}

function shoji(out, f, u, v, lo, hi, level, bright, d = 0.025) {
  panel(out, bright ? 'paper' : 'boards', f, u, v, lo, hi, d, bright ? paper : coal);
  if (level === 0) return;
  const edge = 0.062;
  for (const x of [u, v]) block(out, 'timber', f, x - edge, x + edge, lo, hi, d, d + 0.075, trim);
  for (const y of [lo, hi])
    block(out, 'timber', f, u - edge, v + edge, y - edge, y + edge, d, d + 0.075, sap);
  if (level === 1) return;
  const cols = level === 3 ? Math.ceil((v - u) / 0.19) : Math.ceil((v - u) / 0.39);
  const rows = bright ? 3 : 4;
  for (let i = 1; i < cols; i++) {
    const x = mix(u, v, i / cols);
    panel(out, 'timber', f, x - 0.019, x + 0.019, lo + 0.015, hi - 0.015, d + 0.026, trim);
  }
  for (let j = 1; j < rows; j++) {
    const y = mix(lo, hi, j / rows);
    panel(out, 'timber', f, u, v, y - 0.018, y + 0.018, d + 0.034, sap);
  }
}

function sideWalls(out, level) {
  slab(out, 'boards', wallX, wallZ, site.deck, eave + 0.19, coal);
  for (const [i, f] of faces(wallX, wallZ).entries()) {
    const long = i % 2 === 0,
      west = i === 0;
    const count = long ? 10 : 6;
    const pitch = f.length / count;
    for (let j = 0; j < count; j++) {
      const u = j * pitch,
        v = u + pitch;
      const door = west && j === 7;
      const screened = west ? j > 1 && j !== 9 && !door : long ? j % 3 !== 2 : j === 2 || j === 4;
      if (screened)
        shoji(
          out,
          f,
          u + 0.16,
          v - 0.15,
          1.18,
          2.93,
          level,
          west ? j === 2 || j === 8 : j % 4 === 1,
        );
      if (door) {
        panel(out, 'boards', f, u + 0.12, v - 0.2, site.deck + 0.035, 3.19, 0.026, dark);
        if (level > 0) {
          block(out, 'timber', f, u + 0.025, u + 0.185, site.deck, 3.27, 0.02, 0.16, trim);
          block(out, 'timber', f, v - 0.75, v - 0.13, site.deck + 0.04, 3.16, 0.03, 0.127, sap);
        }
      }
      if (level === 0) continue;
      block(
        out,
        'timber',
        f,
        u - 0.079,
        u + 0.079,
        site.deck - 0.06,
        eave - 0.08,
        -0.02,
        0.165,
        wood,
      );
      if (level > 1) {
        const above = 3.18,
          top = 3.63;
        panel(out, 'boards', f, u + 0.12, v - 0.14, above, top, 0.018, (j + i) % 4 ? sap : wood);
        if ((j + i) % 5 === 0)
          panel(out, 'paper', f, u + 0.28, v - 0.36, above + 0.08, top - 0.09, 0.025, paper);
      }
    }
    if (level > 0) {
      block(out, 'timber', f, -0.1, f.length + 0.1, eave - 0.31, eave - 0.11, -0.03, 0.19, sap);
      block(out, 'timber', f, 0.03, f.length - 0.04, 3.03, 3.185, -0.01, 0.12, wood);
    }
    if (west) gallery(out, f, level);
  }
}

function gable(out, northern, level) {
  const f = faces(wallX, wallZ)[northern ? 3 : 1];
  const mid = f.length / 2,
    strut = ridge - 0.48,
    e = eave + 0.14;
  const tip = f.P(mid, strut, 0);
  tri(out, 'boards', f.P(-0.47, e, 0), f.P(f.length + 0.47, e, 0), tip, wood);
  // The recessed infill closes the exposed attic wall against both thick thatch slopes.
  const count = [3, 6, 9, 12][level];
  const section = (sign, fraction) => {
    const t = mix(0.061, 1, fraction);
    const sample = roofPoint(sign, t, wallZ / site.half[1], true);
    const x = east[0] * sample[0] + east[1] * sample[2];
    const u = mid + (northern ? -x : x);
    return [u, sample[1] + 0.047];
  };
  for (const sign of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const [a, low] = section(sign, i / count);
      const [b, high] = section(sign, (i + 1) / count);
      const quad = [
        f.P(a, e, -0.035),
        f.P(b, e, -0.035),
        f.P(b, high, -0.035),
        f.P(a, low, -0.035),
      ];
      if (a > b) quad.reverse();
      quad4(out, 'boards', ...quad, coal);
    }
  }
  const widthAt = (y) => ((mid + 0.47) * (strut - y)) / (strut - e);
  const platforms = northern ? [4.17, 7.4, 10.26] : [4.4, 7.6, 10.27];
  for (const [row, lo] of platforms.entries()) {
    const hi = lo + (row === 2 ? 1.34 : 1.91),
      width = widthAt(hi) * 0.875;
    const bays = row === 2 ? 3 : 5;
    for (let j = 0; j < bays; j++) {
      const u = mid + mix(-width, width, j / bays) + 0.055;
      const v = mid + mix(-width, width, (j + 1) / bays) - 0.055;
      shoji(out, f, u, v, lo, hi, level, (northern ? [1, 2, 3] : [1, 3]).includes(j) && row !== 0);
    }
    if (level === 0) continue;
    const atFloor = widthAt(lo - 0.094);
    block(out, 'timber', f, mid - atFloor, mid + atFloor, lo - 0.108, lo + 0.032, 0.015, 0.31, sap);
  }
  if (level > 0) {
    beamPath(
      out,
      'timber',
      [
        f.P(-0.55, e - 0.065, 0.1),
        f.P(mid, strut - 0.18, 0.11),
        f.P(f.length + 0.55, e - 0.065, 0.1),
      ],
      0.195,
      0.13,
      trim,
    );
    const postCount = level === 1 ? 3 : 7;
    for (let j = 0; j < postCount; j++) {
      const u = mid + (j - (postCount - 1) / 2) * (level === 1 ? 1.75 : 1.05);
      const top = strut - (Math.abs(u - mid) * (strut - e)) / (mid + 0.47) - 0.31;
      block(out, 'timber', f, u - 0.085, u + 0.085, e - 0.112, top, -0.017, 0.079, sap);
    }
  }
}

function roofPoint(sign, rise, along, lower = false) {
  const [halfX, halfZ] = site.half;
  const x = sign * ((halfX - 0.035) * (1 - rise) + 0.013 * Math.sin(Math.PI * rise));
  const peak = 0.12 * (1 - along * along);
  const edge = 0.026 * Math.cos(32 * along) * (1 - rise);
  const y = mix(eave, ridge, rise) + 0.205 * Math.sin(Math.PI * rise) + peak * rise + edge;
  const z = along * (halfZ - 0.022 - 0.031 * rise);
  const depth = lower ? mix(0.46, 0.72, rise) : 0;
  return world([x, y - depth, z]);
}

function thickThatch(out, sign, level) {
  const columns = [3, 7, 17, 27][level],
    courses = [2, 4, 8, 12][level];
  const P = (rise, s, depth = false) => roofPoint(sign, rise, s, depth);
  for (let c = 0; c < columns; c++) {
    const u = (2 * c) / columns - 1,
      v = (2 * (c + 1)) / columns - 1;
    for (let k = 0; k < courses; k++) {
      const t = k / courses,
        j = (k + 1) / courses;
      const ring = [P(t, u), P(t, v), P(j, v), P(j, u)];
      if (sign > 0) ring.reverse();
      const color =
        straws[
          level === 0 ? 0 : Math.floor(wiggle(c, k + 19 * sign) * straws.length) % straws.length
        ];
      tri(out, 'thatch', ring[0], ring[1], ring[2], color);
      tri(out, 'thatch', ring[0], ring[2], ring[3], color);
      if (c === 0 || c === columns - 1) {
        const lining = [P(t, u, true), P(t, v, true), P(j, v, true), P(j, u, true)];
        if (sign < 0) lining.reverse();
        tri(out, 'timber', lining[0], lining[1], lining[2], coal);
        tri(out, 'timber', lining[0], lining[2], lining[3], coal);
      }
    }
    const foot = [P(0, u), P(0, v), P(0, v, true), P(0, u, true)];
    if (sign < 0) foot.reverse();
    quad4(out, 'thatch', ...foot, strawEnds[c % strawEnds.length]);
    if (c > 0 && c < columns - 1) {
      const underneath = [P(0, v, true), P(0, u, true), P(0.26, u, true), P(0.26, v, true)];
      if (sign > 0) underneath.reverse();
      quad4(out, 'timber', ...underneath, coal);
    }
  }
  for (const g of [-1, 1]) {
    for (let i = 0; i < courses; i++) {
      const a = i / courses,
        b = (i + 1) / courses;
      const ring = [P(a, g), P(b, g), P(b, g, true), P(a, g, true)];
      if (sign * g < 0) ring.reverse();
      quad4(out, 'thatch', ...ring, strawEnds[(i + 5) % strawEnds.length]);
    }
  }
  if (level < 2) return;
  const count = level === 3 ? 61 : 31;
  for (let i = 0; i <= count; i++) {
    const s = -1 + (2 * i) / count;
    const a = P(0.016, s, true),
      b = P(0.23, s, true);
    beam(out, 'timber', a, b, 0.118, 0.153, i % 7 ? wood : sap);
    if (level === 3 && i % 2 === 0) {
      const t = 0.029 + 0.03 * wiggle(i, 71);
      const foot = P(0, s),
        end = P(t, s + (i % 4 ? 0.0006 : -0.0006));
      const k = [0.034 * sign, 0.032 + 0.018 * wiggle(i, 25), 0];
      const lift = (p) => p.map((v, i) => v + k[i]);
      beam(
        out,
        'thatch',
        lift(foot),
        lift(end),
        0.086,
        0.074,
        strawEnds[(i + 1) % strawEnds.length],
      );
    }
  }
}

function ridgeCap(out, level) {
  const cap = (s, dx, dy) =>
    world([dx, ridge + 0.125 + 0.115 * (1 - s * s) + dy, s * (site.half[1] - 0.062)]);
  const plan = [-1, -0.93, -0.52, 0, 0.52, 0.93, 1];
  beamPath(
    out,
    'thatch',
    plan.map((s) => cap(s, 0, 0)),
    0.44,
    0.42,
    straws[3],
  );
  if (level < 1) return;
  const count = [0, 10, 22, 35][level];
  for (let i = 0; i <= count; i++) {
    const s = -1 + (2 * i) / count,
      h = 0.028 * wiggle(i, 3);
    beamPath(
      out,
      'thatch',
      [cap(s, -0.301, -0.195), cap(s, 0, 0.25 + h), cap(s, 0.3, -0.195)],
      0.13,
      0.114,
      strawEnds[i % strawEnds.length],
    );
  }
  if (level === 3) {
    for (const sign of [-1, 1])
      for (const dx of [-0.22, 0.0, 0.22]) {
        beam(
          out,
          'timber',
          cap(sign * 0.975, dx, 0.11),
          cap(sign * 0.91, dx, 0.11),
          0.084,
          0.093,
          sap,
        );
      }
  }
}

function backHood(out, level) {
  const a = wallZ - 0.22,
    b = site.half[1] - 0.21;
  gableRoof(out, 'tile', horizontal(0, a), horizontal(0, b), 5.22, 2.62, 3.58, tile, {
    overhang: 0.14,
    endSlot: 'timber',
    endColor: sap,
    ends: [false, true],
  });
  if (level === 0) return;
  for (const x of [-2.53, 2.53]) {
    beam(
      out,
      'timber',
      world([x, site.deck, b - 0.06]),
      world([x, 2.68, b - 0.06]),
      0.18,
      0.2,
      trim,
    );
  }
}

function build(out, level) {
  undercroft(out, level);
  sideWalls(out, level);
  gable(out, true, level);
  gable(out, false, level);
  thickThatch(out, -1, level);
  thickThatch(out, 1, level);
  ridgeCap(out, level);
  backHood(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
