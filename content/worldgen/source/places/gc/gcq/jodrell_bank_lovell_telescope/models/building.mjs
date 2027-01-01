/**
 * The Lovell Telescope at Jodrell Bank, tipped to 42 degrees: a 76.2 m white bowl hung between two lattice
 * towers that ride on a double circular railway, with the old bowl's plates and ribs behind the new surface,
 * the cage round its rim, and the two half-circle "wheel" girders that carry a third of the weight on the
 * bogies at the centre.
 *
 * Frame: +Z is the way the bowl points (compass 150 degrees), X the elevation axis, Y = 0 the rails' ground.
 * The bowl has its own axes: u along X, v up the bowl, w out along the beam, from the middle of the
 * elevation axis 50.5 m up (`dish(u, v, w)`). Every strut names the detail from which it is drawn, so the
 * lower levels keep the main members, drawn stouter. `detail`: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  bowl: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const WHITE = rgb('e9edef'),
  LIGHT = rgb('dfe4e7'),
  FACE = rgb('eff2f4'),
  SEAM = rgb('dee2e4'),
  BAND = rgb('d9dee1'),
  PLATE = rgb('b0b7b4'),
  PLATE2 = rgb('a2aaa7'),
  HUT = rgb('e3e5e3'),
  RIBBED = rgb('cfd2d1'),
  DARK = rgb('3a4043'),
  RAIL = rgb('7b6f66'),
  BED = rgb('aaa598');

const AXIS = 50.5,
  R = 38.1,
  TILT = (42 * Math.PI) / 180,
  CA = Math.cos(TILT),
  SA = Math.sin(TILT);
const dish = (u, v, w) => [u, AXIS + v * CA + w * SA, w * CA - v * SA];
/** Round the bowl: radius, angle from +u towards +v, height along the beam. */
const polar = (r, a, w) => dish(r * Math.cos(a), r * Math.sin(a), w);
const deg = (d) => (d * Math.PI) / 180;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Height of the white surface and of the old bowl behind it, along the beam. */
const face = (r) => 9.5 + (r * r) / 91.6;
const old = (r) => 2.95 + (r * r) / 76.2;
const RIM = face(R);

/** A strut without end faces: square up close, three-sided from farther off. */
const tube = (out, a, b, w, sides, color) => {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    x = d.map((v) => v / l);
  const up = Math.abs(x[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let s = c(x, up);
  const m = Math.hypot(...s);
  s = s.map((v) => v / m);
  const t = c(x, s);
  const r = sides === 4 ? w * 0.707 : w * 0.62,
    turn = sides === 4 ? Math.PI / 4 : -Math.PI / 2;
  const at = (p, k) => {
    const g = turn + (k / sides) * Math.PI * 2;
    return p.map((v, i) => v + r * (s[i] * Math.cos(g) + t[i] * Math.sin(g)));
  };
  for (let k = 0; k < sides; k++) quad4(out, 'steel', at(a, k), at(a, k + 1), at(b, k + 1), at(b, k), color);
};

/** Struts of one level: `s(from, a, b, width)` draws from detail `from` up; far levels are stouter. */
const struts = (out, detail) => {
  const grow = [2.4, 1.6, 1.15, 1][detail];
  return (from, a, b, width, color = WHITE) => {
    if (detail < from) return;
    const w = Math.max(width * grow, detail > 2 ? 0.24 : 0.3);
    tube(out, a, b, w, detail > 2 ? 4 : 3, color);
  };
};

function bowl(out, detail) {
  const n = [18, 28, 56, 120][detail],
    m = [2, 3, 6, 15][detail];
  const ring = (k) => (k / n) * Math.PI * 2;
  const radii = Array.from({ length: m + 1 }, (_, j) => R * Math.pow(j / m, 0.8));
  for (let k = 0; k < n; k++) {
    const [a, b] = [ring(k), ring(k + 1)];
    for (let j = 0; j < m; j++) {
      const [r0, r1] = [radii[j], radii[j + 1]];
      const p = [polar(r1, a, face(r1)), polar(r1, b, face(r1)), polar(r0, b, face(r0)), polar(r0, a, face(r0))];
      if (j === 0) tri(out, 'bowl', p[0], p[1], p[2], FACE);
      else quad4(out, 'bowl', ...p, FACE);
    }
    // The deep rim: a band of corrugated plate with a rounded lip.
    const lip = detail > 1 ? [[R, RIM], [R + 0.3, RIM + 0.12], [R + 0.45, RIM - 0.2], [R + 0.45, RIM - 3.1], [R - 0.2, RIM - 3.3]] : [[R, RIM], [R + 0.45, RIM], [R + 0.45, RIM - 3.2], [R - 0.2, RIM - 3.3]];
    for (let j = 0; j + 1 < lip.length; j++) {
      const [q, r] = [lip[j], lip[j + 1]];
      quad4(out, 'bowl', polar(r[0], a, r[1]), polar(r[0], b, r[1]), polar(q[0], b, q[1]), polar(q[0], a, q[1]), j < 1 ? FACE : BAND);
    }
  }
  // Plates of the old bowl, seen from behind.
  const sides = detail > 1 ? 32 : 16,
    back = detail > 2 ? [0, 8, 15, 21, 26, 30.5, 34.5, R - 0.2] : detail > 1 ? [0, 12, 21, 29, R - 0.2] : [0, 22, R - 0.2];
  for (let k = 0; k < sides; k++) {
    const [a, b] = [(k / sides) * Math.PI * 2, ((k + 1) / sides) * Math.PI * 2];
    for (let j = 0; j + 1 < back.length; j++) {
      const [r0, r1] = [back[j], back[j + 1]];
      const w = (r) => (r > R - 0.5 ? RIM - 3.25 : old(r));
      const p = [polar(r0, a, w(r0)), polar(r0, b, w(r0)), polar(r1, b, w(r1)), polar(r1, a, w(r1))];
      const c = (j + k) % 2 ? PLATE : PLATE2;
      if (j === 0) tri(out, 'bowl', p[0], p[2], p[3], c);
      else quad4(out, 'bowl', ...p, c);
    }
  }
  if (detail > 1) {
    // Seams of the white plates, only just visible.
    const seam = (a, r0, r1) => {
      const steps = 5,
        w = detail > 2 ? 0.07 : 0.1;
      for (let j = 0; j < steps; j++) {
        const p = (t) => {
          const r = r0 + (r1 - r0) * t;
          return [r, w / r];
        };
        const [x, y] = [p(j / steps), p((j + 1) / steps)];
        quad4(out, 'bowl', polar(y[0], a - y[1], face(y[0]) + 0.05), polar(y[0], a + y[1], face(y[0]) + 0.05), polar(x[0], a + x[1], face(x[0]) + 0.05), polar(x[0], a - x[1], face(x[0]) + 0.05), SEAM);
      }
    };
    const many = detail > 2 ? 32 : 16;
    for (let k = 0; k < many; k++) seam(((k + 0.5) / many) * Math.PI * 2, k % 2 ? 19 : 8, R - 0.3);
    if (detail > 2)
      for (const r of [8, 19, 29])
        for (let k = 0; k < 64; k++) {
          const [a, b] = [(k / 64) * Math.PI * 2, ((k + 1) / 64) * Math.PI * 2];
          quad4(out, 'bowl', polar(r + 0.07, a, face(r + 0.07) + 0.05), polar(r + 0.07, b, face(r + 0.07) + 0.05), polar(r - 0.07, b, face(r - 0.07) + 0.05), polar(r - 0.07, a, face(r - 0.07) + 0.05), SEAM);
        }
  }
}

/** The lattice mast at the middle of the bowl with the focus box on its end. */
function mast(out, detail) {
  const s = struts(out, detail);
  const foot = 9.4,
    head = 31;
  const half = (w) => (w < foot + 4 ? 2.4 - ((w - foot) / 4) * 1.35 : 1.05 - ((w - foot - 4) / 18) * 0.35);
  const at = (k, w) => dish([-1, 1, 1, -1][k % 4] * half(w), [-1, -1, 1, 1][k % 4] * half(w), w);
  if (detail < 2) beam(out, 'steel', dish(0, 0, foot), dish(0, 0, head), detail ? 1.5 : 2, detail ? 1.5 : 2, WHITE);
  else {
    const bays = detail > 2 ? [9.4, 11.4, 13.4, 15.4, 17.4, 19.4, 21.4, 23.4, 25.4, 27.4, 29.2, 31] : [9.4, 13.4, 18, 22.4, 26.8, 31];
    for (let j = 0; j + 1 < bays.length; j++)
      for (let k = 0; k < 4; k++) {
        const [w0, w1] = [bays[j], bays[j + 1]];
        s(2, at(k, w0), at(k, w1), 0.3);
        s(2, at(k + (j % 2), w0), at(k + 1 - (j % 2), w1), 0.2, LIGHT);
        s(3, at(k, w1), at(k + 1, w1), 0.2, LIGHT);
      }
  }
  const box = (a, b, c) => {
    const p = (i) => dish(i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]);
    for (const [i, j, k, l] of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]) quad4(out, 'steel', p(i), p(j), p(k), p(l), c);
  };
  box([-1.7, -1.7, head], [1.7, 1.7, head + 1.5], HUT);
  if (detail > 1) {
    box([-1.0, -1.0, head + 1.5], [1.0, 1.0, head + 2.3], LIGHT);
    box([-2.2, -2.2, head - 0.35], [2.2, 2.2, head], LIGHT);
    box([-1.72, -0.6, head + 0.4], [-1.68, 0.6, head + 1.1], DARK);
    box([1.68, -0.6, head + 0.4], [1.72, 0.6, head + 1.1], DARK);
  }
}

/** Everything behind the bowl: radial ribs, the cage round the rim, the arms to the trunnions. */
function frame(out, detail) {
  const s = struts(out, detail);
  const N = 16,
    A = (k) => ((k + 0.5) / N) * Math.PI * 2;
  const top = (k, d = 0) => polar(R - 0.4, A(k) + d, RIM - 3.3),
    mid = (k, d = 0) => polar(38.6, A(k) + d, 13),
    low = (k, d = 0) => polar(37, A(k) + d, 4.2);
  const half = Math.PI / N;
  for (let k = 0; k < N; k++) {
    const n = k + 1;
    // Cage: posts, two rings and the triangles between.
    s(k % 2, top(k), low(k), 0.62);
    s(1, low(k), low(n), 0.62);
    s(2, mid(k), mid(n), 0.42, LIGHT);
    s(1, top(k, half), low(k), 0.42);
    s(2, top(k, half), low(n), 0.42);
    s(3, mid(k), top(k, half), 0.28, LIGHT);
    s(3, mid(n), top(k, half), 0.28, LIGHT);
    s(3, mid(k), low(k, half), 0.28, LIGHT);
    s(3, mid(n), low(k, half), 0.28, LIGHT);
    // Rib: upper chord on the old plates, lower chord deep behind, web between.
    const chord = [
      [36.6, 4.2],
      [30.5, 2.4],
      [24.5, 0.2],
      [18.5, -1.6],
      [12.5, -2.9],
      [6.5, -3.7],
    ];
    const skin = [35.5, 33, 27.5, 21.5, 15.5, 9.5];
    const c = (j) => polar(chord[j][0], A(k), chord[j][1]),
      p = (j) => polar(skin[j], A(k), old(skin[j]) - 0.25);
    for (let j = 0; j < 5; j++) {
      s(1, c(j), c(j + 1), 0.5);
      s(3, p(j), p(j + 1), 0.36, LIGHT);
      s(2, c(j), p(j + 1), 0.3, LIGHT);
      s(2, c(j + 1), p(j + 1), 0.3, LIGHT);
    }
    s(2, c(0), p(0), 0.34, LIGHT);
    // Rings between the ribs.
    const d = (j, q) => polar(chord[j][0], A(k + q), chord[j][1]),
      e = (j, q) => polar(skin[j], A(k + q), old(skin[j]) - 0.25);
    for (const j of [1, 2, 3, 4]) {
      s(j % 2 ? 2 : 3, d(j, 0), d(j, 1), 0.34, LIGHT);
      s(3, d(j, k % 2), d(j - 1, 1 - (k % 2)), 0.26, LIGHT);
      s(3, e(j, 0), e(j, 1), 0.26, LIGHT);
      s(3, d(j, 0), e(j, 1), 0.24, LIGHT);
    }
    // Purlins under the plates between two ribs.
    s(3, polar(36, A(k) + half, old(36) - 0.3), polar(12, A(k) + half, old(12) - 0.3), 0.26, LIGHT);
  }
  // Hub that ties the ribs, and the arms out to the trunnions.
  for (let k = 0; k < 8; k++) {
    const [a, b] = [(k / 8) * Math.PI * 2, ((k + 1) / 8) * Math.PI * 2];
    s(1, polar(6.5, a, -3.7), polar(6.5, b, -3.7), 0.6);
    s(3, polar(6.5, a, -3.7), polar(6.5, b, old(6.5) - 0.3), 0.34, LIGHT);
  }
  for (const x of [-1, 1]) {
    const t = (v, w) => dish(x * 41.5, v, w);
    for (const [v, w] of [[-1.6, 0], [1.6, 0]]) {
      s(0, t(v, w), dish(x * 8.5, v * 1.6, -1), 0.8);
      s(1, t(v, w), polar(37, x > 0 ? deg(v * 7) : Math.PI - deg(v * 7), 4.2), 0.6);
      s(1, t(v, w), polar(37, x > 0 ? deg(v * 21) : Math.PI - deg(v * 21), 4.2), 0.5);
      s(2, t(v, w), polar(38.6, x > 0 ? deg(v * 14) : Math.PI - deg(v * 14), 13), 0.4);
    }
    const steps = 6;
    for (let j = 0; j < steps; j++) {
      const q = (i, v) => dish(x * (41.5 - (33 * i) / steps), v * (1.6 + (i / steps) * 0.96), (-1 * i) / steps);
      s(2, q(j, -1), q(j, 1), 0.34, LIGHT);
      s(2, q(j, j % 2 ? -1 : 1), q(j + 1, j % 2 ? 1 : -1), 0.34, LIGHT);
      s(3, q(j, 1), polar(41.5 - (33 * (j + 0.5)) / steps - 4, x > 0 ? 0 : Math.PI, 1), 0.28, LIGHT);
    }
    beam(out, 'steel', dish(x * 40.4, 0, 0), dish(x * 45, 0, 0), detail ? 3.2 : 4, detail ? 3.2 : 4, HUT);
  }
}

/** The two half-circle girders and the lattice between them: the "bicycle wheel". */
function wheel(out, detail) {
  const s = struts(out, detail);
  const U = 8.5,
    OUT = 38.4,
    IN = 33.2;
  const n = [8, 12, 18, 24][detail];
  const at = (u, r, f) => dish(u, r * Math.sin(f), -r * Math.cos(f));
  const F = (i) => deg(-92 + (184 * i) / n);
  for (let i = 0; i < n; i++) {
    const [a, b] = [F(i), F(i + 1)];
    for (const u of [-U, U]) {
      // The running face is a deep plate girder; the inner chord and web are lattice.
      s(0, at(u, OUT, a), at(u, OUT, b), 0.95);
      s(1, at(u, IN, a), at(u, IN, b), 0.5);
      s(1, at(u, i % 2 ? OUT : IN, a), at(u, i % 2 ? IN : OUT, b), 0.36, LIGHT);
      s(3, at(u, IN, a), at(u, OUT, a), 0.28, LIGHT);
    }
    // Ladder between the two girders.
    s(1, at(-U, OUT, a), at(U, OUT, a), 0.42);
    s(2, at(-U, IN, a), at(U, IN, a), 0.36, LIGHT);
    s(2, at(i % 2 ? U : -U, OUT, a), at(i % 2 ? -U : U, OUT, b), 0.34, LIGHT);
    s(3, at(i % 2 ? -U : U, OUT, a), at(i % 2 ? U : -U, OUT, b), 0.3, LIGHT);
    s(3, at(-U, OUT, a), at(U, IN, a), 0.24, LIGHT);
    s(3, at(U, OUT, a), at(-U, IN, a), 0.24, LIGHT);
    s(3, at(0, OUT, a), at(0, OUT, b), 0.26, LIGHT);
  }
  // Past the elevation axis the girders run straight on up the cage to the rim.
  for (const v of [-1, 1])
    for (const [i, [w0, w1]] of [[0.8, 7.6], [7.6, 14.4], [14.4, RIM - 3.3]].entries()) {
      const p = (u, w) => dish(u, v * (38.4 - Math.max(0, w - 12) * 0.08), w);
      for (const u of [-U, U]) s(0, p(u, w0), p(u, w1), 0.85);
      s(1, p(-U, w0), p(U, w0), 0.4);
      s(2, p(i % 2 ? U : -U, w0), p(i % 2 ? -U : U, w1), 0.34, LIGHT);
      s(3, p(i % 2 ? -U : U, w0), p(i % 2 ? U : -U, w1), 0.3, LIGHT);
      for (const u of [-U, U]) {
        s(2, p(u, w0), dish(u, v * (32.6 - (w0 > 5 ? 0 : 0)), Math.min(w0 + 1, old(32) - 1)), 0.32, LIGHT);
        s(3, p(u, w1), dish(u, v * 32.6, Math.min(w0 + 1, old(32) - 1)), 0.28, LIGHT);
      }
    }
  for (const u of [-U, U]) for (const v of [-1, 1]) s(1, at(u, IN, deg(v * 92)), dish(u, v * 32.6, 1.8), 0.5);
  // Spokes from the girders' inner chord to the hub and out to the ribs and the cage.
  for (const f of [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75])
    for (const u of [-1, 1]) {
      const g = deg(f),
        node = at(u * U, IN, g);
      s(f % 30 ? 2 : 0, node, dish(u * U, Math.sin(g) * 5, -3.4), 0.42);
      s(2, node, dish(u * U, Math.sin(g) * 24, 0.1 + Math.abs(Math.sin(g)) * 0.4), 0.32, LIGHT);
      s(3, node, dish(u * 24, Math.sin(g) * 14, 0.2), 0.34, LIGHT);
      if (f % 30 === 0) s(2, node, polar(37, u > 0 ? deg(f * 0.72) : Math.PI - deg(f * 0.72), 4.2), 0.38);
      s(3, at(u * U, (IN + 6) / 1.6, g), at(-u * U, IN, g), 0.24, LIGHT);
      if (f < 75) s(3, at(u * U, 19.5, g), at(u * U, 19.5, deg(f + 15)), 0.28, LIGHT);
    }
}

/** One tower of four legs with two long raking props, and the machine house at the trunnion. */
function tower(out, detail, x) {
  const s = struts(out, detail);
  const LV = [2.6, 9.4, 17, 24.6, 32, 39, 45];
  const at = (i, k) => {
    const t = (LV[i] - LV[0]) / (LV.at(-1) - LV[0]);
    const u0 = 38.6 + (43 - 38.6) * t,
      u1 = 51.2 + (49.6 - 51.2) * t,
      d = 11.5 + (3.6 - 11.5) * t;
    return [x * [u0, u1, u1, u0][k % 4], LV[i], [-d, -d, d, d][k % 4]];
  };
  for (let k = 0; k < 4; k++) {
    if (detail < 1) s(0, at(0, k), at(6, k), 0.95);
    if (detail === 1) {
      s(1, at(0, k), at(6, k), 0.95);
      for (const [a, b] of [[0, 2], [2, 4], [4, 6]]) {
        s(1, at(b, k), at(b, k + 1), 0.46);
        s(1, at(a, a % 4 ? k : k + 1), at(b, a % 4 ? k + 1 : k), 0.4);
      }
      continue;
    }
    for (let i = 0; i < 6; i++) {
      s(1, at(i, k), at(i + 1, k), 0.95);
      s(2, at(i, k), at(i, k + 1), 0.46);
      // K-bracing: from the legs to the middle of the next level.
      const m = mix(at(i + 1, k), at(i + 1, k + 1), 0.5);
      s(2, at(i, k), m, 0.42, LIGHT);
      s(2, at(i, k + 1), m, 0.42, LIGHT);
      const q = mix(at(i, k), at(i + 1, k), 0.5),
        r = mix(at(i, k), m, 0.5);
      s(3, q, r, 0.24, LIGHT);
      s(3, mix(at(i, k + 1), at(i + 1, k + 1), 0.5), mix(at(i, k + 1), m, 0.5), 0.24, LIGHT);
    }
    s(1, at(6, k), at(6, k + 1), 0.6);
  }
  if (detail > 2)
    for (let i = 1; i < 6; i++) {
      s(3, at(i, 0), at(i, 2), 0.24, LIGHT);
      s(3, at(i, 1), at(i, 3), 0.24, LIGHT);
    }
  // Lift shaft in the middle of the tower.
  if (detail > 1) abox(out, 'steel', [x * 46 - 1.1, 1, -1.1], [x * 46 + 1.1, 45, 1.1], RIBBED, { bottom: false });
  // Raking props to the rails on either side, each a pair with a light lattice.
  for (const z of [-1, 1]) {
    const head = (o) => [x * (45.4 + o), 42.6, z * 4.4],
      foot = (o) => [x * (37 + o * 1.4), 2.6, z * 38.4];
    s(0, head(0), foot(0), 0.95);
    if (detail > 0) s(1, head(2.6), foot(2.6), 0.7);
    for (let i = 0; i < 6; i++) {
      const [a, b] = [i / 6, (i + 1) / 6];
      s(2, mix(head(0), foot(0), i % 2 ? a : b), mix(head(2.6), foot(2.6), i % 2 ? b : a), 0.3, LIGHT);
      s(3, mix(head(0), foot(0), b), mix(head(2.6), foot(2.6), b), 0.26, LIGHT);
    }
    // Ties from prop to tower.
    const leg = (i) => at(i, z < 0 ? 0 : 3),
      leg2 = (i) => at(i, z < 0 ? 1 : 2);
    s(1, mix(head(0), foot(0), 0.72), leg(1), 0.5);
    s(2, mix(head(0), foot(0), 0.72), leg(2), 0.36, LIGHT);
    s(2, mix(head(0), foot(0), 0.4), leg(3), 0.4);
    s(2, mix(head(0), foot(0), 0.4), leg(4), 0.3, LIGHT);
    s(3, mix(head(2.6), foot(2.6), 0.72), leg2(1), 0.3, LIGHT);
    s(3, mix(head(2.6), foot(2.6), 0.4), leg2(3), 0.3, LIGHT);
  }

  // Machine house: a flared skirt of corrugated sheet under a tall narrow cabin.
  const loop = (y, u0, u1, d) => [
    [x * u0, y, -d],
    [x * u1, y, -d],
    [x * u1, y, d],
    [x * u0, y, d],
  ];
  const rings = [
    [loop(43.4, 41.6, 51.4, 5.2), RIBBED],
    [loop(50.4, 42.4, 50.6, 4), HUT],
    [loop(51, 42.2, 50, 3.6), HUT],
    [loop(58.6, 42.6, 49.4, 3.5), HUT],
    [loop(61, 43.4, 48.6, 2.6), HUT],
  ];
  for (let j = 0; j + 1 < rings.length; j++)
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4,
        [p, q] = [rings[j][0], rings[j + 1][0]];
      const face = x > 0 ? [p[n], p[k], q[k], q[n]] : [p[k], p[n], q[n], q[k]];
      quad4(out, 'steel', ...face, rings[j][1]);
    }
  const cap = rings.at(-1)[0],
    base = rings[0][0];
  quad4(out, 'steel', ...(x > 0 ? cap : [...cap].reverse()), LIGHT);
  quad4(out, 'steel', ...(x > 0 ? [...base].reverse() : base), RIBBED);
  if (detail > 1) {
    // Small dark windows in rows on the three outer sides, a gantry on the roof, ribs on the skirt.
    const win = (p, q, y0, y1, a, b) => {
      const n = [q[2] - p[2], 0, p[0] - q[0]],
        l = Math.hypot(n[0], n[2]) || 1;
      const side = (n[0] * (p[0] - x * 46) + n[2] * p[2]) / l > 0 ? 1 : -1;
      const g = (t, y) => {
        const v = mix(p, q, t);
        return [v[0] + (side * n[0] * 0.1) / l, y, v[2] + (side * n[2] * 0.1) / l];
      };
      quad4(out, 'glass', g(a, y0), g(b, y0), g(b, y1), g(a, y1), DARK);
    };
    const mid = loop(55, 42.35, 49.7, 3.58);
    for (let k = 0; k < 4; k++)
      for (const y of [51.6, 53.8, 56]) {
        const [p, q] = [mid[k], mid[(k + 1) % 4]];
        win(p, q, y, y + 1, 0.16, 0.34);
        win(p, q, y, y + 1, 0.62, 0.8);
      }
    s(2, [x * 44, 61, -2], [x * 44, 63.2, -2], 0.24);
    s(2, [x * 48, 61, -2], [x * 48, 63.2, -2], 0.24);
    s(2, [x * 42.4, 63.2, -2], [x * 52.4, 63.2, -2], 0.4);
    if (detail > 2)
      for (let k = 0; k < 4; k++) {
        const [p, q] = [rings[0][0], rings[1][0]],
          n = (k + 1) % 4;
        for (let i = 1; i < 7; i++) s(3, mix(p[k], p[n], i / 7), mix(q[k], q[n], i / 7), 0.24, HUT);
      }
  }
}

/** Lattice girder of rectangular section between two points on the ground plan. */
function girder(out, detail, a, b, many, { y0 = 2.6, y1 = 8.4, half = 1.1, from = 1, chord = 0.6 } = {}) {
  const s = struts(out, detail),
    bays = detail < 2 ? Math.ceil(many / 2) : many;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const p = (t, y, d) => [a[0] + (b[0] - a[0]) * t + n[0] * d, y, a[1] + (b[1] - a[1]) * t + n[1] * d];
  for (const d of [-half, half]) {
    if (detail < 2 && d > 0) continue;
    s(from, p(0, y0, d), p(1, y0, d), chord);
    s(from, p(0, y1, d), p(1, y1, d), chord);
    for (let i = 0; i < bays; i++) {
      const [t0, t1] = [i / bays, (i + 1) / bays];
      s(3, p(t0, y0, d), p(t0, y1, d), 0.34, LIGHT);
      s(Math.max(from, 1), p(t0, i % 2 ? y1 : y0, d), p(t1, i % 2 ? y0 : y1, d), 0.36, LIGHT);
    }
  }
  for (let i = 0; i <= bays; i++) {
    s(3, p(i / bays, y1, -half), p(i / bays, y1, half), 0.26, LIGHT);
    s(3, p(i / bays, y0, -half), p(i / bays, y0, half), 0.26, LIGHT);
  }
}

function base(out, detail) {
  const s = struts(out, detail);
  // Two diametral girders between the towers, the side girders to the props and the cross frames.
  for (const z of [-9.5, 9.5]) girder(out, detail, [-50, z], [50, z], 18, { from: 0, chord: 0.7 });
  for (const x of [-1, 1]) {
    girder(out, detail, [x * 38.8, -38], [x * 38.8, 38], 14);
    girder(out, detail, [x * 14, -9.5], [x * 14, 9.5], 4, { from: 2 });
    for (const z of [-1, 1]) {
      girder(out, detail, [x * 38.6, z * 37.6], [x * 14, z * 9.5], 7, { from: 2, chord: 0.45 });
      s(2, [x * 38.6, 8.4, z * 37.6], [x * 50.6, 8.4, z * 11.4], 0.5);
      s(2, [x * 38.6, 2.8, z * 37.6], [x * 50.6, 2.8, z * 11.4], 0.5);
    }
  }
  // Centre: pivot, platform and the bogies the wheel girders roll on.
  abox(out, 'steel', [-12.5, 8.2, -7.5], [12.5, 8.9, 7.5], RIBBED);
  for (const x of [-8.5, 8.5]) abox(out, 'steel', [x - 1.4, 8.8, -4.6], [x + 1.4, 11.7, 4.6], HUT);
  abox(out, 'bowl', [-3.2, -1, -3.2], [3.2, 2.4, 3.2], BED, { bottom: false });
  if (detail > 0) {
    s(1, [-12, 2.6, 0], [12, 2.6, 0], 0.8);
    abox(out, 'steel', [-3.6, 2.4, -3.6], [3.6, 8.3, 3.6], RIBBED);
    // Huts on the frame.
    abox(out, 'steel', [18, 8.4, -11.6], [25, 11.9, -7.6], HUT);
    abox(out, 'steel', [-27, 8.4, 7.4], [-19, 11.6, 11.6], HUT);
    abox(out, 'steel', [-33.5, 8.4, -11.4], [-29.5, 11.4, -7.8], RIBBED);
  }
  if (detail > 1) {
    for (const [a, b] of [[18.8, 20.4], [22.4, 24]]) abox(out, 'glass', [a, 9.6, -11.72], [b, 10.8, -11.5], DARK);
    for (const [a, b] of [[-26, -24.4], [-23, -21.4]]) abox(out, 'glass', [a, 9.6, 11.5], [b, 10.8, 11.72], DARK);
    // Walkway rail along the front girder.
    s(3, [-50, 9.6, 10.8], [50, 9.6, 10.8], 0.24);
    if (detail > 2) for (let k = 0; k <= 20; k++) s(3, [-50 + 5 * k, 8.4, 10.8], [-50 + 5 * k, 9.6, 10.8], 0.24);
  }
}

/** The two rail rings on their concrete beds, and the trucks on them. */
function railway(out, detail) {
  const n = [20, 32, 72, 120][detail];
  const annulus = (r0, r1, y0, y1, color, slot) => {
    for (let k = 0; k < n; k++) {
      const p = (r, q, y) => [r * Math.sin((q / n) * Math.PI * 2), y, r * Math.cos((q / n) * Math.PI * 2)];
      quad4(out, slot, p(r0, k, y1), p(r1, k, y1), p(r1, k + 1, y1), p(r0, k + 1, y1), color);
      if (detail === 0) continue;
      quad4(out, slot, p(r1, k, y0), p(r1, k + 1, y0), p(r1, k + 1, y1), p(r1, k, y1), color);
      quad4(out, slot, p(r0, k + 1, y0), p(r0, k, y0), p(r0, k, y1), p(r0, k + 1, y1), color);
    }
  };
  for (const r of [48.9, 53.75]) {
    annulus(r - 1.15, r + 1.15, -1.2, 0.42, BED, 'bowl');
    if (detail > 1) for (const d of [-0.42, 0.42]) annulus(r + d - 0.11, r + d + 0.11, 0.4, 0.68, RAIL, 'steel');
  }
  // Trucks: under the four legs of each tower and under the props.
  const truck = (u, z) => {
    const a = Math.atan2(u, z),
      l = Math.hypot(u, z),
      f = [Math.cos(a), -Math.sin(a)],
      g = [Math.sin(a), Math.cos(a)];
    const p = (i, y, j) => [u + f[0] * i + g[0] * j, y, z + f[1] * i + g[1] * j];
    const box = (i, y0, y1, j, slot, color) => {
      const c = [[-i, -j], [i, -j], [i, j], [-i, j]];
      for (let k = 0; k < 4; k++) {
        const [b, d] = [c[k], c[(k + 1) % 4]];
        quad4(out, slot, p(d[0], y0, d[1]), p(b[0], y0, b[1]), p(b[0], y1, b[1]), p(d[0], y1, d[1]), color);
      }
      quad4(out, slot, ...[3, 2, 1, 0].map((k) => p(c[k][0], y1, c[k][1])), color);
      quad4(out, slot, ...[0, 1, 2, 3].map((k) => p(c[k][0], y0, c[k][1])), color);
    };
    box(3.1, 1.5, 2.9, 0.95, 'steel', HUT);
    if (detail > 1)
      for (const i of [-2.1, 2.1]) {
        const wheel = (o) => {
          const m = detail > 2 ? 10 : 6;
          for (let k = 0; k < m; k++) {
            const q = (e, j) => p(i + 0.78 * Math.cos((e / m) * Math.PI * 2), 1.45 + 0.78 * Math.sin((e / m) * Math.PI * 2), o + j);
            quad4(out, 'steel', q(k, -0.22), q(k + 1, -0.22), q(k + 1, 0.22), q(k, 0.22), RAIL);
            tri(out, 'steel', q(k, 0.22), q(k + 1, 0.22), p(i, 1.45, o + 0.22), RAIL);
            tri(out, 'steel', q(k + 1, -0.22), q(k, -0.22), p(i, 1.45, o - 0.22), RAIL);
          }
        };
        wheel(-0.42);
        wheel(0.42);
      }
    void l;
  };
  if (detail > 0)
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        truck(x * 52.4, z * 11.9);
        truck(x * 47.4, z * 11.9);
        truck(x * 37.4, z * 38.6);
      }
}

function build(out, detail) {
  bowl(out, detail);
  mast(out, detail);
  frame(out, detail);
  wheel(out, detail);
  tower(out, detail, -1);
  tower(out, detail, 1);
  base(out, detail);
  railway(out, detail);
}

/**
 * White steel seen from below. The World lights faces that look down from the ground, whose light is a deep
 * yellow, and plain white came out tan; such faces are authored cooler, so that they read as shaded white.
 */
const cooler = (draw) => (out) => {
  const tint = (n, c) => {
    const d = Math.min(1, Math.max(0, -n[1]) * 1.4);
    if (d === 0 || Math.min(...c) < 0.3) return c;
    return [c[0] * (1 - 0.24 * d), c[1] * (1 - 0.16 * d), Math.min(1, c[2] * (1 + 0.08 * d))];
  };
  const down = {
    addQuad: (slot, ref, points, n, uv, c) => out.addQuad(slot, ref, points, n, uv, tint(n, c)),
    addTriangle: (slot, ref, points, n, uv, c) =>
      out.addTriangle(slot, ref, points, n, uv, tint(n, c)),
    addConvexPolygon: (slot, ref, points, n, uv, c) =>
      out.addConvexPolygon(slot, ref, points, n, uv, tint(n, c)),
  };
  draw(
    new Proxy(out, {
      get: (target, key) => {
        if (key in down) return down[key];
        const value = target[key];
        return typeof value === 'function' ? value.bind(target) : value;
      },
    }),
  );
};

const wrap = (draw, maxTriangles) =>
  cooler(layered(outward(draw, { maxTriangles }), { over: ['bowl', 'steel', 'glass'] }));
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
