/**
 * Westminster Abbey: Hawksmoor's two west towers over the great west window and the gallery of modern
 * martyrs; the long, high nave on its rows of weathered buttresses and flyers; the north transept with
 * its three gabled portals, arcade, great rose and four spires; the south transept over the cloister;
 * the low crossing lantern; the apse in its crown of radiating chapels; Henry VII's Lady Chapel with
 * its bay windows and domed turrets; the octagonal chapter house under its lead cone; the Great
 * Cloister with the old dormitory range; and the star-shaped lift tower of the Jubilee Galleries.
 *
 * Frame (footprint.json): the crossing stands at the origin, +X runs to the Lady Chapel (east) and +Z to
 * the cloister (south), so the west front faces -X at x = -84.9 and the north transept -Z at z = -35.2.
 * Plan and part heights are the mapped ones; storey heights are read from the photographs listed in
 * reference-observations.json. One recipe draws three levels (1 district, 2 street, 3 closeup) and a
 * short function of its own the skyline.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  arch,
  battlement,
  beam,
  box,
  buttress,
  disc,
  facesOf,
  facing,
  figure,
  flat,
  flyer,
  pane,
  pick,
  pierced,
  pinnacle,
  reveal,
  ringOf,
  strip,
  traceried,
} from './parts.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.1 },
  gilt: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

// Reigate and Bath stone of the medieval church, Portland stone of the towers, the brown Lady Chapel.
const STONE = rgb('ccbc9c'),
  HONEY = rgb('bfa06f'),
  PALE = rgb('ddd0b4'),
  PORTLAND = rgb('d8d1bf'),
  WHITE = rgb('e4dfd0'),
  SHADE = rgb('8f8064'),
  DEEP = rgb('4b4437'),
  TUDOR = rgb('b8a183'),
  TUDOR_PALE = rgb('cdb999');
const LEAD = rgb('a4adb2'),
  LEAD_DARK = rgb('87919a'),
  SLATE = rgb('77787a');
const GLASS = rgb('39444e'),
  LOUVRE = rgb('454442'),
  DOOR = rgb('4a3526'),
  GOLD = rgb('d9ae4a'),
  CLOCK = rgb('1f2a3c');

const EAVE = 33.4,
  RIDGE = 43.4,
  AISLE = 21.6;
const NAVE = 6.7, // half width of the high vessel
  WALL = 13.1; // half width over the aisles
const NAVE_PIERS = [-65.1, -59.3, -53.6, -47.4, -41.7, -35.9, -30.2, -24.5, -18.8];
const TOWER = { x0: -81.3, x1: -70.9, c: 10.2, half: 5.15 };
const G = { glass: GLASS, frame: PALE };

const north = (z) => facade([0, z], [-1, 0]); // u = -x
const south = (z) => facade([0, z], [1, 0]); // u = x
const west = (x) => facade([x, 0], [0, 1]); // u = z
const east = (x) => facade([x, 0], [0, -1]); // u = -z
const side = (s, z) => (s < 0 ? north(-z) : south(z));

/** A string course round a box, standing `o` proud. */
const course = (out, [x0, z0, x1, z1], y, Y, o, color = PALE) =>
  box(out, 'trim', [x0 - o, y, z0 - o], [x1 + o, Y, z1 + o], color, true);

// ------------------------------------------------------------------------------------ west towers

/** Blind panelling on a buttress face: slim ribs under little gables. */
function panelled(out, F, a, b, y, Y, d, detail, color = WHITE) {
  if (detail < 3) return;
  const n = 3,
    w = (b - a) / n;
  for (let i = 0; i <= n; i++) {
    const u = a + 0.12 + ((b - a - 0.24) * i) / n;
    fbox(out, 'trim', F, u - 0.12, u + 0.12, y, Y, d, d + 0.14, color);
    if (i === n) break;
    tri(out, 'trim', F.P(u + 0.12, Y - 1.5, d + 0.1), F.P(u + w - 0.2, Y - 1.5, d + 0.1), F.P(u + w / 2 - 0.04, Y - 0.1, d + 0.1), color);
  }
}

/** One face of a tower's lower stage between its corner blocks: lancet niche, foiled panel, belfry light. */
function lowerBay(out, F, half, detail, from = 0) {
  const steps = pick(detail, 1, 1, 2, 4);
  if (from < 5) {
    const o = arch({ half: half * 0.86, low: 4.6, spring: 9.8, rise: 3.6 }, steps),
      i = arch({ half: half * 0.66, low: 4.6, spring: 9.8, rise: 2.9 }, steps);
    if (detail > 1) reveal(out, 'trim', F, o, i, 0.28, 0.06, WHITE);
    pane(out, 'stone', F, i, 0.06, rgb('b7ab90'));
    pane(out, 'glass', F, arch({ half: half * 0.36, low: 5, spring: 9.3, rise: 1.7 }, steps), 0.13, GLASS);
  }
  if (detail > 1) {
    const o = arch({ half: half * 0.86, low: 14.6, spring: 16.9, rise: 2.4 }, steps);
    pane(out, 'trim', F, o, 0.08, SHADE);
    for (const [u, y] of [[-0.42, 16.2], [0.42, 16.2], [0, 17.8]]) ringOf(out, 'trim', F, u * half, y, half * 0.36, 0.2, detail > 2 ? 12 : 6, 0.2, WHITE);
    const w = arch({ half: half * 0.98, low: 14.6, spring: 16.9, rise: 2.7 }, steps);
    reveal(out, 'trim', F, w, o, 0.24, 0.22, WHITE);
  }
  traceried(out, F, 0, { low: 22.6, half: half * 0.8, spring: 27, rise: 2.9 }, detail, { lights: 3, tiers: 2, eyes: [], glass: LOUVRE, frame: WHITE, proud: 0.3, thick: 0.24 });
}

function clock(out, F, y, dial, detail) {
  const n = pick(detail, 6, 6, 12, 20),
    r = 2.15;
  disc(out, 'gilt', F, 0, y, r, 0.35, n, dial ? CLOCK : WHITE);
  for (let i = 0; i < n && detail > 2; i++) {
    const at = (k, rad, d) => F.P(rad * Math.cos((k / n) * 2 * Math.PI + Math.PI / 2), y + rad * Math.sin((k / n) * 2 * Math.PI + Math.PI / 2), d);
    quad4(out, 'trim', at(i, r * 1.12, 0), at(i + 1, r * 1.12, 0), at(i + 1, r, 0.42), at(i, r, 0.42), WHITE);
  }
  if (detail > 1 || !dial) disc(out, 'glass', F, 0, y, r * 0.52, 0.42, pick(detail, 6, 4, 10, 16), dial ? DEEP : GLASS);
  if (detail < 2 || (detail === 2 && !dial)) return;
  const trace = dial ? GOLD : WHITE,
    slot = dial ? 'gilt' : 'trim';
  ringOf(out, slot, F, 0, y, r * 0.94, 0.46, n, 0.12, trace);
  if (detail > 2) ringOf(out, slot, F, 0, y, r * 0.55, 0.46, n, 0.12, trace);
  for (let i = 0; i < 12; i += detail > 2 ? 1 : 2) {
    const a = (i / 12) * 2 * Math.PI,
      p = (rad) => [rad * r * Math.sin(a), y + rad * r * Math.cos(a)];
    strip(out, slot, F, p(0.12), p(0.52), 0.47, 0.1, trace);
    if (dial) strip(out, slot, F, p(0.66), p(0.86), 0.47, i % 3 ? 0.16 : 0.26, trace);
  }
  if (!dial) return;
  strip(out, 'gilt', F, [0, y], [-0.75, y + 0.9], 0.52, 0.2, GOLD);
  strip(out, 'gilt', F, [0, y - 0.3], [0.5, y + 1.7], 0.54, 0.14, GOLD);
}

/** Hawksmoor's upper stages: the clock under its broken pediment, the belfry, the crown of pinnacles. */
function crown(out, s, detail) {
  const { x0, x1, c, half } = TOWER;
  const z = s * c,
    mid = (x0 + x1) / 2,
    h = half - 0.35;
  const ring = [mid - h, z - h, mid + h, z + h];
  box(out, 'stone', [ring[0], 33.4, ring[1]], [ring[2], detail === 1 ? 63.4 : 62, ring[3]], PORTLAND);
  if (detail > 1) course(out, ring, 53.2, 53.7, 0.12, WHITE);
  const faces = [
    [facing([mid - h, z], [-1, 0]), true],
    [facing([mid, z - h], [0, -1]), true],
    [facing([mid + h, z], [1, 0]), true],
    [facing([mid, z + h], [0, 1]), false],
  ];
  for (const [F, dial] of faces) {
    clock(out, F, 37.9, s < 0 && dial, detail);
    traceried(out, F, 0, { low: 45.7, half: 1.65, spring: 52.6, rise: 2.4 }, detail, { lights: 3, tiers: 3, eyes: [], glass: LOUVRE, frame: WHITE, proud: 0.35, thick: 0.26 });
    if (detail > 1) {
      // Curved pediment with its swag over the dial; the ogee hood of the belfry.
      const m = detail === 3 ? 8 : 2;
      const bow = Array.from({ length: m + 1 }, (_, i) => {
        const k = (2 * i) / m - 1;
        return [k * 2.1, 41 + 1.7 * (1 - k * k)];
      });
      for (let i = 0; i + 1 < bow.length; i++) strip(out, 'trim', F, bow[i], bow[i + 1], 0.5, 0.5, WHITE);
      if (detail > 2) figure(out, 'trim', F.P(0, 40.8, 0.4), 1.7, 5, WHITE, 0.34);
      for (const e of [-1, 1]) strip(out, 'trim', F, [e * 2.1, 53.4], [0, 57.6], 0.36, 0.3, WHITE);
    }
    if (detail > 2)
      for (let i = 0; i < 5; i++) {
        const u = -1.4 + i * 0.7;
        flat(out, 'trim', F, u - 0.1, u + 0.1, 57.8, 60.6, 0.12, WHITE);
      }
  }
  // Square corner buttresses, stepping in at each cornice.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [cx, cz] = [mid + sx * (half - 1.3), z + sz * (half - 1.3)];
      for (const [y, Y, w] of [[], [], [], [[35.1, 43.8, 1.62], [45.2, 53.4, 1.5], [53.4, 61.3, 1.38]]][detail]) {
        const lo = [cx - w, cz - w, cx + w, cz + w];
        box(out, 'stone', [lo[0], y - 0.3, lo[1]], [lo[2], Y, lo[3]], PORTLAND);
        if (detail > 2) course(out, lo, Y - 0.5, Y + 0.25, 0.22, WHITE);
        if (detail > 2)
          for (const F of [facing([cx + sx * w, cz], [sx, 0]), facing([cx, cz + sz * w], [0, sz])]) {
            for (const e of [-0.85, 0.85]) flat(out, 'trim', F, e - 0.1, e + 0.1, y + 1, Y - 1.2, 0.1, WHITE);
            tri(out, 'trim', F.P(-0.8, Y - 2.3, 0.1), F.P(0.8, Y - 2.3, 0.1), F.P(0, Y - 0.9, 0.1), WHITE);
          }
      }
      // Crocketed pinnacle.
      if (detail === 2) lathe(out, 'trim', [cx, cz], [[34.8, 2.25, 2.25], [44, 2.2, 2.2], [45, 2.05, 2.05], [64, 1.9, 1.9], [64.4, 1.2, 1.2], [69.4, 0, 0]], 4, WHITE, { rotation: Math.PI / 4 });
      else if (detail > 2) {
        box(out, 'trim', [cx - 1, 61.5, cz - 1], [cx + 1, 64.2, cz + 1], WHITE);
        course(out, [cx - 1, cz - 1, cx + 1, cz + 1], 63.7, 64.3, 0.22, WHITE);
        lathe(out, 'trim', [cx, cz], [[64.2, 0.85, 0.85], [65.4, 0.6, 0.6], [65.5, 0.78, 0.78], [69.2, 0.1, 0.1]], detail === 3 ? 8 : 4, WHITE, { rotation: Math.PI / 4 });
        if (detail > 2) for (let k = 0; k < 4; k++) lathe(out, 'trim', [cx, cz], [[66 + k * 0.75, 0.88 - k * 0.15, 0.88 - k * 0.15], [66.55 + k * 0.75, 0.3 - k * 0.06, 0.3 - k * 0.06]], 4, WHITE, { capTop: false, capBottom: true });
      } else lathe(out, 'trim', [cx, cz], [[35, 2.15, 2.15], [63.6, 1.85, 1.85], [69.4, 0, 0]], 4, PORTLAND, { rotation: Math.PI / 4 });
    }
  for (const y of [43.6, 61.2]) course(out, ring, y, y + 1.3, y > 50 ? 0.5 : 0.35, WHITE);
  if (detail > 1) for (const [F] of faces) battlement(out, 'trim', F, -h + 1.6, h - 1.6, 62.5, 64.1, 0.35, detail > 2 ? 3 : 1, WHITE, 1.1);
  if (detail > 1) lathe(out, 'lead', [mid, z], [[62.45, 6.4, 6.4], [63.3, 0.3, 0.3]], 4, LEAD, { rotation: Math.PI / 4 });
  if (detail > 1 && s < 0) beam(out, 'gilt', [mid, 63, z], [mid, 75, z], 0.2, 0.2, rgb('c9c9c4'));
}

function westFront(out, detail) {
  const { x0, x1, c, half } = TOWER;
  for (const s of [-1, 1]) {
    const inner = s * (c - half),
      outer = s * (c + half);
    const z = (a, b) => [Math.min(a, b), Math.max(a, b)];
    const [a, b] = z(inner, outer);
    box(out, 'stone', [x0, -1.2, a], [x1, 34, b], PORTLAND);
    // Corner blocks on the outer side, the slimmer inner buttress beside the window.
    const blocks = [
      [-82.5, ...z(s * 12.3, s * 16.75), -78],
      [-74.2, ...z(s * 12.3, s * 16.75), -69.7],
      [-82.5, ...z(s * 5.1, s * 8.3), -80],
    ];
    for (const [bx, z0, z1, X] of blocks) {
      if (detail === 1 && bx === -74.2) continue;
      const p = [bx, z0, X, z1];
      box(out, 'stone', [bx, -1.2, z0], [X, 33.6, z1], PORTLAND);
      if (detail > 1) course(out, p, -1.2, 3.2, 0.35, WHITE);
      for (const y of [[], [], [9.9, 20.6], [9.9, 20.6, 26.6]][detail]) course(out, p, y, y + 0.45, 0.2, WHITE);
      if (detail > 2)
        for (const F of facesOf([[bx, z0], [X, z0], [X, z1], [bx, z1]])) {
          const [nx, nz] = F.normal;
          if (nz === -s || (nx > 0 && bx < -80)) continue;
          for (const [y, Y] of [[10.6, 20.4], [21.3, 33]]) panelled(out, F, 0.3, F.length - 0.3, y, Y, 0, detail);
        }
    }
    lowerBay(out, facing([x0, s * 10.3], [-1, 0]), 2, detail);
    lowerBay(out, facing([-76.1, outer], [0, s]), 1.9, detail, s > 0 ? 9 : 0);
    // Deep cornice under the clock stage.
    const deep = [-82.7, ...z(s * 4.6, s * 16.85)];
    if (detail > 1) box(out, 'trim', [deep[0], 33.4, deep[1]], [-69.6, 34.3, deep[2]], WHITE, true);
    box(out, 'trim', [deep[0] - 0.45, 34.3, z(s * 4.3, s * 17.3)[0]], [-69.3, 35.2, z(s * 4.3, s * 17.3)[1]], WHITE, true);
    // The statue-bearing pier flanking the great window, stepping back as it climbs.
    const W = facing([-82.5, s * 6.15], [-1, 0]);
    buttress(out, 'stone', W, 0, 1.75, detail > 1 ? [[13.4, 2.45], [19.6, 1.7], [25.8, 1.05], [30.4, 0.55]] : [[13.4, 2.45], [30.4, 0.8]], PORTLAND, { cap: WHITE, gablet: 1.6 });
    if (detail > 1)
      for (const [y, d] of [[14.8, 1.72], [21, 1.07]]) {
        figure(out, 'trim', W.P(0, y, d + 0.35), 2.7, detail === 3 ? 7 : 3, WHITE, 0.17);
        if (detail > 2) pinnacle(out, 'trim', W.P(0, 0, d + 0.4).filter((_, i) => i !== 1), 0.45, y + 2.9, y + 3.3, y + 5.6, 4, WHITE);
      }
    crown(out, s, detail);
  }
  // The great west window in the wall between the towers.
  const x = -80.6,
    F = west(x),
    steps = pick(detail, 1, 2, 4, 7);
  const hole = arch({ half: 4.5, low: 14.2, spring: 23.4, rise: 7.4 }, steps),
    inner = arch({ half: 3.95, low: 14.2, spring: 23.4, rise: 6.7 }, steps);
  pierced(out, 'stone', F, [-5.2, 5.2], [13, 33.4], hole, 0, PORTLAND);
  reveal(out, 'trim', F, hole, inner, 0, -0.9, WHITE);
  pane(out, 'glass', F, inner, -0.9, GLASS);
  box(out, 'stone', [x + 0.95, 12, -5.2], [-70, 33.5, 5.2], PORTLAND);
  if (detail > 1) {
    const B = facade([x + 0.9, 0], [0, 1]);
    for (let i = 1; i < 7; i++) {
      const u = -3.95 + (7.9 * i) / 7,
        w = i === 2 || i === 5 ? 0.34 : 0.18;
      flat(out, 'trim', B, u - w / 2, u + w / 2, 14.2, 23.4 + 6.5 * Math.pow(1 - Math.abs(u) / 3.95, 0.72), 0.14, WHITE);
    }
    for (const y of [18, 22.4]) flat(out, 'trim', B, -3.95, 3.95, y - 0.16, y + 0.16, 0.16, WHITE);
    for (const y of [25.6]) flat(out, 'trim', B, -2.9, 2.9, y - 0.12, y + 0.12, 0.16, WHITE);
    if (detail > 2)
      for (const e of [-1, 1]) {
        strip(out, 'trim', B, [e * 3.9, 23.4], [e * 1.7, 27.6], 0.18, 0.22, WHITE);
        strip(out, 'trim', B, [e * 1.7, 23.4], [e * 3, 26.6], 0.18, 0.18, WHITE);
      }
  }
  box(out, 'trim', [-83, 33.4, -4.7], [-70.6, 34.3, 4.7], WHITE, true);
  box(out, 'trim', [-83.3, 34.3, -4.6], [-78, 35.2, 4.6], WHITE, true);
  if (detail > 1) battlement(out, 'trim', west(-81.6), -4.4, 4.4, 35.2, 36.4, 0.3, detail, WHITE, 0.9);
  // Gable of the nave roof behind the parapet.
  const Gb = west(-73.6);
  tri(out, 'stone', Gb.P(-6, 35, 0), Gb.P(6, 35, 0), Gb.P(0, RIDGE + 0.6, 0), PORTLAND);
  if (detail > 1) {
    for (const e of [-1, 1]) beam(out, 'trim', Gb.P(e * 6, 35, 0), Gb.P(0, RIDGE + 0.8, 0), 0.7, 0.4, WHITE);
    beam(out, 'gilt', Gb.P(0, RIDGE + 0.6, 0), Gb.P(0, RIDGE + 2.8, 0), 0.24, 0.24, GOLD);
    beam(out, 'gilt', Gb.P(-0.7, RIDGE + 2.1, 0), Gb.P(0.7, RIDGE + 2.1, 0), 0.24, 0.24, GOLD);
  }
  // Porch: the west door and ten martyrs of the twentieth century over it.
  const P = west(-84.9);
  const door = arch({ half: 2.75, low: 0.3, spring: 2.7, rise: 3.2 }, steps),
    deep = arch({ half: 1.35, low: 0.3, spring: 2.5, rise: 1.7 }, steps);
  pierced(out, 'stone', P, [-5.3, 5.3], [-1.2, 6.5], door, 0, PORTLAND);
  reveal(out, 'trim', P, door, deep, 0, -2.6, SHADE);
  pane(out, 'door', P, deep, -2.6, DOOR);
  box(out, 'stone', [-82, -1.2, -5.3], [-80.4, 13, 5.3], PORTLAND);
  flat(out, 'stone', P, -5.3, 5.3, 6.5, 11.6, -0.75, rgb('c2b598'));
  box(out, 'trim', [-85.05, 6.3, -5.3], [-82, 6.8, 5.3], WHITE, true);
  box(out, 'trim', [-85.4, 11.5, -5.35], [-81.8, 12.4, 5.35], WHITE, true);
  box(out, 'trim', [-85.1, 12.4, -5.3], [-81.9, 13.7, 5.3], PALE);
  const n = 10,
    w = 10.6 / n;
  for (let i = 0; i <= n; i++) {
    const u = -5.3 + w * i;
    if (detail === 2) flat(out, 'trim', P, u - 0.12, u + 0.12, 6.8, 11.5, -0.05, WHITE);
    if (detail > 2) fbox(out, 'trim', P, u - 0.1, u + 0.1, 6.8, 11.5, -0.75, 0, WHITE);
    if (i === n) break;
    if (detail === 1) {
      if (i % 2 === 0) flat(out, 'trim', P, u + 0.5, u + 1.5, 7.4, 10, -0.6, WHITE);
      continue;
    }
    if (detail > 2) fbox(out, 'trim', P, u + 0.22, u + w - 0.22, 6.8, 7.4, -0.75, -0.1, WHITE);
    figure(out, 'trim', P.P(u + w / 2, 7.4, -0.38), 2.25, detail === 3 ? 7 : 3, WHITE, 0.17);
    if (detail > 2) {
      tri(out, 'trim', P.P(u + 0.12, 10, -0.05), P.P(u + w - 0.12, 10, -0.05), P.P(u + w / 2, 11.4, -0.05), WHITE);
      flat(out, 'gilt', P, u + 0.3, u + w - 0.3, 12.7, 13.4, 0.26, i % 2 ? GOLD : rgb('8c3a34'));
    }
  }
}

// ------------------------------------------------------------------------------------ nave and choir

const WINDOWS = {
  aisle: { low: 4.6, half: 1.35, spring: 10.6, rise: 3.2 },
  gallery: { low: 15.6, half: 1.75, spring: 16.6, rise: 3.7 },
  high: { low: 25, half: 1.5, spring: 29, rise: 2.9 },
};
const LOOK = {
  aisle: { ...G, lights: 2, eyes: [[0, 0.62, 0.52]] },
  gallery: { ...G, lights: 1, eyes: [[-0.46, 0.05, 0.4], [0.46, 0.05, 0.4], [0, 0.95, 0.4]] },
  high: { ...G, lights: 2, eyes: [[0, 0.55, 0.5]] },
};

/** The three storeys of windows of one bay; `wall` and `high` are the facades of aisle and clerestory. */
function bay(out, wall, u, high, v, detail, width = 5.8, look = {}) {
  const fit = (w, max) => ({ ...w, half: Math.min(w.half, max) });
  if (wall) {
    traceried(out, wall, u, fit(WINDOWS.aisle, width * 0.3), detail, { ...LOOK.aisle, ...look });
    traceried(out, wall, u, fit(WINDOWS.gallery, width * 0.32), detail, { ...LOOK.gallery, ...look });
  }
  if (high) traceried(out, high, v, fit(WINDOWS.high, width * 0.28), detail, { ...LOOK.high, ...look });
}

/** The tall square pinnacle over the aisle wall and the flyer from it to the clerestory. */
function prop(out, F, detail, { inner, outer, width = 1.3, top = 37.6, shaft = 33.4 } = {}) {
  const c = outer - 0.8,
    w = width / 2;
  const [x, , z] = F.P(0, 0, c);
  const angle = Math.atan2(F.along[1], F.along[0]);
  if (detail === 1) {
    lathe(out, 'stone', [x, z], [[AISLE - 1, 1.1, 1.1], [shaft, 1.1, 1.1], [top, 0, 0]], 3, STONE, { rotation: Math.PI / 6 + angle });
    const p = (d, y, u) => F.P(u, y, d);
    for (const e of [-0.4, 0.4]) {
      const q = [p(c, 25.6, e), p(inner, 30.6, e), p(inner, 32.4, e), p(c, 28.8, e)];
      quad4(out, 'trim', ...(e > 0 ? q : q.reverse()), STONE);
    }
    quad4(out, 'trim', p(c, 28.8, -0.4), p(c, 28.8, 0.4), p(inner, 32.4, 0.4), p(inner, 32.4, -0.4), PALE);
    return;
  }
  if (detail === 2) lathe(out, 'stone', [x, z], [[AISLE - 1, 0.95, 0.95], [shaft, 1.05, 1.05], [top, 0, 0]], 4, STONE, { rotation: Math.PI / 4 + angle });
  else {
    fbox(out, 'stone', F, -w, w, AISLE - 1, shaft, c - 0.75, c + 0.75, STONE);
    lathe(out, 'trim', [x, z], [[shaft, 1.25, 1.25], [shaft + 0.35, 1.2, 1.2], [top, 0.08, 0.08]], 4, PALE, { rotation: Math.PI / 4 + angle, capBottom: true });
  }
  const n = pick(detail, 1, 1, 2, 5);
  flyer(out, 'trim', F, { a: inner, b: c - 0.7, ya: 32.4, yb: 28.8, thick: 0.9, belly: 2.4, t: 0.38 }, n, STONE, PALE);
}

function vessel(out, detail) {
  // High vessel, aisles and lean-to roofs of nave and choir.
  for (const s of [-1, 1]) {
    const wall = side(s, WALL),
      high = side(s, NAVE);
    const run = (F, slot, x0, x1, y, Y, d, color) => {
      const [a, b] = s < 0 ? [-x1, -x0] : [x0, x1];
      flat(out, slot, F, a, b, y, Y, d, color);
    };
    const slope = (x0, x1, y, zo, Y, zi, color) => {
      const [a, b] = s < 0 ? [x1, x0] : [x0, x1];
      quad4(out, 'lead', [a, y, s * zo], [b, y, s * zo], [b, Y, s * zi], [a, Y, s * zi], color);
    };
    run(wall, 'stone', -70, -13.8, -1.2, AISLE, 0, STONE);
    slope(-70, -13.8, AISLE, WALL, 24.4, NAVE, LEAD);
    run(high, 'stone', -71.2, -6.6, 21, EAVE, 0, STONE);
    run(high, 'stone', 6.6, 24, 21, EAVE, 0, STONE);
    slope(-71.6, 24.6, EAVE - 0.05, NAVE + 0.1, RIDGE, 0, LEAD);
    const along = (F, x0, x1, y, Y, d, step) => battlement(out, 'trim', F, s < 0 ? -x1 : x0, s < 0 ? -x0 : x1, y, Y, d, detail, PALE, step);
    along(high, -69.6, -6.6, EAVE, EAVE + 1.6, 0.35, detail < 3 ? 2.5 : 1.9);
    along(high, 6.6, 24, EAVE, EAVE + 1.6, 0.35, detail < 3 ? 2.5 : 1.9);
    if (detail > 1) {
      along(wall, -69.6, -13.8, AISLE, AISLE + 1.5, 0.3, 2.4);
      run(wall, 'trim', -69.6, -13.8, 14.6, 14.95, 0.16, PALE);
      fbox(out, 'trim', wall, s < 0 ? 13.8 : -69.6, s < 0 ? 69.6 : -13.8, -1.2, 2.6, 0, 0.3, PALE);
    } else run(wall, 'trim', -69.6, -13.8, AISLE - 0.2, AISLE + 1, 0.12, PALE);
    const edges = [-69.9, ...NAVE_PIERS, -13.8];
    edges.slice(1).forEach((b, i) => {
      const a = edges[i],
        u = s * ((a + b) / 2);
      const first = i === 0;
      bay(out, detail === 1 && s > 0 && !first ? null : wall, first ? s * -67.3 : u, high, first ? s * -67.4 : u, detail, first ? 4 : 5.8);
    });
    for (const x of NAVE_PIERS) {
      const F = facing([x, s * WALL], [0, s]);
      if (s < 0) {
        buttress(out, 'stone', F, 0, 1.5, [[], [[22.6, 2.8]], [[8, 3.3], [16, 2.5], [23.6, 1.95]], [[5.4, 3.3], [10.4, 2.9], [16, 2.4], [23.6, 1.95]]][detail], STONE, { cap: rgb('a59d8b'), gablet: 2.2 });
        if (detail > 1) figure(out, 'trim', F.P(0, 20.2, 2.2), 2.4, detail === 3 ? 6 : 3, PALE, 0.16);
      } else if (x < -56) buttress(out, 'stone', F, 0, 1.5, detail === 1 ? [[AISLE + 0.6, 2.4]] : [[8, 3.7], [15, 2.8], [AISLE + 0.6, 1.8]], STONE, { cap: PALE });
      else if (detail === 1) {
        fbox(out, 'stone', F, -0.75, 0.75, 5.9, 17, 4.2, 8, STONE);
        flyer(out, 'trim', F, { a: 0, b: 4.4, ya: 21.4, yb: 16.8, thick: 1.6, belly: 1.4, t: 0.4 }, 1, STONE, PALE);
      } else {
        // South side: the pier stands clear, beyond the cloister walk, with two tiers of flyers.
        fbox(out, 'stone', F, -0.75, 0.75, 6.4, AISLE + 0.8, 0, 1, STONE);
        fbox(out, 'stone', F, -0.75, 0.75, -1.2, 15.6, 4.2, 8.5, STONE);
        quad4(out, 'trim', F.P(-0.75, 15.6, 8.5), F.P(0.75, 15.6, 8.5), F.P(0.75, 18.4, 5.4), F.P(-0.75, 18.4, 5.4), PALE);
        fbox(out, 'stone', F, -0.75, 0.75, 15.6, 18.4, 4.2, 5.4, STONE);
        for (const e of [-1, 1]) {
          const p = [F.P(e * 0.75, 15.6, 8.5), F.P(e * 0.75, 15.6, 5.4), F.P(e * 0.75, 18.4, 5.4)];
          tri(out, 'stone', ...(e > 0 ? p : p.reverse()), STONE);
        }
        flyer(out, 'trim', F, { a: 0.9, b: 4.4, ya: 20.6, yb: 17.8, thick: 0.7, belly: 1.2, t: 0.38 }, pick(detail, 1, 1, 2, 4), STONE, PALE);
        if (detail > 1) flyer(out, 'trim', F, { a: 0.9, b: 4.4, ya: 13, yb: 11.4, thick: 0.6, belly: 1.2, t: 0.38 }, pick(detail, 1, 1, 2, 4), STONE, PALE);
      }
      prop(out, facing([x, 0], [0, s]), detail, { inner: NAVE, outer: WALL + 0.1 });
    }
    // Choir: two bays between crossing and apse.
    for (const [x, half] of [[10, 1.4], [16.2, 1.4], [21.6, 1.4]]) bay(out, null, 0, high, s * x, detail, 5.4);
    for (const x of [13.2, 18.9]) prop(out, facing([x, 0], [0, s]), detail, { inner: NAVE, outer: WALL + 0.1 });
  }
}

// The chevet's outer wall (mapped), north round to south, and the points its buttresses stand on.
const CHEVET = [
  [13.8, -18.4], [20.8, -18.1], [25.4, -20.3], [29.8, -18.5], [31.4, -15.4], [35.4, -15.9], [39.6, -14.3], [41.3, -10.6], [40.8, -7], [41, -4.3], [37.6, -4], [36.7, 0.2], [37.6, 4.7], [41.1, 5.2], [41.8, 7], [41.5, 12], [39.4, 15], [35.8, 16.8], [31.8, 16.1], [29.5, 19.6], [25.2, 21.1], [20.4, 19.2], [19.5, 17.3], [18.9, 18.8], [13.8, 19.1],
];
const APSE = [[24, -NAVE], [28.1, -5.5], [31.6, -2.6], [31.6, 2.6], [28.1, 5.5], [24, NAVE]];
const APSE_ROOF = [22.6, RIDGE, 0];

function chevet(out, detail) {
  const ring = [[13, -13], ...CHEVET, [13, 13]];
  extrude(out, 'stone', ring, -1.2, AISLE + (detail === 1 ? 1.2 : 0), STONE, { topSlot: 'lead', topColor: LEAD_DARK });
  const faces = CHEVET.slice(1).map((b, i) => {
    const a = CHEVET[i];
    return wallFace(b, a);
  });
  for (const [i, F] of faces.entries()) {
    const L = F.length;
    // The bays between the Lady Chapel's shoulders look into it; the short sides carry no window.
    if ((i >= 8 && i <= 12) || i === 21 || i === 20) {
      if (detail > 1) battlement(out, 'trim', F, 0, L, AISLE, AISLE + 1.4, 0.2, 1, PALE);
      continue;
    }
    if (detail > 1) battlement(out, 'trim', F, 0, L, AISLE, AISLE + 1.5, 0.3, detail < 3 ? 1 : 3, PALE, 1.6);
    if (L > 2.8) {
      const wide = Math.min(1.35, L * 0.26);
      traceried(out, F, L / 2, { low: 5, half: wide, spring: 11, rise: wide * 1.9 }, detail, LOOK.aisle);
      if (detail === 1) continue;
      disc(out, 'glass', F, L / 2, 17.8, wide * 0.95, 0.05, detail === 3 ? 12 : 8, GLASS);
      if (detail > 2) ringOf(out, 'trim', F, L / 2, 17.8, wide, 0.2, 12, 0.3, PALE);
      if (detail > 2) for (let k = 0; k < 4; k++) ringOf(out, 'trim', F, L / 2 + wide * 0.48 * Math.cos((k * Math.PI) / 2), 17.8 + wide * 0.48 * Math.sin((k * Math.PI) / 2), wide * 0.36, 0.14, 6, 0.12, PALE);
    }
    if (detail > 1) {
      flat(out, 'trim', F, 0, L, 14.6, 14.95, 0.16, PALE);
      fbox(out, 'trim', F, 0, L, -1.2, 2.6, 0, 0.25, PALE);
    }
  }
  // Buttresses on the corners of the chapels, each with its pinnacle.
  const mids = [[25.5, -14.2], [35.4, -10.6], [35.6, 11], [25.3, 14.2]];
  for (const [i, p] of CHEVET.entries()) {
    if (![1, 2, 3, 5, 6, 15, 16, 17, 19, 20, 21].includes(i)) continue;
    const m = mids.reduce((a, b) => (Math.hypot(a[0] - p[0], a[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? a : b));
    const d = [p[0] - m[0], p[1] - m[1]],
      L = Math.hypot(...d);
    const F = facing([p[0] - (d[0] / L) * 0.5, p[1] - (d[1] / L) * 0.5], [d[0] / L, d[1] / L]);
    buttress(out, 'stone', F, 0, 1.25, detail === 1 ? [[AISLE + 0.6, 1.5]] : [[], [], [[14.8, 1.7], [AISLE + 1.6, 1.1]], [[8, 1.75], [14.8, 1.45], [AISLE + 1.6, 1.1]]][detail], STONE, { cap: PALE });
    const [x, , z] = F.P(0, 0, 0.45);
    if (detail === 1) lathe(out, 'trim', [x, z], [[AISLE, 0.85, 0.85], [AISLE + 8.4, 0, 0]], 4, PALE);
    else pinnacle(out, 'trim', [x, z], 0.62, AISLE + 1.6, AISLE + 4.6, AISLE + 8.4, detail === 3 ? 6 : 4, PALE);
  }
  // Apse: clerestory, windows, hipped roof, flyers fanning out over the ambulatory.
  for (let i = 0; i + 1 < APSE.length; i++) {
    const F = wallFace(APSE[i + 1], APSE[i]);
    flat(out, 'stone', F, 0, F.length, 21, EAVE + (detail === 1 ? 1.3 : 0), 0, STONE);
    traceried(out, F, F.length / 2, { ...WINDOWS.high, half: 1.25, rise: 2.4 }, detail, LOOK.high);
    if (detail > 1) battlement(out, 'trim', F, 0, F.length, EAVE, EAVE + 1.6, 0.35, detail, PALE, 1.7);
    tri(out, 'lead', [APSE[i + 1][0], EAVE, APSE[i + 1][1]], [APSE[i][0], EAVE, APSE[i][1]], APSE_ROOF, i % 2 ? LEAD : LEAD_DARK);
  }
  for (const s of [-1, 1]) tri(out, 'lead', ...(s > 0 ? [[22.6, EAVE, NAVE], [24, EAVE, NAVE], APSE_ROOF] : [[24, EAVE, -NAVE], [22.6, EAVE, -NAVE], APSE_ROOF]), LEAD);
  for (const [a, b] of [
    [[28.1, -5.5], [33.4, -14.6]],
    [[31.6, -2.6], [40.2, -7.6]],
    [[31.6, 2.6], [40.6, 7.8]],
    [[28.1, 5.5], [32.4, 15.2]],
    [[24.2, -NAVE], [24.6, -13.2]],
    [[24.2, NAVE], [24.6, 13.2]],
  ]) {
    const d = [b[0] - a[0], b[1] - a[1]],
      L = Math.hypot(...d);
    prop(out, facing(a, [d[0] / L, d[1] / L]), detail, { inner: 0, outer: L, width: 1.2 });
  }
}

/** The low lantern over the crossing. */
function lantern(out, detail) {
  box(out, 'stone', [-6.7, 32, -6.75], [6.7, 45.6, 6.75], STONE);
  course(out, [-6.7, -6.75, 6.7, 6.75], 45.2, 46.1, 0.3, PALE);
  lathe(out, 'lead', [0, 0], [[46.1, 9.8, 9.8], [51.2, 0, 0]], 4, LEAD, { rotation: Math.PI / 4 });
  for (const F of [north(-6.75), south(6.75), west(-6.7), east(6.7)])
    for (const e of [-3.9, 3.9]) traceried(out, F, e, { low: 41.6, half: 0.75, spring: 43.4, rise: 1.2 }, detail, { ...G, lights: 1, eyes: [] });
}

// ------------------------------------------------------------------------------------ transepts

/** A great rose: sixteen spokes round a foiled eye, a border of roundels, set in a square frame. */
function greatRose(out, F, y, r, d, detail) {
  const n = pick(detail, 8, 8, 20, 40);
  disc(out, 'glass', F, 0, y, r, d, n, GLASS);
  if (detail < 2) return ringOf(out, 'trim', F, 0, y, r * 0.98, d + 0.12, n, r * 0.16, PALE);
  ringOf(out, 'trim', F, 0, y, r, d + 0.24, n, r * 0.09, PALE);
  ringOf(out, 'trim', F, 0, y, r * 0.3, d + 0.2, detail === 3 ? 20 : 12, r * 0.05, PALE);
  const spokes = 16;
  for (let i = 0; i < spokes; i++) {
    const a = ((i + 0.5) / spokes) * 2 * Math.PI,
      p = (rad, t = a) => [rad * r * Math.cos(t), y + rad * r * Math.sin(t)];
    strip(out, 'trim', F, p(0.32), p(0.7), d + 0.2, r * 0.034, PALE);
    const step = (2 * Math.PI) / spokes;
    if (detail > 2) {
      ringOf(out, 'trim', F, ...p(0.835, a), r * 0.115, d + 0.2, 8, r * 0.03, PALE);
      ringOf(out, 'trim', F, ...p(0.835, a + step / 2), r * 0.1, d + 0.18, 8, r * 0.026, PALE);
      strip(out, 'trim', F, p(0.7), p(0.66, a + step / 2), d + 0.2, r * 0.03, PALE);
      strip(out, 'trim', F, p(0.66, a + step / 2), p(0.7, a + step), d + 0.2, r * 0.03, PALE);
    } else strip(out, 'trim', F, p(0.7), p(0.7, a + step), d + 0.2, r * 0.05, PALE);
  }
  if (detail > 2) for (let k = 0; k < 6; k++) ringOf(out, 'trim', F, r * 0.165 * Math.cos((k * Math.PI) / 3), y + r * 0.165 * Math.sin((k * Math.PI) / 3), r * 0.075, d + 0.16, 6, r * 0.024, PALE);
}

/** An octagonal turret with a tall stone or lead cone. */
function turret(out, [x, z], r, y0, y1, top, detail, { cap = PALE, slot = 'trim', color = STONE } = {}) {
  const sides = pick(detail, 4, 4, 8, 8);
  const o = { rotation: Math.PI / sides };
  if (detail < 3) return lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r, r], [y1, r * 1.2, r * 1.2], [top, 0, 0]], sides, color, o);
  lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r, r]], sides, color, { ...o, capTop: false });
  lathe(out, slot, [x, z], [[y1, r * 1.22, r * 1.22], [y1 + 0.5, r * 1.16, r * 1.16], [top, 0.08, 0.08]], sides, cap, { ...o, capBottom: true });
}

/** Windows, aisles and flyers down the flanks of a transept; `s` its side, `end` its last wall. */
function transeptBody(out, s, end, detail) {
  const z = (a) => s * a;
  const [lo, hi] = [Math.min(z(6), z(end)), Math.max(z(6), z(end))];
  box(out, 'stone', [-6.6, -1.2, lo], [6.6, EAVE, hi], STONE);
  gableRoof(out, 'lead', [0, z(5)], [0, z(end - 0.4)], 13.2, EAVE, RIDGE, LEAD, { overhang: 0.1 });
  for (const e of [-1, 1]) {
    const X = (a, b) => [Math.min(e * a, e * b), Math.max(e * a, e * b)];
    const [x0, x1] = X(6, 13.9);
    box(out, 'stone', [x0, -1.2, lo], [x1, AISLE, hi], STONE);
    const wall = facing([e * 13.9, 0], [e, 0]),
      high = facing([e * 6.6, 0], [e, 0]);
    const u = (v) => (e > 0 ? -v : v);
    const span = (a, b) => [Math.min(u(z(a)), u(z(b))), Math.max(u(z(a)), u(z(b)))];
    const A = span(13.4, end);
    const roof = [[e * 13.9, AISLE, z(end)], [e * 13.9, AISLE, z(7)], [e * 6.6, 24.4, z(7)], [e * 6.6, 24.4, z(end)]];
    quad4(out, 'lead', ...(e * s > 0 ? roof : roof.reverse()), LEAD);
    battlement(out, 'trim', wall, ...A, AISLE, AISLE + 1.5, 0.3, detail, PALE, 1.8);
    battlement(out, 'trim', high, ...span(6.8, end), EAVE, EAVE + 1.6, 0.35, detail, PALE, 1.9);
    if (detail > 1) fbox(out, 'trim', wall, ...A, -1.2, 2.6, 0, 0.25, PALE);
    const mids = [15.4, 21, 27.3];
    const hidden = e > 0 && s < 0 ? 18.4 : 0; // where the choir chapels adjoin
    for (const v of mids) {
      bay(out, v > hidden ? wall : null, u(z(v)), high, u(z(v)), detail, 5.2);
      if (v === 15.4) traceried(out, high, u(z(9.6)), { ...WINDOWS.high, half: 1.2 }, detail, LOOK.high);
    }
    for (const v of [18, 24]) {
      if (v > hidden) buttress(out, 'stone', facing([e * 13.9, z(v)], [e, 0]), 0, 1.35, detail === 1 ? [[AISLE + 0.6, 2.4]] : [[7, 3], [14.8, 2.3], [AISLE + 0.6, 1.5]], STONE, { cap: PALE });
      prop(out, facing([0, z(v)], [e, 0]), detail, { inner: 6.6, outer: 14 });
    }
  }
}

function northFront(out, detail) {
  transeptBody(out, -1, 30.45, detail);
  const F = north(-30.45),
    steps = pick(detail, 1, 1, 3, 5);
  // Window storey and arcade, standing a step in front of the rose.
  const S = facade([0, -32.3], [-1, 0]);
  const arches = [[-10.2, 2.35], [-2.95, 2.3], [2.95, 2.3], [10.2, 2.35]];
  const cells = [[-13.6, -6.6], [-6.6, 0], [0, 6.6], [6.6, 13.6]];
  arches.forEach(([u, half], i) => {
    const a = arch({ u, half, low: 9.9, spring: 14.2, rise: 3.2 }, steps),
      b = arch({ u, half: half - 0.35, low: 9.9, spring: 14.2, rise: 2.8 }, steps);
    if (detail === 1) {
      flat(out, 'stone', S, cells[i][0], cells[i][1], 6.8, 17.8, 0, STONE);
      pane(out, 'trim', S, a, 0.12, SHADE);
      return;
    }
    pierced(out, 'stone', S, cells[i], [6.8, 17.8], a, 0, STONE);
    reveal(out, 'trim', S, a, b, 0, -1, HONEY);
    pane(out, 'stone', S, b, -1, HONEY);
    const B = facade([0, -31.3], [-1, 0]);
    const lancets = Math.abs(u) > 5 ? [[u, 0.62]] : [[u - 0.92, 0.58], [u + 0.92, 0.58]];
    for (const [v, h] of lancets) traceried(out, B, v, { low: 10.2, half: h, spring: 13.7, rise: 1.1 }, detail, { ...G, lights: 1, eyes: [], proud: 0.18 });
    if (Math.abs(u) > 5 && detail > 2) for (const e of [-1.35, 1.35]) figure(out, 'trim', B.P(u + e, 10.4, 0.45), 2.2, 6, PALE);
  });
  box(out, 'stone', [-13.6, 6.8, -31.25], [13.6, 17.8, -30], HONEY);
  for (const e of [-1, 1]) flat(out, 'stone', facing([e * 13.6, -31.3], [e, 0]), -1, 1, 6.8, 21.7, 0, STONE);
  // Arcade of trefoiled twin openings under foiled circles.
  box(out, 'trim', [-13.7, 17.6, -32.6], [13.7, 18.1, -30.4], PALE, true);
  box(out, 'trim', [-13.7, 21.2, -32.7], [13.7, 21.8, -30.4], PALE, true);
  flat(out, 'stone', S, -13.6, 13.6, 18.1, 21.2, detail === 1 ? 0 : -1, DEEP);
  if (detail > 1)
    for (const [a, b, n] of [[-13.2, -7.6, 3], [-5.6, 5.6, 5], [7.6, 13.2, 3]]) {
      const w = (b - a) / n;
      for (let i = 0; i <= n; i++) {
        if (detail > 2) fbox(out, 'trim', S, a + w * i - 0.14, a + w * i + 0.14, 18.1, 20.2, -0.3, 0, PALE);
        else flat(out, 'trim', S, a + w * i - 0.2, a + w * i + 0.2, 18.1, 20.2, 0, PALE);
        if (i === n) break;
        const u = a + w * (i + 0.5);
        const hole = arch({ u, half: w / 2 - 0.12, low: 19.4, spring: 19.7, rise: 1.1 }, detail === 3 ? 3 : 1);
        pierced(out, 'trim', S, [a + w * i, a + w * (i + 1)], [19.4, 21.2], hole, -0.05, STONE);
        if (detail > 2) fbox(out, 'trim', S, u - 0.09, u + 0.09, 18.1, 19.7, -0.3, -0.12, PALE);
        if (detail > 2) {
          ringOf(out, 'trim', S, u, 20.15, 0.32, -0.14, 8, 0.14, PALE);
          for (const e of [-1, 1]) strip(out, 'trim', S, [u, 19.7], [u + e * w * 0.38, 19.8], -0.14, 0.24, PALE);
        }
      }
    }
  // The rose in its square, roundels in the corners, and the traceried gable.
  greatRose(out, F, 27.7, 5.1, 0.08, detail);
  if (detail > 1) {
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ringOf(out, 'trim', F, a * 4.55, 27.7 + b * 4.6, 0.6, 0.18, 8, 0.2, PALE);
    for (const e of [-1, 1]) fbox(out, 'trim', F, e * 5.35 - 0.15, e * 5.35 + 0.15, 21.8, 33.4, 0, 0.4, PALE);
  }
  gableEnd(out, F, detail, 'north');
  // Buttresses: two tall ones by the rose, two turrets outside with double flyers between.
  for (const e of [-1, 1]) {
    buttress(out, 'stone', F, e * 6.6, 2, detail === 1 ? [[17, 4.2], [30, 2.6]] : [[7.6, 4.8], [12.6, 4], [18.2, 3.5], [26.4, 2.8], [31, 2.3]], STONE, { cap: SLATE, gablet: 4.2 });
    if (detail > 1)
      for (const [y, d] of [[13.9, 4], [25.5, 2.9], [29.2, 2.4]]) {
        for (const k of [-0.42, 0.42]) figure(out, 'trim', F.P(e * 6.6 + k, y, d + 0.2), 2.3, detail === 3 ? 6 : 3, PALE, 0.15);
        if (detail > 2) {
          tri(out, 'trim', F.P(e * 6.6 - 1, y + 2.6, d + 0.3), F.P(e * 6.6 + 1, y + 2.6, d + 0.3), F.P(e * 6.6, y + 5, d + 0.05), PALE);
          for (const k of [-0.85, 0.85]) fbox(out, 'trim', F, e * 6.6 + k - 0.1, e * 6.6 + k + 0.1, y - 0.2, y + 2.6, d - 0.6, d + 0.3, PALE);
        }
      }
    turret(out, [e * 6.6, -30.9], 1.25, 33, 42.4, 50, detail, { cap: SLATE });
    if (detail > 2) for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * Math.PI + Math.PI / 8;
      tri(out, 'trim', ...[[a - 0.3, 41.2], [a + 0.3, 41.2], [a, 43.6]].map(([t, y]) => [e * 6.6 - 1.45 * Math.sin(t), y, -30.9 + 1.45 * Math.cos(t)]).reverse(), PALE);
    }
    box(out, 'stone', [Math.min(e * 13.2, e * 17), -1.2, -32], [Math.max(e * 13.2, e * 17), AISLE + 1, -30], STONE);
    buttress(out, 'stone', F, e * 14.9, 3, detail === 1 ? [[17, 3.6], [27, 1.8]] : [[7.6, 4.7], [13, 3.6], [19, 3], [26, 2.2]], STONE, { cap: SLATE, gablet: 4 });
    if (detail > 1) for (const [y, d] of [[13.9, 3.6], [24, 2.4]]) for (const k of [-0.45, 0.45]) figure(out, 'trim', F.P(e * 14.9 + k, y, d + 0.2), 2.3, detail === 3 ? 6 : 3, PALE, 0.15);
    if (detail > 1) box(out, 'stone', [Math.min(e * 13.4, e * 16.8), 20, -31.6], [Math.max(e * 13.4, e * 16.8), 29.6, -29.2], STONE);
    turret(out, [e * 14.9, -31], 1.75, 28, 35.4, 42.6, detail, { cap: SLATE });
    if (detail > 1) {
      const T = facing([e * 6.6, -30.9], [e, 0]);
      flyer(out, 'trim', T, { a: 0.8, b: 7.2, ya: 35, yb: 32.2, thick: 1.4, belly: 3.4, t: 0.5 }, detail === 3 ? 6 : 3, STONE, PALE);
      flyer(out, 'trim', T, { a: 0.8, b: 7.2, ya: 27.4, yb: 23.4, thick: 1.2, belly: 2.4, t: 0.5 }, detail === 3 ? 6 : 3, STONE, PALE);
    } else flyer(out, 'trim', facing([e * 6.6, -30.9], [e, 0]), { a: 0.8, b: 7.2, ya: 35, yb: 32.2, thick: 2.4, belly: 3, t: 0.5 }, 1, STONE, PALE);
  }
  // The three gabled portals.
  const P = facade([0, -35.2], [-1, 0]);
  const portals = [
    { u: 0, half: 4.7, cell: [-7.4, 7.4], spring: 4.2, apex: 11, door: 2.35, gable: 16, wide: 5.6 },
    { u: -10.4, half: 2.2, cell: [-14.1, -7.4], spring: 4.2, apex: 8, door: 1.25, gable: 10.6, wide: 3.1 },
    { u: 10.4, half: 2.2, cell: [7.4, 14.1], spring: 4.2, apex: 8, door: 1.25, gable: 10.6, wide: 3.1 },
  ];
  for (const { u, half, cell, spring, apex, door, gable, wide } of portals) {
    const at = (k) => {
      const h = half + (door - half) * k;
      return arch({ u, half: h, low: 0.2, spring, rise: (apex - spring) * (h / half) }, steps);
    };
    const front = at(0);
    const Y = 7.2;
    // Wall below, the gable's triangle above, both pierced by the arch.
    if (detail === 1) {
      flat(out, 'stone', P, ...cell, -1.2, Y, 0, STONE);
      tri(out, 'stone', P.P(u - wide, Y, 0), P.P(u + wide, Y, 0), P.P(u, gable, 0), PALE);
      pane(out, 'trim', P, front, 0.12, SHADE);
      pane(out, 'door', P, arch({ u, half: door, low: 0.2, spring: 3.4, rise: 1.2 }, 1), 0.2, DOOR);
    } else {
      flat(out, 'stone', P, cell[0], u - half, -1.2, Y, 0, STONE);
      flat(out, 'stone', P, u + half, cell[1], -1.2, Y, 0, STONE);
      flat(out, 'stone', P, u - half, u + half, -1.2, 0.2, 0, STONE);
      // Fan the spandrels from the arch up to the gable's rakes.
      const rake = (x) => (Math.abs(x - u) > wide ? Y : Y + (gable - Y) * (1 - Math.abs(x - u) / wide));
      const head = front.slice(1, -1);
      for (let i = 0; i + 1 < head.length; i++) {
        const [a, y] = head[i],
          [b, z] = head[i + 1];
        quad4(out, 'trim', P.P(a, y, 0), P.P(b, z, 0), P.P(b, rake(b), 0), P.P(a, rake(a), 0), PALE);
      }
      for (const e of [-1, 1]) {
        const q = [P.P(u + e * half, Y, 0), P.P(u + e * wide, Y, 0), P.P(u + e * half, rake(u + half), 0)];
        tri(out, 'trim', ...(e > 0 ? q : q.reverse()), PALE);
      }
      const orders = detail === 3 ? 4 : 2;
      for (let i = 0; i < orders; i++) reveal(out, 'trim', P, at(i / orders), at((i + 1) / orders), (-3 * i) / orders, (-3 * (i + 1)) / orders, i % 2 ? HONEY : rgb('ad8c55'));
      if (detail > 2)
        for (let i = 0; i < orders; i++)
          for (const e of [-1, 1]) {
            const k = (i + 0.5) / orders,
              h = half + (door - half) * k;
            const [x, , zz] = P.P(u + e * (h - 0.05), 0, -3 * k);
            lathe(out, 'trim', [x, zz], [[0.3, 0.2, 0.2], [spring - 0.3, 0.18, 0.18], [spring, 0.32, 0.32]], 4, PALE);
          }
      const back = at(1);
      pane(out, 'trim', P, back.slice(1, -1).map(([a, y], i, l) => (i === 0 || i === l.length - 1 ? [a, spring - 0.4] : [a, y])), -3, HONEY);
      flat(out, 'door', P, u - door, u + door, 0.2, spring - 0.4, -3, DOOR);
      if (door > 2) {
        fbox(out, 'trim', P, u - 0.3, u + 0.3, 0.2, spring - 0.3, -3, -2.5, PALE);
        if (detail > 2) {
          figure(out, 'trim', P.P(u, 1.6, -2.35), 2.2, 6, PALE);
          for (const [y, m, h] of [[spring + 0.1, 11, 1], [spring + 1.35, 9, 1]]) for (let i = 0; i < m; i++) figure(out, 'trim', P.P(u + (y > 5 ? 1.5 : 1.9) * ((2 * i + 1) / m - 1), y, -2.86), h, 4, STONE, 0.2);
          figure(out, 'trim', P.P(u, spring + 2.6, -2.8), 1.4, 6, STONE, 0.24);
        }
      }
      // Roof and coping of the gable.
      for (const e of [-1, 1]) {
        beam(out, 'trim', P.P(u + e * (wide + 0.1), Y, 0.05), P.P(u, gable + 0.2, 0.05), 0.55, 0.4, PALE);
        const q = [P.P(u + e * wide, Y, 0), P.P(u + e * wide, Y, -2.9), P.P(u, gable, -2.9), P.P(u, gable, 0)];
        quad4(out, 'lead', ...(e > 0 ? q : q.reverse()), SLATE);
      }
      beam(out, 'trim', P.P(u, gable, 0), P.P(u, gable + 1.8, 0), 0.24, 0.24, PALE);
      beam(out, 'trim', P.P(u - 0.55, gable + 1.1, 0), P.P(u + 0.55, gable + 1.1, 0), 0.24, 0.24, PALE);
      if (door > 2) ringOf(out, 'trim', P, u, 13.2, 0.75, 0.12, 8, 0.22, STONE);
    }
    if (detail === 1)
      for (const e of [-1, 1]) {
        const q = [P.P(u + e * wide, Y, 0), P.P(u + e * wide, Y, -2.9), P.P(u, gable, -2.9), P.P(u, gable, 0)];
        quad4(out, 'lead', ...(e > 0 ? q : q.reverse()), SLATE);
      }
  }
  flat(out, 'stone', facing([-14.1, -33.7], [-1, 0]), -1.5, 1.5, -1.2, 7.2, 0, STONE);
  flat(out, 'stone', facing([14.1, -33.7], [1, 0]), -1.5, 1.5, -1.2, 7.2, 0, STONE);
  quad4(out, 'lead', P.P(-14.1, 7.2, 0), P.P(14.1, 7.2, 0), P.P(14.1, 9.9, -3), P.P(-14.1, 9.9, -3), SLATE);
  // Little twin arches on the piers between the portals.
  if (detail > 2)
    for (const c of [-13.35, -6.95, -5.55, 5.55, 6.95, 13.35]) {
      const p = arch({ u: c, half: 0.55, low: 1, spring: 4.2, rise: 1.4 }, 2);
      for (let i = 0; i + 1 < p.length; i++) strip(out, 'trim', P, p[i], p[i + 1], 0.12, 0.2, PALE);
      for (const e of [-1, 1]) strip(out, 'trim', P, [c + e * 0.7, 5], [c, 6.9], 0.14, 0.2, PALE);
    }
}

function gableEnd(out, F, detail, which) {
  if (detail > 1) fbox(out, 'trim', F, -6, 6, 33.4, 34.2, -0.4, 0.45, PALE, { bottom: true });
  fbox(out, 'trim', F, -6, 6, 34.2, 35.4, -0.4, 0.3, STONE);
  const a = 5.7,
    top = 45;
  tri(out, 'stone', F.P(-a, 35.4, 0), F.P(a, 35.4, 0), F.P(0, top, 0), STONE);
  tri(out, 'stone', F.P(a, 35.4, -0.7), F.P(-a, 35.4, -0.7), F.P(0, top, -0.7), STONE);
  if (detail < 2) return;
  for (const e of [-1, 1]) beam(out, 'trim', F.P(e * a, 35.3, -0.3), F.P(0, top + 0.2, -0.3), 1, 0.6, PALE);
  beam(out, 'trim', F.P(0, top, -0.3), F.P(0, top + 2, -0.3), 0.28, 0.28, PALE);
  beam(out, 'trim', F.P(-0.6, top + 1.3, -0.3), F.P(0.6, top + 1.3, -0.3), 0.28, 0.28, PALE);
  if (which === 'south') {
    for (const [u, h] of [[-2.4, 1.4], [-1.2, 2.3], [0, 3.1], [1.2, 2.3], [2.4, 1.4]]) traceried(out, F, u, { low: 36.6, half: 0.38, spring: 36.6 + h, rise: 0.7 }, detail, { ...G, lights: 1, eyes: [], proud: 0.16 });
    return;
  }
  const n = detail === 3 ? 12 : 8;
  for (const [u, y, r] of [[-1.35, 39.1, 1.1], [1.35, 39.1, 1.1], [0, 41.4, 1.05]]) {
    disc(out, 'glass', F, u, y, r, 0.06, n, SHADE);
    ringOf(out, 'trim', F, u, y, r, 0.18, n, 0.22, PALE);
    if (detail > 2) for (let k = 0; k < 4; k++) ringOf(out, 'trim', F, u + r * 0.48 * Math.cos((k * Math.PI) / 2), y + r * 0.48 * Math.sin((k * Math.PI) / 2), r * 0.36, 0.14, 6, 0.12, PALE);
  }
  for (const u of [-2.8, 0, 2.8]) {
    const o = arch({ u, half: 1.15, low: 35.6, spring: 36, rise: 1.5 }, detail === 3 ? 3 : 1);
    pane(out, 'glass', F, o, 0.06, SHADE);
    for (let i = 0; i + 1 < o.length; i++) strip(out, 'trim', F, o[i], o[i + 1], 0.18, 0.22, PALE);
  }
}

function southFront(out, detail) {
  transeptBody(out, 1, 32.2, detail);
  const F = south(32.2);
  greatRose(out, F, 27.7, 5.1, 0.08, detail);
  if (detail > 1) {
    for (const e of [-1, 1]) fbox(out, 'trim', F, e * 5.35 - 0.15, e * 5.35 + 0.15, 10, 33.4, 0, 0.4, PALE);
    fbox(out, 'trim', F, -5.5, 5.5, 21.6, 22, 0, 0.4, PALE);
    fbox(out, 'trim', F, -5.5, 5.5, 16.6, 17, 0, 0.4, PALE);
  }
  for (const u of [-3.9, -1.3, 1.3, 3.9]) {
    traceried(out, F, u, { low: 17.4, half: 0.95, spring: 19.6, rise: 1.5 }, detail, { ...G, lights: 2, eyes: [] });
    if (detail > 1) traceried(out, F, u, { low: 12.4, half: 0.8, spring: 15, rise: 1.2 }, detail, { ...G, lights: 1, eyes: [] });
  }
  gableEnd(out, F, detail, 'south');
  for (const e of [-1, 1]) {
    buttress(out, 'stone', F, e * 6.6, 2, detail === 1 ? [[30, 2]] : [[14, 3.4], [22, 2.6], [31, 1.9]], STONE, { cap: PALE });
    turret(out, [e * 6.6, 32.6], 1.5, 30.5, 41, 48.4, detail);
    buttress(out, 'stone', F, e * 14.6, 2.6, detail === 1 ? [[24, 1.8]] : [[14, 2.6], [22, 2], [27.4, 1.4]], STONE, { cap: PALE });
    box(out, 'stone', [Math.min(e * 13.2, e * 16), -1.2, 29.6], [Math.max(e * 13.2, e * 16), 27.4, 32.2], STONE);
    turret(out, [e * 14.6, 31], 1.55, 26, 33.4, 40, detail);
    const T = facing([e * 6.6, 32], [e, 0]);
    flyer(out, 'trim', T, { a: 0.8, b: 7, ya: 33, yb: 29, thick: 1.4, belly: 3, t: 0.5 }, pick(detail, 1, 1, 3, 6), STONE, PALE);
  }
  // Stair turret at the south-west corner.
  extrude(out, 'stone', [[-17.1, 31.9], [-17.1, 29.3], [-12.1, 29.2], [-12, 34.6], [-13.8, 34.4]], -1.2, 23, STONE);
}

// ------------------------------------------------------------------------------------ Lady Chapel

const BAYS_X = [44.1, 48.2, 52.4, 56.7, 61.1];
const CROWN = [[68.9, -9.8], [74.3, -4.2], [74.5, 4.6], [69.1, 10.4]];
const LADY = { base: 2.6, wall: 12.7, clear: 25.4, axis: 0.15 };

function ladyTurret(out, [x, z], detail) {
  const sides = 8,
    r = 1.22;
  const rings = detail === 3
    ? [[-1.2, 1.35], [2.4, 1.35], [2.8, 1.12], [7, 1.12], [7.2, 1.24], [7.6, 1.12], [12.5, 1.12], [12.9, 1.32], [13.3, 1.05], [17.4, 1.02], [17.8, 1.3], [19.1, 1.05], [20.3, 0.5], [22, 0.14]]
    : detail === 2
      ? [[-1.2, 1.25], [17.4, 1.06], [17.8, 1.3], [19.6, 0.8], [22, 0]]
      : [[-1.2, 1.25], [18.6, 1.2], [22, 0]];
  lathe(out, 'stone', [x, z], rings.map(([y, q]) => [y, (q * r) / 1.2, (q * r) / 1.2]), pick(detail, 4, 3, 6, sides), TUDOR, { rotation: Math.PI / 8 });
  if (detail < 2) return;
  if (detail > 2) beam(out, 'gilt', [x, 21.8, z], [x, 23.6, z], 0.1, 0.1, GOLD);
  const F = facing([x, z], [0.6, 0.8]);
  quad4(out, 'gilt', F.P(-0.15, 23, 0), F.P(0.75, 23, 0), F.P(0.75, 23.6, 0), F.P(-0.15, 23.6, 0), GOLD);
  if (detail < 3) return;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 2 * Math.PI + Math.PI / 8;
    const N = facing([x, z], [Math.cos(a + Math.PI / 8), Math.sin(a + Math.PI / 8)]);
    flat(out, 'trim', N, -0.22, 0.22, 14, 16.9, 1.02, DEEP);
    for (const [y, Y] of [[3, 6.8], [7.8, 12.3]]) flat(out, 'trim', N, -0.1, 0.1, y, Y, 1.12, TUDOR_PALE);
    for (const [y, q] of [[18.5, 1.2], [19.6, 0.88]]) {
      const [px, , pz] = facing([x, z], [Math.cos(a), Math.sin(a)]).P(0, 0, q);
      lathe(out, 'stone', [px, pz], [[y - 0.1, 0.19, 0.19], [y + 0.5, 0, 0]], 3, TUDOR_PALE, { capBottom: true });
    }
  }
}

/** One facet of a bay window: four tiers of paired lights over a panelled base. */
function bayFacet(out, a, b, detail, color = TUDOR) {
  const F = wallFace(a, b),
    L = F.length,
    { base, wall } = LADY;
  const m = 0.18;
  if (detail === 1) return flat(out, 'glass', F, m, L - m, base + 0.8, wall - 1, 0.12, GLASS);
  flat(out, 'glass', F, m, L - m, base + 0.4, wall - 0.9, 0.05, GLASS);
  const n = Math.max(1, Math.round((L - 2 * m) / (detail === 3 ? 0.62 : 1.1)));
  for (let i = 0; i <= n; i++) {
    const u = m + ((L - 2 * m) * i) / n,
      w = i % 2 && i < n ? 0.07 : 0.12;
    flat(out, 'trim', F, u - w, u + w, base + 0.4, wall - 0.9, 0.13, TUDOR_PALE);
  }
  const tiers = detail === 3 ? 4 : 2;
  for (let i = detail === 3 ? 0 : 1; i <= tiers; i++) {
    const y = base + 0.4 + ((wall - 0.9 - base - 0.4) * i) / tiers;
    flat(out, 'trim', F, 0, L, y - 0.14, y + 0.14, 0.15, TUDOR_PALE);
    if (detail === 3 && i === tiers)
      for (let k = 0; k < n; k++) {
        const w = (L - 2 * m) / n,
          u = m + w * k;
        tri(out, 'trim', F.P(u, y - 0.4, 0.12), F.P(u + w * 0.5, y - 0.12, 0.12), F.P(u, y - 0.12, 0.12), TUDOR_PALE);
        tri(out, 'trim', F.P(u + w, y - 0.4, 0.12), F.P(u + w, y - 0.12, 0.12), F.P(u + w * 0.5, y - 0.12, 0.12), TUDOR_PALE);
      }
  }
}

function ladyChapel(out, detail) {
  const { axis, base, wall, clear } = LADY;
  // Outer wall as the turrets and bay windows make it, north side round to south.
  const line = [[42.4, -10.9]];
  const windows = [];
  const bow = (a, b, depth, tip) => {
    const d = [b[0] - a[0], b[1] - a[1]],
      L = Math.hypot(...d),
      t = [d[0] / L, d[1] / L],
      n = [t[1], -t[0]];
    const at = (k, o) => [a[0] + t[0] * L * k + n[0] * o, a[1] + t[1] * L * k + n[1] * o];
    const g = 1.15 / L;
    const pts = tip
      ? [at(g, 0), at(g + 0.12, depth * 0.55), at(0.5, depth), at(1 - g - 0.12, depth * 0.55), at(1 - g, 0)]
      : [at(g, 0), at(g + 0.14, depth), at(1 - g - 0.14, depth), at(1 - g, 0)];
    for (let i = 0; i + 1 < pts.length; i++) windows.push([pts[i + 1], pts[i]]);
    line.push(...pts);
  };
  const northT = BAYS_X.map((x) => [x, axis - 11.45]),
    southT = BAYS_X.map((x) => [x, axis + 11.95]).reverse();
  const turrets = [...northT, ...CROWN, ...southT];
  turrets.slice(1).forEach((b, i) => {
    const a = turrets[i];
    const large = i >= northT.length - 1 && i <= northT.length + CROWN.length - 1;
    if (detail === 1) {
      line.push(a);
      if (large) windows.push([[b[0], b[1]], [a[0], a[1]]]);
      else if (i % 2 === 0) windows.push([b, a]);
      else windows.push([b, a]);
      return;
    }
    bow(a, b, large ? 1.35 : 0.75, large);
  });
  if (detail === 1) line.push(turrets.at(-1));
  line.push([42.4, 11.9]);
  extrude(out, 'stone', line, -1.2, wall + (detail < 3 ? 1.1 : 0), TUDOR, { topSlot: 'lead', topColor: LEAD_DARK });
  for (const [a, b] of windows) bayFacet(out, a, b, detail);
  const ring = outwardRing(line);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (a[0] < 43 && b[0] < 43) continue;
    const F = wallFace(a, b);
    if (detail < 3) {
      flat(out, 'trim', F, 0, F.length, wall - 0.3, wall + 1.2, 0.12, TUDOR_PALE);
      continue;
    }
    // Moulded plinth and the pierced parapet, its quatrefoils as dark lozenges.
    fbox(out, 'trim', F, -0.05, F.length + 0.05, -1.2, 1, 0, 0.3, TUDOR_PALE);
    fbox(out, 'trim', F, 0, F.length, wall - 0.35, wall + 1.35, -0.2, 0.16, TUDOR_PALE, { bottom: true });
    const n = Math.max(1, Math.round(F.length / 0.85)),
      w = F.length / n;
    for (let k = 0; k < n; k++) disc(out, 'glass', F, w * (k + 0.5), wall + 0.68, 0.32, 0.21, 4, rgb('57493a'));
  }
  for (const t of turrets) ladyTurret(out, t, detail);
  // The tall inner vessel: panelled clerestory with its great windows, openwork parapet, slim pinnacles.
  const hi = [[42.6, -6.1], [66.5, -6.1], [70.8, -2.6], [70.9, 2.9], [66.6, 6.4], [42.6, 6.4]];
  extrude(out, 'stone', hi, 12, clear, TUDOR, { topSlot: 'lead', topColor: LEAD });
  gableRoof(out, 'lead', [43, axis], [66.2, axis], 11.6, clear + 0.05, clear + 1.2, LEAD, { overhang: 0 });
  // Its openwork parapet, one run to a side.
  const crownRun = (F, a, b) => fbox(out, 'trim', F, a, b, clear - 0.4, clear + 1.6, -0.2, 0.22, TUDOR_PALE, { bottom: detail > 1 });
  crownRun(north(-6.1), -66.5, -42.8);
  crownRun(south(6.4), 42.8, 66.6);
  const walls = [];
  for (let i = 0; i < 5; i++) {
    const a = BAYS_X[i],
      b = i < 4 ? BAYS_X[i + 1] : 66.5;
    walls.push([facade([0, -6.1], [-1, 0]), -(a + b) / 2, b - a], [facade([0, 6.4], [1, 0]), (a + b) / 2, b - a]);
  }
  for (const [p, q] of [[hi[2], hi[1]], [hi[3], hi[2]], [hi[4], hi[3]]]) {
    const F = wallFace(p, q);
    walls.push([F, F.length / 2, F.length]);
    crownRun(F, 0, F.length);
  }
  for (const [F, u, w] of walls) {
    traceried(out, F, u, { low: 14.6, half: Math.min(1.55, w * 0.34), spring: 19.6, rise: 2.1 }, detail, { glass: GLASS, frame: TUDOR_PALE, lights: detail === 3 ? 4 : 3, tiers: 3, eyes: [], thick: 0.16 });
    if (detail > 2) {
      const n = Math.round(w / 0.75);
      for (let k = 0; k < n; k++) {
        const v = u - w / 2 + (w * (k + 0.5)) / n;
        disc(out, 'glass', F, v, clear + 0.75, 0.34, 0.27, 4, rgb('57493a'));
        flat(out, 'trim', F, v - 0.09, v + 0.09, 22.1, clear - 0.4, 0.12, TUDOR_PALE);
      }
      flat(out, 'trim', F, u - w / 2, u + w / 2, 21.9, 22.2, 0.16, TUDOR_PALE);
    }
  }
  // Flyers from the turrets to the clerestory piers.
  const piers = [...BAYS_X.slice(0).map((x) => [x, -6.1]), [66.5, -6.1], [70.8, -2.6], [70.9, 2.9], [66.6, 6.4], ...BAYS_X.slice(0).reverse().map((x) => [x, 6.4])];
  piers.forEach((p, i) => {
    const t = turrets[i];
    const d = [t[0] - p[0], t[1] - p[1]],
      L = Math.hypot(...d);
    const F = facing(p, [d[0] / L, d[1] / L]);
    if (detail > 1) fbox(out, 'stone', F, -0.42, 0.42, 12, clear + 1.6, -0.3, 0.55, TUDOR);
    const [x, , z] = F.P(0, 0, 0.12);
    if (detail > 1) pinnacle(out, 'trim', [x, z], 0.4, clear + 1.5, clear + 3.2, clear + 6, 4, TUDOR_PALE);
    else lathe(out, 'trim', [x, z], [[12, 0.8, 0.8], [clear + 1.6, 0.8, 0.8], [clear + 6, 0, 0]], 3, TUDOR_PALE);
    flyer(out, 'trim', F, { a: 0.5, b: L - 0.8, ya: 22.4, yb: 17.6, thick: 1.5, belly: 1.4, t: 0.3 }, pick(detail, 1, 1, 2, 4), TUDOR, TUDOR_PALE);
  });
}

// ------------------------------------------------------------------------------------ precinct

function chapterHouse(out, detail) {
  const outer = [[14.6, 30.6], [26, 30.6], [30.9, 36], [31.1, 44.6], [25.6, 50.4], [17, 50.6], [11.3, 45.2], [11.3, 35.6]];
  extrude(out, 'stone', outer, -1.2, detail === 1 ? 21.4 : 20, STONE);
  const mid = [21.3, 40.5];
  const ring = outwardRing(outer);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      F = wallFace(a, b),
      L = F.length;
    if (detail > 1) battlement(out, 'trim', F, 0, L, 20, 21.6, 0.3, detail > 2 ? 3 : 1, PALE, 1.5);
    const inset = (p) => [mid[0] + (p[0] - mid[0]) * 0.93, detail === 1 ? 21.5 : 20.3, mid[1] + (p[1] - mid[1]) * 0.93];
    tri(out, 'lead', inset(a), inset(b), [mid[0], 37.2, mid[1]], i % 2 ? LEAD : LEAD_DARK);
    const [nx, nz] = F.normal;
    if (nz < -0.9 || nx < -0.9) continue;
    const half = Math.min(2.7, L * 0.36);
    traceried(out, F, L / 2, { low: 4.6, half, spring: 12, rise: half * 1.55 }, detail, { ...G, lights: 4, tiers: 1, eyes: [[0, 0.75, 0.46], [-0.5, 0.1, 0.3], [0.5, 0.1, 0.3]], thick: 0.24, proud: 0.35 });
    if (detail > 1) fbox(out, 'trim', F, 0, L, 18, 18.35, 0, 0.25, PALE, { bottom: true });
  }
  for (const [a, b] of [
    [[31, 44.6], [38.3, 47.9]],
    [[30.9, 36], [38.6, 33.3]],
    [[26, 30.6], [29.8, 22.4]],
    [[25.6, 50.4], [28.2, 59]],
    [[17, 50.6], [13.8, 57.3]],
    [[11.3, 45.2], [8, 46.4]],
  ]) {
    const d = [b[0] - a[0], b[1] - a[1]],
      L = Math.hypot(...d);
    const F = facing(a, [d[0] / L, d[1] / L]);
    if (detail > 1) fbox(out, 'stone', F, -0.75, 0.75, -1.2, 21, -0.6, 0.7, STONE);
    if (detail === 1) lathe(out, 'stone', F.P(0, 0, 0.1).filter((_, i) => i !== 1), [[-1.2, 1.1, 1.1], [22, 1, 1], [26, 0, 0]], 4, STONE);
    else pinnacle(out, 'trim', F.P(0, 0, 0.1).filter((_, i) => i !== 1), 0.65, 21, 22.4, 26, detail === 3 ? 6 : 4, PALE);
    if (L < 5) continue;
    fbox(out, 'stone', F, -0.8, 0.8, -1.2, 9.6, L - 2.6, L, STONE);
    quad4(out, 'trim', F.P(-0.8, 9.6, L), F.P(0.8, 9.6, L), F.P(0.8, 11.2, L - 2.6), F.P(-0.8, 11.2, L - 2.6), PALE);
    for (const e of [-1, 1]) {
      const p = [F.P(e * 0.8, 9.6, L), F.P(e * 0.8, 9.6, L - 2.6), F.P(e * 0.8, 11.2, L - 2.6)];
      tri(out, 'stone', ...(e > 0 ? p : p.reverse()), STONE);
    }
    quad4(out, 'stone', F.P(0.8, 9.6, L - 2.6), F.P(-0.8, 9.6, L - 2.6), F.P(-0.8, 11.2, L - 2.6), F.P(0.8, 11.2, L - 2.6), STONE);
    flyer(out, 'trim', F, { a: 0.6, b: L - 2.4, ya: 16, yb: 11, thick: 0.9, belly: 3, t: 0.5 }, pick(detail, 1, 1, 3, 6), STONE, PALE);
  }
}

/** The lift tower of the Queen's Diamond Jubilee Galleries: an eight-pointed star of glass and lead. */
function starTower(out, detail) {
  const c = [21.1, 24.9];
  const star = (R, r, n = 8) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * 2 * Math.PI + 0.1;
    const q = i % 2 ? r : R;
    return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)];
  });
  if (detail === 1) {
    lathe(out, 'lead', c, [[-1.2, 4.1, 4.1], [20.6, 4.1, 4.1], [21, 3, 3], [25.8, 0, 0]], 6, rgb('6f787c'));
    return;
  }
  const ring = outwardRing(star(4.5, 3.5));
  extrude(out, 'lead', ring, -1.2, 20.6, rgb('6f787c'), { topColor: LEAD_DARK });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    for (const [y, Y] of detail === 3 ? [[1, 4.6], [5, 8.6], [9, 12.6], [13, 16.6], [17, 20]] : [[1, 10], [10.5, 20]]) flat(out, 'glass', F, 0.18, F.length - 0.18, y, Y, 0.06, rgb('4c5b60'));
  }
  lathe(out, 'lead', c, [[20.6, 3.3, 3.3], [22.4, 2.9, 2.9], [22.5, 3.2, 3.2], [25.3, 0.6, 0.6], [26.4, 0.1, 0.1]], 8, LEAD_DARK, { rotation: 0.1 });
}

function cloister(out, detail) {
  // Walks round the garth: outer wall, traceried arcade to the garth, flat lead roofs.
  const outer = [[-54.2, WALL], [-7.4, WALL], [-7.6, 55.6], [-54.2, 55.6]],
    garth = [[-47.5, 17.3], [-13.4, 17.3], [-13.4, 49.9], [-47.5, 49.9]];
  extrude(out, 'stone', outer, -1.2, detail === 1 ? 6.6 : 5.9, STONE, { holes: [garth], topSlot: 'lead', topColor: LEAD_DARK });
  const inner = [facade([-30.45, 17.3], [1, 0]), facade([-30.45, 49.9], [-1, 0]), facade([-47.5, 33.6], [0, -1]), facade([-13.4, 33.6], [0, 1])];
  inner.forEach((F, i) => {
    const half = i < 2 ? 17.05 : 16.3,
      n = detail === 1 ? 3 : 6,
      w = (2 * half) / n;
    if (detail > 1) battlement(out, 'trim', F, -half, half, 5.9, 7, 0.2, detail === 3 ? 3 : 1, PALE, 2.4);
    for (let k = 0; k < n; k++) traceried(out, F, -half + w * (k + 0.5), { low: 1.1, half: w * 0.33, spring: 3, rise: 2 }, detail === 3 ? 3 : 1, { glass: DEEP, frame: PALE, lights: detail === 3 ? 3 : 2, eyes: [], thick: 0.18 });
    if (detail > 2 && i > 0) for (let k = 0; k <= n; k++) buttress(out, 'stone', F, -half + w * Math.min(Math.max(k, 0.12), n - 0.12), 0.8, [[3, 0.9], [5.4, 0.6]], STONE, { cap: PALE });
  });
  const back = [facade([-30.9, 55.6], [1, 0]), facade([-54.2, 34.4], [0, 1])];
  if (detail > 1) back.forEach((F, i) => battlement(out, 'trim', F, i ? -17.5 : -23.3, i ? 21.2 : 23.4, 5.9, 7, 0.1, detail === 3 ? 3 : 1, PALE, 2.4));
  // The monks' dormitory, now library and museum, and the small buildings behind it.
  box(out, 'stone', [-7.6, -1.2, 32.2], [4.2, 9.2, 66.8], STONE);
  gableRoof(out, 'lead', [-1.7, 32.6], [-1.7, 66.8], 11.8, 9.2, 13.6, LEAD, { overhang: 0.25, endSlot: 'stone', endColor: STONE });
  if (detail > 1) for (const z of [38.5, 43.5, 48.5, 53.5, 58.5, 63.5]) {
    traceried(out, east(4.2), -z, { low: 5.6, half: 0.7, spring: 7.4, rise: 0.8 }, detail, { ...G, lights: 2, eyes: [] });
    if (z > 56) traceried(out, west(-7.6), z, { low: 5.6, half: 0.7, spring: 7.4, rise: 0.8 }, detail, { ...G, lights: 2, eyes: [] });
  }
  if (detail > 1) traceried(out, south(66.8), -1.7, { low: 3.4, half: 1.7, spring: 7, rise: 2.4 }, detail, { ...G, lights: 3, eyes: [] });
  if (detail > 1) {
    box(out, 'stone', [4.2, -1.2, 43.8], [10.9, 5, 47], STONE);
    box(out, 'stone', [10.4, -1.2, 47], [11, 4, 60.6], STONE);
  }
  box(out, 'stone', [4.2, -1.2, 60.7], [13.9, 5.2, 67], STONE);
  box(out, 'lead', [4.2, 5.2, 60.6], [14, 5.5, 67.1], LEAD_DARK, true);
}

/**
 * The skyline level, drawn on its own: the paired towers with their dark openings, the long lead roof
 * with its cross arm and four spires, the fringe of props, the apse, the Lady Chapel and the cone.
 */
function skyline(out) {
  const dark = (F, u, half, low, spring, rise, color = GLASS) => pane(out, 'glass', F, arch({ u, half, low, spring, rise }, 1), 0.15, color);
  const B = (lo, hi, color = STONE, slot = 'stone') => box(out, slot, lo, hi, color);
  for (const s of [-1, 1]) {
    const z = s * 10.2;
    B([-82.6, -1.2, Math.min(s * 4.8, s * 16.8)], [-69.7, 35.2, Math.max(s * 4.8, s * 16.8)], PORTLAND);
    B([-81.1, 35.2, z - 5], [-71.1, 62.6, z + 5], PORTLAND);
    for (const [F, face] of [[facing([-81.1, z], [-1, 0]), 1], [facing([-76.1, z + s * 5], [0, s]), 1], [facing([-71.1, z], [1, 0]), 0], [facing([-76.1, z - s * 5], [0, -s]), 0]]) {
      dark(F, 0, 1.6, 45.7, 52.6, 2.4, LOUVRE);
      if (face || s < 0) disc(out, 'gilt', F, 0, 38, 2.1, 0.15, 6, s < 0 ? CLOCK : WHITE);
    }
    dark(facing([-82.6, s * 10.3], [-1, 0]), 0, 1.6, 22, 27, 2.6, LOUVRE);
    for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'trim', [-76.1 + a * 4.1, z + b * 4.1], [[62.6, 1.3, 1.3], [69.4, 0, 0]], 4, WHITE, { rotation: Math.PI / 4 });
  }
  B([-81, -1.2, -5], [-70, 34.6, 5], PORTLAND);
  dark(west(-81), 0, 4, 14, 23.4, 7);
  flat(out, 'trim', west(-81), -4.8, 4.8, 0, 12.6, 0.15, SHADE);
  // Nave, choir, transepts.
  B([-70, -1.2, -13.1], [13, AISLE, 13.1]);
  B([-70, 20, -6.7], [24, EAVE + 1, 6.7]);
  gableRoof(out, 'lead', [-71, 0], [22.6, 0], 12.6, EAVE, RIDGE, LEAD, { overhang: 0 });
  for (const s of [-1, 1]) {
    const F = side(s, 6.7);
    flat(out, 'glass', F, s < 0 ? 15 : -68, s < 0 ? 68 : -15, 25, 31, 0.15, rgb('6d6a60'));
    flat(out, 'glass', side(s, WALL), s < 0 ? 15 : -68, s < 0 ? 68 : -15, 5, 13.4, 0.15, rgb('6d6a60'));
    for (const x of [-64, -53.5, -43, -32.5, -22]) {
      B([x - 0.8, -1.2, Math.min(s * 13.1, s * (s < 0 ? 16.2 : 20))], [x + 0.8, s < 0 ? 24 : 16.5, Math.max(s * 13.1, s * (s < 0 ? 16.2 : 20))]);
      lathe(out, 'trim', [x, s * 12.4], [[AISLE, 1.5, 1.5], [37.6, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
    }
    const end = s < 0 ? 31.4 : 32.4;
    B([-14, -1.2, Math.min(s * 13, s * end)], [14, AISLE, Math.max(s * 13, s * end)]);
    B([-6.6, 20, Math.min(s * 6, s * end)], [6.6, EAVE + 0.6, Math.max(s * 6, s * end)]);
    gableRoof(out, 'lead', [0, s * 3], [0, s * (end - 0.1)], 12.6, EAVE, RIDGE + 1, LEAD, { overhang: 0, endSlot: 'stone', endColor: STONE });
    const E = side(s, end);
    disc(out, 'glass', E, 0, 27.7, 5, 0.15, 10, GLASS);
    for (const e of [-1, 1]) {
      lathe(out, 'trim', [e * 6.8, s * end], [[-1.2, 1.7, 1.7], [41, 1.4, 1.4], [49.6, 0, 0]], 4, s < 0 ? SLATE : STONE, { rotation: Math.PI / 4 });
      lathe(out, 'stone', [e * 14.8, s * (end - 0.6)], [[-1.2, 2.3, 2.3], [34.6, 1.7, 1.7], [42, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
    }
    if (s < 0) for (const [u, h, g] of [[0, 4.4, 14.4], [-10.4, 2.6, 9.6], [10.4, 2.6, 9.6]]) dark(E, u, h, 0, 4.2, g - 4.2, SHADE);
  }
  B([-6.7, 33, -6.7], [6.7, 46, 6.7]);
  lathe(out, 'lead', [0, 0], [[46, 9.4, 9.4], [51.2, 0, 0]], 4, LEAD, { rotation: Math.PI / 4 });
  // Chevet and apse.
  extrude(out, 'stone', [[13, -18.4], [26, -20], [31.4, -15.4], [38, -15], [41.5, -9], [41.5, 10], [38, 16], [31.8, 16.1], [25.2, 20.6], [13, 19]], -1.2, AISLE + 1, STONE, { topSlot: 'lead', topColor: LEAD_DARK });
  for (let i = 0; i + 1 < APSE.length; i++) {
    const F = wallFace(APSE[i + 1], APSE[i]);
    flat(out, 'stone', F, 0, F.length, 21, EAVE, 0, STONE);
    tri(out, 'lead', [APSE[i + 1][0], EAVE, APSE[i + 1][1]], [APSE[i][0], EAVE, APSE[i][1]], APSE_ROOF, LEAD);
  }
  for (const [x, z] of [[33, -14], [40, -8], [40, 8], [32.4, 15]]) lathe(out, 'trim', [x, z], [[20, 1.5, 1.5], [37.6, 0, 0]], 4, STONE);
  // Lady Chapel.
  extrude(out, 'stone', [[42, -11.4], [66, -11.4], [71.6, -7.4], [75, 0.2], [71.8, 7.8], [66, 12], [42, 12]], -1.2, 13.6, TUDOR, { topSlot: 'lead', topColor: LEAD_DARK });
  extrude(out, 'stone', [[42, -6.1], [66.5, -6.1], [70.8, -2.6], [70.9, 2.9], [66.6, 6.4], [42, 6.4]], 12, 27, TUDOR, { topSlot: 'lead', topColor: LEAD });
  for (const [x, z] of [[48, -11.6], [58, -11.6], [68.9, -9.8], [74.3, -4.2], [74.5, 4.6], [69.1, 10.4], [58, 12.2], [48, 12.2]]) lathe(out, 'stone', [x, z], [[-1.2, 1.5, 1.5], [18, 1.4, 1.4], [22, 0, 0]], 3, TUDOR);
  flat(out, 'glass', north(-11.4), -65, -43, 3.4, 11.4, 0.15, rgb('6f6554'));
  flat(out, 'glass', south(12), 43, 65, 3.4, 11.4, 0.15, rgb('6f6554'));
  // Chapter house, cloister, dormitory.
  const oct = [[14.6, 30.6], [26, 30.6], [30.9, 36], [31.1, 44.6], [25.6, 50.4], [17, 50.6], [11.3, 45.2], [11.3, 35.6]];
  extrude(out, 'stone', oct, -1.2, 20.8, STONE, { top: false });
  const ring = outwardRing(oct);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 8];
    tri(out, 'lead', [a[0], 20.8, a[1]], [b[0], 20.8, b[1]], [21.3, 37.2, 40.5], LEAD);
    const F = wallFace(a, b);
    if (F.normal[1] > 0.3 || F.normal[0] > 0.3) dark(F, F.length / 2, 2.5, 4.6, 12, 4);
  });
  extrude(out, 'stone', [[-54.2, WALL], [-7.4, WALL], [-7.6, 55.6], [-54.2, 55.6]], -1.2, 6.6, STONE, { holes: [[[-47.5, 17.3], [-13.4, 17.3], [-13.4, 49.9], [-47.5, 49.9]]], topSlot: 'lead', topColor: LEAD_DARK });
  B([-7.6, -1.2, 32], [4.2, 9.2, 66.8]);
  gableRoof(out, 'lead', [-1.7, 32], [-1.7, 66.8], 11.8, 9.2, 13.6, LEAD, { overhang: 0, endSlot: 'stone', endColor: STONE });
  lathe(out, 'lead', [21.1, 24.9], [[-1.2, 4, 4], [20.8, 4, 4], [25.6, 0.2, 0.2]], 6, rgb('6f787c'));
}

function build(out, detail) {
  westFront(out, detail);
  vessel(out, detail);
  chevet(out, detail);
  lantern(out, detail);
  northFront(out, detail);
  southFront(out, detail);
  ladyChapel(out, detail);
  chapterHouse(out, detail);
  starTower(out, detail);
  cloister(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'trim', 'gilt', 'door', 'glass'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
