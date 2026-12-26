/**
 * Amalienborg, Copenhagen: Nicolai Eigtved's four matching rococo palaces round an octagonal court,
 * with Jacques Saly's equestrian statue of Frederik V in its middle.
 *
 * Frame (footprint.json): the statue stands at the origin and each palace closes one axis of the frame,
 * its front 63 m from the statue (north palace at -Z, east palace at +X). Every palace is the same
 * drawing turned a quarter: a main block of eleven bays with a columned frontispiece, balustrade,
 * urns and a black hipped roof, and on each side a gated link that leads at 45 degrees to a corner
 * pavilion on the street. Plan and levels follow the mapped parts; window positions are read from the
 * photographs listed in reference-observations.json.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.6 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STONE = rgb('d2c5a8'),
  PALE = rgb('ddd3bb'),
  SHADE = rgb('b9ab8c'),
  AGED = rgb('8e8775'),
  ROOF = rgb('3a3b40'),
  COPPER = rgb('86a99a'),
  BRONZE = rgb('84b3a2'),
  WHITE = rgb('f1efe6'),
  GLASS = rgb('6f7e8a'),
  DOOR = rgb('3c4d4d'),
  OCHRE = rgb('b07c36'),
  RED = rgb('9c2b28'),
  MARBLE = rgb('e6e3da'),
  RELIEF = rgb('4a6a5e'),
  GRANITE = rgb('b4b1a8'),
  IRON = rgb('2c2f30');

const FRONT = 63; // distance of the fronts from the statue
const HALF = 23.6,
  DEEP = 19.9;

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** Head points of a segmental or round arch from the left springing to the right one. */
function curve(half, rise, steps) {
  if (rise <= 0) return [[-half, 0], [half, 0]];
  const R = (half * half + rise * rise) / (2 * rise),
    a = Math.asin(Math.min(1, half / R));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / steps;
    return [R * Math.sin(t), R * Math.cos(t) - (R - rise)];
  });
}

/** A sash window or door: white frame and bars on grey glass, in a stone surround up close. */
function sash(out, F, u, low, high, width, detail, { rise = 0, bars = 2, cross = 2, slot = 'glass', color = GLASS, paint = WHITE } = {}) {
  const h = width / 2,
    d = detail < 2 ? 0.12 : 0.05;
  const steps = detail < 2 || rise === 0 ? 1 : detail === 2 ? 2 : rise > 0.5 ? 8 : 3;
  const head = detail < 2 ? [[-h, 0], [h, 0]] : curve(h, rise, steps);
  const y = detail < 2 ? high - rise * 0.3 : high - rise;
  const ring = [[-h, low - y], [h, low - y], ...head.slice().reverse()];
  fan(out, slot, ring.map(([a, b]) => F.P(u + a, y + b, d)), detail < 2 && slot === 'glass' ? rgb('8c98a0') : color);
  if (detail < 2) return;
  if (detail === 2) {
    // From the street: the white casement round the glass, one mullion and one transom.
    const fine = high - low > 2;
    const t = fine ? 0.16 : 0.12;
    const f = (a, b, p, q) => flat(out, 'door', F, u + a, u + b, p, q, 0.12, paint);
    f(-h - t, -h, low, y);
    f(h, h + t, low, y);
    f(-h - t, h + t, y, y + t);
    if (fine) f(-h, h, (low + y) / 2 - 0.08, (low + y) / 2 + 0.08);
    if (bars > 0 && fine) f(-0.08, 0.08, low, y);
    return;
  }
  const out1 = [[-h - 0.2, low - y - 0.15], ...head.map(([a, b]) => [a * (1 + 0.2 / h), b + 0.2]), [h + 0.2, low - y - 0.15]];
  const in1 = [[-h, low - y], ...head, [h, low - y]];
    for (let i = 0; i + 1 < out1.length; i++) {
      quad4(out, 'trim', F.P(u + out1[i][0], y + out1[i][1], 0.14), F.P(u + in1[i][0], y + in1[i][1], 0.14), F.P(u + in1[i + 1][0], y + in1[i + 1][1], 0.14), F.P(u + out1[i + 1][0], y + out1[i + 1][1], 0.14), PALE);
      quad4(out, 'trim', F.P(u + out1[i][0], y + out1[i][1], 0), F.P(u + out1[i][0], y + out1[i][1], 0.14), F.P(u + out1[i + 1][0], y + out1[i + 1][1], 0.14), F.P(u + out1[i + 1][0], y + out1[i + 1][1], 0), PALE);
    }
    fbox(out, 'trim', F, u - h - 0.28, u + h + 0.28, low - 0.24, low - 0.02, 0, 0.24, PALE);
  const w = 0.07;
  const bar = (a, b, p, q) => flat(out, 'door', F, u + a, u + b, p, q, 0.1, paint);
  bar(-h, -h + w * 1.6, low, y);
  bar(h - w * 1.6, h, low, y);
  bar(-h, h, y - w, y + w);
  bar(-h, h, low, low + w * 1.6);
  for (let i = 1; i <= bars; i++) {
    const x = -h + (width * i) / (bars + 1);
    bar(x - w * 0.7, x + w * 0.7, low, y + (rise > 0.5 ? rise * 0.75 : 0));
  }
  for (let i = 1; i <= cross; i++) bar(-h, h, low + ((y - low) * i) / (cross + 1) - w * 0.6, low + ((y - low) * i) / (cross + 1) + w * 0.6);
}

/** An urn on a parapet; from farther off a small faceted knob. */
function urn(out, [x, , z], y, detail, h = 1.9) {
  const r = h * 0.24;
  const list =
    detail === 3
      ? [[y, r, r], [y + h * 0.16, r * 0.5, r * 0.5], [y + h * 0.42, r * 1.15, r * 1.15], [y + h * 0.6, r * 1.2, r * 1.2], [y + h * 0.68, r * 0.7, r * 0.7], [y + h * 0.8, r * 0.75, r * 0.75], [y + h, r * 0.1, r * 0.1]]
      : detail === 2
        ? [[y, r * 0.8, r * 0.8], [y + h * 0.55, r * 1.15, r * 1.15], [y + h, r * 0.15, r * 0.15]]
        : [[y, r * 1.2, r * 1.2], [y + h, 0, 0]];
  lathe(out, 'trim', [x, z], list, detail === 3 ? 7 : 4, AGED);
}

/** A standing figure on the balustrade. */
function figure(out, slot, [x, , z], y, h, sides, color) {
  const r = h * 0.17;
  lathe(out, slot, [x, z], [[y, r, r], [y + h * 0.45, r * 0.8, r * 0.8], [y + h * 0.78, r, r], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.92, r * 0.5, r * 0.5], [y + h, r * 0.2, r * 0.2]], sides, color);
}

/** Parapet along a facade with its row of oval openings. */
function parapet(out, F, a, b, y, Y, detail, color = AGED) {
  fbox(out, 'trim', F, a, b, y, detail < 2 ? Y : Y - 0.22, -0.5, 0, color);
  if (detail < 2) return;
  fbox(out, 'trim', F, a, b, Y - 0.22, Y + 0.04, -0.62, 0.14, SHADE, { bottom: true });
  if (detail < 3) return;
  const n = Math.max(1, Math.round((b - a) / 0.95)),
    s = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + s * (i + 0.5),
      m = (y + Y - 0.2) / 2;
    if (i % 6 === 5) continue;
    fan(out, 'door', [F.P(u, m - 0.36, 0.05), F.P(u + 0.2, m, 0.05), F.P(u, m + 0.36, 0.05), F.P(u - 0.2, m, 0.05)], rgb('4d4a42'));
  }
}

/** One quarter of the court: the palace whose outward direction is [ox, oz]. */
function palace(out, [ox, oz], annex, detail, door = DOOR) {
  const F = facade([ox * FRONT, oz * FRONT], [-oz, ox]);
  const L = (u, d) => {
    const p = F.P(u, 0, d);
    return [p[0], p[2]];
  };
  const wall = (a, b) => wallFace(L(...a), L(...b));
  // Main block, frontispiece, cornice, balustrade and hipped roof.
  extrude(out, 'stone', [L(-HALF, 0), L(HALF, 0), L(HALF, -DEEP), L(-HALF, -DEEP)], -1.2, 15.9, STONE);
  const sides = [
    [F, HALF],
    [wall([HALF, 0], [HALF, -DEEP]), DEEP / 2],
    [wall([HALF, -DEEP], [-HALF, -DEEP]), HALF],
    [wall([-HALF, -DEEP], [-HALF, 0]), DEEP / 2],
  ].map(([G, h], i) => (i === 0 ? { G, h } : { G: { ...G, P: (u, y, d) => G.P(u + h, y, d) }, h }));
  const c = 7.85;
  fbox(out, 'stone', F, -c, c, -1.2, 15.9, -0.5, 1.5, STONE);
  sides.forEach(({ G, h }, k) => {
    // Rows of windows: basement, ground floor, piano nobile and mezzanine.
    const at = k % 2 === 0 ? [-21.2, -17.5, -13.4, -9.8, 9.8, 13.4, 17.5, 21.2] : [-7.8, -3.9, 0, 3.9, 7.8];
    if (k === 2) at.push(-5.4, 0, 5.4);
    for (const u of at) {
      if (detail === 0) {
        if (k === 0) for (const [y, Y] of [[2.6, 5.2], [7.2, 10.4]]) sash(out, G, u, y, Y, 1.7, 0);
        else if (k === 2 && Math.abs(u) > 9) sash(out, G, u, 7.2, 10.4, 1.7, 0);
        else if (k % 2 === 1 && Math.abs(u) > 3) sash(out, G, u, 7.2, 10.4, 1.7, 0);
        continue;
      }
      if (detail > 1) sash(out, G, u, 0.45, 1.25, 1.5, detail === 3 ? 2 : 1, { bars: 1 });
      sash(out, G, u, 2.6, 5.2, 1.6, detail, { rise: 0.24 });
      sash(out, G, u, 7.2, 10.4, 1.6, detail, { cross: 3 });
      sash(out, G, u, 12.7, 14, 1.6, detail === 2 && k > 0 ? 1 : detail, { cross: 1 });
      // Carved panels over the outer windows.
      if (detail === 3 && k === 0 && Math.abs(u) > 15) fbox(out, 'trim', G, u - 0.7, u + 0.7, 11.2, 12, 0, 0.16, PALE, { bottom: true });
    }
    if (detail > 0) {
      fbox(out, 'trim', G, -h, h, 15, 15.9, 0, 0.55, SHADE, { bottom: true });
      parapet(out, G, -h, h, 15.9, 17.3, detail);
    }
    if (detail > 1) {
      fbox(out, 'trim', G, -h, h, 6.1, 6.5, 0, 0.22, PALE);
      fbox(out, 'trim', G, -h, h, 14.5, 14.8, 0, 0.2, PALE);
      fbox(out, 'trim', G, -h, h, -1.2, 0.35, 0, 0.2, SHADE);
      fbox(out, 'trim', G, -h, h, 1.6, 1.8, 0, 0.14, PALE);
      // Giant pilaster strips at the corners and beside the outer pairs of windows.
      if (k % 2 === 0)
        for (const s of [-1, 1])
          for (const u of [15.4, 22.9]) fbox(out, 'trim', G, s * u - 0.45, s * u + 0.45, 6.5, 14.5, 0, 0.16, PALE);
    }
  });
  if (detail === 0) {
    const top = [[-HALF, 0], [HALF, 0], [HALF, -DEEP], [-HALF, -DEEP]];
    extrude(out, 'trim', top.map(([u, d]) => L(u * 1.01, d + (d < -1 ? -0.3 : 0.3))), 15.5, 17.2, AGED, { bottom: true });
  }
  hip(out, L, [-HALF + 1.6, HALF - 1.6], [-1.6, -DEEP + 1.6], 15.9, 24.2, 9.4, ROOF);
  for (const u of detail === 0 ? [] : [-12, -4.9, 4.9, 12]) {
    const p = facade(L(u, -DEEP / 2), [-oz, ox]);
    fbox(out, 'stone', p, -0.75, 0.75, 22, 26.4, -0.55, 0.55, SHADE);
    if (detail > 1) fbox(out, 'trim', p, -0.9, 0.9, 26.1, 26.6, -0.7, 0.7, PALE, { bottom: true });
  }
  frontispiece(out, F, c, detail, door);
  for (const s of [-1, 1]) wing(out, L, s, detail);
  // The low lodge behind one of the links.
  if (detail > 0) {
    const s = annex;
    const ring = [[30.6, -4.6], [33.8, -1.4], [36.9, -4.4], [33.6, -7.8]].map(([u, d]) => L(u * s, d));
    extrude(out, 'stone', ring, -1.2, 6.5, SHADE, { topSlot: 'copper', topColor: COPPER });
  }
}

/** Hipped roof over a rectangle given in palace coordinates, with its ridge along u. */
function hip(out, L, [u0, u1], [d0, d1], y, Y, inset, color, slot = 'roof') {
  const m = (d0 + d1) / 2;
  const P = (u, d, h) => {
    const p = L(u, d);
    return [p[0], h, p[1]];
  };
  const [a, b, c, d] = [P(u0, d0, y), P(u1, d0, y), P(u1, d1, y), P(u0, d1, y)];
  const r0 = P(u0 + inset, m, Y),
    r1 = P(u1 - inset, m, Y);
  if (u1 - u0 - 2 * inset < 0.1) {
    const top = P((u0 + u1) / 2, m, Y);
    for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) tri(out, slot, p, q, top, color);
    return;
  }
  quad4(out, slot, a, b, r1, r0, color);
  quad4(out, slot, c, d, r0, r1, color);
  tri(out, slot, b, c, r1, color);
  tri(out, slot, d, a, r0, color);
}

/** The three middle bays: doors, balconies, tall round-headed windows, eight Ionic columns, the arms. */
function frontispiece(out, F, c, detail, door) {
  const G = { ...F, P: (u, y, d) => F.P(u, y, d + 1.5) };
  const bay = [-5, 0, 5];
  for (const u of bay) {
    sash(out, G, u, 0.45, 5, 1.9, detail, { rise: 0.55, bars: 1, slot: 'door', color: door, paint: door === DOOR ? rgb('5f7272') : rgb('93652a'), cross: 1 });
    sash(out, G, u, 7.3, 11.9, 2.1, detail, { rise: 1.05, cross: 3 });
    if (detail > 1) {
      fbox(out, 'trim', G, u - 1.7, u + 1.7, 6.2, 6.55, 0, 0.9, PALE, { bottom: true });
      fbox(out, 'door', G, u - 1.6, u + 1.6, 6.55, 7.4, 0.72, 0.8, rgb('3b3f3c'));
      if (detail === 3) {
        fbox(out, 'trim', G, u - 0.9, u + 0.9, 12.3, 13.1, 0, 0.3, PALE, { bottom: true });
        fbox(out, 'trim', G, u - 0.35, u + 0.35, 5.2, 6, 0, 0.35, PALE, { bottom: true });
      }
    }
  }
  const columns = detail === 0 ? [] : [-7.35, -6.6, -3, -2, 2, 3, 6.6, 7.35];
  for (const u of columns) {
    const p = G.P(u, 0, 0.55);
    if (detail === 1) {
      flat(out, 'trim', G, u - 0.36, u + 0.36, 6.5, 14.3, 0.4, PALE);
      continue;
    }
    lathe(out, 'trim', [p[0], p[2]], detail === 3 ? [[6.5, 0.52, 0.52], [6.9, 0.52, 0.52], [7, 0.4, 0.4], [13.4, 0.34, 0.34], [13.7, 0.5, 0.5], [14.3, 0.52, 0.52]] : [[6.5, 0.44, 0.44], [14.3, 0.38, 0.38]], detail === 3 ? 10 : 5, PALE);
  }
  if (detail > 0) {
    fbox(out, 'trim', G, -c - 0.1, c + 0.1, 14.3, 15.9, -0.6, 1.2, PALE, { bottom: true });
    parapet(out, { ...G, P: (u, y, d) => G.P(u, y, d + 1.1) }, -c - 0.1, c + 0.1, 15.9, 17.3, detail);
    fbox(out, 'trim', G, -c, c, 5.9, 6.5, -0.2, 0.5, SHADE, { bottom: true });
  }
  // The carved arms with the clock under them, trophies left and right, and the flag pole.
  const ring = detail > 1 ? [[-1.9, 17.2], [1.9, 17.2], [1.7, 18.6], [1.25, 19.8], [0.65, 20.5], [0, 21.1], [-0.65, 20.5], [-1.25, 19.8], [-1.7, 18.6]] : [[-1.9, 17], [1.9, 17], [0, 21.1]];
  const d0 = detail === 0 ? 0.2 : 0.95,
    d1 = d0 - 1;
  fan(out, 'trim', ring.map(([u, y]) => G.P(u, y, d0)), AGED);
  fan(out, 'trim', ring.slice().reverse().map(([u, y]) => G.P(u, y, d1)), AGED);
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, 'trim', G.P(a[0], a[1], d1), G.P(b[0], b[1], d1), G.P(b[0], b[1], d0), G.P(a[0], a[1], d0), AGED);
  }
  if (detail < 2) return;
  const n = detail === 3 ? 12 : 6;
  fan(out, 'door', Array.from({ length: n }, (_, i) => G.P(0.52 * Math.cos((i / n) * 2 * Math.PI), 16.55 + 0.52 * Math.sin((i / n) * 2 * Math.PI), 1.2)), WHITE);
  for (const s of [-1, 1]) {
    for (const [u, h] of [[2.9, 2], [6.9, 2]]) figure(out, 'trim', G.P(s * u, 0, 0.7), 17.3, h, detail === 3 ? 6 : 4, AGED);
    if (detail === 3) sphere(out, 'trim', G.P(s * 1.5, 18.6, 0.8), [0.8, 0.9, 0.6], SHADE, 6, 4);
  }
  const p = F.P(0, 0, -4.5);
  beam(out, 'trim', [p[0], 19, p[2]], [p[0], 32, p[2]], 0.16, 0.16, WHITE);
  if (detail === 3) {
    fbox(out, 'trim', F, -c, c, -1.2, 0.3, 1.5, 3, SHADE);
    fbox(out, 'trim', F, -c + 0.3, c - 0.3, 0.3, 0.45, 1.5, 2.4, SHADE);
  }
}

/** The link with its gate and the corner pavilion, turned 45 degrees toward the street. */
function wing(out, L, s, detail) {
  const p = (u, d) => L(u * s, d);
  const turn = (a, b) => (s > 0 ? wallFace(p(...a), p(...b)) : wallFace(p(...b), p(...a)));
  extrude(out, 'stone', [p(23, -0.9), p(30.4, 6.2), p(36.4, 0.4), p(30.3, -4.9), p(23, -4.9)], -1.2, 11.6, STONE, { topSlot: 'copper', topColor: COPPER });
  const box = [[30.1, 6.5], [36.2, 12.5], [45.7, 2.9], [39.6, -3.2]];
  extrude(out, 'stone', box.map((q) => p(...q)), -1.2, 12.6, STONE);
  const link = turn([23.5, -0.4], [30.3, 6.35]);
  const back = turn([36.3, 0.3], [30.3, -4.9]);
  const faces = [0, 1, 2, 3].map((i) => turn(box[i], box[(i + 1) % 4]));
  const rows = (G, at, gate) => {
    for (const u of at) {
      if (u !== gate) sash(out, G, u, 2.4, 5, 1.45, detail, { rise: detail > 1 ? 0.22 : 0 });
      sash(out, G, u, 7, 9.9, 1.45, detail, { cross: 3 });
      if (detail > 1 && u !== gate) sash(out, G, u, 0.45, 1.15, 1.3, detail === 3 ? 2 : 1, { bars: 1 });
    }
  };
  const third = (G, n) => Array.from({ length: n }, (_, i) => (G.length * (i + 0.5)) / n);
  if (detail === 0) {
    for (const [G, n] of [[faces[0], 2], [faces[1], 3]]) for (const u of third(G, n)) sash(out, G, u, 7, 9.9, 1.5, 0);
  } else {
    const gate = third(link, 3)[1];
    rows(link, third(link, 3), gate);
    sash(out, link, gate, -0.2, 4.4, 2.9, detail, { rise: 1, bars: 1, cross: 0, slot: 'door', color: DOOR, paint: rgb('46544f') });
    rows(back, third(back, 2));
    rows(faces[0], third(faces[0], 2));
    rows(faces[1], third(faces[1], 3));
    rows(faces[2], third(faces[2], 2));
    if (detail > 1) rows(faces[3], [third(faces[3], 3)[0]]);
    // The red sentry boxes at the gate.
    if (detail > 1)
      for (const e of [-1, 1]) {
        const F = { ...link, P: (u, y, d) => link.P(u + gate + e * 2.3, y, d) };
        fbox(out, 'door', F, -0.45, 0.45, -0.4, 2.7, 0.3, 1.2, RED);
        flat(out, 'glass', F, -0.28, 0.28, 0.3, 2.3, 1.27, rgb('2c2524'));
        const t = F.P(0, 0, 0.75);
        lathe(out, 'door', [t[0], t[2]], [[2.7, 0.7, 0.7], [3.4, 0.05, 0.05]], 4, RED, { rotation: Math.PI / 4 });
      }
  }
  // Bands, cornice, parapet, urns and the pavilion's roof.
  for (const [G, y] of [[link, 11.6], ...faces.map((f) => [f, 12.6])]) {
    if (detail === 0) continue;
    fbox(out, 'trim', G, -0.1, G.length + 0.1, y - 0.7, y, 0, 0.4, SHADE, { bottom: true });
    if (detail < 2) continue;
    fbox(out, 'trim', G, 0, G.length, 5.9, 6.25, 0, 0.2, PALE);
    fbox(out, 'trim', G, 0, G.length, -1.2, 0.35, 0, 0.18, SHADE);
    fbox(out, 'trim', G, 0, G.length, y, y + 0.45, -0.4, 0.05, AGED);
  }
  if (detail > 1) for (const t of [0.33, 0.67]) urn(out, link.P(link.length * t, 0, -0.2), 12.05, detail);
  if (detail > 0) for (const [u, d] of box) urn(out, [p(u * 0.992, d * 0.95)[0], 0, p(u * 0.992, d * 0.95)[1]], detail === 1 ? 12.6 : 13, detail);
  // Roof over the pavilion, in its own turned axes.
  const G = faces[1],
    w = faces[0].length;
  const M = (u, d) => {
    const q = G.P(u, 0, d);
    return [q[0], q[2]];
  };
  hip(out, M, [0.5, G.length - 0.5], [-0.5, -w + 0.5], 12.5, 18, w / 2 - 0.5, ROOF);
  if (detail > 0) fbox(out, 'stone', { ...G, P: (u, y, d) => G.P(u + G.length / 2, y, d - w / 2) }, -0.8, 0.8, 16.6, 19.7, -0.5, 0.5, SHADE);
}

/** Harsdorff's colonnade of 1794, which joins two of the palaces over Amaliegade. */
function colonnade(out, detail) {
  const F = wallFace([-36.5, 52.3], [-51, 37.8]);
  const n = F.length,
    deep = 9.5;
  for (const [a, b] of [[-0.6, 1.5], [n - 1.5, n + 0.6]]) fbox(out, 'stone', F, a, b, -1.2, 10.2, -deep, 0, STONE);
  fbox(out, 'trim', F, -0.6, n + 0.6, 10.1, 13.1, -deep, 0, PALE, { bottom: true });
  fbox(out, 'roof', F, -0.4, n + 0.4, 13.1, 13.6, -deep + 0.1, -0.1, ROOF);
  if (detail === 0) return;
  for (const d of [-0.75, -deep + 0.75])
    for (const u of [2.5, 7.65, n - 7.65, n - 2.5]) {
      const p = F.P(u, 0, d);
      const at = (list) => lathe(out, 'trim', [p[0], p[2]], list.map(([y, r]) => [y, r, r]), [0, 4, 6, 14][detail], PALE);
      at([[-0.4, 0.62], [9.6, 0.5]]);
      if (detail > 1) fbox(out, 'trim', F, u - 0.78, u + 0.78, 9.55, 10.12, d - 0.6, d + 0.6, PALE, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F, u - 0.75, u + 0.75, -1.2, 0.75, d - 0.72, d + 0.72, SHADE);
    }
  if (detail < 2) return;
  for (const G of [F, wallFace([-57.7, 44.5], [-43.2, 59])]) {
    fbox(out, 'trim', G, -0.6, G.length + 0.6, 12.6, 13.2, 0, 0.5, SHADE, { bottom: true });
    fbox(out, 'trim', G, 0.6, G.length - 0.6, 10.9, 11.05, 0, 0.12, SHADE, { bottom: true });
    if (detail === 3)
      for (let i = 0; i < 44; i++) flat(out, 'door', G, 1 + (i * (G.length - 2)) / 44, 1.22 + (i * (G.length - 2)) / 44, 12.2, 12.5, 0.07, SHADE);
  }
}

/**
 * Saly's horse and rider on the stepped marble plinth, facing the Marble Church. Marble and bronze use the plain
 * painted surface, because the shared stone and copper sheets would draw masonry joints over the figures.
 */
function statue(out, detail) {
  const a = Math.SQRT1_2;
  const F = facade([0, 0], [-a, a]); // ahead is (-1, -1), towards the church; the king's right is -u
  const box = (w, l, y, Y, color, bottom = true) => fbox(out, 'door', F, -w, w, y, Y, -l, l, color, { bottom });
  box(5.2, 7, -1.2, 0.35, MARBLE, false);
  if (detail > 1) {
    box(4.1, 5.8, 0.35, 0.65, MARBLE, false);
    box(3.3, 4.9, 0.65, 0.95, MARBLE, false);
  }
  box(2.2, 3.6, 0.3, 1.6, MARBLE, false);
  if (detail > 1) box(1.85, 3.25, 1.6, 1.9, MARBLE, false);
  box(1.55, 2.95, detail > 1 ? 1.9 : 1.6, 5.05, MARBLE, false);
  if (detail > 1) box(1.72, 3.12, 5.05, 5.28, MARBLE);
  box(2.05, 3.45, detail > 1 ? 5.28 : 5.05, 5.55, MARBLE);
  box(1.68, 3.05, 5.55, 5.96, MARBLE, false);
  box(1.55, 2.92, 5.96, 6.1, BRONZE, false);
  if (detail > 1) {
    // Two oval reliefs on each long side, an inscription at each end.
    const n = detail === 3 ? 20 : 8;
    const rims = detail === 3 ? [[1, 0.05, BRONZE], [0.88, 0.09, RELIEF]] : [[1, 0.06, RELIEF]];
    for (const s of [-1, 1]) {
      const G = facade([s * a * 1.55, -s * a * 1.55], [-s * a, -s * a]);
      const H = facade([s * a * 2.95, s * a * 2.95], [s * a, -s * a]);
      for (const c of [-1.48, 1.48])
        for (const [r, d, color] of rims) {
          const oval = Array.from({ length: n }, (_, i) => (2 * Math.PI * i) / n);
          fan(out, 'door', oval.map((t) => G.P(c + 0.7 * r * Math.cos(t), 3.45 + r * Math.sin(t), d)), color);
        }
      flat(out, 'door', H, -1.18, 1.18, 2.4, 4.5, 0.05, detail === 3 ? BRONZE : RELIEF);
      if (detail === 3) flat(out, 'door', H, -1.08, 1.08, 2.5, 4.4, 0.09, RELIEF);
    }
    if (detail === 3) {
      for (let i = 0; i < 28; i++) {
        // Granite posts of the chain round the plinth.
        const s = (i / 28) * 4 * (6.4 + 8.4);
        const q = s < 12.8 ? [-6.4 + s, 8.4] : s < 29.6 ? [6.4, 8.4 - (s - 12.8)] : s < 42.4 ? [6.4 - (s - 29.6), -8.4] : [-6.4, -8.4 + (s - 42.4)];
        const g = F.P(q[0], 0, q[1]);
        lathe(out, 'trim', [g[0], g[2]], [[-0.3, 0.21, 0.21], [0.75, 0.19, 0.19], [0.92, 0.07, 0.07]], 6, GRANITE);
      }
      // The iron railing round the steps.
      const ring = [[-5.7, 7.5], [5.7, 7.5], [5.7, -7.5], [-5.7, -7.5]];
      for (const [i, p] of ring.entries()) {
        const q = ring[(i + 1) % 4],
          m = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.38);
        for (const [y, w] of [[0.22, 0.05], [1.0, 0.06]]) beam(out, 'door', F.P(p[0], y, p[1]), F.P(q[0], y, q[1]), w, w, IRON);
        for (let k = 0; k < m; k++) {
          const w = k % 6 === 0 ? 0.08 : 0.035;
          const [u, d] = [p[0] + ((q[0] - p[0]) * k) / m, p[1] + ((q[1] - p[1]) * k) / m];
          beam(out, 'door', F.P(u, -0.2, d), F.P(u, 1.18, d), w, w, IRON);
        }
      }
    }
  }
  // The figures follow a photograph of their right side, with the plinth's shaft as the scale.
  const y = 6.1;
  if (detail === 0) {
    fbox(out, 'door', F, -0.6, 0.6, y, y + 3.1, -1.7, 1.6, BRONZE);
    fbox(out, 'door', F, -0.45, 0.45, y + 2.8, y + 4.9, -0.4, 0.4, BRONZE);
    return;
  }
  const seg = [0, 4, 5, 12][detail];
  /** A rounded limb through [across, up, ahead, half width, half depth], closed at both ends. */
  const limb = (all, sides = seg) => {
    const list = detail > 1 ? all : all.filter((_, i) => i === 0 || i === all.length - 1 || i === all.length >> 1);
    const rings = list.map(([u, h, d, r, k], i) => {
      const p = list[Math.max(0, i - 1)],
        q = list[Math.min(list.length - 1, i + 1)];
      const l = Math.hypot(q[1] - p[1], q[2] - p[2]) || 1,
        [nh, nd] = [-(q[2] - p[2]) / l, (q[1] - p[1]) / l];
      return Array.from({ length: sides }, (_, j) => {
        const t = ((j + 0.5) / sides) * 2 * Math.PI;
        return F.P(u + r * Math.cos(t), y + h + k * Math.sin(t) * nh, d + k * Math.sin(t) * nd);
      });
    });
    for (let i = 0; i + 1 < rings.length; i++)
      for (let j = 0; j < sides; j++) {
        const m = (j + 1) % sides;
        quad4(out, 'door', rings[i][j], rings[i + 1][j], rings[i + 1][m], rings[i][m], BRONZE);
      }
    fan(out, 'door', rings[0], BRONZE);
    fan(out, 'door', rings.at(-1).slice().reverse(), BRONZE);
  };
  // The walking horse: body, arched neck, head held in, tail; the right foreleg lifted, the left hind leg forward.
  limb([[0, 2.45, -1.76, 0.2, 0.3], [0, 2.45, -1.5, 0.54, 0.6], [0, 2.42, -1.0, 0.68, 0.7], [0, 2.33, -0.3, 0.63, 0.66], [0, 2.3, 0.5, 0.64, 0.7], [0, 2.4, 1.15, 0.58, 0.72], [0, 2.45, 1.55, 0.4, 0.5], [0, 2.48, 1.72, 0.16, 0.2]], detail === 3 ? 14 : seg + 1);
  limb([[0, 2.6, 1.05, 0.38, 0.74], [0, 3.15, 1.4, 0.28, 0.6], [0, 3.55, 1.72, 0.22, 0.46], [0, 3.76, 2.02, 0.17, 0.27]]);
  limb([[0, 3.88, 2.0, 0.12, 0.14], [0, 3.68, 2.16, 0.18, 0.26], [0, 3.28, 2.26, 0.14, 0.2], [0, 2.9, 2.28, 0.11, 0.13]]);
  limb([[0, 2.8, -1.65, 0.12, 0.12], [0, 2.75, -2.05, 0.16, 0.16], [0, 2.3, -2.32, 0.2, 0.2], [0, 1.4, -2.42, 0.23, 0.24], [0, 0.65, -2.5, 0.21, 0.24], [0, 0.25, -2.42, 0.07, 0.1]]);
  limb([[0.32, 2.15, 0.95, 0.25, 0.38], [0.32, 1.3, 0.92, 0.15, 0.19], [0.32, 1.02, 0.9, 0.15, 0.17], [0.32, 0.34, 0.84, 0.1, 0.11], [0.32, 0.13, 0.88, 0.14, 0.16], [0.32, 0, 0.92, 0.17, 0.2]]);
  limb([[-0.32, 2.15, 1.15, 0.25, 0.36], [-0.32, 1.5, 1.7, 0.17, 0.2], [-0.32, 1.25, 1.95, 0.15, 0.17], [-0.32, 0.68, 1.72, 0.1, 0.11], [-0.32, 0.45, 1.56, 0.13, 0.14], [-0.32, 0.3, 1.52, 0.15, 0.14]]);
  limb([[-0.36, 2.3, -1.15, 0.33, 0.54], [-0.36, 1.6, -1.35, 0.25, 0.32], [-0.36, 1.02, -1.82, 0.14, 0.18], [-0.36, 0.36, -1.86, 0.1, 0.12], [-0.36, 0.13, -1.84, 0.14, 0.16], [-0.36, 0, -1.8, 0.17, 0.2]]);
  limb([[0.36, 2.3, -1.05, 0.33, 0.52], [0.36, 1.55, -0.9, 0.25, 0.32], [0.36, 1.0, -1.25, 0.14, 0.18], [0.36, 0.4, -1.1, 0.1, 0.12], [0.36, 0.16, -1.02, 0.14, 0.15], [0.36, 0, -0.96, 0.15, 0.17]]);
  // The king in Roman dress: torso, legs, cloak, laurelled head, the staff in his outstretched right hand.
  limb([[0, 2.8, 0.05, 0.42, 0.38], [0, 3.25, 0.03, 0.34, 0.29], [0, 3.8, 0.02, 0.45, 0.31], [0, 4.1, 0, 0.38, 0.24], [0, 4.26, 0.02, 0.14, 0.14], [0, 4.42, 0.06, 0.12, 0.13]]);
  sphere(out, 'door', F.P(0, y + 4.6, 0.08), [0.24, 0.3, 0.26], BRONZE, seg, detail === 3 ? 8 : 4);
  if (detail === 1) return;
  for (const s of [-1, 1]) limb([[s * 0.42, 2.95, 0.15, 0.24, 0.24], [s * 0.76, 2.65, 0.72, 0.19, 0.2], [s * 0.78, 2.15, 0.82, 0.14, 0.17], [s * 0.78, 1.72, 0.92, 0.1, 0.11], [s * 0.8, 1.62, 1.2, 0.09, 0.07]]);
  limb([[0, 4.16, -0.14, 0.42, 0.12], [0, 3.7, -0.32, 0.52, 0.14], [0, 3.2, -0.42, 0.62, 0.2], [0, 2.95, -0.6, 0.72, 0.22], [0, 2.2, -0.55, 0.74, 0.16]]);
  limb([[-0.42, 3.98, 0.05, 0.16, 0.17], [-0.56, 3.92, 0.6, 0.13, 0.13], [-0.52, 3.98, 1.24, 0.09, 0.1]]);
  limb([[0.42, 3.98, 0, 0.16, 0.17], [0.66, 3.42, 0.2, 0.13, 0.13], [0.28, 3.25, 0.8, 0.09, 0.09]]);
  if (detail < 3) return;
  limb([[-0.52, 4.12, 1.32, 0.045, 0.045], [-0.6, 2.95, 0.84, 0.045, 0.045]], 6);
  for (const s of [-1, 1]) limb([[s * 0.1, 3.86, 2.02, 0.06, 0.05], [s * 0.12, 4.06, 2.06, 0.015, 0.02]], 5);
}

function build(out, detail) {
  palace(out, [0, -1], 1, detail);
  palace(out, [1, 0], -1, detail);
  palace(out, [0, 1], 1, detail);
  palace(out, [-1, 0], -1, detail, OCHRE); // the palace of Christian VII has ochre doors
  // The long lodge on the garden side of the east palace.
  if (detail > 0) extrude(out, 'stone', [[68, 23.6], [78.1, 23.6], [78.1, 30.3], [68, 30.3]], -1.2, 6.5, SHADE, { topSlot: 'copper', topColor: COPPER });
  colonnade(out, detail);
  statue(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['stone', 'roof', 'trim', 'copper', 'door', 'glass'],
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
