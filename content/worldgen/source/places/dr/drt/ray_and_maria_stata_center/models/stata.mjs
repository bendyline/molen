/**
 * The Ray and Maria Stata Center: plain brick towers with square windows, and between them leaning
 * boxes, folded strips, drums and cones of metal, round a raised brick terrace with an amphitheater.
 *
 * Plans are drawn on a grid laid over open orthoimagery: u runs east and v south, 0.1287 m a step.
 * Roofs lean away from the camera there, so every outline below is already set back to its foot.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.85 },
  // Painted metal, not the stainless graph: that one is a full mirror and turns black without a sky to reflect.
  zinc: { slot: 'wall', graph: 'metal_painted', metallic: 0.2, roughness: 0.45 },
  paint: { slot: 'wall', graph: 'metal_painted', metallic: 0.16, roughness: 0.63 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.27, roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.34 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
};
const BRICK = rgb('b4704e');
const BRICK_DARK = rgb('9d5f44');
const PAVING = rgb('b98a6c');
const STEEL = rgb('c3c8ca');
const SATIN = rgb('b4b7b6');
const WHITE = rgb('d6d8d5');
const GRAY = rgb('8d9092');
const DARK = rgb('6f757a');
const YELLOW = rgb('d9b233');
const BLUE = rgb('3f86bd');
const GLASS = rgb('5b7380');
const ATRIUM = rgb('7b949c');
const FRAME = rgb('c9ccca');
const ROOF = rgb('c6c8c4');
const LAWN = rgb('6f8450');
const SHADE = rgb('3a3d40');
const TERRACE = 6.3;
const GROUND = -1.65;
const FIRST = 0.9; // sill of the lowest row
const STORY = 4;

const tint = (c, m) => c.map((v) => v * m);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => p.map((v, i) => lerp(v, q[i], t));
/** Grid to model meters. */
const at = ([u, v]) => [41.3906 - 0.110699 * u + 0.065577 * v, 132.1326 - 0.065718 * u - 0.110461 * v];
const quad = (out, slot, points, color) => {
  const p = points.filter((a, i) => a.some((v, n) => Math.abs(v - points[(i + 1) % 4][n]) > 1e-4));
  if (p.length === 4) quad4(out, slot, ...p, color);
  else if (p.length === 3) fan(out, slot, p, color);
};
/** The order in which walls drawn from point to point face out. */
const facing = (ring) => {
  const area = ring.reduce((sum, [x, z], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0);
  return area > 0 ? -1 : 1;
};
/** A plan in model meters. `flip` remembers a reversed order, so lists can follow the points as written. */
const plan = (points) => {
  const ring = points.map(at);
  const flip = facing(ring) < 0;
  return Object.assign(flip ? ring.reverse() : ring, { flip });
};
/** Moves every wall of a ring out by `d` meters. */
function grow(ring, d) {
  const moved = ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const n = (s, t) => {
      const l = Math.hypot(t[0] - s[0], t[1] - s[1]);
      return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l];
    };
    const [m, k] = [n(a, p), n(p, b)];
    const f = d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * f, p[1] + (m[1] + k[1]) * f];
  });
  return Object.assign(moved, { flip: ring.flip });
}

/** One wall seen as a sheet: `read(t, y, off)` is a point along it at height y, `off` meters in front. */
function sheet(rings, i) {
  const k = (i + 1) % rings[0].length;
  return (t, y, off = 0) => {
    let j = 1;
    while (j < rings.length - 1 && lerp(rings[j][i][1], rings[j][k][1], t) < y) j++;
    const [low, high] = [mix(rings[j - 1][i], rings[j - 1][k], t), mix(rings[j][i], rings[j][k], t)];
    const s = (y - low[1]) / (high[1] - low[1]);
    const p = mix(low, high, s);
    const along = [rings[j - 1][k][0] - rings[j - 1][i][0], rings[j - 1][k][2] - rings[j - 1][i][2]];
    const l = Math.hypot(...along);
    return [p[0] - (along[1] / l) * off, y, p[2] + (along[0] / l) * off];
  };
}

/** A window: a flat opening in brick, or a box that stands out of the metal. */
function window(out, detail, read, t, y, length, style) {
  const [w, h] = style === 'box' ? [1.75, 2.35] : [1.7, 2.3];
  const d = w / 2 / length;
  if (style === 'box' && detail.boxes) {
    const back = (s, v) => read(t + s * d * 1.24, y + h / 2 + v * h * 0.62, 0);
    const front = (s, v) => read(t + s * d * 1.08, y + h / 2 + v * h * 0.55, 0.5);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [corners[i], corners[(i + 1) % 4]];
      quad(out, 'trim', [back(...a), back(...b), front(...b), front(...a)], SATIN);
    }
    quad(out, 'trim', corners.map((c) => front(...c)), SATIN);
    for (const s of detail.panes ? [-0.51, 0.51] : [0])
      quad(out, 'glass', [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([u, v]) => read(t + d * (s + u * (detail.panes ? 0.42 : 0.92)), y + 0.12 + v * (h - 0.24), 0.54)), GLASS);
    return;
  }
  if (!detail.panes) {
    const off = style === 'box' ? 0.5 : 0.05;
    quad(out, 'glass', [read(t - d, y, off), read(t + d, y, off), read(t + d, y + h, off), read(t - d, y + h, off)], GLASS);
    return;
  }
  quad(out, 'glass', [read(t - d, y, 0.05), read(t + d, y, 0.05), read(t + d, y + h, 0.05), read(t - d, y + h, 0.05)], tint(GLASS, 0.8));
  // Pale mullions stand in the middle of each window.
  for (const s of [-0.14, 0.14]) {
    const m = 0.09 / length;
    quad(out, 'trim', [read(t + d * s * 1.6 - m, y, 0.1), read(t + d * s * 1.6 + m, y, 0.1), read(t + d * s * 1.6 + m, y + h, 0.1), read(t + d * s * 1.6 - m, y + h, 0.1)], FRAME);
  }
}

/** Closes a ring above (`side` 1) or below (-1). */
function lid(out, slot, ring, color, side) {
  const list = earcut(ring.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < list.length; i += 3) {
    const p = list.slice(i, i + 3).map((m) => ring[m]);
    const up = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (Math.abs(up) > 1e-3) fan(out, slot, up * side > 0 ? p : [p[0], p[2], p[1]], color);
  }
}

/** Slim bars over a wall of glass, about 1.8 m apart and one to each story. */
function bars(out, rings) {
  const n = rings[0].length;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const length = Math.hypot(rings[0][k][0] - rings[0][i][0], rings[0][k][2] - rings[0][i][2]);
    if (length < 2.6) continue;
    const read = sheet(rings, i);
    const [low, high] = [Math.max(rings[0][i][1], rings[0][k][1]), Math.min(rings.at(-1)[i][1], rings.at(-1)[k][1])];
    const [columns, rows] = [Math.round(length / 1.8), Math.max(1, Math.round((high - low) / 2))];
    const d = 0.05 / length;
    for (let c = 1; c < columns; c++) {
      const [a, b] = [c / columns - d, c / columns + d];
      quad(out, 'trim', [read(a, low, 0.06), read(b, low, 0.06), read(b, high, 0.06), read(a, high, 0.06)], FRAME);
    }
    for (let r = 1; r < rows; r++) {
      const y = lerp(low, high, r / rows);
      quad(out, 'trim', [read(0, y - 0.05, 0.1), read(1, y - 0.05, 0.1), read(1, y + 0.05, 0.1), read(0, y + 0.05, 0.1)], FRAME);
    }
  }
}

/**
 * A mass on rings of [x, y, z] points, from its foot to its top. `windows` lists, for each wall, its
 * number of columns; `rows` the sills.
 */
function mass(out, detail, slot, rings, color, { windows, rows = [], style = 'flat', cap = true, floor = false, capSlot = 'roof', capColor = ROOF, shade = 0.04 } = {}) {
  const n = rings[0].length;
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const c = tint(color, 1 - shade * (i % 2) - (slot === 'zinc' ? 0.03 * (j % 2) : 0));
      const [a, b, d, e] = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
      const twist = Math.abs((b[0] - a[0]) * (d[2] - e[2]) - (b[2] - a[2]) * (d[0] - e[0]));
      if (twist < 1e-3) quad(out, slot, [a, b, d, e], c);
      else {
        if (Math.hypot(...a.map((v, m) => v - b[m])) > 1e-3) tri(out, slot, a, b, d, c);
        if (Math.hypot(...d.map((v, m) => v - e[m])) > 1e-3) tri(out, slot, a, d, e, c);
      }
    }
  const top = rings.at(-1);
  if (cap) lid(out, capSlot, top, capColor, 1);
  if (floor && !detail.far) lid(out, slot, rings[0], tint(color, 0.8), -1);
  if (slot === 'glass' && detail.panes) bars(out, rings);
  if (!windows || detail.far) return;
  for (let i = 0; i < n; i++) {
    const columns = windows[rings[0].flip ? (2 * n - 2 - i) % n : i];
    if (!columns) continue;
    const k = (i + 1) % n;
    const read = sheet(rings, i);
    const length = Math.hypot(rings[0][k][0] - rings[0][i][0], rings[0][k][2] - rings[0][i][2]);
    for (const y of rows) {
      if (y < Math.max(rings[0][i][1], rings[0][k][1]) || y + 2.8 > Math.min(top[i][1], top[k][1])) continue;
      for (let c = 0; c < columns; c++) window(out, detail, read, (c + 0.5) / columns, y, length, style);
    }
  }
}
/** A ring at one height, at a height for each point as written, or at a height by place. */
const level = (ring, y) => {
  const high = (x, z, i) => (Array.isArray(y) ? y[ring.flip ? ring.length - 1 - i : i] : typeof y === 'function' ? y(x, z) : y);
  return Object.assign(ring.map(([x, z], i) => [x, high(x, z, i), z]), { flip: ring.flip });
};
const floors = (from, count, first = FIRST) => Array.from({ length: count }, (_, i) => first + (from + i) * STORY);

/** A brick tower: a wider foot up to `ledge`, and shafts of unequal height above it. */
function tower(out, detail, points, { ledge, columns, grown = 1.2, shafts }) {
  const foot = plan(points);
  mass(out, detail, 'brick', [level(grow(foot, grown), GROUND), level(grow(foot, grown * 0.6), ledge)], BRICK, { windows: columns, rows: floors(0, 9).filter((y) => y + 3 < ledge), capSlot: 'base', capColor: PAVING });
  for (const { points: part, top, columns: list } of shafts) {
    const shaft = plan(part);
    mass(out, detail, 'brick', [level(shaft, ledge - 0.02), level(shaft, top)], BRICK, { windows: list, rows: floors(0, 9).filter((y) => y > ledge) });
  }
}

/** A round body of rings {c: [u, v], r, y, tip}, leaning and flaring from ring to ring. */
function drum(out, detail, slot, rows, color, { sides = 20, cap = true, floor = false, capColor = WHITE, sills = [], angles = [], stripe } = {}) {
  const n = detail.far ? 8 : detail.panes ? sides : 12;
  const rings = rows.map(({ c, r, y, tilt = 0, turn = 0 }) => {
    const [x, z] = at(c);
    return Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n;
      const [ax, az] = Array.isArray(r) ? r : [r, r];
      return [x + ax * Math.cos(a), y + tilt * Math.cos(a - turn), z + az * Math.sin(a)];
    });
  });
  mass(out, detail, slot, rings, color, { cap, floor, capSlot: slot, capColor, shade: 0.02 });
  if (detail.far) return;
  for (const y of sills)
    for (const a of angles) {
      const turn = ((((-a / 360) % 1) + 1) % 1) * n;
      const i = Math.floor(turn);
      const read = sheet(rings, i);
      const length = Math.hypot(rings[0][(i + 1) % n][0] - rings[0][i][0], rings[0][(i + 1) % n][2] - rings[0][i][2]);
      window(out, detail, read, turn - i, y, length, 'box');
    }
  if (stripe && detail.panes) {
    const i = Math.floor(((((-stripe / 360) % 1) + 1) % 1) * n);
    const read = sheet(rings, i);
    const [low, high] = [rows[0].y + 0.4, rows.at(-1).y - 0.4];
    quad(out, 'paint', [read(0.25, low, 0.06), read(0.75, low, 0.06), read(0.75, high, 0.06), read(0.25, high, 0.06)], YELLOW);
  }
}

/** A folded plate canopy: a back edge on the wall and a front edge over the street, point by point. */
function canopy(out, detail, back, front, color, band) {
  for (let i = 0; i + 1 < back.length; i++) {
    const p = [back[i], front[i], front[i + 1], back[i + 1]].map(([u, v, y]) => {
      const [x, z] = at([u, v]);
      return [x, y, z];
    });
    const low = p.map(([x, y, z]) => [x, y - 0.35, z]);
    const part = (a, b, c, slot, tone) => {
      tri(out, slot, a, b, c, tone);
    };
    const c = tint(color, i % 2 ? 0.93 : 1);
    part(p[0], p[1], p[2], 'paint', c);
    part(p[0], p[2], p[3], 'paint', c);
    if (detail.far) continue;
    part(low[0], low[2], low[1], 'paint', SHADE);
    part(low[0], low[3], low[2], 'paint', SHADE);
    quad(out, 'trim', [low[1], low[2], p[2], p[1]], FRAME);
    if (i === 0) quad(out, 'trim', [low[0], low[1], p[1], p[0]], SATIN);
    if (i === back.length - 2) quad(out, 'trim', [low[2], low[3], p[3], p[2]], SATIN);
    if (!band) continue;
    for (const [a, b] of [[0.04, 0.24], [0.76, 0.96]]) {
      const up = (q) => [q[0], q[1] + 0.05, q[2]];
      const [q0, q1, q2, q3] = [mix(p[0], p[3], a), mix(p[1], p[2], a), mix(p[1], p[2], b), mix(p[0], p[3], b)].map(up);
      part(q0, q1, q2, 'paint', BLUE);
      part(q0, q2, q3, 'paint', BLUE);
    }
  }
}

function podium(out, detail) {
  // The raised terrace over the inner street, with the garden to the south.
  const edge = plan([
    [745, 340], [1000, 280], [1180, 410], [1196, 455], [1253, 585], [1224, 587], [1221, 640], [1172, 650], [1128, 664], [1100, 692], [1079, 728], [1071, 780], [1078, 828],
    [1100, 860], [1122, 875], [1158, 896], [1195, 903], [890, 1039], [899, 1061], [833, 1090], [841, 1046], [811, 1042], [814, 1018], [787, 1015], [790, 1070], [752, 1074],
    [745, 885], [600, 888], [480, 780], [440, 640], [540, 560], [690, 440],
  ]);
  mass(out, detail, 'brick', [level(edge, GROUND), level(edge, TERRACE)], BRICK, { capSlot: 'base', capColor: PAVING, shade: 0 });
  if (detail.far) return;
  const lawn = (points) => lid(out, 'base', level(plan(points), TERRACE + 0.06), LAWN, 1);
  lawn([[812, 960], [880, 905], [905, 850], [1000, 838], [1075, 868], [1150, 905], [900, 1025], [845, 1000]]);
  lawn([[965, 800], [1000, 740], [1035, 760], [1062, 750], [1060, 820], [1010, 822]]);
  // The entrance ramp from the south, beside the wall with the name.
  const ramp = plan([[708, 1052], [752, 1074], [762, 1206], [655, 1250], [640, 1216], [716, 1180]]);
  mass(out, detail, 'brick', [level(ramp, GROUND), level(ramp, [5.2, 5.2, 0.35, 0.35, 0.35, 0.35])], BRICK, { capSlot: 'base', capColor: PAVING, shade: 0 });
  // Shop windows and doors under the terrace on the east side.
  const front = plan([[1204, 467], [1252.5, 577], [1243, 581], [1195, 471]]);
  mass(out, detail, 'glass', [level(front, 0), level(front, 3.6)], GLASS, { cap: false });
}

function amphitheater(out, detail) {
  const [cx, cz] = at([1206, 773]);
  const steps = detail.far ? 2 : detail.panes ? 11 : 5;
  const n = detail.far ? 6 : detail.panes ? 18 : 10;
  const [r0, r1] = [4.4, 17.3];
  // From south through west to north; the open side looks east over the lawn.
  const [a0, a1] = [Math.atan2(at([1219, 903])[1] - cz, at([1219, 903])[0] - cx), Math.atan2(at([1219, 642])[1] - cz, at([1219, 642])[0] - cx)];
  const west = Math.atan2(at([1071, 773])[1] - cz, at([1071, 773])[0] - cx);
  const wrap = (a) => {
    let v = a - a0;
    while (v < 0) v += 2 * Math.PI;
    return v;
  };
  const span = wrap(west) < wrap(a1) ? wrap(a1) : wrap(a1) - 2 * Math.PI;
  const p = (r, i, y) => [cx + r * Math.cos(a0 + (span * i) / n), y, cz + r * Math.sin(a0 + (span * i) / n)];
  for (let k = 0; k < steps; k++) {
    const [ra, rb] = [lerp(r0, r1, k / steps), lerp(r0, r1, (k + 1) / steps)];
    const [y0, y1] = [k ? lerp(0.1, TERRACE - 0.05, k / steps) : GROUND, lerp(0.1, TERRACE - 0.05, (k + 1) / steps)];
    for (let i = 0; i < n; i++) {
      quad(out, 'brick', [p(ra, i, y0), p(ra, i + 1, y0), p(ra, i + 1, y1), p(ra, i, y1)], BRICK);
      quad(out, 'base', [p(ra, i, y1), p(ra, i + 1, y1), p(rb, i + 1, y1), p(rb, i, y1)], tint(PAVING, 0.92));
    }
    for (const i of [0, n]) quad(out, 'brick', [p(ra, i, GROUND), p(rb, i, GROUND), p(rb, i, y1), p(ra, i, y1)], BRICK);
  }
}

function gates(out, detail) {
  // North and southeast brick towers.
  tower(out, detail, [[974, 271], [1074, 356], [1008, 432], [908, 347]], {
    ledge: 12.1, columns: [4, 2, 0, 3],
    shafts: [
      { points: [[974, 271], [1054, 339], [988, 415], [908, 347]], top: 39, columns: [3, 0, 0, 3] },
      { points: [[1054, 339], [1074, 356], [1008, 432], [988, 415]], top: 36.4, columns: [0, 2, 0, 0] },
    ],
  });
  tower(out, detail, [[1026, 545], [1094, 587], [1051, 659], [986, 627]], {
    ledge: 21, columns: [2, 3, 2, 0], grown: 1.7,
    shafts: [
      { points: [[1018, 561], [1085, 601], [1051, 659], [986, 627]], top: 37, columns: [0, 3, 2, 0] },
      { points: [[1026, 545], [1094, 587], [1085, 601], [1018, 561]], top: 33.4, columns: [2, 0, 0, 0] },
    ],
  });
  // Brick block on Vassar Street, and the offices between the towers.
  const west = plan([[708, 338], [785, 338], [784, 446], [688, 443]]);
  mass(out, detail, 'brick', [level(west, GROUND), level(west, 36)], BRICK, { windows: [2, 0, 3, 3], rows: floors(0, 8) });
  const core = plan([[784, 339], [890, 340], [1006, 430], [1044, 458], [1030, 546], [988, 628], [884, 588], [909, 508], [814, 433], [784, 446]]);
  mass(out, detail, 'brick', [level(core, TERRACE - 0.1), level(core, 33)], tint(BRICK, 0.96), { windows: [0, 0, 0, 0, 0, 3, 2, 3, 0, 0], rows: floors(2, 6) });
  const plant = plan([[781, 337], [886, 337], [886, 412], [781, 412]]);
  mass(out, detail, 'paint', [level(plant, 32.9), level(plant, 37.4)], GRAY);

  // The tall prism between the two towers on the lawn side, with a wider box round its foot.
  const box = plan([[1112, 480], [1046, 420], [996, 470], [1048, 552]]);
  mass(out, detail, 'zinc', [level(box, GROUND), level(box, [20, 19, 17.5, 18.6])], STEEL, { windows: [2, 2, 2, 2], rows: floors(1, 4, 1.4), style: 'box', capSlot: 'zinc', capColor: STEEL });
  const foot = plan([[1090, 482], [1040, 434], [990, 480], [1036, 545]]);
  const head = plan([[1080, 484], [1036, 446], [1000, 488], [1034, 536]]);
    mass(out, detail, 'zinc', [level(foot, 17), level(head, [43, 39.4, 37.2, 39.4])], WHITE, { windows: [2, 2, 2, 2], rows: floors(5, 5, 1.4), style: 'box', capSlot: 'zinc', capColor: STEEL });

  // On Vassar Street: a box at the corner, a taller sheared one behind it, and three folded strips.
  const corner = plan([[907, 236], [950, 284], [908, 324], [863, 273]]);
  mass(out, detail, 'zinc', [level(corner, GROUND), level(corner, [23.6, 22.4, 22, 22.8])], SATIN, { windows: [2, 2, 2, 2], rows: floors(0, 6, 1.2), style: 'box', capSlot: 'zinc', capColor: STEEL });
  const shard = plan([[897, 268], [926, 340], [890, 368], [850, 322]]);
  const lean = plan([[890, 262], [922, 350], [892, 372], [842, 318]]);
  mass(out, detail, 'zinc', [level(shard, GROUND), level(shard, 21), level(lean, [41, 38, 37, 38.6])], STEEL, { windows: [2, 0, 0, 2], rows: floors(5, 4, 1.8), style: 'box', capSlot: 'zinc', capColor: WHITE });
  const strips = [
    { foot: [[858, 296], [830, 288], [826, 338], [856, 340]], knee: [[854, 300], [832, 296], [828, 338], [852, 340]], tip: [[866, 292], [836, 284], [836, 338], [864, 340]], top: [37, 38.6, 36.4, 35.6], color: WHITE },
    { foot: [[830, 288], [800, 278], [800, 338], [826, 338]], knee: [[832, 296], [806, 290], [804, 338], [828, 338]], tip: [[836, 286], [806, 276], [806, 338], [836, 338]], top: [38, 40.4, 36.4, 36.2], color: STEEL },
    { foot: [[800, 284], [764, 294], [768, 338], [800, 338]], knee: [[806, 294], [780, 300], [780, 338], [804, 338]], tip: [[806, 288], [778, 290], [778, 338], [806, 338]], top: [37.4, 37.4, 35.8, 35.8], color: WHITE },
  ];
  for (const { foot: a, knee: b, tip: c, top, color } of strips) {
    const rings = [[a, 11.2], [b, 27], [c, top]].map(([r, y]) => level(plan(r), y));
    mass(out, detail, 'zinc', rings, color, { windows: [1, 0, 0, 0], rows: floors(3, 6, 0.9), style: 'box', floor: true, capSlot: 'zinc', capColor: STEEL, shade: 0.08 });
  }
  // The dark mouth of the garage below them.
  const mouth = plan([[862, 300], [770, 305], [772, 338], [862, 338]]);
  mass(out, detail, 'paint', [level(mouth, GROUND), level(mouth, 11.3)], SHADE, { cap: false, shade: 0 });
  canopy(out, detail,
    [[866, 292, 10.6], [848, 286, 12.8], [826, 284, 10.8], [806, 280, 13.2], [794, 286, 11], [762, 298, 11.6]],
    [[868, 262, 6.4], [838, 236, 9.4], [812, 240, 6.6], [782, 252, 10], [757, 268, 6.4], [724, 302, 8]], SATIN);

  // Low metal hall on the lawn with its long tilted roof and round lantern.
  const hall = plan([[1072, 320], [1103, 286], [1130, 264], [1162, 278], [1196, 271], [1211, 293], [1184, 330], [1214, 356], [1205, 372], [1183, 424], [1096, 372]]);
  mass(out, detail, 'zinc', [level(grow(hall, 0.01), GROUND), level(grow(hall, -0.6), 8.6)], SATIN, { capSlot: 'zinc', capColor: GRAY });
  const roof = [[1100, 330, 14], [1204, 380, 13.2], [1130, 470, 7.6], [1062, 418, 8.4]];
  canopy(out, detail, [roof[0], roof[1]], [roof[3], roof[2]], GRAY);
  const wall = plan([[1100, 336], [1192, 380], [1127, 459], [1070, 415]]);
  mass(out, detail, 'glass', [level(wall, TERRACE - 0.1), level(wall, [13.4, 12.7, 7.6, 8.1])], ATRIUM, { cap: false });
  drum(out, detail, 'glass', [{ c: [1160, 335], r: 3.8, y: 8.4 }, { c: [1160, 335], r: 3.8, y: 10.6 }], ATRIUM, { capColor: DARK });

  // White prow and its canopy above the amphitheater.
  const prow = plan([[950, 598], [936, 652], [870, 640], [872, 560]]);
  const bow = plan([[944, 604], [932, 644], [882, 634], [880, 566]]);
  mass(out, detail, 'zinc', [level(prow, TERRACE - 0.1), level(bow, [20.4, 17.4, 21, 25])], WHITE, { windows: [2, 1, 2, 2], rows: [8.2, 12.6, 16.6], style: 'box', capSlot: 'zinc', capColor: WHITE });
  const back = plan([[930, 536], [946, 590], [884, 596], [866, 548]]);
  mass(out, detail, 'zinc', [level(back, TERRACE - 0.1), level(grow(back, 1), [27, 25.4, 25, 28])], GRAY, { windows: [2, 0, 2, 2], rows: floors(2, 5), style: 'box', capSlot: 'zinc', capColor: STEEL });
  canopy(out, detail, [[950, 640, 12.6], [1040, 668, 13]], [[972, 706, 9.8], [1026, 742, 10.2]], GRAY);

  // Drum and yellow kiva on the terrace.
  drum(out, detail, 'zinc', [{ c: [766, 492], r: 5.4, y: TERRACE - 0.1 }, { c: [764, 494], r: 5, y: 15 }, { c: [764, 500], r: [6.2, 5.6], y: 27.5, tilt: 2.2, turn: 0.6 }], STEEL, { sills: [12.8, 17, 21], angles: [200, 235, 270, 305] });
  drum(out, detail, 'paint', [{ c: [800, 608], r: [7.6, 6.2], y: TERRACE - 0.1 }, { c: [806, 606], r: [6, 5], y: 9 }, { c: [816, 604], r: 3, y: 11 }], YELLOW, { capColor: YELLOW });
  drum(out, detail, 'paint', [{ c: [836, 606], r: 2.5, y: TERRACE }, { c: [838, 607], r: 1.8, y: 15.4 }], YELLOW, { capColor: ATRIUM, sides: 14 });
  const atrium = plan([[905, 470], [850, 560], [760, 545], [775, 440]]);
  mass(out, detail, 'glass', [level(atrium, TERRACE - 0.1), level(atrium, 13)], ATRIUM, { capSlot: 'glass', capColor: ATRIUM });
}

function vassar(out, detail) {
  // Two metal bodies on the street, each a skirt, a drum and a cone turned against each other.
  drum(out, detail, 'zinc', [{ c: [640, 418], r: [8.6, 8.2], y: GROUND }, { c: [644, 420], r: [7, 6.6], y: 5.4 }, { c: [648, 424], r: [6.2, 5.6], y: 9.6 }], WHITE, { sills: [1], angles: [25, 60, 95, 130, 160], cap: false });
  drum(out, detail, 'zinc', [{ c: [640, 414], r: [7.4, 6.8], y: 9.4 }, { c: [652, 428], r: [5.8, 5.4], y: 22 }], STEEL, { sills: [11.4, 15.8], angles: [40, 85, 130], floor: true });
  drum(out, detail, 'zinc', [{ c: [650, 428], r: [5.1, 4.9], y: 21.6 }, { c: [648, 432], r: 3.1, y: 29, tilt: 0.7, turn: 1 }], WHITE);
  drum(out, detail, 'zinc', [{ c: [524, 458], r: [7.4, 7], y: GROUND }, { c: [526, 460], r: [6.2, 6], y: 14.6 }], WHITE, { sills: [1, 6.2], angles: [30, 65, 100, 135, 170] });
  drum(out, detail, 'zinc', [{ c: [526, 460], r: [5.2, 5], y: 14.2 }, { c: [527, 458], r: 6, y: 24, tilt: 1.3, turn: 2.4 }], SATIN);
  const screen = plan([[498, 532], [672, 442], [678, 452], [504, 544]]);
  mass(out, detail, 'paint', [level(screen, GROUND), level(screen, [31.6, 33, 33, 31.6])], WHITE, { shade: 0 });
  const link = plan([[460, 486], [500, 532], [560, 520], [520, 470]]);
  mass(out, detail, 'glass', [level(link, GROUND), level(link, 18)], ATRIUM, { capSlot: 'glass', capColor: ATRIUM });
  const link2 = plan([[672, 440], [700, 420], [780, 446], [700, 490]]);
  mass(out, detail, 'glass', [level(link2, GROUND), level(link2, 14)], ATRIUM, { capSlot: 'glass', capColor: ATRIUM });
}

function dreyfoos(out, detail) {
  const north = plan([[458, 482], [532, 594], [423, 653], [480, 779], [284, 799], [240, 690], [310, 660], [306, 577]]);
  mass(out, detail, 'brick', [level(north, GROUND), level(north, 35.5)], BRICK, { windows: [4, 3, 4, 5, 3, 0, 0, 5], rows: floors(0, 8) });
  const plant = plan([[372, 672], [410, 764], [300, 786], [262, 700]]);
  mass(out, detail, 'paint', [level(plant, 35.4), level(plant, 39)], GRAY);
  const hall = plan([[423, 653], [532, 594], [600, 690], [560, 760], [480, 779]]);
  mass(out, detail, 'glass', [level(hall, TERRACE - 0.1), level(hall, 15)], ATRIUM, { capSlot: 'glass', capColor: ATRIUM });
  // The twisted tower beside the street front, with its glass bay and tilted canopies.
  const foot = plan([[306, 577], [310, 660], [262, 664], [238, 622]]);
  const waist = plan([[312, 572], [308, 640], [270, 650], [252, 606]]);
  const head = plan([[318, 560], [314, 648], [256, 652], [240, 594]]);
  mass(out, detail, 'zinc', [level(foot, 9.5), level(waist, 21), level(head, [35.4, 34, 32.6, 34.4])], STEEL, { windows: [1, 0, 1, 2], rows: floors(3, 5, 1), style: 'box', floor: true, capSlot: 'zinc', capColor: STEEL, shade: 0.07 });
  const legs = plan([[296, 586], [298, 650], [272, 652], [262, 616]]);
  mass(out, detail, 'paint', [level(legs, GROUND), level(legs, 9.6)], SHADE, { cap: false, shade: 0 });
  const bay = plan([[347, 539], [307, 564], [316, 578], [356, 553]]);
  mass(out, detail, 'glass', [level(bay, 17), level(bay, 36.6)], ATRIUM, { floor: true, capSlot: 'glass', capColor: ATRIUM });
  canopy(out, detail, [[352, 552, 12.6], [300, 584, 12.4]], [[338, 516, 8.6], [286, 526, 10.2]], SATIN, true);
  canopy(out, detail, [[298, 574, 11], [262, 600, 10]], [[276, 541, 5.4], [229, 574, 6.2]], SATIN, true);
  canopy(out, detail, [[262, 604, 10.8], [250, 640, 9.6]], [[214, 580, 7.8], [206, 612, 5.2]], GRAY);

  const middle = plan([[414, 780], [488, 780], [486, 880], [408, 880]]);
  mass(out, detail, 'brick', [level(middle, GROUND), level(middle, 34)], BRICK, { windows: [0, 3, 0, 3], rows: floors(0, 8) });
  const box = plan([[434, 786], [474, 786], [472, 868], [432, 868]]);
  mass(out, detail, 'paint', [level(box, 33.9), level(box, 37.2)], GRAY);
  const dock = plan([[384, 792], [410, 792], [406, 874], [378, 870]]);
  mass(out, detail, 'brick', [level(dock, GROUND), level(dock, 5)], BRICK_DARK, { capSlot: 'base', capColor: PAVING });

  // The south tower with its wide foot, stepped shoulder and tall shaft.
  const base = plan([[435, 880], [597, 890], [588, 1003], [427, 992]]);
  mass(out, detail, 'brick', [level(base, GROUND), level(grow(base, -0.7), 20.6)], BRICK, { windows: [5, 3, 5, 3], rows: floors(0, 5), capSlot: 'base', capColor: PAVING });
  const shoulder = plan([[446, 890], [588, 898], [580, 992], [440, 984]]);
  mass(out, detail, 'brick', [level(shoulder, 20.5), level(shoulder, 32.4)], BRICK, { windows: [5, 3, 5, 3], rows: floors(5, 3) });
  const shaft = plan([[476, 891], [588, 898], [580, 992], [470, 985]]);
  mass(out, detail, 'brick', [level(shaft, 32.3), level(shaft, 37.2)], BRICK, { windows: [4, 3, 4, 0], rows: [32.9] });
  // Mirror drum with its yellow stripe, and the gray box beside it.
  drum(out, detail, 'zinc', [{ c: [536, 822], r: 5, y: GROUND }, { c: [534, 822], r: 4.8, y: 20 }, { c: [534, 822], r: [5.8, 5.4], y: 33.4, tilt: 0.6, turn: 3.4 }], STEEL, { sills: [18, 22, 26], angles: [190, 225, 260], stripe: 285 });
  const slab = plan([[480, 758], [530, 750], [556, 800], [490, 812]]);
  mass(out, detail, 'paint', [level(slab, TERRACE - 0.1), level(slab, [29, 28, 27, 29])], GRAY, { windows: [0, 2, 2, 0], rows: floors(2, 5), style: 'box' });

  // Lumps of brick and a twisted gray house over the garden.
  const house = plan([[628, 700], [690, 760], [650, 790], [588, 742]]);
  const upper = plan([[634, 694], [698, 752], [650, 800], [584, 738]]);
  mass(out, detail, 'paint', [level(house, TERRACE - 0.1), level(upper, 16)], GRAY, { windows: [2, 2, 2, 2], rows: [8.2, 12.2], style: 'box', capSlot: 'paint', capColor: SATIN });
  const twist = plan([[640, 704], [688, 742], [650, 792], [604, 746]]);
  mass(out, detail, 'paint', [level(twist, 15.9), level(grow(twist, 0.7), [25.6, 23.4, 24, 25])], SATIN, { windows: [2, 2, 2, 2], rows: [16.9, 20.6], style: 'box', capSlot: 'paint', capColor: SATIN });
  for (const [points, y] of [[[[586, 646], [650, 690], [622, 712], [572, 700]], [17, 14, 15, 18]], [[[590, 742], [640, 790], [610, 850], [572, 800]], [19, 15, 12, 17]], [[[690, 700], [730, 720], [712, 760], [676, 742]], [13, 12, 11, 13]]]) {
    const ring = plan(points);
    mass(out, detail, 'brick', [level(ring, TERRACE - 0.1), level(ring, y)], BRICK, { capSlot: 'brick', capColor: BRICK, windows: [1, 0, 1, 0], rows: [8.4] });
  }
  // The walled garden south of the towers.
  const garden = plan([[612, 892], [752, 881], [765, 1050], [625, 1060]]);
  const inner = grow(garden, -2);
  mass(out, detail, 'brick', [level(garden, GROUND), level(garden, 9)], BRICK, { cap: false, shade: 0 });
  mass(out, detail, 'brick', [level([...inner].reverse(), TERRACE - 0.6), level([...inner].reverse(), 9)], BRICK, { cap: false, shade: 0 });
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const up = ([x, z]) => [x, 9, z];
    quad(out, 'base', [up(garden[i]), up(garden[k]), up(inner[k]), up(inner[i])], PAVING);
  }
  const list = [[0, 1, 2], [0, 2, 3]].map((t) => t.map((m) => [inner[m][0], TERRACE - 0.6, inner[m][1]]));
  for (const p of list) fan(out, 'base', p, LAWN);
  const pavilion = plan([[656, 938], [702, 936], [706, 992], [660, 996]]);
  mass(out, detail, 'paint', [level(pavilion, TERRACE - 0.7), level(pavilion, 11)], SATIN);

  // The bent barrel of the auditorium, in mirror steel.
  const axis = [[892, 700], [866, 768], [842, 806], [776, 852]];
  const half = [36, 38, 42, 40];
  const m = detail.far ? 4 : detail.panes ? 12 : 7;
  const sections = axis.map(([u, v], i) => {
    const [a, b] = [axis[Math.max(0, i - 1)], axis[Math.min(axis.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    return Array.from({ length: m + 1 }, (_, k) => {
      const t = Math.PI * (1 - k / m);
      const w = Math.cos(t) * half[i] * (1 + 0.12 * Math.sin(t));
      const [x, z] = at([u + n[0] * w, v + n[1] * w]);
      return [x, TERRACE - 0.1 + 8.6 * Math.sin(t) ** 0.8, z];
    });
  });
  for (let i = 0; i + 1 < sections.length; i++)
    for (let k = 0; k < m; k++) {
      const [a, b, c, d] = [sections[i][k], sections[i][k + 1], sections[i + 1][k + 1], sections[i + 1][k]];
      const tone = tint(STEEL, 1.04 - 0.05 * ((i + k) % 2));
      tri(out, 'zinc', a, b, c, tone);
      tri(out, 'zinc', a, c, d, tone);
    }
  for (const [s, flip] of [[sections[0], false], [sections.at(-1), true]])
    for (let k = 1; k + 1 < s.length; k++) tri(out, 'glass', ...(flip ? [s[0], s[k + 1], s[k]] : [s[0], s[k], s[k + 1]]), GLASS);
}

function build(out, detail) {
  podium(out, detail);
  amphitheater(out, detail);
  gates(out, detail);
  vassar(out, detail);
  dreyfoos(out, detail);
}
const CLOSEUP = { boxes: true, panes: true };
const DISTRICT = {};
const SKYLINE = { far: true };
const make = (detail, options) =>
  layered(outward((out) => build(out, detail), options), { over: ['base', 'trim', 'glass', 'paint'] });
export const buildCloseup = make(CLOSEUP);
export const buildStreet = make(CLOSEUP);
export const buildDistrict = make(DISTRICT, { maxTriangles: 4000 });
export const buildSkyline = make(SKYLINE, { maxTriangles: 1000 });
