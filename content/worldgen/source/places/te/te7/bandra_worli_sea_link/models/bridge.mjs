/** The original Sea Link carriageways, with pylon stations from the Wikipedia coordinate and published spans. */
import { readFileSync } from 'node:fs';
import { beam, cross, loft, normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { bridgeSurfaces } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const frame = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'));
export const surfaces = {
  ...bridgeSurfaces,
  deck: { slot: 'trim', graph: 'concrete_plain', roughness: .97 },
  // White sheaths. The shared stainless graph turned the stays black at noon.
  stays: { slot: 'trim', localRef: 'palette:#ffffff', name: 'White stay sheath', roughness: .8 },
  marking: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Weathered lane paint', roughness: .97 },
};
const tones = {
  concrete: rgb('b9b5a9'), tower: rgb('d8d3c6'), deck: rgb('646767'), marking: rgb('d3d2c5'),
  stays: rgb('e4e4de'), trim: rgb('e8e6d9'),
};
const boxDepth = 3;
const bandraHeight = 127.5;
const worliHeight = 54.5;
const deckBays = [200, 100, 50];
const face = (out, kind, a, b, c, d) => {
  tri(out, kind, a, b, c, tones[kind]);
  tri(out, kind, a, c, d, tones[kind]);
};
const bar = (out, kind, a, b, width, depth = width) =>
  beam(out, kind, a, b, width, depth, tones[kind]);

/** Three-sided and without end caps: enough for stays and for far levels. */
function distantBar(out, kind, a, b, width, depth = width) {
  const axis = normalize(b.map((value, index) => value - a[index]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < .95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (center) => [[-1, -.66], [1, -.66], [0, 1.33]].map(([u, v]) =>
    center.map((value, index) => value + across[index] * u * width / 2 + other[index] * v * depth / 2));
  loft(out, kind, [ring(a), ring(b)], tones[kind], { cap: false });
}

function lerp(a, b, u) {
  return a + (b - a) * u;
}

function profile(table, value, axis = 0) {
  const found = table.findIndex((row) => value <= row[axis]);
  const i = found < 0 ? table.length - 1 : Math.max(1, found);
  const p = table[i - 1];
  const q = table[i];
  const u = Math.max(0, Math.min(1, (value - p[axis]) / (q[axis] - p[axis])));
  return { p, q, u };
}

function deckY(road, x) {
  const { p, q, u } = profile(road.deckGrade, x);
  return lerp(p[1], q[1], u);
}

function position(road, station, vertical, side = 0, advance = 0) {
  const { p, q, u } = profile(road.points, station, 2);
  const run = q[2] - p[2];
  const dx = (q[0] - p[0]) / run;
  const dz = (q[1] - p[1]) / run;
  const x = lerp(p[0], q[0], u);
  const z = lerp(p[1], q[1], u);
  return [x - dz * side + dx * advance, vertical ?? deckY(road, x), z + dx * side + dz * advance];
}

function deckWidth(road, station) {
  const { bandra, worli } = road;
  const [north, south] = worli;
  const bandraWiden = Math.max(0, Math.min(1, (270 - Math.abs(station - bandra.station)) / 20));
  const worliWiden = Math.max(0, Math.min(1, (station - north.station + 65) / 15, (south.station + 65 - station) / 15));
  const x = position(road, station)[0];
  const oldRamp = road.name === 'southbound-old-worli' ? Math.max(0, Math.min(1, (x - 1543) / 45)) : 0;
  return 18.1 + 4.6 * Math.max(bandraWiden, worliWiden) - 7.3 * oldRamp;
}

function deckEdges(road, station) {
  const half = deckWidth(road, station) / 2;
  const [x, , z] = position(road, station);
  const neighbor = frame.roads.find((line) => line !== road);
  const points = neighbor.points;
  if (x < points[0][0] || x > points.at(-1)[0]) return [-half, half];
  const { p, q, u } = profile(points, x);
  const neighborZ = lerp(p[1], q[1], u);
  const gap = (neighborZ - z) * (q[0] - p[0]) / (q[2] - p[2]);
  // The surveyed nominal girder width is measured outside stays. Keep the
  // distinct decks clear at the median in the simplified mapped carriageways.
  const inner = Math.min(half, Math.max(7.7, Math.abs(gap) / 2 - .28));
  return gap > 0 ? [-half, inner] : [-inner, half];
}

function beamProfile(out, key, rings) {
  const corners = rings[0].length;
  for (let i = 1; i < rings.length; i++) {
    for (let j = 0; j < corners; j++) {
      const k = (j + 1) % corners;
      face(out, key, rings[i - 1][j], rings[i][j], rings[i][k], rings[i - 1][k]);
    }
  }
}

function sampledDeck(road, detail) {
  const [worliN, worliS] = road.worli;
  const required = detail === 0 ? [0, road.totalMeters] : [
    0, road.totalMeters, road.bandra.station - 270, road.bandra.station - 250,
    road.bandra.station + 250, road.bandra.station + 270,
    worliN.station - 65, worliN.station - 50, worliS.station + 50, worliS.station + 65,
  ];
  let points = road.points;
  if (detail < 2) {
    const tolerance = detail === 0 ? 17 : 1.5;
    const select = (path) => {
      const first = path[0];
      const last = path.at(-1);
      let best = 0;
      let pivot = 0;
      for (let i = 1; i < path.length - 1; i++) {
        const [x, z] = path[i];
        const line = lerp(first[1], last[1], (x - first[0]) / (last[0] - first[0]));
        if (Math.abs(z - line) > best) {
          pivot = i;
          best = Math.abs(z - line);
        }
      }
      return best > tolerance ? [...select(path.slice(0, pivot + 1)).slice(0, -1), ...select(path.slice(pivot))] : [first, last];
    };
    points = select(points);
  }
  const gradePoints = road.deckGrade.map(([x]) => {
    const { p, q, u } = profile(road.points, x);
    return lerp(p[2], q[2], u);
  });
  return [...new Set([...required, ...points.map((p) => p[2]), ...(detail > 0 ? gradePoints : [])]
    .filter((s) => s >= 0 && s <= road.totalMeters).map((s) => +s.toFixed(3)))].sort((a, b) => a - b);
}

function decks(out, road, detail) {
  const curves = sampledDeck(road, detail);
  const railRings = (edge) => curves.map((s) => {
    const side = deckEdges(road, s)[edge];
    const top = position(road, s)[1];
    const a = side - Math.sign(side) * .25;
    const b = side - Math.sign(side) * .66;
    const left = Math.min(a, b);
    const right = Math.max(a, b);
    return [position(road, s, top, left), position(road, s, top, right),
      position(road, s, top + .91, right), position(road, s, top + .91, left)];
  });
  const skins = curves.map((s) => {
    const [left, right] = deckEdges(road, s);
    const top = position(road, s)[1];
    if (!detail) return [position(road, s, top, left), position(road, s, top - boxDepth, left * .61),
      position(road, s, top - boxDepth, right * .61), position(road, s, top, right)];
    return [position(road, s, top, left), position(road, s, top - .75, left * .84),
      position(road, s, top - boxDepth, left * .52), position(road, s, top - boxDepth, right * .52),
      position(road, s, top - .75, right * .84), position(road, s, top, right)];
  });
  beamProfile(out, 'concrete', skins);
  for (let i = 1; i < curves.length; i++) {
    const [s, t] = [curves[i - 1], curves[i]];
    const source = position(road, s)[1] + .03;
    const target = position(road, t)[1] + .03;
    const [sourceLeft, sourceRight] = deckEdges(road, s);
    const [targetLeft, targetRight] = deckEdges(road, t);
    face(out, 'deck', position(road, s, source, sourceLeft),
      position(road, s, source, sourceRight), position(road, t, target, targetRight),
      position(road, t, target, targetLeft));
  }
  if (detail === 2) for (const edge of [0, 1]) beamProfile(out, 'tower', railRings(edge));
}

function lanePaint(out, road) {
  const dashes = 14;
  for (let start = 1; start + 3.9 < road.totalMeters; start += dashes) {
    const end = start + 3.9;
    const oldRamp = road.name === 'southbound-old-worli' && position(road, end)[0] > 1565;
    const centerLines = oldRamp ? [0] : [-3.45, 0, 3.45];
    for (const lane of centerLines) {
      const from = position(road, start)[1] + .075;
      const to = position(road, end)[1] + .075;
      face(out, 'marking', position(road, start, from, lane - .085),
        position(road, start, from, lane + .085), position(road, end, to, lane + .085),
        position(road, end, to, lane - .085));
    }
  }
}

/** One rounded column under each box girder, flaring to a head as wide as the girder's soffit. */
function pier(out, road, s, radius, detail) {
  const soffit = position(road, s)[1] - boxDepth;
  const sides = [4, 4, 8][detail];
  const ring = (y, across, along) => Array.from({ length: sides }, (_, i) => {
    const a = ((i + .5) / sides) * Math.PI * 2;
    return position(road, s, y, across * Math.cos(a), along * Math.sin(a));
  });
  const shaft = radius * [1.2, 1.2, 1.04][detail];
  const rings = [ring(-4, shaft, shaft), ring(detail ? soffit - 3.6 : soffit, shaft, shaft)];
  if (detail) rings.push(ring(soffit - .7, 4.6, radius * 1.12));
  if (detail > 1) rings.push(ring(soffit + .05, 4.75, radius * 1.15));
  loft(out, 'concrete', rings, tones.concrete, { cap: false });
}

function supports(out, road, detail) {
  const [first, second] = road.worli;
  const bandra = road.bandra.station;
  const gap = (s) => Math.abs(s - bandra) < 248 || (s > first.station - 48 && s < second.station + 48);
  for (let s = 38; s < road.totalMeters - 8; s += deckBays[detail]) {
    if (gap(s)) continue;
    pier(out, road, s, 2.1, detail);
  }
  for (const s of [bandra - 250, bandra + 250, first.station - 50, second.station + 50]) {
    pier(out, road, s, 2.6, detail);
  }
}

function bandraTower(out, road, detail) {
  const column = detail ? bar : distantBar;
  const at = road.bandra.station;
  const deck = position(road, at)[1];
  const atTower = (y, side, shift) => position(road, at, y, side, shift);
  for (const s of [-1, 1]) {
    for (const l of [-1, 1]) {
      column(out, 'tower', atTower(-2, l * 3.45, s * 12.7), atTower(deck, l * 10, s * 13.4), 4.4, 4.6);
      if (detail) {
        const shoulder = atTower(83, l * 3.7, s * 2.7);
        bar(out, 'tower', atTower(deck, l * 10, s * 13.4), shoulder, 3.8, 4.2);
        bar(out, 'tower', shoulder, atTower(96, l * 1.8, s * .65), 3.5, 3.75);
      } else {
        column(out, 'tower', atTower(deck, l * 10, s * 13.4), atTower(96, l * 1.8, s * .65), 3.8, 4.2);
      }
    }
    if (detail) bar(out, 'tower', atTower(deck + .8, -10, s * 13.4), atTower(deck + .8, 10, s * 13.4), 2.8, 3.2);
  }
  bar(out, 'tower', atTower(94, 0, 0), atTower(bandraHeight, 0, 0), 5.7, 6.1);
  const step = [72, 30, 6][detail];
  for (const direction of [-1, 1]) {
    for (let run = 21; run <= 245; run += step) {
      const near = at + direction * run;
      const h = lerp(96.5, bandraHeight - .9, run / 250);
      for (const side of detail ? [-1, 1] : [0]) {
        distantBar(out, 'stays', atTower(h, side * 2.3, 0),
          position(road, near, position(road, near)[1] + .7, side * 10.5), detail ? .36 : .9);
      }
    }
  }
}

function worliTowers(out, road, detail) {
  const column = detail ? bar : distantBar;
  const [first, second] = road.worli;
  const step = [35, 20, 6][detail];
  for (const [tower, outerSign] of [[first, -1], [second, 1]]) {
    const at = tower.station;
    const atTower = (y, side) => position(road, at, y, side);
    const deck = position(road, at)[1];
    for (const side of [-1, 1]) {
      // The legs start close together in the water, spread to the deck's edges and lean in again above it.
      column(out, 'tower', atTower(-2, side * 4.4), atTower(deck + .4, side * 9.7), 3.5, 3.6);
      column(out, 'tower', atTower(deck, side * 9.7), atTower(worliHeight, side * 6), 2.6, 3.2);
    }
    // The beam sits well below the free tops of the legs.
    bar(out, 'tower', atTower(49.3, -6.5), atTower(49.3, 6.5), 1.7, 1.9);
    for (const [sign, extent] of [[outerSign, 47], [-outerSign, 73]]) {
      for (let run = 12; run <= extent; run += step) {
        const tied = at + sign * run;
        const height = lerp(37, worliHeight - 1.2, run / extent);
        for (const side of [-1, 1]) {
          distantBar(out, 'stays', atTower(height, side * lerp(9.7, 6, (height - deck) / (worliHeight - deck))),
            position(road, tied, position(road, tied)[1] + .4, side * 10.2), detail ? .3 : .76);
        }
      }
    }
  }
}

function build(out, detail) {
  for (const road of frame.roads) {
    decks(out, road, detail);
    if (detail === 2) lanePaint(out, road);
    supports(out, road, detail);
    bandraTower(out, road, detail);
    worliTowers(out, road, detail);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
