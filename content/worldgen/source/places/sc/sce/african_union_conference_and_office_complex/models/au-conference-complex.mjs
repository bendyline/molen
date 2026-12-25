/**
 * African Union Conference and Office Complex. The plan is OSM way 1409395227 with its parts
 * 1409395228 (office tower) and 1409395229 (conference centre), written as [north, east] meters
 * from the anchor, which is the model's [x, z]. The published roof line of the tower is 99.9 m.
 */
import {
  beam,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_granite', slot: 'wall', roughness: 0.85, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.1 },
};
const C = {
  stone: rgb('cbb4a1'),
  stoneDark: rgb('ad9886'),
  glass: rgb('566a78'),
  strip: rgb('3c6374'),
  dark: rgb('2f3a40'),
  silver: rgb('cfd3d6'),
  gap: rgb('6c7174'),
  roof: rgb('9a9b98'),
  shell: rgb('9d8a7d'),
  ring: rgb('7f8688'),
  drum: rgb('3a5462'),
  plinth: rgb('a79f93'),
  slot: rgb('474b4c'),
};
const REF = 'palette:#ffffff';
const FOOT = -10;
const TOP = 99.9;
const quad = (out, slot, p, n, color) => unitQuad(out, slot, p, normalize(n), color);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const up = ([x, z], y) => [x, y, z];
/** Horizontal lid on a plan outline, cut into triangles so that inward corners stay open. */
function lid(out, slot, ring, y, color) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => s + cross([0, 0], p, ring[(i + 1) % ring.length]), 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
      if (cross(a, b, c) <= 1e-9) return false;
      const inside = (p) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
      return !left.some((p) => p !== a && p !== b && p !== c && inside(p));
    });
    const i = Math.max(0, ear);
    const three = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
    if (ear >= 0) out.addConvexPolygon(slot, REF, three.map((p) => up(p, y)), [0, 1, 0], (p) => p, color);
    left.splice(i, 1);
  }
}
/** Point at parameter t (0..1, by length) of a polyline. */
function along(line, t) {
  const d = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  let left = t * d.reduce((a, b) => a + b, 0);
  for (let i = 0; i < d.length; i++) {
    if (left <= d[i] || i === d.length - 1) return mix(line[i], line[i + 1], left / d[i]);
    left -= d[i];
  }
  return line.at(-1);
}
/** Vertical face between plan points a and b, seen from the side `away` points to. */
function wall(out, slot, a, b, y0, y1, color, away) {
  let n = [b[1] - a[1], 0, a[0] - b[0]];
  if (n[0] * away[0] + n[2] * away[1] < 0) n = n.map((v) => -v);
  quad(out, slot, [up(a, y0), up(b, y0), up(b, y1), up(a, y1)], n, color);
}

/* ---------- office tower ---------- */
// Three points on each long face, west to east; both bow to the north.
const NORTH = [
  [63.0, -13.2],
  [67.8, 13.7],
  [63.1, 40.6],
];
const SOUTH = [
  [46.4, -6.6],
  [50.2, 14.5],
  [48.2, 35.6],
];
function bow([a, m, b], t) {
  const k = [(1 - t) * (1 - 2 * t), 4 * t * (1 - t), t * (2 * t - 1)];
  return [0, 1].map((i) => a[i] * k[0] + m[i] * k[1] + b[i] * k[2]);
}
function tower(out, detail) {
  const seg = [4, 8, 16][detail];
  const low = 7.2;
  // Fields read off the north front: blank stone, windows, blue strip, windows, blank stone.
  const fields = [
    [0, 0.12, 'blank'],
    [0.12, 0.45, 'grid'],
    [0.45, 0.58, 'strip'],
    [0.58, 0.89, 'grid'],
    [0.89, 1, 'blank'],
  ];
  for (const [face, sign] of [
    [NORTH, 1],
    [SOUTH, -1],
  ]) {
    const away = (t) => {
      const [a, b] = [bow(face, t - 0.01), bow(face, t + 0.01)];
      const n = [b[1] - a[1], a[0] - b[0]];
      const d = Math.hypot(...n) * (n[0] * sign > 0 ? 1 : -1);
      return n.map((v) => v / d);
    };
    const at = (t, d) => bow(face, t).map((v, i) => v + away(t)[i] * d);
    for (const [t0, t1, kind] of fields) {
      const n = Math.max(1, Math.round(seg * (t1 - t0) * 1.4));
      const set = kind === 'blank' ? 0 : -0.55;
      const color = kind === 'blank' ? C.stone : kind === 'strip' ? C.strip : C.glass;
      for (let i = 0; i < n; i++) {
        const [a, b] = [t0 + ((t1 - t0) * i) / n, t0 + ((t1 - t0) * (i + 1)) / n];
        const slot = kind === 'blank' ? 'stone' : 'glass';
        const h = kind === 'blank' ? TOP : TOP - 0.9;
        wall(out, slot, at(a, set), at(b, set), low, h, color, away((a + b) / 2));
        if (kind !== 'blank')
          wall(out, 'stone', at(a, 0), at(b, 0), TOP - 0.9, TOP, C.stoneDark, away((a + b) / 2));
        // Recessed glass foot.
        const [f, g] = [Math.max(a, 0.04), Math.min(b, 0.96)];
        if (g - f > 1e-6)
          wall(out, 'glass', at(f, -1.6), at(g, -1.6), 0, low, C.strip, away((a + b) / 2));
        const under = [up(at(a, 0), low), up(at(b, 0), low), up(at(b, -1.6), low), up(at(a, -1.6), low)];
        quad(out, 'stone', under, [0, -1, 0], C.stoneDark);
      }
      if (kind !== 'grid') continue;
      // Stone fins and thin floor lines in front of the glass.
      const fins = [4, 7, 12][detail];
      const w = [0.0085, 0.006, 0.0043][detail];
      for (let i = 0; i <= fins; i++) {
        const t = t0 + ((t1 - t0) * i) / fins;
        const [p, q] = [at(t - w, 0), at(t + w, 0)];
        const [r, s] = [at(t - w, -0.6), at(t + w, -0.6)];
        const dir = away(t);
        wall(out, 'stone', p, q, low, TOP - 0.9, C.stone, dir);
        if (!detail) continue;
        const side = [q[0] - p[0], q[1] - p[1]];
        wall(out, 'stone', q, s, low, TOP - 0.9, C.stoneDark, side);
        wall(out, 'stone', p, r, low, TOP - 0.9, C.stoneDark, [-side[0], -side[1]]);
      }
      const rows = [0, 9, 27][detail];
      const rise = (TOP - 0.9 - low) / 27;
      const parts = detail > 1 ? 4 : 2;
      const thick = detail > 1 ? 0.3 : 0.7;
      // The lowest three storeys read as one tall order under a dark band.
      for (let j = detail > 1 ? 3 : 1; j < rows; j++) {
        const y = low + rise * (detail > 1 ? j : j * 3);
        for (let i = 0; i < parts; i++) {
          const [a, b] = [t0 + ((t1 - t0) * i) / parts, t0 + ((t1 - t0) * (i + 1)) / parts];
          const dir = away((a + b) / 2);
          wall(out, 'stone', at(a, -0.3), at(b, -0.3), y, y + thick, C.stone, dir);
          if (detail > 1 && j === 3)
            wall(out, 'glass', at(a, -0.4), at(b, -0.4), y - 0.9, y, C.dark, dir);
        }
      }
    }
  }
  // Blank stone ends, roof and foundation.
  for (const [t, dir] of [
    [0, -1],
    [1, 1],
  ]) {
    const [a, b] = [bow(NORTH, t), bow(SOUTH, t)];
    wall(out, 'stone', a, b, low, TOP, C.stone, [0, dir]);
    const [c, d] = [NORTH, SOUTH].map((line, i) => {
      const s = t ? 0.96 : 0.04;
      const [p, q] = [bow(line, s - 0.01), bow(line, s + 0.01)];
      const k = Math.hypot(q[0] - p[0], q[1] - p[1]) * (i ? -1 : 1);
      const m = bow(line, s);
      return [m[0] - ((q[1] - p[1]) / k) * 1.6, m[1] + ((q[0] - p[0]) / k) * 1.6];
    });
    wall(out, 'glass', c, d, 0, low, C.strip, [0, dir]);
    const under = [up(a, low), up(b, low), up(d, low), up(c, low)];
    quad(out, 'stone', under, [0, -1, 0], C.stoneDark);
  }
  const n = seg;
  const strip = (k) => Array.from({ length: n + 1 }, (_, i) => bow(k, i / n));
  const plan = [...strip(NORTH), ...strip(SOUTH).reverse()];
  lid(out, 'roof', plan, TOP - 0.05, C.roof);
  const foot = plan.map(([x, z]) => [57 + (x - 57) * 0.96, 14 + (z - 14) * 0.96]);
  for (let i = 0; i < foot.length; i++) {
    const [a, b] = [foot[i], foot[(i + 1) % foot.length]];
    wall(out, 'base', a, b, FOOT, 0.3, C.plinth, [(a[0] + b[0]) / 2 - 57, (a[1] + b[1]) / 2 - 14]);
  }
  lid(out, 'base', foot, 0.3, C.plinth);
  if (detail) canopy(out, detail);
}
/** Curved glass canopy and low steps before the entrance under the blue strip. */
function canopy(out, detail) {
  const n = detail > 1 ? 10 : 5;
  const arc = (r, a, b) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = -1 + (2 * i) / n;
      return [a + r * (1 - t * t), 14.8 + b * t];
    });
  for (const [r, a, b, y0, y1, slot, color] of [
    [6.4, 65.2, 11, 5.1, 5.5, 'glass', C.drum],
    [4.2, 65.2, 8, 0.3, 5.1, 'glass', C.strip],
    [7.4, 65.2, 12.4, FOOT, 0.15, 'base', C.plinth],
    [6.6, 65.2, 11.6, 0.15, 0.3, 'base', C.plinth],
  ]) {
    const ring = arc(r, a, b);
    for (let i = 0; i < n; i++) {
      const m = mix(ring[i], ring[i + 1], 0.5);
      wall(out, slot, ring[i], ring[i + 1], y0, y1, color, [m[0] - 60, m[1] - 14.8]);
      const inner = [ring[i], ring[i + 1]].map((p) => [64.6, p[1]]);
      const flat = (y) => [up(ring[i], y), up(ring[i + 1], y), up(inner[1], y), up(inner[0], y)];
      if (y1 < 5 || y1 > 5.2) quad(out, slot, flat(y1), [0, 1, 0], color);
      if (y1 > 5.2) quad(out, 'metal', flat(y0), [0, -1, 0], C.gap);
    }
  }
}

/* ---------- conference centre ---------- */
const HUB = [2, 6];
const DRUM = 38.4;
const RIM = 19.6;
const hub = (r, a) => [HUB[0] + r * Math.cos(a), HUB[1] + r * Math.sin(a)];
/** Where the line from `outer` through `inner` meets the drum. */
function onDrum(outer, inner) {
  const [px, pz] = [outer[0] - HUB[0], outer[1] - HUB[1]];
  const [dx, dz] = normalize([inner[0] - outer[0], 0, inner[1] - outer[1]]).filter((_, i) => i !== 1);
  const b = px * dx + pz * dz;
  const t = -b - Math.sqrt(b * b - (px * px + pz * pz - DRUM * DRUM));
  return [outer[0] + dx * t, outer[1] + dz * t];
}
/**
 * Four shells wind round the drum, each higher than the last. `lead` and `trail` are points on the
 * mapped radial ends toward the drum, `outer` is the mapped outer edge, `h` the roof at both ends.
 */
const SHELLS = [
  {
    h: [26.6, 28.7],
    ribs: 9,
    lead: [7.5, -32.4],
    outer: [
      [7, -43.4],
      [1.4, -46.1],
      [-10.5, -45.9],
      [-23.9, -41.4],
    ],
    trail: [-16.4, -27.9],
  },
  {
    h: [28.7, 30.8],
    ribs: 11,
    lead: [-19.5, -26],
    outer: [
      [-28.3, -39],
      [-44.3, -27.4],
      [-50.7, -19.8],
    ],
    trail: [-36.8, -9.8],
  },
  {
    h: [31.3, 33.5],
    ribs: 16,
    lead: [-38.4, -6.9],
    outer: [
      [-54.4, -15.4],
      [-64.6, 7.4],
      [-66.2, 11.9],
    ],
    trail: [-48.5, 12.8],
  },
  {
    h: [33.5, 34],
    ribs: 28,
    lead: [-49.5, 18.8],
    outer: [
      [-68.3, 19.2],
      [-67.4, 44.3],
      [-64.2, 55.5],
    ],
    trail: [-18.8, 31.3],
    front: true,
  },
];
const CURL = 3.4;
const SOFFIT = 7.8;
const BASE = -2.5;
const LEVEL = { ribs: [0.25, 0.4, 1], arc: [2, 3, 7], curl: [1, 2, 4], half: [0.55, 0.45, 0.25] };
function shell(out, { h, ribs, lead, outer, trail, front }, detail) {
  const n = Math.max(3, Math.round(ribs * LEVEL.ribs[detail]));
  const segments = LEVEL.arc[detail];
  const curl = LEVEL.curl[detail];
  const half = LEVEL.half[detail];
  const angle = ([x, z]) => {
    const v = Math.atan2(z - HUB[1], x - HUB[0]);
    return v > 0.2 ? v - 2 * Math.PI : v;
  };
  const [from, to] = [angle(onDrum(outer[0], lead)), angle(onDrum(outer.at(-1), trail))];
  const plan = (u, v) => mix(hub(DRUM, from + (to - from) * u), along(outer, u), v);
  const roof = (u) => h[0] + (h[1] - h[0]) * u;
  // The last shell ends in a straight ribbed front with one wide opening under hanging ribs.
  const open = (v) => v > 0.2 && v < 0.62;
  const frontFoot = (v) => (open(v) ? 8.7 : 0.6);
  /** Stations of one rib: up the leading end, over the eave, along the roof, down the front. */
  const path = (v) => {
    const length = [0.02, 0.98].map((u) => {
      const [a, b] = [plan(u - 0.02, v), plan(u + 0.02, v)];
      return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04;
    });
    const list = [];
    const add = (u, y, bend, end) => {
      const [a, b] = [plan(Math.max(0, u - 0.01), v), plan(Math.min(1, u + 0.01), v)];
      const t = normalize([b[0] - a[0], 0, b[1] - a[1]]);
      const flat = Math.cos(bend) * end;
      const q = plan(u, v);
      list.push({ p: [q[0], y, q[1]], n: [t[0] * flat, Math.sin(bend), t[2] * flat], t });
    };
    add(0, SOFFIT, 0, -1);
    for (let i = 0; i <= curl; i++) {
      const b = (i / curl) * (Math.PI / 2);
      const u = (CURL * (1 - Math.cos(b))) / length[0];
      add(u, roof(u) - CURL * (1 - Math.sin(b)), b, -1);
    }
    const [u0, u1] = [CURL / length[0], front ? 1 - CURL / length[1] : 1];
    for (let i = 1; i < segments; i++) {
      const u = u0 + ((u1 - u0) * i) / segments;
      add(u, roof(u), Math.PI / 2, 1);
    }
    if (!front) add(1, roof(1), Math.PI / 2, 1);
    else {
      for (let i = curl; i >= 0; i--) {
        const b = (i / curl) * (Math.PI / 2);
        const u = 1 - (CURL * (1 - Math.cos(b))) / length[1];
        add(u, roof(u) - CURL * (1 - Math.sin(b)), b, 1);
      }
      add(1, frontFoot(v), 0, 1);
    }
    return list;
  };
  const shift = ({ p, n: m, t }, side, depth) => [
    p[0] - m[0] * depth - t[2] * side,
    p[1] - m[1] * depth,
    p[2] - m[2] * depth + t[0] * side,
  ];
  const middle = (a, b) => normalize(a.map((v, i) => v + b[i]));
  const last = 1 + curl;
  // Skin between the ribs: glass on the ends, dark in the curl, stone panels on the roof.
  const strips = detail > 1 ? n : Math.max(2, Math.round(n / 2));
  for (let j = 0; j < strips; j++) {
    const [a, b] = [path(j / strips), path((j + 1) / strips)];
    const foot = front ? frontFoot((j + 0.5) / strips) : 0;
    for (let i = 1; i < a.length; i++) {
      const drop = front && i === a.length - 1;
      const end = i === 1 || drop;
      const bend = !end && (i <= last || (front && i >= a.length - 1 - curl));
      const p = [shift(a[i - 1], 0, 0.7), shift(b[i - 1], 0, 0.7), shift(b[i], 0, 0.7), shift(a[i], 0, 0.7)];
      if (drop) for (const k of [2, 3]) p[k][1] = foot;
      const normal = middle(a[i - 1].n, a[i].n);
      const slot = end || bend ? 'glass' : 'roof';
      quad(out, slot, p, normal, end ? C.glass : bend ? C.slot : C.shell);
    }
  }
  // Ribs.
  for (let j = 0; j <= n; j++) {
    const v = (j + (j === 0 ? 0.04 * n * 0.25 : j === n ? -0.004 * n : 0)) / n;
    const r = path(v);
    for (let i = 1; i < r.length; i++) {
      const [a, b] = [r[i - 1], r[i]];
      const normal = middle(a.n, b.n);
      const p = [shift(a, -half, 0), shift(a, half, 0), shift(b, half, 0), shift(b, -half, 0)];
      quad(out, 'stone', p, normal, C.stone);
      if (!detail) continue;
      for (const e of [-1, 1]) {
        const q = [shift(a, e * half, 0), shift(b, e * half, 0), shift(b, e * half, 0.72), shift(a, e * half, 0.72)];
        quad(out, 'stone', q, [-e * (a.t[2] + b.t[2]), 0, e * (a.t[0] + b.t[0])], C.stoneDark);
      }
    }
    if (detail > 1) {
      const [a, b] = [r[0], r.at(-1)];
      for (const s of front ? [a, b] : [a]) {
        const p = [shift(s, -half, 0), shift(s, half, 0), shift(s, half, 0.72), shift(s, -half, 0.72)];
        quad(out, 'stone', p, [0, -1, 0], C.stoneDark);
      }
    }
  }
  // Outer wall with long level slots over a recessed glass foot; inner wall over the drum roof.
  const rim = path(1);
  const inner = path(0);
  const flat = ({ p }) => [p[0], p[2]];
  const outward = ([x, z]) => normalize([x - HUB[0], 0, z - HUB[1]]).filter((_, i) => i !== 1);
  const inset = (p, d) => p.map((v, i) => v - outward(p)[i] * d);
  const stop = front ? rim.length - 1 : rim.length;
  for (let i = 2; i < stop; i++) {
    const [a, b] = [rim[i - 1], rim[i]];
    const [pa, pb] = [flat(a), flat(b)];
    const away = outward(mix(pa, pb, 0.5));
    const tops = [a.p[1] - 0.12, b.p[1] - 0.12];
    const n3 = [pb[1] - pa[1], 0, pa[0] - pb[0]];
    const sign = n3[0] * away[0] + n3[2] * away[1] > 0 ? 1 : -1;
    const face = n3.map((v) => v * sign);
    quad(out, 'stone', [up(pa, SOFFIT), up(pb, SOFFIT), up(pb, tops[1]), up(pa, tops[0])], face, C.stone);
    const [qa, qb] = [inset(pa, 3.2), inset(pb, 3.2)];
    quad(out, 'stone', [up(pa, SOFFIT), up(pb, SOFFIT), up(qb, SOFFIT), up(qa, SOFFIT)], [0, -1, 0], C.stoneDark);
    wall(out, 'glass', qa, qb, BASE, SOFFIT, C.strip, away);
    wall(out, 'base', qa, qb, FOOT, BASE, C.plinth, away);
    const [ia, ib] = [inner[i - 1], inner[i]];
    const back = outward(flat(ia)).map((v) => -v);
    const m = [flat(ib)[1] - flat(ia)[1], 0, flat(ia)[0] - flat(ib)[0]];
    const k = m[0] * back[0] + m[2] * back[1] > 0 ? 1 : -1;
    const low = RIM - 2;
    quad(
      out,
      'stone',
      [up(flat(ia), low), up(flat(ib), low), up(flat(ib), ib.p[1] - 0.12), up(flat(ia), ia.p[1] - 0.12)],
      m.map((v) => v * k),
      C.stoneDark,
    );
  }
  if (detail) {
    const first = 1 + curl;
    const end = front ? rim.length - 2 - curl : rim.length - 1;
    const rows = detail > 1 ? 9 : 5;
    const pitch = 12 / rows;
    for (let i = first; i < end; i++) {
      const [pa, pb] = [flat(rim[i]), flat(rim[i + 1])];
      const d = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
      const away = outward(mix(pa, pb, 0.5));
      const [qa, qb] = [mix(pa, pb, 0.5 / d), mix(pa, pb, 1 - 0.5 / d)].map((p) => inset(p, -0.06));
      for (let k = 0; k < rows; k++) {
        const y = SOFFIT + 2.4 + k * pitch;
        wall(out, 'glass', qa, qb, y, y + 0.36 * pitch, C.slot, away);
      }
    }
  }
  // Leading end: recessed foot and soffit. Trailing end: plain stone, or the entrance front.
  const [l0, l1] = [plan(0, 0), plan(0, 1)];
  const back = path(0.5)[0].t;
  const move = (p, d) => [p[0] + back[0] * d, p[1] + back[2] * d];
  const lip = [move(l0, 1.4), move(inset(l1, 3.2), 1.4)];
  wall(out, 'glass', lip[0], lip[1], BASE, SOFFIT, C.strip, [-back[0], -back[2]]);
  wall(out, 'base', lip[0], lip[1], FOOT, BASE, C.plinth, [-back[0], -back[2]]);
  quad(out, 'stone', [up(l0, SOFFIT), up(l1, SOFFIT), up(move(l1, 3.2), SOFFIT), up(lip[0], SOFFIT)], [0, -1, 0], C.stoneDark);
  const [t0, t1] = [plan(1, 0), plan(1, 1)];
  const ahead = path(0.5).at(-1).t;
  if (!front) {
    wall(out, 'stone', t0, t1, SOFFIT, roof(1) - 0.7, C.stoneDark, [ahead[0], ahead[2]]);
    wall(out, 'base', t0, inset(t1, 3.2), FOOT, SOFFIT, C.plinth, [ahead[0], ahead[2]]);
    return;
  }
  const face = [ahead[0], ahead[2]];
  const into = (p, d) => [p[0] - ahead[0] * d, p[1] - ahead[2] * d];
  wall(out, 'base', t0, t1, FOOT, 0.6, C.plinth, face);
  // Rear side of the front where it runs out past the recessed foot.
  const [r0, r1] = [into(inset(t1, 3.4), 0.74), into(t1, 0.74)];
  wall(out, 'stone', r0, r1, FOOT, SOFFIT, C.stoneDark, [-face[0], -face[1]]);
  wall(out, 'stone', into(t1, 0.74), t1, FOOT, 0.6, C.stoneDark, outward(t1));
  const [ra, rb] = [plan(1, 0.2), plan(1, 0.62)];
  const [sa, sb] = [into(ra, 6), into(rb, 6)];
  wall(out, 'glass', sa, sb, 3.4, 8.7, C.dark, face);
  quad(out, 'metal', [up(ra, 8.7), up(rb, 8.7), up(sb, 8.7), up(sa, 8.7)], [0, -1, 0], C.shell);
  const [la, lb] = [into(ra, 0.8), into(rb, 0.8)];
  quad(out, 'metal', [up(ra, 8.74), up(rb, 8.74), up(lb, 8.74), up(la, 8.74)], [0, 1, 0], C.shell);
  quad(out, 'base', [up(ra, 3.4), up(rb, 3.4), up(sb, 3.4), up(sa, 3.4)], [0, 1, 0], C.plinth);
  wall(out, 'base', ra, rb, 0.6, 3.4, C.plinth, face);
  const across = [rb[0] - ra[0], rb[1] - ra[1]];
  wall(out, 'stone', ra, sa, 3.4, 8.7, C.stone, across);
  wall(out, 'stone', rb, sb, 3.4, 8.7, C.stone, across.map((v) => -v));
}
function hall(out, detail) {
  const n = [16, 32, 72][detail];
  const angle = (i) => (i / n) * 2 * Math.PI;
  const band = (slot, r0, y0, r1, y1, color, under = false) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [angle(i), angle(i + 1)];
      const p = [up(hub(r0, a), y0), up(hub(r0, b), y0), up(hub(r1, b), y1), up(hub(r1, a), y1)];
      const m = (a + b) / 2;
      const k = y1 - y0;
      const v = under ? [0, -1, 0] : [k * Math.cos(m), r0 - r1, k * Math.sin(m)];
      quad(out, slot, p, v, color);
    }
  };
  band('base', DRUM - 0.2, FOOT, DRUM - 0.2, 0.6, C.plinth);
  band('glass', DRUM - 0.2, 0.6, DRUM - 0.2, RIM - 0.5, C.drum);
  band('metal', DRUM - 0.2, RIM - 0.5, DRUM + 0.5, RIM - 0.5, C.ring, true);
  band('metal', DRUM + 0.5, RIM - 0.5, DRUM + 0.5, RIM, C.ring);
  const seat = [32, 22.2];
  band('metal', DRUM + 0.5, RIM, seat[0], seat[1], C.ring);
  if (detail)
    for (let i = 0; i < n; i += detail > 1 ? 1 : 2) {
      const p = up(hub(DRUM - 0.12, angle(i)), 0.6);
      beam(out, 'metal', p, [p[0], RIM - 0.5, p[2]], 0.16, 0.2, C.gap);
    }
  // Dark skylights round the ring roof.
  const lights = [0, 24, 60][detail];
  for (let i = 0; i < lights; i++) {
    const a = ((i + 0.5) / lights) * 2 * Math.PI;
    const d = detail > 1 ? 0.027 : 0.05;
    const y = (r) => RIM + ((seat[1] - RIM) * (DRUM + 0.5 - r)) / (DRUM + 0.5 - seat[0]) + 0.09;
    const p = [
      up(hub(37.6, a - d), y(37.6)),
      up(hub(37.6, a + d), y(37.6)),
      up(hub(33.8, a + d), y(33.8)),
      up(hub(33.8, a - d), y(33.8)),
    ];
    quad(out, 'metal', p, [0.36 * Math.cos(a), 1, 0.36 * Math.sin(a)], C.dark);
  }
  // Silver dome in level tiers, each parted from the next by a dark line.
  const tiers = [3, 5, 10][detail];
  const rise = 11;
  const dome = (k) => [seat[0] * Math.sqrt(1 - (k / tiers) ** 2), seat[1] + (rise * k) / tiers];
  for (let k = 0; k < tiers; k++) {
    const [r0, y0] = dome(k);
    const [r1, y1] = dome(k + 1);
    const line = detail ? (0.3 * rise) / tiers : 0;
    if (line) band('metal', r0 - 0.15, y0, r0 - 0.15, y0 + line, C.gap);
    if (k < tiers - 1) band('metal', r0, y0 + line, r1 - 0.15, y1, C.silver);
    else {
      band('metal', r0, y0 + line, 4, y1 - 0.05, C.silver);
      const cap = Array.from({ length: n }, (_, i) => hub(4, angle(i)));
      lid(out, 'metal', cap, y1 - 0.05, C.silver);
    }
  }
  // Low glazed link between the hall and the tower foot.
  const link = [
    [39, -3.9],
    [28.3, 30.3],
    [51.5, 36.48],
    [52, 14.5],
    [50.6, -8.13],
  ];
  const top = 10.6;
  for (const [a, b, away] of [
    [link[0], link[4], [0, -1]],
    [link[1], link[2], [0, 1]],
  ]) {
    wall(out, 'glass', a, b, 0.6, top - 1, C.glass, away);
    wall(out, 'stone', a, b, top - 1, top, C.stone, away);
    wall(out, 'base', a, b, FOOT, 0.6, C.plinth, away);
  }
  lid(out, 'roof', link, top, C.roof);
}
/** Low north-west part: a terrace at entrance level, no higher than the 2012 photograph allows. */
function terrace(out, detail) {
  const ring = [
    [35.6, -14.8],
    [59.3, -17.8],
    [55.8, -30.4],
    [46.7, -43.4],
    [34.4, -54.9],
    [19.8, -35.8],
    [8.5, -40.5],
    [5, -41.6],
    [5, -31.8],
  ];
  const y = 1.2;
  lid(out, 'base', ring, y, C.plinth);
  for (let i = 0; i < 8; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const away = [b[1] - a[1], a[0] - b[0]].map((v) => -v);
    wall(out, 'stone', a, b, FOOT, y, C.stoneDark, away);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!detail || d < 6) continue;
    const s = normalize([away[0], 0, away[1]]);
    const [p, q] = [mix(a, b, 1.2 / d), mix(a, b, 1 - 1.2 / d)].map((v) => [v[0] + s[0] * 0.05, v[1] + s[2] * 0.05]);
    wall(out, 'glass', p, q, -4.4, -0.9, C.dark, away);
  }
}
function build(out, detail) {
  hall(out, detail);
  for (const s of SHELLS) shell(out, s, detail);
  terrace(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
