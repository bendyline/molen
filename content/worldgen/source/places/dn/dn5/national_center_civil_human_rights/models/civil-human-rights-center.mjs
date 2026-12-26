/**
 * Two curved walls of ivory, salmon and tan panels lean toward each other and hold a tall glass
 * front between their ends; planted roof between them. A low copper wing of 2025 curves around the
 * foot of the east wall. The ground falls from the upper plaza (height 0) to the lower street on
 * the far side. +Z faces the upper plaza, +X east.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.72, metallic: 0.12 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  planting: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.1 },
};

const tans = ['d6bf9f', 'bf9474', 'cba98a', 'b18664', 'dccbb0', 'c49b80', 'b98f6f'].map(rgb);
const copper = ['b5652f', 'c0723c', 'a65a2b', 'bb6b36', 'ab6030'].map(rgb);
const bronze = rgb('9a6c45');
const slotDark = rgb('2f2b28');
const panes = ['4d6866', '56716e', '466060', '5d7a75'].map(rgb);
const low = ['3f5552', '48605b', '394d4b'].map(rgb);
const frame = rgb('77807d');
const louvre = rgb('b0b3ad');
const amber = ['e0b13f', 'd29f34', 'e9c15a'].map(rgb);
const paving = rgb('c5c2b8');
const gravel = rgb('b3ad9d');
const green = rgb('6f7d4c');

const heading = -0.189;
const top = 10.9; // glass and roof
const street = -7.6; // doors of the lower level
const foot = -9;
const lean = 2.4; // how far the head of a wall stands inward of its foot at the plaza
const wallDepth = 1.15;
const set = 1.7; // glass behind the wall ends

/** Mapped outline (meters east, north of the anchor) turned into the model frame. */
const local = ([e, n]) => [
  e * Math.cos(heading) + n * Math.sin(heading),
  e * Math.sin(heading) - n * Math.cos(heading),
];
const west = [
  [-24.2, -15], [-22.8, -8], [-20.7, -3], [-17.8, 2.6], [-13.5, 7.5],
  [-7.3, 11.2], [-3.7, 12.6], [0.8, 14.3], [3.7, 15.2], [11.9, 17.5],
].map(local);
const east = [
  [-5.4, -18.6], [4, -15.6], [9.5, -13], [14.5, -9.3], [18.6, -4.6], [24.7, 6.9],
].map(local);

/** Smooth curve through the mapped corners, read by length. */
function curve(points) {
  const P = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const fine = [];
  for (let i = 0; i + 1 < points.length; i++)
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      fine.push(
        [0, 1].map(
          (m) =>
            0.5 *
            (2 * b[m] +
              (c[m] - a[m]) * t +
              (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t +
              (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t),
        ),
      );
    }
  fine.push(points.at(-1));
  const sums = [0];
  for (let i = 1; i < fine.length; i++)
    sums.push(sums[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const length = sums.at(-1);
  const at = (u) => {
    let i = 1;
    while (i < sums.length - 1 && sums[i] < u) i++;
    const t = (u - sums[i - 1]) / (sums[i] - sums[i - 1]);
    return [0, 1].map((m) => fine[i - 1][m] + (fine[i][m] - fine[i - 1][m]) * t);
  };
  return { length, at };
}

/** One leaning wall. `side` is -1 for the west wall, 1 for the east wall. */
function wall(side) {
  const { length, at } = curve(side < 0 ? west : east);
  const inward = (u) => {
    const [a, b] = [at(Math.max(0, u - 0.6)), at(Math.min(length, u + 0.6))];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(-side * -(b[1] - a[1])) / d, (-side * (b[0] - a[0])) / d];
  };
  const shift = (y) => -side * lean * ((y - 1.5) / top);
  /** Point u along the wall at height y, `inset` meters behind the outer face. */
  const P = (u, y, inset = 0) => {
    const [x, z] = at(u);
    const n = inset ? inward(u) : [0, 0];
    return [x + shift(y) + n[0] * inset, y, z + n[1] * inset];
  };
  /** Parapet: highest at the plaza end. */
  const crown = (u) => (side < 0 ? 11.45 + 0.65 * Math.max(0, 1 - u / 9) : 11.35 - 0.2 * (u / length));
  return { side, length, P, crown };
}
const walls = [wall(-1), wall(1)];

const courses = [foot, -6.6, -4.4, -2.2, 0, 2.6, 4.4, 6.1, 7.7, 9.4];
/** Window slots [course, meters along the wall, width]; those of the east wall are observed. */
const slots = {
  1: [
    [8, 3.2, 0.34], [8, 4.5, 0.34], [8, 5.4, 0.34], [8, 6.3, 0.34],
    [7, 2.7, 0.62], [7, 4.4, 0.34], [7, 5.4, 0.34], [7, 6.3, 0.34],
    [7, 9.4, 0.34], [7, 10.2, 0.34], [7, 11, 0.34], [7, 11.9, 0.34], [5, 15.1, 0.34], [5, 16, 0.34],
    [5, 20.7, 0.34], [5, 21.8, 0.34], [6, 23, 0.5], [6, 24.1, 0.34], [6, 27.6, 0.34], [6, 28.9, 0.34],
    [6, 29.9, 0.34], [5, 28.2, 0.5], [5, 29.4, 0.34], [8, 31.7, 0.6], [7, 31.7, 0.6], [8, 33.2, 0.5],
    [7, 33.2, 0.5], [8, 35, 0.5], [7, 35, 0.5], [6, 32.3, 0.5], [6, 33.9, 0.5], [6, 36.4, 0.6],
    [5, 36.4, 0.6], [6, 39.7, 0.4],
  ],
  '-1': [
    [7, 13, 0.34], [7, 14, 0.34], [6, 14.5, 0.34], [8, 22, 0.34], [8, 23, 0.34], [8, 24, 0.34],
    [5, 28.5, 0.34], [5, 29.5, 0.34], [7, 34, 0.34], [7, 35, 0.34],
  ],
};
/** The low corner window in the foot of the east wall. */
const corner = [2.4, 8.6];

function panels(out, { side, length, P, crown }, o) {
  const columns = Math.round(length / o.panel);
  const lines = o.courses ?? courses;
  const stops = new Set(Array.from({ length: columns + 1 }, (_, i) => (length * i) / columns));
  if (side > 0 && o.corner) for (const u of corner) stops.add(u);
  const cuts = [...stops].sort((a, b) => a - b).filter((u, i, all) => !i || u - all[i - 1] > 0.12);
  const face = (y0, y1, a, b, inset, slot, color) => {
    const h = (y, u) => (y === null ? crown(u) : y);
    quad4(out, slot, P(a, y0, inset), P(b, y0, inset), P(b, h(y1, b), inset), P(a, h(y1, a), inset), color);
  };
  for (let row = 0; row < lines.length; row++) {
    const y0 = lines[row];
    const y1 = lines[row + 1] ?? null;
    const mine = o.slots ? slots[side].filter(([c]) => lines.length === courses.length && c === row) : [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [a, b] = [cuts[i], cuts[i + 1]];
      const middle = (a + b) / 2;
      if (side > 0 && o.corner && y0 === 0 && middle > corner[0] && middle < corner[1]) continue;
      const pick = i * 5 + row * 3 + ((i * i) % 3) + (i % 4) * row;
      const calm = o.far ? tans.slice(1, 3) : tans; // big far panels stay close in tone
      const color = side > 0 && y0 < 0 ? copper[pick % copper.length] : calm[pick % calm.length];
      const slot = mine.find(([, u]) => u >= a && u < b);
      if (!slot) {
        face(y0, y1, a, b, 0, 'panel', color);
        continue;
      }
      const w0 = Math.max(a + 0.04, Math.min(slot[1], b - slot[2] - 0.04));
      const w1 = Math.min(b - 0.04, w0 + slot[2]);
      const s1 = y1 ?? top - 0.3;
      if (y1 === null) face(s1, null, a, b, 0, 'panel', color);
      face(y0, s1, a, w0, 0, 'panel', color);
      face(y0, s1, w1, b, 0, 'panel', color);
      face(y0, s1, w0, w1, 0.32, 'glass', slotDark);
      quad4(out, 'trim', P(w0, y0), P(w0, y0, 0.32), P(w0, s1, 0.32), P(w0, s1), bronze);
      quad4(out, 'trim', P(w1, y0, 0.32), P(w1, y0), P(w1, s1), P(w1, s1, 0.32), bronze);
      quad4(out, 'trim', P(w0, y0), P(w1, y0), P(w1, y0, 0.32), P(w0, y0, 0.32), bronze);
      quad4(out, 'trim', P(w0, s1), P(w1, s1), P(w1, s1, 0.32), P(w0, s1, 0.32), bronze);
    }
  }
  // Cap, inner face of the parapet, and the two leaning ends with their return behind the glass line.
  const n = o.cap;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(length * i) / n, (length * (i + 1)) / n];
    quad4(out, 'trim', P(a, crown(a)), P(b, crown(b)), P(b, crown(b), wallDepth), P(a, crown(a), wallDepth), bronze);
    quad4(
      out, 'trim', P(a, top - 0.1, wallDepth), P(b, top - 0.1, wallDepth),
      P(b, crown(b), wallDepth), P(a, crown(a), wallDepth), bronze,
    );
  }
  for (const [end, back] of [[0, 7], [length, length - 9]]) {
    const ys = [foot, 0, top];
    for (let j = 0; j < ys.length; j++) {
      const y0 = ys[j];
      const y1 = ys[j + 1] ?? crown(end);
      if (y1 - y0 < 0.05) continue;
      quad4(out, 'trim', P(end, y0), P(end, y0, wallDepth), P(end, y1, wallDepth), P(end, y1), bronze);
      if (j === ys.length - 1) continue;
      for (let k = 0; k < 3; k++) {
        const [a, b] = [0, 1].map((m) => end + ((back - end) * (k + m)) / 3);
        quad4(out, 'trim', P(a, y0, wallDepth), P(b, y0, wallDepth), P(b, y1, wallDepth), P(a, y1, wallDepth), bronze);
      }
    }
  }
}

/** The glazed corner in the foot of the east wall: amber panels behind panes, set back. */
function cornerWindow(out, { P }) {
  const [a, b] = corner;
  const y1 = 2.6;
  const depth = 1.5;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const [u, v] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
    const inset = (w) => depth - 0.9 * ((w - a) / (b - a));
    const look = i ? amber[i % 3] : low[1];
    quad4(out, 'glass', P(u, 0, inset(u)), P(v, 0, inset(v)), P(v, y1, inset(v)), P(u, y1, inset(u)), look);
    for (const y of [1.75, 0.02])
      quad4(
        out, 'trim', P(u, y, inset(u) - 0.05), P(v, y, inset(v) - 0.05),
        P(v, y + 0.09, inset(v) - 0.05), P(u, y + 0.09, inset(u) - 0.05), frame,
      );
    quad4(
      out, 'trim', P(u, 0, inset(u) - 0.05), P(u + 0.08, 0, inset(u) - 0.05),
      P(u + 0.08, y1, inset(u) - 0.05), P(u, y1, inset(u) - 0.05), frame,
    );
    quad4(out, 'trim', P(u, y1), P(v, y1), P(v, y1, inset(v)), P(u, y1, inset(u)), bronze);
    quad4(out, 'slab', P(u, 0), P(v, 0), P(v, 0, inset(v)), P(u, 0, inset(u)), paving);
  }
  quad4(out, 'trim', P(a, 0), P(a, 0, depth), P(a, y1, depth), P(a, y1), bronze);
  quad4(out, 'trim', P(b, 0), P(b, 0, depth), P(b, y1, depth), P(b, y1), bronze);
}

/** Keeps the part of a convex (u, y) polygon right of a leaning line (sign 1) or left of it (-1). */
function clip(polygon, [u0, y0], [u1, y1], sign) {
  const d = ([u, y]) => sign * (u - (u0 + ((u1 - u0) * (y - y0)) / (y1 - y0)));
  const kept = [];
  for (let i = 0; i < polygon.length; i++) {
    const [p, q] = [polygon[i], polygon[(i + 1) % polygon.length]];
    const [a, b] = [d(p), d(q)];
    if (a >= 0) kept.push(p);
    if (a >= 0 !== b >= 0) kept.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
  }
  return kept.filter((p, i) => {
    const q = kept[(i + 1) % kept.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02;
  });
}

/** Where the glass plane of frame F meets the middle of a wall at height y, as meters along F. */
function meets(F, w, y) {
  let last;
  for (let k = 0; k <= 120; k++) {
    const u = k * 0.1;
    const p = w.P(u, y, wallDepth * 0.6);
    const [x, z] = [p[0] - F.origin[0], p[2] - F.origin[1]];
    const out = x * F.normal[0] + z * F.normal[1];
    const along = x * F.along[0] + z * F.along[1];
    if (last && last[0] > 0 !== out > 0)
      return last[1] + ((along - last[1]) * last[0]) / (last[0] - out);
    last = [out, along];
  }
  return last[1];
}

const areaOf = (p) =>
  Math.abs(p.reduce((s, [u, y], i) => s + u * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;

/** Plaza front: one vertical plane that runs on behind the east wall. */
function flat(left, right, ground) {
  const [a, b] = [left, right].map((w) => w.P(0, top / 2));
  const F0 = wallFace([a[0], a[2]], [b[0], b[2]]);
  const o0 = F0.P(0, 0, -set);
  const F = { ...F0, origin: [o0[0], o0[2]], P: (u, y, d = 0) => F0.P(u, y, d - set) };
  const ends = (w) => [ground, top].map((y) => [meets(F, w, y), y]);
  return { F, L: ends(left), R: ends(right) };
}

/** Street front: the walls lean across it, so the glass turns a little with height between them. */
function turned(left, right, ground) {
  const at = (y) => {
    // The glass stands deep behind the end of the west wall.
    const [a, b] = [left, right].map((w) => w.P(w.length - (w.side < 0 ? 7 : set), y, wallDepth * 0.6));
    const face = wallFace([a[0], a[2]], [b[0], b[2]]);
    return { half: face.length / 2, P: (u, d) => face.P(u + face.length / 2, y, d) };
  };
  const ends = (sign) => [ground, top].map((y) => [sign * at(y).half, y]);
  return { F: { P: (u, y, d = 0) => at(y).P(u, d) }, L: ends(-1), R: ends(1) };
}

function glassFront(out, plaza, o) {
  const [left, right] = plaza ? walls : [walls[1], walls[0]];
  const ground = plaza ? -1.5 : foot;
  const { F, L, R } = plaza ? flat(left, right, ground) : turned(left, right, ground);
  const edge = ([p, q], y) => p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]);
  const inside = (polygon) => clip(clip(polygon, ...L, 1), ...R, -1);
  const field = (u0, u1, y0, y1, color, d = 0) => {
    const p = inside([[u0, y0], [u1, y0], [u1, y1], [u0, y1]]);
    if (p.length > 2 && areaOf(p) > 0.01) fan(out, 'glass', p.map(([u, y]) => F.P(u, y, d)), color);
  };
  const start = L[0][0];
  const width = R[0][0] - start;
  const n = o.panes;
  const step = width / n;
  const plain = plaza ? 4.1 : street + 4.2; // plain panes below, sun louvres above
  const door = plaza ? [width - 6.6, width - 1.4] : [width * 0.42, width * 0.42 + 4.5];
  const doorTop = plain;
  const doorFoot = plaza ? 0 : street;
  const U = (u) => start + u;
  const rows = o.far ? [ground, plain, top] : plaza
    ? [ground, 0, 2.6, plain, 6.4, 8.7, top]
    : [ground, street, plain, 0.2, 2.6, 4.1, 6.4, 8.7, top];
  const recess = o.doors ? 1.6 : 0;
  const [d0, d1] = [Math.round(door[0] / step), Math.round(door[1] / step)];
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < n; i++) {
      if (recess && i >= d0 && i < d1 && rows[j] >= doorFoot - 0.01 && rows[j + 1] <= doorTop + 0.01) continue;
      const set0 = rows[j] >= plain ? panes : low;
      field(U(i * step), U((i + 1) * step), rows[j], rows[j + 1], set0[(i * 3 + j * 2 + ((i * j) % 2)) % set0.length]);
    }
  if (recess) {
    const [u0, u1] = [U(d0 * step), U(d1 * step)];
    for (let i = d0; i < d1; i++)
      fan(
        out, 'glass',
        [[i, doorFoot], [i + 1, doorFoot], [i + 1, doorTop], [i, doorTop]].map(([k, y]) => F.P(U(k * step), y, -recess)),
        low[i % 3],
      );
    quad4(out, 'glass', F.P(u0, doorFoot), F.P(u0, doorFoot, -recess), F.P(u0, doorTop, -recess), F.P(u0, doorTop), low[2]);
    quad4(out, 'glass', F.P(u1, doorFoot), F.P(u1, doorFoot, -recess), F.P(u1, doorTop, -recess), F.P(u1, doorTop), low[2]);
    quad4(out, 'trim', F.P(u0, doorTop), F.P(u1, doorTop), F.P(u1, doorTop, -recess), F.P(u0, doorTop, -recess), frame);
    quad4(out, 'slab', F.P(u0, doorFoot), F.P(u1, doorFoot), F.P(u1, doorFoot, -recess), F.P(u0, doorFoot, -recess), paving);
    for (let k = 0; k <= 4; k++) {
      const u = u0 + 0.8 + (k * (u1 - u0 - 1.6)) / 4;
      fbox(out, 'trim', F, u - 0.05, u + 0.05, doorFoot, doorFoot + 2.6, -recess, -recess + 0.09, frame);
    }
    fbox(out, 'trim', F, u0 + 0.75, u1 - 0.75, doorFoot + 2.55, doorFoot + 2.7, -recess, -recess + 0.12, frame);
  }
  if (o.mullions)
    for (let i = 1; i < n; i++) {
      const u = U(i * step);
      const hidden = recess && i > d0 && i < d1;
      const y0 = hidden ? doorTop : ground;
      // The mullion stops where the leaning wall crosses it.
      const reach = (E, sign) => {
        const slope = (E[1][0] - E[0][0]) / (E[1][1] - E[0][1]);
        return sign * (u - E[1][0]) >= 0 ? top : Math.min(top, E[0][1] + (u - E[0][0]) / slope);
      };
      const y1 = Math.min(reach(L, 1), reach(R, -1));
      if (y1 - y0 > 0.5) fbox(out, 'trim', F, u - 0.035, u + 0.035, y0, y1, 0, 0.07, frame);
    }
  if (o.louvres) {
    for (let y = plain + 0.7; y < top - 0.25; y += o.louvres) {
      const [u0, u1] = [edge(L, y), edge(R, y)];
      fbox(out, 'trim', F, u0, u1, y, y + 0.09, 0.12, 0.5, louvre, { bottom: true });
    }
    for (const y of plaza ? [2.55, 4.05] : [plain - 0.05])
      fbox(out, 'trim', F, edge(L, y), edge(R, y), y, y + 0.12, 0, 0.1, frame);
  }
  fbox(out, 'trim', F, edge(L, top), edge(R, top), top - 0.18, top + 0.2, -0.3, 0.55, bronze, { bottom: true });
}

function roof(out, o) {
  const [w, e] = walls;
  const line = ({ P }, from, to, inset, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const p = P(from + ((to - from) * i) / n, top, inset);
      return [p[0], p[2]];
    });
  const ring = (inset, end) => [
    ...line(w, end, w.length - end, inset, o.ring),
    ...line(e, e.length - end, end + 2.5, inset, o.ring),
  ];
  extrude(out, 'slab', ring(wallDepth - 0.05, 1.8), top - 0.35, top, gravel);
  extrude(out, 'planting', ring(wallDepth + 1.1, 4), top, top + 0.16, green);
}

/** East wing: [inner x, z of the floor, outer x, z of the wall, parapet, floor], from the plaza down. */
const wing = [
  [2, -13, 6, -21.6, 0.02, 0], [6, -11.6, 13, -21.9, 0.05, 0], [10, -9.3, 19.8, -22, 0.9, 0],
  [12.8, -7.6, 25, -21.6, 0.9, 0],
  [14.8, -5.6, 28.6, -19.8, 0.9, 0], [16.6, -3.4, 30.8, -16, 0.9, 0], [18, -1.4, 31.5, -11.5, 0.75, 0],
  [19.4, 1.4, 31.7, -7.5, -0.1, -1.2], [20.8, 4.2, 31.9, -3.5, -1.5, -3.1],
  [22, 6.2, 32.3, 1.5, -3.5, -5.4], [22.8, 8, 33, 7.2, -5.6, -7.6],
].map(([a, b, c, d, high, floor]) => [...local([a, b]), ...local([c, d]), high, floor]);

/** Low wing of 2025: a copper wall that sinks toward the street, a terrace and stairs behind it. */
function eastWing(out, o) {
  const n = o.wing;
  const last = wing.length - 1;
  const at = (t) => {
    const i = Math.min(last - 1, Math.floor(t));
    const f = t - i;
    const P = (k) => wing[Math.max(0, Math.min(last, k))];
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    return b.map((v, k) =>
      k > 3
        ? v + (c[k] - v) * f
        : 0.5 * (2 * v + (c[k] - a[k]) * f + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * f * f +
            (3 * v - a[k] - 3 * c[k] + d[k]) * f * f * f),
    );
  };
  const S = Array.from({ length: n + 1 }, (_, i) => at((last * i) / n));
  const outer = (p, q, y, d) => {
    // p and q are neighbors on the wall; d meters out from it.
    const len = Math.hypot(q[2] - p[2], q[3] - p[3]);
    const [nx, nz] = [-(q[3] - p[3]) / len, (q[2] - p[2]) / len];
    return (r) => [r[2] + nx * d, y(r), r[3] + nz * d];
  };
  const bands = [foot, -5.4, -3.1, -1.1, 0.95];
  for (let i = 0; i < n; i++) {
    const [p, q] = [S[i], S[i + 1]];
    for (let j = 0; j + 1 < bands.length; j++) {
      const y = (v) => (r) => Math.min(v, r[4]);
      if (bands[j] >= Math.max(p[4], q[4]) - 0.05) continue;
      const slot = o.slots && j > 0 && j < 3 && i / n > 0.4 && i / n < 0.5 && i % 2 === 0;
      const color = slot ? slotDark : copper[(i * 3 + j * 2 + ((i * j) % 2)) % copper.length];
      const face = (d, tint) => {
        const lo = outer(p, q, y(bands[j]), d);
        const hi = outer(p, q, y(bands[j + 1]), d);
        if (Math.min(p[4], q[4]) <= bands[j] + 0.02) {
          const [a, b] = p[4] > q[4] ? [p, q] : [q, p];
          fan(out, 'panel', [lo(a), lo(b), hi(a)], tint);
        } else quad4(out, slot ? 'glass' : 'panel', lo(p), lo(q), hi(q), hi(p), tint);
        return [lo, hi];
      };
      const [lo, hi] = face(0, color);
      // Every other panel of the street half stands out from the wall.
      if (!o.ribs || i < n * 0.5 || (i * 3 + j) % 4 > 1 || Math.min(p[4], q[4]) < bands[j] + 0.3) continue;
      const [near, far] = face(0.2, copper[(i + j) % copper.length]);
      for (const r of [p, q]) quad4(out, 'panel', lo(r), near(r), far(r), hi(r), copper[2]);
      quad4(out, 'panel', hi(p), hi(q), far(q), far(p), copper[1]);
      quad4(out, 'panel', lo(p), lo(q), near(q), near(p), copper[2]);
    }
    const back = (r, y) => {
      const len = Math.hypot(r[0] - r[2], r[1] - r[3]);
      return [r[2] + ((r[0] - r[2]) * 0.4) / len, y, r[3] + ((r[1] - r[3]) * 0.4) / len];
    };
    const edge = (r) => [r[2], r[4], r[3]];
    quad4(out, 'trim', edge(p), edge(q), back(q, q[4]), back(p, p[4]), copper[1]);
    quad4(out, 'panel', back(p, p[5] - 0.2), back(q, q[5] - 0.2), back(q, q[4]), back(p, p[4]), copper[2]);
    // Terrace, then stairs; a tread and a riser per step of the wall.
    const y = Math.min(p[5], q[5]);
    quad4(out, 'slab', [p[0], y, p[1]], [q[0], y, q[1]], [q[2], y, q[3]], [p[2], y, p[3]], paving);
    if (p[5] - y > 0.02)
      quad4(out, 'slab', [p[0], y, p[1]], [p[2], y, p[3]], [p[2], p[5], p[3]], [p[0], p[5], p[1]], gravel);
  }
  for (const r of [S[0], S[n]])
    quad4(out, 'panel', [r[0], foot, r[1]], [r[2], foot, r[3]], [r[2], r[5], r[3]], [r[0], r[5], r[1]], copper[2]);
}

/** Forecourt strip in front of the plaza glass, level with the doors. */
function forecourt(out) {
  const [w, e] = walls;
  const ring = [w.P(1, 0, 0.5), w.P(4.5, 0, 0.8), e.P(9.5, 0, 0.8), e.P(9.5, 0, -2.2), e.P(3, 0, -2.6), e.P(0, 0, -2.6), w.P(0, 0, 0.4)]
    .map(([x, , z]) => [x, z]);
  extrude(out, 'slab', ring, -1.6, -0.07, paving);
}

function build(out, o) {
  for (const w of walls) panels(out, w, o);
  if (o.corner) cornerWindow(out, walls[1]);
  glassFront(out, true, o);
  glassFront(out, false, o);
  roof(out, o);
  forecourt(out);
  eastWing(out, o);
}

const levels = {
  skyline: { wing: 10, panel: 5.6, courses: [foot, 0, 4.4, 7.7], cap: 8, panes: 6, ring: 8, far: true },
  district: {
    wing: 26, panel: 1.9, courses, cap: 16, panes: 8, ring: 14, louvres: 1.4, corner: true, slots: true,
  },
  street: {
    wing: 72, ribs: true, panel: 0.72, courses, cap: 40, panes: 15, ring: 30, louvres: 0.48, corner: true, slots: true,
    doors: true, mullions: true,
  },
};

const wrap = (o) =>
  layered(outward((out) => build(out, o)), { over: ['slab', 'panel', 'planting', 'trim', 'glass'] });
export const buildSkyline = wrap(levels.skyline);
export const buildDistrict = wrap(levels.district);
export const buildStreet = wrap(levels.street);
export const buildCloseup = wrap(levels.street);
