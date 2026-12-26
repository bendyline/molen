/**
 * Heian Shrine (Heian Jingu), Kyoto: the shrine of 1895 that copies the state halls of the Heian palace at
 * five-eighths of their size. The two-storeyed Otenmon, the white gravel court with its two side halls, the
 * raised upper court behind a red balustrade, the Daigokuden with gilt ridge ends, the two corner towers
 * with five small roofs each, the green-tiled galleries that join them, the grey-roofed inner halls behind,
 * and 310 m to the south the great torii of 1929 over the approach road.
 *
 * Frame (footprint.json): origin in the court, +X east, the front faces +Z, south; Y = 0 is the lower court.
 * Plans follow the mapped roofs; heights are scaled from photographs, except the torii's published 24.4 m
 * and the towers' published 9.85 m square plan. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { kit } from './halls.mjs';
import { GOLD, WHITE, around, bow, box, flat, frame, hipped, irimoya, lathe, nagareSection, pick, post, quad, railing, rgb, sectionRoof, side, slab, tri } from './wa.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.5 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};

const RED = rgb('d95429'),
  DEEP = rgb('b34522'),
  RAFTER = rgb('e57636'),
  TILE = rgb('4c736e'),
  LIGHT = rgb('5c847c'),
  EDGE = rgb('385751'),
  FASCIA = rgb('de8f2b'),
  GREEN = rgb('2f5a4c'),
  DARK = rgb('2d211d'),
  STONE = rgb('b9b4a8'),
  PAVE = rgb('cdc9bd'),
  GRAVEL = rgb('d9d5c9'),
  MAROON = rgb('6b2c22'),
  GREY = rgb('7f8d8c'),
  GREYEDGE = rgb('626d6c'),
  TORII = rgb('dd4f34'),
  BRONZE = rgb('4e5250'),
  UP = 0.65; // the upper court

const K = kit({
  roof: ['tile', TILE, EDGE, EDGE],
  ridge: [EDGE, rgb('4a6c64'), LIGHT],
  fascia: FASCIA,
  post: ['paint', RED],
  wall: ['plaster', WHITE],
  under: ['paint', RED, RAFTER],
  dark: ['paint', GREEN],
  door: ['paint', DEEP],
  bars: rgb('4c7a68'),
  shutter: ['paint', rgb('8f958f')],
  shutterBars: rgb('23211f'),
  stone: ['stone', STONE, PAVE],
});
/** The inner halls: the same timber work under grey sheet roofs. */
const G = kit({
  roof: ['copper', GREY, GREYEDGE, GREYEDGE],
  ridge: [GREYEDGE, GREYEDGE, GREY],
  post: ['paint', RED],
  wall: ['plaster', WHITE],
  under: ['paint', RED, RAFTER],
  dark: ['paint', GREEN],
  door: ['paint', DEEP],
  bars: rgb('4c7a68'),
  stone: ['stone', STONE, PAVE],
});

/** The red wall plate and bracket arms that fill the wall between its white strip and the eave. */
function redBand(out, f, X, Z, y0, y1, detail) {
  if (detail > 1) for (const S of around(f, X, Z)) slab(out, 'paint', S, 0, S.length, y0, y1, 0, 0.1, DEEP, { top: false, ends: false });
}

/** A round red post on a wall line, a flat strip from afar. */
function stand(out, S, u, y0, y1, r, detail) {
  if (detail < 2) return flat(out, 'paint', S, Math.max(0, u - r), Math.max(0, u - r) + 2 * r, y0, y1, 0.1, RED);
  const q = S.q(u, 0, 0);
  post(out, 'paint', S.f, q[0], q[2], y0, y1, r, pick(detail, 0, 0, 6, 10), RED);
}

/** The Otenmon: five bays, three of them open, an upper storey behind a railing, two tiers of green roof. */
function otenmon(out, detail) {
  const f = frame(1.6, 58.75, 0),
    X = 8.87,
    Z = 3.65,
    F = 0.87,
    T = 6.5;
  box(out, 'stone', f, [-11.6, -1.6, -5.6], [11.6, F, 5.6], STONE, { topColor: PAVE });
  for (const d of [1, -1]) K.stairs(out, 1.6, 58.75 + d * 5.6, 0, [0, d], 5.5, F, 1.9, 6, detail, { lanes: 3 });
  const cols = [-8.87, -5.32, -1.77, 1.77, 5.32, 8.87],
    n = pick(detail, 0, 4, 7, 12);
  if (detail) for (const x of cols) for (const z of detail > 1 ? [-Z, 0, Z] : [-Z, Z]) post(out, 'paint', f, x, z, F - 0.05, T + 0.2, 0.29, n, RED);
  // White walls close the end bays along the middle row and at both ends.
  for (const s of [-1, 1]) {
    box(out, 'plaster', f, [Math.min(s * 5.32, s * X), F, -0.12], [Math.max(s * 5.32, s * X), T, 0.12], WHITE, { top: false });
    box(out, 'plaster', f, [s * X - 0.1, F, -Z], [s * X + 0.1, T, Z], WHITE, { top: false });
    if (detail > 1) {
      for (const d of [1, -1]) for (const y of [F, 4.6]) slab(out, 'paint', side(f, [-d * X, 0], [d * X, 0]), d * s < 0 ? 0 : 2 * X - 3.55, d * s < 0 ? 3.55 : 2 * X, y, y + 0.26, 0.12, 0.2, RED, { bottom: detail === 3 });
      box(out, 'paint', f, [s * X - 0.16, F, -Z], [s * X + 0.16, F + 0.26, Z], RED, { bottom: false });
      box(out, 'paint', f, [s * X - 0.16, 4.6, -Z], [s * X + 0.16, 4.86, Z], RED, { bottom: true });
    }
  }
  // Leaves of the three doors, folded back, and their lintel and sill.
  if (detail > 1) for (const x of [-3.55, 0, 3.55]) {
    for (const s of [-1, 1]) box(out, 'paint', f, [x + s * 1.45 - 0.22, F, -1.7], [x + s * 1.45 + 0.22, 4.65, 0], DEEP, { top: false });
    box(out, 'paint', f, [x - 1.75, F, -0.15], [x + 1.75, F + 0.28, 0.15], DARK);
  }
  box(out, 'paint', f, [-5.32, 4.6, -0.16], [5.32, T, 0.16], DEEP, { bottom: true, top: false });
  for (const d of [1, -1]) {
    const S = side(f, [-d * X, d * Z], [d * X, d * Z]);
    slab(out, 'paint', S, 0, 2 * X, 5.15, 5.45, -0.14, 0.14, RED);
    slab(out, 'paint', S, -0.2, 2 * X + 0.2, T - 0.32, T, -0.18, 0.2, RED);
  }
  for (const s of [-1, 1]) box(out, 'paint', f, [s * X - 0.2, T - 0.32, -Z], [s * X + 0.2, T, Z], RED, { top: false });
  box(out, 'plaster', f, [-X, T - 0.05, -Z], [X, 7.7, Z], WHITE, { bottom: true, top: false });
  redBand(out, f, X, Z, 7.02, 7.7, detail);
  K.arms(out, f, X, Z, T, 7.6, 0.75, detail, { step: 3.55 / (detail === 2 ? 2 : 1) });
  hipped(out, 'tile', f, { hx: 13, hz: 7.35, tx: 8.7, tz: 3.2, yE: 7.35, yT: 9.55, sag: detail === 2 ? 0.05 : 0.22, lift: 0.6 }, detail, K.look([X + 0.1, Z + 0.1, 0.65], { cols: pick(detail, 1, 2, 4, 10), rows: pick(detail, 1, 1, 1, 3), thick: 0.36, rafters: 0.42, color: LIGHT }));
  // The gallery floor and its railing.
  box(out, 'paint', f, [-9.35, 9.45, -3.9], [9.35, 9.9, 3.9], DEEP, { bottom: true });
  const r = [9.2, 3.75];
  railing(out, f, detail > 1 ? [[-r[0], r[1]], [r[0], r[1]], [r[0], -r[1]], [-r[0], -r[1]], [-r[0], r[1]]] : [[-r[0], r[1]], [r[0], r[1]]], 9.9, detail, { color: MAROON, slot: 'paint', h: 0.72, caps: false, gap: 1.55 });
  const x = 7.85,
    z = 2.4;
  K.walls(out, f, x, z, 9.9, 11.9, 13.1, 5, 2, [(i) => (i % 4 ? 'door' : 'window'), 'white', (i) => (i % 4 ? 'door' : 'window'), 'white'], detail, { width: 0.42 });
  redBand(out, f, x, z, 12.42, 13.05, detail);
  K.arms(out, f, x, z, 11.9, 12.95, 0.9, detail, { step: 3.14 / (detail === 2 ? 2 : 1) });
  irimoya(out, 'tile', f, { hx: 11.9, hz: 5.9, yE: 12.9, yR: 17.55, gx: 8.3, gable: 0.66, sag: 0.34, lift: 0.75, verge: 0.5 }, detail, K.look([x + 0.1, z + 0.1, 0.4], { thick: 0.36, rafters: 0.42, color: LIGHT }));
  K.top(out, f, 8.6, 17.5, 0.55, 0.5, detail);
  for (const s of [-1, 1]) K.finial(out, f, s * 8.85, 17.55, s, 1.5, rgb('5b8076'), detail);
  if (detail > 1) {
    // The name board under the upper eave.
    slab(out, 'paint', side(f, [-1, z], [1, z]), 0.35, 1.65, 10.9, 12.5, 1.5, 1.62, GREEN);
    flat(out, 'plaster', side(f, [-1, z], [1, z]), 0.68, 1.32, 11.2, 12.2, 1.66, WHITE);
    // White paper lanterns on posts before the end bays.
    for (const s of [-1, 1]) {
      const c = f.xz(s * 7.1, Z + 0.5),
        m = detail === 3 ? 12 : 6;
      lathe(out, 'paint', c, [[F, 0.07, 0.07], [2.9, 0.07, 0.07]], 4, DARK);
      lathe(out, 'plaster', c, [[2.9, 0.24, 0.24], [3.2, 0.42, 0.42], [3.9, 0.42, 0.42], [4.2, 0.26, 0.26]], m, WHITE);
      lathe(out, 'paint', c, [[4.2, 0.62, 0.62], [4.28, 0.62, 0.62], [4.6, 0.12, 0.12]], 4, DARK);
    }
  }
}

/**
 * One wing of the Otenmon: its roof runs up to the gate's outer posts; beside the gate stands a short bay with
 * a barred window, then an open doorway to the court, its leaves folded back, then more windows. s says which side.
 */
function wing(out, s, detail) {
  const [z0, z1] = WING,
    zc = (z0 + z1) / 2,
    Z = (z1 - z0) / 2 - 1.2,
    H = 3.9,
    at = (u) => 1.6 + s * u,
    end = s > 0 ? 28.8 : 26.4,
    block = (a, b, n) => {
      const g = frame(at((a + b) / 2), zc, 0);
      K.base(out, g, (b - a) / 2 + 0.05, Z + 0.5, -1.4, 0.35);
      K.walls(out, g, (b - a) / 2, Z, 0.35, H, H + 0.15, n, 1, ['window', 'white', 'window', 'white'], detail, { width: 0.28 });
    };
  block(8.95, 11.1, 1);
  block(14.45, end - 0.4, detail === 1 ? 2 : 4);
  const d = frame(at(12.775), zc, 0),
    W = 1.7;
  box(out, 'stone', d, [-W, -1.4, -Z - 0.5], [W, 0.12, Z + 0.5], STONE, { topColor: PAVE });
  box(out, 'plaster', d, [-W, 2.9, -Z], [W, H + 0.15, Z], WHITE, { bottom: true, top: false });
  if (detail) for (const k of [1, -1]) {
    const S = side(d, [-k * W, k * Z], [k * W, k * Z]);
    for (const y of [2.9, H - 0.3]) slab(out, 'paint', S, 0, S.length, y, y + 0.28, 0, 0.16, RED, { ends: false });
    if (detail > 1) box(out, 'paint', d, [k * (W - 0.06) - 0.09, 0.15, -0.2], [k * (W - 0.06) + 0.09, 2.9, 1.45], DEEP);
  }
  const f = frame(at((8.9 + end) / 2), zc, 0),
    hx = (end - 8.9) / 2;
  irimoya(out, 'tile', f, { hx, hz: Z + 1.2, yE: H + 0.15, yR: H + 1.85, gx: hx - 0.1, gable: 1, sag: 0.25, lift: 0, verge: 0.1 }, detail, K.look([hx, Z, 0.25, H + 0.1], { thick: 0.32, rafters: 0.9 }));
  if (detail > 1) K.top(out, f, hx - 0.05, H + 1.8, 0.34, 0.36, 1);
}
/** North and south eaves of both wings. */
const WING = [54.8, 61.7];

/** The Daigokuden: eleven bays under one great roof, open to the court, gilt fish tails on its ridge. */
function daigokuden(out, detail) {
  const f = frame(-0.6, -62.55, 0),
    X = 16.65,
    Z = 6.05,
    F = 2.5,
    T = 7.2;
  box(out, 'stone', f, [-18.6, -0.8, -8.2], [18.6, F, 8.2], STONE, { topColor: PAVE });
  for (const u of [-9.08, 0, 9.08]) K.stairs(out, -0.6 + u, -62.55 + 8.2, UP, [0, 1], 1.55, F - UP, 2.6, 8, detail);
  // The hall behind the first row of posts is dark.
  box(out, 'plaster', f, [-X, F - 0.05, -Z], [X, 8.7, Z - 2.9], WHITE, { top: false });
  for (const s of [-1, 1]) box(out, 'plaster', f, [Math.min(s * X, s * (X - 6.05)), F - 0.05, Z - 3], [Math.max(s * X, s * (X - 6.05)), 8.7, Z], WHITE, { top: false });
  box(out, 'plaster', f, [-X + 6, T - 0.9, Z - 3], [X - 6, 8.7, Z], WHITE, { bottom: true, top: false });
  flat(out, 'paint', side(f, [-X + 6.05, Z - 2.9], [X - 6.05, Z - 2.9]), 0, 2 * X - 12.1, F, T - 0.9, 0.04, DARK);
  if (detail) {
    const A = around(f, X, Z),
      w = (2 * X) / 11;
    K.run(out, A[0], 0, 2 * w, 2, F, T - 1.2, detail, 'shutter', { width: 0.46 });
    K.run(out, A[0], 9 * w, 11 * w, 2, F, T - 1.2, detail, 'shutter', { width: 0.46 });
    for (const k of [1, 2, 3]) K.run(out, A[k], 0, A[k].length, k % 2 ? 4 : 11, F, T, detail, k % 2 ? 'beams' : (i) => (i % 5 === 2 ? 'door' : 'beams'), { width: 0.46 });
    const n = pick(detail, 0, 5, 8, 12);
    for (let i = 0; i <= 11; i++) if (detail > 1 || i % 2 === 1) post(out, 'paint', f, -X + w * i, Z, F, T, 0.27, n, RED);
    slab(out, 'paint', A[0], -0.2, 2 * X + 0.2, T - 0.3, T, 0, 0.3, RED);
    slab(out, 'paint', A[0], -0.2, 2 * X + 0.2, T - 1.2, T - 0.9, 0, 0.26, RED);
    if (detail > 1) for (let i = 2; i < 9; i++) if (i % 3) {
      // Low red railings between the posts, open at the stairs.
      const S = side(f, [-X + w * i + 0.27, Z], [-X + w * (i + 1) - 0.27, Z]);
      for (const y of detail === 3 ? [0.25, 0.55, 0.85] : [0.5, 0.85]) slab(out, 'paint', S, 0, S.length, F + y - 0.06, F + y + 0.05, -0.05, 0.05, RED, { ends: false });
    }
    if (detail === 3) for (let i = 2; i < 9; i++) for (const q of [0.33, 0.66]) box(out, 'paint', f, [-X + w * (i + q) - 0.12, F, Z - 2.86], [-X + w * (i + q) + 0.12, T - 0.9, Z - 2.7], DEEP, { top: false });
  }
  K.arms(out, f, X, Z, T, 8.65, 0.85, detail, { step: 3.03 / (detail === 2 ? 2 : 1) });
  if (detail > 1) for (const S of around(f, X, Z)) slab(out, 'paint', S, 0, S.length, 7.9, 8.06, 0, 0.1, RED, { ends: false });
  irimoya(out, 'tile', f, { hx: 21, hz: 10.75, yE: 8.95, yR: 16.25, gx: 16.4, gable: 0.6, sag: 0.32, lift: 0.85, verge: 0.6 }, detail, K.look([X + 0.1, Z + 0.1, 0.25], { thick: 0.55, rafters: 0.45 }));
  K.top(out, f, 16.4, 16.2, 0.6, 0.6, detail);
  for (const s of [-1, 1]) K.finial(out, f, s * 16.7, 16.3, s, 1.95, GOLD, detail);
}

/**
 * A corner tower: a hall 9.85 m square behind a verandah of posts, three bays to the south and four to the court,
 * under a great skirt of roof. Four turrets stand on its hips round a taller one, each on a white plinth with a
 * railed balcony on brackets.
 */
function corner(out, x, z, h, detail) {
  const f = frame(x, z, UP),
    B = 4.93,
    F = 0.75,
    T = 4,
    C = 3.05;
  box(out, 'stone', f, [-6.4, -1.8, -6.4], [6.4, F, 6.4], STONE, { topColor: PAVE });
  // The walls stand back behind the posts: white panels below, dark windows above.
  box(out, 'plaster', f, [-C, F - 0.05, -C], [C, T + 0.1, C], WHITE, { top: false });
  if (detail) for (const S of around(f, C, C)) {
    if (detail > 1) K.run(out, S, 0, 2 * C, 4, F, T - 0.35, detail, 'white', { width: 0.24, mid: 0.4 });
    for (let i = 0; i < (detail > 1 ? 4 : 1); i++) {
      const w = (2 * C) / (detail > 1 ? 4 : 1);
      flat(out, 'paint', S, w * i + 0.24, w * (i + 1) - 0.24, F + 1.45, T - 0.75, 0.05, DARK);
    }
  }
  box(out, 'plaster', f, [-B, T - 0.02, -B], [B, 5, B], WHITE, { bottom: true, top: false });
  around(f, B, B).forEach((S, k) => {
    slab(out, 'paint', S, -0.2, 2 * B + 0.2, T - 0.32, T, -0.15, 0.17, RED);
    if (detail > 1) slab(out, 'paint', S, 0, 2 * B, T - 0.95, T - 0.72, -0.08, 0.08, RED, { ends: false });
    const m = k % 2 ? 4 : 3;
    if (detail) for (let i = 0; i < m; i++) stand(out, S, (2 * B * i) / m, F, T + 0.1, 0.22, detail);
  });
  K.arms(out, f, B, B, T, 4.95, 0.7, detail, { step: 2.46 / (detail === 2 ? 2 : 1) });
  hipped(out, 'tile', f, { hx: h, hz: h, tx: 2.3, tz: 2.3, yE: 5.1, yT: 7.9, sag: 0.2, lift: 0.6 }, detail, K.look([B + 0.1, B + 0.1, 0.25], { cols: pick(detail, 1, 2, 3, 6), rows: pick(detail, 1, 1, 2, 3), thick: 0.34, rafters: 0.5 }));
  /** A turret on the roof: plinth from yP, balcony at yB, walls to the eave yE; b half its wall, r half its roof. */
  const turret = (u, v, b, r, yP, yB, yE, rise, lvl) => {
    const [cx, cz] = f.xz(u, v),
      g = frame(cx, cz, UP),
      k = b * 1.55;
    if (lvl === 1) return K.far(out, g, r, r, r * 0.6, yP, yE - 0.1, yE + rise, b, b, rgb('d08870'));
    box(out, 'plaster', g, [-b, yP, -b], [b, yE + 0.1, b], WHITE, { top: false });
    // The balcony on its brackets, and the red walls over it.
    box(out, 'paint', g, [-b * 1.25, yB - 0.32, -b * 1.25], [b * 1.25, yB - 0.12, b * 1.25], DEEP, { bottom: true, top: false });
    box(out, 'paint', g, [-k, yB - 0.14, -k], [k, yB, k], RED, { bottom: true });
    railing(out, g, [[-k, k], [k, k], [k, -k], [-k, -k], [-k, k]], yB, lvl - 1, { color: DEEP, slot: 'paint', h: 0.55, caps: false, gap: 0.8 });
    for (const S of around(g, b, b)) {
      for (const e of [0, 2 * b]) flat(out, 'paint', S, Math.max(0, e - 0.11), Math.min(2 * b, e + 0.11), yP, yE, 0.03, RED);
      flat(out, 'paint', S, 0, 2 * b, yB, yE - 0.55, 0.02, DEEP);
      slab(out, 'paint', S, -0.2, 2 * b + 0.2, yE - 0.55, yE - 0.3, 0, 0.28, RED);
    }
    irimoya(out, 'tile', g, { hx: r, hz: r, yE, yR: yE + rise, gx: r * 0.62, gable: 0.55, sag: 0.32, lift: 0.3, verge: 0.22 }, lvl === 3 ? 2 : 1, K.look([b + 0.05, b + 0.05, 0.1], { thick: 0.22 }));
    K.top(out, g, r * 0.62 + 0.1, yE + rise - 0.04, 0.24, 0.24, 1);
    for (const s of [-1, 1]) K.finial(out, g, s * (r * 0.62 + 0.15), yE + rise, s, 0.6, EDGE, lvl);
  };
  for (const u of [-1, 1]) for (const v of [-1, 1]) turret(u * 4.05, v * 4.05, 0.72, 2, 5.9, 7.95, 9.05, 1.3, detail);
  turret(0, 0, 1.75, 3.1, 7.2, 8.7, 11, 2.4, detail);
}

/**
 * One of the two halls beside the court, its long front to the court: a verandah of posts, eight bays by four
 * with narrower ends, round walls of lattice shutters with red doors in the middle; one broad flight of steps.
 */
function sideHall(out, x, z, dir, hx, hz, detail) {
  const f = frame(x, z, 0, dir),
    X = hx - 3.2,
    Z = hz - 3.1,
    E = 2.4, // the end bays, and the depth of the verandah
    F = 0.9,
    T = 4.1;
  K.base(out, f, X + 1.3, Z + 1.3, -1.6, F);
  if (detail) { const [a, b] = f.xz(0, Z + 1.3); K.stairs(out, a, b, 0, dir, 3.1, F, 1.5, 4, detail); }
  const front = (i, n) => (Math.abs(i - (n - 1) / 2) < 1 ? 'door' : 'shutter');
  if (detail) {
    K.walls(out, f, X - E, Z - E, F, T - 0.45, T + 0.1, 6, 2, [detail > 1 ? front : 'door', 'shutter', front, 'shutter'], detail, { width: 0.32 });
    // Level 1 draws one panel to a wall: the shutters go beside the doors.
    if (detail === 1) for (const k of [1, -1]) for (const e of [-1, 1]) flat(out, 'paint', side(f, [-k * (X - E), k * (Z - E)], [k * (X - E), k * (Z - E)]), e < 0 ? 0.4 : 4 / 6 * 2 * (X - E), e < 0 ? 2 / 6 * 2 * (X - E) : 2 * (X - E) - 0.4, F + 0.2, T - 1.2, 0.1, rgb('8f958f'));
    around(f, X, Z).forEach((S, k) => {
      const m = k % 2 ? 4 : 8,
        w = (S.length - 2 * E) / (m - 2);
      for (let i = 0; i < m; i++) stand(out, S, i ? E + w * (i - 1) : 0, F, T, 0.2, detail);
      slab(out, 'paint', S, -0.15, S.length + 0.15, T - 0.3, T, -0.14, 0.16, RED);
      if (detail > 1) slab(out, 'paint', S, 0, S.length, T + 0.42, T + 0.62, 0, 0.12, RED, { ends: false });
    });
  }
  box(out, 'plaster', f, [-X, T - 0.02, -Z], [X, 5.2, Z], WHITE, { bottom: true, top: false });
  irimoya(out, 'tile', f, { hx, hz, yE: 5, yR: 11.2, gx: hx - 3.8, gable: 0.6, sag: 0.32, lift: 0.7, verge: 0.5 }, detail, K.look([X + 0.1, Z + 0.1, 0.3], { thick: 0.36, rafters: 0.55 }));
  K.top(out, f, hx - 3.7, 11.15, 0.5, 0.5, detail);
  for (const s of [-1, 1]) K.finial(out, f, s * (hx - 3.4), 11.2, s, 1.35, rgb('4f746b'), detail);
}

/** A gate across a gallery: open below, a gabled roof a step higher than its neighbours. */
function gate(out, x0, z0, x1, z1, detail, { h = 4.1, rise = 2.3 } = {}) {
  const f = frame((x0 + x1) / 2, (z0 + z1) / 2, 0, [1, 0]),
    hx = (z1 - z0) / 2,
    hz = (x1 - x0) / 2,
    X = hx - 0.9,
    Z = hz - 1.2;
  K.base(out, f, X + 0.4, Z + 0.7, -1.4, 0.35);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -2.1] : [2.1, X];
    box(out, 'plaster', f, [a, 0.3, -Z], [b, h + 0.1, Z], WHITE, { top: false });
    if (detail) for (const d of [1, -1]) K.run(out, side(f, d > 0 ? [a, Z] : [b, -Z], d > 0 ? [b, Z] : [a, -Z]), 0, b - a, detail > 1 ? 2 : 1, 0.35, h, detail, 'window');
    if (detail > 1) box(out, 'paint', f, [s * 1.95 - 0.12, 0.35, -1.5], [s * 1.95 + 0.12, 3.1, 0], DEEP);
  }
  box(out, 'paint', f, [-2.2, 3.1, -Z], [2.2, h + 0.1, Z], RED, { bottom: true, top: false });
  irimoya(out, 'tile', f, { hx, hz, yE: h + 0.2, yR: h + 0.2 + rise, gx: hx - 0.3, gable: 1, sag: 0.28, lift: 0.2, verge: 0.25 }, detail, K.look([X, Z, 0.3, h], { thick: 0.35, rafters: 0.8 }));
  if (detail > 1) K.top(out, f, hx - 0.1, h + 0.15 + rise, 0.42, 0.42, detail);
}

// [rectangle, base height, options], in green tile.
const GALLERIES = [
  // The covered ways from the Daigokuden to the corner towers.
  [[-45.6, -66, -21.4, -58.3], UP, { h: 3.7, rise: 2, floor: 0.6, below: 2.2, front: (i) => ['window', 'door', 'window'][i % 3], back: 'white', ends: 'hip' }],
  [[-45.6, -66, -38.1, -35], UP, { h: 3.7, rise: 2, floor: 0.6, below: 2.2, front: (i) => ['window', 'door', 'window'][i % 3], back: 'white', ends: 'hip' }],
  [[20.2, -66.5, 46.8, -59.2], UP, { h: 3.7, rise: 2, floor: 0.6, below: 2.2, front: (i) => ['window', 'door', 'window'][i % 3], back: 'white', ends: 'hip' }],
  [[39.2, -66.5, 46.8, -36.4], UP, { h: 3.7, rise: 2, floor: 0.6, below: 2.2, front: 'white', back: (i) => ['window', 'door', 'window'][i % 3], ends: 'hip' }],
  // Round the lower court.
  [[-66.1, -30.3, -49.8, -24.5], 0.4, {}],
  [[-66, -30.3, -60.4, 34.5], 0, { ends: 'hip' }],
  [[51, -31.8, 69.5, -26.2], 0.4, {}],
  [[64.2, -31.8, 69.6, -19.6], 0, { ends: 'hip' }],
  [[64.4, -20.2, 69.7, -8], 0, { h: 3.8, rise: 2.1, front: (i) => (i === 1 || i === 2 ? 'door' : 'window'), back: (i) => (i === 1 || i === 2 ? 'door' : 'window') }],
  [[64.4, -8.3, 69.3, 32], 0, {}],
  [[64.2, 44.2, 69.4, 70], 0, { ends: 'hip' }],
  [[36, 64.6, 69.4, 70], 0, { ends: 'hip' }],
  [[-65.8, 46.8, -60.5, 70], 0, { ends: 'hip' }],
  [[-65.8, 65, -30.8, 70], 0, { ends: 'hip' }],
  // The short galleries across the ends of the gate's wings.
  [[30.2, 52.4, 36.1, 70], 0, { h: 3.7, rise: 2.2, end: 'door' }],
  [[-30.9, 52.4, -24.6, 70], 0, { h: 3.7, rise: 2.2, end: 'door' }],
  // From the side halls to the galleries behind them.
  [[-60.8, 14.7, -57, 22.1], 0, { h: 3.2, rise: 1.3, dir: 'x', eave: 1 }],
  [[60.2, 13.3, 64.6, 19.6], 0, { h: 3.2, rise: 1.3, dir: 'x', eave: 1 }],
];
// The covered ways round the innermost court, in grey.
const INNER = [
  [[15.4, -95.3, 30, -85.5], UP, { h: 3.8, rise: 2.4, floor: 0.6 }],
  [[29.7, -95.3, 39, -85], UP, { h: 3.4, rise: 2.4, floor: 0.6, dir: 'z' }],
  [[23.3, -88, 29.6, -66.4], UP, { h: 3.4, rise: 1.8, floor: 0.6 }],
  [[-30.9, -94.8, -17.1, -85], UP, { h: 3.8, rise: 2.4, floor: 0.6 }],
  [[-29.4, -88, -23.2, -66], UP, { h: 3.4, rise: 1.8, floor: 0.6 }],
  [[-40.2, -92.4, -32.4, -85.5], UP - 0.6, { h: 3.2, rise: 1.8, eave: 0.9, front: 'white', back: 'white' }],
  [[15.5, -120.8, 22.9, -114.9], UP - 0.4, { h: 3.4, rise: 1.8, eave: 0.9, front: 'white', back: 'white' }],
  [[-24.1, -120.8, -16.3, -113.4], UP - 0.4, { h: 3.4, rise: 2, eave: 0.9, front: 'white', back: 'white' }],
];

// The shrine's office range east of the galleries, plain grey-roofed blocks read from the orthophoto.
const OFFICES = [
  [[71.3, -0.4, 82, 20], 0, { h: 4.4, rise: 3.4, dir: 'z' }],
  [[78.5, 7.4, 85.4, 15.6], 0, { h: 4, rise: 2.4, dir: 'x' }],
  [[71.8, 19.4, 79.6, 24.2], 0, { h: 4, rise: 2.4, dir: 'z', front: 'white', back: 'white' }],
  [[71.3, 23.5, 85, 47.2], 0, { h: 4.4, rise: 3.8, dir: 'z' }],
  [[79, 38.7, 89.3, 47.2], 0, { h: 4, rise: 2.6, dir: 'x' }],
  [[73.3, 48.6, 82.6, 72], 0, { h: 4.2, rise: 2.9, dir: 'z' }],
  [[78, 48.6, 98, 58.6], 0, { h: 4.2, rise: 2.9, dir: 'x' }],
  [[91.4, 49.5, 100.6, 68.6], 0, { h: 4.2, rise: 3, dir: 'z' }],
  [[71.1, 64.6, 95, 78], 0, { h: 4.2, rise: 3.4, dir: 'x' }],
  [[82, 74, 89.3, 82], 0, { h: 3.8, rise: 2.2, dir: 'z' }],
  [[91.9, 69, 102.4, 93.9], 0, { h: 4.4, rise: 3.2, dir: 'z' }],
  [[96, 76.4, 112.8, 93.9], 0, { h: 4.4, rise: 4.2, dir: 'x' }],
  [[106, 72.4, 118.6, 77], 0, { h: 3.6, rise: 1.4, dir: 'x', eave: 0.8, front: 'white', back: 'white' }],
];
// The short passages from the galleries to them.
const PASSAGES = [[[69, 1.6, 71.6, 7.8], 0, { h: 3.2, rise: 1.2, dir: 'x', eave: 0.8, front: 'white', back: 'white' }], [[69.4, 35.8, 71.6, 41.1], 0, { h: 3.2, rise: 1.2, dir: 'x', eave: 0.8, front: 'white', back: 'white' }]];

/** The inner worship hall, the hall of prayers and the main sanctuary of 1979. */
function sanctuary(out, detail) {
  const f = frame(-0.85, -88.95, UP),
    look = G.look;
  G.walls(out, f, 13.4, 5, 0.9, 4.6, 5.6, 9, 3, [(i) => (i > 2 && i < 6 ? 'dark' : 'window'), 'window', 'window', 'window'], detail, { width: 0.36 });
  G.base(out, f, 14.6, 6.2, -2, 0.9);
  irimoya(out, 'copper', f, { hx: 16.35, hz: 7.85, yE: 5.6, yR: 11.4, gx: 13.4, gable: 0.6, sag: 0.32, lift: 0.5, verge: 0.5 }, detail, look([14, 5.6, 0.3], { thick: 0.45 }));
  G.top(out, f, 13.8, 11.35, 0.5, 0.5, detail);
  // The hall of prayers, its ridge running back to the sanctuary.
  const g = frame(-0.85, -98, UP, [1, 0]);
  box(out, 'plaster', g, [-4.4, -1.6, -5.4], [2.6, 5, 5.4], WHITE, { top: false });
  irimoya(out, 'copper', g, { hx: 5.2, hz: 7.55, yE: 5, yR: 8.6, gx: 5, gable: 1, sag: 0.3, lift: 0, verge: 0.2 }, Math.min(detail, 2), look([2.6, 5.4, 0.3, 5]));
  // The sanctuary: seven bays under a flowing roof.
  const h = frame(-0.85, -107.6, UP),
    X = 8.6;
  G.base(out, h, 10, 6.4, -2, 0.8);
  const sec = nagareSection(-6.8, 7.8, -3, 12, 8.6, 5.4, detail);
  sectionRoof(out, 'copper', h, sec, 10.55, detail, { color: GREY, edge: GREYEDGE, thick: 0.5, under: ['paint', RED], board: ['paint', RED], plate: detail > 1 ? GOLD : null, lift: 0.2 });
  box(out, 'plaster', h, [-X, 0.7, -4.6], [X, 6.9, 2.2], WHITE, { top: false });
  if (detail) around(frame(-0.85, -108.8, UP), X, 3.4).forEach((S, k) => G.run(out, S, 0, S.length, k % 2 ? 2 : 7, 1.6, 6.2, detail, k === 0 ? 'shutter' : 'beams'));
  for (const e of [-1, 1]) {
    // The wall runs up into the gable.
    const y = (z) => { for (let i = 0; i + 1 < sec.length; i++) if (z <= sec[i + 1][0]) return sec[i][1] + ((sec[i + 1][1] - sec[i][1]) * (z - sec[i][0])) / (sec[i + 1][0] - sec[i][0]) - 0.55; return 5; };
    const zs = [-4.6, ...sec.map((p) => p[0]).filter((v) => v > -4.4 && v < 2), 2.2];
    for (let i = 0; i + 1 < zs.length; i++) {
      const q = [[e * (X + 0.02), 6.7, zs[i + 1]], [e * (X + 0.02), 6.7, zs[i]], [e * (X + 0.02), Math.max(6.75, y(zs[i])), zs[i]], [e * (X + 0.02), Math.max(6.75, y(zs[i + 1])), zs[i + 1]]];
      if (e < 0) q.reverse();
      quad(out, 'plaster', h, ...q, WHITE);
    }
  }
  if (detail > 1) for (let i = 0; i < 4; i++) post(out, 'paint', h, -X + (2 * X * i) / 3, 6.4, 0.7, 5.6, 0.24, detail === 3 ? 8 : 5, RED);
  if (detail) G.top(out, h, 10.4, 11.95, 0.7, 0.6, detail, { z: -3 });
}

/** The pale green roof between the Daigokuden and the inner worship hall. */
const L = kit({
  roof: ['copper', rgb('a3c0b6'), rgb('7f9c92'), rgb('7f9c92')],
  ridge: [rgb('8fada3'), rgb('8fada3'), rgb('a3c0b6')],
  post: ['paint', RED],
  wall: ['plaster', WHITE],
  under: ['paint', RED, RAFTER],
  dark: ['paint', DARK],
  door: ['paint', DEEP],
  bars: GREEN,
  stone: ['stone', STONE, PAVE],
});
const LINK = [[-14.3, -80.4, 13.1, -73.6], UP, { h: 4.3, rise: 1.7, floor: 0.9, front: 'dark', back: 'dark', ends: 'hip' }];
/** A white wall under a small grey roof. */
function fence(out, a, b, y, detail) {
  const f = frame(0, 0, y),
    S = side(f, a, b);
  slab(out, 'plaster', S, 0, S.length, -1.5, 2.2, -0.2, 0.2, WHITE, { bottom: false, top: false });
  if (detail > 1) for (const v of [0.1, 1.9]) slab(out, 'paint', S, 0, S.length, v, v + 0.22, -0.25, 0.25, RED, { ends: false });
  for (const s of [1, -1]) {
    const q = [S.q(-0.3, 2.15, s * 0.8), S.q(S.length + 0.3, 2.15, s * 0.8), S.q(S.length + 0.3, 2.75, 0), S.q(-0.3, 2.75, 0)],
      e = [S.q(-0.3, 2.1, 0), S.q(S.length + 0.3, 2.1, 0), S.q(S.length + 0.3, 2.15, s * 0.8), S.q(-0.3, 2.15, s * 0.8)];
    if (s < 0) for (const l of [q, e]) l.reverse();
    quad(out, 'copper', f, ...q, GREY);
    quad(out, 'copper', f, ...e, GREYEDGE);
  }
}

/** The gravel courts, the wall between them with its balustrade, and the ramps at both ends. */
function courts(out, detail) {
  const f = frame(0, 0, 0);
  box(out, 'stone', f, [-42, -1.5, -9], [46, 0.08, 48], GRAVEL);
  box(out, 'stone', f, [-12, -1.5, 66], [15, 0.08, 94], rgb('c9c7c0'));
  box(out, 'stone', f, [-39.5, -1.5, -60], [41, UP, -8], STONE, { topColor: GRAVEL });
  box(out, 'stone', f, [-44, -1.5, -122], [44, UP - 0.1, -60], STONE, { topColor: rgb('b9b1a0') });
  // Smooth ramps up to the outer parts of the upper court.
  for (const x of [-35.5, 35.5]) {
    const [a, b, y0, y1, z0, z1] = [x - 1.9, x + 1.9, 0.06, UP + 0.02, -3.4, -8.05];
    quad(out, 'stone', f, [a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1], PAVE);
    tri(out, 'stone', f.p(b, y0, z0), f.p(b, y0, z1), f.p(b, y1, z1), STONE);
    tri(out, 'stone', f.p(a, y0, z1), f.p(a, y0, z0), f.p(a, y1, z1), STONE);
  }
  const S = side(f, [-19.1, -8.25], [19.4, -8.25]);
  slab(out, 'stone', S, -0.2, S.length + 0.2, 0, UP + 0.12, -0.3, 0.12, rgb('a9a499'), { bottom: false });
  railing(out, f, [[-19.1, -12.7], [-19.1, -8.25], [19.4, -8.25], [19.4, -12.7]], UP + 0.12, detail, { color: MAROON, slot: 'paint', h: 0.85, caps: false, gap: 1.48 });
  const g = S.length / 26;
  if (detail === 3) for (let i = 0; i <= 26; i++) for (const y of [0.2, 0.68]) flat(out, 'paint', S, Math.max(0, g * i - 0.17), Math.min(S.length, g * i + 0.17), UP + 0.12 + y, UP + 0.12 + y + 0.2, 0.1, GOLD);
  // The basins of the dragon and the tiger.
  if (detail > 1) for (const [x, z] of [[-19.6, 34.2], [24, 33.8]]) {
    const n = 8,
      a = Math.PI / 8;
    lathe(out, 'stone', [x, z], [[0, 2.5, 2.5], [0.2, 2.5, 2.5]], n, STONE, { rotation: a });
    lathe(out, 'stone', [x, z], [[0.2, 2, 2], [0.85, 2.05, 2.05]], n, rgb('9d998e'), { rotation: a });
    box(out, 'stone', frame(x, z, 0), [-0.55, 0.8, -0.55], [0.55, 1.35, 0.55], rgb('7d776c'));
    lathe(out, 'stone', [x, z], [[1.35, 0.55, 0.5], [1.9, 0.5, 0.42], [2.4, 0.34, 0.4], [2.75, 0.4, 0.45], [3.05, 0.12, 0.15]], detail === 3 ? 10 : 6, BRONZE);
  }
  // The water pavilion outside the gate.
  const w = frame(-22.4, 87.85, 0, [1, 0]);
  box(out, 'stone', w, [-3.6, -1, -2.4], [3.6, 0.12, 2.4], PAVE);
  if (detail) for (const u of detail > 1 ? [-3, 0, 3] : [-3, 3]) for (const v of [-1.75, 1.75]) post(out, 'paint', w, u, v, 0.1, 3, 0.18, pick(detail, 0, 4, 6, 10), RED);
  box(out, 'paint', w, [-3.3, 2.75, -1.95], [3.3, 3.15, 1.95], RED, { bottom: true });
  if (detail > 1) box(out, 'stone', w, [-2, 0.1, -0.8], [2, 0.75, 0.8], rgb('6f6b62'));
  irimoya(out, 'tile', w, { hx: 4.65, hz: 3.2, yE: 3.2, yR: 5.3, gx: 4.3, gable: 1, sag: 0.3, lift: 0.25, verge: 0.3 }, detail, K.look([3.2, 1.9, 0.3, 3.2], { thick: 0.3, rafters: 0.45 }));
  if (detail > 1) K.top(out, w, 4.5, 5.25, 0.35, 0.35, 2);
}

/** The great torii of 1929: concrete painted vermilion, gilt caps, 24.4 m high over the road. */
function torii(out, detail) {
  const y = -1.6,
    f = frame(23.1, 377.9, y, [0.06, 1]),
    H = 24.4,
    half = 9.1,
    n = pick(detail, 6, 10, 18, 32),
    c = pick(detail, 2, 4, 8, 16);
  for (const s of [-1, 1]) {
    const p = f.xz(s * half, 0);
    lathe(out, 'stone', p, [[y - 3.5, 2.02, 2.02], [y + 2.7, 2.02, 2.02]], n, rgb('c9c2b5'));
    // The posts lean in a little and narrow toward the top.
    const ring = (h, r) => Array.from({ length: n }, (_, i) => { const a = (-i / n) * 2 * Math.PI; return [s * (half - (h - 2.7) * 0.022) + Math.cos(a) * r, h, Math.sin(a) * r]; });
    const A = ring(2.6, 1.8),
      B = ring(20.7, 1.42),
      cap = [ring(19.7, 1.52), ring(20.75, 1.56)];
    for (let i = 0; i < n; i++) { const k = (i + 1) % n; quad(out, 'paint', f, A[i], A[k], B[k], B[i], TORII); if (detail > 1) quad(out, 'paint', f, cap[0][i], cap[0][k], cap[1][k], cap[1][i], GOLD); }
  }
  box(out, 'paint', f, [-13.6, 16.2, -0.75], [13.6, 18.2, 0.75], TORII, { bottom: true });
  box(out, 'paint', f, [-1.25, 18.1, -0.65], [1.25, 20.9, 0.65], TORII);
  bow(out, 'paint', f, 15.6, 20.5, 22.4, 1.15, 0.75, TORII, c, { slant: 0.12 });
  bow(out, 'paint', f, 16.7, 22.2, 23.6, 1.6, 0.8, TORII, c, { slant: 0.25 });
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    box(out, 'paint', f, [s * 13.6 - 0.1, 16.1, -0.85], [s * 13.6 + 0.1, 18.3, 0.85], GOLD, { bottom: true });
    box(out, 'paint', f, [s * 15.75 - 0.12, 21.15, -1.25], [s * 15.75 + 0.12, 23.05, 1.25], GOLD, { bottom: true });
    box(out, 'paint', f, [s * 16.95 - 0.12, 22.9, -1.7], [s * 16.95 + 0.12, 24.5, 1.7], GOLD, { bottom: true });
  }
  // Chrysanthemum crests on both faces.
  const m = detail === 3 ? 16 : 8;
  for (const d of [1, -1]) for (const x of [-8.7, 0, 8.7]) for (let i = 0; i < m; i++) {
    const p = (k) => [x + 0.68 * Math.cos((k / m) * 2 * Math.PI), 21.75 + 0.68 * Math.sin((k / m) * 2 * Math.PI), d * 1.28],
      q = [[x, 21.75, d * 1.4], p(i), p(i + 1)];
    if (d < 0) q.reverse();
    tri(out, 'paint', ...q.map((v) => f.p(...v)), GOLD);
  }
}

/** A gallery as a plain box under a plain hipped roof. */
function long(out, kitOf, [x0, z0, x1, z1], y, o, wall = rgb('d5836a')) {
  const along = o.dir ? o.dir === 'x' : x1 - x0 >= z1 - z0,
    hx = (along ? x1 - x0 : z1 - z0) / 2,
    hz = (along ? z1 - z0 : x1 - x0) / 2,
    h = o.h ?? 3.4;
  kitOf.far(out, frame((x0 + x1) / 2, (z0 + z1) / 2, y, along ? [0, 1] : [1, 0]), hx, hz, hx - hz * 0.4, -1.4 - y, h, h + (o.rise ?? 1.9) + 0.4, hx - 0.9, hz - 0.9, wall);
}

function build(out, detail) {
  courts(out, detail);
  for (const [r, y, o] of GALLERIES) K.gallery(out, r, y, o, detail);
  // The inner ways are seen over the galleries only, so they stay a level plainer.
  for (const [r, y, o] of INNER) detail > 1 ? G.gallery(out, r, y, o, detail - 1) : long(out, G, r, y, o, rgb('dfb7a2'));
  L.gallery(out, ...LINK, Math.min(detail, 2));
  for (const [r, y, o] of [...OFFICES, ...PASSAGES]) detail > 2 ? G.gallery(out, r, y, o, 1) : long(out, G, r, y, o, rgb('dfb7a2'));
  if (detail) for (const [a, b] of [[[23, -115], [23, -96]], [[-20, -113.4], [-20, -95]], [[-16, -120.2], [15.5, -120.2]]]) fence(out, a, b, UP - 0.1, detail);
  gate(out, 64, 31.8, 69.8, 44.5, detail);
  gate(out, -66.1, 34.3, -60.3, 47, detail);
  otenmon(out, detail);
  wing(out, 1, detail);
  wing(out, -1, detail);
  daigokuden(out, detail);
  corner(out, -41.95, -27.1, 8.05, detail);
  corner(out, 42.9, -28.55, 8.15, detail);
  sideHall(out, -48.75, 18.4, [1, 0], 13.9, 8.55, detail);
  sideHall(out, 51.45, 16.65, [-1, 0], 14.65, 9.05, detail);
  sanctuary(out, detail === 2 ? 1 : detail);
  torii(out, detail);
}

/** From kilometres away: plain roofs round pale courts, and the torii. */
function skyline(out) {
  const f0 = frame(0, 0, 0);
  box(out, 'stone', f0, [-42, -1.5, -9], [46, 0.08, 48], GRAVEL);
  box(out, 'stone', f0, [-39.5, -1.5, -60], [41, UP, -8], GRAVEL);
  for (const [r, y, o] of GALLERIES.slice(0, 16)) long(out, K, r, y, o);
  long(out, K, [10.5, 54.8, 30.4, 61.7], 0, { h: 3.9, rise: 1.7 });
  long(out, K, [-24.8, 54.8, -7.3, 61.7], 0, { h: 3.9, rise: 1.7 });
  for (const [r, y, o] of INNER) long(out, G, r, y, o);
  for (const [r, y, o] of OFFICES.filter(([a]) => (a[2] - a[0]) * (a[3] - a[1]) > 150)) long(out, G, r, y, o);
  long(out, L, ...LINK);
  long(out, K, [64, 31.8, 69.8, 44.5], 0, { h: 4.1, rise: 2.3 });
  long(out, K, [-66.1, 34.3, -60.3, 47], 0, { h: 4.1, rise: 2.3 });
  const gate2 = frame(1.6, 58.75, 0);
  for (const s of [-1, 1]) box(out, 'plaster', gate2, [s * 7.3 - 1.8, -1.5, -3.4], [s * 7.3 + 1.8, 7, 3.4], rgb('d5836a'), { top: false });
  K.far(out, gate2, 13, 7.35, 9, 6.4, 7.2, 10.5, 9, 3.6);
  K.far(out, gate2, 11.9, 5.9, 8.8, 9, 12.6, 18.4, 7.9, 2.5);
  K.far(out, frame(-0.6, -62.55, 0), 21, 10.75, 17, -0.8, 8.8, 16.9, 16.6, 6, rgb('b4644a'));
  for (const [x, z] of [[-41.95, -27.1], [42.9, -28.55]]) {
    const f = frame(x, z, UP);
    K.far(out, f, 8.1, 8.1, 3, -1.6, 5, 7.9, 4.9, 4.9, rgb('d5836a'));
    K.far(out, f, 5.9, 5.9, 2, 7, 9, 10.6, 4.4, 4.4);
    K.far(out, f, 3.25, 3.25, 2, 9, 11.4, 14.2, 1.9, 1.9);
  }
  K.far(out, frame(-48.75, 18.4, 0, [1, 0]), 13.9, 8.55, 10.4, -1.5, 4.8, 11.7, 10.7, 5.4, rgb('b4644a'));
  K.far(out, frame(51.45, 16.65, 0, [-1, 0]), 14.65, 9.05, 11.2, -1.5, 4.8, 11.7, 11.4, 5.9, rgb('b4644a'));
  G.far(out, frame(-0.85, -88.95, UP), 16.35, 7.85, 13.6, -2.4, 5.4, 11.9, 13.4, 5, rgb('d5836a'));
  G.far(out, frame(-0.85, -98, UP, [1, 0]), 5.2, 7.55, 5, -2.4, 4.8, 8.7, 4.4, 5.4, rgb('d5836a'));
  G.far(out, frame(-0.85, -107.6, UP), 10.55, 7.7, 10, -2.4, 6, 12.4, 8.6, 4.6, rgb('d5836a'));
  torii(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'plaster', 'tile', 'copper', 'paint'] });
export const raw = { skyline, district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
