/** Krylatskoye Ice Palace: fan plan, louvred fascia under a blue glass canopy, columned front and cable pylon. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.61, metallic: 0.2 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.52, metallic: 0.18 },
  tube: { slot: 'trim', graph: 'metal_painted', roughness: 0.48, metallic: 0.2 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'grey-green facade glazing',
    roughness: 0.27,
    metallic: 0.18,
  },
  canopy: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'deep blue canopy glass',
    roughness: 0.3,
    metallic: 0.12,
    doubleSided: true,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.82],
  },
};

const white = rgb('dfdfd9');
const silver = [rgb('b9c0c6'), rgb('c4cacf'), rgb('aeb6bd')];
const slate = [rgb('77828f'), rgb('818c99'), rgb('707b88')];
const slat = rgb('c9ced2');
const gap = rgb('4b5259');
const pale = rgb('cdd0cf');
const steel = rgb('4a5159');
const concrete = rgb('b9b7b0');
const paving = rgb('a5a39d');
const dark = rgb('33383d');
const roofing = rgb('b3b8bb');
const pane = [rgb('5c7378'), rgb('6d8588'), rgb('4e6469')];
const blue = rgb('1d49ad');
const rimBlue = rgb('2f6fa6');
const yellow = rgb('e3bd35');
const orange = rgb('dd4f22');
const crimson = rgb('b01f30');

const MASTER = 3;
const DISTRICT = 2;
const SKYLINE = 1;

// Entrance deck over the car park; the bridges reach the outer ground from here.
const deck = 6.5;
const pitch = 10.63; // from one column to the next
const wallInset = 6.6; // columns, fascia and front wall behind the edge of the canopy

// Mapped outline (OpenStreetMap way 37759694): the convex front from the left tip to the right one.
const front = [
  [-131.25, 0], [-127.66, 23.93], [-120.32, 43.53], [-112.02, 59.65], [-101.04, 75.28],
  [-86.78, 88.89], [-70.54, 101.07], [-57.09, 108.16], [-43.24, 113.67], [-28.3, 119.08],
  [-11.69, 121.82], [12.86, 122.22], [34.47, 118.37], [51.48, 112.19], [70.08, 102.82],
  [90.51, 86.25], [105.23, 69.51], [115.91, 51.99], [123.83, 34.55], [128.3, 16.03], [131.25, 0],
];
const rear = [
  [131.25, 0], [118.28, -4.39], [104.51, -8.44], [82.64, -13.71], [64.59, -16.69], [48.3, -18.54],
  [32.11, -19.56], [17.49, -19.79], [12.94, -19.78], [10.34, -23.51], [5.16, -26.8], [-0.89, -27.87],
  [-6.88, -26.54], [-11.92, -23.02], [-13.99, -19.78], [-17.94, -19.77], [-35.36, -19.05],
  [-51.02, -18.17], [-66.3, -16.48], [-86.1, -12.63], [-100.57, -8.96], [-118.52, -4.2], [-131.25, 0],
];
const rearInset = 2.2;

// Heights over the deck, by distance along the wall from the middle of the front: the feet of the
// struts (bottom of the louvres) and the edge of the canopy.
const stations = [0, 20, 40, 60, 85, 115, 140, 170, 188];
const footHeights = [22.7, 21.9, 19.8, 16.6, 13.9, 12.1, 10.7, 9, 8];
const edgeHeights = [29.9, 28.7, 27, 24, 21.4, 19.6, 17.8, 15.3, 13.9];
const fascia = 4.5;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function table(values, v) {
  const s = Math.abs(v);
  let i = 1;
  while (i < stations.length - 1 && stations[i] < s) i++;
  const t = Math.min(1, (s - stations[i - 1]) / (stations[i] - stations[i - 1]));
  return values[i - 1] + (values[i] - values[i - 1]) * t;
}

// Smooth line through the mapped points, moved in to the wall and measured from its middle.
const wallLine = (() => {
  const dense = [];
  for (let i = 1; i < front.length; i++) {
    const [a, b, c, d] = [front[Math.max(i - 2, 0)], front[i - 1], front[i], front[Math.min(i + 1, front.length - 1)]];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      dense.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t
        + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
    }
  }
  dense.push(front.at(-1));
  const line = dense.map(([x, z], i) => {
    const a = dense[Math.max(i - 1, 0)];
    const b = dense[Math.min(i + 1, dense.length - 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
    return { x: x - n[0] * wallInset, z: z - n[1] * wallInset, n };
  });
  let run = 0;
  let middle = 0;
  for (const [i, p] of line.entries()) {
    if (i) {
      const q = line[i - 1];
      const step = Math.hypot(p.x - q.x, p.z - q.z);
      if (q.x <= 0 && p.x > 0) middle = run + (step * -q.x) / (p.x - q.x);
      run += step;
    }
    p.v = run;
  }
  for (const p of line) p.v -= middle;
  return line;
})();
const tip = Math.min(-wallLine[0].v, wallLine.at(-1).v) - 0.6;
const between = (line, v) => {
  let i = 1;
  while (i < line.length - 1 && line[i].v < v) i++;
  const [a, b] = [line[i - 1], line[i]];
  const t = (v - a.v) / (b.v - a.v);
  return Object.fromEntries(Object.keys(a).map((k) => [k, k === 'n' ? mix(a.n, b.n, t) : a[k] + (b[k] - a[k]) * t]));
};

// The hall is a polygon with a corner at every column and at the joints of the stair towers, so that
// walls, louvres, canopy and roof share their edges.
const nodes = Array.from({ length: 36 }, (_, i) => (i - 17.5) * pitch);
const cuts = [...nodes, -tip, tip, ...[4.65, 5.35, 7.8].flatMap((s) => [-s * pitch, s * pitch])]
  .filter((v) => Math.abs(v) <= tip)
  .sort((a, b) => a - b);
const hull = cuts.map((v) => ({ ...between(wallLine, v), v, foot: table(footHeights, v), edge: table(edgeHeights, v) }));

const footY = (v) => deck + between(hull, v).foot;
const edgeY = (v) => deck + between(hull, v).edge;
const eaveY = (v) => footY(v) + fascia;

/** Point at distance v along the front wall, `inset` metres behind the edge of the canopy. */
function at(v, y, inset = wallInset) {
  const p = between(hull, v);
  const out = wallInset - inset;
  return [p.x + p.n[0] * out, y, p.z + p.n[1] * out];
}
const facing = (v) => {
  const a = at(v, 0);
  const b = at(v, 0, wallInset - 1);
  return [b[0] - a[0], 0, b[2] - a[2]];
};

function face(out, slot, points, color, toward) {
  let n = normalFor(points[0], points[1], points[2]);
  let p = points;
  if (toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = [...points].reverse();
    n = n.map((value) => -value);
  }
  if (p.length === 3) out.addTriangle(slot, '', p, n, [[0, 0], [1, 0], [0.5, 1]], color);
  else quad(out, slot, p, n, color);
}

/** Bar with rectangular section, without end caps. */
function bar(out, slot, a, b, width, height, color, caps = false, sides = [0, 1, 2, 3]) {
  const d = b.map((value, i) => value - a[i]);
  const length = Math.hypot(...d);
  const axis = d.map((value) => value / length);
  const flat = Math.hypot(axis[0], axis[2]);
  const side = flat > 0.05 ? [-axis[2] / flat, 0, axis[0] / flat] : [1, 0, 0];
  const up = [
    side[1] * axis[2] - side[2] * axis[1],
    side[2] * axis[0] - side[0] * axis[2],
    side[0] * axis[1] - side[1] * axis[0],
  ];
  const corner = (p, i) => {
    const s = (i === 0 || i === 3 ? -1 : 1) * width / 2;
    const h = (i < 2 ? -1 : 1) * height / 2;
    return p.map((value, k) => value + side[k] * s + up[k] * h);
  };
  for (const i of sides) {
    const j = (i + 1) % 4;
    const m = mix(corner(a, i), corner(a, j), 0.5).map((value, k) => value - a[k]);
    face(out, slot, [corner(a, i), corner(a, j), corner(b, j), corner(b, i)], color, m);
  }
  if (!caps) return;
  face(out, slot, [0, 1, 2, 3].map((i) => corner(a, i)), color, axis.map((value) => -value));
  face(out, slot, [0, 1, 2, 3].map((i) => corner(b, i)), color, axis);
}

function post(out, slot, [x, , z], y0, y1, radius, sides, color) {
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)];
  });
  for (let i = 0; i < sides; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % sides]];
    face(out, slot, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], color,
      [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z]);
  }
}

/**
 * Upright panel on the front wall; heights are numbers over the deck or functions of v. Toward the
 * tips the louvres come down over the upper storeys and cut them off.
 */
function panel(out, slot, v0, v1, h0, h1, color, inset = wallInset) {
  const y = (h, v) => (typeof h === 'function' ? h(v) : Math.min(deck + h, footY(v)));
  const [a0, a1, b0, b1] = [y(h0, v0), y(h1, v0), y(h0, v1), y(h1, v1)];
  if (a1 - a0 < 0.02 && b1 - b0 < 0.02) return;
  const points = [at(v0, a0, inset), at(v1, b0, inset)];
  if (b1 - b0 >= 0.02) points.push(at(v1, b1, inset));
  if (a1 - a0 >= 0.02) points.push(at(v0, a1, inset));
  face(out, slot, points, color, facing((v0 + v1) / 2));
}

/** Panels in slightly different tones, as the metal cladding shows them. */
function cladding(out, v0, v1, h0, h1, tones, detail, inset) {
  if (detail < MASTER) {
    panel(out, 'wall', v0, v1, h0, h1, tones[0], inset);
    return;
  }
  const n = Math.max(1, Math.round((v1 - v0) / 2.7));
  const y = (h, v) => Math.min(typeof h === 'function' ? h(v) - deck : h, footY(v) - deck);
  for (let i = 0; i < n; i++) {
    const [a, b] = [v0 + ((v1 - v0) * i) / n, v0 + ((v1 - v0) * (i + 1)) / n];
    const half = (v) => deck + (y(h0, v) + y(h1, v)) / 2;
    const k = Math.abs(Math.round(a * 1.7));
    panel(out, 'wall', a, b, h0, half, tones[k % 3], inset);
    panel(out, 'wall', a, b, half, h1, tones[(k * 2 + 1) % 3], inset);
  }
}

function glazing(out, v0, v1, h0, h1, detail, inset = wallInset) {
  if (detail < MASTER) {
    panel(out, 'glass', v0, v1, h0, h1, pane[0], inset);
    return;
  }
  const n = Math.max(1, Math.round((v1 - v0) / 1.8));
  for (let i = 0; i < n; i++) {
    const [a, b] = [v0 + ((v1 - v0) * i) / n, v0 + ((v1 - v0) * (i + 1)) / n];
    panel(out, 'glass', a, b, h0, h1, pane[Math.abs(Math.round(a * 1.3)) % 3], inset);
    if (i) panel(out, 'trim', a - 0.05, a + 0.05, h0, h1, pale, inset - 0.05);
  }
  const middle = h0 + (h1 - h0) * 0.68;
  panel(out, 'trim', v0, v1, middle - 0.05, middle + 0.05, pale, inset - 0.05);
}

/** Louvred fascia: rows of pale slats with a dark joint between them. */
function louvres(out, v0, v1, detail) {
  const rows = detail === MASTER ? 9 : 2;
  const y = (v, r) => footY(v) + (fascia * r) / rows;
  const toward = facing((v0 + v1) / 2);
  const row = (a, b, color) => face(out, 'trim', [at(v0, y(v0, a)), at(v1, y(v1, a)), at(v1, y(v1, b)), at(v0, y(v0, b))], color, toward);
  for (let r = 0; r < rows; r++) {
    row(r, r + 0.27, gap);
    row(r + 0.27, r + 1, slat);
  }
}

const canopyY = (v, inset) => {
  const t = (wallInset - inset) / wallInset;
  return eaveY(v) * (1 - t) + edgeY(v) * t;
};

function canopy(out, line, detail) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const rows = detail === MASTER ? [wallInset, 4.3, 1.5, 0] : [wallInset, 1.5, 0];
    for (let r = 1; r < rows.length; r++) {
      const [n, f] = [rows[r - 1], rows[r]];
      face(out, 'canopy', [at(a, canopyY(a, n), n), at(b, canopyY(b, n), n), at(b, canopyY(b, f), f),
        at(a, canopyY(a, f), f)], r === rows.length - 1 ? rimBlue : blue, [0, 1, 0]);
      if (detail === MASTER && r < rows.length - 1)
        bar(out, 'tube', at(a, canopyY(a, f) - 0.16, f), at(b, canopyY(b, f) - 0.16, f), 0.2, 0.24, steel);
    }
    bar(out, 'tube', at(a, edgeY(a), 0.15), at(b, edgeY(b), 0.15), 0.34, 0.34, pale, false, detail === MASTER ? [0, 1, 2, 3] : [1]);
  }
  if (detail === SKYLINE) return;
  for (const v of [-tip, tip]) {
    const corner = [Math.sign(v) * 131.25, rearY(124) + 0.95, 0];
    face(out, 'trim', [at(v, eaveY(v)), at(v, edgeY(v), 0), corner], silver[1], [0, 1, 0]);
  }
  for (const v of nodes) {
    bar(out, 'tube', at(v, eaveY(v) - 0.5), at(v, edgeY(v) - 0.55, 0.45), 0.34, 0.75, steel, detail === MASTER, detail === MASTER ? [0, 1, 2, 3] : [0, 1, 3]);
    const foot = at(v, footY(v) + 0.1, wallInset - 0.55);
    for (const side of [-1, 1]) {
      const w = v + side * 4.75;
      if (Math.abs(w) > tip) continue;
      bar(out, 'tube', foot, at(w, canopyY(w, 1.6) - 0.3, 1.6), 0.27, 0.27, pale);
    }
  }
}

/** Storeys beside the columned front: 0 to 2 are the plain floors, then come the upper panels. */
function flank(out, v0, v1, kind, detail) {
  const top = footY;
  if (kind === 'strip') {
    glazing(out, v0, v1, 0, 16, detail);
    panel(out, 'glass', v0, v1, 16, top, pane[2]);
    return;
  }
  if (kind === 'tower') {
    panel(out, 'wall', v0, v1, 0, top, white);
    if (detail < MASTER) return;
    const side = v0 < 0 ? 1 : -1;
    const middle = (v0 + v1) / 2;
    for (const [offset, sills] of [[-1.75, [14.3, 10.7, 7.1, 3.5]], [1.75, [12.4, 8.8, 5.3, 1.7]]])
      for (const h of sills) {
        const v = middle + side * offset;
        panel(out, 'glass', v - 0.5, v + 0.5, h, h + 1, pane[2], wallInset - 0.04);
      }
    return;
  }
  const open = kind === 'glazed' || kind === 'block';
  glazing(out, v0, v1, 0, 2.7, detail);
  panel(out, 'wall', v0, v1, 2.7, 4.6, white);
  if (open) {
    glazing(out, v0, v1, 4.6, 8.1, detail);
    panel(out, 'wall', v0, v1, 8.1, 9, slate[0]);
  } else cladding(out, v0, v1, 4.6, 9, slate, detail);
  panel(out, 'wall', v0, v1, 9, 10.5, white);
  if (kind !== 'block') {
    cladding(out, v0, v1, 10.5, top, kind === 'glazed' ? silver : slate, detail);
    return;
  }
  cladding(out, v0, v1, 10.5, 15.9, slate, detail);
  panel(out, 'wall', v0, v1, 15.9, 17.7, white);
  panel(out, 'wall', v0, v1, 17.7, top, slate[1]);
  if (detail < MASTER) return;
  const a = v0 < 0 ? v0 + 3 : v1 - 6.6;
  panel(out, 'trim', a, a + 3.6, 12.1, 13.5, gap, wallInset - 0.04);
}

function loggia(out, bays, detail) {
  const back = 12.5;
  for (const [v0, v1] of bays) {
    glazing(out, v0, v1, 0, 2.8, detail, back);
    panel(out, 'wall', v0, v1, 2.8, 4.5, white, back);
    glazing(out, v0, v1, 4.5, 8.5, detail, back);
    cladding(out, v0, v1, 9.4, 15.4, silver, detail, back);
    glazing(out, v0, v1, 15.4, 16.5, detail, back);
    cladding(out, v0, v1, 16.5, 19.2, silver, detail, back);
    panel(out, 'wall', v0, v1, 19.2, footY, dark, back);
    face(out, 'wall', [at(v0, footY(v0), back), at(v1, footY(v1), back), at(v1, footY(v1)), at(v0, footY(v0))],
      gap, [0, -1, 0]);
    // Gallery on the third level behind the columns.
    panel(out, 'wall', v0, v1, 8.5, 10.6, white, 7.5);
    face(out, 'base', [at(v0, deck + 9.4, back), at(v1, deck + 9.4, back), at(v1, deck + 9.4, 7.8), at(v0, deck + 9.4, 7.8)],
      paving, [0, 1, 0]);
    face(out, 'wall', [at(v0, deck + 8.5, back), at(v1, deck + 8.5, back), at(v1, deck + 8.5, 7.5), at(v0, deck + 8.5, 7.5)],
      concrete, [0, -1, 0]);
    face(out, 'wall', [at(v0, deck + 9.4, 7.8), at(v1, deck + 9.4, 7.8), at(v1, deck + 10.6, 7.8), at(v0, deck + 10.6, 7.8)],
      white, facing(v0).map((value) => -value));
    face(out, 'wall', [at(v0, deck + 10.6, 7.8), at(v1, deck + 10.6, 7.8), at(v1, deck + 10.6, 7.5), at(v0, deck + 10.6, 7.5)],
      white, [0, 1, 0]);
    if (detail === MASTER)
      bar(out, 'tube', at(v0, deck + 10.85, 7.6), at(v1, deck + 10.85, 7.6), 0.09, 0.09, pale);
  }
  const ends = [bays[0][0], bays.at(-1)[1]];
  for (const [i, v] of ends.entries()) {
    const n = facing(v);
    const inward = i ? [-n[2], 0, n[0]] : [n[2], 0, -n[0]];
    const wall = (slot, h0, h1, color) => {
      const y = (h) => (h === 'top' ? footY(v) : deck + h);
      face(out, slot, [at(v, y(h0)), at(v, y(h0), back), at(v, y(h1), back), at(v, y(h1))], color, inward);
    };
    for (const row of [['glass', 0, 2.7, pane[0]], ['wall', 2.7, 4.6, white], ['glass', 4.6, 8.1, pane[2]],
      ['wall', 8.1, 15.9, slate[1]], ['wall', 15.9, 17.7, white], ['wall', 17.7, 'top', slate[2]]])
      wall(...row);
  }
  if (detail < MASTER) return;
  for (const [v, color] of [[-28.5, yellow], [-25.3, yellow], [-17.6, crimson], [-14.4, orange], [23.6, yellow], [26.8, orange]])
    panel(out, 'trim', v - 1.5, v + 1.5, 2.9, 4.2, color, back - 0.1);
}

/** Straight stair with solid white sides, from the deck at v1 up to a landing between v0 and vL. */
function stair(out, vTop, vLand, vFoot, inner, outer, detail) {
  const floor = 9.1;
  const along = (t) => vLand + (vFoot - vLand) * t;
  const walls = [[vTop, vLand, floor, floor], ...[0, 1, 2].map((i) => [along(i / 3), along((i + 1) / 3),
    floor * (1 - i / 3), floor * (1 - (i + 1) / 3)])];
  for (const [a, b, ha, hb] of walls) {
    const n = facing((a + b) / 2);
    const back = n.map((value) => -value);
    const side = (inset, toward) => face(out, 'wall', [at(a, deck + ha - 0.5, inset), at(b, deck + Math.max(hb - 0.5, 0), inset),
      at(b, deck + hb + 1.55, inset), at(a, deck + ha + 1.55, inset)], white, toward);
    side(outer, n);
    side(inner, back);
    face(out, 'wall', [at(a, deck + ha - 0.5, inner), at(b, deck + Math.max(hb - 0.5, 0), inner),
      at(b, deck + Math.max(hb - 0.5, 0), outer), at(a, deck + ha - 0.5, outer)], white, [0, -1, 0]);
    if (detail < MASTER) {
      face(out, 'wall', [at(a, deck + ha + 1.55, inner), at(b, deck + hb + 1.55, inner), at(b, deck + hb + 1.55, outer),
        at(a, deck + ha + 1.55, outer)], white, [0, 1, 0]);
      continue;
    }
    for (const [edge, toward] of [[outer, back], [inner, n]]) {
      const w = edge === outer ? edge + 0.25 : edge - 0.25;
      face(out, 'wall', [at(a, deck + ha, w), at(b, deck + hb, w), at(b, deck + hb + 1.55, w), at(a, deck + ha + 1.55, w)], white, toward);
      face(out, 'wall', [at(a, deck + ha + 1.55, edge), at(b, deck + hb + 1.55, edge), at(b, deck + hb + 1.55, w),
        at(a, deck + ha + 1.55, w)], white, [0, 1, 0]);
      bar(out, 'tube', at(a, deck + ha + 1.78, (edge + w) / 2), at(b, deck + hb + 1.78, (edge + w) / 2), 0.08, 0.08, pale);
    }
    const count = ha === hb ? 1 : 6;
    // Treads end inside the thickness of the sides, which are straight where the plan is curved.
    const [left, right] = [inner - 0.02, outer + 0.27];
    for (let k = 0; k < count; k++) {
      const [p, q] = [a + ((b - a) * k) / count, a + ((b - a) * (k + 1)) / count];
      const h = ha + ((hb - ha) * k) / count;
      const down = ha + ((hb - ha) * (k + 1)) / count;
      face(out, 'base', [at(p, deck + h, left), at(q, deck + h, left), at(q, deck + h, right), at(p, deck + h, right)],
        paving, [0, 1, 0]);
      const t = at(q, 0);
      const s = at(p, 0);
      if (down < h) face(out, 'base', [at(q, deck + down, left), at(q, deck + h, left), at(q, deck + h, right),
        at(q, deck + down, right)], concrete, [t[0] - s[0], 0, t[2] - s[2]]);
    }
  }
  const away = at(vTop, 0).map((value, i) => value - at(vLand, 0)[i]);
  const top = detail < MASTER ? 1.55 : 0;
  face(out, 'wall', [at(vTop, deck + floor - 0.5, inner), at(vTop, deck + floor - 0.5, outer), at(vTop, deck + floor + Math.max(top, 1.55), outer),
    at(vTop, deck + floor + Math.max(top, 1.55), inner)], white, away);
  face(out, 'wall', [at(vFoot, deck, inner), at(vFoot, deck, outer), at(vFoot, deck + (detail < MASTER ? 1.55 : 0.15), outer),
    at(vFoot, deck + (detail < MASTER ? 1.55 : 0.15), inner)], white, away.map((value) => -value));
}

/** Entrance deck on round columns, open to the car park below. */
function terrace(out, line, detail) {
  const edge = 1.7;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const inner = a >= bay(0) - 0.01 && b <= bay(7) + 0.01 ? 12.5 : wallInset;
    const n = facing((a + b) / 2);
    face(out, 'base', [at(a, deck, inner), at(b, deck, inner), at(b, deck, edge), at(a, deck, edge)], paving, [0, 1, 0]);
    panel(out, 'wall', a, b, -1.6, 0, white, edge);
    face(out, 'base', [at(a, deck - 1.6, 9), at(b, deck - 1.6, 9), at(b, deck - 1.6, edge), at(a, deck - 1.6, edge)],
      concrete, [0, -1, 0]);
    face(out, 'base', [at(a, 0, 9), at(b, 0, 9), at(b, deck - 1.6, 9), at(a, deck - 1.6, 9)], gap, n);
    if (detail === MASTER) bar(out, 'tube', at(a, deck + 1.05, edge + 0.15), at(b, deck + 1.05, edge + 0.15), 0.08, 0.08, pale);
  }
  if (detail === SKYLINE) return;
  for (const v of nodes) {
    if (detail === MASTER) bar(out, 'tube', at(v, deck, edge + 0.15), at(v, deck + 1.05, edge + 0.15), 0.08, 0.08, pale);
    if (detail === MASTER || Math.round(v / pitch + 40.5) % 3 === 0) post(out, 'base', at(v, 0, 3), 0, deck - 1.6, 0.5, detail === MASTER ? 7 : 4, concrete);
  }
}
const bay = (i) => (i - 3.5) * pitch;

// Rear side, moved in from the mapped edge. Its cladding is not known from an open photograph.
const rearWall = rear.map((p, i) => {
  if (i === 0) return at(tip, 0);
  if (i === rear.length - 1) return at(-tip, 0);
  const [a, b] = [rear[i - 1], rear[i + 1]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [p[0] + ((b[1] - a[1]) / length) * rearInset, 0, p[1] - ((b[0] - a[0]) / length) * rearInset];
});
const rearY = (x) => {
  const t = Math.min(1, Math.abs(x) / 124);
  return deck + 15.5 + (footHeights.at(-1) + fascia - 15.5) * t;
};

function back(out, detail) {
  const pick = detail === SKYLINE ? [0, 3, 7, 9, 13, 15, 19, 22] : rear.map((_, i) => i);
  for (let k = 1; k < pick.length; k++) {
    const [i, j] = [pick[k - 1], pick[k]];
    const [p, q] = [rearWall[i], rearWall[j]];
    const toward = [q[2] - p[2], 0, p[0] - q[0]].map((value) => -value);
    const out3 = toward[2] < 0 || Math.abs(toward[2]) < 0.2 ? toward : toward.map((value) => -value);
    const row = (slot, y0, y1, color, d = 0) => {
      const length = Math.hypot(out3[0], out3[2]);
      const shift = [(out3[0] / length) * d, 0, (out3[2] / length) * d];
      const c = ([x, , z], y) => [x + shift[0], typeof y === 'function' ? y(x) : y, z + shift[2]];
      face(out, slot, [c(p, y0), c(q, y0), c(q, y1), c(p, y1)], color, out3);
    };
    row('base', 0, deck - 1.6, concrete);
    row('wall', deck - 1.6, deck, white);
    row('wall', deck, deck + 4.6, slate[k % 3]);
    row('glass', deck + 4.6, deck + 6.8, pane[k % 3]);
    row('wall', deck + 6.8, deck + 8.2, white);
    row('wall', deck + 8.2, rearY, silver[k % 3]);
    // Eave out to the mapped edge.
    const [a, b] = [rear[i], rear[j]];
    const e = ([x, z]) => [x, rearY(x) + 0.55, z];
    const w = ([x, , z]) => [x, rearY(x), z];
    const r = ([x, , z]) => [x, rearY(x) + 0.75, z];
    const f = ([x, z]) => [x, rearY(x) + 0.95, z];
    face(out, 'trim', [w(p), w(q), e(b), e(a)], steel, [0, -1, 0]);
    face(out, 'trim', [r(p), r(q), f(b), f(a)], silver[1], [0, 1, 0]);
    face(out, 'trim', [e(a), e(b), f(b), f(a)], pale, out3);
    if (k === 1) face(out, 'trim', [w(p), e(a), f(a), r(p)], pale, [0, 0, 1]);
    if (k === pick.length - 1) face(out, 'trim', [w(q), e(b), f(b), r(q)], pale, [0, 0, 1]);
  }
}

const hub = [0, deck + 15.8, 1.5];
/** Point on the hanging roof between the eave (t = 0) and the hub (t = 1). */
function sheet(rim, t) {
  const p = mix(rim, hub, t);
  const span = Math.hypot(rim[0] - hub[0], rim[2] - hub[2]);
  p[1] -= (span / 120) * 2.4 * 4 * t * (1 - t);
  return p;
}

function roof(out, line, detail) {
  const rim = [
    ...line.map((v) => at(v, eaveY(v))),
    ...rearWall.slice(1, -1).filter((_, i) => detail > SKYLINE || i % 4 === 2).map(([x, , z]) => [x, rearY(x) + 0.75, z]),
  ];
  const steps = { [MASTER]: [0, 0.12, 0.27, 0.45, 0.64, 0.83, 1], [DISTRICT]: [0, 0.4, 1], [SKYLINE]: [0, 1] }[detail];
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    for (let r = 1; r < steps.length; r++) {
      const [s, t] = [steps[r - 1], steps[r]];
      const p = [sheet(rim[i], s), sheet(rim[j], s), sheet(rim[j], t), sheet(rim[i], t)];
      face(out, 'roof', t === 1 ? p.slice(0, 3) : p, roofing, [0, 1, 0]);
    }
  }
  if (detail < MASTER) return;
  for (const v of nodes) {
    const eave = at(v, eaveY(v) + 0.16);
    for (let r = 1; r < steps.length - 1; r++)
      bar(out, 'tube', sheet(eave, steps[r - 1]), sheet(eave, steps[r]), 0.45, 0.3, silver[1]);
  }
}

const head = [0, 70, -12.4];
function pylon(out, detail) {
  // Rounded core on the mapped bulge behind the hall.
  const core = [[14.4, -16], [13.4, -20], [10.7, -23.9], [5.3, -27.3], [-0.9, -28.4], [-7.1, -27],
    [-12.3, -23.4], [-14.4, -20], [-14.4, -16], [-9, -11], [9, -11]];
  const plan = detail === SKYLINE ? core.filter((_, i) => i % 2 === 0) : core;
  extrude(out, 'wall', plan, deck + 14.5, deck + 18.2, white, { top: true, bottom: true });
  for (const side of [-1, 1]) {
    bar(out, 'wall', [side * 7.9, deck + 17.6, -18.5], [side * 1.6, 66.4, head[2]], 2.4, 2.8, white, detail > SKYLINE);
    const foot = side < 0 ? [-14, 3.3, -43] : [13, 3.3, -42];
    const c = (k) => foot[0] + [-2.3, 2.3, 2.3, -2.3][k];
    const d = (k) => foot[2] + [1.8, 1.8, -1.8, -1.8][k];
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      face(out, 'base', [[c(k), 0, d(k)], [c(j), 0, d(j)], [c(j), foot[1], d(j)], [c(k), foot[1], d(k)]], concrete,
        [(c(k) + c(j)) / 2 - foot[0], 0, (d(k) + d(j)) / 2 - foot[2]]);
    }
    face(out, 'base', [0, 1, 2, 3].map((k) => [c(k), foot[1], d(k)]), concrete, [0, 1, 0]);
    bar(out, 'tube', [side * 1.6, 62.4, head[2] - 3.6], foot, 0.42, 0.42, pale);
  }
  // Bell of gathered cables on the pylon head, and the aerial above it.
  const sides = { [MASTER]: 20, [DISTRICT]: 8, [SKYLINE]: 5 }[detail];
  const rings = detail === MASTER ? [[4.4, 61.8], [3.6, 63.6], [3, 66.5], [2.4, 69], [1.5, 70]] : [[4.4, 61.8], [3, 66.5], [1.5, 70]];
  const spot = (i, [r, y]) => {
    const a = (i / sides) * Math.PI * 2;
    return [r * Math.cos(a), y, head[2] + r * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    for (let r = 1; r < rings.length; r++) {
      const p = [spot(i, rings[r - 1]), spot(i + 1, rings[r - 1]), spot(i + 1, rings[r]), spot(i, rings[r])];
      const m = mix(p[0], p[1], 0.5);
      face(out, 'wall', p, i % 2 ? white : silver[2], [m[0], 0.4, m[2] - head[2]]);
    }
    face(out, 'wall', [spot(i, rings.at(-1)), spot(i + 1, rings.at(-1)), head], white, [0, 1, 0]);
    face(out, 'wall', [spot(i, rings[0]), spot(i + 1, rings[0]), [0, 62.6, head[2]]], steel, [0, -1, 0]);
  }
  const mast = detail === MASTER ? [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]] : [[0, 0]];
  for (const [i, [x, z]] of mast.entries()) {
    const top = i === 0 ? 76 : 75;
    bar(out, 'tube', [x, 69.9, head[2] + z], [x, top, head[2] + z], mast.length > 1 ? 0.13 : 0.8, mast.length > 1 ? 0.13 : 0.8, pale, true);
    if (mast.length === 1) continue;
    const [x2, z2] = mast[(i + 1) % 4];
    for (const y of [71.2, 72.8, 74.4]) bar(out, 'tube', [x, y, head[2] + z], [x2, y + 0.8, head[2] + z2], 0.1, 0.1, pale);
  }
  const count = { [MASTER]: 19, [DISTRICT]: 13, [SKYLINE]: 7 }[detail];
  const spare = detail === SKYLINE ? [0, 2] : [0, 1, 2, 3];
  for (let i = 0; i < count; i++) {
    const v = -tip + 4 + ((2 * tip - 8) * i) / (count - 1);
    const p = sheet(at(v, eaveY(v)), 0.45);
    const lead = Math.hypot(p[0], p[2] - head[2]);
    const a = [(p[0] / lead) * 4, 62.4, head[2] + ((p[2] - head[2]) / lead) * 4];
    bar(out, 'tube', a, p, detail === SKYLINE ? 0.5 : 0.36, detail === SKYLINE ? 0.5 : 0.36, pale, false, spare);
    if (detail === MASTER) bar(out, 'tube', [p[0], p[1] - 0.4, p[2]], [p[0], p[1] + 1, p[2]], 1.1, 1.1, silver[2], true);
  }
}

// Mapped footbridges, from the deck to the outer ground, with the height of that ground.
const bridges = [
  [[-122.35, 43.12], [-149.04, 55.1], 5.35],
  [[-21.07, 121.78], [-25.38, 148.05], 5.65],
  [[19.26, 122.45], [23.89, 148.56], 4.7],
  [[49.89, 114.48], [59.17, 138.41], 4.7],
];
function bridge(out, [a, b, end], detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const p = (s, y, d) => [a[0] + dx * s - dz * d, y, a[1] + dz * s + dx * d];
  const sections = [[-1.9, deck], [length * 0.55, deck - (deck - end) * 0.35], [length + 1.2, end]];
  const half = 2.5;
  const lateral = [-dz, 0, dx];
  for (let i = 1; i < sections.length; i++) {
    const [[s, y], [t, w]] = [sections[i - 1], sections[i]];
    face(out, 'base', [p(s, y, -half), p(t, w, -half), p(t, w, half), p(s, y, half)], paving, [0, 1, 0]);
    face(out, 'base', [p(s, y - 0.8, -half), p(t, w - 0.8, -half), p(t, w - 0.8, half), p(s, y - 0.8, half)], concrete, [0, -1, 0]);
    for (const side of [-1, 1]) {
      const [o, n] = [side * half, side * (half - 0.35)];
      const toward = lateral.map((value) => value * side);
      const rise = 1.1;
      face(out, 'wall', [p(s, y - 0.8, o), p(t, w - 0.8, o), p(t, w + rise, o), p(s, y + rise, o)], white, toward);
      if (detail === SKYLINE) continue;
      face(out, 'wall', [p(s, y, n), p(t, w, n), p(t, w + rise, n), p(s, y + rise, n)], white, toward.map((value) => -value));
      face(out, 'wall', [p(s, y + rise, n), p(t, w + rise, n), p(t, w + rise, o), p(s, y + rise, o)], white, [0, 1, 0]);
      if (detail === MASTER) bar(out, 'tube', p(t - 0.4, w + rise - 0.05, (o + n) / 2), p(t - 0.4, w + rise + 0.32, (o + n) / 2), 0.09, 0.09, pale);
      if (detail === MASTER) bar(out, 'tube', p(s, y + rise + 0.32, (o + n) / 2), p(t, w + rise + 0.32, (o + n) / 2), 0.16, 0.16, pale, true);
    }
  }
  const s = length + 1.2;
  for (const side of [-1, 1]) {
    const [o, n] = [side * half, side * (half - 0.35)];
    if (detail > SKYLINE) face(out, 'wall', [p(s, end, o), p(s, end, n), p(s, end + 1.1, n), p(s, end + 1.1, o)], white, [dx, 0, dz]);
    face(out, 'base', [p(s - 1.6, end - 0.8, o), p(s, end - 0.8, o), p(s, end - 3, o), p(s - 1.6, end - 3, o)], concrete,
      lateral.map((value) => value * side));
  }
  for (const [d, k] of [[s, 1], [s - 1.6, -1]])
    face(out, 'base', [p(d, end - 3, -half), p(d, end - 3, half), p(d, end - (k > 0 ? 0 : 0.8), half), p(d, end - (k > 0 ? 0 : 0.8), -half)],
      concrete, [dx * k, 0, dz * k]);
  if (detail === SKYLINE) return;
  post(out, 'base', p(length * 0.5, 0, 0), 0, deck - 0.8 - (deck - end) * 0.3, 0.6, detail === MASTER ? 8 : 4, concrete);
}

function ice(out, detail) {
  const kindOf = (v) => {
    const s = Math.abs(v) / pitch;
    if (s < 3.5) return 'loggia';
    if (s < 4.5) return 'block';
    if (s < 4.65 || (s > 5.35 && s < 5.5)) return 'strip';
    if (s < 5.5) return 'tower';
    return s < 7.8 ? 'glazed' : 'plain';
  };
  const far = [-tip, ...nodes.filter((_, i) => [1, 3, 5, 7, 9, 11, 14, 21, 24, 26, 28, 30, 32, 34].includes(i)), tip];
  const used = detail === SKYLINE ? far : cuts;
  if (detail === SKYLINE) {
    for (let i = 1; i < used.length; i++) {
      const [a, b] = [used[i - 1], used[i]];
      const open = Math.abs(a + b) < 1;
      panel(out, 'glass', a, b, 0, 8.3, pane[0], open ? 12.5 : wallInset);
      panel(out, 'wall', a, b, 8.3, footY, silver[0], open ? 12.5 : wallInset);
      panel(out, 'trim', a, b, footY, eaveY, slat);
      if (!open) continue;
      face(out, 'wall', [at(a, footY(a), 12.5), at(b, footY(b), 12.5), at(b, footY(b)), at(a, footY(a))], gap, [0, -1, 0]);
      for (const [v, k] of [[a, 1], [b, -1]]) {
        const n = facing(v);
        face(out, 'wall', [at(v, deck), at(v, deck, 12.5), at(v, footY(v), 12.5), at(v, footY(v))], slate[0], [n[2] * k, 0, -n[0] * k]);
      }
    }
  } else {
    const open = [];
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const kind = kindOf((a + b) / 2);
      louvres(out, a, b, detail);
      if (kind === 'loggia') open.push([a, b]);
      else flank(out, a, b, kind, detail);
    }
    loggia(out, open, detail);
    for (let i = 1; i < 7; i++) post(out, 'base', at(bay(i), 0, wallInset + 0.1), deck, footY(bay(i)), 0.62, detail === MASTER ? 12 : 6, concrete);
    for (const side of [-1, 1]) {
      stair(out, side * 37.2, side * 30.6, side * 6, 5.6, 2.8, detail);
      stair(out, side * 80, side * 75.6, side * 54.6, 5.6, 2.8, detail);
      // Bridges from the landings to the gallery and the wall.
      for (const [v, w, inset] of [[37.2, 33, 7.5], [80, 76.5, wallInset]])
        face(out, 'base', [at(side * v, deck + 9.1, inset), at(side * w, deck + 9.1, inset), at(side * w, deck + 9.1, 5.5), at(side * v, deck + 9.1, 5.5)],
          paving, [0, 1, 0]);
      if (detail === MASTER) panel(out, 'glass', side * 80 - 1.6, side * 80 + 1.6, footY, eaveY, dark, wallInset - 0.26);
    }
  }
  terrace(out, used, detail);
  canopy(out, used, detail);
  back(out, detail);
  roof(out, used, detail);
  pylon(out, detail);
  for (const item of bridges) bridge(out, item, detail);
}

export const buildModel = outward((out) => ice(out, MASTER), { open: ['canopy', 'tube'] });
export const buildDistrict = outward((out) => ice(out, DISTRICT), { open: ['canopy', 'tube'] });
export const buildSkyline = outward((out) => ice(out, SKYLINE), { open: ['canopy', 'tube'] });
