/**
 * Gold Coast Convention and Exhibition Centre, Broadbeach. Metres; y 0 is the raised forecourt level,
 * 7.6 m above mean sea level; +x runs about north to the exhibition halls, +z about east to the
 * highway. Plan: OpenStreetMap building and its roof parts. Roof heights and the lens curves were
 * measured in an open photograph whose camera was solved against that plan.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.62, metallic: 0.12 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.08 },
  glazing: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.3, metallic: 0.05 },
};
const white = rgb('dfddd5');
const cream = rgb('d2cfc5');
const grey = rgb('959b9b');
const greyDark = rgb('868d90');
const edge = rgb('c9cbc8');
const soffit = rgb('8d9191');
const glass = rgb('2f4648');
const teal = rgb('5fa097');
const dark = rgb('2b2f30');
const porch = rgb('46706d');
const base = rgb('b7b4aa');

// mapped outline of the building, clockwise seen from above from the north-east corner
const outline = [
  [118.3, 23.5], [122.9, 23.2], [123.1, 11], [126.5, 10.9], [126.6, -22.6], [123.4, -22.9], [123.6, -35.4], [119.1, -35.5],
  [119, -44.9], [56.8, -45.3], [56.8, -46.9], [25.5, -47], [25.6, -48], [-31.7, -47.9], [-31.7, -50.6], [-99.9, -51],
  [-98.6, -41.9], [-108, -39.8], [-120.1, -36.4], [-120.8, -22.8], [-120.8, -12], [-121, 17.1], [-121, 27.6], [-120.8, 33.7],
  [-120.5, 41], [-105.9, 45.4], [-95.4, 47.5], [-85.9, 49], [-77.8, 49.5], [-65.6, 50.4], [-54.1, 50], [-45.8, 49.2],
  [-33.8, 47.2], [-22.8, 45.1], [-4.9, 40.8], [3.1, 38.7], [14.9, 37.6], [44.8, 37.3], [73.2, 37.2], [93.1, 37.6], [118, 37.5],
];

/** A flat piece, front on the side of `look`. */
function face(out, slot, points, look, color) {
  for (let i = 1; i + 1 < points.length; i++) {
    let p = [points[0], points[i], points[i + 1]];
    const u = p[1].map((v, k) => v - p[0][k]),
      w = p[2].map((v, k) => v - p[0][k]);
    if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-3) continue;
    let n = normalFor(...p);
    if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) {
      p = [p[0], p[2], p[1]];
      n = normalFor(...p);
    }
    const uv = Math.abs(n[1]) > 0.6 ? (q) => [q[2] / 4, q[0] / 4] : Math.abs(n[0]) > Math.abs(n[2]) ? (q) => [q[2] / 4, q[1] / 4] : (q) => [q[0] / 4, q[1] / 4];
    out.addTriangle(slot, 'palette:#ffffff', p, n, p.map(uv), color);
  }
}
/** Wall over the plan line a-b, front to the left of the way from a to b seen from above (the outside of `outline`). */
function wall(out, slot, a, b, y0, y1, color, o = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz),
    nx = -dz / l,
    nz = dx / l;
  const [t0, t1] = Array.isArray(y1) ? y1 : [y1, y1],
    [b0, b1] = Array.isArray(y0) ? y0 : [y0, y0];
  face(out, slot, [[a[0] + nx * o, b0, a[1] + nz * o], [b[0] + nx * o, b1, b[1] + nz * o], [b[0] + nx * o, t1, b[1] + nz * o], [a[0] + nx * o, t0, a[1] + nz * o]], [nx, 0, nz], color);
}
function level(out, slot, plan, height, color, up = 1) {
  const index = earcut(plan.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3)
    face(out, slot, index.slice(i, i + 3).map((k) => [plan[k][0], typeof height === 'function' ? height(...plan[k]) : height, plan[k][1]]), [0, up, 0], color);
}
/** A closed block over a plan (counter-clockwise order does not matter), with a flat or sloped top. */
function block(out, slot, plan, y0, y1, color, roofColor = color, roofSlot = slot, under = false) {
  let area = 0;
  plan.forEach(([x, z], i) => {
    const [u, w] = plan[(i + 1) % plan.length];
    area += x * w - u * z;
  });
  const ring = area < 0 ? plan : [...plan].reverse();
  const top = (p) => (typeof y1 === 'function' ? y1(...p) : y1);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    wall(out, slot, a, b, y0, [top(a), top(b)], color);
  });
  level(out, roofSlot, plan, typeof y1 === 'function' ? y1 : () => y1, roofColor);
  if (under) level(out, slot, plan, y0, color, -1);
}

const MID = -65,
  REACH = 48.6;
/** The two lens roofs mirror each other over the arena; side -1 is the creek side, 1 the highway side. */
function lens(out, side, detail) {
  const along = [6, 14, 28][detail],
    across = [2, 4, 7][detail];
  const inner = side < 0 ? -5.1 : 10.9,
    tip = side < 0 ? -30.6 : 37.6,
    outer = side < 0 ? -41 : 48.4;
  const point = (i, j, drop = 0) => {
    // tight steps near the pointed ends
    const s = -Math.cos((Math.PI * i) / along),
      round = Math.sqrt(Math.max(0, 1 - s * s)),
      x = MID + REACH * s;
    const zi = tip + (inner - tip) * (1 - s * s),
      zo = tip + (outer - tip) * round;
    const hi = 17.6 + 7.4 * round,
      ho = 17.6 - 2.2 * round;
    const t = j / across;
    return [x, ho + (hi - ho) * (1 - Math.pow(1 - t, 2.1)) - drop, zo + (zi - zo) * t];
  };
  const thick = 0.75;
  /** Underside of the lens roof over a plan point. */
  const under = (x, z) => {
    const s = (x - MID) / REACH,
      round = Math.sqrt(Math.max(0, 1 - s * s));
    const zi = tip + (inner - tip) * (1 - s * s),
      zo = tip + (outer - tip) * round;
    const t = Math.min(1, Math.max(0, (z - zo) / (zi - zo)));
    return 17.6 - 2.2 * round + 9.6 * round * (1 - Math.pow(1 - t, 2.1)) - 0.6;
  };
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < across; j++) {
      face(out, 'roof', [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)], [0, 1, 0], side < 0 ? grey : greyDark);
      if (detail > 0 && (j === 0 || j === across - 1 || detail === 2)) face(out, 'steel', [point(i, j, thick), point(i + 1, j, thick), point(i + 1, j + 1, thick), point(i, j + 1, thick)], [0, -1, 0], soffit);
    }
    face(out, 'steel', [point(i, 0), point(i + 1, 0), point(i + 1, 0, thick), point(i, 0, thick)], [0, 0, side], edge);
    face(out, 'steel', [point(i, across), point(i + 1, across), point(i + 1, across, thick), point(i, across, thick)], [0, 0, -side], edge);
    // the wall under the inner edge stands on the roof of the arena
    const x0 = Math.max(-103, point(i, across)[0]),
      x1 = Math.min(-27, point(i + 1, across)[0]);
    if (x1 > x0) {
      const zi = (x) => {
        const s = (x - MID) / REACH;
        return tip + (inner - tip) * (1 - s * s) + side * 2;
      };
      face(out, 'wall', [[x0, arena(x0) - 0.4, zi(x0)], [x1, arena(x1) - 0.4, zi(x1)], [x1, under(x1, zi(x1)), zi(x1)], [x0, under(x0, zi(x0)), zi(x0)]], [0, 0, -side], white);
    }
  }
  const far = side < 0 ? -37.6 : 44.9;
  const foot = [[-103, tip + side * -10], [-103, tip], [-78, far], [-50, far], [-27, tip], [-27, tip + side * -10]];
  for (let i = 0; i + 1 < foot.length; i++) {
    const [ax, az] = foot[i],
      [bx, bz] = foot[i + 1];
    face(out, 'wall', [[ax, 9.6, az], [bx, 9.6, bz], [bx, under(bx, bz), bz], [ax, under(ax, az), az]], [(ax + bx) / 2 - MID, 0, i > 0 && i < 4 ? side * 40 : 0], white);
  }
  if (detail === 2) {
    // the bright joint across the middle of the roof
    for (let j = 0; j < across; j++) {
      const a = point(along / 2, j, -0.05),
        b = point(along / 2, j + 1, -0.05);
      face(out, 'steel', [[a[0] - 0.2, a[1], a[2]], [a[0] + 0.2, a[1], a[2]], [b[0] + 0.2, b[1], b[2]], [b[0] - 0.2, b[1], b[2]]], [0, 1, 0], edge);
    }
  }
}
/** Height of the arena roof between the lenses. */
const arena = (x) => 23.3 - 6.4 * Math.pow((x - MID) / 45, 2);

function middle(out, detail) {
  const steps = [2, 6, 10][detail];
  const west = (x) => -30.6 + 25.5 * (1 - Math.pow((x - MID) / REACH, 2)) - 1.5;
  const east = (x) => 37.6 - 26.7 * (1 - Math.pow((x - MID) / REACH, 2)) + 1.5;
  for (let i = 0; i < steps; i++) {
    const x0 = -110.1 + (89.2 * i) / steps,
      x1 = -110.1 + (89.2 * (i + 1)) / steps;
    face(out, 'roof', [[x0, arena(x0), west(x0)], [x1, arena(x1), west(x1)], [x1, arena(x1), east(x1)], [x0, arena(x0), east(x0)]], [0, 1, 0], grey);
    if (detail === 2) face(out, 'steel', [[x0, arena(x0) + 0.05, 1.8], [x1, arena(x1) + 0.05, 1.8], [x1, arena(x1) + 0.05, 2.2], [x0, arena(x0) + 0.05, 2.2]], [0, 1, 0], edge);
  }
  // the corners between the middle roof and the end walls of the lenses
  for (const [x, foot, dir] of [[-108.8, -103, -1], [-22.2, -27, 1]])
    for (const [z, tip] of dir < 0 ? [[-22.4, -30.6], [27.5, 37.6]] : [[-21.5, -30.6], [28, 37.6]]) {
      face(out, 'wall', [[x, 9.5, z], [foot, 9.5, tip], [foot, 16.7, tip], [x, 16.7, z]], [dir, 0, 0], white);
      // the louvred window beside each tip at the south end
      const at = (f, y) => [foot + (x - foot) * f + dir * 0.06, y, tip + (z - tip) * f];
      if (detail === 2 && dir < 0) face(out, 'glazing', [at(0.2, 14), at(0.38, 14), at(0.38, 16.2), at(0.2, 16.2)], [dir, 0, 0], dark);
    }
  // both ends: the roof steps forward in the middle; a white wall stands back below the eave
  for (const [x, dir, z0, z1, z2, z3] of [[-110.1, -1, -22.4, -11.2, 15.8, 27.5], [-20.9, 1, -21.5, -10.6, 16.2, 28]]) {
    const front = x + dir * 2.5,
      h = arena(x),
      hf = arena(front);
    const ledge = [[x, z1], [front, z1 + 2.7], [front, z2 - 2.5], [x, z2]];
    level(out, 'roof', ledge, (px) => (Math.abs(px - x) < 0.1 ? h : hf), grey);
    const line = [[x, z0, h], [x, z1, h], [front, z1 + 2.7, hf], [front, z2 - 2.5, hf], [x, z2, h], [x, z3, h]];
    for (let i = 0; i + 1 < line.length; i++) {
      const [ax, az, ah] = line[i],
        [bx, bz, bh] = line[i + 1];
      face(out, 'steel', [[ax, ah, az], [bx, bh, bz], [bx, bh - 0.55, bz], [ax, ah - 0.55, az]], [dir, 0, 0], edge);
      const back = dir * 1.3;
      if (detail > 0) face(out, 'steel', [[ax, ah - 0.55, az], [bx, bh - 0.55, bz], [bx - back, bh - 0.55, bz], [ax - back, ah - 0.55, az]], [0, -1, 0], soffit);
      face(out, 'wall', [[ax - back, 9.5, az], [bx - back, 9.5, bz], [bx - back, bh - 0.5, bz], [ax - back, ah - 0.5, az]], [dir, 0, 0], white);
    }
  }
}

/** The exhibition halls: one flat arch over the whole width with louvred upper walls. */
function halls(out, detail) {
  const X0 = -6.5,
    X1 = 124.6,
    W = -37.5,
    E = 25.5;
  const steps = [4, 8, 14][detail];
  const h = (z) => 14.5 + 4.9 * (1 - Math.pow((z - (W + E) / 2) / ((E - W) / 2), 2));
  for (let i = 0; i < steps; i++) {
    const a = W + ((E - W) * i) / steps,
      b = W + ((E - W) * (i + 1)) / steps;
    face(out, 'roof', [[X0, h(a), a], [X1, h(a), a], [X1, h(b), b], [X0, h(b), b]], [0, 1, 0], grey);
    for (const [x, dir] of [[X0, -1], [X1, 1]]) {
      face(out, 'steel', [[x, h(a), a], [x, h(b), b], [x, h(b) - 0.7, b], [x, h(a) - 0.7, a]], [dir, 0, 0], edge);
      const back = x - dir * 1.4,
        ia = Math.max(a, W + 1.4),
        ib = Math.min(b, E - 1.4);
      face(out, 'wall', [[back, dir > 0 ? 0 : 9, ia], [back, dir > 0 ? 0 : 9, ib], [back, h(b) - 0.6, ib], [back, h(a) - 0.6, ia]], [dir, 0, 0], white);
      if (detail > 0) face(out, 'steel', [[x, h(a) - 0.7, a], [x, h(b) - 0.7, b], [back, h(b) - 0.7, b], [back, h(a) - 0.7, a]], [0, -1, 0], soffit);
    }
  }
  for (const [z, dir] of [[W, -1], [E, 1]]) {
    const back = z - dir * 1.4;
    face(out, 'steel', [[X0, 14.5, z], [X1, 14.5, z], [X1, 13.8, z], [X0, 13.8, z]], [0, 0, dir], edge);
    if (detail > 0) face(out, 'steel', [[X0, 13.8, z], [X1, 13.8, z], [X1, 13.8, back], [X0, 13.8, back]], [0, -1, 0], soffit);
    face(out, 'wall', [[X0 + 1.4, 9, back], [X1 - 1.4, 9, back], [X1 - 1.4, 13.9, back], [X0 + 1.4, 13.9, back]], [0, 0, dir], white);
    if (detail === 2 && dir > 0) for (let x = 2; x < 118; x += 5.4) if (x < 50 || x > 77) face(out, 'glazing', [[x, 11.9, back + 0.04], [x + 3.4, 11.9, back + 0.04], [x + 3.4, 13.1, back + 0.04], [x, 13.1, back + 0.04]], [0, 0, 1], soffit);
  }
  // the flat valley between the arena and the halls
  level(out, 'roof', [[-32, -36.3], [-4.9, -36.3], [-4.9, 24.4], [-7, 24.5], [-22, 36.1], [-32, 40.3]], () => 12.45, greyDark);
  // the bay that reaches to the highway front
  block(out, 'wall', [[56, 23], [74, 23], [74, 36], [56, 36]], 9, 13.6, white);
  block(out, 'steel', [[55, 23], [75, 23], [75, 37.4], [55, 37.4]], 13.6, (_x, z) => 14.6 - (0.4 * (z - 23)) / 14, edge, grey, 'roof', detail > 0);
  // north front: middle part and its low curved roof
  block(out, 'wall', [[123.4, -22.5], [126.4, -22.5], [126.3, 10.8], [123.4, 10.8]], 9.35, 9.4, white, grey, 'roof');
  block(out, 'steel', [[122.8, -30], [129.4, -26], [129.4, 15], [122.8, 21]], 9.4, (x) => 10.2 + (129.4 - x) * 0.22, edge, grey, 'roof', detail > 0);
}

/** White boxes and the sloping roof at the loading side. */
function creekSide(out, detail) {
  const slope = (_x, z) => 9.8 + ((z + 52.4) * 3.3) / 15;
  block(out, 'steel', [[-101.4, -52.4], [-31.7, -52.2], [-31.7, -37.4], [-96, -37.4], [-99, -42.4]], 9.2, slope, edge, greyDark, 'roof', detail > 0);
  block(out, 'wall', [[-31.7, -47.9], [25.6, -48], [56.8, -46.9], [56.8, -36], [-31.7, -36]], 9.35, 12.5, white, cream);
  if (detail === 2) for (const [x, w] of [[-24, 5], [-14, 7], [4, 4], [22, 8], [40, 5]]) block(out, 'steel', [[x, -45], [x + w, -45], [x + w, -41], [x, -41]], 12.4, 14, edge);
  const wing = (_x, z) => 9.6 + ((z + 46.8) * 2.2) / 10;
  block(out, 'steel', [[56.8, -46.8], [120.4, -46.4], [120.4, -36.5], [56.8, -36.5]], 9.1, wing, edge, grey, 'roof', detail > 0);
}

/** Low roof all round the arena and along the highway: eave outside, upper edge at the high walls. */
const lowRoof = [
  [[-98.4, -43.8], [-90, -35.5]], [[-109, -41.4], [-102.4, -30.4]], [[-122.6, -37.4], [-110, -23]], [[-123.2, -12], [-111, -10]], [[-123.2, 17], [-111, 15]],
  [[-122.8, 34], [-110, 28]], [[-122, 42.4], [-102.4, 37.2]], [[-106.2, 47.2], [-90, 40.5]], [[-86, 50.8], [-84, 43.6]], [[-65.6, 52.2], [-65.6, 44.6]],
  [[-45.6, 51], [-46, 43.4]], [[-33.4, 49], [-34, 41]], [[-22.4, 46.8], [-22, 36]], [[-4.6, 42.4], [-7, 24.4]], [[3.4, 40.4], [3, 24.3]],
  [[15, 39.4], [15, 24.3]], [[55, 39], [55, 24.3]], [[75, 39], [75, 24.3]], [[119.4, 39.2], [119, 24.3]],
];
function lowRing(out, detail) {
  const eave = 9.4,
    top = 12.6;
  for (let i = 0; i + 1 < lowRoof.length; i++) {
    const [a, ai] = lowRoof[i],
      [b, bi] = lowRoof[i + 1];
    face(out, 'roof', [[a[0], eave + 0.35, a[1]], [b[0], eave + 0.35, b[1]], [bi[0], top, bi[1]], [ai[0], top, ai[1]]], [0, 1, 0], i % 2 && detail ? greyDark : grey);
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      look = [-dz, 0, dx];
    face(out, 'steel', [[a[0], eave - 0.1, a[1]], [b[0], eave - 0.1, b[1]], [b[0], eave + 0.35, b[1]], [a[0], eave + 0.35, a[1]]], look, edge);
    if (detail > 0) face(out, 'steel', [[a[0], eave - 0.1, a[1]], [b[0], eave - 0.1, b[1]], [bi[0], eave - 0.1, bi[1]], [ai[0], eave - 0.1, ai[1]]], [0, -1, 0], soffit);
  }
  const last = lowRoof[lowRoof.length - 1];
  face(out, 'wall', [[last[0][0], eave - 0.1, last[0][1]], [last[1][0], eave - 0.1, last[1][1]], [last[1][0], top, last[1][1]], [last[0][0], eave + 0.35, last[0][1]]], [1, 0, 0], white);
  // the outer walls: glass round the arena, white walls at the loading side and between the slabs
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    wall(out, 'base', a, b, -7.6, 0, base);
    const south = i >= 16 && i <= 22,
      front = i >= 23 && i <= 39;
    if (!south && !front) {
      wall(out, 'wall', a, b, 0, 9.35, i === 40 ? white : cream);
      return;
    }
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (detail === 0) {
      wall(out, 'glazing', a, b, 0, 9.35, glass);
      return;
    }
    const entry = i >= 28 && i <= 29;
    wall(out, 'glazing', a, b, 0, 4.1, entry ? glass : dark);
    wall(out, 'wall', a, b, 4.1, entry ? 5.4 : 4.6, white);
    if (!entry) wall(out, 'glazing', a, b, 4.6, 5.5, teal);
    wall(out, 'glazing', a, b, entry ? 5.4 : 5.5, 9.35, glass);
    if (detail < 2) return;
    // mullions and the white columns of the ground floor
    const n = Math.max(1, Math.round(len / 2.8));
    const ux = (b[0] - a[0]) / len,
      uz = (b[1] - a[1]) / len;
    for (let k = 0; k <= n; k++) {
      const at = (len * k) / n;
      const p = [a[0] + ux * (at - 0.09), a[1] + uz * (at - 0.09)],
        q = [a[0] + ux * (at + 0.09), a[1] + uz * (at + 0.09)];
      wall(out, 'steel', p, q, 5.5, 9.35, soffit, 0.06);
      if (k % 2 === 0 && len > 5) wall(out, 'wall', [a[0] + ux * (at - 0.35), a[1] + uz * (at - 0.35)], [a[0] + ux * (at + 0.35), a[1] + uz * (at + 0.35)], 0, 4.1, white, 0.08);
    }
    wall(out, 'steel', a, b, 7.35, 7.5, soffit, 0.05);
  });
}

/** Tall white slabs with one leaning side in front of the glass. */
function slab(out, [x0, z0], [x1, z1], lean, high = 14.1) {
  // lean: how far the foot reaches further than the top, along x (first value) and z (second)
  const top = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const foot = top.map(([x, z]) => [
    lean[0] < 0 && x === Math.min(x0, x1) ? x + lean[0] : lean[0] > 0 && x === Math.max(x0, x1) ? x + lean[0] : x,
    lean[1] < 0 && z === Math.min(z0, z1) ? z + lean[1] : lean[1] > 0 && z === Math.max(z0, z1) ? z + lean[1] : z,
  ]);
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const mx = (top[i][0] + top[j][0]) / 2 - cx,
      mz = (top[i][1] + top[j][1]) / 2 - cz;
    face(out, 'wall', [[foot[i][0], 0, foot[i][1]], [foot[j][0], 0, foot[j][1]], [top[j][0], high, top[j][1]], [top[i][0], high, top[i][1]]], [mx, 0, mz], white);
    wall(out, 'base', foot[j], foot[i], -7.6, 0, base);
    wall(out, 'base', foot[i], foot[j], -7.6, 0, base);
  }
  face(out, 'wall', top.map(([x, z]) => [x, high, z]), [0, 1, 0], white);
}
function slabs(out) {
  slab(out, [-126.4, -17.6], [-111.6, -12], [0, 0.8]);
  slab(out, [-126.5, 17.2], [-111.6, 22.8], [0, -0.8]);
  // glass porches beside the two south slabs
  block(out, 'glazing', [[-123.6, -22.8], [-120, -22.8], [-120, -17.6], [-123.6, -17.6]], 0, 6.9, porch, edge, 'steel');
  block(out, 'glazing', [[-124, 22.8], [-120, 22.8], [-120, 27.6], [-124, 27.6]], 0, 6.9, porch, edge, 'steel');
  block(out, 'base', [[-123.6, -22.8], [-120, -22.8], [-120, -17.6], [-123.6, -17.6]], -7.6, -0.02, base);
  block(out, 'base', [[-124, 22.8], [-120, 22.8], [-120, 27.6], [-124, 27.6]], -7.6, -0.02, base);
  slab(out, [-84.5, 45.4], [-78, 51], [-1.6, 0]);
  slab(out, [-54, 45.4], [-47.4, 51], [1.6, 0]);
  slab(out, [28.4, 26], [37.4, 39.2], [-2.5, 0]);
  slab(out, [47.4, 26], [56.6, 39], [-2.6, 0]);
  slab(out, [75.8, 26], [84.7, 39.4], [-2.5, 0]);
  slab(out, [95.6, 26], [104.9, 39.4], [-2.5, 0], 12.6);
}

/** The wing over the main entrance: thick where it starts, thin and rounded at its outer edge. */
function canopy(out, detail) {
  const profile = [[50.2, 5.4, 7.9], [54, 5.6, 7.9], [58, 5.8, 7.6], [60.6, 6.1, 7.2], [61.7, 6.6, 6.7]];
  const x0 = -82.9,
    x1 = -48.8;
  for (let i = 0; i + 1 < profile.length; i++) {
    const [za, la, ha] = profile[i],
      [zb, lb, hb] = profile[i + 1];
    face(out, 'steel', [[x0, ha, za], [x1, ha, za], [x1, hb, zb], [x0, hb, zb]], [0, 1, 0], white);
    face(out, 'steel', [[x0, la, za], [x1, la, za], [x1, lb, zb], [x0, lb, zb]], [0, -1, 0], soffit);
    for (const [x, dir] of [[x0, -1], [x1, 1]]) face(out, 'steel', [[x, la, za], [x, lb, zb], [x, hb, zb], [x, ha, za]], [dir, 0, 0], white);
  }
  if (detail === 0) return;
  for (const x of [-80.4, -77.6, -54, -51.2]) {
    const lean = 0.9;
    const foot = [[x - 0.45, 54.6], [x + 0.45, 54.6], [x + 0.45, 56], [x - 0.45, 56]];
    for (let i = 0; i < 4; i++) {
      const a = foot[i],
        b = foot[(i + 1) % 4];
      face(out, 'wall', [[a[0], -1.2, a[1]], [b[0], -1.2, b[1]], [b[0] + lean, 5.75, b[1]], [a[0] + lean, 5.75, a[1]]], [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - 55.3], white);
    }
  }
}

/** Dark openings of the parking level where the ground falls away at the highway and the north end. */
function undercroft(out, detail) {
  if (detail === 0) return;
  const step = detail === 1 ? 14 : 7;
  for (let x = 40; x < 114; x += step) wall(out, 'glazing', [x + 0.5, 37.55], [x + step - 0.7, 37.55], -5.2, -1.2, dark, 0.12 + (x > 90 ? 0.1 : 0.05));
  for (let z = -21; z < 8; z += step) wall(out, 'glazing', [126.6, z + step - 0.7], [126.6, z + 0.5], -5.2, -1.2, dark, 0.05);
}

function centre(out, detail) {
  lowRing(out, detail);
  middle(out, detail);
  lens(out, -1, detail);
  lens(out, 1, detail);
  halls(out, detail);
  creekSide(out, detail);
  slabs(out);
  canopy(out, detail);
  undercroft(out, detail);
}
export const buildSkyline = (out) => centre(out, 0);
export const buildDistrict = (out) => centre(out, 1);
export const buildMaster = (out) => centre(out, 2);
