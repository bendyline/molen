/**
 * Capital Museum, Beijing (AREP and Cui Kai, 2001 to 2005): a glazed hall under a flat metal roof with deep overhangs,
 * a long hanging wall of grey brick-like stone in front of its north side, a leaning oval hall clad in bronze that
 * breaks out through that wall and through the roof, a timber-clad exhibition block at the west end and a strip of
 * offices in grey stone along the south.
 *
 * Frame (footprint.json): origin in the middle of the mapped roof outline, +Z to the north (the main front on
 * Fuxingmenwai Street), +X to the west, Y = 0 the paving at the north entrance. Heights come from four photographs with
 * cameras fitted together to the mapped corners of the roof; a fifth, taken at dusk, gives the windows of the south
 * side. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  timber: { slot: 'trim', graph: 'wood_weatherboard', roughness: 0.62 },
  // Dark patina: the copper graph is pure metal and turns black in the shade of the north side.
  bronze: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.14, metallic: 0.1 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  soffit: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STONE = rgb('9fa19d'),
  STONE2 = rgb('91938f'),
  JOINT = rgb('4b4e4d'),
  STUD = rgb('54575a'),
  CONCRETE = rgb('9b9c98'),
  TIMBER = rgb('d2a67e'),
  TIMBER2 = rgb('c2946b'),
  TIMBER3 = rgb('dcb38f'),
  BRONZE = rgb('4a6761'),
  BRONZE2 = rgb('415b56'),
  BRONZE3 = rgb('5a7a73'),
  BAND = rgb('43605a'),
  GLASS = rgb('5f7b84'),
  GLASS2 = rgb('98b4bb'),
  SHADE = rgb('3a484c'),
  FROST = rgb('c3c9c8'),
  BAR = rgb('4a5153'),
  SOFFIT = rgb('969ba1'),
  LOUVRE = rgb('d0d2ce'),
  EDGE = rgb('8a9090'),
  ROOF = rgb('8f9596'),
  ROOF2 = rgb('7c8283'),
  STEEL = rgb('8b8f8f'),
  DARK = rgb('26292a'),
  PAVING = rgb('b3b0a8'),
  PAVING2 = rgb('9f9c95'),
  HEDGE = rgb('4c6636'),
  HEDGE2 = rgb('43592f'),
  LIME = rgb('84964a'),
  BED = rgb('6c7a4a'),
  JADE = rgb('8db3aa'),
  GOLD = rgb('b89a55');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 4.7) * 43758.5453;
  return v - Math.floor(v);
};
const LIFT = [0.16, 0.12, 0.06, 0.035];
const FOOT = -1.5;
// Faces whose u is a coordinate of the model: x on the north face, -x on the south, z on the east, -z on the west.
const north = (z) => facade([0, z], [1, 0]),
  south = (z) => facade([0, z], [-1, 0]),
  east = (x) => facade([x, 0], [0, 1]),
  west = (x) => facade([x, 0], [0, -1]);
const rect = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

// Plan and levels, metres.
const RX = 84.35,
  RZ = 44.9, // the mapped edge of the roof
  EDGE_Y = 34.7,
  SOFFIT_Y = 34.35,
  DECK_Y = 38.1,
  GE = -72.8,
  GW = 73.4, // glazed hall, east and west ends
  GN = 23.05,
  GS = -34.9, // glazed hall, north and south faces
  WALL_Z = 25.4,
  WALL_X = 76.9,
  WALL_Y0 = 4.5,
  WALL_Y1 = 22.55, // hanging wall
  TOP_S = 25.9; // offices
const TRANSOMS = [4.5, 10.5, 16.55, 22.6, 28.6];

/** Curtain wall: panes of slightly different tone, main posts every 4.05 m and rails every 6 m, thin joints halfway. */
function curtain(out, detail, F, u0, u1, y0, y1, { seed = 0, shade = 29.5, posts = 4.05 } = {}) {
  const nu = Math.max(1, Math.round((u1 - u0) / posts)),
    su = (u1 - u0) / nu,
    rails = [y0, ...TRANSOMS.filter((y) => y > y0 + 1 && y < y1 - 1), y1];
  const tone = (i, j, y) => mix(mix(GLASS, GLASS2, 0.25 + 0.4 * scatter(i + seed, j + 7)), SHADE, y > shade ? 0.62 : y < 4.5 ? 0.5 : y < 10.5 ? 0.2 : 0);
  if (detail === 0) {
    const cut = Math.min(shade, y1);
    if (cut > y0) rect(out, 'glass', F, u0, u1, y0, cut, 0, mix(GLASS, GLASS2, 0.4));
    if (cut < y1) rect(out, 'glass', F, u0, u1, Math.max(cut, y0), y1, 0, mix(GLASS, SHADE, 0.6));
    return;
  }
  const fine = detail === 3 ? 2 : 1,
    group = detail === 1 ? 2 : 1;
  for (const [j, a] of rails.slice(0, -1).entries()) {
    const b = rails[j + 1],
      halves = detail === 3 && b - a > 4 ? 2 : 1;
    for (let i = 0; i < nu * fine; i += group)
      for (const k of range(halves)) {
        const c = a + ((b - a) * k) / halves,
          d = a + ((b - a) * (k + 1)) / halves;
        rect(out, 'glass', F, u0 + (i * su) / fine, Math.min(u1, u0 + ((i + group) * su) / fine), c, d, 0, tone(Math.floor(i / fine) * 2 + (i % fine), j * 2 + k, (c + d) / 2));
      }
    if (detail === 3 && halves === 2) rect(out, 'metal', F, u0, u1, (a + b) / 2 - 0.025, (a + b) / 2 + 0.025, LIFT[3], BAR);
  }
  for (const y of rails.slice(1, -1)) {
    if (detail === 3) fbox(out, 'metal', F, u0, u1, y - 0.07, y + 0.07, -0.02, 0.1, BAR, { bottom: true });
    else rect(out, 'metal', F, u0, u1, y - 0.12, y + 0.12, LIFT[detail], BAR);
  }
  if (detail === 1) return;
  for (const i of range(nu + 1)) {
    const u = Math.min(u1 - 0.08, Math.max(u0 + 0.08, u0 + i * su));
    if (detail === 3) fbox(out, 'metal', F, u - 0.07, u + 0.07, y0, y1, -0.02, 0.2, BAR);
    else rect(out, 'metal', F, u - 0.1, u + 0.1, y0, y1, LIFT[2] * 1.6, BAR);
    if (detail === 3 && i < nu) rect(out, 'metal', F, u0 + (i + 0.5) * su - 0.025, u0 + (i + 0.5) * su + 0.025, y0, y1, LIFT[3], BAR);
  }
}

/** The glazed hall under the roof, the recessed ground floor on the north and the columns under the hanging wall. */
function hall(out, detail) {
  curtain(out, detail, north(GN), GE, GW, WALL_Y0, SOFFIT_Y, { seed: 1 });
  curtain(out, detail, east(GE), GS, GN, FOOT, SOFFIT_Y, { seed: 20, shade: 28.6 });
  curtain(out, detail, west(GW), -GN, -19.6, FOOT, SOFFIT_Y, { seed: 40 });
  curtain(out, detail, west(GW), 16.7, -GS, FOOT, SOFFIT_Y, { seed: 50 });
  rect(out, 'glass', west(GW), -19.6, 16.7, 31, SOFFIT_Y, 0, SHADE);
  curtain(out, Math.min(detail, 2), south(GS), -GW, -GE, TOP_S, SOFFIT_Y, { seed: 60, shade: 26 });
  // Ground floor: glass 1.5 m behind the hall, ceiling, columns, doors.
  const F = north(21.5);
  if (detail === 0) rect(out, 'glass', F, GE, GW, FOOT, WALL_Y0, 0, SHADE);
  else {
    const n = detail === 1 ? 9 : 36,
      w = (GW - GE) / n;
    for (const i of range(n)) rect(out, 'glass', F, GE + i * w, GE + (i + 1) * w, FOOT, WALL_Y0, 0, mix(SHADE, GLASS, 0.1 + 0.5 * scatter(i, 3)));
    if (detail > 1) for (const i of range(n + 1)) fbox(out, 'metal', F, Math.max(GE, GE + i * w - 0.06), Math.min(GW, GE + i * w + 0.06), FOOT, WALL_Y0, -0.02, 0.1, BAR);
  }
  quad4(out, 'soffit', [GE, WALL_Y0, 21.4], [GW, WALL_Y0, 21.4], [GW, WALL_Y0, WALL_Z - 0.5], [GE, WALL_Y0, WALL_Z - 0.5], SOFFIT);
  if (detail > 0)
    for (const i of range(10)) {
      const x = -72.6 + 16.2 * i,
        q = [0, 6, 10, 18][detail];
      for (const k of range(q)) {
        const p = (t, y) => [x + 0.66 * Math.cos((2 * Math.PI * t) / q), y, 23.75 + 0.66 * Math.sin((2 * Math.PI * t) / q)];
        quad4(out, 'stone', p(k + 1, FOOT), p(k, FOOT), p(k, WALL_Y0 + 0.02), p(k + 1, WALL_Y0 + 0.02), CONCRETE);
      }
    }
  if (detail < 2) return;
  // Entrance between the fourth and fifth columns: steel frame, four pairs of doors.
  fbox(out, 'metal', F, -19.8, -10.2, 0.1, 3.3, -0.02, 0.5, STEEL);
  for (const i of range(4)) {
    const u = -19.3 + i * 2.2;
    rect(out, 'glass', F, u, u + 2, 0.16, 2.8, 0.5 + LIFT[detail], mix(GLASS, SHADE, 0.5));
    rect(out, 'metal', F, u + 0.97, u + 1.03, 0.16, 2.8, 0.5 + LIFT[detail] * 2, DARK);
  }
}

// The leaning oval hall: an upright ellipse at every height, its middle moving north by 0.28 m a metre.
const OVAL = { x: -48, z: 17.75, lean: 0.28, a: 11.65, b: 15 };
const ovalZ = (y) => OVAL.z + OVAL.lean * (y - 34.6);
const ovalAt = (t, y, grow = 0) => [OVAL.x + (OVAL.a + grow) * Math.cos(t), y, ovalZ(y) + (OVAL.b + grow) * Math.sin(t)];
const insideOval = (x, y, z, margin = 0) => {
  const u = (x - OVAL.x) / (OVAL.a + margin),
    v = (z - ovalZ(y)) / (OVAL.b + margin);
  return u * u + v * v < 1;
};

/** Hanging wall of the north front: six courses of 3 m with dark joints, rows of small square holes. */
function screen(out, detail) {
  const F = north(WALL_Z),
    n = 6,
    h = (WALL_Y1 - WALL_Y0) / n,
    bays = detail < 2 ? 1 : 19,
    w = (2 * WALL_X) / bays;
  abox(out, 'stone', [-WALL_X, WALL_Y0, WALL_Z - 0.8], [WALL_X, WALL_Y1, WALL_Z - (detail === 3 ? 0.08 : 0)], detail === 3 ? JOINT : STONE);
  if (detail === 3)
    for (const j of range(n)) {
      const y0 = WALL_Y0 + j * h + (j ? 0.09 : 0),
        y1 = WALL_Y0 + (j + 1) * h;
      for (const i of range(bays)) fbox(out, 'stone', F, -WALL_X + i * w + (i ? 0.015 : 0), -WALL_X + (i + 1) * w - (i < bays - 1 ? 0.015 : 0), y0, y1, -0.09, 0, mix(STONE, STONE2, scatter(i, j)), { bottom: true });
      for (const s of [-1, 1]) {
        const G = s < 0 ? east(-WALL_X) : west(WALL_X);
        const [a, b] = s < 0 ? [WALL_Z - 0.8, WALL_Z] : [-WALL_Z, 0.8 - WALL_Z];
        fbox(out, 'stone', G, a, b, y0, y1, -0.05, 0.05, STONE2, { bottom: true });
      }
    }
  else if (detail > 0) {
    if (detail === 2) for (const j of range(n)) for (const i of range(bays)) rect(out, 'stone', F, -WALL_X + i * w, -WALL_X + (i + 1) * w, WALL_Y0 + j * h, WALL_Y0 + (j + 1) * h, 0.02, mix(STONE, STONE2, scatter(i, j)));
    for (const j of range(n - 1)) rect(out, 'stone', F, -WALL_X, WALL_X, WALL_Y0 + (j + 1) * h - 0.02, WALL_Y0 + (j + 1) * h + 0.12, 0.02 + LIFT[detail], JOINT);
  }
  // Short second layer behind both ends, tied with bars.
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-WALL_X, GE + 0.05] : [GW - 0.05, WALL_X];
    abox(out, 'stone', [x0, WALL_Y0, GN - 0.35], [x1, WALL_Y1 - 0.2, GN + 0.35], STONE2);
    if (detail === 3)
      for (const k of range(14)) abox(out, 'metal', [s < 0 ? x0 + 0.3 : x1 - 0.42, WALL_Y0 + 0.7 + k * 1.25, GN + 0.3], [s < 0 ? x0 + 0.42 : x1 - 0.3, WALL_Y0 + 0.76 + k * 1.25, WALL_Z - 0.75], BAR);
    if (detail === 3) for (const j of range(n - 1)) rect(out, 'stone', s < 0 ? east(x0) : west(x1), s < 0 ? GN - 0.35 : -GN - 0.35, s < 0 ? GN + 0.35 : 0.35 - GN, WALL_Y0 + (j + 1) * h, WALL_Y0 + (j + 1) * h + 0.1, LIFT[3], JOINT);
  }
  if (detail < 2) return;
  const d = detail === 3 ? LIFT[3] : 0.02 + LIFT[2],
    hole = (x, y, s) => {
      if (insideOval(x, y, WALL_Z, 0.6)) return;
      rect(out, 'stone', F, x - s, x + s, y - s, y + s, d, STUD);
      if (detail === 3) rect(out, 'stone', F, x - s, x + s, y - s, y - s + 0.09, d + 0.02, CONCRETE);
    };
  // One bay between the second and third column east of the middle has four close rows in each course.
  for (const j of range(n)) {
    const y = WALL_Y0 + j * h;
    for (const row of [0.33, 0.71])
      for (let k = 0; k < 106; k += detail === 2 ? 2 : 1) {
        const x = -71.2 + 1.35 * k;
        if (x > -24 && x < -7.6) continue;
        hole(x, y + row * h, 0.17);
      }
    for (const row of detail === 2 ? [0.28, 0.76] : [0.16, 0.38, 0.6, 0.82]) for (let k = 0; k < 17; k += detail === 2 ? 2 : 1) hole(-23.4 + 0.97 * k, y + row * h, 0.17);
  }
}

/** Bronze oval hall, drawn where it stands outside the walls and above the roof. */
function oval(out, detail) {
  const sides = [16, 28, 56, 72][detail],
    a = (i) => (-2 * Math.PI * i) / sides;
  const shell = (y0, y1, grow, color, slot = 'bronze', skew = 0) => {
    for (const i of range(sides)) {
      const t0 = a(i + skew),
        t1 = a(i + 1 + skew);
      const p = [ovalAt(t1, y0, grow), ovalAt(t0, y0, grow), ovalAt(t0, y1, grow), ovalAt(t1, y1, grow)];
      if (y1 < SOFFIT_Y + 0.2 && Math.max(...p.map((q) => q[2])) < GN - 0.2) continue;
      const c = typeof color === 'function' ? color(i) : color;
      // Wound for +Z outward: going round with falling angle, left to right seen from outside.
      quad4(out, slot, p[1], p[0], p[3], p[2], c);
    }
  };
  const plate = (j) => (i) => mix(mix(BRONZE, BRONZE2, 0.75 * scatter(i, j)), BRONZE3, 0.55 * scatter(j + 5, i + 11));
  const low = [8, 11.4, 14.6, 17.8, 21, 24.2, 27.6],
    rows = detail === 0 ? [8, 14, 21, 27.6] : low;
  for (const j of range(rows.length - 1)) shell(rows[j], rows[j + 1], 0, detail < 2 ? mix(BRONZE, BRONZE2, 0.35) : plate(j));
  shell(27.6, 31.2, detail > 1 ? 0.06 : 0, detail < 2 ? BAND : (i) => mix(BAND, BRONZE2, scatter(i, 31)));
  shell(31.2, SOFFIT_Y + 0.1, 0, detail < 2 ? BRONZE : plate(9));
  shell(DECK_Y - 0.9, 42.5, 0, detail < 2 ? BRONZE : plate(12));
  // Rim and sunk lid.
  const top = 42.5,
    lid = detail < 2 ? 0 : 0.7;
  if (lid)
    for (const i of range(sides)) {
      const o0 = ovalAt(a(i), top),
        o1 = ovalAt(a(i + 1), top),
        n0 = ovalAt(a(i), top, -0.6),
        n1 = ovalAt(a(i + 1), top, -0.6);
      quad4(out, 'bronze', o0, o1, n1, n0, BRONZE3);
      quad4(out, 'bronze', n0, n1, [n1[0], top - lid, n1[2]], [n0[0], top - lid, n0[2]], BRONZE2);
    }
  fan(out, 'metal', range(sides).map((i) => {
    const p = ovalAt(a(i), top, lid ? -0.6 : 0);
    return [p[0], top - lid, p[2]];
  }), ROOF2);
  if (detail < 2) return;
  // Glazed ring in the underside of the roof round the oval.
  for (const i of range(sides)) {
    const y = SOFFIT_Y - LIFT[detail],
      q = [ovalAt(a(i), y, 0), ovalAt(a(i + 1), y, 0), ovalAt(a(i + 1), y, 1.35), ovalAt(a(i), y, 1.35)];
    if (Math.max(...q.map((p) => p[2])) < GN) continue;
    quad4(out, 'glass', q[0], q[1], q[2], q[3], mix(GLASS, GLASS2, i % 2 ? 0.2 : 0.4));
  }
  // The relief band: raised rails and hooks after the pattern of early bronzes, simplified.
  const block = (t0, t1, y0, y1, color) => {
    const p = (t, y, g) => ovalAt(t, y, g);
    if (Math.max(p(t0, y0, 0)[2], p(t1, y0, 0)[2]) < GN - 0.2) return;
    const g = 0.2;
    quad4(out, 'bronze', p(t0, y0, g), p(t1, y0, g), p(t1, y1, g), p(t0, y1, g), color);
    if (detail < 3) return;
    quad4(out, 'bronze', p(t0, y1, g), p(t1, y1, g), p(t1, y1, 0), p(t0, y1, 0), color);
    quad4(out, 'bronze', p(t0, y0, 0), p(t1, y0, 0), p(t1, y0, g), p(t0, y0, g), color);
    quad4(out, 'bronze', p(t0, y0, 0), p(t0, y0, g), p(t0, y1, g), p(t0, y1, 0), color);
    quad4(out, 'bronze', p(t1, y0, g), p(t1, y0, 0), p(t1, y1, 0), p(t1, y1, g), color);
  };
  const units = detail === 3 ? 36 : 28;
  for (const i of range(units)) {
    const t = (k) => (-2 * Math.PI * (i + k)) / units,
      c = mix(BRONZE, BRONZE3, 0.5 * scatter(i, 2));
    // Pairs of hooks face each other across a small square.
    const hook = (k0, k1, y0, y1) => (i % 2 ? block(t(1 - k1), t(1 - k0), y0, y1, c) : block(t(k0), t(k1), y0, y1, c));
    block(t(0), t(1), 30.85, 31.15, c);
    block(t(0), t(1), 27.65, 27.95, c);
    if (detail < 3) hook(0.15, 0.9, 28.5, 30.3);
    else {
      hook(0.1, 0.22, 28.3, 30.5);
      hook(0.22, 0.78, 30.1, 30.5);
      hook(0.66, 0.78, 29.3, 30.1);
      hook(0.22, 0.56, 28.3, 28.62);
      hook(0.4, 0.56, 29.05, 29.6);
      hook(0.9, 1, 28.9, 29.9);
    }
  }
}

/** Timber-clad exhibition block standing out of the west end, three bands of windows, slatted vent below. */
function timber(out, detail) {
  const x1 = 76.8,
    z0 = -16.7,
    z1 = 19.6,
    top = 31.8,
    W = west(x1),
    N = north(z1),
    S = south(z0);
  const bands = [[11.2, 14.2], [17.5, 20.5], [23.8, 26.8]],
    u0 = -10.5,
    u1 = 7.4;
  quad4(out, 'metal', [GW - 3, top, z1], [x1, top, z1], [x1, top, z0], [GW - 3, top, z0], ROOF2);
  const tone = (i, j) => mix(mix(TIMBER, TIMBER2, 0.55 * scatter(i, j)), TIMBER3, 0.6 * scatter(j + 3, i + 9));
  // North and south returns.
  const steps = detail === 3 ? range(23).map((j) => j * 1.45 - 0.1) : detail === 2 ? range(9).map((j) => j * 3.99 - 0.1) : [FOOT, top];
  steps[0] = FOOT;
  steps[steps.length - 1] = top;
  steps.slice(0, -1).forEach((y, j) => {
    for (const k of range(detail === 3 ? 2 : 1)) {
      const a = 70 + (6.8 * k) / (detail === 3 ? 2 : 1),
        b = 70 + (6.8 * (k + 1)) / (detail === 3 ? 2 : 1);
      rect(out, 'timber', N, a, b, y, steps[j + 1], 0, detail < 2 ? TIMBER : tone(k + 40, j));
      rect(out, 'timber', S, -b, -a, y, steps[j + 1], 0, detail < 2 ? TIMBER : tone(k + 50, j));
    }
  });
  // West face cut round the windows.
  const cuts = [-z1, u0, u1, -z0];
  const panel = (a, b, y0, y1) => {
    if (detail < 2) return rect(out, 'timber', W, a, b, y0, y1, 0, TIMBER);
    const nu = Math.max(1, Math.round((b - a) / (detail === 3 ? 2.2 : 5))),
      ny = Math.max(1, Math.round((y1 - y0) / (detail === 3 ? 0.75 : 2.5)));
    for (const i of range(nu)) for (const j of range(ny)) rect(out, 'timber', W, a + ((b - a) * i) / nu, a + ((b - a) * (i + 1)) / nu, y0 + ((y1 - y0) * j) / ny, y0 + ((y1 - y0) * (j + 1)) / ny, 0, tone(i + Math.round(a), j + Math.round(y0 * 2)));
  };
  if (detail < 2) {
    panel(-z1, -z0, FOOT, top);
    for (const [a, b] of bands) rect(out, 'glass', W, u0, u1, a, b, LIFT[detail], mix(FROST, GLASS, 0.25));
    return;
  }
  panel(cuts[0], cuts[1], FOOT, top);
  panel(cuts[2], cuts[3], FOOT, top);
  const heights = [FOOT, ...bands.flat(), top];
  for (let j = 0; j < heights.length; j += 2) panel(u0, u1, heights[j], heights[j + 1]);
  for (const [j, [a, b]] of bands.entries()) {
    const d = -0.85;
    quad4(out, 'timber', W.P(u0, a, 0), W.P(u0, a, d), W.P(u0, b, d), W.P(u0, b, 0), TIMBER2);
    quad4(out, 'timber', W.P(u1, a, d), W.P(u1, a, 0), W.P(u1, b, 0), W.P(u1, b, d), TIMBER2);
    quad4(out, 'timber', W.P(u0, a, 0), W.P(u1, a, 0), W.P(u1, a, d), W.P(u0, a, d), TIMBER);
    quad4(out, 'timber', W.P(u0, b, d), W.P(u1, b, d), W.P(u1, b, 0), W.P(u0, b, 0), TIMBER2);
    for (const i of range(11)) rect(out, 'glass', W, u0 + ((u1 - u0) * i) / 11, u0 + ((u1 - u0) * (i + 1)) / 11, a, b, d, mix(FROST, GLASS2, 0.45 * scatter(i, j)));
    for (const i of range(10)) rect(out, 'metal', W, u0 + ((u1 - u0) * (i + 1)) / 11 - 0.04, u0 + ((u1 - u0) * (i + 1)) / 11 + 0.04, a, b, d + LIFT[detail], BAR);
  }
  rect(out, 'metal', W, -12.7, 4.6, 2.5, 4.9, LIFT[detail], DARK);
  for (const k of range(5)) fbox(out, 'timber', W, -12.7, 4.6, 2.55 + k * 0.5, 2.83 + k * 0.5, 0, 0.12, TIMBER, { bottom: true });
}

/** Offices along the south side: stone strip with small windows, a dark recess, and a second block with large ones. */
function offices(out, detail) {
  const zN = GS,
    zMid = -41.5,
    zS = -42.2,
    xIn = 75.3,
    xOut = 76.7,
    gap = [-26.5, -12.9];
  const F = south(zS),
    pane = (i, j) => mix(GLASS, GLASS2, 0.2 + 0.7 * scatter(i, j));
  // u = -x on this side. Zones: [u0, u1, [[window rows y0, y1, [[x0, x1], ...]], ...]].
  const zones = [
    [69, 76.7, [[15.9, 17.6, [[-71.8, -70.8]]], [19.8, 21.6, [[-71.9, -70.9]]]]],
    [34.5, 69, [
      [10.9, 12.6, [[-67.3, -66.3], [-57.1, -56], [-55, -51.5]]],
      [14.7, 16.7, [[-67.3, -66.3], [-64.4, -63.5], [-62.3, -58.9], [-57, -55.9], [-55.1, -51.3], [-49.7, -47.2], [-40.2, -38.6], [-37.7, -36.4]]],
      [17.6, 19.6, [[-67.4, -66.4], [-64.3, -63.4], [-62.3, -58.9], [-56.8, -53.5], [-52.4, -51.3], [-49.6, -48.4], [-47.6, -44], [-42.2, -41], [-40.1, -38.3], [-37.6, -36.2]]],
      [21.6, 23.6, [[-67.3, -66.3], [-64.4, -62.1], [-61.2, -58.9], [-57, -54.6], [-53.8, -51.4], [-49.6, -47.2], [-46.5, -44], [-42.2, -40.9], [-40, -38.3], [-37.8, -36.4]]],
    ]],
    [26.5, 34.5, [[19.5, 21.4, [[-32.6, -31.2]]]]],
    [4.6, 12.9, [[15.5, 17.2, [[-9.4, -7.8]]], [19.3, 21.2, [[-9, -7.3]]]]],
    [-xOut, 4.6, [[18.2, 23.7, range(9).map((i) => [-3.9 + 8.15 * i, 3.4 + 8.15 * i])]]],
  ];
  const depth = 0.45;
  for (const [zi, [u0, u1, rows]] of zones.entries()) {
    if (detail < 2) {
      rect(out, 'stone', F, u0, u1, FOOT, TOP_S, 0, STONE);
      if (detail === 1) rows.forEach(([c, d, list], j) => list.forEach(([x0, x1], i) => rect(out, 'glass', F, -x1, -x0, c, d, LIFT[1], pane(i + zi * 9, j))));
      continue;
    }
    let y = FOOT;
    rows.forEach(([c, d, list], j) => {
      rect(out, 'stone', F, u0, u1, y, c, 0, mix(STONE, STONE2, scatter(zi, j)));
      y = d;
      const spans = list.map(([x0, x1]) => [-x1, -x0]).sort((p, q) => p[0] - q[0]),
        edges = [u0, ...spans.flat(), u1];
      for (let i = 0; i < edges.length; i += 2) rect(out, 'stone', F, edges[i], edges[i + 1], c, d, 0, mix(STONE, STONE2, scatter(zi + i, j)));
      spans.forEach(([a, b], i) => {
        quad4(out, 'stone', F.P(a, c, 0), F.P(a, c, -depth), F.P(a, d, -depth), F.P(a, d, 0), STONE2);
        quad4(out, 'stone', F.P(b, c, -depth), F.P(b, c, 0), F.P(b, d, 0), F.P(b, d, -depth), STONE2);
        quad4(out, 'stone', F.P(a, c, 0), F.P(b, c, 0), F.P(b, c, -depth), F.P(a, c, -depth), CONCRETE);
        quad4(out, 'stone', F.P(a, d, -depth), F.P(b, d, -depth), F.P(b, d, 0), F.P(a, d, 0), STONE2);
        rect(out, 'glass', F, a, b, c, d, -depth, pane(i + zi * 9, j));
        const n = Math.max(1, Math.round((b - a) / 1.2));
        for (const k of range(n - 1)) rect(out, 'metal', F, a + ((b - a) * (k + 1)) / n - 0.04, a + ((b - a) * (k + 1)) / n + 0.04, c, d, LIFT[detail] - depth, BAR);
        rect(out, 'metal', F, a, b, d - 0.75 - 0.05, d - 0.75 + 0.05, LIFT[detail] - depth, BAR);
      });
    });
    rect(out, 'stone', F, u0, u1, y, TOP_S, 0, mix(STONE, STONE2, scatter(zi, 8)));
  }
  // Joints of the 3 m courses run across the windows, as in the photograph.
  const joints = (G, a, b) => {
    if (detail > 0) for (const k of range(detail === 1 ? 4 : 8)) {
      const y = TOP_S - 3 * (detail === 1 ? 2 * k + 1 : k + 1);
      rect(out, 'stone', G, a, b, y - 0.06, y + 0.06, LIFT[detail], JOINT);
    }
  };
  joints(F, -gap[0], xOut);
  joints(F, -xOut, -gap[1]);
  // Recess between the blocks.
  const back = zS + 5,
    [g0, g1] = gap;
  rect(out, 'glass', south(back), -g1, -g0, FOOT, TOP_S - 2.4, 0, SHADE);
  rect(out, 'stone', south(back), -g1, -g0, TOP_S - 2.4, TOP_S, 0, STONE2);
  quad4(out, 'stone', [g0, FOOT, zS], [g0, FOOT, back], [g0, TOP_S, back], [g0, TOP_S, zS], STONE2);
  quad4(out, 'stone', [g1, FOOT, back], [g1, FOOT, zS], [g1, TOP_S, zS], [g1, TOP_S, back], STONE2);
  if (detail > 1) for (const k of range(7)) fbox(out, 'metal', south(back), -g1, -g0, TOP_S - 3 * (k + 1) - 0.1, TOP_S - 3 * (k + 1) + 0.1, -0.02, 0.25, BAR, { bottom: true });
  // Ends: outer slab, set-back slab and louvred strip between them.
  for (const s of [-1, 1]) {
    const G = (x) => (s < 0 ? east(-x) : west(x)),
      u = (a, b) => (s < 0 ? [a, b] : [-b, -a]);
    rect(out, 'stone', G(xOut), ...u(zS, zMid), FOOT, TOP_S, 0, STONE2);
    joints(G(xOut), ...u(zS, zMid));
    rect(out, 'stone', north(zMid), s < 0 ? -xOut : xIn, s < 0 ? -xIn : xOut, FOOT, TOP_S, 0, STONE);
    rect(out, 'stone', G(xIn), ...u(zMid, zN), FOOT, detail === 0 ? TOP_S : 2.8, 0, detail === 0 ? STONE2 : CONCRETE);
    if (detail > 0) {
      rect(out, 'metal', G(xIn), ...u(zMid, zN), 2.8, TOP_S, 0, detail === 3 ? DARK : ROOF2);
      if (detail > 1) for (const k of range(detail === 3 ? 58 : 20)) {
        const p = detail === 3 ? 0.39 : 1.13;
        fbox(out, 'metal', G(xIn), ...u(zMid + 0.1, zN - 0.1), 3 + k * p, 3 + k * p + p * 0.55, 0, 0.12, STEEL, { bottom: detail === 3 });
      }
    }
    // North face of the strip outside the glazed hall.
    const [a, b] = s < 0 ? [-xIn, GE] : [GW, xIn];
    rect(out, 'stone', north(zN), a, b, FOOT, TOP_S, 0, STONE);
    joints(north(zN), a, b);
  }
  // Roof terrace with raking struts up to the edge of the hall's roof, and a low plant screen.
  const T = 'metal';
  quad4(out, T, [-xIn, TOP_S, zN], [xIn, TOP_S, zN], [xIn, TOP_S, zMid], [-xIn, TOP_S, zMid], ROOF2);
  quad4(out, T, [-xOut, TOP_S, zMid], [g0, TOP_S, zMid], [g0, TOP_S, zS], [-xOut, TOP_S, zS], ROOF2);
  quad4(out, T, [g1, TOP_S, zMid], [xOut, TOP_S, zMid], [xOut, TOP_S, zS], [g1, TOP_S, zS], ROOF2);
  quad4(out, T, [g0, TOP_S, zMid], [g1, TOP_S, zMid], [g1, TOP_S, back], [g0, TOP_S, back], ROOF2);
  if (detail === 0) return;
  abox(out, T, [-10.5, TOP_S, -41.6], [25, TOP_S + 1.4, -38.2], EDGE, { bottom: false });
  for (const i of range(11)) {
    const x = -74 + 14.6 * i,
      r = 0.17,
      a = [x, TOP_S - 0.1, -41],
      b = [x + 0.6, SOFFIT_Y + 0.1, -33.8];
    const ring = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => [[a[0] + p, a[1], a[2] + q * 1.3], [b[0] + p, b[1], b[2] + q * 1.3]]);
    for (const k of range(4)) {
      const m = ring[k],
        n = ring[(k + 1) % 4];
      quad4(out, T, n[0], m[0], m[1], n[1], STEEL);
    }
  }
}

/** Flat metal roof: thin edge, louvred openings in the north and south overhangs, deck rising to the middle. */
function roof(out, detail) {
  const c = (dx, dz, y) => [[-RX + dx, y, RZ - dz], [RX - dx, y, RZ - dz], [RX - dx, y, -RZ + dz], [-RX + dx, y, -RZ + dz]];
  const under = c(0, 0, SOFFIT_Y),
    edge = c(0, 0, EDGE_Y),
    deck = c(9, 11, DECK_Y);
  quad4(out, 'soffit', under[0], under[3], under[2], under[1], SOFFIT);
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'metal', under[i], under[j], edge[j], edge[i], EDGE);
    quad4(out, 'metal', edge[i], edge[j], deck[j], deck[i], ROOF);
  }
  quad4(out, 'metal', deck[0], deck[1], deck[2], deck[3], mix(ROOF, ROOF2, 0.4));
  if (detail === 0) return;
  const pitch = 8.06;
  for (const side of [1, -1])
    for (const i of range(18)) {
      const x = -72.5 + i * pitch,
        w = 7.15,
        z0 = side > 0 ? 40.05 : -43.85,
        z1 = side > 0 ? 43.85 : -40.05,
        y = SOFFIT_Y - LIFT[detail];
      quad4(out, 'soffit', [x, y, z1], [x, y, z0], [x + w, y, z0], [x + w, y, z1], LOUVRE);
      if (detail === 3)
        for (const k of range(9)) {
          const z = z0 + 0.3 + k * 0.4;
          quad4(out, 'soffit', [x + 0.08, y - 0.03, z + 0.12], [x + 0.08, y - 0.03, z], [x + w - 0.08, y - 0.03, z], [x + w - 0.08, y - 0.03, z + 0.12], ROOF2);
        }
      if (detail > 1) abox(out, 'metal', [x, 34.8, side > 0 ? 42.2 : -44.2], [x + w, 35.6, side > 0 ? 44.2 : -42.2], EDGE, { bottom: false });
    }
  if (detail === 3)
    // Standing seams of the deck, every 4 m.
    for (const i of range(37)) {
      const x = -72.5 + i * 4.03;
      quad4(out, 'metal', [x - 0.05, DECK_Y + 0.04, 33.9], [x + 0.05, DECK_Y + 0.04, 33.9], [x + 0.05, DECK_Y + 0.04, -33.9], [x - 0.05, DECK_Y + 0.04, -33.9], ROOF2);
    }
}

/** Forecourt as in the photographs of 2008 and 2011: paving, clipped hedges in blocks, sign, glazed case of a stele. */
function court(out, detail) {
  const slab = (x0, z0, x1, z1, y, color) => (detail === 0 ? quad4(out, 'ground', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color) : abox(out, 'ground', [x0, FOOT, z0], [x1, y, z1], color, { bottom: false }));
  slab(-82, 21, 71, 71, 0.08, PAVING);
  const field = (x0, x1, z0, z1, nx, nz, seed) => {
    if (detail < 2) return abox(out, 'ground', [x0, 0, z0], [x1, 0.85, z1], HEDGE, { bottom: false });
    const w = (x1 - x0) / nx,
      d = (z1 - z0) / nz;
    quad4(out, 'ground', [x0 - 0.5, 0.14, z1 + 0.5], [x1 + 0.5, 0.14, z1 + 0.5], [x1 + 0.5, 0.14, z0 - 0.5], [x0 - 0.5, 0.14, z0 - 0.5], BED);
    for (const i of range(nx))
      for (const j of range(nz)) {
        const s = scatter(i + seed, j + 2);
        abox(out, 'ground', [x0 + i * w + 0.18, 0, z0 + j * d + 0.18], [x0 + (i + 1) * w - 0.18, 0.72 + 0.28 * s, z0 + (j + 1) * d - 0.18], s > 0.78 ? LIME : mix(HEDGE, HEDGE2, scatter(j, i + seed)), { bottom: false });
      }
  };
  field(-78, -36, 38, 69, 5, 8, 1);
  field(4, 62, 36, 64, 7, 8, 30);
  if (detail === 0) return;
  for (const k of range(5)) if (detail > 1) abox(out, 'ground', [-33, 0, 30 + k * 4.4], [-1, 0.12, 30.35 + k * 4.4], PAVING2, { bottom: false });
  // Dark sign with the name, east of the path.
  abox(out, 'metal', [-60, 0, 71.2], [-54.8, 1.7, 71.7], DARK, { bottom: false });
  if (detail > 1) for (const i of range(5)) {
    const S = north(71.7);
    rect(out, 'metal', S, -59.6 + i * 0.95, -59 + i * 0.95, 0.75, 1.35, LIFT[detail], GOLD);
  }
  // Stele in its glazed case.
  const x = -98.4,
    z = 67.2,
    r = 1.12;
  abox(out, 'ground', [x - r - 0.4, FOOT, z - r - 0.4], [x + r + 0.4, 0.45, z + r + 0.4], CONCRETE, { bottom: false });
  abox(out, 'glass', [x - r, 0.45, z - r], [x + r, 5.5, z + r], JADE, { bottom: false });
  if (detail > 1) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) abox(out, 'metal', [x + a * r - 0.1, 0.45, z + b * r - 0.1], [x + a * r + 0.1, 5.5, z + b * r + 0.1], BAR, { bottom: false });
  const e = r + 0.22,
    p = [[x - e, 5.5, z + e], [x + e, 5.5, z + e], [x + e, 5.5, z - e], [x - e, 5.5, z - e]];
  for (const i of range(4)) tri(out, 'metal', p[i], p[(i + 1) % 4], [x, 6.1, z], ROOF);
  quad4(out, 'metal', p[0], p[3], p[2], p[1], ROOF2);
}

/** Vaulted cover of the garage exit at the west end of the forecourt, open to the west. */
function vault(out, detail) {
  const x0 = 72.85,
    x1 = 93.1,
    zc = 55.05,
    half = 4.05,
    q = [6, 8, 14, 24][detail],
    n = detail < 2 ? 1 : 12;
  const at = (k, x, g = 0) => {
    const t = (Math.PI * k) / q;
    return [x, 1.2 + (2.35 + g) * Math.sin(t), zc + (half + g) * Math.cos(t)];
  };
  for (const s of [1, -1]) abox(out, 'ground', [x0, FOOT, zc + s * half - 0.18], [x1, 1.22, zc + s * half + 0.18], CONCRETE);
  for (const i of range(n)) {
    const a = x0 + ((x1 - x0) * i) / n,
      b = x0 + ((x1 - x0) * (i + 1)) / n - (n > 1 ? 0.05 : 0);
    for (const k of range(q)) quad4(out, 'metal', at(k, a), at(k, b), at(k + 1, b), at(k + 1, a), mix(EDGE, FROST, 0.45 + 0.15 * scatter(i, 5)));
    if (n > 1) for (const k of range(q)) quad4(out, 'metal', at(k, b, -0.03), at(k, b + 0.05, -0.03), at(k + 1, b + 0.05, -0.03), at(k + 1, b, -0.03), BAR);
  }
  // Mouth: rim, lining of the first five metres, dark end and floor; the far end is closed.
  const deep = x1 - 5;
  for (const k of range(q)) {
    quad4(out, 'metal', at(k, x1), at(k, x1, -0.2), at(k + 1, x1, -0.2), at(k + 1, x1), STEEL);
    quad4(out, 'metal', at(k, x1, -0.2), at(k, deep, -0.2), at(k + 1, deep, -0.2), at(k + 1, x1, -0.2), STEEL);
  }
  const arch = (x, g) => range(q + 1).map((k) => at(k, x, g));
  fan(out, 'metal', [[deep, 0, zc + half - 0.15], [deep, 0, zc - half + 0.15], ...arch(deep, -0.15).reverse()], DARK);
  fan(out, 'metal', [[x0, 0, zc - half], [x0, 0, zc + half], ...arch(x0, 0)], STEEL);
  quad4(out, 'ground', [deep, 0.07, zc + half], [x1, 0.07, zc + half], [x1, 0.07, zc - half], [deep, 0.07, zc - half], PAVING2);
}

function build(out, detail) {
  court(out, detail);
  vault(out, detail);
  hall(out, detail);
  screen(out, detail);
  timber(out, detail);
  offices(out, detail);
  oval(out, detail);
  roof(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['ground', 'stone', 'timber', 'bronze', 'glass', 'soffit', 'metal'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
