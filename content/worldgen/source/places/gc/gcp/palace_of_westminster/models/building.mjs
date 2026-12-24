/**
 * The Palace of Westminster without its two great towers, which are models of their own: Barry and
 * Pugin's river front between its paired pavilions, with the terrace and its marquees in front; the
 * higher middle with its two turreted towers; the ranges round the courts; the octagonal Central
 * Tower and the iron ventilating towers; the Lords and Commons chambers; the Old Palace Yard front
 * with its oriels and clock gable; St Stephen's Hall and porch; Westminster Hall under its huge
 * slate roof between two square towers; and the cloister of New Palace Yard.
 *
 * Frame (footprint.json): +X is the river (east) and +Z south. Elizabeth Tower stands at (-21, -121)
 * and Victoria Tower at (-41, 148); the ranges run up to them and leave them out. Plan and roof
 * heights are the mapped parts'; storey heights are read from the photographs in
 * reference-observations.json. One recipe draws three levels (1 district, 2 street, 3 closeup) and a
 * short function of its own the skyline.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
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
  disc,
  facing,
  flat,
  flyer,
  pane,
  pick,
  ringOf,
  strip,
  traceried,
} from './parts.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.08 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  canvas: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.85 },
};

// Clipsham stone after cleaning, golden; the medieval hall is greyer Reigate and Huddleston stone.
const STONE = rgb('c9b083'),
  PALE = rgb('dcc79b'),
  PANEL = rgb('a88f63'),
  HALL = rgb('beb296'),
  HALL_PALE = rgb('cfc4a9'),
  PLINTH = rgb('a79674');
const LEAD = rgb('8b9298'),
  LEAD_DARK = rgb('71797f'),
  LORDS = rgb('57595a'),
  SLATE = rgb('716b62'),
  DECK = rgb('a9aaa6'),
  IRON = rgb('4a4f50'),
  PALE_ROOF = rgb('cdc3a0');
const GLASS = rgb('3d4850'),
  DARK = rgb('3a352d'),
  LOUVRE = rgb('5d5139'),
  GOLD = rgb('dcb04c');

const north = (z) => facade([0, z], [-1, 0]); // u = -x
const south = (z) => facade([0, z], [1, 0]); // u = x
const west = (x) => facade([x, 0], [0, 1]); // u = z
const east = (x) => facade([x, 0], [0, -1]); // u = -z
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A stone block with a flat roof. */
const mass = (out, ring, y, Y, { top = LEAD_DARK, slot = 'lead', color = STONE } = {}) =>
  extrude(out, 'stone', ring, y, Y, color, { topSlot: slot, topColor: top });

/** A pitched roof on the ridge a-b, `h0` and `h1` wide to either side; gable ends in stone. */
function pitch(out, a, b, [h0, h1], eave, ridge, color, { slot = 'lead', gables = [true, true], wall = STONE } = {}) {
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  quad4(out, slot, F.P(0, eave, h1), F.P(L, eave, h1), F.P(L, ridge, 0), F.P(0, ridge, 0), color);
  quad4(out, slot, F.P(L, eave, -h0), F.P(0, eave, -h0), F.P(0, ridge, 0), F.P(L, ridge, 0), color);
  if (gables[0]) tri(out, 'stone', F.P(0, eave, -h0), F.P(0, eave, h1), F.P(0, ridge, 0), wall);
  if (gables[1]) tri(out, 'stone', F.P(L, eave, h1), F.P(L, eave, -h0), F.P(L, ridge, 0), wall);
}

// ------------------------------------------------------------------------------------ the bay system

/** A mullioned window: glass, uprights, a transom and the cusped heads of its lights. */
function lights(out, F, u, half, y, Y, d, detail, n = 4) {
  flat(out, 'glass', F, u - half, u + half, y, Y, d + 0.05, GLASS);
  if (detail < 2) return;
  const w = (2 * half) / n;
  if (detail === 2) {
    flat(out, 'trim', F, u - 0.12, u + 0.12, y, Y, d + 0.13, PALE);
    if (Y - y > 3) flat(out, 'trim', F, u - half, u + half, y + (Y - y) * 0.52, y + (Y - y) * 0.52 + 0.22, d + 0.13, PALE);
    return;
  }
  for (let i = 0; i <= n; i++) {
    const x = u - half + w * i,
      t = i % n ? 0.07 : 0.14;
    flat(out, 'trim', F, x - t, x + t, y, Y, d + 0.13, PALE);
  }
  if (Y - y > 3) flat(out, 'trim', F, u - half, u + half, y + (Y - y) * 0.5, y + (Y - y) * 0.5 + 0.2, d + 0.12, PALE);
  for (let i = 0; i < n; i++) {
    const x = u - half + w * i;
    tri(out, 'trim', F.P(x, Y - 0.6, d + 0.11), F.P(x + w / 2, Y, d + 0.11), F.P(x, Y, d + 0.11), PALE);
    tri(out, 'trim', F.P(x + w, Y - 0.6, d + 0.11), F.P(x + w, Y, d + 0.11), F.P(x + w / 2, Y, d + 0.11), PALE);
  }
  flat(out, 'trim', F, u - half - 0.3, u + half + 0.3, Y + 0.05, Y + 0.28, d + 0.16, PALE);
}

/** A half-octagonal buttress on the wall with its crocketed pinnacle over the parapet. */
function pier(out, F, u, s, detail, from = -1.2) {
  const [y1, top] = s.pin,
    head = s.parapet[1];
  const [x, , z] = F.P(u, 0, 0.12);
  const turn = Math.atan2(F.along[1], F.along[0]);
  if (detail === 1) {
    lathe(out, 'trim', [x, z], [[head - 0.3, 0.85, 0.85], [top, 0, 0]], 3, PALE, { rotation: turn, capBottom: false });
    flat(out, 'trim', F, u - 0.45, u + 0.45, 0, head, 0.3, PALE);
    return;
  }
  const p = [[u - 0.62, 0], [u - 0.36, 0.62], [u + 0.36, 0.62], [u + 0.62, 0]];
  for (let i = 0; i < 3; i++) quad4(out, 'stone', F.P(p[i][0], from, p[i][1]), F.P(p[i + 1][0], from, p[i + 1][1]), F.P(p[i + 1][0], head, p[i + 1][1]), F.P(p[i][0], head, p[i][1]), i === 1 ? PALE : STONE);
  tri(out, 'trim', F.P(u - 0.62, head, 0), F.P(u - 0.36, head, 0.62), F.P(u + 0.62, head, 0), PALE);
  tri(out, 'trim', F.P(u + 0.62, head, 0), F.P(u - 0.36, head, 0.62), F.P(u + 0.36, head, 0.62), PALE);
  if (detail > 2)
    for (const y of s.strings) {
      const q = [[u - 0.7, 0.12], [u - 0.42, 0.74], [u + 0.42, 0.74], [u + 0.7, 0.12]];
      for (let i = 0; i < 3; i++) quad4(out, 'trim', F.P(q[i][0], y - 0.22, q[i][1]), F.P(q[i + 1][0], y - 0.22, q[i + 1][1]), F.P(q[i + 1][0], y + 0.22, q[i + 1][1]), F.P(q[i][0], y + 0.22, q[i][1]), PALE);
    }
  const o = { rotation: Math.PI / 4 + turn };
  if (detail === 2) return lathe(out, 'trim', [x, z], [[head - 0.2, 0.5, 0.5], [y1, 0.55, 0.55], [top, 0, 0]], 4, PALE, o);
  lathe(out, 'trim', [x, z], [[head - 0.2, 0.5, 0.5], [y1, 0.5, 0.5], [y1, 0.72, 0.72], [y1 + 0.9, 0.34, 0.34], [top, 0, 0]], 4, PALE, o);
  lathe(out, 'trim', [x, z], [[y1 + 1, 0.42, 0.42], [y1 + 1.35, 0.1, 0.1]], 4, PALE, { rotation: turn, capTop: false, capBottom: true });
  beam(out, 'iron', [x, top - 0.1, z], [x, top + 0.9, z], 0.08, 0.08, GOLD);
}

/** An oriel standing out from the wall through all storeys. */
function oriel(out, F, u, s, detail) {
  const p = [[u - 1.95, 0], [u - 1.25, 0.85], [u + 1.25, 0.85], [u + 1.95, 0]],
    y0 = s.strings[0],
    y1 = s.parapet[1];
  for (let i = 0; i < 3; i++) {
    const P = (k, y) => F.P(p[k][0], y, p[k][1]);
    quad4(out, 'stone', P(i, y0), P(i + 1, y0), P(i + 1, y1), P(i, y1), STONE);
    tri(out, 'trim', P(i + 1, y0), P(i, y0), F.P(u, y0 - 1.6, 0), PALE);
    if (i === 1) continue;
    const G = wallFace(...(i ? [2, 3] : [0, 1]).map((k) => { const q = F.P(p[k][0], 0, p[k][1]); return [q[0], q[2]]; }));
    if (detail > 1) for (const [y, Y] of s.wins) lights(out, G, G.length / 2, 0.38, y, Y, 0, detail > 2 ? 3 : 1, 1);
  }
  tri(out, 'trim', F.P(p[0][0], y1, 0), F.P(p[1][0], y1, 0.85), F.P(p[3][0], y1, 0), PALE);
  tri(out, 'trim', F.P(p[3][0], y1, 0), F.P(p[1][0], y1, 0.85), F.P(p[2][0], y1, 0.85), PALE);
  for (const y of s.strings.slice(1)) if (detail > 2) flat(out, 'trim', F, u - 1.3, u + 1.3, y - 0.2, y + 0.2, 0.99, PALE);
}

/**
 * One Perpendicular front on a wall, u = a..b in n bays: string courses, buttresses with pinnacles,
 * storeys of windows, carved bands, and a pierced parapet rising to a little gablet in each bay.
 */
function front(out, F, a, b, n, s, detail, { ends = [1, 1], oriels = false, half = 1.2, from = -1.2, noPin = false } = {}) {
  const w = (b - a) / n,
    [p0, p1] = s.parapet;
  if (detail > 1) for (const y of s.strings) flat(out, 'trim', F, a, b, y - 0.18, y + 0.18, 0.14, PALE);
  if (detail > 2) for (const y of s.strings) quad4(out, 'trim', F.P(a, y + 0.18, 0.14), F.P(b, y + 0.18, 0.14), F.P(b, y + 0.3, 0), F.P(a, y + 0.3, 0), PALE);
  flat(out, 'trim', F, a, b, p0, p1, 0.2, PALE);
  if (detail > 1) {
    quad4(out, 'trim', F.P(b, p0, -0.15), F.P(a, p0, -0.15), F.P(a, p1, -0.15), F.P(b, p1, -0.15), PALE);
    quad4(out, 'trim', F.P(a, p1, 0.2), F.P(b, p1, 0.2), F.P(b, p1, -0.15), F.P(a, p1, -0.15), PALE);
  }
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.5);
    const bow = oriels && i % 2 === 0;
    if (bow && detail > 1) oriel(out, F, u, s, detail);
    const d = bow && detail > 1 ? 0.85 : 0;
    for (const [y, Y] of s.wins) lights(out, F, u, half, y, Y, d, detail);
    if (detail < 2) continue;
    if (s.base) for (const e of detail > 2 ? [-0.5, 0.5] : [0]) flat(out, 'glass', F, u + e - (detail > 2 ? 0.34 : 0.8), u + e + (detail > 2 ? 0.34 : 0.8), ...s.base, 0.07, DARK);
    if (detail > 2) {
      if (s.base) {
        flat(out, 'trim', F, u - 1.2, u + 1.2, s.base[1] + 0.12, s.base[1] + 0.36, 0.16, PALE);
        for (const e of [-1.08, 1.08]) flat(out, 'trim', F, u + e - 0.1, u + e + 0.1, s.base[0] - 0.1, s.base[1] + 0.12, 0.16, PALE);
      }
      for (const [y, Y] of s.panel ?? []) {
        flat(out, 'trim', F, u - half - 0.2, u + half + 0.2, y, Y, d + 0.07, PANEL);
        disc(out, 'trim', F, u, (y + Y) / 2, (Y - y) * 0.46, d + 0.16, 6, PALE);
        for (const e of [-1, 1]) disc(out, 'trim', F, u + e * half * 0.72, (y + Y) / 2, (Y - y) * 0.36, d + 0.13, 4, PALE);
      }
      // Sunk panels beside the windows.
      for (const e of [-1, 1]) {
        const x = u + e * (half + (w / 2 - 0.62 - half) / 2 + 0.06);
        if (!bow) for (const [y, Y] of s.wins) flat(out, 'stone', F, x - 0.17, x + 0.17, y, Y - 0.2, 0.06, PANEL);
      }
      // Pierced parapet and its gablet.
      for (let k = 0; k < 6; k++) {
        const x = u - w / 2 + 0.75 + ((w - 1.5) * (k + 0.5)) / 6;
        flat(out, 'glass', F, x - 0.13, x + 0.13, p0 + 0.35, p1 - 0.35, d + 0.27, PANEL);
      }
    }
    const g = d + 0.22;
    tri(out, 'trim', F.P(u - 0.85, p1, g), F.P(u + 0.85, p1, g), F.P(u, p1 + 1.5, g), PALE);
    if (detail > 2) {
      tri(out, 'trim', F.P(u + 0.85, p1, g - 0.3), F.P(u - 0.85, p1, g - 0.3), F.P(u, p1 + 1.5, g - 0.3), PALE);
      for (const e of [-1, 1]) for (const x of [u + e * w * 0.29]) lathe(out, 'trim', F.P(x, 0, 0.02).filter((_, k) => k !== 1), [[p1 - 0.1, 0.2, 0.2], [p1 + 1.1, 0, 0]], 4, PALE);
    }
  }
  for (let i = 0; i <= n; i++) {
    if ((i === 0 && !ends[0]) || (i === n && !ends[1])) continue;
    if (!noPin) pier(out, F, a + w * i, s, detail, from);
  }
}

/** Plain windows of a court wall. */
function court(out, F, a, b, n, rows, detail, half = 0.9) {
  if (detail < 2) return;
  const w = (b - a) / n;
  for (let i = 0; i < n; i++)
    for (const [y, Y] of rows) {
      const u = a + w * (i + 0.5);
      flat(out, 'glass', F, u - half, u + half, y, Y, 0.06, GLASS);
      if (detail > 2) {
        flat(out, 'trim', F, u - 0.07, u + 0.07, y, Y, 0.14, PALE);
        flat(out, 'trim', F, u - half - 0.15, u + half + 0.15, Y, Y + 0.25, 0.14, PALE);
      }
    }
}

const WING = { base: [1.1, 2.7], wins: [[5, 9.2], [11.8, 16.5]], panel: [[9.9, 11.1]], strings: [4.5, 9.6, 11.4, 17.2], parapet: [17.5, 19.1], pin: [22.2, 24.8] };
const MID = { ...WING, wins: [...WING.wins, [17.8, 19.5]], strings: [...WING.strings, 20.1], parapet: [20.4, 22.1], pin: [25.5, 28.4] };
const YARD = { base: [1.2, 3.5], wins: [[5.6, 8.8], [10.2, 13.3], [14.7, 17.8]], panel: [], strings: [4.7, 9.5, 14, 18.2], parapet: [18.4, 20.1], pin: [22.6, 25.2] };
const CURTAIN = { ...WING, wins: [...WING.wins, [17.6, 19]], parapet: [19.6, 21.3], pin: [24, 26.4] };
const CLOISTERED = { wins: [[6.9, 10.3], [12.3, 16.5]], panel: [[10.8, 11.8]], strings: [6.4, 11.4, 17.2], parapet: [17.5, 19.1], pin: [22.2, 24.8] };

// ------------------------------------------------------------------------------------ turrets and towers

/** An octagonal corner turret: shaft, open lantern stage, crocketed ogee cap and gilded vane. */
function turret(out, [x, z], r, y0, eaves, top, detail, color = STONE, pale = PALE) {
  const h = top - eaves; // the stage above the parapet
  const o = { rotation: Math.PI / 8 };
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y0, r, r], [eaves + h * 0.62, r * 0.95, r * 0.95], [top, 0, 0]], detail ? 4 : 3, pale, { rotation: Math.PI / 4 });
  if (detail === 2) lathe(out, 'stone', [x, z], [[y0, r, r], [eaves + h * 0.62, r * 0.92, r * 0.92], [eaves + h * 0.65, r * 1.2, r * 1.2], [eaves + h * 0.75, r * 0.6, r * 0.6], [top, 0, 0]], 6, pale, o);
  else {
    lathe(out, 'stone', [x, z], [[y0, r, r], [eaves - 0.3, r, r]], 8, color, { ...o, capTop: false });
    lathe(out, 'trim', [x, z], [[eaves - 0.3, r * 1.16, r * 1.16], [eaves + 0.3, r, r], [eaves + h * 0.6, r * 0.9, r * 0.9], [eaves + h * 0.62, r * 1.2, r * 1.2], [eaves + h * 0.68, r * 1.05, r * 1.05], [eaves + h * 0.76, r * 0.5, r * 0.5], [top, 0.05, 0.05]], 8, pale, { ...o, capBottom: true });
    beam(out, 'iron', [x, top - 0.2, z], [x, top + 1.3, z], 0.1, 0.1, GOLD);
    beam(out, 'iron', [x, top + 0.9, z], [x + 0.7, top + 0.9, z], 0.05, 0.4, GOLD);
  }
  const pw = Math.min(0.17 * r, 0.24);
  for (let i = 0; i < 8; i += detail > 2 ? 1 : 2) {
    const a = (i / 8) * 2 * Math.PI;
    const F = facing([x, z], [Math.cos(a), Math.sin(a)]);
    flat(out, 'glass', F, -pw, pw, eaves + h * 0.14, eaves + h * 0.33, r * 0.95 + 0.02, LOUVRE);
    flat(out, 'glass', F, -pw, pw, eaves + h * 0.37, eaves + h * 0.57, r * 0.93 + 0.02, LOUVRE);
    if (detail < 3) continue;
    const b = a + Math.PI / 8;
    lathe(out, 'trim', [x + r * 1.1 * Math.cos(b), z + r * 1.1 * Math.sin(b)], [[eaves + h * 0.6, 0.12, 0.12], [eaves + h * 0.72, 0, 0]], 3, pale);
  }
}

/** A square tower of the river front with octagonal corner turrets and a steep iron-crested roof. */
function squareTower(out, [x0, z0, x1, z1], t, sides, detail, { from = -1.2, front: main = 'e' } = {}) {
  const { parapet, roof, top } = t;
  mass(out, rect(x0, z0, x1, z1), from, parapet[0] + 0.4);
  const all = { n: [north(z0), -x1, -x0], s: [south(z1), x0, x1], e: [east(x1), -z1, -z0], w: [west(x0), z0, z1] };
  for (const [key, [F, a, b]] of Object.entries(all)) {
    const m = (a + b) / 2;
    const low = sides[key] ?? 24; // the height at which this face clears its neighbours
    flat(out, 'trim', F, a, b, parapet[0], parapet[1], 0.2, PALE);
    if (detail > 1) {
      quad4(out, 'trim', F.P(b, parapet[0], -0.15), F.P(a, parapet[0], -0.15), F.P(a, parapet[1], -0.15), F.P(b, parapet[1], -0.15), PALE);
      for (const y of t.strings) if (y > low) flat(out, 'trim', F, a, b, y - 0.22, y + 0.22, 0.16, PALE);
      for (const e of [-1, 1]) tri(out, 'trim', F.P(m + e * 1.6 - 0.8, parapet[1], 0.22), F.P(m + e * 1.6 + 0.8, parapet[1], 0.22), F.P(m + e * 1.6, parapet[1] + 1.4, 0.22), PALE);
    }
    for (const [y, Y, half] of t.wins) if (y > low) {
      const h = key === main || b - a < 9.5 ? half : half * 0.8;
      if (key === main || b - a < 9.5) lights(out, F, m, h, y, Y, 0, detail, 5);
      else for (const e of [-1, 1]) lights(out, F, m + e * (b - a) * 0.21, h * 0.8, y, Y, 0, detail, 3);
    }
    const [y, Y] = t.high;
    if (y > low) {
      const o = arch({ u: m, half: 1.5, low: y, spring: Y - 1.6, rise: 1.6 }, detail > 2 ? 3 : 1);
      pane(out, 'glass', F, o, 0.06, GLASS);
      if (detail > 1) {
        for (const e of detail > 2 ? [-0.5, 0.5] : [0]) flat(out, 'trim', F, m + e - 0.08, m + e + 0.08, y, Y - 0.6, 0.15, PALE);
        flat(out, 'trim', F, m - 2, m + 2, y - 1, y, 0.45, PALE);
        quad4(out, 'trim', F.P(m - 2, y, 0.45), F.P(m + 2, y, 0.45), F.P(m + 2, y, 0), F.P(m - 2, y, 0), PALE);
      }
      if (detail > 2) {
        for (let i = 0; i + 1 < o.length; i++) strip(out, 'trim', F, o[i], o[i + 1], 0.17, 0.26, PALE);
        flat(out, 'trim', F, m - 1.5, m + 1.5, (y + Y) / 2 - 0.4, (y + Y) / 2 - 0.2, 0.14, PALE);
        for (const e of [-2.05, 2.05]) flat(out, 'stone', F, m + e - 0.18, m + e + 0.18, y, Y - 0.6, 0.07, PANEL);
      }
    }
    if (detail > 2 && low < 0) {
      for (const e of [-0.9, 0.9]) flat(out, 'glass', F, m + e - 0.45, m + e + 0.45, 1.2, 2.7, 0.07, DARK);
      flat(out, 'trim', F, m - 1.9, m + 1.9, 9.9, 11.1, 0.07, PANEL);
      for (const e of [-1.2, 0, 1.2]) disc(out, 'trim', F, m + e, 10.5, 0.5, 0.15, 6, PALE);
      for (let k = 0; k < 8; k++) {
        const u = a + 1.5 + ((b - a - 3) * (k + 0.5)) / 8;
        flat(out, 'glass', F, u - 0.13, u + 0.13, parapet[0] + 0.4, parapet[1] - 0.4, 0.27, PANEL);
      }
    }
  }
  // Truncated pyramid of iron tiles with its cresting.
  const [cx, cz, hx, hz] = [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 - 0.9, (z1 - z0) / 2 - 0.9];
  const lo = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]],
    hi = lo.map(([x, z]) => [x * 0.62, z * 0.52]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      at = ([x, z], y) => [cx + x, y, cz + z];
    quad4(out, 'lead', at(lo[j], parapet[0] + 0.3), at(lo[i], parapet[0] + 0.3), at(hi[i], roof), at(hi[j], roof), LEAD_DARK);
    if (detail > 2) {
      const n = 6;
      for (let k = 0; k < n; k++) {
        const p = (f) => [hi[i][0] + (hi[j][0] - hi[i][0]) * f, hi[i][1] + (hi[j][1] - hi[i][1]) * f];
        const [a, b, m] = [p(k / n), p((k + 1) / n), p((k + 0.5) / n)];
        tri(out, 'iron', at(b, roof), at(a, roof), at(m, roof + 0.9), IRON);
        tri(out, 'iron', at(a, roof), at(b, roof), at(m, roof + 0.9), IRON);
      }
    }
  }
  quad4(out, 'lead', ...hi.slice().reverse().map(([x, z]) => [cx + x, roof, cz + z]), LEAD_DARK);
  if (detail > 1) for (const [dx, dz] of [[hx * 0.8, 0], [-hx * 0.8, 0], [0, hz * 0.8], [0, -hz * 0.8]]) lathe(out, 'trim', [cx + dx, cz + dz], [[parapet[1], 0.7, 0.7], [roof - 0.8, 0.6, 0.6], [roof + 1.6, 0, 0]], 4, PALE);
  for (const x of [x0, x1]) for (const z of [z0, z1]) turret(out, [x, z], 1.15, from, parapet[1], top, detail);
}
const PAVILION = { parapet: [25.7, 27.8], roof: 32.4, top: 37.8, strings: [4.5, 9.6, 11.4, 17.2, 19.8, 25.4], wins: [[5, 9.2, 1.7], [11.8, 16.5, 1.7], [17.7, 19.3, 1.7]], high: [21, 25] };
const CENTRE = { parapet: [28.6, 30.7], roof: 35.6, top: 41.6, strings: [4.5, 9.6, 11.4, 17.2, 20.1, 28.2], wins: [[5, 9.2, 1.6], [11.8, 16.5, 1.6], [17.8, 19.5, 1.6]], high: [22, 27.2] };

/** Pugin and Reid's Central Tower: octagon, flying pinnacles, open lantern, stone spire. */
function centralTower(out, detail) {
  const c = [-12.4, 25.5];
  const n = 8,
    o = { rotation: Math.PI / 8 },
    k = 1 / Math.cos(Math.PI / 8); // apothem to corner
  mass(out, Array.from({ length: 8 }, (_, i) => [c[0] + 11.2 * k * Math.cos((i / 4) * Math.PI + Math.PI / 8), c[1] + 11.2 * k * Math.sin((i / 4) * Math.PI + Math.PI / 8)]), 8, 24.5, { top: LEAD });
  lathe(out, 'stone', c, [[24.5, 10.6 * k, 10.6 * k], [27, 9.4 * k, 9.4 * k], [37.5, 6.7 * k, 6.7 * k], [56, 6.4 * k, 6.4 * k]], n, STONE, { ...o, capTop: false });
  lathe(out, 'trim', c, detail > 1 ? [[55.4, 6.9 * k, 6.9 * k], [57.6, 6.9 * k, 6.9 * k], [57.6, 6 * k, 6 * k], [63, 3.9 * k, 3.9 * k]] : [[56, 6.8 * k, 6.8 * k], [63, 3.9 * k, 3.9 * k]], n, PALE, { ...o, capTop: false, capBottom: true });
  lathe(out, 'stone', c, [[63, 3.6 * k, 3.6 * k], [71, 3.4 * k, 3.4 * k]], n, STONE, { ...o, capTop: false });
  lathe(out, 'trim', c, detail > 1 ? [[70.4, 3.8 * k, 3.8 * k], [72, 3.8 * k, 3.8 * k], [72, 2.5 * k, 2.5 * k], [75.4, 2 * k, 2 * k], [75.6, 2.4 * k, 2.4 * k], [76.4, 1.7 * k, 1.7 * k], [83, 0.95 * k, 0.95 * k], [83.2, 1.15 * k, 1.15 * k], [83.6, 0.9 * k, 0.9 * k], [91, 0.08, 0.08]] : [[71, 3.7 * k, 3.7 * k], [75, 2 * k, 2 * k], [91.4, 0, 0]], detail > 1 ? 8 : 6, PALE, { ...o, capBottom: true });
  if (detail > 1) {
    beam(out, 'iron', [c[0], 90.8, c[1]], [c[0], 93.6, c[1]], 0.18, 0.18, GOLD);
    lathe(out, 'iron', c, [[91.4, 0.05, 0.05], [91.9, 0.45, 0.45], [92.4, 0.05, 0.05]], 6, GOLD);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      F = facing(c, [Math.cos(a), Math.sin(a)]);
    const lancet = (u, half, y, Y, d) => {
      const p = arch({ u, half, low: y, spring: Y - half * 1.5, rise: half * 1.5 }, detail > 2 ? 3 : 1);
      pane(out, 'glass', F, p, d, GLASS);
      if (detail > 2) for (let j = 0; j + 1 < p.length; j++) strip(out, 'trim', F, p[j], p[j + 1], d + 0.12, 0.2, PALE);
    };
    if (detail === 1) {
      flat(out, 'glass', F, -1.9, 1.9, 40.5, 54.4, 6.85, GLASS);
      flat(out, 'glass', F, -1, 1, 64, 69.6, 3.75, DARK);
    } else {
      // The two tall windows of each face, tied across by three transoms.
      const tilt = (y) => 6.7 - ((y - 37.5) / 18.5) * 0.3;
      for (const e of [-1.12, 1.12]) lancet(e, 0.85, 40.5, 54.6, tilt(40.5) + 0.05);
      for (const y of detail > 2 ? [43.6, 47, 50.4] : [47]) flat(out, 'trim', F, -2, 2, y - 0.16, y + 0.16, tilt(40.5) + 0.2, PALE);
      if (detail > 2) for (const e of [-1.12, 1.12]) flat(out, 'trim', F, e - 0.07, e + 0.07, 40.5, 53.6, tilt(40.5) + 0.18, PALE);
      flat(out, 'trim', F, -2.4, 2.4, 38.7, 40.3, tilt(38) + 0.12, PALE);
      for (const e of [-0.72, 0.72]) {
        lancet(e, 0.48, 63.8, 69.8, 3.66);
        if (detail > 2) flat(out, 'trim', F, e - 0.5, e + 0.5, 66.3, 66.6, 3.8, PALE);
      }
      if (detail > 2) {
        for (let j = 0; j < 5; j++) {
          const u = -2.3 + j * 1.15;
          flat(out, 'glass', F, u - 0.16, u + 0.16, 56, 57.2, 6.96, PANEL);
          tri(out, 'trim', F.P(u - 0.4, 57.6, 6.9), F.P(u + 0.4, 57.6, 6.9), F.P(u, 58.6, 6.9), PALE);
        }
        // Lucarne on the stone roof.
        tri(out, 'trim', F.P(-0.5, 60.6, 5.6), F.P(0.5, 60.6, 5.6), F.P(0, 62.6, 5.4), PALE);
        flat(out, 'glass', F, -0.28, 0.28, 60, 61.2, 5.66, DARK);
        for (let j = 0; j < 3; j++) lathe(out, 'trim', F.P(0, 0, 1.45 - j * 0.28).filter((_, q) => q !== 1), [[77.5 + j * 1.8, 0.05, 0.05], [77.9 + j * 1.8, 0.2, 0.2], [78.3 + j * 1.8, 0.05, 0.05]], 3, PALE);
      }
    }
    // Corner buttress rising to a pinnacle, tied back by a flyer; a smaller ring round the lantern.
    const b = a + Math.PI / 8,
      N = facing(c, [Math.cos(b), Math.sin(b)]);
    const post = (r, half, y0, y1, top) => {
      const [x, , z] = N.P(0, 0, r);
      lathe(out, 'trim', [x, z], [[y0, half, half], [y1, half * 0.9, half * 0.9], ...(detail > 2 ? [[y1, half * 1.3, half * 1.3]] : []), [top, 0, 0]], 4, PALE, { rotation: b + Math.PI / 4 });
    };
    post(8.6, detail === 1 ? 0.9 : 0.75, 30, 58.4, 62.4);
    if (detail > 1) {
      flyer(out, 'trim', N, { a: 7.1, b: 8.4, ya: 53, yb: 51.4, thick: 0.6, belly: 0.4, t: 0.22 }, 2, STONE, PALE);
      flyer(out, 'trim', N, { a: 7.2, b: 8.4, ya: 45.4, yb: 43.8, thick: 0.6, belly: 0.4, t: 0.22 }, 2, STONE, PALE);
      quad4(out, 'stone', N.P(0.5, 26, 10.6), N.P(0.5, 26, 7), N.P(0.5, 41, 7), N.P(0.5, 41, 8.4), STONE);
      quad4(out, 'stone', N.P(-0.5, 26, 7), N.P(-0.5, 26, 10.6), N.P(-0.5, 41, 8.4), N.P(-0.5, 41, 7), STONE);
      quad4(out, 'trim', N.P(-0.5, 26, 10.6), N.P(0.5, 26, 10.6), N.P(0.5, 41, 8.4), N.P(-0.5, 41, 8.4), PALE);
      post(4.95, 0.4, 61, 70.6, 73.8);
      flyer(out, 'trim', N, { a: 3.6, b: 4.8, ya: 68.6, yb: 67.8, thick: 0.4, belly: 0.2, t: 0.15 }, 1, STONE, PALE);
    }
  }
}

/** A ventilating tower: stone shaft (or none), louvred iron lantern with corner pinnacles, stepped spirelet. */
function vent(out, [x, z], half, y0, stone, metal, top, detail, color = IRON) {
  if (stone > y0) {
    mass(out, rect(x - half - 0.4, z - half - 0.4, x + half + 0.4, z + half + 0.4), y0, stone, { top: LEAD_DARK });
    if (detail > 1) for (const F of [north(z - half - 0.4), south(z + half + 0.4), west(x - half - 0.4), east(x + half + 0.4)]) {
      const m = F.normal[0] ? (F.normal[0] < 0 ? z : -z) : F.normal[1] < 0 ? -x : x;
      for (const e of [-0.9, 0.9]) flat(out, 'glass', F, m + e - 0.5, m + e + 0.5, stone - 6.5, stone - 1.8, 0.06, DARK);
      battlement(out, 'trim', F, m - half - 0.4, m + half + 0.4, stone - 0.6, stone + 1, 0.2, Math.min(detail, 2), PALE, 1);
    }
  }
  const base = Math.max(stone, y0),
    h = metal - base;
  const o = { rotation: Math.PI / 4 },
    q = Math.SQRT2;
  if (detail === 1) return lathe(out, 'iron', [x, z], [[base, half * q, half * q], [metal, half * q, half * q], [metal + (top - metal) * 0.35, half * 0.55 * q, half * 0.55 * q], [top, 0, 0]], 4, color, o);
  lathe(out, 'iron', [x, z], [[base, half * q, half * q], [base + h * 0.3, half * q, half * q], [base + h * 0.3, half * 0.86 * q, half * 0.86 * q], [metal, half * 0.86 * q, half * 0.86 * q], [metal, half * 1.04 * q, half * 1.04 * q], [metal + (top - metal) * 0.25, half * 0.55 * q, half * 0.55 * q], [metal + (top - metal) * 0.58, half * 0.45 * q, half * 0.45 * q], [metal + (top - metal) * 0.6, half * 0.58 * q, half * 0.58 * q], [metal + (top - metal) * 0.72, half * 0.2 * q, half * 0.2 * q], [top, 0, 0]], 4, color, o);
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) lathe(out, 'iron', [x + dx * half, z + dz * half], [[base, 0.32, 0.32], [metal + 0.6, 0.3, 0.3], [metal + 3, 0, 0]], 4, color);
  for (const F of [facing([x, z - half * 0.86], [0, -1]), facing([x, z + half * 0.86], [0, 1]), facing([x - half * 0.86, z], [-1, 0]), facing([x + half * 0.86, z], [1, 0])]) {
    for (const e of detail > 2 ? [-0.55, 0, 0.55] : [0]) {
      const w = detail > 2 ? 0.2 : 0.6;
      flat(out, 'glass', F, half * e - half * w, half * e + half * w, base + h * 0.36, metal - 0.5, 0.06, rgb('23282a'));
    }
    if (detail > 2) for (const e of [-0.28, 0.28]) flat(out, 'iron', F, half * e - 0.08, half * e + 0.08, base + h * 0.3, metal, 0.16, color);
  }
}

// ------------------------------------------------------------------------------------ river front

function riverFront(out, detail) {
  const E = (x) => east(x);
  // The two-storey wings: steep front slope with its lucarnes, flat leads behind.
  for (const [z0, z1] of [[-79.4, -14], [65, 130]]) {
    mass(out, rect(24, z0, 34.2, z1), -1.2, 17.6);
    mass(out, rect(19.5, z0, 29.2, z1), -1.2, 23.3, { top: DECK });
    quad4(out, 'lead', [34.1, 17.5, z1], [34.1, 17.5, z0], [29.2, 24, z0], [29.2, 24, z1], LEAD);
    quad4(out, 'lead', [29.2, 24, z1], [29.2, 24, z0], [28, 23.3, z0], [28, 23.3, z1], LEAD_DARK);
    front(out, E(34.2), -z1 + 0.6, -z0 - 0.6, 12, WING, detail, { ends: [0, 0] });
    if (detail > 1)
      for (let i = 0; i < 12; i++) {
        const z = z0 + 0.6 + ((z1 - z0 - 1.2) / 12) * (i + 0.5);
        lucarne(out, [32.1, 20.2, z], [1, 0], detail);
      }
    court(out, west(19.5), z0 + 22, z1 - 2, 9, [[12, 14.4], [16, 18], [19.4, 21.4]], detail);
  }
  // The three-storey middle.
  mass(out, rect(24.7, -6, 34.9, 57), -1.2, 20.5);
  quad4(out, 'lead', [34.8, 20.4, 57], [34.8, 20.4, -6], [29.8, 27.8, -6], [29.8, 27.8, 57], LEAD);
  quad4(out, 'lead', [24.7, 20.4, -6], [24.7, 20.4, 57], [29.8, 27.8, 57], [29.8, 27.8, -6], LEAD_DARK);
  front(out, E(34.9), -56.4, 5.5, 11, MID, detail, { ends: [0, 0] });
  if (detail > 1) for (let i = 0; i < 11; i++) lucarne(out, [32.8, 23.4, -5.5 + (61.9 / 11) * (i + 0.5)], [1, 0], detail);
  if (detail > 1) flat(out, 'iron', E(29.8), -57, 6, 27.7, 28.4, 0, IRON);
  squareTower(out, [24.4, -14.4, 35.6, -5.6], CENTRE, { e: -1, n: 24.5, s: 21, w: 24 }, detail);
  squareTower(out, [24.4, 56.6, 35.6, 65.4], CENTRE, { e: -1, n: 21, s: 24.5, w: 24 }, detail);
  // End pavilions standing in the river: two towers and a curtain of three bays.
  for (const [z0, z1, z2, z3, out0, out1] of [[-108.3, -99.2, -87.6, -79.2, 'n', 's'], [129.6, 138.2, 149.7, 158.4, 'n', 's']]) {
    squareTower(out, [34.4, z0, 45.4, z1], PAVILION, { e: -1, [out0]: z0 < 0 ? -1 : -1, s: 21, w: 24 }, detail, { from: -7 });
    squareTower(out, [34.4, z2, 45.4, z3], PAVILION, { e: -1, [out1]: -1, n: 21, w: 24 }, detail, { from: -7 });
    mass(out, rect(35, z1, 44.4, z2), -7, 19.8);
    quad4(out, 'lead', [44.2, 19.6, z2], [44.2, 19.6, z1], [40.2, 25.8, z1], [40.2, 25.8, z2], LEAD_DARK);
    quad4(out, 'lead', [40.2, 25.8, z2], [40.2, 25.8, z1], [35, 23.4, z1], [35, 23.4, z2], LEAD_DARK);
    front(out, E(44.4), -z2 + 0.9, -z1 - 0.9, 3, CURTAIN, detail, { ends: [0, 0], half: 1, from: -7 });
    // Batter of the river wall.
    if (detail > 1) fbox(out, 'trim', E(45.4), -z3 - 1.4, -z0 + 1.4, -7, -0.6, -1.4, 0.35, PLINTH);
  }
  mass(out, rect(19, -99.2, 35.5, -78.8), -1.2, 23, { top: DECK });
  mass(out, rect(20.4, 129.4, 35.5, 150.5), -1.2, 23, { top: DECK });
  terrace(out, detail);
}

/** A small iron-tiled dormer. */
function lucarne(out, [x, y, z], [nx, nz], detail) {
  const F = facing([x, z], [nx, nz]);
  if (detail < 3) return tri(out, 'iron', F.P(-0.5, y, 0.75), F.P(0.5, y, 0.75), F.P(0, y + 1.7, 0.3), LEAD_DARK);
  tri(out, 'iron', F.P(-0.5, y, 0.75), F.P(0.5, y, 0.75), F.P(0, y + 1.5, 0.75), LEAD_DARK);
  tri(out, 'iron', F.P(0.5, y, 0.75), F.P(0.3, y + 0.8, -0.9), F.P(0, y + 1.5, 0.75), LEAD_DARK);
  tri(out, 'iron', F.P(-0.3, y + 0.8, -0.9), F.P(-0.5, y, 0.75), F.P(0, y + 1.5, 0.75), LEAD_DARK);
  tri(out, 'glass', F.P(-0.26, y + 0.12, 0.82), F.P(0.26, y + 0.12, 0.82), F.P(0, y + 0.95, 0.82), DARK);
}

/** The terrace over the Thames with its granite river wall, lamps and the two marquees. */
function terrace(out, detail) {
  const [z0, z1] = [-79.2, 129.6];
  box(out, 'trim', [34, -7, z0], [46.2, 0.35, z1], PLINTH);
  fbox(out, 'trim', east(46.4), -z1, -z0, 0.2, 1.35, -0.5, 0, PALE);
  if (detail > 1) flat(out, 'trim', east(46.4), -z1, -z0, -0.5, -0.1, 0.15, PALE);
  if (detail > 1)
    for (let i = 0; i <= 16; i++) {
      const z = z0 + 1 + ((z1 - z0 - 2) * i) / 16;
      box(out, 'trim', [45.7, -7, z - 0.45], [46.8, 1.7, z + 0.45], PALE);
      if (detail < 3) continue;
      beam(out, 'iron', [46.2, 1.6, z], [46.2, 4.2, z], 0.12, 0.12, IRON);
      lathe(out, 'canvas', [46.2, z], [[4.1, 0.08, 0.08], [4.4, 0.24, 0.24], [4.8, 0.1, 0.1]], 5, rgb('e8e2cf'));
    }
  const tent = (a, b, color) => {
    const n = pick(detail, 1, 1, 3, 8),
      x0 = 36,
      x1 = 43.4;
    const y = [2.7, 4.1, 4.3, 3.9, 2.7],
      x = [x0, x0 + 1.4, (x0 + x1) / 2, x1 - 1.4, x1];
    const p = detail > 1 ? [0, 1, 2, 3, 4] : [0, 2, 4];
    for (let i = 0; i < n; i++) {
      const [z, Z] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      for (let k = 0; k + 1 < p.length; k++) {
        const [q, r] = [p[k], p[k + 1]];
        quad4(out, 'canvas', [x[r], y[r], Z], [x[r], y[r], z], [x[q], y[q], z], [x[q], y[q], Z], detail > 2 && i % 2 ? color.pale : color.main);
      }
    }
    flat(out, 'glass', east(x1), -b, -a, 0.35, 2.7, 0, rgb('8b9391'));
    for (const [F, u0, u1] of [[north(a), -x1, -x0], [south(b), x0, x1]]) flat(out, 'canvas', F, u0, u1, 0.35, 2.7, 0, rgb('d9d4c8'));
    if (detail < 2) return;
    for (const [F, s] of [[north(a), -1], [south(b), 1]]) {
      const q = x.map((v, i) => F.P(s * v, y[i], 0));
      for (let i = 1; i + 1 < q.length; i++) s > 0 ? tri(out, 'canvas', q[0], q[i], q[i + 1], color.pale) : tri(out, 'canvas', q[0], q[i], q[i + 1], color.pale);
    }
    for (let i = 0; i <= n * 2 && detail > 2; i++) {
      const z = a + ((b - a) * i) / (n * 2);
      flat(out, 'canvas', east(x1), -z - 0.09, -z + 0.09, 0.35, 2.7, 0.08, rgb('ece8dc'));
    }
  };
  tent(64, 125, { main: rgb('d49a93'), pale: rgb('e3c0b8') });
  tent(12, 60, { main: rgb('b7c3ae'), pale: rgb('d3d9ca') });
}

// ------------------------------------------------------------------------------------ outer ranges

function outerRanges(out, detail) {
  // North front to Bridge Street, and the range along New Palace Yard with its cloister.
  mass(out, rect(-25.6, -107.9, 34, -98.4), -1.2, 17.6);
  pitch(out, [-20.6, -103.2], [34.5, -103.2], [4.7, 4.7], 17.5, 23.8, LEAD, { gables: [false, false] });
  front(out, north(-107.9), -33, 14.6, 9, WING, detail, { ends: [0, 1] });
  court(out, south(-98.4), -9, 18, 6, [[5, 8.4], [10.4, 13.6], [15, 16.8]], detail);
  mass(out, rect(-25.6, -114.2, -10.8, -61.6), -1.2, 17.6);
  pitch(out, [-18.4, -114.2], [-18.4, -61], [7.6, 7.2], 17.5, 23.8, LEAD);
  front(out, west(-25.6), -113.4, -63.2, 11, CLOISTERED, detail, { ends: [0, 0], half: 1.05 });
  front(out, north(-114.2), 11, 25.4, 1, { ...CLOISTERED, base: undefined }, Math.min(detail, 1), { ends: [0, 0], noPin: true });
  court(out, east(-10.8), 66, 96, 6, [[5, 8.4], [10.4, 13.6], [15, 16.8]], detail);
  cloister(out, detail);
  // South front to Victoria Tower Gardens.
  mass(out, rect(-30.6, 142.8, -6, 157.9), -1.2, 17.6);
  mass(out, rect(-7, 149.9, 35, 157.9), -1.2, 17.6);
  pitch(out, [-30.6, 153.9], [35, 153.9], [4, 4], 17.5, 23.8, LEAD, { gables: [true, false] });
  mass(out, rect(-30, 143, -7.4, 152), 10, 21.5, { top: DECK });
  front(out, south(157.9), -28.2, 34, 12, WING, detail, { ends: [0, 0] });
  court(out, north(149.9), -20, 1.5, 4, [[5, 8.4], [10.4, 13.6], [15, 16.8]], detail);
  if (detail > 1) {
    for (let i = 0; i < 12; i++) lucarne(out, [-28.2 + (62.2 / 12) * (i + 0.5), 20, 155.9], [0, 1], detail);
    for (let i = 0; i < 9; i++) lucarne(out, [-14.6 + (47.6 / 9) * (i + 0.5), 20, -105.9], [0, -1], detail);
  }
  // The pale stair drum in the south court.
  lathe(out, 'stone', [-4.2, 144], [[-1.2, 2.9, 2.9], [27, 2.9, 2.9], [27, 3.2, 3.2], [28.2, 3.2, 3.2], [28.2, 2.6, 2.6], [29.4, 2.4, 2.4]], detail > 1 ? 10 : 5, PALE);
  // Old Palace Yard front.
  mass(out, rect(-50.6, 33, -41.6, 138), -1.2, 18.5);
  pitch(out, [-46.1, 32], [-46.1, 138], [4.5, 4.5], 18.4, 24.4, LEAD);
  front(out, west(-50.6), 34, 80.9, 9, YARD, detail, { ends: [1, 0], oriels: true, half: 1.15 });
  front(out, west(-50.6), 88.7, 136.2, 9, YARD, detail, { ends: [0, 0], oriels: true, half: 1.15 });
  court(out, east(-41.6), -130, -72, 10, [[16, 17.8]], detail);
  if (detail > 1) for (const [a, b] of [[34, 80.9], [88.7, 136.2]]) for (let i = 0; i < 9; i++) lucarne(out, [-48.2, 20.6, a + ((b - a) / 9) * (i + 0.5)], [-1, 0], detail);
  clockGable(out, detail);
}

function cloister(out, detail) {
  const x0 = -32.6,
    x1 = -25.6;
  // The arcade runs on past Elizabeth Tower as the porch to Bridge Street.
  mass(out, rect(x0, -114, x1, -62.6), -1.2, 5.7, { top: LEAD });
  mass(out, [[-34.2, -132.4], [-28.4, -132.4], [-28.4, -114], [-34.2, -114]], -1.2, 5.9, { top: LEAD });
  const F = west(x0);
  const n = 11,
    w = 4.68;
  for (let i = 0; i < n; i++) {
    const u = -113.9 + w * (i + 0.5);
    const o = arch({ u, half: 1.55, low: 0, spring: 2.6, rise: 1.7 }, pick(detail, 1, 1, 1, 3));
    pane(out, 'glass', F, o, 0.07, DARK);
    if (detail < 2) continue;
    if (detail > 2) {
      for (let k = 0; k + 1 < o.length; k++) strip(out, 'trim', F, o[k], o[k + 1], 0.2, 0.24, PALE);
      for (const e of [-0.52, 0.52]) flat(out, 'trim', F, u + e - 0.07, u + e + 0.07, 0, 3.9, 0.16, PALE);
      flat(out, 'trim', F, u - w / 2, u + w / 2, 4.9, 5.1, 0.12, PALE);
    }
    const [x, , z] = F.P(u - w / 2, 0, 0.6);
    box(out, 'stone', [x0 - 1.1, -1.2, z - 0.45], [x0, 5.2, z + 0.45], STONE);
    lathe(out, 'trim', [x, z], [[5, 0.55, 0.55], [6.6, 0.5, 0.5], [8.6, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  }
  battlement(out, 'trim', F, -114, -62.6, 5.5, 6.7, 0.2, Math.min(detail, 2), PALE, 1.2);
  const G = west(-34.2);
  battlement(out, 'trim', G, -132.4, -114, 5.7, 6.9, 0.2, Math.min(detail, 2), PALE, 1.2);
  battlement(out, 'trim', north(-132.4), 28.4, 34.2, 5.7, 6.9, 0.2, Math.min(detail, 2), PALE, 1.2);
  if (detail > 1) {
    for (const u of [-129.6, -125, -120.6, -116.4]) pane(out, 'glass', G, arch({ u, half: 1.4, low: 0, spring: 2.6, rise: 1.6 }, detail > 2 ? 3 : 1), 0.07, DARK);
    pane(out, 'glass', north(-132.4), arch({ u: 31.3, half: 1.6, low: 0, spring: 2.6, rise: 1.7 }, detail > 2 ? 3 : 1), 0.07, DARK);
    for (const z of [-132.2, -127.4, -122.8, -118.4]) lathe(out, 'trim', [-34.3, z], [[-1.2, 0.7, 0.7], [7.2, 0.6, 0.6], [9.4, 0, 0]], detail > 2 ? 6 : 4, PALE);
  }
}

/** The clock gable and porte-cochère in the middle of the Old Palace Yard front. */
function clockGable(out, detail) {
  const [z0, z1, x0] = [80.8, 88.8, -51.6];
  const F = west(x0),
    m = (z0 + z1) / 2;
  mass(out, rect(x0, z0, -41.4, z1), -1.2, 23);
  pitch(out, [x0 + 0.5, m], [-41.4, m], [3.8, 3.8], 23, 29.6, LEAD);
  for (const [y, Y] of [...YARD.wins]) for (const e of [-1, 1]) lights(out, F, m + e * 1.35, 0.85, y, Y, 0, detail, 3);
  flat(out, 'trim', F, z0, z1, 22.4, 24, 0.2, PALE);
  tri(out, 'stone', F.P(z0 + 0.6, 24, 0.05), F.P(z1 - 0.6, 24, 0.05), F.P(m, 30.4, 0.05), STONE);
  if (detail > 1) {
    for (const y of YARD.strings) flat(out, 'trim', F, z0, z1, y - 0.2, y + 0.2, 0.15, PALE);
    for (const e of [-1, 1]) beam(out, 'trim', F.P(m + e * 3.5, 24, 0), F.P(m, 30.6, 0), 0.5, 0.4, PALE);
    flat(out, 'trim', F, m - 1.2, m + 1.2, 19, 21.6, 0.25, PALE);
    disc(out, 'canvas', F, m, 20.4, 0.95, 0.32, detail > 2 ? 16 : 8, rgb('ece8da'));
    ringOf(out, 'iron', F, m, 20.4, 1, 0.36, detail > 2 ? 16 : 8, 0.18, rgb('2c3440'));
    if (detail > 2) {
      strip(out, 'iron', F, [m, 20.4], [m + 0.35, 20.95], 0.38, 0.09, IRON);
      strip(out, 'iron', F, [m, 20.4], [m - 0.1, 21.15], 0.39, 0.07, IRON);
      lights(out, F, m, 0.7, 25, 27.6, 0.05, 3, 2);
      beam(out, 'trim', F.P(m, 30.4, 0), F.P(m, 33, 0), 0.24, 0.24, PALE);
    }
  }
  for (const z of [z0, z1]) for (const x of [x0, -42]) turret(out, [x, z], 0.85, x < -50 ? -1.2 : 18, 24, 31.8, detail);
  // Porch: three arches to the front, one to each side.
  const [p0, p1, q] = [79.9, 89.7, -55.7];
  mass(out, rect(q, p0, -50.6, p1), 4.2, 5.6, { top: LEAD });
  const P = west(q);
  if (detail === 1) {
    mass(out, rect(q + 0.2, p0 + 0.2, -50.6, p1 - 0.2), -1.2, 4.4);
    for (let i = 0; i < 3; i++) flat(out, 'glass', P, p0 + 1 + i * 3, p0 + 2.9 + i * 3, 0, 3.8, 0.1, DARK);
    return;
  }
  battlement(out, 'trim', P, p0, p1, 5.4, 6.8, 0.15, Math.min(detail, 2), PALE, 0.9);
  for (let i = 0; i < 4; i++) {
    const z = p0 + 0.6 + ((p1 - p0 - 1.2) * i) / 3;
    box(out, 'stone', [q, -1.2, z - 0.6], [q + 1.3, 4.3, z + 0.6], STONE);
    if (detail > 1) lathe(out, 'trim', [q + 0.3, z], [[4.2, 0.7, 0.7], [7, 0.55, 0.55], [9.2, 0, 0]], 4, PALE);
  }
  for (let i = 0; i < 3 && detail > 1; i++) {
    const w = (p1 - p0 - 1.2) / 3,
      u = p0 + 0.6 + w * (i + 0.5),
      o = arch({ u, half: w / 2 - 0.6, low: 2.6, spring: 2.7, rise: 1.4 }, detail > 2 ? 4 : 2);
    for (let k = 1; k + 2 < o.length; k++) quad4(out, 'trim', P.P(...o[k], 0.02), P.P(...o[k + 1], 0.02), P.P(o[k + 1][0], 4.3, 0.02), P.P(o[k][0], 4.3, 0.02), STONE);
  }
}

// ------------------------------------------------------------------------------------ St Stephen's and Westminster Hall

function stStephens(out, detail) {
  // Axis from the porch on St Margaret Street to the Central Tower.
  const a = [-82.9, 22.4],
    b = [-22, 25.6];
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const w = 5.9;
  const at = (u, d) => { const p = F.P(u, 0, d); return [p[0], p[2]]; };
  mass(out, [at(0, -w), at(L, -w), at(L, w), at(0, w)], -1.2, 21.5);
  pitch(out, at(0, 0), at(L, 0), [w, w], 21.4, 27.8, LEAD);
  const N = facade(at(L, -w), [a[0] - b[0], a[1] - b[1]]), // to the north, u from the east end
    S = facade(at(0, w), [b[0] - a[0], b[1] - a[1]]);
  const W = facade(at(0, -w), [b[1] - a[1] ? -F.along[1] : 0, F.along[0]]);
  const parapet = (P, u0, u1) => battlement(out, 'trim', P, u0, u1, 21.2, 23, 0.25, detail, PALE, 1.5);
  parapet(N, 0, L);
  parapet(S, 0, L);
  // Five tall windows a side in the hall proper, between buttresses with flying pinnacles.
  for (const [P, u0, u1, n] of [[S, 31, 57, 5], [N, L - 57, L - 30, 5]]) {
    const step = (u1 - u0) / n;
    for (let i = 0; i <= n; i++) {
      const u = u0 + step * i;
      if (i < n) traceried(out, P, u + step / 2, { low: 8.5, half: 1.6, spring: 15.8, rise: 2.7 }, detail, { glass: GLASS, frame: PALE, lights: 4, tiers: 2, eyes: [[0, 0.6, 0.45]], thick: 0.16 });
      const [x, , z] = P.P(u, 0, 0.8);
      if (detail === 1) {
        flat(out, 'trim', P, u - 0.6, u + 0.6, 0, 21, 0.3, PALE);
        lathe(out, 'trim', [x, z], [[20, 1, 1], [26.4, 0, 0]], 3, PALE);
        continue;
      }
      fbox(out, 'stone', P, u - 0.5, u + 0.5, -1.2, 19, 0, 1.4, STONE);
      lathe(out, 'trim', [x, z], [[19, 0.75, 0.75], [23.4, 0.65, 0.65], [26.4, 0, 0]], 4, PALE);
    }
  }
  // Porch block: windows in storeys on its sides, and on the west front the great window of St Stephen's.
  for (const [P, u0, u1] of [[S, 2, 28]]) front(out, P, u0, u1, 4, { ...YARD, parapet: [21.2, 23], pin: [25, 27.6] }, detail, { half: 1.3 });
  traceried(out, W, w, { low: 8.4, half: 3.3, spring: 15.5, rise: 4.6 }, detail, { glass: GLASS, frame: PALE, lights: 6, tiers: 3, eyes: [[0, 0.55, 0.42]], thick: 0.2, proud: 0.4 });
  const door = arch({ u: w, half: 1.8, low: -0.2, spring: 3.2, rise: 2.4 }, detail > 2 ? 4 : 1);
  pane(out, 'glass', W, door, 0.08, DARK);
  if (detail > 1) {
    for (let i = 0; i + 1 < door.length; i++) strip(out, 'trim', W, door[i], door[i + 1], 0.25, 0.4, PALE);
    flat(out, 'trim', W, 0, 2 * w, 7, 7.5, 0.2, PALE);
    flat(out, 'trim', W, 0, 2 * w, 21, 21.5, 0.2, PALE);
    battlement(out, 'trim', W, 1, 2 * w - 1, 21.3, 23, 0.25, detail, PALE, 1.4);
    for (let i = 0; i < 6 && detail > 2; i++) for (const e of [1.4, 2 * w - 1.4]) flat(out, 'trim', W, e - 0.5, e + 0.5, 8.2 + i * 2.1, 9.9 + i * 2.1, 0.08, PANEL);
  }
  for (const d of [-w - 0.2, w + 0.2]) {
    turret(out, at(-0.3, d), 2, -1.2, 27, 40.5, detail);
    turret(out, at(30, d), 1.25, 10, 23, 31, detail);
  }
}

/** Westminster Hall in its own axes: u runs north along the ridge from the south gable. */
function westminsterHall(out, detail) {
  const a = [-66.2, 17.5],
    b = [-62.5, -58.2];
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (u, d) => { const p = F.P(u, 0, d); return [p[0], p[2]]; };
  const w = 11.6;
  mass(out, [at(0, -w), at(L, -w), at(L, w), at(0, w)], -1.2, 13.6, { color: HALL });
  pitch(out, at(0, 0), at(L, 0), [w, w], 13.5, 28, SLATE, { slot: 'slate', wall: HALL });
  if (detail > 1) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const p = F.P(9 + i * 11.4, 20.2, s * 6.2);
    lucarne(out, p, [F.normal[0] * s, F.normal[1] * s], detail);
  }
  // North gable with the great nine-light window over the porch.
  const N = facade(at(L, -w), [F.normal[0], F.normal[1]]);
  const G = facing(at(L + 0.02, 0), F.along);
  traceried(out, G, 0, { low: 7.4, half: 4.4, spring: 13.4, rise: 6.2 }, detail, { glass: GLASS, frame: HALL_PALE, lights: 9, tiers: 2, eyes: [[-0.45, 0.35, 0.42], [0.45, 0.35, 0.42]], thick: 0.2, proud: 0.4 });
  if (detail > 1) for (const e of [-1, 1]) beam(out, 'trim', G.P(e * (w - 1), 14.9, 0), G.P(0, 28.7, 0), 0.8, 0.5, HALL_PALE);
  lathe(out, 'trim', at(L, 0), [[27.6, 1, 1], [32, 0.8, 0.8], [32.2, 1.1, 1.1], [36.5, 0, 0]], detail > 2 ? 8 : 4, HALL_PALE);
  const door = arch({ half: 2.2, low: -0.2, spring: 2.8, rise: 2.4 }, detail > 2 ? 4 : 1);
  const porch = facing(at(L + 2.4, 0), F.along);
  mass(out, [at(L, -5.2), at(L + 2.4, -5.2), at(L + 2.4, 5.2), at(L, 5.2)], -1.2, 6.6, { color: HALL, top: LEAD });
  pane(out, 'glass', porch, door, 0.08, DARK);
  if (detail > 1) {
    battlement(out, 'trim', porch, -5.2, 5.2, 6.4, 7.7, 0.15, detail, HALL_PALE, 1.1);
    for (let i = 0; i + 1 < door.length; i++) strip(out, 'trim', porch, door[i], door[i + 1], 0.2, 0.5, HALL_PALE);
    for (let i = 0; i < 6 && detail > 2; i++) for (const e of [-1, 1]) {
      const u = e * (2.9 + (i % 3) * 0.75);
      flat(out, 'glass', porch, u - 0.24, u + 0.24, i < 3 ? 1 : 3.6, i < 3 ? 2.9 : 5.5, 0.06, PANEL);
    }
  }
  // Its square towers, crenellated.
  for (const [x, z, h] of [[-73.5, -61, 4.2], [-51.6, -60, 4.1]]) {
    mass(out, rect(x - h, z - h - 0.3, x + h, z + h + 0.3), -1.2, 21, { color: HALL });
    for (const [T, u] of [[north(z - h - 0.3), -x], [south(z + h + 0.3), x], [west(x - h), z], [east(x + h), -z]]) {
      battlement(out, 'trim', T, u - h, u + h, 20.8, 22.8, 0.25, detail, HALL_PALE, 1.6);
      if (detail < 2 && T.normal[1] > -0.5) continue;
      for (const [y, Y] of [[8.2, 11], [14.4, 17.6]]) if (T.normal[1] < 0.5) lights(out, T, u, 0.9, y, Y, 0, detail, 2);
      if (detail > 1) for (const y of [6.6, 13]) flat(out, 'trim', T, u - h, u + h, y - 0.18, y + 0.18, 0.14, HALL_PALE);
    }
    for (const [dx, dz] of [[-1, -1], [1, -1]]) if (detail > 1) lathe(out, 'stone', [x + dx * h, z + dz * h - 0.3 * -dz], [[-1.2, 0.9, 0.9], [23.4, 0.8, 0.8]], 6, HALL_PALE);
  }
  // Flying buttresses along St Margaret Street over a low range.
  mass(out, [[-83.4, -48], [-77, -48], [-79, 13.6], [-83.2, 13.6]], -1.2, 6.4, { color: HALL, top: LEAD });
  court(out, west(-83.4), -46, 10, 10, [[1.6, 4.6]], detail, 1.1);
  for (const z of [-43.2, -31.8, -21, -9.7, 2.4, 14.4]) {
    const T = facing([-77.6 - (z + 58) * 0.02 + 1.1, z], [-1, 0.03]);
    fbox(out, 'stone', T, -1, 1, -1.2, 9.6, 6.4, 9.8, HALL);
    quad4(out, 'trim', T.P(-1, 9.6, 9.8), T.P(1, 9.6, 9.8), T.P(1, 11.6, 6.4), T.P(-1, 11.6, 6.4), HALL_PALE);
    for (const e of [-1, 1]) {
      const p = [T.P(e, 9.6, 9.8), T.P(e, 9.6, 6.4), T.P(e, 11.6, 6.4)];
      tri(out, 'stone', ...(e > 0 ? p : p.reverse()), HALL);
    }
    flyer(out, 'trim', T, { a: 1, b: 6.6, ya: 13.4, yb: 9.8, thick: 0.9, belly: 2.2, t: 0.6 }, pick(detail, 1, 1, 2, 4), HALL, HALL_PALE);
    if (detail > 1) traceried(out, facing([-77.8 - (z + 58) * 0.02 + 0.3, z + 5.6], [-1, 0.03]), 0, { low: 8, half: 1.5, spring: 10.8, rise: 1.9 }, detail, { glass: GLASS, frame: HALL_PALE, lights: 2, eyes: [] });
  }
  // The gabled range at the corner of New Palace Yard.
  mass(out, rect(-95.4, -59.6, -76, -48), -1.2, 10, { color: HALL });
  pitch(out, [-95.4, -53.8], [-74.5, -53.8], [5.8, 5.8], 10, 15.4, LEAD, { wall: HALL });
  court(out, north(-59.6), 78.5, 95, 5, [[1.4, 4.2], [6, 8.8]], detail, 1);
  traceried(out, west(-95.4), -53.8, { low: 3, half: 2.2, spring: 7, rise: 2.6 }, detail, { glass: GLASS, frame: HALL_PALE, lights: 4, tiers: 2, eyes: [] });
  if (detail > 1) for (const z of [-59.6, -48]) lathe(out, 'stone', [-95.4, z], [[-1.2, 1.2, 1.2], [13, 1.1, 1.1], [13, 1.35, 1.35], [17.6, 0, 0]], detail > 2 ? 8 : 4, HALL_PALE);
  // Slender ventilating flèche near the south end of the ridge.
  const f = at(9, 0);
  lathe(out, 'iron', f, detail > 1 ? [[26.4, 1.5, 1.5], [31.4, 1.3, 1.3], [31.4, 1.7, 1.7], [34, 0.7, 0.7], [36.4, 0.6, 0.6], [36.4, 0.85, 0.85], [41, 0, 0]] : [[26.4, 1.5, 1.5], [32, 1.3, 1.3], [41, 0, 0]], detail > 1 ? 8 : 4, IRON);
}

// ------------------------------------------------------------------------------------ the inner palace

function inner(out, detail) {
  const corridor = (a, b, h, eave = 22, ridge = 26.6) => {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = (u, d) => { const p = F.P(u, 0, d); return [p[0], p[2]]; };
    mass(out, [at(0, -h), at(L, -h), at(L, h), at(0, h)], -1.2, eave);
    pitch(out, a, b, [h, h], eave, ridge, LEAD_DARK);
    if (detail < 2) return;
    const n = Math.round(L / 5);
    for (const [P, u0] of [[facade(at(0, h), F.along), 0], [facade(at(L, -h), [-F.along[0], -F.along[1]]), 0]]) court(out, P, u0 + 0.5, u0 + L - 0.5, n, [[13, 15.6], [17.4, 20.4]], detail, 0.9);
  };
  // House of Lords, Royal Gallery and their aisles.
  mass(out, rect(-23.6, 69, 2, 113), -1.2, 10);
  mass(out, rect(-19.7, 66, -3.8, 143), -1.2, 17.4);
  pitch(out, [-11.8, 66], [-11.8, 143], [7.9, 8], 17.3, 24.2, LORDS, { slot: 'slate' });
  for (const [P, u0, u1] of [[west(-19.7), 70, 141], [east(-3.8), -141, -70]]) {
    const n = 13,
      w = (u1 - u0) / n;
    for (let i = 0; i < n && detail > 1; i++) {
      traceried(out, P, u0 + w * (i + 0.5), { low: 11.4, half: 1.35, spring: 14.6, rise: 1.7 }, Math.min(detail, 2), { glass: GLASS, frame: PALE, lights: 3, eyes: [] });
      flat(out, 'trim', P, u0 + w * i - 0.35, u0 + w * i + 0.35, 10, 17.4, 0.4, PALE);
    }
  }
  battlement(out, 'trim', west(-19.7), 66, 143, 17.2, 18.6, 0.2, 1, PALE);
  battlement(out, 'trim', east(-3.8), -143, -66, 17.2, 18.6, 0.2, 1, PALE);
  // House of Commons with its flat post-war roof, members' lobby and the lanes beside it.
  mass(out, rect(-25.3, -57.4, 0.2, -16.8), -1.2, 10);
  mass(out, rect(-21, -64, -4, -16.6), -1.2, 26, { slot: 'canvas', top: PALE_ROOF });
  mass(out, rect(-15.8, -56, -9.3, -18), 25, 28, { slot: 'canvas', top: PALE_ROOF, color: PALE });
  court(out, west(-21), -55, -20, 7, [[12.5, 17.5], [19.5, 23.6]], detail, 1.2);
  court(out, east(-4), 20, 53, 7, [[12.5, 17.5], [19.5, 23.6]], detail, 1.2);
  mass(out, rect(-28, -20.8, 0.2, -2), -1.2, 24.5, { top: LEAD });
  pitch(out, [-13, -20.4], [-13, 14], [6.8, 7.6], 24.4, 28, LEAD_DARK);
  mass(out, rect(-23.4, -12.5, -19.2, -7.5), 20, 32, { top: LEAD_DARK });
  if (detail > 1) for (const [P, u] of [[west(-23.4), -10], [north(-12.5), 21.3], [south(-7.5), -21.3], [east(-19.2), 10]]) battlement(out, 'trim', P, u - 2.4, u + 2.4, 31.4, 33.2, 0.2, detail, PALE, 1.2);
  // Low offices filling the courts, and the higher cross ranges.
  mass(out, rect(-25.8, -4, -1.6, 59), -1.2, 10);
  mass(out, rect(-1.8, 14.6, 9.5, 36.5), -1.2, 11);
  mass(out, rect(9.3, -8, 25, 59), -1.2, 14, { top: DECK });
  mass(out, rect(19.8, -8, 25, 57), -1.2, 20);
  corridor([-5, -10], [24.6, -10], 2.2);
  corridor([-20, 61], [24.6, 61], 2.1);
  corridor([-3, 25.6], [26, 25.6], 4.6, 23, 27.8);
  corridor([-12.4, 34], [-12.4, 67], 2.7);
  mass(out, rect(-10.6, -65, 19.8, -54.4), -1.2, 21.6, { top: DECK });
  court(out, north(-65), -19, 10, 7, [[5, 8.4], [10.4, 13.6], [15.6, 19]], detail);
  mass(out, rect(11.3, -55, 20, -13), -1.2, 20, { top: LEAD });
  mass(out, rect(12.3, 62.8, 20, 107.3), -1.2, 20, { top: LEAD });
  mass(out, rect(2, 102.2, 20, 113.6), -1.2, 20, { top: LEAD });
  court(out, west(12.3), 70, 102, 7, [[6, 9], [11, 14], [16, 18.6]], detail);
  court(out, west(11.3), -53, -18, 7, [[6, 9], [11, 14], [16, 18.6]], detail);
  // West side of the southern courts.
  mass(out, rect(-42, 44.6, -22, 64.4), -1.2, 18, { top: DECK });
  corridor([-46, 66.9], [-19.7, 66.9], 2.8, 19.6, 24);
  mass(out, rect(-42, 69.6, -34.6, 137), -1.2, 16, { top: DECK });
  mass(out, rect(-35, 96, -22.6, 113), -1.2, 15, { top: DECK });
  mass(out, rect(-31, 130.8, -19.4, 143.5), -1.2, 16, { top: DECK });
  court(out, east(-34.6), -129, -72, 10, [[5, 8], [10, 14]], detail);
  // Between Westminster Hall and the Commons: the old cloister court and the north range.
  mass(out, [[-53.4, -14], [-26, -11.6], [-26, 19.5], [-54.6, 18.6]], -1.2, 9.4, { top: LEAD });
  mass(out, rect(-51, -24, -30, -13), -1.2, 14, { top: LEAD });
  mass(out, rect(-46.5, -56, -37.4, -23), -1.2, 19, { top: DECK });
  mass(out, [[-48, -61.4], [-25, -60.6], [-25, -54.6], [-48, -55.4]], -1.2, 17.6);
  pitch(out, [-48, -58.4], [-24, -57.6], [3, 3], 17.5, 23.4, LEAD);
  front(out, facade([-25.2, -60.6], [-1, -0.035]), 0.6, 22.4, 4, WING, detail, { ends: [0, 0] });
  turret(out, [-25.7, -60.7], 2, -1.2, 21, 31.5, detail);
  // Ventilating towers.
  vent(out, [22.4, 25.5], 2.4, 24, 0, 44.5, 54, detail);
  vent(out, [-20.2, 60.9], 2.6, -1.2, 34, 45.5, 55, detail, rgb('7f878b'));
  vent(out, [-12.3, -59.8], 1.7, 20, 36.4, 42.4, 49.5, detail, rgb('6b7275'));
  vent(out, [23, 131.7], 1.9, 22, 0, 33.5, 41.5, detail);
  vent(out, [21.6, -81.7], 1.9, 22, 0, 31, 37.5, detail);
  if (detail > 1) for (const [x, z, y] of [[14, -45, 20], [16, 80, 20], [5, -60, 21.6], [28, -45, 23.3], [28, 95, 23.3], [-36, 58, 18], [17, 10, 14]]) {
    box(out, 'stone', [x - 0.9, y - 0.2, z - 1.6], [x + 0.9, y + 3.6, z + 1.6], STONE);
    if (detail > 2) for (const e of [-1, 0, 1]) lathe(out, 'trim', [x, z + e], [[y + 3.5, 0.3, 0.3], [y + 4.6, 0.24, 0.24]], 5, PALE);
  }
}

function build(out, detail) {
  riverFront(out, detail);
  outerRanges(out, detail);
  stStephens(out, detail);
  westminsterHall(out, detail);
  inner(out, detail);
  centralTower(out, detail);
}

/** The skyline: ranges as solid blocks with their roofs, dark storeys as bands, turrets and spires as spikes. */
function skyline(out) {
  const B = (x0, z0, x1, z1, Y, top = LEAD_DARK) => extrude(out, 'stone', rect(x0, z0, x1, z1), -1.2, Y, STONE, { topSlot: 'lead', topColor: top });
  const band = (F, a, b, ys) => ys.forEach(([y, Y]) => flat(out, 'glass', F, a, b, y, Y, 0.15, rgb('7f7258')));
  const spike = (x, z, r, y, top, color = PALE, slot = 'trim') => lathe(out, slot, [x, z], r < 1.7 ? [[y, r * 1.35, r * 1.35], [top, 0, 0]] : [[y, r, r], [y + (top - y) * 0.6, r, r], [top, 0, 0]], 3, color, { capBottom: false });
  for (const [z0, z1] of [[-79, -14], [65, 130]]) {
    B(20, z0, 34.4, z1, 18.6);
    pitch(out, [29, z0], [29, z1], [5.4, 9], 18.6, 24, LEAD, { gables: [false, false] });
    band(east(34.4), -z1 + 1, -z0 - 1, [[5, 9.2], [11.8, 16.5]]);
  }
  B(24.7, -6, 35, 57, 21.6);
  pitch(out, [29.8, -6], [29.8, 57], [5.1, 5.1], 21.6, 27.8, LEAD, { gables: [false, false] });
  band(east(35), -56, 5, [[5, 9.2], [11.8, 19]]);
  for (const [x0, z0, x1, z1, y, r, t, from] of [[24.4, -14.4, 36, -5.6, 30.6, 35.6, 41.6, -1.2], [24.4, 56.6, 36, 65.4, 30.6, 35.6, 41.6, -1.2], [34.4, -108.3, 45.6, -99.2, 27.8, 32.4, 37.8, -7], [34.4, -87.6, 45.6, -79.2, 27.8, 32.4, 37.8, -7], [34.4, 129.6, 45.6, 138.2, 27.8, 32.4, 37.8, -7], [34.4, 149.7, 45.6, 158.4, 27.8, 32.4, 37.8, -7]]) {
    extrude(out, 'stone', rect(x0, z0, x1, z1), from, y, STONE, { top: false });
    lathe(out, 'lead', [(x0 + x1) / 2, (z0 + z1) / 2], [[y - 0.2, 7.2, 6.2], [r, 4, 3.2]], 4, LEAD_DARK, { rotation: Math.PI / 4 });
    for (const x of [x0, x1]) for (const z of [z0, z1]) spike(x, z, 1.2, y - 1, t);
    flat(out, 'glass', east(x1), -(z0 + z1) / 2 - 1.6, -(z0 + z1) / 2 + 1.6, 5, 25, 0.15, rgb('7f7258'));
  }
  for (const [z0, z1] of [[-99.2, -87.6], [138.2, 149.7]]) extrude(out, 'stone', rect(20, z0, 44.4, z1), -7, 22.6, STONE, { topSlot: 'lead', topColor: LEAD_DARK });
  box(out, 'trim', [34, -7, -79], [46.4, 1, 129.6], PLINTH);
  B(-25.6, -107.9, 34.6, -98.4, 18.6);
  pitch(out, [-20, -103.2], [35, -103.2], [4.7, 4.7], 18.6, 23.8, LEAD, { gables: [false, false] });
  band(north(-107.9), -33, 14, [[5, 9.2], [11.8, 16.5]]);
  B(-25.6, -114, -10.8, -61.6, 18.6);
  pitch(out, [-18.2, -114], [-18.2, -61], [7.4, 7.4], 18.6, 23.8, LEAD);
  band(west(-25.6), -112, -64, [[7, 16.5]]);
  B(-33, -132, -25, -62.6, 6);
  B(-30.6, 143, -6, 157.9, 18.6);
  B(-7, 149.9, 35, 157.9, 18.6);
  pitch(out, [-30.6, 153.9], [35, 153.9], [4, 4], 18.6, 23.8, LEAD, { gables: [true, false] });
  band(south(157.9), -28, 34, [[5, 9.2], [11.8, 16.5]]);
  B(-51, 33, -41.6, 138, 19.6);
  pitch(out, [-46.3, 33], [-46.3, 138], [4.7, 4.7], 19.6, 24.4, LEAD);
  band(west(-51), 34, 136, [[5.6, 8.8], [10.2, 17.8]]);
  pitch(out, [-51.6, 84.8], [-41.4, 84.8], [4, 4], 19, 29.6, LEAD);
  for (const z of [80.8, 88.8]) spike(-51.6, z, 0.9, 18, 31.8);
  // St Stephen's and Westminster Hall.
  extrude(out, 'stone', [[-82.6, 16.5], [-22, 19.8], [-22, 31.6], [-83.2, 28.3]], -1.2, 22.6, STONE, { top: false });
  pitch(out, [-82.9, 22.4], [-22, 25.6], [5.9, 5.9], 22.6, 27.8, LEAD);
  for (const [x, z] of [[-83, 16.2], [-83.4, 28.6]]) spike(x, z, 2, -1.2, 40.5);
  flat(out, 'glass', west(-83.3), 19, 26, 8, 19.5, 0.3, GLASS);
  extrude(out, 'stone', [[-77.8, 17], [-54.6, 18], [-50.9, -57.7], [-74.1, -58.8]], -1.2, 13.6, HALL, { top: false });
  pitch(out, [-66.2, 17.5], [-62.5, -58.2], [11.6, 11.6], 13.5, 28, SLATE, { slot: 'slate', gables: [false, true], wall: HALL });
  pane(out, 'glass', facing([-62.5, -58.5], [0.05, -1]), arch({ half: 4.4, low: 7, spring: 13.4, rise: 6.2 }, 1), 0.15, GLASS);
  B(-77.7, -65.5, -69.3, -56.5, 22.4);
  B(-55.7, -64.5, -47.5, -55.6, 22.4);
  B(-95.4, -59.6, -76, -48, 13);
  B(-84, -48, -77, 13.6, 7);
  spike(-65.8, 8.5, 1.5, 26, 41, IRON, 'iron');
  // Inner palace.
  B(-19.7, 66, -3.8, 143, 17.4);
  pitch(out, [-11.8, 66], [-11.8, 143], [7.9, 8], 17.3, 24.2, LORDS, { slot: 'slate' });
  B(-21, -64, -4, -2, 26.6, PALE_ROOF);
  B(-52, -20, 25, 64, 10);
  B(-12, -65, 20, -13, 20, DECK);
  B(-23, 21, 26, 30, 25);
  B(-20, 59, 25, 63, 25);
  B(-42, 44, -22, 137, 16, DECK);
  const c = [-12.4, 25.5];
  lathe(out, 'stone', c, [[9, 10.6, 10.6], [27, 10.2, 10.2], [37.5, 7.4, 7.4], [57.6, 7.2, 7.2], [63, 4.2, 4.2], [71, 3.9, 3.9], [75, 2.1, 2.1], [91.4, 0, 0]], 6, PALE);
  for (let i = 0; i < 6; i++) {
    const a = (i / 3) * Math.PI + Math.PI / 6;
    flat(out, 'glass', facing(c, [Math.cos(a), Math.sin(a)]), -1.9, 1.9, 40.5, 54.4, 6.7, GLASS);
    spike(c[0] + 8.4 * Math.cos(a + Math.PI / 6), c[1] + 8.4 * Math.sin(a + Math.PI / 6), 0.8, 34, 62.4);
  }
  spike(22.4, 25.5, 2.6, 24, 54, IRON, 'iron');
  spike(-20.2, 60.9, 2.8, 20, 55, rgb('7f878b'), 'iron');
  spike(-12.3, -59.8, 2.1, 20, 49.5, rgb('8c8a7a'));
  spike(23, 131.7, 1.9, 20, 41.5, IRON, 'iron');
  spike(-25.7, -60.7, 2, -1.2, 31.5);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: Object.keys(surfaces) });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
