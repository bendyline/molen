/**
 * Madison Square Garden, New York (Charles Luckman Associates, 1968; renovated 2011-2013): the round
 * arena in 48 bays of brown aggregate panels between grey piers, the white compression ring of its
 * cable roof carried clear of the wall on struts, the flat roof inside its ring of machinery with the
 * well over the center scoreboard, four dark glass stair towers on the diagonals with their screens,
 * and the theater block toward Eighth Avenue.
 *
 * Frame (footprint.json): origin near the middle of the arena, +X runs to Seventh Avenue and Two Penn
 * Plaza, -X to Eighth Avenue, +Z to 31st Street and -Z to 33rd Street. Plan and heights are the mapped
 * ones. The low lobby between the arena and Two Penn Plaza belongs to that building and is left to it.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  pier: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};

// Brown exposed aggregate between pale ribs; FAR is their mean for the farthest level.
const FIELD = rgb('84674f'),
  FAR = rgb('8f7860'),
  RIB = rgb('ada38c'),
  RIB_SIDE = rgb('8d8370');
const PIER = rgb('96948d'),
  PIER_JOINT = rgb('77756f'),
  SLOT = rgb('57524b'),
  WHITE = rgb('e2e1dc'),
  STRUT = rgb('b9b6ae');
const ROOF = rgb('8b8178'),
  DECK = rgb('cfccc4'),
  UNIT = rgb('b4b3ae'),
  FAN = rgb('56585a');
const GLASS = rgb('232a33'),
  GLASS_LIT = rgb('303a46'),
  MULLION = rgb('6d737a');
const LIME = rgb('c8c1b4'),
  LIME_DARK = rgb('8f897e'),
  GRANITE = rgb('74584a');
const BLUE = rgb('2c6d9c'),
  NAVY = rgb('24456f'),
  SIGN = rgb('2f7fb4'),
  PALE = rgb('b7cdd0');

const C = [-1.45, -1.1]; // middle of the mapped circle
const BAYS = 48;
const RIM = 64.4;
const WALL = 62.6; // apothem side of the drum's corners
const TOP = 40; // the deck outside the main roof
const at = (r, a) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
const angle = (i, n = BAYS) => ((i + 0.5) / n) * 2 * Math.PI;
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The wall plane of bay i of n: u = 0 at its middle. */
function bay(i, n, r) {
  const a = at(r, angle(i + 1, n)),
    b = at(r, angle(i, n));
  const F = wallFace(a, b);
  const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return { ...facade([x, z], F.along), half: F.length / 2 };
}

/** A flat ring between two radii, seen from above or below. */
function washer(out, slot, r0, r1, y, n, color, up = true) {
  for (let i = 0; i < n; i++) {
    const a = angle(i, n),
      b = angle(i + 1, n);
    const p = (r, t) => {
      const [x, z] = at(r, t);
      return [x, y, z];
    };
    if (up) quad4(out, slot, p(r1, b), p(r1, a), p(r0, a), p(r0, b), color);
    else quad4(out, slot, p(r0, b), p(r0, a), p(r1, a), p(r1, b), color);
  }
}

/** A cylinder's wall facing out, or in. */
function shell(out, slot, r, y, Y, n, color, inside = false) {
  for (let i = 0; i < n; i++) {
    const [x, z] = at(r, angle(i, n)),
      [X, Z] = at(r, angle(i + 1, n));
    if (inside) quad4(out, slot, [x, y, z], [X, y, Z], [X, Y, Z], [x, Y, z], color);
    else quad4(out, slot, [X, y, Z], [x, y, z], [x, Y, z], [X, Y, Z], color);
  }
}

function drum(out, detail) {
  const n = detail === 0 ? 24 : BAYS;
  shell(out, 'pier', WALL, -1.2, TOP, n, detail === 0 ? FAR : PIER);
  if (detail === 0) {
    // The grey piers between the bays and the open gallery under the ring.
    for (let i = 0; i < n; i++) {
      const F = bay(i, n, WALL);
      flat(out, 'pier', F, -0.9, 0.9, 5, 39, 0.15, PIER);
      flat(out, 'glass', F, -F.half, F.half, 0, 4.4, 0.15, GLASS);
    }
  }
  for (let i = 0; detail > 0 && i < n; i++) {
    const F = bay(i, n, WALL),
      h = F.half,
      w = h - 0.9;
    flat(out, 'glass', F, -h + 0.3, h - 0.3, 0.2, 4.3, 0.1, GLASS);
    if (detail === 1) {
      flat(out, 'panel', F, -w, w, 4.8, 39.4, 0.3, FIELD);
      for (const u of [-w / 3, w / 3]) flat(out, 'panel', F, u - 0.16, u + 0.16, 4.8, 39.4, 0.5, RIB);
      continue;
    }
    // One precast panel: nine strips of brown aggregate between pale ribs, every third rib a wide one,
    // standing in front of the grey piers.
    fbox(out, 'panel', F, -w, w, 4.8, 39.5, 0, 0.85, RIB, { bottom: true });
    const W = w - 0.16;
    flat(out, 'panel', F, -W, W, 4.9, 39.3, 0.91, FIELD);
    for (let k = 1; k < 9; k++) {
      const wide = k % 3 === 0;
      if (detail === 2 && !wide) {
        const u = -W + (2 * W * k) / 9;
        flat(out, 'panel', F, u - 0.06, u + 0.06, 4.9, 39.3, 1.0, RIB);
        continue;
      }
      const u = -W + (2 * W * k) / 9,
        a = u - (wide ? 0.13 : 0.06),
        b = u + (wide ? 0.13 : 0.06);
      flat(out, 'panel', F, a, b, 4.9, 39.3, 1.05, RIB);
      quad4(out, 'panel', F.P(a, 4.9, 0.91), F.P(a, 4.9, 1.05), F.P(a, 39.3, 1.05), F.P(a, 39.3, 0.91), RIB_SIDE);
      quad4(out, 'panel', F.P(b, 4.9, 1.05), F.P(b, 4.9, 0.91), F.P(b, 39.3, 0.91), F.P(b, 39.3, 1.05), RIB_SIDE);
    }
    if (detail === 3)
      for (let y = 7.2; y < 39; y += 2.3) {
        flat(out, 'panel', F, -W, W, y - 0.035, y + 0.035, 0.96, RIB);
        for (const s of [-1, 1]) {
          const [a, b] = [s * h, s * w].sort((p, q) => p - q);
          flat(out, 'pier', F, a, b, y - 0.03, y + 0.03, 0.05, PIER_JOINT);
        }
      }
  }
}

/** The compression ring on its struts, and the roof inside it. */
function roof(out, detail) {
  const n = detail === 0 ? 24 : BAYS;
  const IN = 48.4;
  washer(out, 'roof', IN, WALL, TOP, n, DECK);
  shell(out, 'pier', IN, TOP - 0.2, 44.2, n, STRUT);
  // The roof proper falls very slightly to the well at its middle.
  const WELL = 9;
  const m = 12;
  if (detail === 0) {
    lathe(out, 'roof', C, [[44.2, IN, IN], [43.6, WELL, WELL]], 24, ROOF, { capTop: false, rotation: angle(0, 24) });
    tower(out, 'roof', C, WELL, 24, 43, 43.6, FAN, { rotation: angle(0, 24) });
  } else {
    const p = (r, t, y) => {
      const [x, z] = at(r, t);
      return [x, y, z];
    };
    for (let i = 0; i < n; i++) {
      const a = angle(i, n),
        b = angle(i + 1, n);
      quad4(out, 'roof', p(IN, b, 44.2), p(IN, a, 44.2), p(WELL, a, 43.6), p(WELL, b, 43.6), ROOF);
    }
    shell(out, 'metal', WELL, 40.2, 43.6, n, STRUT, true);
    washer(out, 'metal', 0.02, WELL, 40.2, m * 2, UNIT);
    shell(out, 'metal', WELL + 0.5, 43.5, 44.2, m, WHITE);
    washer(out, 'metal', WELL - 0.02, WELL + 0.5, 44.2, m, WHITE);
    shell(out, 'metal', WELL - 0.02, 43.5, 44.2, m, WHITE, true);
    abox(out, 'metal', [C[0] - 5.4, 40.2, C[1] - 3.2], [C[0] + 5.2, 43.4, C[1] + 3.6], DECK, { bottom: false });
    abox(out, 'metal', [C[0] - 3.8, 43.4, C[1] - 2], [C[0] + 3, 44.6, C[1] + 2], WHITE, { bottom: false });
    if (detail > 1) {
      for (const x of [-3.6, -1.2, 1.2, 3.4]) abox(out, 'metal', [C[0] + x - 0.7, 43.4, C[1] + 2.3], [C[0] + x + 0.7, 44.1, C[1] + 3.3], FAN, { bottom: false });
      for (const [y, r, color] of [[44.22, 47.9, STRUT]]) {
        shell(out, 'metal', r, y - 0.2, y + 0.35, n, color, true);
        shell(out, 'metal', r + 0.5, y - 0.2, y + 0.35, n, color);
        washer(out, 'metal', r, r + 0.5, y + 0.35, n, color);
      }
    }
  }
  // Plant on the deck: cooling fans, ducts and housings, as the aerial shows them.
  if (detail > 0) {
    const y = TOP;
    for (const t of [-78, -64, -52, 38, 125, 109].slice(0, detail === 1 ? 4 : 6)) {
      const a = (t * Math.PI) / 180,
        [x, z] = at(55.6, a);
      lathe(out, 'metal', [x, z], [[y, 2.4, 2.4], [y + 2.1, 2.3, 2.3], [y + 2.4, 1.9, 1.9]], detail === 3 ? 16 : 8, UNIT, { capTop: false });
      lathe(out, 'metal', [x, z], [[y + 2, 1.9, 1.9], [y + 2.2, 1.9, 1.9]], detail === 3 ? 16 : 8, FAN);
      if (detail === 3) abox(out, 'metal', [x - 1.9, y + 2.2, z - 0.16], [x + 1.9, y + 2.45, z + 0.16], WHITE);
    }
    const runs = detail === 1 ? 8 : 20;
    for (let k = 0; k < runs; k++) {
      const a = ((k + 0.35) / runs) * 2 * Math.PI;
      if ([-78, -64, -52, 38, 125, 109].some((t) => Math.abs(Math.sin(((t * Math.PI) / 180 - a) / 2)) < 0.075)) continue;
      const F = facade(at(54.4 + (k % 3) * 1.4, a), [Math.sin(a), -Math.cos(a)]);
      const w = 1.4 + ((k * 7) % 5) * 0.55;
      fbox(out, 'metal', F, -w, w, y, y + 1.1 + ((k * 3) % 4) * 0.45, -2.3, 1.6, k % 4 ? DECK : UNIT);
      if (detail === 3) fbox(out, 'metal', F, -w * 0.6, w * 0.6, y + 1.1, y + 2.9, -1, 0.5, UNIT);
    }
  }
  if (detail > 1) {
    // Ventilators standing in two loose rings on the main roof.
    const count = detail === 3 ? 22 : 11;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * 2 * Math.PI + 0.2,
        [x, z] = at(k % 2 ? 24 : 29.5, a);
      lathe(out, 'metal', [x, z], [[43.7, 0.85, 0.85], [45.1, 0.85, 0.85], [45.2, 1.05, 1.05], [45.6, 0.7, 0.7]], detail === 3 ? 8 : 5, UNIT);
    }
    for (let k = 0; k < 6; k++) {
      const [x, z] = at(21.5, (k / 6) * 2 * Math.PI + 0.35);
      abox(out, 'metal', [x - 1.4, 43.7, z - 1.4], [x + 1.4, 44.3, z + 1.4], FAN, { bottom: false });
    }
  }
  // The ring itself, a white box girder standing clear of the wall top.
  const y = 42.7,
    Y = 45,
    r = 61.2;
  shell(out, 'metal', RIM, y, Y, n, WHITE);
  shell(out, 'metal', r, y, Y, n, WHITE, true);
  washer(out, 'metal', r, RIM, Y, n, WHITE);
  washer(out, 'metal', r, RIM, y, n, STRUT, false);
  if (detail === 0) return shell(out, 'pier', 61.8, TOP, y, n, SLOT);
  for (let i = 0; i < n; i++) {
    const F = bay(i, n, WALL),
      h = F.half;
    fbox(out, 'pier', F, h - 0.55, h + 0.55, TOP - 0.1, y + 0.1, -0.9, 0.35, STRUT);
    if (detail < 2) continue;
    const a = [F.P(h - 0.4, TOP + 0.1, -0.4), F.P(-h + 0.4, TOP + 0.1, -0.4)];
    const top = F.P(0, y + 0.05, 0);
    for (const p of a) beam(out, 'metal', p, top, 0.26, 0.26, STRUT);
    if (detail === 3) {
      // Joints of the ring's cladding and the cable clamps on it.
      fbox(out, 'metal', F, h - 0.12, h + 0.12, y + 0.1, Y - 0.1, 1.7, 1.93, STRUT);
      fbox(out, 'metal', F, h - 0.35, h + 0.35, Y - 0.05, Y + 0.45, 0.1, 1.2, STRUT);
    }
  }
}

/** Dark glass on a wall face with its grid of mullions. */
function curtain(out, F, u0, u1, y0, y1, detail, { bay: width = 1.9, floor = 3.1, d = 0.1 } = {}) {
  flat(out, 'glass', F, u0, u1, y0, y1, d, GLASS);
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / width)),
    m = Math.max(1, Math.round((y1 - y0) / floor));
  const every = detail === 2 ? 2 : 1;
  for (let k = 0; k <= n; k += every) {
    const u = u0 + ((u1 - u0) * k) / n;
    if (detail === 3) fbox(out, 'metal', F, u - 0.09, u + 0.09, y0, y1, d, d + 0.2, MULLION);
    else flat(out, 'metal', F, u - 0.14, u + 0.14, y0, y1, d + 0.12, MULLION);
  }
  for (let k = every; k < m; k += every) {
    const y = y0 + ((y1 - y0) * k) / m;
    flat(out, 'metal', F, u0, u1, y - 0.07, y + 0.07, d + 0.13, MULLION);
  }
  if (detail === 3)
    for (let k = 0; k < n; k++)
      for (let j = 0; j < m; j++)
        if ((k * 5 + j * 3) % 7 === 0) {
          const a = u0 + ((u1 - u0) * k) / n + 0.12,
            b = u0 + ((u1 - u0) * (k + 1)) / n - 0.12;
          flat(out, 'glass', F, a, b, y0 + ((y1 - y0) * j) / m + 0.1, y0 + ((y1 - y0) * (j + 1)) / m - 0.1, d + 0.06, GLASS_LIT);
        }
}

/** An advertising screen: a dark case and a bright picture in a few plain fields. */
function screen(out, F, u0, u1, y0, y1, d, detail, seed = 0) {
  fbox(out, 'metal', F, u0, u1, y0, y1, d - 0.5, d, GLASS, { bottom: true });
  const w = u1 - u0,
    h = y1 - y0;
  const field = (a, b, c, e, color, k) =>
    flat(out, 'glass', F, u0 + w * a, u0 + w * b, y0 + h * c, y0 + h * e, d + 0.06 * k, color);
  field(0.03, 0.97, 0.03, 0.97, rgb('2b66b8'), 1);
  if (detail < 2) return;
  field(0.03, 0.97, 0.03, 0.34, rgb('e6ebf0'), 2);
  field(0.03, 0.97, 0.78, 0.97, rgb('17335f'), 2);
  if (detail < 3) return;
  const tint = ['e07a2f', '4aa3d8', 'c43d44'].map(rgb);
  for (let k = 0; k < 3; k++) field(0.12 + k * 0.27, 0.32 + k * 0.27, 0.36, 0.7 - ((k + seed) % 3) * 0.07, tint[(k + seed) % 3], 2);
  field(0.12, 0.88, 0.2, 0.27, rgb('24456f'), 3);
  field(0.22, 0.78, 0.09, 0.15, rgb('24456f'), 3);
  field(0.2, 0.8, 0.84, 0.91, rgb('dfe8f2'), 3);
}

/** Capital letters as strokes on a 1 x 1 field, [x, y] pairs. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]],
  E: [[1, 0, 0, 0, 0, 1, 1, 1], [0, 0.5, 0.8, 0.5]],
  G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.45, 0.6, 0.45]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0, 1, 0, 0, 0.9, 0]],
  M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]],
  N: [[0, 0, 0, 1, 1, 0, 1, 1]],
  O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 1, 0.75, 0.7, 0.48, 0, 0.48]],
  Q: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0], [0.6, 0.3, 1, 0]],
  R: [[0, 0, 0, 1, 0.7, 1, 1, 0.75, 0.7, 0.5, 0, 0.5], [0.55, 0.5, 1, 0]],
  S: [[1, 0.85, 0.7, 1, 0.25, 1, 0, 0.78, 0.2, 0.55, 0.8, 0.45, 1, 0.22, 0.75, 0, 0.3, 0, 0, 0.15]],
  T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]],
  U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]],
  V: [[0, 1, 0.5, 0, 1, 1]],
  Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

/** A line of capitals centered at u on a facade, its strokes flat strips. */
function words(out, F, text, u, y, height, d, color) {
  const pitch = height * 0.92,
    width = height * 0.62,
    t = height * 0.085;
  [...text].forEach((c, i) => {
    const left = u + (i - (text.length - 1) / 2) * pitch - width / 2;
    for (const line of GLYPHS[c] ?? [])
      for (let k = 0; k + 3 < line.length; k += 2) {
        const [ax, ay, bx, by] = [line[k] * width, line[k + 1] * height, line[k + 2] * width, line[k + 3] * height];
        const n = Math.hypot(bx - ax, by - ay),
          p = (-(by - ay) / n) * t,
          q = ((bx - ax) / n) * t;
        quad4(out, 'metal', F.P(left + ax - p, y + ay - q, d), F.P(left + bx - p, y + by - q, d), F.P(left + bx + p, y + by + q, d), F.P(left + ax + p, y + ay + q, d), color);
      }
  });
}

/** The four stair towers on the diagonals, as the mapped outer corners; the middle face is the front. */
const TOWERS = [
  { ring: [[-38.7, 51.6], [-46.7, 56.3], [-59.1, 43.7], [-54.7, 35.4]], top: 40.6, station: true, seed: 0 },
  { ring: [[-54.3, -38.1], [-59, -46.6], [-46.7, -58.5], [-37.8, -54.5]], top: 40.6, station: true, seed: 1 },
  { ring: [[51, 36.2], [55.7, 43.7], [43.4, 56], [35, 52.1]], top: 40.6, seed: 2 },
  { ring: [[34.9, -54.1], [43, -58.6], [55.6, -46.5], [51.3, -37.9]], top: 40.6, seed: 0 },
].map((t) => {
  // Close each plan along the drum, just inside its wall.
  const turn = ([x, z]) => Math.atan2(z - C[1], x - C[0]);
  const [a, b] = [turn(t.ring[0]), turn(t.ring[3])];
  const inner = [1, 0.5, 0].map((k) => at(61.7, a + (b - a) * k));
  return { ...t, ring: [...t.ring, ...inner] };
});

function stairTower(out, { ring, top, station, seed }, detail) {
  extrude(out, 'glass', ring, -1.2, top, GLASS, { topSlot: 'roof', topColor: UNIT });
  const walls = [0, 1, 2].map((i) => {
    const f = wallFace(ring[i], ring[i + 1]);
    // Order the ends so the face looks away from the arena.
    const [mx, mz] = [(ring[i][0] + ring[i + 1][0]) / 2 - C[0], (ring[i][1] + ring[i + 1][1]) / 2 - C[1]];
    return f.normal[0] * mx + f.normal[1] * mz > 0 ? f : wallFace(ring[i + 1], ring[i]);
  });
  walls.forEach((F, i) => {
    curtain(out, F, 0.1, F.length - 0.1, i === 1 && station ? 7 : 4.6, top - 0.5, detail);
    if (detail > 0) fbox(out, 'metal', F, 0, F.length, top - 0.5, top + 0.5, -0.4, 0.35, MULLION);
  });
  const F = walls[1],
    L = F.length;
  if (detail === 0) {
    if (station) flat(out, 'metal', F, L * 0.12, L * 0.88, 9, 25, 0.3, rgb('3f78bd'));
    return;
  }
  if (station) {
    screen(out, F, L * 0.12, L * 0.86, 8.6, 25.2, 0.75, detail, seed);
    // The canopy of the Pennsylvania Station entrance under it.
    fbox(out, 'metal', F, L * 0.06, L * 0.94, 4.4, 5, -0.2, 4.6, WHITE, { bottom: true });
    fbox(out, 'metal', F, L * 0.06, L * 0.94, 5, 6.2, 3.4, 4.4, NAVY);
    flat(out, 'metal', F, 0.4, L - 0.4, -0.9, 4.4, 0.2, rgb('6d93ad'));
    for (const u of [L * 0.09, L * 0.91]) fbox(out, 'metal', F, u - 0.5, u + 0.5, -1.2, 4.4, 3.2, 4.2, SIGN);
    flat(out, 'glass', F, L * 0.22, L * 0.78, 0, 3.4, 0.3, GLASS_LIT);
    if (detail === 3) {
      words(out, F, 'PENNSYLVANIA STATION', L * 0.5, 5.28, 0.66, 4.5, WHITE);
      for (let k = 0; k <= 6; k++) {
        const u = L * 0.22 + (L * 0.56 * k) / 6;
        fbox(out, 'metal', F, u - 0.1, u + 0.1, 0, 3.4, 0.3, 0.5, WHITE);
      }
      fbox(out, 'metal', F, L * 0.2, L * 0.8, 3.4, 3.8, 0.3, 1.8, STRUT, { bottom: true });
    }
  } else {
    fbox(out, 'metal', F, L * 0.1, L * 0.9, 4.2, 5.2, -0.2, 1.6, NAVY, { bottom: true });
    if (detail > 1) for (let k = 0; k < 4; k++) flat(out, 'glass', F, L * (0.14 + k * 0.19), L * (0.29 + k * 0.19), 0, 3.8, 0.08, GLASS_LIT);
  }
}

/** The theater block on Eighth Avenue under the curved glass storeys, and the plain east annex. */
const THEATER = [[-66, 33.9], [-74.6, 33.5], [-74.7, 24.5], [-76, 13.3], [-76.7, 1.8], [-76.2, -14.3], [-74.6, -27.6], [-74.9, -36.5], [-66, -36.8], [-60, -30], [-60, 28]];
const TERRACE = [[-60.6, 23], [-70.2, 22.8], [-72.6, 13.2], [-73.7, 7.1], [-73.8, -7.1], [-72.9, -13.8], [-71.3, -22.7], [-60.5, -21], [-60, 0]];
const SHOULDERS = [
  [[-60, 22.4], [-70.2, 22.8], [-66.2, 33.7], [-65, 35.9], [-59.1, 43.7], [-53.6, 35], [-52, 30]],
  [[-60, -22], [-71.3, -22.7], [-68.4, -31.8], [-66, -36.8], [-61.5, -43.6], [-59, -46.6], [-53.6, -37.4], [-52, -30]],
];
/** Outward wall planes of the polyline points a..b of a ring lying on the arena's west side. */
const outer = (ring, a, b) =>
  Array.from({ length: b - a }, (_, i) => {
    const p = ring[a + i],
      q = ring[a + i + 1];
    const f = wallFace(p, q),
      mid = [(p[0] + q[0]) / 2 - C[0], (p[1] + q[1]) / 2 - C[1]];
    return f.normal[0] * mid[0] + f.normal[1] * mid[1] > 0 ? f : wallFace(q, p);
  });

function westSide(out, detail) {
  extrude(out, 'glass', TERRACE, 20, 28.2, GLASS, { topSlot: 'roof', topColor: UNIT });
  for (const ring of SHOULDERS) {
    extrude(out, 'glass', ring, -1.2, 31, GLASS, { topSlot: 'roof', topColor: UNIT });
    for (const F of outer(ring, 1, ring.length - 3)) {
      curtain(out, F, 0, F.length, 4.6, 26.6, detail);
      if (detail === 0) continue;
      // A pale glazed strip under the blue cornice.
      flat(out, 'glass', F, 0, F.length, 26.9, 28.8, 0.16, PALE);
      fbox(out, 'metal', F, 0, F.length, 28.9, 31.2, -0.3, 0.35, NAVY);
      fbox(out, 'metal', F, 0, F.length, 26.4, 26.9, -0.1, 0.3, MULLION);
    }
  }
  for (const F of outer(TERRACE, 1, 6)) {
    curtain(out, F, 0, F.length, 23.2, 27.6, detail, { floor: 2.2 });
    if (detail > 0) fbox(out, 'metal', F, 0, F.length, 27.6, 28.4, -0.3, 0.3, MULLION);
  }
  // Pale stone panels over a brown granite base.
  extrude(out, 'stone', THEATER, -1.2, 23, LIME, { topSlot: 'roof', topColor: UNIT });
  for (const F of outer(THEATER, 1, 7)) {
    const L = F.length;
    if (detail === 0) {
      flat(out, 'stone', F, 0, L, 0, 3.6, 0.15, GRANITE);
      continue;
    }
    fbox(out, 'stone', F, -0.1, L + 0.1, -1.2, 3.7, -0.3, 0.45, GRANITE);
    fbox(out, 'stone', F, 0, L, 6.5, 7.4, -0.3, 0.3, LIME_DARK, { bottom: true });
    fbox(out, 'stone', F, 0, L, 22.3, 23.4, -0.4, 0.3, LIME, { bottom: true });
    if (detail < 2) continue;
    const n = Math.max(1, Math.round(L / 2.4));
    for (let k = 0; k <= n; k++) flat(out, 'stone', F, (L * k) / n - 0.07, (L * k) / n + 0.07, 7.4, 22.3, 0.08, LIME_DARK);
    if (detail === 3) for (const y of [11.2, 14.9, 18.6]) flat(out, 'stone', F, 0, L, y - 0.06, y + 0.06, 0.09, LIME_DARK);
    if (L > 10) for (const u of [L * 0.33]) flat(out, 'stone', F, u - 0.45, u + 0.45, 8, 21.6, 0.14, rgb('8d8373'));
  }
  // End walls of the block toward the plazas, each with a screen and an entrance under a blue sign.
  for (const s of [-1, 1]) {
    const F = s > 0 ? wallFace([-74.6, 33.5], [-66, 33.9]) : wallFace([-66, -36.8], [-74.9, -36.5]);
    const L = F.length;
    if (detail === 0) continue;
    fbox(out, 'stone', F, 0, L, -1.2, 3.7, -0.3, 0.35, GRANITE);
    screen(out, F, 0.6, L - 0.9, 9.5, 19.6, 0.7, detail, s + 1);
    const G = s > 0 ? wallFace([-66.2, 33.7], [-59.1, 43.7]) : wallFace([-59, -46.6], [-66, -36.8]);
    const W = G.length;
    fbox(out, 'metal', G, 0.4, W - 0.2, 5.2, 9.2, 0.1, 0.9, BLUE, { bottom: true });
    fbox(out, 'metal', G, 0.2, W, 3.9, 4.6, 0, 3.4, NAVY, { bottom: true });
    if (detail > 1) {
      flat(out, 'metal', G, 0.8, W - 0.6, 5.6, 8.8, 0.98, SIGN);
      for (let k = 0; k < 5; k++) flat(out, 'glass', G, 0.6 + (k * (W - 1.2)) / 5, 0.4 + ((k + 1) * (W - 1.2)) / 5, 0, 3.7, 0.2, GLASS_LIT);
    }
    if (detail === 3) {
      words(out, G, 'MADISON SQUARE GARDEN', W * 0.5, 6.4, 0.56, 1.1, WHITE);
      words(out, G, 'ENTRANCE', W * 0.5, 7.6, 0.45, 1.1, WHITE);
    }
  }
  if (detail > 0) {
    // The sign and doors of the theater on Eighth Avenue.
    const F = wallFace([-76.2, -14.3], [-76.7, 1.8]);
    fbox(out, 'metal', F, 2, 13.6, 3.9, 6.4, 0.2, 0.95, SIGN, { bottom: true });
    if (detail === 3) words(out, F, 'THE THEATER', 7.8, 4.6, 1.1, 1.05, WHITE);
    screen(out, F, 1.6, 13.8, 9.2, 17.2, 0.8, detail, 1);
    // Machinery on the terrace.
    for (const z of [-15, -4, 9, 17]) abox(out, 'metal', [-69.5, 28.1, z - 2.4], [-65, 30.4 + (z > 0 ? 0.6 : 0), z + 2.4], UNIT, { bottom: false });
  }
}

const ANNEX = [[53, 30], [57.4, 25.2], [65.8, 28.8], [67.6, 23.2], [64, 21.8], [65.5, 17.1], [66.5, 13.2], [67.6, 6.4], [68.1, -0.1], [67.7, -6.1], [67, -13.8], [65.7, -19], [64, -24.5], [67.7, -25.7], [65.6, -31.3], [57.4, -27], [53, -29], [57, 0]];
function eastSide(out, detail) {
  if (detail === 0) {
    extrude(out, 'glass', [[55, 27], [66, 27.6], [68, 0], [66, -28.6], [55, -27]], -1.2, 38, GLASS_LIT, { topSlot: 'roof', topColor: UNIT });
    return;
  }
  extrude(out, 'glass', ANNEX, -1.2, 38, GLASS, { topSlot: 'roof', topColor: UNIT });
  for (const F of outer(ANNEX, 4, 12)) curtain(out, F, 0, F.length, 15.5, 37.4, detail);
  for (const [a, b, c, e] of [
    [[55.7, 28.7], [57.4, 25.2], [65.8, 28.8], [63.9, 32.8]],
    [[57.4, -27], [55.6, -30.7], [63.5, -35.1], [65.6, -31.3]],
  ]) {
    // Stair shafts of plain concrete at both ends of the annex.
    extrude(out, 'pier', [a, b, c, e], -1.2, 44.6, PIER, { topSlot: 'roof', topColor: UNIT });
  }
}

/** The blue vaulted awnings over the arena's own doors on the side streets. */
function awnings(out, detail) {
  if (detail < 2) return;
  for (const t of [62, 73, 84, 95, 106, -66, -78, -90, -102]) {
    const a = (t * Math.PI) / 180;
    const F = facade(at(WALL + 0.3, a), [Math.sin(a), -Math.cos(a)]);
    const steps = detail === 3 ? 6 : 3;
    const p = Array.from({ length: steps + 1 }, (_, k) => {
      const q = Math.PI * (k / steps);
      return [3.1 * Math.cos(q), 3 + 1.5 * Math.sin(q)];
    });
    for (let k = 0; k < steps; k++)
      quad4(out, 'metal', F.P(p[k][0], p[k][1], 4.6), F.P(p[k][0], p[k][1], 0), F.P(p[k + 1][0], p[k + 1][1], 0), F.P(p[k + 1][0], p[k + 1][1], 4.6), NAVY);
    for (let k = 0; k < steps; k++)
      {
        const m = F.P(0, 3, 4.6);
        out.addTriangle('metal', 'palette:#ffffff', [m, F.P(...p[k], 4.6), F.P(...p[k + 1], 4.6)], [F.normal[0], 0, F.normal[1]], [[0, 0], [1, 0], [1, 1]], BLUE);
      }
    quad4(out, 'metal', F.P(-3.1, 3, 0), F.P(3.1, 3, 0), F.P(3.1, 3, 4.6), F.P(-3.1, 3, 4.6), NAVY);
    for (const u of [-2.9, 2.9]) fbox(out, 'metal', F, u - 0.09, u + 0.09, -0.4, 3, 4.3, 4.5, MULLION);
  }
}

function build(out, detail) {
  drum(out, detail);
  roof(out, detail);
  westSide(out, detail);
  eastSide(out, detail);
  for (const t of TOWERS) stairTower(out, t, detail);
  awnings(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['pier', 'panel', 'stone', 'roof', 'glass', 'metal'],
  });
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
