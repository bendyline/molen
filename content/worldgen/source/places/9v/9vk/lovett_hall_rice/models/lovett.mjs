/**
 * Lovett Hall, Rice University: a long brick and pale stone range with a cloister of seven arches on
 * each side of a tall gate block (the Sallyport) and a small square tower at each end.
 * Units are metres. +Z is the front on the Academic Quadrangle, +X points south-southeast, y = 0 is
 * the pavement of the Sallyport. Plan sizes follow the mapped outline; heights are read from openly
 * licensed photographs. The court side (-Z) is an estimate that repeats the bays of the front.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', metallic: 0, roughness: 0.86 },
  stone: { slot: 'trim', graph: 'stone_marble', metallic: 0, roughness: 0.8 },
  roof: { slot: 'roof', graph: 'tile_ceramic', metallic: 0, roughness: 0.84 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.04, roughness: 0.4 },
  iron: { slot: 'trim', localRef: 'palette:#ffffff', name: 'dark iron', metallic: 0.2, roughness: 0.7 },
};

const brick = rgb('ad7860');
const brickDark = rgb('8d5f4e');
const stone = rgb('d2c8b6');
const stoneDim = rgb('b9ae9c');
const shade = rgb('6d5a4e');
const roof = rgb('6e625a');
const glass = rgb('46525a');
const iron = rgb('343434');

const DEEP = -1.6;
const FRONT = 6.75;
const BACK = -7.35;
const GATE = 7.25; // half width of the gate block
const BAY = 4.35;
const TOWER = 37.7; // inner edge of the end towers
const END = 42.9;

/** Triangle or quad whose visible side looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(p[0], p[1], p[2]), color);
}

/** Drawing on one long face: x along the building, y up, `d` metres out of the wall plane `z`. */
function sheet(out, z, sign) {
  const at = (x, y, d) => [x, y, z + sign * d];
  const flat = (key, x0, x1, y0, y1, d, color) =>
    face(out, key, [at(x0, y0, d), at(x1, y0, d), at(x1, y1, d), at(x0, y1, d)], [0, 0, sign], color);
  /** Box that stands `d` out of the wall. */
  const block = (key, x0, x1, y0, y1, d, color, d0 = -0.1) =>
    box(out, key, [x0, y0, Math.min(z + sign * d, z + sign * d0)], [x1, y1, Math.max(z + sign * d, z + sign * d0)], color);
  const arc = (c, r, spring, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = Math.PI * (1 - i / n);
      return [c + r * Math.cos(t), spring + r * Math.sin(t)];
    });
  /** Wall from x0 to x1 with one arched opening, its ring of wedge stones and the depth of the wall. */
  const archWall = (key, color, { x0, x1, y0, y1, c, r, spring, n, ring = 0, depth = 0, inner = shade, tones = [stone, brick] }) => {
    flat(key, x0, c - r, y0, y1, 0, color);
    flat(key, c + r, x1, y0, y1, 0, color);
    const p = arc(c, r, spring, n);
    const q = arc(c, r + ring, spring, n);
    for (let i = 0; i < n; i++) {
      const [a, b] = [p[i], p[i + 1]];
      face(out, key, [at(a[0], a[1], 0), at(b[0], b[1], 0), at(b[0], y1, 0), at(a[0], y1, 0)], [0, 0, sign], color);
      if (depth) face(out, 'stone', [at(a[0], a[1], 0), at(b[0], b[1], 0), at(b[0], b[1], -depth), at(a[0], a[1], -depth)], [c - (a[0] + b[0]) / 2, spring - (a[1] + b[1]) / 2, 0], inner);
      if (ring) face(out, tones[i % 2] === brick ? 'brick' : 'stone', [at(...a, 0.06), at(...b, 0.06), at(...q[i + 1], 0.06), at(...q[i], 0.06)], [0, 0, sign], tones[i % 2]);
    }
    if (depth)
      for (const s of [-1, 1])
        face(out, 'stone', [at(c + s * r, y0, 0), at(c + s * r, spring, 0), at(c + s * r, spring, -depth), at(c + s * r, y0, -depth)], [-s, 0, 0], inner);
  };
  const archPanel = (key, c, r, y0, spring, n, d, color) => {
    flat(key, c - r, c + r, y0, spring, d, color);
    const p = arc(c, r, spring, n);
    for (let i = 1; i < n; i++)
      out.addTriangle(key, 'palette:#ffffff', sign > 0 ? [at(...p[0], d), at(...p[i + 1], d), at(...p[i], d)] : [at(...p[0], d), at(...p[i], d), at(...p[i + 1], d)], [0, 0, sign], [[0, 0], [1, 0], [1, 1]], color);
  };
  /** Arched window laid on the wall: pale frame and dark glass. */
  const archWindow = (c, r, y0, spring, n, frame = 0.2, d = 0.05) => {
    if (frame) archPanel('stone', c, r + frame, y0 - frame, spring, n, d, stone);
    archPanel('glazing', c, r, y0, spring, n, d + (frame ? 0.05 : 0), glass);
  };
  const window = (c, w, y0, y1, frame = 0.2) => {
    if (frame) flat('stone', c - w / 2 - frame, c + w / 2 + frame, y0 - frame, y1 + frame, 0.05, stone);
    flat('glazing', c - w / 2, c + w / 2, y0, y1, 0.1, glass);
  };
  return { flat, block, archWall, archPanel, archWindow, window };
}

/** Thin brick courses across a pale wall. */
function courses(s, d, x0, x1, y0, y1) {
  if (d.stripes) for (let y = y0; y < y1; y += d.stripes) s.flat('brick', x0, x1, y, y + 0.17, 0.04, brick);
}

function wing(out, d, side) {
  const X = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
  const [w0, w1] = X(GATE, TOWER);
  // Upper floors, roof, cloister floor and its inner wall.
  box(out, 'brick', [w0, 5.76, BACK], [w1, 15.1, FRONT], brick);
  box(out, 'brick', [w0, DEEP, BACK], [w1, 5.76, 3.3], brick);
  box(out, 'stone', [w0, DEEP, 3.3], [w1, 0.12, FRONT - 0.05], stoneDim);
  const eave = 15.12;
  const ridge = 16.9;
  face(out, 'roof', [[w0, eave, FRONT - 0.4], [w1, eave, FRONT - 0.4], [w1, ridge, -0.3], [w0, ridge, -0.3]], [0, 1, 0.2], roof);
  face(out, 'roof', [[w0, eave, BACK + 0.4], [w1, eave, BACK + 0.4], [w1, ridge, -0.3], [w0, ridge, -0.3]], [0, 1, -0.2], roof);

  for (const sign of [1, -1]) {
    const s = sheet(out, sign > 0 ? FRONT : BACK, sign);
    s.block('stone', w0, w1, 5.75, 6.05, 0.14, stone);
    s.block('stone', w0, w1, 14.75, 15.15, 0.3, stone);
    s.block('stone', w0, w1, 15.15, 16.35, 0.2, stone, -0.1);
    s.flat('stone', w0, w1, 11.02, 11.22, 0.05, stone);
    for (let i = 0; i < 7; i++) {
      const c = side * (GATE + BAY * (i + 0.5));
      const [a, b] = [c - BAY / 2, c + BAY / 2];
      if (sign > 0) {
        s.archWall('stone', stone, { x0: a, x1: b, y0: DEEP, y1: 5.76, c, r: 1.5, spring: 3.1, n: d.n, ring: d.ring ? 0.55 : 0, depth: 0.7, inner: stoneDim });
        for (const [p, q] of [[a, c - 1.5], [c + 1.5, b]]) courses(s, d, p, q, 0.55, 3);
        if (d.stripes) s.flat('brick', a, b, 5.35, 5.52, 0.04, brick);
        const inner = sheet(out, 3.3, 1);
        inner.window(c, 1.7, 2, 4, d.ring ? 0.18 : 0);
        if (d.ring) inner.window(c, 1.1, 0.35, 0.9, 0.12);
      } else {
        s.window(c, 1.7, 1.9, 4.3, d.ring ? 0.2 : 0);
        if (d.stripes) for (const y of [0.9, 1.5, 4.9]) s.flat('stone', a, b, y, y + 0.17, 0.04, stone);
      }
      // Second floor: tall windows with small iron balconies; every other bay of the south wing has a panel.
      if (side < 0 || i % 2 === 1) {
        s.window(c, 1.1, 6.4, 9.1, d.ring ? 0.2 : 0);
        if (d.ring) s.block('iron', c - 0.95, c + 0.95, 6.15, 6.95, 0.4, iron);
      } else if (d.ring) s.flat('stone', c - 0.4, c + 0.4, 7.7, 9.2, 0.05, stone);
      // Third floor: pairs of round-headed windows in the north wing, threes in the south wing.
      const wide = side < 0 ? 0.42 : 0.4;
      for (const o of side < 0 ? [-0.62, 0.62] : [-1.1, 0, 1.1])
        s.archWindow(c + o, wide, 11.35, 13.15, d.small, d.ring ? 0.17 : 0);
      if (side > 0) s.flat('stone', a + 0.2, b - 0.2, 10, 11.02, 0.05, stone);
      if (side < 0 && i === 3 && d.ring) s.block('stone', c - 1.25, c + 1.25, 10.15, 11, 0.7, stone);
      if (d.balusters)
        for (let k = 0; k < 8; k++) {
          const x = a + 0.62 + k * 0.42;
          s.flat('iron', x, x + 0.17, 15.45, 16.05, 0.24, shade);
        }
    }
    // Slim columns, canopied niches and rounded finials between the bays.
    for (let i = 0; i <= 7; i++) {
      const x = side * (GATE + BAY * i + (i === 0 ? 0.3 : i === 7 ? -0.3 : 0));
      if (d.ring) {
        s.block('stone', x - 0.15, x + 0.15, 6.05, 11.9, 0.32, stone, 0.02);
        s.block('stone', x - 0.27, x + 0.27, 11.9, 12.4, 0.42, stoneDim, 0);
      }
      s.block('stone', x - 0.36, x + 0.36, d.ring ? 12.4 : 6.05, 16.75, d.ring ? 0.5 : 0.3, stone);
      if (d.ring) {
        s.flat('iron', x - 0.17, x + 0.17, 13.1, 14.4, 0.54, shade);
        s.block('stone', x - 0.24, x + 0.24, 16.75, 17.2, 0.38, stoneDim, 0.02);
      }
    }
  }
}

function endTower(out, d, side) {
  const [x0, x1] = side > 0 ? [TOWER, END] : [-END, -TOWER];
  const c = (x0 + x1) / 2;
  box(out, 'stone', [x0, DEEP, BACK - 0.15], [x1, 6.05, FRONT + 0.15], stone);
  box(out, 'brick', [x0, 6.05, BACK - 0.15], [x1, 17, FRONT + 0.15], brick);
  box(out, 'stone', [x0 - 0.12, 17, BACK - 0.27], [x1 + 0.12, 17.45, FRONT + 0.27], stone);
  for (const sign of [1, -1]) {
    const s = sheet(out, sign > 0 ? FRONT + 0.15 : BACK - 0.15, sign);
    s.archWindow(c, 0.75, 0, 2.7, d.small, d.ring ? 0.35 : 0);
    s.window(c, 0.9, 7.2, 9, d.ring ? 0.18 : 0);
    s.archWindow(c, 0.42, 11.35, 13.6, d.small, d.ring ? 0.2 : 0);
    s.flat('stone', x0, x1, 14.75, 14.95, 0.05, stone);
    if (d.ring) s.block('stone', c - 0.85, c + 0.85, 10.3, 11.1, 0.55, stone);
    for (const [p, q] of [[x0, c - 1.1], [c + 1.1, x1]]) courses(s, d, p, q, 0.55, 5.6);
  }
  // Short end face: the same two window rows, turned by hand because the sheet works along x only.
  const x = side * (END + 0.05);
  const pane = (z, w, y0, y1, f, key, color) =>
    face(out, key, [[x + side * f, y0, z - w], [x + side * f, y0, z + w], [x + side * f, y1, z + w], [x + side * f, y1, z - w]], [side, 0, 0], color);
  for (const z of [-4.4, 0, 4.4])
    for (const [y0, y1] of [[1.8, 4.2], [6.6, 9], [11.4, 13.8]]) {
      if (d.ring) pane(z, 0.72, y0 - 0.18, y1 + 0.18, 0, 'stone', stone);
      pane(z, 0.54, y0, y1, 0.05, 'glazing', glass);
    }
  if (d.stripes) for (let y = 0.55; y < 5.6; y += d.stripes * 2) pane(-0.3, 7.1, y, y + 0.17, -0.01, 'brick', brick);
}

function gate(out, d) {
  const [z0, z1] = [BACK - 0.35, FRONT + 0.4];
  const r = 2.15;
  const spring = 6.4;
  // Walls beside and above the open passage.
  for (const side of [-1, 1])
    face(out, 'brick', [[side * GATE, DEEP, z0], [side * GATE, DEEP, z1], [side * GATE, 10.6, z1], [side * GATE, 10.6, z0]], [side, 0, 0], brick);
  box(out, 'brick', [-GATE, 10.6, z0], [GATE, 21.6, z1], brick);
  box(out, 'stone', [-r, DEEP, z0], [r, 0.02, z1], stoneDim);
  const passage = z1 - z0;
  for (const sign of [1, -1]) {
    const s = sheet(out, sign > 0 ? z1 : z0, sign);
    s.archWall('brick', brick, { x0: -GATE, x1: GATE, y0: DEEP, y1: 10.6, c: 0, r, spring, n: d.n + 2, depth: sign > 0 ? passage : 0, inner: stoneDim });
    // Two steps of pale archivolt with their jambs.
    for (const [ri, ro, out1] of d.ring ? [[r, 2.75, 0.18], [2.75, 3.3, 0.34]] : [[r, 3.3, 0.2]]) {
      const n = d.n + 2;
      const ring = (radius, i) => [radius * Math.cos(Math.PI * (1 - i / n)), spring + radius * Math.sin(Math.PI * (1 - i / n))];
      const at = ([x, y], q) => [x, y, (sign > 0 ? z1 : z0) + sign * q];
      for (let i = 0; i < n; i++) {
        const [a, b, c, e] = [ring(ri, i), ring(ri, i + 1), ring(ro, i + 1), ring(ro, i)];
        face(out, 'stone', [at(a, out1), at(b, out1), at(c, out1), at(e, out1)], [0, 0, sign], i % 2 || !d.ring ? stone : stoneDim);
        face(out, 'stone', [at(a, out1), at(b, out1), at(b, 0), at(a, 0)], [-(a[0] + b[0]) / 2, spring - (a[1] + b[1]) / 2, 0], stoneDim);
        face(out, 'stone', [at(e, out1), at(c, out1), at(c, 0), at(e, 0)], [(e[0] + c[0]) / 2, (e[1] + c[1]) / 2 - spring, 0], stone);
      }
      for (const side of [-1, 1]) {
        const [a, b] = side > 0 ? [ri, ro] : [-ro, -ri];
        s.block('stone', a, b, DEEP, spring, out1, stone, 0);
      }
    }
    // Banded stone foot with stepped shoulders.
    for (const side of [-1, 1]) {
      const X = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
      s.block('stone', ...X(3.3, GATE + 0.1), DEEP, 5.95, 0.3, stone);
      s.block('stone', ...X(3.3, 4.9), 5.95, 6.7, 0.24, stone);
      const f = sheet(out, (sign > 0 ? z1 : z0) + sign * 0.3, sign);
      courses(f, d, ...X(3.35, GATE + 0.05), 0.55, 5.7);
      s.archWindow(side * 3.05, 0.42, 11.35, 13.2, d.small, d.ring ? 0.2 : 0);
      s.archWindow(side * 5.5, 0.38, 17, 18.9, d.small, d.ring ? 0.22 : 0);
      if (d.ring) s.window(side * 5.4, 0.45, 8.6, 10.2, 0.12);
      s.block('stone', ...X(3.9, GATE + 0.12), 20.4, 20.65, 0.1, stone);
      s.block('stone', ...X(3.9, GATE + 0.15), 21.6, 22.3, 0.15, stone);
    }
    s.flat('stone', -GATE, GATE, 11, 11.24, 0.05, stone);
    s.flat('stone', -GATE, GATE, 15.75, 16.1, 0.05, stone);
    s.archPanel('stone', 0, 1.5, 11.24, 13.2, d.n, 0.06, stone);
    for (const x of [-0.6, 0.6]) s.archWindow(x, 0.42, 11.45, 13.1, d.small, 0, 0.11);
    // Loggia of six openings under a pale panel with a row of roundels, and the inscribed parapet.
    s.block('stone', -3.9, 3.9, 16.1, 22.3, 0.12, stone);
    const f = sheet(out, (sign > 0 ? z1 : z0) + sign * 0.12, sign);
    for (let i = 0; i < 6; i++) f.archWindow((i - 2.5) * 1.15, 0.4, 16.35, 18.75, d.small, 0, 0.05);
    if (d.balusters) for (let i = 0; i < 5; i++) f.flat('iron', (i - 2) * 1.35 - 0.13, (i - 2) * 1.35 + 0.13, 20.9, 21.16, 0.04, shade);
    if (d.ring) {
      f.flat('stone', -3.4, 3.4, 22.6, 23.8, 0.2, stoneDim);
      s.block('stone', -3.9, 3.9, 19.6, 19.85, 0.28, stoneDim);
    }
  }
  box(out, 'stone', [-GATE - 0.15, 21.6, z0 - 0.15], [GATE + 0.15, 22.3, z1 + 0.15], stone);
  box(out, 'stone', [-4.8, 22.3, z0 - 0.12], [4.8, 24.2, z1 + 0.12], stone);
  for (const x of [-4.4, 4.4]) for (const z of [z0 + 0.3, z1 - 0.3]) box(out, 'stone', [x - 0.55, 22.3, z - 0.55], [x + 0.55, 24.5, z + 0.55], stoneDim);
}

function build(out, d) {
  for (const side of [-1, 1]) {
    wing(out, d, side);
    endTower(out, d, side);
  }
  gate(out, d);
}

/** Far shape: the same masses with plain dark openings. */
export function buildSkyline(out) {
  const flatRow = (z, sign, ys, side) => {
    const s = sheet(out, z, sign);
    for (const [y0, y1, w] of ys)
      for (let i = 0; i < 7; i++) {
        const c = side * (GATE + BAY * (i + 0.5));
        s.flat('glazing', c - w, c + w, y0, y1, 0.08, glass);
      }
  };
  for (const side of [-1, 1]) {
    const [a, b] = side > 0 ? [GATE, TOWER] : [-TOWER, -GATE];
    const [p, q] = side > 0 ? [TOWER, END] : [-END, -TOWER];
    box(out, 'stone', [a, DEEP, BACK], [b, 6, FRONT], stone);
    box(out, 'brick', [a, 6, BACK], [b, 15.1, FRONT], brick);
    box(out, 'stone', [a, 15.1, BACK - 0.2], [b, 16.35, FRONT + 0.2], stone);
    box(out, 'roof', [a, 16.35, BACK + 2.4], [b, 16.9, FRONT - 2.4], roof);
    box(out, 'stone', [p, DEEP, BACK - 0.15], [q, 6, FRONT + 0.15], stone);
    box(out, 'brick', [p, 6, BACK - 0.15], [q, 17, FRONT + 0.15], brick);
    box(out, 'stone', [p, 17, BACK - 0.27], [q, 17.45, FRONT + 0.27], stone);
    flatRow(FRONT, 1, [[0.2, 4.4, 1.35], [6.4, 9.1, 0.55], [11.3, 13.5, 1.1]], side);
    flatRow(BACK, -1, [[1.9, 4.3, 0.85], [6.4, 9.1, 0.55], [11.3, 13.5, 1.1]], side);
  }
  gate(out, { n: 4, small: 2 });
}
export const buildDistrict = (out) => build(out, { n: 4, small: 2 });
export const buildStreet = (out) => build(out, { n: 8, small: 5, ring: true, stripes: 1.02 });
export const buildCloseup = (out) => build(out, { n: 11, small: 7, ring: true, stripes: 0.68, balusters: true });
