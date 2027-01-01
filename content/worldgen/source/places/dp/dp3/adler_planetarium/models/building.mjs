/**
 * Adler Planetarium, Chicago: the planetarium of 1930, a twelve-sided drum of dark rainbow granite in two tiers with a
 * smaller drum and a stepped copper dome on it; the Sky Pavilion of 1999 round its lake side, a half ring of sloping glass with
 * two pointed ends; the terrace and stairs to the west; the round Doane Observatory; and the stepped stone edge of the
 * peninsula with its brown ledge and sheet piling, from the causeway in the north-west to the breakwater by the beach.
 *
 * Frame (footprint.json): the origin is the middle of the dome, +X runs east to the lake and +Z south, both turned 1.25
 * degrees counterclockwise. Y = 0 is the drive before the stairs, 184 m above the sea; the lake lies at about -8.1.
 * Plan lines are the mapped outline; heights, terraces and the steps come from the 2017 lidar survey named in the sources.
 * The steps are one cross-section swept along the shore: straight on the causeway, round the point, straight to the breakwater.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.75 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.9 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.15 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

/** A tint that shows as `hex` once the surface's texture, `mean` on average, has multiplied it. */
const shows = (hex, mean) => rgb(hex).map((v, i) => Math.min(1, v / mean[i]));
const inGranite = (hex) => shows(hex, [0.7, 0.7, 0.7]);
const inMetal = (hex) => shows(hex, [0.91, 0.91, 0.91]);
const inConcrete = (hex) => shows(hex, [0.71, 0.71, 0.68]);

const GRANITE = [inGranite('766a61'), inGranite('6d625a'), inGranite('7e7268')],
  GRANITE2 = inGranite('8a7d72'),
  COPING = inGranite('958b80');
const COPPER = [inMetal('5a4b46'), inMetal('63534d')],
  LIP = inMetal('3d3330'),
  RAIL = inMetal('8f9698'),
  FRAME = inMetal('7f929c'),
  FRAME2 = inMetal('5d6d76'),
  RIBBED = [inMetal('8d9293'), inMetal('777c7d')];
const GRAVEL = rgb('b9ae98'),
  GRAVEL2 = rgb('c4baa6'),
  UNIT = rgb('a3a39f');
const PAVING = inConcrete('b4ab9c'),
  STEP = inConcrete('b0a797'),
  STEP2 = inConcrete('a0978a'),
  RISER = inConcrete('8b8175'),
  LEDGE = inConcrete('77736c'),
  CAST = inConcrete('a89f92');
const GLASS = [rgb('35505f'), rgb('2f4857')],
  GLASS2 = rgb('22323b'),
  PANE = rgb('2a3a42');
const PILE = rgb('523a30'),
  PILE2 = rgb('634539'),
  BRONZE = rgb('7a5230'),
  LETTER = rgb('d9d5cc'),
  CARVED = rgb('6b4a30'),
  HEDGE = rgb('3f5630'),
  LAWN = rgb('66784a'),
  IVY = rgb('4c5a36');

const TAU = Math.PI * 2,
  RAD = Math.PI / 180;
const on = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const arc = (r, y, from, to, n) => Array.from({ length: n + 1 }, (_, i) => on(r, from + ((to - from) * i) / n, y));

/** A skin between two polylines: `a` inner or upper, `b` outer or lower, both in the order of growing angle round the origin. */
function skin(out, slot, a, b, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    const [p, q, r, s] = [a[i], a[i + 1], b[i + 1], b[i]];
    const c = Array.isArray(color[0]) ? color[i % color.length] : color;
    tri(out, slot, p, q, r, c);
    tri(out, slot, p, r, s, c);
  }
}

/** The ring of a twelve-sided prism whose flat sides stand `d` metres from the middle. */
const twelve = (d) =>
  Array.from({ length: 12 }, (_, k) => {
    const a = (15 + 30 * k) * RAD,
      r = d / Math.cos(15 * RAD);
    return [r * Math.cos(a), r * Math.sin(a)];
  });
/** The outside of side `k` of that prism: side 0 looks east, 3 south, 6 west, 9 north. */
function side(d, k) {
  const a = 30 * k * RAD,
    w = d * Math.tan(15 * RAD);
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const F = facade([d * c - w * s, d * s + w * c], [s, -c]);
  F.length = 2 * w;
  return F;
}

/** The drum in two tiers, the smaller drum and the dome. */
function planetarium(out, detail) {
  const slabs = (d, y0, y1) => {
    if (detail < 2) return extrude(out, 'granite', twelve(d), y0, y1, GRANITE[0], { topColor: COPING });
    // Courses of big slabs, no two neighbours of one tint.
    for (let k = 0; k < 12; k++) {
      const F = side(d, k),
        rows = Math.max(1, Math.round((y1 - Math.max(y0, 0)) / 2.4)),
        n = detail > 2 ? Math.max(2, Math.round(F.length / 2.6)) : 2;
      const base = Math.max(y0, 0);
      if (y0 < 0) quad4(out, 'granite', F.P(0, y0, 0), F.P(F.length, y0, 0), F.P(F.length, 0, 0), F.P(0, 0, 0), GRANITE[1]);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < n; i++) {
          const [u0, u1] = [(i / n) * F.length, ((i + 1) / n) * F.length],
            [v0, v1] = [base + ((y1 - base) * j) / rows, base + ((y1 - base) * (j + 1)) / rows];
          quad4(out, 'granite', F.P(u0, v0, 0), F.P(u1, v0, 0), F.P(u1, v1, 0), F.P(u0, v1, 0), GRANITE[(i * 2 + j + k * 5 + ((i * j * 7 + k) % 3)) % 3]);
        }
    }
    extrude(out, 'granite', twelve(d - 0.02), y1 - 0.3, y1, COPING);
  };
  slabs(22.5, -1.5, 8.3);
  if (detail === 0) {
    extrude(out, 'granite', twelve(20.2), 8, 10, GRANITE[1], { topSlot: 'roof', topColor: GRAVEL });
    extrude(out, 'granite', twelve(12.6), 9, 14, GRANITE[0]);
  } else {
    // Parapets with a pale coping, the gravel roof sunk behind the upper one.
    extrude(out, 'granite', twelve(22.62), 8, 8.55, COPING, { holes: [twelve(21.6)], bottom: true });
    extrude(out, 'roof', twelve(21.7), 8, 8.36, GRAVEL);
    extrude(out, 'granite', twelve(20.2), 8, 10.1, GRANITE[1], { holes: [twelve(19.4)], topColor: COPING });
    extrude(out, 'roof', twelve(19.45), 9.2, 9.55, GRAVEL2);
    slabs(12.6, 9.3, 13.6);
    extrude(out, 'granite', twelve(12.8), 13.45, 14.05, COPING, { bottom: true });
    if (detail > 1)
      for (let k = 0; k < 12; k++) {
        // Fluted corners on the upper drum and the second tier.
        for (const [d, y0, y1, w, n] of [[12.6, 9.6, 13.4, 0.95, 3], [20.2, 8.6, 10, 0.8, 2]]) {
          const F = side(d, k);
          for (const end of [0, 1])
            for (let i = 0; i < n; i++) {
              const u = 0.12 + (i * w) / n;
              fbox(out, 'granite', F, end ? F.length - u - 0.18 : u, end ? F.length - u : u + 0.18, y0, y1, -0.05, 0.12, GRANITE2);
            }
        }
      }
    // Two windows and the pale rail up the back of the dome.
    for (const k of [1, 11]) fbox(out, 'glass', side(12.6, k), 1.9, 4.9, 11.2, 12.8, -0.1, 0.1, GLASS2, { bottom: true });
  }
  // The dome in stepped courses of copper.
  const [R, Y0] = [12.2, 13.9];
  const n = [4, 8, 15, 15][detail],
    s = [12, 20, 36, 48][detail];
  const top = 80 * RAD;
  const at = (i) => [Y0 + R * Math.sin((top * i) / n), R * Math.cos((top * i) / n)];
  for (let i = 0; i < n; i++) {
    const [[y0, r0], [y1, r1]] = [at(i), at(i + 1)];
    const lip = detail > 1 ? 0.14 : 0;
    const [a, b] = [r0 + lip, r1 + lip * 0.3];
    if (detail > 1) {
      lathe(out, 'metal', [0, 0], [[y0 - 0.02, r0 - 0.2, r0 - 0.2], [y0 - 0.02, a, a], [y0 + 0.13, a, a]], s, LIP, { capTop: false });
      lathe(out, 'metal', [0, 0], [[y0 + 0.13, a, a], [y1, b, b]], s, COPPER[i % 2], { capTop: i === n - 1 });
    } else lathe(out, 'metal', [0, 0], [[y0, a, a], [y1, b, b]], s, COPPER[i % 2], { capTop: i === n - 1 });
  }
  if (detail > 0) {
    const [yt, rt] = at(n);
    lathe(out, 'metal', [0, 0], [[yt - 0.05, 1.3, 1.3], [yt + 0.2, 1.3, 1.3], [yt + 0.2, 0.7, 0.7], [yt + 0.6, 0.7, 0.7]], detail > 1 ? 16 : 8, COPPER[0]);
  }
  if (detail > 1) {
    const m = 12;
    const rail = (w, up) => Array.from({ length: m + 1 }, (_, i) => {
      const f = ((top - 0.02) * i) / m;
      return [(R + up) * Math.cos(f), Y0 + (R + up) * Math.sin(f), w];
    });
    for (let i = 0; i < m; i++) {
      const [a, b, c, d] = [rail(0.2, 0.32)[i], rail(-0.2, 0.32)[i], rail(-0.2, 0.32)[i + 1], rail(0.2, 0.32)[i + 1]];
      quad4(out, 'metal', a, b, c, d, RAIL);
      const [e, f] = [rail(0.2, 0)[i], rail(0.2, 0)[i + 1]],
        [g, h] = [rail(-0.2, 0)[i], rail(-0.2, 0)[i + 1]];
      quad4(out, 'metal', e, a, d, f, RAIL);
      quad4(out, 'metal', b, g, h, c, RAIL);
    }
    fbox(out, 'metal', side(12.6, 0), 3.15, 3.6, 9.6, 14.1, -0.1, 0.35, RAIL);
  }
}

/** The west front: two bronze doors, the carved corner plates and the name. */
function front(out, detail) {
  const F = side(22.5, 6),
    m = F.length / 2;
  if (detail === 0) return;
  for (const u of [-2.3, 2.3]) {
    fbox(out, 'dark', F, m + u - 1.6, m + u + 1.6, 3.6, 7.05, -0.1, 0.1, BRONZE, { bottom: true });
    if (detail > 1)
      for (let i = 0; i < 4; i++)
        for (const [y0, y1] of [[3.8, 5.8], [6, 6.9]]) fbox(out, 'glass', F, m + u - 1.42 + i * 0.73, m + u - 1.42 + i * 0.73 + 0.6, y0, y1, 0.05, 0.16, GLASS2, { bottom: true });
  }
  if (detail > 1) {
    for (const k of [5, 6, 7, 8, 4]) {
      const G = side(22.5, k);
      for (const u of [0.35, G.length - 1.35]) fbox(out, 'dark', G, u, u + 1, 5.6, 7.4, -0.1, 0.14, CARVED, { bottom: true });
    }
    for (const [a, b] of [[-4.2, -3.1], [-2.6, -0.7], [-0.2, 4.2]]) {
      const n = detail > 2 ? Math.max(1, Math.round((b - a) / 0.42)) : 1;
      for (let i = 0; i < n; i++) fbox(out, 'dark', F, m + a + ((b - a) * i) / n, m + a + ((b - a) * (i + (n > 1 ? 0.62 : 1))) / n, 7.5, 7.95, -0.05, 0.08, LETTER, { bottom: true });
    }
  }
}

const RIDGE = [37.6, 13.2],
  FOOT = [51.6, 4.7];
/** The Sky Pavilion: a half ring of glass that slopes to the lake, with a flat roof inside and two pointed ends. */
function pavilion(out, detail) {
  const A = 91 * RAD,
    B = 85 * RAD;
  const n = [10, 16, 32, 64][detail];
  const slope = (t) => [RIDGE[0] + (FOOT[0] - RIDGE[0]) * t, RIDGE[1] + (FOOT[1] - RIDGE[1]) * t];
  skin(out, 'glass', arc(RIDGE[0], RIDGE[1], -A, A, n), arc(FOOT[0], FOOT[1], -A, A, n), detail > 1 ? GLASS : GLASS[0]);
  // The dark foot wall, the flat roof and the wall of glass between them.
  skin(out, 'concrete', arc(51.4, 4.72, -A, A, n), arc(52.1, 4.6, -A, A, n), RISER);
  skin(out, 'concrete', arc(52.1, 4.6, -A, A, n), arc(52.1, -2, -A, A, n), RISER);
  skin(out, 'roof', arc(21.5, 8.32, -B, B, n), arc(37.4, 8.32, -B, B, n), GRAVEL);
  skin(out, 'glass', arc(37.4, 8.3, -B, B, n), arc(37.4, RIDGE[1], -B, B, n), GLASS2);
  if (detail > 0) {
    // The higher roof on the axis.
    const C = 27 * RAD,
      m = Math.max(4, Math.round(n / 4));
    skin(out, 'roof', arc(20.3, 10.05, -C, C, m), arc(37.45, 10.05, -C, C, m), GRAVEL2);
    for (const s of [-1, 1]) {
      const q = [on(20.3, s * C, 8.2), on(37.45, s * C, 8.2), on(37.45, s * C, 10.05), on(20.3, s * C, 10.05)];
      quad4(out, 'granite', ...(s > 0 ? q.reverse() : q), GRANITE2);
    }
    // Ridge cap.
    skin(out, 'metal', arc(37.15, 13.32, -A, A, n), arc(37.95, 13.2, -A, A, n), FRAME);
    skin(out, 'metal', arc(37.15, 13, -A, A, n), arc(37.15, 13.32, -A, A, n), FRAME);
  }
  if (detail > 1) {
    // The grid of the glass: about sixty rafters and the purlins.
    const lift = 0.09;
    const p = (a, t, w, up) => {
      const [r, y] = slope(t);
      return [r * Math.cos(a) - w * Math.sin(a), y + up, r * Math.sin(a) + w * Math.cos(a)];
    };
    const k = detail > 2 ? 64 : 32,
      w = detail > 2 ? 0.07 : 0.1;
    for (let i = 0; i <= k; i++) {
      const a = -A + (2 * A * i) / k;
      quad4(out, 'metal', p(a, 1, w, lift), p(a, 1, -w, lift), p(a, 0, -w, lift), p(a, 0, w, lift), i % 8 ? FRAME2 : FRAME);
      if (detail > 2) {
        quad4(out, 'metal', p(a, 1, w, 0), p(a, 1, w, lift), p(a, 0, w, lift), p(a, 0, w, 0), FRAME2);
        quad4(out, 'metal', p(a, 1, -w, lift), p(a, 1, -w, 0), p(a, 0, -w, 0), p(a, 0, -w, lift), FRAME2);
      }
      // The fins on the inner wall.
      if (Math.abs(a) < B && (detail > 2 || i % 2 === 0)) {
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const f = (y, v, r) => [r * c - v * s, y, r * s + v * c];
        const r1 = 37.2;
        quad4(out, 'metal', f(8.3, -0.07, r1), f(8.3, 0.07, r1), f(13.1, 0.07, r1), f(13.1, -0.07, r1), FRAME);
      }
    }
    for (let j = 1; j < (detail > 2 ? 7 : 4); j++) {
      const t = j / (detail > 2 ? 7 : 4);
      const [[r0, y0], [r1, y1]] = [slope(t - 0.004), slope(t + 0.004)];
      skin(out, 'metal', arc(r0, y0 + 0.07, -A, A, n), arc(r1, y1 + 0.07, -A, A, n), FRAME2);
    }
    // Vents on the flat roof.
    for (const [a, r, w, d, h] of [[-62, 30, 1.6, 1.2, 0.9], [-48, 31, 2.6, 1.6, 1.1], [58, 30, 1.8, 1.2, 0.9], [72, 29, 1.2, 1.2, 0.8], [44, 32, 1, 1, 1]]) {
      const [x, , z] = on(r, a * RAD, 0);
      abox(out, 'roof', [x - w / 2, 8.2, z - d / 2], [x + w / 2, 8.3 + h, z + d / 2], UNIT);
    }
  }
  // The two ends: the wedge between the slope and a leaning inner wall, over the entrance terrace.
  for (const s of [-1, 1]) {
    const IN = 32.6,
      Y = 3.2;
    const e = (r, y, a = A) => on(r, s * a, y);
    const flip = (q) => (s > 0 ? q : q.reverse());
    // The end face and the leaning wall.
    const face = [e(IN, Y), e(RIDGE[0], RIDGE[1]), e(FOOT[0], FOOT[1]), e(FOOT[0], Y - 1)];
    tri(out, 'glass', ...flip([face[0], face[1], face[2]]), PANE);
    tri(out, 'glass', ...flip([e(IN, Y - 1), face[2], face[3]]), PANE);
    tri(out, 'glass', ...flip([e(IN, Y - 1), e(IN, Y), face[2]]), PANE);
    quad4(out, 'glass', ...flip([e(IN, Y - 1, B), e(RIDGE[0], RIDGE[1], B), e(RIDGE[0], RIDGE[1]), e(IN, Y - 1)]), GLASS2);
    // The glazed link back to the drum under the flat roof.
    quad4(out, 'glass', ...flip([e(21.5, Y - 1, B), e(21.5, 8.3, B), e(37, 8.3, B), e(37, Y - 1, B)]), GLASS2);
    if (detail > 1) {
      // Frames of the end face: horizontals, verticals and the two white edges.
      const G = facade([e(0, 0)[0], e(0, 0)[2]], [Math.cos(A), s * Math.sin(A)]);
      const outwards = -(G.normal[0] * 1) > 0 ? 1 : -1;
      const u = (r) => r;
      const line = (ra, ya, rb, yb, w, color) => {
        // A bar in the plane of the face, just before it.
        const d = 0.12 * outwards;
        const [dx, dy] = [rb - ra, yb - ya],
          l = Math.hypot(dx, dy),
          [nx, ny] = [(-dy / l) * w, (dx / l) * w];
        const q = [G.P(u(ra + nx), ya + ny, d), G.P(u(rb + nx), yb + ny, d), G.P(u(rb - nx), yb - ny, d), G.P(u(ra - nx), ya - ny, d)];
        const [a, b, c] = q;
        const normalX = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
        quad4(out, 'metal', ...(normalX < 0 ? q : q.reverse()), color);
      };
      line(RIDGE[0], RIDGE[1], FOOT[0], FOOT[1], 0.16, FRAME);
      line(IN, Y, RIDGE[0], RIDGE[1], 0.16, FRAME);
      const left = (y) => IN + ((RIDGE[0] - IN) * (y - Y)) / (RIDGE[1] - Y),
        right = (y) => (y < FOOT[1] ? FOOT[0] : FOOT[0] - ((FOOT[0] - RIDGE[0]) * (y - FOOT[1])) / (RIDGE[1] - FOOT[1]));
      for (const y of [5.8, 8.3, 10.8]) line(left(y), y, right(y), y, 0.06, FRAME2);
      for (let r = 35.4; r < 51; r += detail > 2 ? 2.3 : 4.6) {
        const head = r < RIDGE[0] ? Y + ((RIDGE[1] - Y) * (r - IN)) / (RIDGE[0] - IN) : RIDGE[1] - ((RIDGE[1] - FOOT[1]) * (r - RIDGE[0])) / (FOOT[0] - RIDGE[0]);
        line(r, Y, r, head - 0.1, 0.06, FRAME2);
      }
      fbox2(out, G, outwards, 36.4, 38.6, Y, 5.7, 0.14, RAIL);
    }
  }
}
/** A flat plate before a face whose outside may be on either side of its facade. */
function fbox2(out, G, sign, u0, u1, y0, y1, d, color) {
  const q = [G.P(u0, y0, d * sign), G.P(u1, y0, d * sign), G.P(u1, y1, d * sign), G.P(u0, y1, d * sign)];
  quad4(out, 'metal', ...(sign > 0 ? q : q.reverse()), color);
}

/** The entrance terraces before the pavilion's ends, with their low granite walls that run out into the lawn. */
function wings(out, detail) {
  for (const s of [-1, 1]) {
    const Z = (z) => s * z;
    const box = (slot, x0, x1, z0, z1, y0, y1, color, o = { bottom: false }) => abox(out, slot, [x0, y0, Math.min(Z(z0), Z(z1))], [x1, y1, Math.max(Z(z0), Z(z1))], color, o);
    box('concrete', -7.4, 0.6, 22.6, 51.4, -1.5, 3.25, PAVING);
    if (detail === 0) {
      box('granite', -7.8, -7.3, 29.4, 50, -1.5, 3.7, GRANITE[1]);
      continue;
    }
    // The wall: level along the terrace, then sinking to the plaza.
    const ring = [[29.4, 3.75], [48.6, 3.75], [66, 0.35], [66, -1.5], [29.4, -1.5]];
    const at = ([z, y], x) => [x, y, Z(z)];
    const [X0, X1] = [-7.9, -7.3];
    const q = (a, b, c, d, color) => quad4(out, 'granite', ...(s > 0 ? [a, b, c, d] : [d, c, b, a]), color);
    for (const [x, f] of [[X0, 1], [X1, -1]]) {
      const v = ring.map((p) => at(p, x));
      const t = [[v[0], v[1], v[4]], [v[1], v[3], v[4]], [v[1], v[2], v[3]]];
      for (const [i, [a, b, c]] of t.entries()) tri(out, 'granite', ...(f * s > 0 ? [a, c, b] : [a, b, c]), GRANITE[i % 3]);
    }
    q(at(ring[0], X0), at(ring[1], X0), at(ring[1], X1), at(ring[0], X1), COPING);
    q(at(ring[1], X0), at(ring[2], X0), at(ring[2], X1), at(ring[1], X1), COPING);
    q(at(ring[2], X0), at(ring[3], X0), at(ring[3], X1), at(ring[2], X1), GRANITE[0]);
    q(at(ring[4], X0), at(ring[0], X0), at(ring[0], X1), at(ring[4], X1), GRANITE[0]);
    // Stairs up from the terrace beside the drum.
    const n = [0, 2, 6, 10][detail];
    for (let i = 0; i < n; i++) box('concrete', -13.4 + (5.9 * i) / n, -7.3, 23.4, 29.3, -1.5, 1.5 + (1.75 * (i + 1)) / n, i % 2 ? STEP : PAVING);
    // The way in to the south, and a window to the north.
    const door = s > 0 ? [36.4, 46.6, 0.15, 2.75] : [33.6, 40, 0.9, 2.7];
    box('glass', -8.05, -7.7, door[0], door[1], door[2], door[3], PANE, { bottom: true });
    if (detail > 1) {
      for (let i = 1; i < 6; i++) {
        const z = door[0] + ((door[1] - door[0]) * i) / 6;
        box('metal', -8.15, -8, z - 0.06, z + 0.06, door[2], door[3], FRAME, { bottom: true });
      }
      // The railing on the terrace: posts and two rails.
      for (let i = 0; i <= 10; i++) box('metal', -7.65, -7.55, 29.6 + i * 1.88, 29.7 + i * 1.88, 3.7, 4.85, RAIL);
      box('metal', -7.66, -7.54, 29.5, 48.6, 4.8, 4.9, RAIL, { bottom: true });
    }
  }
}

/** The way up from the drive: the round terrace behind its hedges, the lawns and the two flights of stairs. */
function approach(out, detail) {
  const [T0, T1] = [101 * RAD, 259 * RAD];
  const n = [8, 12, 24, 40][detail];
  const TOP = 1.5;
  skin(out, 'concrete', arc(21, TOP, T0, T1, n), arc(35.9, TOP, T0, T1, n), PAVING);
  skin(out, 'concrete', arc(35.9, TOP, T0, T1, n), arc(35.9, -1.5, T0, T1, n), CAST);
  if (detail === 0) {
    quad4(out, 'concrete', [-38, 0, -8], [-38, 0, 8], [-24, 3.7, 8], [-24, 3.7, -8], STEP);
    return;
  }
  const m = Math.max(6, Math.round(n / 3));
  for (const s of [-1, 1]) {
    const span = (a, b) => (s < 0 ? [(180 + a) * RAD, (180 + b) * RAD] : [(180 - b) * RAD, (180 - a) * RAD]);
    // A bank of hedge that slopes down to the drive.
    const [h0, h1] = span(15.5, 74);
    const at = (r, y) => arc(r, y, h0, h1, m);
    skin(out, 'dark', at(33.3, TOP - 0.1).reverse(), at(33.5, 2.75).reverse(), HEDGE);
    skin(out, 'dark', at(33.5, 2.75), at(35.3, 2.45), HEDGE);
    skin(out, 'dark', at(35.3, 2.45), at(37.6, -0.4), HEDGE);
    for (const [a, f] of [[h0, 1], [h1, -1]]) {
      const v = [on(33.3, a, TOP - 0.1), on(33.5, a, 2.75), on(35.3, a, 2.45), on(37.6, a, -0.4)];
      for (const q of [[v[0], v[1], v[2]], [v[0], v[2], v[3]]]) tri(out, 'dark', ...(f > 0 ? q : q.reverse()), HEDGE);
    }
    // The lawns against the drum.
    const [l0, l1] = span(19, 62);
    skin(out, 'dark', arc(22, TOP + 0.12, l0, l1, m), arc(29.6, TOP + 0.12, l0, l1, m), LAWN);
    skin(out, 'dark', arc(29.6, TOP + 0.12, l0, l1, m), arc(29.6, TOP - 0.2, l0, l1, m), LAWN);
  }
  const flight = (x0, x1, half, y0, y1, count) => {
    for (let i = 0; i < count; i++) abox(out, 'concrete', [x0 + ((x1 - x0) * i) / count, y0 - 1.5, -half], [x1, y0 + ((y1 - y0) * (i + 1)) / count, half], i % 2 ? STEP : PAVING, { bottom: false });
  };
  flight(-39.4, -35.7, 8.6, 0, TOP, [0, 2, 5, 9][detail]);
  flight(-31, -23.9, 7, TOP, 3.7, [0, 3, 7, 13][detail]);
  abox(out, 'concrete', [-24, 0, -7], [-22, 3.7, 7], PAVING, { bottom: false });
  // Stepped granite blocks beside both flights.
  for (const s of [-1, 1]) {
    const block = (x0, x1, z0, z1, y) => abox(out, 'granite', [x0, -1.5, Math.min(s * z0, s * z1)], [x1, y, Math.max(s * z0, s * z1)], GRANITE[(Math.round(x0) + 60) % 3], { bottom: false });
    for (const [x0, x1, y] of [[-39.9, -38.2, 1.3], [-38.2, -36.6, 2.1], [-36.6, -34.8, 2.75]]) block(x0, x1, 8.6, 10.1, y);
    for (const [x0, x1, y] of [[-31.4, -29.2, 2.6], [-29.2, -27, 3.4], [-27, -24.8, 4.2], [-24.8, -22.4, 4.9]]) block(x0, x1, 7, 8.4, y);
  }
  if (detail > 2) for (const z of [-3.5, 0, 3.5]) for (const [x0, y0, x1, y1] of [[-39.2, 0.1, -35.9, 1.5], [-30.8, 1.6, -24.2, 3.7]]) {
    const q = (dz) => [[x0, y0 + 0.95, z + dz], [x1, y1 + 0.95, z + dz], [x1, y1 + 1.05, z + dz], [x0, y0 + 1.05, z + dz]];
    quad4(out, 'metal', ...q(0.05), RAIL);
    quad4(out, 'metal', ...q(-0.05).reverse(), RAIL);
    quad4(out, 'metal', [x0, y0 + 1.05, z + 0.05], [x1, y1 + 1.05, z + 0.05], [x1, y1 + 1.05, z - 0.05], [x0, y0 + 1.05, z - 0.05], RAIL);
    for (const [x, y] of [[x0, y0], [x1, y1]]) abox(out, 'metal', [x - 0.05, y - 0.3, z - 0.05], [x + 0.05, y + 1, z + 0.05], RAIL);
  }
}

/** The Doane Observatory: a round concrete house with ivy, and the ribbed metal turret with its slanting lid. */
function doane(out, detail) {
  const C = [73.3, 0.1];
  const s = [8, 12, 24, 40][detail];
  lathe(out, 'concrete', C, [[-3.5, 6.5, 6.5], [4.9, 6.5, 6.5]], s, CAST, { capTop: detail < 2 });
  if (detail > 1) {
    lathe(out, 'concrete', C, [[4.9, 6.6, 6.6], [5.25, 6.6, 6.6], [5.25, 6, 6], [4.3, 6, 6]], s, PAVING, { capTop: true });
    // Ivy on the north and west, slot windows to the lake, the white door.
    const shell = (a0, a1, y0, y1, color, r = 6.58) => {
      const m = Math.max(2, Math.round((a1 - a0) / 15));
      const line = (y) => Array.from({ length: m + 1 }, (_, i) => {
        const a = (a0 + ((a1 - a0) * i) / m) * RAD;
        return [C[0] + r * Math.cos(a), y, C[1] + r * Math.sin(a)];
      });
      skin(out, 'dark', line(y1), line(y0), color);
    };
    shell(195, 285, -1, 4.7, IVY);
    shell(285, 330, -1, 3.4, IVY);
    shell(130, 165, -1, 4.2, IVY);
    shell(172, 188, -0.6, 2.4, rgb('d5d5d0'), 6.62);
    for (const a of [-38, -25, -6, 7, 24, 37]) shell(a, a + 7, 0.2, 2.9, GLASS2, 6.6);
  }
  // The turret, cut off by a slanting plane that is high to the south.
  const n = [8, 12, 24, 48][detail],
    r = 3.75;
  const y = (z) => 7.85 + (1.45 * z) / r;
  for (let i = 0; i < n; i++) {
    const p = (k) => {
      const a = (k / n) * TAU;
      return [r * Math.cos(a), r * Math.sin(a)];
    };
    const [a, b] = [p(i), p(i + 1)];
    const v = ([x, z], h) => [C[0] + x, h, C[1] + z];
    const color = RIBBED[detail > 1 ? i % 2 : 0];
    quad4(out, 'metal', v(b, 4), v(a, 4), v(a, y(a[1])), v(b, y(b[1])), color);
    tri(out, 'metal', v([0, 0], y(0)), v(b, y(b[1])), v(a, y(a[1])), RIBBED[0]);
  }
}

/** Radius of the top edge of the steps and of the edge over the water, by angle round the dome. */
const SHORE = [
  [-150, 80.7, 97], [-140, 80.9, 97], [-120, 81.4, 97.2], [-100, 81.9, 97.9], [-90, 82.2, 98.2], [-80, 82.4, 98.5], [-60, 83, 98.7], [-40, 83.3, 99.1],
  [-20, 83.4, 98.8], [0, 83.5, 99.4], [20, 83.6, 99.2], [40, 83.4, 99.2], [60, 83.2, 98.8],
];
/** The section of the steps: metres outwards from their top edge, and height; `null` is the edge over the water. */
const SECTION = [[-2.2, -7], [-2.2, -2.8], [0, -2.8], [0, -3.6], [1.9, -3.6], [1.9, -4.3], [3.8, -4.3], [3.8, -4.75], [5.5, -4.75], [5.5, -5.4], [7.2, -5.4], [7.2, -6.55], [null, -6.9], [null, -14]];
const SHORT = [[-2.2, -7], [-2.2, -2.8], [0, -2.8], [0, -3.6], [2.8, -3.75], [2.8, -4.6], [5.5, -4.75], [7.2, -6.45], [null, -6.9], [null, -14]];
const BLUNT = [[-2.2, -7], [-2.2, -2.8], [0, -2.8], [7.2, -6.5], [null, -6.9], [null, -14]];
/** The causeway's own section farther west, with a higher and narrower ledge. */
const WEST = [[-2.2, -7], [-2.2, -2.75], [0, -2.75], [0, -3.5], [4, -3.65], [4, -4.3], [6, -4.3], [6, -4.9], [8, -4.9], [8, -5.55], [12.4, -5.75], [12.4, -14]];
const WEST2 = [[-2.2, -7], [-2.2, -2.75], [0, -2.75], [0, -3.5], [4, -3.65], [8, -5.4], [12.4, -5.75], [12.4, -14]];

const NORTH = -43,
  SOUTH = 44,
  SEAM = -317.6;
function shoreAt(a, k) {
  const i = Math.max(1, Math.min(SHORE.length - 1, SHORE.findIndex((w) => w[0] >= a)));
  const [p, q] = [SHORE[i - 1], SHORE[i]],
    t = (a - p[0]) / (q[0] - p[0]);
  return p[k] + (q[k] - p[k]) * t;
}
/** The line `off` metres outside the top edge of the steps (`null`: over the water), from the causeway round the point to z = `end`. */
function shoreLine(off, end, detail) {
  const radius = (a) => (off === null ? shoreAt(a, 2) : shoreAt(a, 1) + off);
  const z = NORTH - (off ?? 15),
    x = SOUTH + (off ?? 15.4);
  let [a0, a1] = [-145, 55];
  for (let i = 0; i < 6; i++) {
    a0 = -180 - Math.asin(z / radius(a0)) / RAD;
    a1 = Math.acos(x / radius(a1)) / RAD;
  }
  const n = [12, 26, 50, 100][detail];
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n,
      r = radius(a);
    return [r * Math.cos(a * RAD), r * Math.sin(a * RAD)];
  });
  return [[SEAM, z], ...curve, [x, end]];
}

function sweep(out, section, lines, detail) {
  const up = (pts, y) => pts.map(([x, z]) => [x, y, z]);
  for (let j = 0; j + 1 < section.length; j++) {
    const [[, y0], [, y1]] = [section[j], section[j + 1]];
    const last = j === section.length - 2,
      riser = section[j][0] === section[j + 1][0];
    if (last && detail > 2) piling(out, lines[j], y0);
    else skin(out, last ? 'dark' : 'concrete', up(lines[j], y0), up(lines[j + 1], y1), last ? PILE : j === section.length - 3 ? LEDGE : riser ? RISER : [STEP, STEP2][(j >> 1) % 2]);
  }
}
/** Sheet piling: a cap and folds of half a metre's depth. */
function piling(out, line, y) {
  const up = (pts, h) => pts.map(([x, z]) => [x, h, z]);
  skin(out, 'dark', up(line, y + 0.03), up(line, y - 0.6), PILE2);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i + 1], line[i]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const F = facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    const n = Math.max(1, Math.round(L / 2));
    quad4(out, 'dark', F.P(0, -10, -0.55), F.P(L, -10, -0.55), F.P(L, y - 0.55, -0.55), F.P(0, y - 0.55, -0.55), PILE);
    for (let j = 0; j < n; j++) {
      const [u0, u1] = [(j / n) * L, ((j + 0.5) / n) * L];
      quad4(out, 'dark', F.P(u0, -10, -0.08), F.P(u1, -10, -0.08), F.P(u1, y - 0.58, -0.08), F.P(u0, y - 0.58, -0.08), PILE2);
      quad4(out, 'dark', F.P(u0, -10, -0.6), F.P(u0, -10, -0.08), F.P(u0, y - 0.58, -0.08), F.P(u0, y - 0.58, -0.6), PILE);
      quad4(out, 'dark', F.P(u1, -10, -0.08), F.P(u1, -10, -0.6), F.P(u1, y - 0.58, -0.6), F.P(u1, y - 0.58, -0.08), PILE);
    }
  }
}

/** The stepped edge of the land, and the stone breakwater that carries it on to the south. */
function shore(out, detail) {
  const END = 106;
  const section = [BLUNT, SHORT, SECTION, SECTION][detail];
  sweep(out, section, section.map(([off]) => shoreLine(off, END, detail)), detail);
  // The causeway farther west.
  const west = detail < 2 ? WEST2 : WEST;
  sweep(out, west, west.map(([off]) => [[-493, -41.6 - off], [SEAM, -41.6 - off]]), detail);
  const cap = (profile, y, flip) => {
    // A closed end: every tread's column down to the bed.
    for (let j = 0; j + 1 < profile.length; j++) {
      const [[p, y0], [q, y1]] = [profile[j], profile[j + 1]];
      if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1e-6) continue;
      const f = [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], y1, q[1]], [p[0], y0, p[1]]];
      quad4(out, 'concrete', ...(flip ? f.reverse() : f), RISER);
    }
  };
  cap(west.slice(1, -1).map(([off, y]) => [[-493, -41.6 - off], y]), -14, false);
  cap(section.slice(1, -1).map(([off, y]) => [[SOUTH + (off ?? 15.4), END], y]), -14, true);
  // Where the two sections meet the lower ledge ends against the higher one.
  cap([[[SEAM, -41.6 - 8], -5.55], [[SEAM, -41.6 - 12.4], -5.75]], -14, true);
  // The breakwater: a crest with steps down to both sides, and a low flat end.
  const E = 168.5;
  for (const [x0, x1, y] of [[41.8, 44, -5.5], [44, 45.9, -4.9], [45.9, 47.8, -4.2], [47.8, 49.5, -4.75], [49.5, 51.2, -5.4]]) abox(out, 'concrete', [x0, -14, END - 0.5], [x1, y, E], y < -5 ? STEP2 : STEP, { bottom: false });
  abox(out, 'concrete', [51.2, -14, END - 0.5], [59.35, -6.65, E], LEDGE, { bottom: false });
  abox(out, 'concrete', [41.8, -14, E], [59.35, -6.75, 175.6], LEDGE, { bottom: false });
}

function build(out, detail) {
  planetarium(out, detail);
  front(out, detail);
  pavilion(out, detail);
  wings(out, detail);
  approach(out, detail);
  doane(out, detail);
  shore(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'granite', 'metal', 'glass', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
