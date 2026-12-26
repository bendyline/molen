/**
 * Temple of Hephaestus (Theseion), Athens, as it stands today: a Doric temple of Pentelic marble with six
 * columns on the fronts and thirteen on the flanks, its entablature whole, both pediments standing free
 * over the fronts, flat marble slabs over the walks and a lower stone roof over the cella between them.
 *
 * Frame (footprint.json): origin at the middle of the stylobate, +X to the east front, +Z south, Y = 0 at
 * the ground round the steps. The order follows the published dimensions; the porches stand in line with
 * the flank columns as mapped. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.88 },
  worn: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const MARBLE = rgb('e3d2b7'),
  LIGHT = rgb('eadfca'),
  GREY = rgb('d5cab6'),
  STAIN = rgb('ccb08c'),
  WALL = rgb('d2b797'),
  WALL_DARK = rgb('c0a07d'),
  ROOF = rgb('d0c9b9'),
  CORE = rgb('9c968a'),
  STEP = rgb('dacdb4'),
  POROS = rgb('a99c84'),
  CEIL = rgb('a89a83'),
  DARK = rgb('2a2520');
const DRUMS = [MARBLE, rgb('dfccae'), rgb('e6d7bf'), rgb('e1cfb3'), rgb('dbc5a5')];

const L = 15.888, // half the stylobate
  W = 6.854,
  FLOOR = 1.06,
  CAP = FLOOR + 5.713, // top of the columns
  FRIEZE = CAP + 0.835,
  CORNICE = FRIEZE + 0.828,
  EAVE = CORNICE + 0.33,
  FACE_X = L - 0.62 + 0.42, // face of the architrave
  FACE_Z = W - 0.62 + 0.42;
const XS = [-15.328, -12.915, ...Array.from({ length: 9 }, (_, i) => -10.332 + 2.583 * i), 12.915, 15.328];
const ZS = [-6.294, -3.881, -1.294, 1.294, 3.881, 6.294];
const pick = (detail, ...values) => values[detail];

/** The four sides, u from the middle of each, d outward from the face of the architrave. */
const SIDES = [
  { F: facade([0, FACE_Z], [1, 0]), half: FACE_X, at: XS },
  { F: facade([0, -FACE_Z], [-1, 0]), half: FACE_X, at: XS },
  { F: facade([FACE_X, 0], [0, -1]), half: FACE_Z, at: ZS, front: true },
  { F: facade([-FACE_X, 0], [0, 1]), half: FACE_Z, at: ZS, front: true },
];

function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  fan(out, slot, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}

/** A Doric column with its flutes, echinus and abacus. */
function column(out, x, z, y0, y1, r, detail, seed) {
  const head = r * 0.78,
    sides = pick(detail, 4, 6, 20, 40);
  const ring = (y, q) =>
    Array.from({ length: sides }, (_, i) => {
      const a = -(2 * Math.PI * (i + 0.5)) / sides,
        k = detail > 1 && i % 2 ? q * (detail === 3 ? 0.925 : 0.9) : q;
      return [x + k * Math.cos(a), y, z + k * Math.sin(a)];
    });
  const plain = (y, q, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = -(2 * Math.PI * (i + 0.5)) / n;
      return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
    });
  const h = y1 - y0,
    neck = y1 - h * 0.075,
    abacus = y1 - h * 0.036,
    half = r * 1.13;
  if (detail === 0) {
    loft(out, 'marble', [plain(y0, r * 1.1, 4), plain(y1, r * 0.95, 4)], MARBLE, { cap: false });
    return;
  }
  const lifts = pick(detail, 0, 1, 2, 4);
  const at = (t) => r + (head - r) * (t * (0.72 + 0.28 * t));
  for (let i = 0; i < lifts; i++) {
    const [p, q] = [i / lifts, (i + 1) / lifts];
    loft(out, 'marble', [ring(y0 + (neck - y0) * p, at(p)), ring(y0 + (neck - y0) * q, at(q))], DRUMS[(seed * 7 + i * 3) % 5], { cap: false });
  }
  const n = pick(detail, 4, 6, 10, 20);
  loft(out, 'marble', [plain(neck, head, n), ...(detail === 3 ? [plain(neck + (abacus - neck) * 0.6, half * 0.93, n)] : []), plain(abacus, half * 1.0, n)], GREY, { cap: false });
  abox(out, 'marble', [x - half, abacus, z - half], [x + half, y1, z + half], seed % 3 ? GREY : STAIN);
}

function steps(out, detail) {
  const rows = [
    [0.7, FLOOR, 0, 'marble', STEP],
    [0.36, 0.72, 0.36, 'marble', STEP],
    [-1.2, 0.38, 0.72, 'worn', POROS],
  ];
  if (detail === 0) return abox(out, 'marble', [-L - 0.4, -1.2, -W - 0.4], [L + 0.4, FLOOR, W + 0.4], STEP, { bottom: false });
  for (const [y, Y, d, slot, color] of rows) {
    abox(out, slot, [-L - d, y, -W - d], [L + d, Y, W + d], color, { bottom: false });
    // The blocks have weathered and shifted: some stand a little back from the rest.
    if (detail < 2) continue;
    for (const { F, half } of SIDES) {
      const end = half + d + 0.2,
        n = Math.round((2 * end) / 1.29);
      for (let i = 0; i < n; i++) {
        if ((i * 5 + Math.round(d * 10)) % 4 > 1) continue;
        const u = -end + ((2 * end) * (i + 0.04)) / n,
          v = -end + ((2 * end) * (i + 0.96)) / n;
        const o = 0.2 + d;
        fbox(out, slot, F, u, v, Math.max(y, 0), Y - 0.02 - (i % 3) * 0.02, o - 0.05, o + 0.06, i % 2 ? color : slot === 'worn' ? rgb('b9ab90') : LIGHT);
      }
    }
  }
}

function entablature(out, detail) {
  // Architrave, frieze and cornice as closed frames round the peristyle.
  const ringBox = (y, Y, d, thick, color) => {
    abox(out, 'marble', [-FACE_X - d, y, FACE_Z - thick], [FACE_X + d, Y, FACE_Z + d], color);
    abox(out, 'marble', [-FACE_X - d, y, -FACE_Z - d], [FACE_X + d, Y, -FACE_Z + thick], color);
    abox(out, 'marble', [FACE_X - thick, y, -FACE_Z + thick - 0.02], [FACE_X + d, Y, FACE_Z - thick + 0.02], color);
    abox(out, 'marble', [-FACE_X - d, y, -FACE_Z + thick - 0.02], [-FACE_X + thick, Y, FACE_Z - thick + 0.02], color);
  };
  if (detail === 0) {
    ringBox(CAP - 0.3, CORNICE, 0, 0.9, LIGHT);
    abox(out, 'marble', [-FACE_X - 0.6, CORNICE - 0.02, -FACE_Z - 0.6], [FACE_X + 0.6, EAVE, FACE_Z + 0.6], ROOF);
    return;
  }
  ringBox(CAP, CORNICE, 0, 0.84, LIGHT);
  for (const { F, half } of SIDES) {
    const flat = (u, v, y, Y, d, color) => quad4(out, 'marble', F.P(u, y, d), F.P(v, y, d), F.P(v, Y, d), F.P(u, Y, d), color);
    // Taenia between architrave and frieze.
    if (detail === 1) {
      flat(-half - 0.1, half + 0.1, FRIEZE - 0.06, FRIEZE + 0.05, 0.12, GREY);
    } else fbox(out, 'marble', F, -half - 0.05, half + 0.05, FRIEZE - 0.05, FRIEZE + 0.045, -0.05, 0.07, GREY, { bottom: true });
    // Triglyphs over every column and every gap; the corner ones stand at the corner.
    const count = half > 10 ? 25 : 11;
    const w = 0.257,
      first = -half + w,
      pace = (2 * (half - w)) / (count - 1);
    for (let i = 0; i < count; i++) {
      const u = first + pace * i;
      if (detail === 1) {
        if (half < 10 || i % 1 === 0) flat(u - w, u + w, FRIEZE, CORNICE, 0.12, GREY);
        continue;
      }
      if (detail === 2) {
        fbox(out, 'marble', F, u - w, u + w, FRIEZE, CORNICE, -0.02, 0.08, i % 3 ? GREY : MARBLE);
        for (const s of [-0.09, 0.09]) quad4(out, 'marble', F.P(u + s - 0.03, FRIEZE + 0.03, 0.11), F.P(u + s + 0.03, FRIEZE + 0.03, 0.11), F.P(u + s + 0.03, CORNICE - 0.12, 0.11), F.P(u + s - 0.03, CORNICE - 0.12, 0.11), CEIL);
        fbox(out, 'marble', F, u - w, u + w, FRIEZE - 0.13, FRIEZE - 0.05, -0.02, 0.07, GREY, { bottom: true });
        continue;
      }
      // Three bars with grooves between them under a plain head, regula and six drops below.
      fbox(out, 'marble', F, u - w, u + w, FRIEZE + 0.04, CORNICE, -0.02, 0.035, CEIL);
      for (const s of [-1, 0, 1]) fbox(out, 'marble', F, u + s * 0.182 - 0.075, u + s * 0.182 + 0.075, FRIEZE + 0.04, CORNICE - 0.1, 0, 0.09, i % 3 ? GREY : MARBLE);
      fbox(out, 'marble', F, u - w, u + w, CORNICE - 0.12, CORNICE, 0, 0.1, GREY, { bottom: true });
      fbox(out, 'marble', F, u - w, u + w, FRIEZE - 0.11, FRIEZE - 0.05, -0.02, 0.065, GREY, { bottom: true });
      for (let k = 0; k < 6; k++) {
        const g = u - w + 0.043 + k * 0.0856;
        fbox(out, 'marble', F, g - 0.028, g + 0.028, FRIEZE - 0.155, FRIEZE - 0.1, 0, 0.055, GREY, { bottom: true });
      }
      if (i === count - 1) continue;
      // Metopes: the sculptured ones are the ten of the east front and four at the east end of each flank.
      const v = u + pace;
      const m = (u + v) / 2;
      const carved = F.normal[0] > 0.5 || (half > 10 && (F.normal[1] > 0 ? i > 19 : i < 4));
      quad4(out, 'marble', F.P(u + w, FRIEZE + 0.045, 0.03), F.P(v - w, FRIEZE + 0.045, 0.03), F.P(v - w, CORNICE, 0.03), F.P(u + w, CORNICE, 0.03), i % 2 ? MARBLE : LIGHT);
      if (carved)
        for (const [a, b, h, k] of [[-0.16, 0.05, 0.62, 0.1], [0.12, 0.09, 0.5, 0.08]])
          loft(
            out,
            'marble',
            [
              [F.P(m + a - 0.09, FRIEZE + 0.05, 0.02), F.P(m + a + 0.09, FRIEZE + 0.05, 0.02), F.P(m + a + 0.04, FRIEZE + 0.05, 0.02 + k), F.P(m + a - 0.05, FRIEZE + 0.05, 0.02 + k)].reverse(),
              [F.P(m + a + b - 0.06, FRIEZE + h, 0.02), F.P(m + a + b + 0.06, FRIEZE + h, 0.02), F.P(m + a + b + 0.03, FRIEZE + h, 0.02 + k), F.P(m + a + b - 0.03, FRIEZE + h, 0.02 + k)].reverse(),
            ],
            GREY,
          );
    }
    // Cornice with its mutules.
    fbox(out, 'marble', F, -half - 0.62, half + 0.62, CORNICE, EAVE, -0.9, 0.62, GREY, { bottom: true });
    if (detail === 3)
      for (let i = 0; i < 2 * count - 1; i++) {
        const u = first + (pace * i) / 2;
        fbox(out, 'marble', F, u - w, u + w, CORNICE - 0.05, CORNICE + 0.01, 0.12, 0.52, ROOF, { bottom: true });
      }
  }
}

/** A pediment: tympanum, raking cornice with its broken edges, and the stub of roof behind it. */
function pediment(out, e, detail) {
  const half = FACE_Z + 0.62,
    apex = EAVE + 1.78,
    front = e * (FACE_X + 0.62),
    wall = e * (FACE_X - 0.12),
    back = e * (FACE_X - 2.1);
  const slope = (z) => apex - ((apex - EAVE) * Math.abs(z)) / half;
  const V = (x, y, z) => [x, y, z];
  face(out, 'marble', [V(wall, EAVE - 0.02, -half + 0.3), V(wall, EAVE - 0.02, half - 0.3), V(wall, apex, 0)], [e, 0, 0], MARBLE);
  face(out, 'marble', [V(back, EAVE - 0.3, -half + 0.6), V(back, EAVE - 0.3, half - 0.6), V(back, EAVE + 0.1, half - 0.6), V(back, apex, 0), V(back, EAVE + 0.1, -half + 0.6)], [-e, 0, 0], ROOF);
  const t = detail === 0 ? 0.25 : 0.32,
    n = pick(detail, 1, 1, 5, 7);
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const [z0, z1] = [(half * i) / n, (half * (i + 1)) / n];
      // The slabs end in a ragged line behind.
      const b = detail < 2 ? back : back + e * [0, 0.45, -0.25, 0.3, 0.75, 0.2, 0.6][i % 7];
      const q = detail < 2 ? 0 : 0.015 * ((i * 3) % 4);
      const [y0, y1] = [slope(z0), slope(z1)];
      const color = [ROOF, GREY, LIGHT][(i + (s > 0 ? 1 : 0)) % 3];
      const P = [V(b, y0, s * z0), V(front, y0, s * z0), V(front, y1, s * z1), V(b, y1, s * z1)];
      const T = P.map(([x, y, z]) => [x, y + t - q, z]);
      face(out, 'marble', T, [0, 1, 0], color);
      face(out, 'marble', P, [0, -1, 0], GREY);
      face(out, 'marble', [P[1], P[2], T[2], T[1]], [e, 0, 0], color);
      face(out, 'marble', [P[0], P[3], T[3], T[0]], [-e, 0, 0], ROOF);
      if (detail > 1 || i === n - 1) {
        face(out, 'marble', [P[2], P[3], T[3], T[2]], [0, 0, s], GREY);
        if (detail > 1) face(out, 'marble', [P[0], P[1], T[1], T[0]], [0, 0, -s], GREY);
      }
      if (detail === 3)
        // Tile ends stand over the joints.
        fbox(out, 'marble', facade([0, s * z0], [1, 0]), Math.min(front, front - e * 0.7), Math.max(front, front - e * 0.7), y0 + t - 0.12, y0 + t + 0.07, -0.11, 0.11, LIGHT);
    }
}

function roofs(out, detail) {
  const x0 = FACE_X - 1.6;
  if (detail > 0) {
    // Marble slabs over the walks, stepping a little from course to course.
    abox(out, 'marble', [-x0 - 0.3, CORNICE + 0.05, -FACE_Z + 0.5], [x0 + 0.3, EAVE - 0.06, FACE_Z - 0.5], CEIL);
    const n = detail === 1 ? 6 : 22;
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const [a, b] = [-x0 + (2 * x0 * i) / n, -x0 + (2 * x0 * (i + 1)) / n];
        const h = EAVE + [0.1, 0.02, 0.15, 0.06, 0.12][(i * 3 + (s > 0 ? 1 : 0)) % 5];
        const z = [s * 4.1, s * (FACE_Z + 0.45)];
        abox(out, 'marble', [a, EAVE - 0.08, Math.min(...z)], [b - (detail === 3 ? 0.05 : 0), h, Math.max(...z)], [ROOF, GREY, LIGHT, ROOF][(i + (s > 0 ? 2 : 0)) % 4]);
      }
  }
  // The low roof over the cella.
  const [a, b] = [-10.6, 10],
    z = 4.15,
    y = EAVE + 0.35,
    Y = EAVE + 1.12;
  const S = detail === 0 ? 'marble' : 'worn';
  for (const s of [-1, 1]) {
    face(out, S, [[a, y, s * z], [b, y, s * z], [b, Y, 0], [a, Y, 0]], [0, 1, 0], CORE);
    face(out, S, [[a, EAVE - 0.05, s * z], [b, EAVE - 0.05, s * z], [b, y, s * z], [a, y, s * z]], [0, 0, s], ROOF);
    const e = s > 0 ? b : a;
    face(out, S, [[e, EAVE - 0.05, -z], [e, EAVE - 0.05, z], [e, y, z], [e, Y, 0], [e, y, -z]], [s, 0, 0], ROOF);
    if (detail === 3)
      for (let i = 1; i < 10; i++) {
        // Joints of the covering stones.
        const x = a + ((b - a) * i) / 10;
        loft(out, S, [[[x - 0.09, y - 0.02, s * z], [x + 0.09, y - 0.02, s * z], [x + 0.09, y + 0.07, s * z], [x - 0.09, y + 0.07, s * z]], [[x - 0.09, Y - 0.02, 0], [x + 0.09, Y - 0.02, 0], [x + 0.09, Y + 0.07, 0], [x - 0.09, Y + 0.07, 0]]].map((r) => (s > 0 ? r : [...r].reverse())), ROOF);
      }
  }
}

function cella(out, detail) {
  const z = 3.88,
    t = 0.77,
    top = CORNICE + 0.06,
    y = FLOOR - 0.03;
  const [w0, w1, e0, e1] = [-11.25, -7.4, 5.3, 10.45]; // west antae, west cross wall, east cross wall, east antae
  if (detail === 0) return abox(out, 'marble', [w1, y, -z], [e0, CAP + 0.2, z], WALL, { bottom: false });
  abox(out, 'marble', [w1, y, -z], [e0, top, z], WALL, { bottom: false });
  for (const s of [-1, 1]) {
    const Z = [s * z, s * (z - t)];
    abox(out, 'marble', [e0 - 0.02, y, Math.min(...Z)], [e1, top, Math.max(...Z)], WALL, { bottom: false });
    abox(out, 'marble', [w0, y, Math.min(...Z)], [w1 + 0.02, top, Math.max(...Z)], WALL, { bottom: false });
    // Ashlar courses, and the darker patches of the church's plaster.
    if (detail > 1) {
      const F = facade([0, s * z], [s, 0]);
      const q = (u, v, a, b, d, color) => {
        const [p, r] = s > 0 ? [u, v] : [-v, -u];
        quad4(out, 'marble', F.P(p, a, d), F.P(r, a, d), F.P(r, b, d), F.P(p, b, d), color);
      };
      fbox(out, 'marble', F, s > 0 ? w0 : -e1, s > 0 ? e1 : -w0, y, FLOOR + 0.98, 0, 0.09, rgb('cbb08f'), { bottom: false });
      const rows = detail === 3 ? 9 : 4;
      for (let r = 0; r < rows; r++) {
        const h = (CORNICE - FLOOR - 1.1) / rows,
          a = FLOOR + 1.02 + r * h;
        const cut = detail === 3 ? 17 : 9;
        for (let i = 0; i < cut; i++) {
          const k = (i * 7 + r * 5) % 6;
          if (k > 3) continue;
          const off = (r % 2) * 0.5;
          const u = w0 + ((e1 - w0) * (i + off)) / cut,
            v = Math.min(e1, u + (e1 - w0) / cut);
          q(u + 0.03, v - 0.03, a + 0.02, a + h - 0.02, 0.06, [WALL_DARK, rgb('ddc6a6'), rgb('c9ab87'), rgb('d8bf9c')][k]);
        }
      }
    }
  }
  // Porches: two columns between the antae under their own beam.
  for (const [x, sx, seed] of [[e1 - 0.5, 1, 40], [w0 + 0.5, -1, 44]]) {
    abox(out, 'marble', [x - 0.42, CAP - 0.1, -z + t - 0.03], [x + 0.42, top, z - t + 0.03], GREY);
    for (const s of [-1, 1]) column(out, x, s * 1.28, FLOOR - 0.02, CAP - 0.08, 0.46, detail, seed + s);
    if (detail > 1)
      // The frieze of figures over the porch.
      for (let i = 0; i < 14; i++) {
        const u = -2.85 + i * 0.44,
          F = facade([x + sx * 0.42, 0], [0, -sx]);
        fbox(out, 'marble', F, u - 0.1, u + 0.1, CAP + 0.72, CORNICE - 0.28 + (i % 3) * 0.04, -0.02, 0.1, i % 2 ? MARBLE : LIGHT, { bottom: true });
      }
  }
  // The way in from the east and the church's west door.
  const E = facade([e0, 0], [0, -1]),
    O = facade([w1, 0], [0, 1]);
  const door = (F, half, h) => {
    quad4(out, 'dark', F.P(-half, FLOOR + 0.02, 0.05), F.P(half, FLOOR + 0.02, 0.05), F.P(half, FLOOR + h, 0.05), F.P(-half, FLOOR + h, 0.05), DARK);
    if (detail < 2) return;
    fbox(out, 'marble', F, -half - 0.35, -half, FLOOR, FLOOR + h + 0.35, -0.02, 0.14, GREY);
    fbox(out, 'marble', F, half, half + 0.35, FLOOR, FLOOR + h + 0.35, -0.02, 0.14, GREY);
    fbox(out, 'marble', F, -half, half, FLOOR + h, FLOOR + h + 0.35, -0.02, 0.14, GREY, { bottom: true });
  };
  door(E, 1.35, 4.7);
  door(O, 0.62, 3.1);
  if (detail > 1) {
    // Beams of the coffered ceiling over the walks.
    const n = detail === 3 ? 23 : 11;
    for (let i = 0; i < n; i++) {
      const x = -13.4 + (26.8 * i) / (n - 1);
      for (const s of [-1, 1]) {
        const Z = [s * (z - 0.05), s * (FACE_Z - 0.8)];
        if (Math.abs(x) < 11) abox(out, 'marble', [x - 0.2, CORNICE - 0.32, Math.min(...Z)], [x + 0.2, CORNICE + 0.08, Math.max(...Z)], CEIL);
      }
    }
    for (const x of [-13.9, -12.5, 12, 13.2, 14.2]) abox(out, 'marble', [x - 0.2, CORNICE - 0.32, -FACE_Z + 0.8], [x + 0.2, CORNICE + 0.08, FACE_Z - 0.8], CEIL);
  }
}

function build(out, detail) {
  steps(out, detail);
  XS.forEach((x, i) => {
    for (const s of [-1, 1]) column(out, x, s * 6.294, FLOOR - 0.02, CAP + 0.01, 0.509, detail, i * 2 + (s > 0 ? 1 : 0));
  });
  for (const e of [-1, 1]) ZS.slice(1, 5).forEach((z, i) => column(out, e * 15.328, z, FLOOR - 0.02, CAP + 0.01, 0.509, detail, 26 + i * 2 + (e > 0 ? 1 : 0)));
  cella(out, detail);
  entablature(out, detail);
  roofs(out, detail);
  for (const e of [-1, 1]) pediment(out, e, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['marble', 'worn', 'dark'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
