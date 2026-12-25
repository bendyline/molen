/**
 * Manhyia Palace Museum, the king's residence of 1925: two plastered storeys under a red gablet roof,
 * a columned porch that carries an arcaded balcony, a wide arched loggia behind it, and a one-storey
 * veranda with a roof terrace at each end. +Z faces the forecourt, +X runs to the right of the front.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.74, metallic: 0.08 },
  trim: { graph: 'wood_painted_lap', slot: 'trim', roughness: 0.78, metallic: 0 },
  window: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.08 },
};

const cream = rgb('d9d1b4');
const block = rgb('c6bd9e');
const white = rgb('e6e1cf');
const soffit = rgb('d5cfbb');
const recess = rgb('c3b994');
const red = rgb('8c2f29');
const shutter = rgb('54222a');
const slat = rgb('6f3038');
const fascia = rgb('5b3f49');
const sheet = rgb('b2525a');
const ridge = rgb('9a444c');
const gold = rgb('c39a34');
const paint = rgb('23211f');
const glass = rgb('2f3a3b');
const frame = rgb('6e706c');
const terrazzo = rgb('a59c8d');
const stair = rgb('b4ac9b');
const soil = rgb('5d6340');

const FOOT = -1.5;
const FLOOR = 0.66;
const SOFFIT = 3.74;
const BAND = [3.98, 4.28];
const PARAPET = 5.16;
const RAIL = 5.3;
const EAVE = [7.02, 7.34];
const RIDGE = 11.4;

const HALF = 8.2;
const FRONT = 5.9;
const REAR = -5.9;
const WEST = -11.9;
const EAST = 11.4;
const PORCH = { left: -3.1, right: 3.4, front: 8.5 };
const LOGGIA = { left: -2.74, right: 2.8, back: 4.3 };
const WINDOWS = [4.44, 6.46];
const LOWER = [1.76, 3.2];
const UPPER = [RAIL, 6.68];

const levels = {
  skyline: { arch: 0, slats: 0, round: 0 },
  district: { arch: 3, slats: 0, round: 5 },
  street: { arch: 8, slats: 9, round: 12 },
};

/** Louvred shutters in a shallow frame; `sill` gives the ledge under a ground-floor window. */
function shutters(out, F, u, [y0, y1], width, L, sill = false) {
  const h = width / 2;
  if (!L.round) {
    quad4(out, 'trim', F.P(u - h, y0, 0.05), F.P(u + h, y0, 0.05), F.P(u + h, y1, 0.05), F.P(u - h, y1, 0.05), shutter);
    return;
  }
  fbox(out, 'trim', F, u - h, u + h, y0, y1, 0, 0.05, shutter);
  if (sill) fbox(out, 'wall', F, u - h - 0.1, u + h + 0.1, y0 - 0.13, y0, 0, 0.12, white, { bottom: true });
  if (!L.slats) return;
  const pitch = (y1 - y0 - 0.16) / L.slats;
  for (const side of [-1, 1]) {
    const a = u + side * (h / 2) - h / 2 + 0.07;
    const b = a + h - 0.14;
    for (let i = 0; i < L.slats; i++) {
      const y = y0 + 0.08 + i * pitch;
      quad4(out, 'trim', F.P(a, y, 0.12), F.P(b, y, 0.12), F.P(b, y + pitch * 0.8, 0.07), F.P(a, y + pitch * 0.8, 0.07), slat);
    }
  }
  // Rough stone blocks over the opening and down its sides.
  if (F.stone) {
    fbox(out, 'wall', F, u - h - 0.24, u + h + 0.24, y1 + 0.09, y1 + 0.24, 0, 0.045, block, { bottom: true });
    for (let i = 0; i < 4; i++)
      for (const side of [-1, 1]) {
        const c = u + side * (h + 0.13);
        const y = y0 + 0.08 + ((y1 - y0) * i) / 4;
        fbox(out, 'wall', F, c - 0.09, c + 0.09, y, y + 0.19, 0, 0.045, block, { bottom: true });
      }
  }
}

function doorLeaf(out, F, u, y0, y1, width, L) {
  const h = width / 2;
  fbox(out, 'trim', F, u - h, u + h, y0, y1, 0, 0.06, shutter);
  if (!L.slats) return;
  for (const side of [-1, 1])
    for (const [a, b] of [
      [0.1, 0.42],
      [0.5, 0.92],
    ])
      fbox(out, 'trim', F, u + side * (h / 2) - h * 0.36, u + side * (h / 2) + h * 0.36, y0 + (y1 - y0) * a, y0 + (y1 - y0) * b, 0.06, 0.1, slat);
}

/** A parapet wall pierced by a row of small round arches; `margin` stays solid at both ends. */
function arcade(out, F, u0, u1, L, count, margin = 0.2) {
  const [y0, y1, t] = [BAND[1], PARAPET, 0.16];
  if (!L.arch) {
    fbox(out, 'wall', F, u0, u1, y0, y1, -t, 0, cream);
    return;
  }
  const face = (points) => {
    quad4(out, 'wall', ...points.map(([u, y]) => F.P(u, y, 0)), cream);
    quad4(out, 'wall', ...points.map(([u, y]) => F.P(u, y, -t)).reverse(), cream);
  };
  const pier = (a, b) => face([[a, y0], [b, y0], [b, y1], [a, y1]]);
  const cell = (u1 - u0 - 2 * margin) / count;
  const half = Math.min(0.235, cell * 0.34);
  const bottom = y0 + 0.06;
  const spring = 4.72;
  pier(u0, u0 + margin);
  pier(u1 - margin, u1);
  for (let i = 0; i < count; i++) {
    const a = u0 + margin + i * cell;
    const c = a + cell / 2;
    pier(a, c - half);
    pier(c + half, a + cell);
    face([[c - half, y0], [c + half, y0], [c + half, bottom], [c - half, bottom]]);
    const arch = Array.from({ length: L.arch + 1 }, (_, k) => {
      const angle = Math.PI * (1 - k / L.arch);
      return [c + half * Math.cos(angle), spring + half * Math.sin(angle)];
    });
    for (let k = 0; k < L.arch; k++) face([arch[k], arch[k + 1], [arch[k + 1][0], y1], [arch[k][0], y1]]);
    const path = [[c + half, bottom], ...arch.slice().reverse(), [c - half, bottom], [c + half, bottom]];
    for (let k = 0; k + 1 < path.length; k++) {
      const [p, q] = [path[k], path[k + 1]];
      quad4(out, 'wall', F.P(...q, 0), F.P(...q, -t), F.P(...p, -t), F.P(...p, 0), white);
    }
  }
}

function urn(out, x, z, L) {
  abox(out, 'trim', [x - 0.17, RAIL, z - 0.17], [x + 0.17, RAIL + 0.1, z + 0.17], red, { bottom: false });
  const y = RAIL + 0.1;
  const profile = L.slats
    ? [[y, 0.13], [y + 0.07, 0.07], [y + 0.15, 0.08], [y + 0.24, 0.16], [y + 0.42, 0.13], [y + 0.5, 0.21]]
    : [[y, 0.1], [y + 0.5, 0.19]];
  lathe(out, 'trim', [x, z], profile.map(([h, r]) => [h, r, r]), L.slats ? 10 : 5, gold);
}

function column(out, x, z, base, L, top = SOFFIT) {
  if (!L.round) {
    abox(out, 'trim', [x - 0.17, base, z - 0.17], [x + 0.17, top, z + 0.17], red, { bottom: false });
    return;
  }
  abox(out, 'trim', [x - 0.27, base, z - 0.27], [x + 0.27, base + 0.26, z + 0.27], red, { bottom: false });
  lathe(out, 'trim', [x, z], [[base + 0.26, 0.21, 0.21], [top - 0.1, 0.17, 0.17]], L.round, red, { capTop: false });
  abox(out, 'trim', [x - 0.28, top - 0.1, z - 0.28], [x + 0.28, top, z + 0.28], red);
}

/** White turned balusters between a kerb and a red handrail. */
function balustrade(out, F, u0, u1, base, L) {
  fbox(out, 'wall', F, u0, u1, base, base + 0.1, -0.09, 0.09, white);
  fbox(out, 'trim', F, u0, u1, base + 0.86, base + 0.94, -0.1, 0.1, red, { bottom: true });
  if (!L.slats) {
    fbox(out, 'wall', F, u0, u1, base + 0.1, base + 0.86, -0.04, 0.04, white);
    return;
  }
  const n = Math.max(2, Math.round((u1 - u0) / 0.24));
  for (let i = 0; i < n; i++) {
    const [x, , z] = F.P(u0 + ((i + 0.5) * (u1 - u0)) / n, 0, 0);
    lathe(out, 'wall', [x, z], [[base + 0.1, 0.05, 0.05], [base + 0.32, 0.085, 0.085], [base + 0.86, 0.045, 0.045]], 6, white, { capTop: false });
  }
}

/** The red floor band and the red coping of the parapet, along one facade. */
function bands(out, F, u0, u1) {
  fbox(out, 'trim', F, u0, u1, BAND[0], BAND[1], 0, 0.09, red, { bottom: true });
  fbox(out, 'trim', F, u0, u1, PARAPET, RAIL, 0, 0.06, red, { bottom: true });
}

const LETTERS = {
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.4, 0.78, 0.4]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  Y: [[0, 1, 0.5, 0.5], [1, 1, 0.5, 0.5], [0.5, 0.5, 0.5, 0]],
  I: [[0.5, 0, 0.5, 1]],
  P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5]],
  L: [[0, 1, 0, 0], [0, 0, 1, 0]],
  C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]],
  E: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0.5, 0.8, 0.5]],
  U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]],
  S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
};

function word(out, F, text, center, y) {
  const [w, h, pitch, s] = [0.1, 0.17, 0.145, 0.017];
  [...text].forEach((letter, i) => {
    const u = center + (i - (text.length - 1) / 2) * pitch - w / 2;
    for (const [a, b, c, d] of LETTERS[letter]) {
      const p = [u + a * w, y + b * h];
      const q = [u + c * w, y + d * h];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const e = [((q[0] - p[0]) / length) * s, ((q[1] - p[1]) / length) * s];
      const at = (r, k, m) => F.P(r[0] + k * e[0] + m * e[1], r[1] + k * e[1] - m * e[0], 0.035);
      quad4(out, 'trim', at(p, -1, 1), at(q, 1, 1), at(q, 1, -1), at(p, -1, -1), paint);
    }
  });
}

/** The front wall with the central recess: a flat-headed bay below, the wide low arch above. */
function frontWall(out, F, L) {
  const wall = (points) => fan(out, 'wall', points.map(([u, y]) => F.P(u, y)), cream);
  const { left, right, back } = LOGGIA;
  wall([[-HALF, FOOT], [left, FOOT], [left, EAVE[0] + 0.1], [-HALF, EAVE[0] + 0.1]]);
  wall([[right, FOOT], [HALF, FOOT], [HALF, EAVE[0] + 0.1], [right, EAVE[0] + 0.1]]);
  wall([[left, SOFFIT], [right, SOFFIT], [right, BAND[1]], [left, BAND[1]]]);
  const [spring, crown] = [6.12, 6.68];
  const c = (left + right) / 2;
  const half = (right - left) / 2;
  const n = L.arch ? L.arch * 2 : 4;
  const arch = Array.from({ length: n + 1 }, (_, k) => {
    const angle = Math.PI * (1 - k / n);
    return [c + half * Math.cos(angle), spring + (crown - spring) * Math.sin(angle) ** 0.8];
  });
  arch[0] = [left, spring];
  arch[n] = [right, spring];
  const depth = back - FRONT;
  for (let k = 0; k < n; k++) {
    const [p, q] = [arch[k], arch[k + 1]];
    wall([p, q, [q[0], EAVE[0] + 0.1], [p[0], EAVE[0] + 0.1]]);
    quad4(out, 'wall', F.P(...p, 0), F.P(...p, depth), F.P(...q, depth), F.P(...q, 0), recess);
  }
  // Inside of both recesses.
  const room = (y0, y1, floor) => {
    quad4(out, 'wall', F.P(left, y0, 0), F.P(left, y0, depth), F.P(left, y1, depth), F.P(left, y1, 0), recess);
    quad4(out, 'wall', F.P(right, y0, depth), F.P(right, y0, 0), F.P(right, y1, 0), F.P(right, y1, depth), recess);
    quad4(out, 'ground', F.P(left, floor, 0), F.P(right, floor, 0), F.P(right, floor, depth), F.P(left, floor, depth), terrazzo);
  };
  room(FLOOR, SOFFIT, FLOOR);
  quad4(out, 'wall', F.P(left, SOFFIT, depth), F.P(right, SOFFIT, depth), F.P(right, SOFFIT, 0), F.P(left, SOFFIT, 0), soffit);
  room(BAND[1], spring, BAND[1]);
  const B = facade([0, back], [1, 0]);
  fan(out, 'wall', [[left, FLOOR], [right, FLOOR], [right, SOFFIT], [left, SOFFIT]].map((p) => B.P(...p)), recess);
  fan(out, 'wall', [[left, BAND[1]], [right, BAND[1]], ...arch.slice().reverse()].map((p) => B.P(...p)), recess);
  doorLeaf(out, B, c, FLOOR, 3.06, 1.66, L);
  doorLeaf(out, B, c, BAND[1], 6.2, 1.46, L);
  for (const side of [-1, 1]) {
    shutters(out, B, c + side * 2.05, LOWER, 1.02, L, true);
    shutters(out, B, c + side * 1.72, [4.95, 6.4], 1.02, L);
  }
}

function mainHouse(out, L) {
  const front = { ...facade([0, FRONT], [1, 0]), stone: true };
  const rear = facade([0, REAR], [-1, 0]);
  const west = { ...facade([-HALF, 0], [0, 1]), stone: true };
  const east = { ...facade([HALF, 0], [0, -1]), stone: true };
  const top = EAVE[0] + 0.1;
  frontWall(out, front, L);
  for (const [F, half] of [
    [rear, HALF],
    [west, FRONT],
    [east, FRONT],
  ])
    fan(out, 'wall', [[-half, FOOT], [half, FOOT], [half, top], [-half, top]].map((p) => F.P(...p)), cream);
  for (const side of [-1, 1])
    for (const w of WINDOWS) {
      shutters(out, front, side * w, LOWER, 1.08, L, true);
      shutters(out, front, side * w, UPPER, 1.08, L);
    }
  for (const u of [-6.3, -3.2, 3.2, 6.3]) {
    shutters(out, rear, u, LOWER, 1.08, L, true);
    shutters(out, rear, u, UPPER, 1.08, L);
  }
  shutters(out, rear, 0, UPPER, 1.08, L);
  doorLeaf(out, rear, 0, FLOOR, 3.0, 1.4, L);
  if (L.round) abox(out, 'ground', [-1.3, FOOT, REAR - 1.1], [1.3, FLOOR - 0.03, REAR], stair, { bottom: false });
  for (const F of [west, east])
    for (const u of [-3.4, 0, 3.4]) {
      if (u) shutters(out, F, u, UPPER, 1.08, L);
      if (u) shutters(out, F, u, LOWER, 1.08, L);
      else doorLeaf(out, F, u, FLOOR, 2.95, 1.2, L);
    }
  if (!L.round) return;
  fbox(out, 'trim', rear, -HALF, HALF, BAND[0], BAND[1], 0, 0.09, red, { bottom: true });
  // The bands of porch and verandas run on across the front wall.
  bands(out, front, -HALF, PORCH.left);
  bands(out, front, PORCH.right, HALF);
  if (!L.slats) return;
  // Stone quoins on the two front corners.
  for (const side of [-1, 1])
    for (const [y0, y1] of [
      [0.75, 3.7],
      [5.42, 6.9],
    ])
      for (let y = y0, i = 0; y + 0.24 < y1; y += 0.33, i++) {
        const w = i % 2 ? 0.5 : 0.34;
        const [a, b] = side < 0 ? [-HALF, -HALF + w] : [HALF - w, HALF];
        fbox(out, 'wall', front, a, b, y, y + 0.24, 0, 0.045, block, { bottom: true });
      }
}

/** Hipped lower slopes with an upright gablet at each end of the ridge. */
function roof(out, L) {
  const [ex, ez] = [HALF + 0.85, FRONT + 0.85];
  const y0 = EAVE[1];
  const gx = 6.1;
  const yb = 9.75;
  const zb = ez * (1 - (yb - y0) / (RIDGE - y0));
  for (const s of [-1, 1]) {
    const P = (x, y, z) => [s * x, y, s * z];
    quad4(out, 'roof', P(-ex, y0, ez), P(ex, y0, ez), P(gx, yb, zb), P(-gx, yb, zb), sheet);
    quad4(out, 'roof', P(-gx, yb, zb), P(gx, yb, zb), P(gx, RIDGE, 0), P(-gx, RIDGE, 0), sheet);
    quad4(out, 'roof', P(ex, y0, ez), P(ex, y0, -ez), P(gx, yb, -zb), P(gx, yb, zb), sheet);
    tri(out, 'wall', P(gx, yb, zb), P(gx, yb, -zb), P(gx, RIDGE, 0), fascia);
    // Fascia board and boarded eaves.
    const front = facade([0, s * ez], [s, 0]);
    const side = facade([s * ex, 0], [0, -s]);
    quad4(out, 'trim', front.P(-ex, EAVE[0]), front.P(ex, EAVE[0]), front.P(ex, y0), front.P(-ex, y0), fascia);
    quad4(out, 'trim', side.P(-ez, EAVE[0]), side.P(ez, EAVE[0]), side.P(ez, y0), side.P(-ez, y0), fascia);
    const y = EAVE[0];
    quad4(out, 'wall', P(-ex, y, ez), P(-HALF, y, FRONT), P(HALF, y, FRONT), P(ex, y, ez), soffit);
    quad4(out, 'wall', P(ex, y, ez), P(HALF, y, FRONT), P(HALF, y, -FRONT), P(ex, y, -ez), soffit);
  }
  if (L.round) abox(out, 'roof', [-gx - 0.12, RIDGE - 0.05, -0.16], [gx + 0.12, RIDGE + 0.07, 0.16], ridge);
}

function porch(out, L) {
  const { left, right, front: z1 } = PORCH;
  const front = facade([0, z1], [1, 0]);
  const west = facade([left, FRONT], [0, 1]);
  const east = facade([right, z1], [0, -1]);
  const depth = z1 - FRONT;
  // Floor and three broad steps that turn round both sides.
  for (let i = 0; i < 4; i++) {
    const g = 0.36 * i;
    abox(out, 'ground', [left - 0.12 - g, FOOT, FRONT - 0.02], [right + 0.12 + g, FLOOR - 0.16 * i, z1 + 0.12 + g], i ? stair : terrazzo, { bottom: false });
  }
  // Beam with the name, floor band, balcony deck and arcaded parapet.
  abox(out, 'wall', [left, SOFFIT, FRONT], [right, BAND[1], z1], cream);
  for (const [F, u0, u1] of [
    [front, left - 0.09, right + 0.09],
    [west, 0, depth],
    [east, 0, depth],
  ])
    bands(out, F, u0, u1);
  arcade(out, front, left, right, L, 9);
  arcade(out, west, 0, depth, L, 3);
  arcade(out, east, 0, depth, L, 3);
  // The coping also covers the thickness of the parapet.
  abox(out, 'trim', [left, PARAPET, z1 - 0.2], [right, RAIL, z1], red);
  for (const [a, b] of [
    [left, left + 0.2],
    [right - 0.2, right],
  ])
    abox(out, 'trim', [a, PARAPET, FRONT], [b, RAIL, z1 - 0.2], red);
  const c = (left + right) / 2;
  const zc = z1 - 0.32;
  for (const x of [left + 0.3, c - 1.57, c + 1.57, right - 0.3]) column(out, x, zc, FLOOR, L);
  for (const x of [left + 0.3, right - 0.3]) column(out, x, FRONT + 0.36, FLOOR, L);
  if (!L.round) return;
  const F = facade([0, zc], [1, 0]);
  balustrade(out, F, left + 0.58, c - 1.85, FLOOR, L);
  balustrade(out, F, c + 1.85, right - 0.58, FLOOR, L);
  for (const x of [left + 0.3, right - 0.3])
    balustrade(out, facade([x, FRONT + 0.64], [0, 1]), 0, zc - FRONT - 0.92, FLOOR, L);
  for (const x of [left + 0.12, right - 0.12]) urn(out, x, z1 - 0.12, L);
  if (!L.slats) return;
  word(out, front, 'MANHYIA', c - 1.72, 3.78);
  word(out, front, 'PALACE', c + 0.1, 3.78);
  word(out, front, 'MUSEUM', c + 1.78, 3.78);
}

/** A one-storey side veranda with a roof terrace: open on the left, glazed on the right. */
function veranda(out, side, L) {
  const outer = side < 0 ? WEST : EAST;
  const [x0, x1] = side < 0 ? [outer, -HALF] : [HALF, outer];
  const width = x1 - x0;
  const length = FRONT - REAR;
  const front = facade([x0, FRONT], [1, 0]);
  const flank = side < 0 ? facade([x0, REAR], [0, 1]) : facade([x1, FRONT], [0, -1]);
  const rear = facade([x1, REAR], [-1, 0]);
  abox(out, 'ground', [x0, FOOT, REAR], [x1, FLOOR, FRONT], stair, { bottom: false });
  abox(out, 'wall', [x0, SOFFIT, REAR], [x1, BAND[1], FRONT], cream);
  bands(out, front, side < 0 ? -0.09 : 0, side < 0 ? width : width + 0.09);
  bands(out, flank, 0, length);
  arcade(out, front, 0, width, L, side < 0 ? 5 : 4);
  arcade(out, flank, 0, length, L, L.slats ? 14 : 7);
  fbox(out, 'wall', rear, 0, width, BAND[1], PARAPET, -0.16, 0, cream);
  const edge = side < 0 ? [outer, outer + 0.2] : [outer - 0.2, outer];
  abox(out, 'trim', [x0, PARAPET, FRONT - 0.2], [x1, RAIL, FRONT], red);
  abox(out, 'trim', [edge[0], PARAPET, REAR], [edge[1], RAIL, FRONT - 0.2], red);
  // The rear end is closed by a wall.
  abox(out, 'wall', [x0, FLOOR, REAR], [x1, SOFFIT, REAR + 0.24], cream, { bottom: false });
  const xc = outer - side * 0.3;
  if (side < 0) {
    for (const z of [FRONT - 0.3, 1.2, -3.4]) column(out, xc, z, FLOOR, L);
    if (L.round) {
      balustrade(out, facade([0, FRONT - 0.3], [1, 0]), xc + 0.28, -HALF, FLOOR, L);
      for (const [a, b] of [
        [1.48, FRONT - 0.58],
        [-3.12, 0.92],
      ])
        balustrade(out, facade([xc, 0], [0, 1]), a, b, FLOOR, L);
    }
  } else {
    column(out, xc, FRONT - 0.3, FLOOR, L);
    glazing(out, facade([HALF, FRONT - 0.12], [1, 0]), 0.62, width - 0.62, L, 2);
    glazing(out, facade([outer - 0.12, FRONT - 0.6], [0, -1]), 0, length - 0.84, L, 7);
    fbox(out, 'wall', front, 0, 0.62, FLOOR, SOFFIT, -0.3, 0, cream);
  }
  if (L.round) urn(out, outer - side * 0.12, FRONT - 0.12, L);
}

/** Aluminium-framed glass on a low plastered wall. */
function glazing(out, F, u0, u1, L, bays) {
  const sill = FLOOR + 0.55;
  fbox(out, 'wall', F, u0, u1, FLOOR, sill, -0.12, 0, cream);
  quad4(out, 'window', F.P(u0, sill, -0.08), F.P(u1, sill, -0.08), F.P(u1, SOFFIT, -0.08), F.P(u0, SOFFIT, -0.08), glass);
  if (!L.round) return;
  for (let i = 0; i <= bays; i++) {
    const u = u0 + ((u1 - u0) * i) / bays;
    const a = Math.min(Math.max(u - 0.035, u0), u1 - 0.07);
    fbox(out, 'trim', F, a, a + 0.07, sill, SOFFIT, -0.08, -0.02, frame);
  }
  fbox(out, 'trim', F, u0, u1, 2.72, 2.8, -0.08, -0.03, frame);
}

function planters(out, L) {
  if (!L.round) return;
  for (const [x0, x1] of [
    [WEST - 0.1, PORCH.left - 1.5],
    [PORCH.right + 1.5, EAST],
  ]) {
    const z1 = FRONT + 1.5;
    abox(out, 'wall', [x0, FOOT, FRONT], [x1, 0.34, z1], cream, { bottom: false });
    abox(out, 'trim', [x0 - 0.03, 0.34, z1 - 0.16], [x1 + 0.03, 0.42, z1 + 0.03], red);
    quad4(out, 'ground', [x0, 0.38, z1 - 0.16], [x1, 0.38, z1 - 0.16], [x1, 0.38, FRONT], [x0, 0.38, FRONT], soil);
  }
}

function build(out, tier) {
  const L = levels[tier];
  mainHouse(out, L);
  roof(out, L);
  porch(out, L);
  for (const side of [-1, 1]) veranda(out, side, L);
  planters(out, L);
}
export const buildMaster = (out) => build(out, 'street');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
