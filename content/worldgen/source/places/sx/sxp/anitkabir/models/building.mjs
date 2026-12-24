/**
 * Anitkabir, Ankara: the mausoleum of Mustafa Kemal Ataturk on Anittepe, by Emin Onat and Orhan Arda
 * (1944-1953). The Hall of Honour stands on a high podium inside a colonnade of 44 square piers;
 * a stair of 42 steps between two relief walls with bronze bowls leads down to the ceremonial plaza,
 * which is closed by colonnaded wings and eight low towers under grey hipped roofs. From its northwest
 * side the Road of Lions runs out between low walls to two more towers and the entrance stairs; a
 * flagpole stands on the stairs of the southeast side.
 *
 * Frame (footprint.json): the origin is on the axis of the Hall of Honour near the foot of its stair,
 * +Z runs southwest down the plaza and +X southeast; the Road of Lions runs out along -X. Y = 0 is the
 * paving of the plaza. The hall is drawn with its published block of 41.65 by 57.35 m inside the
 * mapped outline, which is the podium's. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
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
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  wall: { slot: 'wall', graph: 'stone_travertine', roughness: 0.9 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.08 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const PAVE = rgb('cfc6b6'),
  STEP = rgb('d9cfbd'),
  BAND = rgb('a79d90'),
  RED = rgb('b98f7c'),
  LAWN = rgb('6f8a4c'),
  WALL = rgb('dcbd8d'),
  DEEP = rgb('c9a878'),
  CREAM = rgb('e6d8bd'),
  LEAD = rgb('9fa5ab'),
  LEADDARK = rgb('7f868d'),
  DARK = rgb('35302b'),
  SHADE = rgb('6e5b45'),
  BRONZE = rgb('3f4a42'),
  GOLD = rgb('c9a45a'),
  MARBLE = rgb('eae6dc'),
  POLE = rgb('e8e8e8'),
  FLAG = rgb('d0202c');
const pick = (detail, ...values) => values[detail];
const FACES = (x0, x1, z0, z1) => [
  { ...facade([x0, z1], [1, 0]), length: x1 - x0 },
  { ...facade([x1, z1], [0, -1]), length: z1 - z0 },
  { ...facade([x1, z0], [-1, 0]), length: x1 - x0 },
  { ...facade([x0, z0], [0, 1]), length: z1 - z0 },
];
const EAVE = 7.2,
  ROAD = -0.9,
  HALL = 8;

/** Low hipped roof of grey sheet metal over a rectangle, with its overhang. */
function hip(out, x0, x1, z0, z1, y, rise, detail) {
  const o = 0.55,
    [a, b, c, d] = [x0 - o, x1 + o, z0 - o, z1 + o];
  const r = Math.min(b - a, d - c) / 2;
  const long = b - a > d - c;
  const p = long ? [[a + r, y + rise, (c + d) / 2], [b - r, y + rise, (c + d) / 2]] : [[(a + b) / 2, y + rise, d - r], [(a + b) / 2, y + rise, c + r]];
  const [A, B, C, D] = [[a, y, d], [b, y, d], [b, y, c], [a, y, c]];
  if (Math.abs(b - a - (d - c)) < 0.4) {
    const top = [(a + b) / 2, y + rise, (c + d) / 2];
    for (const [m, n] of [[A, B], [B, C], [C, D], [D, A]]) tri(out, 'lead', m, n, top, LEAD);
  } else if (long) {
    quad4(out, 'lead', A, B, p[1], p[0], LEAD);
    quad4(out, 'lead', C, D, p[0], p[1], LEAD);
    tri(out, 'lead', B, C, p[1], LEAD);
    tri(out, 'lead', D, A, p[0], LEAD);
  } else {
    quad4(out, 'lead', B, C, p[1], p[0], LEAD);
    quad4(out, 'lead', D, A, p[0], p[1], LEAD);
    tri(out, 'lead', A, B, p[0], LEAD);
    tri(out, 'lead', C, D, p[1], LEAD);
  }
  // Edge of the roof and the carved cornice under it.
  if (detail === 0) return quad4(out, 'lead', D, C, B, A, LEADDARK);
  abox(out, 'lead', [a, y - 0.16, c], [b, y, d], LEADDARK);
  abox(out, 'wall', [x0 - 0.32, y - 0.8, z0 - 0.32], [x1 + 0.32, y - 0.14, z1 + 0.32], CREAM);
}
function teeth(out, x0, x1, z0, z1, y, d, detail, step = 0.62) {
  if (detail < 3) return;
  for (const F of FACES(x0, x1, z0, z1)) {
    const n = Math.round(F.length / step);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * F.length;
      quad4(out, 'wall', F.P(u - 0.13, y, d), F.P(u + 0.13, y, d), F.P(u + 0.13, y + 0.4, d), F.P(u - 0.13, y + 0.4, d), DEEP);
    }
  }
}

/** One of the ten low towers: a cube with a tall framed opening, hipped roof and bronze spearhead. */
function tower(out, [x0, x1, z0, z1], floor, base, doors, detail) {
  const eave = floor + EAVE;
  abox(out, 'wall', [x0, base, z0], [x1, eave - 0.1, z1], WALL, { bottom: false });
  hip(out, x0, x1, z0, z1, eave + 0.1, 2.1, detail);
  if (detail === 0) return;
  const F = FACES(x0, x1, z0, z1);
  for (const [k, low] of doors) {
    const f = F[k],
      u = f.length / 2,
      y = floor + (low ? 0 : 1.2);
    if (detail > 1) {
      fbox(out, 'wall', f, u - 1.35, u - 0.95, y, floor + 4.6, 0, 0.12, CREAM, { bottom: true });
      fbox(out, 'wall', f, u + 0.95, u + 1.35, y, floor + 4.6, 0, 0.12, CREAM, { bottom: true });
      fbox(out, 'wall', f, u - 1.55, u + 1.55, floor + 4.2, floor + 4.75, 0, 0.2, CREAM, { bottom: true });
    }
    quad4(out, 'dark', f.P(u - 0.98, y, 0.08), f.P(u + 0.98, y, 0.08), f.P(u + 0.98, floor + 4.22, 0.08), f.P(u - 0.98, floor + 4.22, 0.08), DARK);
  }
  if (detail > 1) {
    teeth(out, x0, x1, z0, z1, eave - 0.62, 0.36, detail);
    const [cx, cz, y] = [(x0 + x1) / 2, (z0 + z1) / 2, eave + 2.1];
    lathe(out, 'dark', [cx, cz], detail > 2 ? [[y, 0.3, 0.3], [y + 0.3, 0.12, 0.12], [y + 0.7, 0.3, 0.3], [y + 1.7, 0.02, 0.02]] : [[y, 0.28, 0.28], [y + 1.7, 0.03, 0.03]], detail > 2 ? 6 : 4, BRONZE);
    if (detail > 2 && base < floor - 3) for (const f of F) fbox(out, 'wall', f, 0, f.length, floor - 0.25, floor + 0.05, -0.05, 0.12, CREAM, { bottom: true });
  }
}

/** A colonnaded wing between towers. `open` lists the faces (0 +Z, 1 +X, 2 -Z, 3 -X) with piers. */
function wing(out, [x0, x1, z0, z1], base, open, windows, detail) {
  if (detail === 0) {
    abox(out, 'wall', [x0, base, z0], [x1, EAVE - 0.1, z1], WALL, { bottom: false });
    hip(out, x0, x1, z0, z1, EAVE - 0.05, 1.75, detail);
    for (const k of open) {
      const f = FACES(x0, x1, z0, z1)[k];
      quad4(out, 'dark', f.P(1.5, 0.5, 0.15), f.P(f.length - 1.5, 0.5, 0.15), f.P(f.length - 1.5, 5.7, 0.15), f.P(1.5, 5.7, 0.15), SHADE);
    }
    return;
  }
  const inner = [x0, x1, z0, z1];
  const depth = 4.6;
  if (open.includes(0)) inner[3] -= depth;
  if (open.includes(1)) inner[1] -= depth;
  if (open.includes(2)) inner[2] += depth;
  if (open.includes(3)) inner[0] += depth;
  const beam = 5.75;
  // Floor and plinth, the rooms (or middle wall) behind the walk, and the wall over the piers.
  abox(out, 'paving', [x0, base, z0], [x1, 0.42, z1], WALL, { bottom: false });
  if (inner[1] - inner[0] > 1 && inner[3] - inner[2] > 1) abox(out, 'wall', [inner[0], 0.4, inner[2]], [inner[1], EAVE - 0.3, inner[3]], detail < 2 ? SHADE : DEEP, { bottom: false });
  abox(out, 'wall', [x0, beam, z0], [x1, EAVE - 0.2, z1], WALL);
  hip(out, x0, x1, z0, z1, EAVE - 0.05, 1.75, detail);
  const F = FACES(x0, x1, z0, z1);
  for (const k of open) {
    const f = F[k],
      n = Math.round(f.length / 3.4);
    for (let i = 1; i < n; i++) {
      const u = (i / n) * f.length;
      fbox(out, 'wall', f, u - 0.55, u + 0.55, 0.4, beam + 0.05, -1.1, 0, WALL);
    }
    if (detail > 1) {
      fbox(out, 'paving', f, 0, f.length, base, 0.28, 0, 0.42, STEP);
      fbox(out, 'paving', f, 0, f.length, base, 0.14, 0, 0.84, STEP);
    }
  }
  teeth(out, x0, x1, z0, z1, EAVE - 0.77, 0.36, detail);
  for (const k of windows) {
    // The closed outer side: the string course at the level of the plaza and barred windows over it.
    const f = F[k],
      n = Math.round(f.length / 2.9);
    fbox(out, 'wall', f, 0, f.length, 0.42, beam + 0.1, -0.6, 0, WALL);
    if (detail < 2) {
      if (detail === 1) quad4(out, 'dark', f.P(2, 2.5, 0.12), f.P(f.length - 2, 2.5, 0.12), f.P(f.length - 2, 4, 0.12), f.P(2, 4, 0.12), SHADE);
      continue;
    }
    fbox(out, 'wall', f, 0, f.length, -0.25, 0.05, -0.05, 0.12, CREAM, { bottom: true });
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * f.length;
      if (detail > 2) fbox(out, 'wall', f, u - 0.75, u + 0.75, 2, 4.3, -0.1, 0.07, CREAM, { bottom: true });
      quad4(out, 'dark', f.P(u - 0.55, 2.2, 0.12), f.P(u + 0.55, 2.2, 0.12), f.P(u + 0.55, 4.1, 0.12), f.P(u - 0.55, 4.1, 0.12), DARK);
      if (detail > 2 && i % 2 && base < -3) quad4(out, 'dark', f.P(u - 0.4, -2.4, 0.06), f.P(u + 0.4, -2.4, 0.06), f.P(u + 0.4, -1.4, 0.06), f.P(u - 0.4, -1.4, 0.06), DARK);
    }
  }
}

/** A pier seen from afar: only the two faces that turn outward. */
function post(out, x, z, h, y0, y1) {
  const faces = FACES(x - h, x + h, z - h, z + h);
  for (const k of Math.abs(x) > 18 ? [x > 0 ? 1 : 3, 0, 2] : [z > -50 ? 0 : 2, 1, 3]) quad4(out, 'wall', faces[k].P(0, y0), faces[k].P(2 * h, y0), faces[k].P(2 * h, y1), faces[k].P(0, y1), WALL);
}

/** The Hall of Honour: podium, steps, 44 piers and corner piers, inner hall and entablature. */
function hall(out, detail) {
  const [X, Z0, Z1] = [20.83, -82.75, -25.4],
    top = HALL + 14.4;
  abox(out, 'wall', [-25.55, -6, -88.4], [25.55, 7.1, -12.3], WALL, { bottom: false });
  if (detail > 1) {
    for (const F of FACES(-25.55, 25.55, -88.4, -13.2).slice(1)) {
      fbox(out, 'wall', F, 0, F.length, 6.55, 7.16, -0.1, 0.25, CREAM, { bottom: true });
      fbox(out, 'wall', F, 0, F.length, -6, 0.5, -0.1, 0.3, DEEP);
    }
    quad4(out, 'paving', [-25.5, 7.2, -12.35], [25.5, 7.2, -12.35], [25.5, 7.2, -88.3], [-25.5, 7.2, -88.3], PAVE);
  }
  for (let i = 0; i < pick(detail, 1, 1, 3, 3); i++) {
    const m = 2.45 - i * 0.8;
    abox(out, 'paving', [-X - m, 7, Z0 - m], [X + m, detail > 1 ? 7.4 + i * 0.3 : HALL, Z1 + (detail > 1 ? 5.3 - i * 1.8 : 2.4)], STEP, { bottom: false });
  }
  // Inner hall, recessed in the middle of the front where the bronze doors stand.
  const [cx, cz0, cz1, recess] = [16, Z0 + 5.1, Z1 - 5.1, 7.35];
  const core = detail < 2 ? SHADE : DEEP;
  if (detail === 0) abox(out, 'wall', [-cx, HALL, cz0], [cx, top + 0.2, cz1], core, { bottom: false });
  else {
    abox(out, 'wall', [-cx, HALL, cz0], [cx, top + 0.2, cz1 - 6], core, { bottom: false });
    for (const k of [-1, 1]) abox(out, 'wall', [Math.min(k * recess, k * cx), HALL, cz1 - 6.1], [Math.max(k * recess, k * cx), top + 0.2, cz1], core, { bottom: false });
    quad4(out, 'dark', [-recess, HALL + 0.05, cz1 - 5.85], [recess, HALL + 0.05, cz1 - 5.85], [recess, top, cz1 - 5.85], [-recess, top, cz1 - 5.85], DARK);
  }
  // Piers.
  const front = [2.68, 6.88, 11.08, 15.28].flatMap((x) => [-x, x]);
  const side = Array.from({ length: 14 }, (_, i) => Z1 - 2.05 - 2.243 - 0.7 - i * 3.643);
  const pier = (x, z, half = 0.7) => detail === 0 ? post(out, x, z, half, HALL - 0.05, top + 0.05) : abox(out, 'wall', [x - half, HALL - 0.05, z - half], [x + half, top + 0.05, z + half], WALL, { bottom: false });
  for (const z of [Z1 - 0.7, Z0 + 0.7]) for (const x of front) pier(x, z);
  for (const x of [-X + 0.7, X - 0.7]) for (const z of side) pier(x, z);
  for (const x of [-X + 1.025, X - 1.025]) for (const z of [Z1 - 1.025, Z0 + 1.025]) pier(x, z, 1.025);
  // Lintel, wall band, carved cornice and the flat roof.
  abox(out, 'wall', [-X, top, Z0], [X, top + 2.5, Z1], WALL);
  abox(out, 'wall', [-X - 0.45, top + 2.45, Z0 - 0.45], [X + 0.45, top + 3.2, Z1 + 0.45], CREAM);
  abox(out, 'wall', [-X - 0.85, top + 3.15, Z0 - 0.85], [X + 0.85, top + 3.6, Z1 + 0.85], CREAM);
  quad4(out, 'lead', [-X - 0.7, top + 3.72, Z1 + 0.7], [X + 0.7, top + 3.72, Z1 + 0.7], [X + 0.7, top + 3.72, Z0 - 0.7], [-X - 0.7, top + 3.72, Z0 - 0.7], LEAD);
  if (detail < 2) return;
  const R = FACES(-X, X, Z0, Z1);
  for (const F of R) {
    fbox(out, 'wall', F, 0, F.length, top, top + 0.95, -0.2, 0.08, CREAM, { bottom: true });
    if (detail > 2) {
      const n = Math.round(F.length / 0.72);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n) * F.length;
        fbox(out, 'wall', F, u - 0.17, u + 0.17, top + 2.62, top + 3.17, 0.4, 0.66, DEEP, { bottom: true });
      }
    }
  }
  // Door with its bronze lattice, the piers beside it, and Ataturk's texts in gilded letters.
  for (const x of [-7.05, -2.68, 2.68, 7.05]) abox(out, 'wall', [x - 0.6, HALL - 0.05, cz1 - 5.9], [x + 0.6, top + 0.1, cz1 - 4.7], DEEP, { bottom: false });
  const lattice = (F, u0, u1, y0, y1, d, nx, ny) => {
    quad4(out, 'dark', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), rgb('8d97a0'));
    if (detail < 3) return;
    for (let i = 0; i <= nx; i++) fbox(out, 'dark', F, u0 + ((u1 - u0) * i) / nx - 0.08, u0 + ((u1 - u0) * i) / nx + 0.08, y0, y1, d, d + 0.08, BRONZE);
    for (let i = 0; i <= ny; i++) fbox(out, 'dark', F, u0, u1, y0 + ((y1 - y0) * i) / ny - 0.08, y0 + ((y1 - y0) * i) / ny + 0.08, d, d + 0.07, BRONZE, { bottom: true });
  };
  const S = facade([0, cz1], [1, 0]),
    N = facade([0, cz0], [-1, 0]);
  lattice(S, -2.05, 2.05, HALL + 0.05, HALL + 8, -5.7, 6, 10);
  lattice(N, -2.6, 2.6, HALL + 1, HALL + 10, 0.1, 7, 11);
  for (const k of [-1, 1]) {
    for (const u of [9, 13.1]) {
      const rows = detail > 2 ? 16 : 1;
      for (let i = 0; i < rows; i++) {
        const [y0, y1] = detail > 2 ? [HALL + 10.2 - i * 0.52, HALL + 10.44 - i * 0.52] : [HALL + 2.4, HALL + 10.4];
        const cut = detail > 2 ? ((i * 7) % 5) * 0.18 : 0;
        quad4(out, 'trim', S.P(k * u - 1.35, y0, 0.08), S.P(k * u + 1.4 - cut, y0, 0.08), S.P(k * u + 1.4 - cut, y1, 0.08), S.P(k * u - 1.35, y1, 0.08), detail > 2 ? GOLD : rgb('d1b178'));
      }
    }
    // Bronze windows in the side walks.
    const F = k > 0 ? facade([cx, cz1], [0, -1]) : facade([-cx, cz0], [0, 1]);
    for (let i = 0; i < 9; i++) {
      const u = 4.5 + i * 4.9 - (k > 0 ? 0 : 0.6);
      quad4(out, 'dark', F.P(u - 0.9, HALL + 0.6, 0.1), F.P(u + 0.9, HALL + 0.6, 0.1), F.P(u + 0.9, HALL + 4.4, 0.1), F.P(u - 0.9, HALL + 4.4, 0.1), DARK);
    }
  }
}

/** The stair of 42 steps, the speaker's stand, and the relief walls with their bronze bowls. */
function stairs(out, detail) {
  if (detail === 0) {
    quad4(out, 'paving', [-25.5, 0, 7.5], [25.5, 0, 7.5], [25.5, 7.1, -12.3], [-25.5, 7.1, -12.3], STEP);
    for (const k of [-1, 1]) tri(out, 'paving', ...(k > 0 ? [[25.5, 0, 7.5], [25.5, 0, -12.3], [25.5, 7.1, -12.3]] : [[-25.5, 0, -12.3], [-25.5, 0, 7.5], [-25.5, 7.1, -12.3]]), STEP);
  } else {
    const n = pick(detail, 0, 7, 19, 37);
    for (let i = 0; i < n; i++) {
      const s = (i * 37) / n; // the real step this one stands for
      const z = s < 26 ? 7.5 - s * 0.41 : -5.2 - (s - 26) * 0.65;
      const half = s < 8 ? 25.6 + (8 - s) * 0.45 : 25.6;
      const y = (7.1 * (i + 1)) / n;
      if (z > -4) abox(out, 'paving', [-half, y - 7.1 / n - 0.1, -4.2], [half, y, z], STEP, { bottom: false });
      if (y > 3.5) abox(out, 'paving', [-17.7, y - 7.1 / n - 0.1, -12.6], [17.7, y, Math.min(z, -4.1)], STEP, { bottom: false });
    }
    if (detail > 1) abox(out, 'trim', [-1.9, 4.9, -4.9], [1.9, 6.2, -4.1], MARBLE);
  }
  for (const k of [-1, 1]) {
    const [a, b] = k > 0 ? [17.6, 41.8] : [-41.8, -17.6];
    abox(out, 'wall', [a, -1.2, -13.2], [b, 6.2, -4], WALL, { bottom: false });
    if (detail === 0) continue;
    const F = facade([0, -4], [1, 0]);
    const [u0, u1] = k > 0 ? [18.4, 40.9] : [-40.9, -18.4];
    if (detail > 1) {
      fbox(out, 'wall', F, a, b, 5.75, 6.24, -0.4, 0.14, CREAM, { bottom: true });
      quad4(out, 'wall', F.P(u0, 0.7, 0.07), F.P(u1, 0.7, 0.07), F.P(u1, 5.3, 0.07), F.P(u0, 5.3, 0.07), DEEP);
    }
    for (let i = 0; i < 5; i++) {
      const x = k * (21.3 + i * 4.15);
      if (detail === 1) {
        lathe(out, 'dark', [x, -5.6], [[6.2, 0.4, 0.4], [7.5, 1.35, 1.35]], 5, BRONZE);
        continue;
      }
      abox(out, 'wall', [x - 0.95, 6.1, -6.55], [x + 0.95, 6.5, -4.65], CREAM, { bottom: false });
      lathe(out, 'dark', [x, -5.6], [[6.45, 0.65, 0.65], [6.75, 0.35, 0.35], [6.85, 0.6, 0.6], [7.2, 1.15, 1.15], [7.6, 1.35, 1.35], [7.62, 1.2, 1.2], [7.3, 0.3, 0.3]], detail > 2 ? 14 : 8, BRONZE);
    }
  }
}

/** Paving of the plaza with its carpet of coloured stone. */
function plaza(out, detail) {
  abox(out, 'paving', [-41.5, -1.4, -4.5], [42.5, 0, 119], PAVE, { bottom: false });
  for (const [a, b] of [[-54.6, -41.4], [42.4, 43.2]]) abox(out, 'paving', [a, -5, 44], [b, 0, 71], PAVE, { bottom: false });
  if (detail < 1) return;
  const [x0, x1, z0, z1, y] = [-38.6, 39.8, 9.6, 115, 0.05];
  const strip = (a, b, c, d, color, h = y) => quad4(out, 'paving', [a, h, d], [b, h, d], [b, h, c], [a, h, c], color);
  const w = 0.55;
  const [nx, nz] = pick(detail, [0, 0], [2, 3], [6, 8], [10, 13]);
  for (let i = 0; i <= nx; i++) {
    const x = x0 + ((x1 - x0) * i) / nx;
    strip(x - w / 2, x + w / 2, z0, z1, BAND);
  }
  for (let i = 0; i <= nz; i++) {
    const z = z0 + ((z1 - z0) * i) / nz;
    strip(x0, x1, z - w / 2, z + w / 2, BAND, y + 0.05);
  }
  const cell = [(x1 - x0) / nx, (z1 - z0) / nz];
  if (detail > 2)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const [x, z] = [x0 + (i + 0.5) * cell[0], z0 + (j + 0.5) * cell[1]];
        fan(out, 'paving', [[x - 1.9, y, z], [x, y, z + 1.9], [x + 1.9, y, z], [x, y, z - 1.9]], (i + j) % 2 ? RED : BAND);
      }
}

/** The stairs of the southeast side with the flagpole, and the six steps up from the Road of Lions. */
function sideStairs(out, detail) {
  if (detail === 0) quad4(out, 'paving', [55.7, -4.6, 71.6], [55.7, -4.6, 42], [43, 0, 42], [43, 0, 71.6], STEP);
  else {
    const n = pick(detail, 0, 5, 14, 28);
    for (let i = 0; i < n; i++) abox(out, 'paving', [42.5, -5, 41.9], [55.7 - (12.6 * i) / n, -4.2 + (4.2 * (i + 1)) / n - (i === n - 1 ? 0.02 : 0), 71.6], STEP, { bottom: false });
    const m = pick(detail, 0, 2, 6, 6);
    for (let i = 0; i < m; i++) abox(out, 'paving', [-56.4 + (1.9 * i) / m, -5, 47], [-54.4, ROAD + (0.9 * (i + 1)) / m - 0.02, 71], STEP, { bottom: false });
  }
  const [x, z] = [45.6, 57.2];
  if (detail > 0) abox(out, 'trim', [x - 1.7, -5, z - 2.2], [x + 1.7, 1.2, z + 2.2], MARBLE, { bottom: false });
  const r = pick(detail, 0.35, 0.3, 0.24, 0.22);
  lathe(out, 'trim', [x, z], [[-1, r, r], [30.7, r * pick(detail, 1, 1, 0.6, 0.45), r * pick(detail, 1, 1, 0.6, 0.45)]], pick(detail, 3, 4, 6, 10), POLE);
  // The flag, blowing along +X, with its crescent and star.
  const n = pick(detail, 1, 1, 4, 8),
    [fx, fy, w, h] = [x + 0.12, 26, 6.6, 4.4];
  const p = (u, v, d) => [fx + u * w, fy + v * h - u * 0.7, z + Math.sin(u * 5.5) * 0.45 * (detail > 1 ? 1 : 0) + d];
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const [a, b, d] = [i / n, (i + 1) / n, 0.04 * s];
      if (s > 0) quad4(out, 'trim', p(a, 0, d), p(b, 0, d), p(b, 1, d), p(a, 1, d), FLAG);
      else quad4(out, 'trim', p(b, 0, d), p(a, 0, d), p(a, 1, d), p(b, 1, d), FLAG);
    }
  if (detail > 2) {
    const ring = (cu, r1, cu2, r2) => {
      for (let i = 0; i < 12; i++) {
        const at = (k, c, q) => [c + (Math.cos((k / 12) * Math.PI * 1.56 + 0.7) * q * h) / w, 0.5 + Math.sin((k / 12) * Math.PI * 1.56 + 0.7) * q];
        for (const s of [-1, 1]) {
          const f = ([u, v]) => p(u, v, 0.09 * s);
          const q = [f(at(i, cu, r1)), f(at(i + 1, cu, r1)), f(at(i + 1, cu2, r2)), f(at(i, cu2, r2))];
          for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) tri(out, 'trim', ...(s > 0 ? t : [t[0], t[2], t[1]]), MARBLE);
        }
      }
    };
    ring(0.33, 0.25, 0.365, 0.2);
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + (i * 2 * Math.PI) / 5;
        const f = (r, b) => p(0.55 + (Math.cos(b) * r * h) / w, 0.5 + Math.sin(b) * r, 0.09 * s);
        const q = [f(0.12, a), f(0.045, a + 0.63), f(0, 0), f(0.045, a - 0.63)];
        for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) tri(out, 'trim', ...(s > 0 ? [t[0], t[2], t[1]].reverse() : t.slice().reverse()), MARBLE);
      }
  }
}

/** A crouching lion, reduced to its masses: haunch, back, chest, head, paws. `k` is where it looks. */
function lion(out, x, z, k, detail) {
  const y = ROAD;
  const box = (a, b, c, d, y0, y1, color = MARBLE, slot = 'trim') => abox(out, slot, [x + Math.min(k * a, k * b), y + y0, z + c], [x + Math.max(k * a, k * b), y + y1, z + d], color, { bottom: false });
  box(-1.8, 1.8, -0.95, 0.95, -0.2, 0.55, CREAM, 'wall');
  if (detail < 2) return box(-1.5, 1.4, -0.5, 0.5, 0.5, 1.6);
  box(-1.55, -0.55, -0.62, 0.62, 0.5, 1.4);
  box(-1.4, 0.8, -0.42, 0.42, 0.5, 1.5);
  box(0.25, 0.95, -0.52, 0.52, 0.5, 1.68);
  if (detail < 3) return box(0.7, 1.45, -0.36, 0.36, 1.05, 1.9);
  box(0.7, 1.3, -0.4, 0.4, 1.15, 1.98);
  box(1.25, 1.58, -0.27, 0.27, 1.12, 1.66);
  for (const s of [-1, 1]) {
    box(0.6, 1.65, Math.min(s * 0.16, s * 0.5), Math.max(s * 0.16, s * 0.5), 0.5, 0.82);
    box(0.75, 0.95, Math.min(s * 0.24, s * 0.42), Math.max(s * 0.24, s * 0.42), 1.95, 2.1);
    box(-1, -0.3, Math.min(s * 0.5, s * 0.72), Math.max(s * 0.5, s * 0.72), 0.5, 0.9);
  }
}

/** The Road of Lions: paving, lawns, low walls, 24 lions, and the retaining wall of its terrace. */
function road(out, detail) {
  const [x0, x1] = [-316, -55.6];
  abox(out, 'paving', [x0, -3, 50.4], [x1, ROAD, 70.8], PAVE, { bottom: false });
  // Entrance stairs of 26 steps, 4 m high, and the terrace on which the two towers stand.
  abox(out, 'paving', [-319.4, -7, 34.6], [-299.8, ROAD - 0.03, 87.5], PAVE, { bottom: false });
  const n = pick(detail, 1, 4, 13, 26);
  if (detail === 0) quad4(out, 'paving', [-330, -5.1, 35], [-330, -5.1, 85.4], [-319.3, ROAD, 85.4], [-319.3, ROAD, 35], STEP);
  else for (let i = 0; i < n; i++) abox(out, 'paving', [-330 + (10.5 * i) / n, -7, 35], [-319.2, ROAD - 4 + (4 * (i + 1)) / n - (i === n - 1 ? 0.06 : 0), 85.4], STEP, { bottom: false });
  abox(out, 'wall', [-300, -7, 84.3], [-54.4, ROAD + 0.35, 85.1], WALL, { bottom: false });
  if (detail > 1) abox(out, 'wall', [-299.9, ROAD + 0.1, 84.15], [-54.5, ROAD + 0.42, 85.25], CREAM);
  if (detail === 0) return;
  const pairs = [-87, -123.2, -160, -196.7, -233.3, -269.5];
  for (const [z, w0, w1, g0, g1] of [[52.8, 50.45, 51.3, 51.5, 54], [68.2, 69.9, 70.75, 67, 69.6]]) {
    abox(out, 'wall', [x0 + 16, -2.5, w0], [x1, ROAD + 0.9, w1], WALL, { bottom: false });
    const ends = [x1 - 0.6, ...pairs.flatMap((x) => [x + 5.1, x - 5.1]), -299];
    for (let i = 0; i < ends.length; i += 2) quad4(out, 'lawn', [ends[i + 1], ROAD + 0.12, g1], [ends[i], ROAD + 0.12, g1], [ends[i], ROAD + 0.12, g0], [ends[i + 1], ROAD + 0.12, g0], LAWN);
    for (const x of pairs) for (const k of [-1, 1]) lion(out, x + k * 3.05, z, k, detail);
    if (detail > 1) abox(out, 'wall', [x0 + 16, ROAD + 0.86, w0 - 0.12], [x1, ROAD + 1.02, w1 + 0.12], CREAM);
  }
}

function build(out, detail) {
  hall(out, detail);
  stairs(out, detail);
  plaza(out, detail);
  sideStairs(out, detail);
  road(out, detail);
  // Towers: floor, foot of the walls, and which faces have an opening (true: a door, false: a window).
  tower(out, [-54.6, -41.2, -13.2, -1.6], 0, -4, [[3, false], [0, true]], detail); // Cumhuriyet
  tower(out, [-54.4, -41, 32, 44.3], 0, -4, [[0, true], [3, false]], detail); // Mudafaa-i Hukuk
  tower(out, [41.8, 55, -13.9, -1.6], 0, -8, [[1, false], [2, false]], detail); // Inkilap
  tower(out, [42, 55.4, 29.6, 41.8], 0, -8, [[0, true], [1, false]], detail); // Misak-i Milli
  tower(out, [-54.1, -41, 70.7, 84.5], 0, -7, [[2, true], [3, false]], detail); // Mehmetcik
  tower(out, [-54.2, -41, 118, 130.1], 0, -9, [[3, false], [0, false]], detail); // Zafer
  tower(out, [42, 55.2, 118, 130.1], 0, -9, [[1, false], [0, false]], detail); // Baris
  tower(out, [42, 55.4, 71.6, 85.2], 0, -8, [[2, true], [1, false]], detail); // 23 Nisan
  tower(out, [-314.4, -300.5, 34.8, 47.4], ROAD, -7, [[0, true], [3, true]], detail); // Istiklal, Hurriyet
  tower(out, [-314.3, -300.4, 74.8, 87.3], ROAD, -7, [[2, true], [3, true]], detail);
  // Wings between them.
  wing(out, [-54.2, -41.5, -1.7, 32.1], -4, [1], [3], detail);
  wing(out, [42.2, 54.8, -1.7, 29.7], -8, [3], [1], detail);
  wing(out, [-53.8, -41.4, 84.4, 118.1], -7, [1], [3], detail);
  wing(out, [42.4, 54.9, 85.1, 118.1], -8, [3], [1], detail);
  wing(out, [-41.2, 42.2, 118.4, 129.7], -9, [0, 2], [], detail);
  if (detail > 1) abox(out, 'trim', [-1.7, 0.4, 123.2], [1.7, 1.9, 125], MARBLE, { bottom: false }); // tomb of Ismet Inonu
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'lawn', 'wall', 'lead', 'dark', 'trim'] });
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
