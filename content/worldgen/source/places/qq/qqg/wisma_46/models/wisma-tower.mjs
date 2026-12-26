/**
 * Wisma 46, Jakarta: two pale concrete walls with small square windows stand along the north and
 * south sides, and a blue glass volume runs between them. The glass comes out as a round bow to the
 * west, rises above the walls, rounds down to the east, and carries an open steel nib over the bow.
 * +Z is east and +X is north. Plan points are the mapped building parts; heights of the crown come
 * from open photographs (see reference-rights/open-review.md).
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, tube, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_stainless', roughness: 0.38, metallic: 0.34 },
  aluminum: { slot: 'trim', graph: 'metal_painted', roughness: 0.51, metallic: 0.22 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86, metallic: 0 },
  sky: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.22 },
};

export const heightMeters = 261.9;
export const footingBottom = -2.25;
export const parkingFootingBottom = -9.25;
export const wismaSite = {
  anchor: [106.82005913817743, -6.2037572446808555],
  heading: 1.6186022585791293,
  elevation: 9,
};
const pale = rgb('d6d1c4');
const stone = rgb('c4bfb2');
const steel = rgb('b9c1c7');
const darkSteel = rgb('6d7880');
const terrace = rgb('bab7ae');
const seamColor = rgb('6f9aa8');
const glass = [rgb('2f7d97'), rgb('35869f'), rgb('2a748e'), rgb('3a8ca2')];
const hole = rgb('39454c');
const far = rgb('99998f');
const louver = rgb('3b4245');
const shade = rgb('575f61');
const pane = rgb('647d83');

/** Top of the concrete walls, of the lower east glass, and of the glass under the steel nib. */
const WALL = 168;
const STEP = 131;
const RIM = 214.5;
const FLOOR = 4.18;

/** The outside line of the north wall from west to east, [x, z]; the south wall mirrors it. */
const wallLine = [
  [15.6, -21.5],
  [17.25, -15],
  [20, -4],
  [21, 4],
  [21.4, 18.3],
  [19.5, 30.3],
];
/** Half width of the glass volume at a given z, from the bow to its flat east side. */
const halfWidth = [
  [-25.8, 0],
  [-25.5, 2.6],
  [-24.5, 5.2],
  [-23, 7.3],
  [-21.2, 8.7],
  [-17.3, 11.2],
  [-10.7, 14.2],
  [-4.2, 16.7],
  [3.5, 19],
  [11.4, 20.6],
  [18.2, 21.3],
];
/** Height of the crown's upper edge at a given z, read from a photograph of the south side. */
const crest = [
  [-24.6, 261.9],
  [-24, 258],
  [-22.4, 251.6],
  [-20.8, 245.2],
  [-17, 240],
  [-12, 234.3],
  [-5.8, 228],
  [-0.8, 222.8],
  [4.6, 217],
  [5.6, RIM],
  [7.6, 213],
  [13, 206.8],
  [16.5, 201.4],
  [18.2, 194],
];

function lookup(table, at) {
  if (at <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [a, u] = table[i - 1];
    const [b, v] = table[i];
    if (at <= b) return u + ((v - u) * (at - a)) / (b - a);
  }
  return table.at(-1)[1];
}
const mirror = (points, s) => (s > 0 ? points : points.map(([x, ...rest]) => [-x, ...rest]));
/** Quad that keeps facing out when it is mirrored to the south side. */
function face(out, slot, s, points, tint) {
  const p = mirror(points, s);
  quad4(out, slot, ...(s > 0 ? p : p.reverse()), tint);
}
/** The foot of the bow and the west ends of the walls spread toward the ground. */
const spread = (y) => (y < 40 ? 5 * ((40 - y) / 40) ** 2 : 0);
const flare = ([x, z], y) => {
  const k = z < -15 ? Math.min(1, (-15 - z) / 6) : 0;
  return [x, y, z - k * spread(y)];
};

function podium(out, tier) {
  const at = (points, y) => points.map(([x, z]) => [x, y, z]);
  const mainBase = [
    [-20.5, 29.5], [21, 29.5], [20.5, -2.4], [13, -31.5], [-10.4, -32], [-19.6, -5],
  ];
  loft(
    out,
    'base',
    [at(mainBase, footingBottom), at(mainBase, 1.15)],
    terrace,
  );
  const annex = [
    [-20.5, 30], [-21.75, 52], [-14, 70.4], [-3, 74.4], [12.3, 77.2], [20.7, 44], [20.7, 30],
  ];
  loft(out, 'concrete', [at(annex, footingBottom), at(annex, 12.6)], stone);
  loft(out, 'concrete', [at(annex, 12.6), at(annex, 13.05)], terrace);
  if (tier !== 'skyline') {
    // Rows of small windows run round the low wing as they do on the tower.
    const ring = annex.slice(0, 6);
    for (let i = 0; i + 1 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
      const count = Math.floor(length / (tier === 'district' ? 6 : 3));
      for (let j = 0; j < count; j++) {
        for (const y of [2.6, 6.2, 9.6]) {
          const at = (d, h) => {
            const u = (j + 0.5) / count + d / length;
            return [a[0] + (b[0] - a[0]) * u - n[0] * 0.05, h, a[1] + (b[1] - a[1]) * u - n[1] * 0.05];
          };
          const w = tier === 'district' ? 1.4 : 0.72;
          quad4(out, 'sky', at(-w, y), at(w, y), at(w, y + 1.5), at(-w, y + 1.5), hole);
        }
      }
    }
  }
  const podiumLink = [[17.55, 54], [24.1, 54], [17.55, 75], [12.1, 75]];
  loft(out, 'concrete', [at(podiumLink, parkingFootingBottom), at(podiumLink, 11.2)], stone);
  const parking = [[15.65, 80.6], [55.65, 90.9], [63.1, 60.6], [23.3, 50.1]];
  const parkingWalls = parking.map(([x, z]) => [39.4 + (x - 39.4) * 0.965, 70.55 + (z - 70.55) * 0.965]);
  loft(
    out,
    'concrete',
    [at(parkingWalls, parkingFootingBottom), at(parkingWalls, 31.55)],
    [0.23, 0.22, 0.2],
  );
  for (let floor = 0; floor < 9; floor++) {
    const y = floor * 3.5;
    loft(out, 'concrete', [at(parking, y), at(parking, y + 0.54)], pale, { cap: false });
  }
  loft(out, 'concrete', [at(parking, 31.55), at(parking, 32.15)], terrace);
  box(out, 'sky', [-21.25, 1.15, 8.2], [-20.48, 5.34, 25.4], pane);
  box(out, 'aluminum', [-26.4, 5.35, 7.8], [-20.4, 5.69, 25.8], steel);
  for (const z of [9.2, 24.4])
    box(out, 'base', [-25.55, footingBottom, z - 0.32], [-24.91, 5.35, z + 0.32], pale);
}

/** The two concrete walls and their windows. */
function walls(out, tier) {
  const detail = ['skyline', 'district', 'street', 'master'].indexOf(tier);
  const inner = wallLine.map(([x, z], i) => [x - (i ? 2.7 : 2.4), z]).reverse();
  const levels = [[footingBottom, 40, WALL], [footingBottom, 18, 40, WALL]][detail] ?? [footingBottom, 6, 12, 18, 25, 32, 40, WALL];
  const ring = (y) => [...wallLine, ...inner].map((p) => flare(p, y));
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < levels.length; i++) {
      const [a, b] = [ring(levels[i]), ring(levels[i + 1])];
      for (let k = 0; k < a.length; k++) {
        const q = (k + 1) % a.length;
        face(out, 'concrete', s, [a[q], a[k], b[k], b[q]], k === wallLine.length - 1 || k === a.length - 1 ? stone : pale);
      }
    }
    const top = mirror(ring(WALL), s);
    for (let k = 0; k + 1 < wallLine.length; k++) {
      const p = [top[k], top[k + 1], top[top.length - 2 - k], top[top.length - 1 - k]];
      quad4(out, 'concrete', ...(s > 0 ? p.reverse() : p), stone);
    }
    // Small square windows, with three rows of tall narrow ones.
    const columns = [2, 4, 3, 5, 4];
    for (let k = 0; k + 1 < wallLine.length; k++) {
      const [a, b] = [wallLine[k], wallLine[k + 1]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
      const put = (u, w, y0, y1, tint) => {
        const at = (d, y) => {
          const t = u + d / length;
          const [x, , z] = flare([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y);
          return [x + n[0] * 0.1, y, z + n[1] * 0.1];
        };
        face(out, 'sky', s, [at(w, y0), at(-w, y0), at(-w, y1), at(w, y1)], tint);
      };
      const rows = 39;
      const stride = [3, 2, 1, 1][detail];
      for (let row = 0; row < rows; row += stride) {
        const y = 3.4 + row * FLOOR;
        const slots = row === 5 || row === 17 || row === 29;
        if (!detail) put(0.5, length / 2 - 0.6, y, y + 3.6, far);
        else if (detail === 1) {
          const count = Math.ceil(columns[k] / 2);
          for (let c = 0; c < count; c++) put((c + 0.5) / count, 1.1, y, y + (slots ? 3 : 1.9), hole);
        } else {
          const count = columns[k] * (slots ? 2 : 1);
          for (let c = 0; c < count; c++)
            put((c + 0.5) / count, slots ? 0.42 : 0.75, y, y + (slots ? 2.9 : 1.55), hole);
        }
      }
    }
  }
}

/** Glass between the walls: the bow and its shaded bays to the west, flat glass to the east. */
function betweenWalls(out, tier) {
  const detail = ['skyline', 'district', 'street', 'master'].indexOf(tier);
  const bow = halfWidth.slice(0, 5).filter((_, i) => detail || i % 2 === 0);
  const line = [...bow.slice(1).reverse().map(([z, x]) => [x, z]), ...bow.map(([z, x]) => [-x, z])];
  const levels = [footingBottom, 8, 18, 28, 40];
  const step = [87, 22, FLOOR * 2, FLOOR][detail];
  for (let y = 40 + step; y < RIM - 1; y += step) levels.push(y);
  levels.push(RIM);
  for (let i = 0; i + 1 < levels.length; i++) {
    const [y0, y1] = [levels[i], levels[i + 1]];
    for (let k = 0; k + 1 < line.length; k++) {
      const p = [flare(line[k], y0), flare(line[k + 1], y0), flare(line[k + 1], y1), flare(line[k], y1)];
      quad4(out, 'sky', ...p, glass[(i + k) % 4]);
    }
  }
  const band = (y, h, slot, tint, d) => {
    for (let k = 0; k + 1 < line.length; k++) {
      const at = (p, h1) => {
        const [x, , z] = flare(p, h1);
        const r = Math.hypot(x, z + 17);
        return [x + (x / r) * d, h1, z + ((z + 17) / r) * d];
      };
      quad4(out, slot, at(line[k], y), at(line[k + 1], y), at(line[k + 1], y + h), at(line[k], y + h), tint);
    }
  };
  // Beige spandrels on the lowest floors of the bow, then only fine joints.
  for (let row = 0; row < 8; row += detail ? 1 : 2)
    band(5 + row * FLOOR, detail ? 2.1 : 4, 'concrete', stone, 0.12);
  if (detail > 1) {
    for (let y = 5 + 8 * FLOOR; y < RIM - 2; y += FLOOR) band(y, 0.3, 'aluminum', seamColor, 0.05);
  }
  for (const s of [-1, 1]) {
    // Shaded bays between the bow and the wall ends.
    const bay = (y) => [flare([8.4, -20.3], y), flare([15.6, -20.3], y)];
    const heights = detail ? [footingBottom, 18, 40, WALL] : [footingBottom, 40, WALL];
    for (let i = 0; i + 1 < heights.length; i++) {
      const [[a, b], [c, d]] = [bay(heights[i]), bay(heights[i + 1])];
      face(out, 'sky', s, [b, a, c, d], detail ? shade : louver);
    }
    face(out, 'concrete', s, [[8.4, WALL, -20.3], [13, WALL, -20.3], [16.6, WALL, -4], [8.4, WALL, -4]], stone);
    const rows = [0, 13, 39, 39][detail];
    for (let row = 0; row < rows; row++) {
      const y = 3 + (row * (WALL - 5)) / rows;
      const [a, b] = bay(y);
      const z = a[2];
      const [x0, x1] = [a[0] + 0.1, b[0] - 0.4];
      const thick = detail > 1 ? 0.5 : 2.6;
      abox(out, 'aluminum', [s > 0 ? x0 : -x1, y, z - 1.15], [s > 0 ? x1 : -x0, y + thick, z], louver);
    }
  }
  // East side: full depth up to the step, then set back to the line of the crown.
  const flat = (z, half, y0, y1) => {
    const rows = Math.max(1, Math.round((y1 - y0) / [140, 21, FLOOR, FLOOR][detail]));
    for (let row = 0; row < rows; row++) {
      const a = y0 + ((y1 - y0) * row) / rows;
      const b = y0 + ((y1 - y0) * (row + 1)) / rows;
      quad4(out, 'sky', [-half, a, z], [half, a, z], [half, b, z], [-half, b, z], glass[(row * 3) % 4]);
      if (detail > 1) quad4(out, 'aluminum', [-half, a, z + 0.05], [half, a, z + 0.05], [half, a + 0.35, z + 0.05], [-half, a + 0.35, z + 0.05], seamColor);
    }
    if (detail > 1)
      for (let x = -half + 3; x < half - 1; x += 3) box(out, 'aluminum', [x - 0.07, y0, z], [x + 0.07, y1, z + 0.12], seamColor);
  };
  flat(29.4, 17.6, 0, STEP);
  quad4(out, 'concrete', [-18.6, STEP, 18.2], [-18.6, STEP, 29.4], [18.6, STEP, 29.4], [18.6, STEP, 18.2], terrace);
  flat(18.2, 18.8, STEP, WALL);
  flat(18.2, 21.3, WALL, 194);
}

/** Glass above the walls, rounded down to the east. */
function crown(out, tier) {
  const detail = ['skyline', 'district', 'street', 'master'].indexOf(tier);
  const stations = detail
    ? [-21.2, -17.3, -10.7, -4.2, 0.6, 5.6, 7.6, 10.2, 13, 15, 16.5, 17.5, 18.2]
    : [-21.2, -10.7, 5.6, 13, 16.5, 18.2];
  const edge = (z, y) => [lookup(halfWidth, z), y, z];
  const top = (z) => Math.min(RIM, lookup(crest, z));
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < stations.length; i++) {
      const [a, b] = [stations[i], stations[i + 1]];
      face(out, 'sky', s, [edge(b, WALL - 0.5), edge(a, WALL - 0.5), edge(a, top(a)), edge(b, top(b))], glass[i % 4]);
      if (detail < 2) continue;
      for (let y = WALL + 3; y < top(b) - 0.6; y += FLOOR) {
        const lift = ([x, h, z]) => [x + 0.06, h, z];
        face(out, 'aluminum', s, [lift(edge(b, y)), lift(edge(a, y)), lift(edge(a, y + 0.3)), lift(edge(b, y + 0.3))], seamColor);
      }
    }
  }
  const roof = stations.filter((z) => z >= 5.6);
  for (let i = 0; i + 1 < roof.length; i++) {
    const [a, b] = [roof[i], roof[i + 1]];
    const [p, q] = [edge(a, top(a)), edge(b, top(b))];
    quad4(out, 'sky', [-p[0], p[1], p[2]], [-q[0], q[1], q[2]], q, p, glass[i % 4]);
    if (detail > 1) quad4(out, 'aluminum', [-p[0], p[1] + 0.07, p[2]], [-p[0], p[1] + 0.07 - 0.02, p[2] + 0.3], [p[0], p[1] + 0.07 - 0.02, p[2] + 0.3], [p[0], p[1] + 0.07, p[2]], seamColor);
  }
  const deck = halfWidth.filter(([z]) => z < 5).map(([z, x]) => [x, z]);
  deck.push([lookup(halfWidth, 5.6), 5.6]);
  const ring = [...deck.map(([x, z]) => [x, RIM, z]), ...deck.slice(1).reverse().map(([x, z]) => [-x, RIM, z])];
  fan(out, 'steel', ring.reverse(), darkSteel);
}

/** The open steel nib: two curved ribs that meet at the tip above the bow, braced to a mast. */
function nib(out, tier) {
  const detail = ['skyline', 'district', 'street', 'master'].indexOf(tier);
  const high = heightMeters;
  const zAt = (y) => lookup(crest.filter(([z]) => z <= 5.6).map(([z, h]) => [-h, z]).sort((a, b) => a[0] - b[0]), -y);
  const rib = (y) => {
    const t = Math.min(1, Math.max(0, (y - RIM) / (high - 4 - RIM)));
    const z = zAt(y);
    return [lookup(halfWidth, z) * Math.sqrt(1 - t), y, z];
  };
  const mastAt = (y) => [0, y, -25.2];
  const sides = [4, 4, 6, 8][detail];
  tube(out, 'steel', [0, RIM - 1, -25.2], [0, 240, -25.2], 0.95, steel, sides);
  tube(out, 'steel', [0, 240, -25.2], [0, 254, -25.1], 0.62, steel, sides);
  tube(out, 'steel', [0, 254, -25.1], [0, high, -25], 0.26, steel, sides);
  const count = [5, 8, 12, 14][detail];
  const heights = Array.from({ length: count + 1 }, (_, i) => RIM + ((high - 4 - RIM) * i) / count);
  const braces = detail ? [219.8, 224.2, 228.6, 233.2, 238, 243.4, 249] : [220, 230, 241];
  for (const s of [-1, 1]) {
    const at = (y) => mirror([rib(y)], s)[0];
    tubePath(out, 'steel', heights.map(at), detail ? 0.75 : 0.95, steel, sides);
    // A solid steel skirt closes the foot of the nib above the glass.
    const foot = detail
      ? [-25.8, -25.5, -24.5, -23, -21.2, -17.3, -10.7, -4.2, 0.8]
      : [-25.8, -24.5, -21.2, 0.8];
    for (let i = 0; i + 1 < foot.length; i++) {
      const [a, b] = [foot[i], foot[i + 1]];
      const p = (z, y) => [lookup(halfWidth, z) - 0.05, y, z];
      face(out, 'steel', s, [p(b, RIM - 0.4), p(a, RIM - 0.4), p(a, RIM + 5), p(b, RIM + 5)], steel);
      face(out, 'steel', s, [p(a, RIM), p(b, RIM), p(b, RIM + 5), p(a, RIM + 5)], darkSteel);
    }
    braces.forEach((y, i) => {
      tube(out, 'steel', mastAt(y), at(y), detail ? 0.45 : 0.6, steel, detail > 1 ? 5 : 3);
      const next = braces[i + 1];
      if (!next) return;
      tube(out, 'steel', at(y), mastAt(next), 0.42, steel, detail > 1 ? 5 : 3);
      if (detail) {
        const [a, m] = [at(y), mastAt(y)];
        const mid = a.map((v, c) => (v + m[c]) / 2);
        tube(out, 'steel', mid, at(next), 0.34, steel, detail > 1 ? 5 : 3);
      }
    });
  }
  if (detail) for (const y of braces.slice(0, 5)) tube(out, 'steel', rib(y), mirror([rib(y)], -1)[0], 0.32, steel, detail > 1 ? 5 : 3);
}

const master = outward(
  (out, tier) => {
    podium(out, tier);
    walls(out, tier);
    betweenWalls(out, tier);
    crown(out, tier);
    nib(out, tier);
  },
  { grade: 0 },
);

export function buildWisma46(out, tier = 'master') {
  master(out, tier);
}

export const buildSkyline = outward((out) => buildWisma46(out, 'skyline'), { grade: 0, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildWisma46(out, 'district'), { grade: 0, maxTriangles: 4000 });
export const buildStreet = (out) => buildWisma46(out, 'street');
export const buildCloseup = (out) => buildWisma46(out);
