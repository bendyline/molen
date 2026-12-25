/**
 * The Canada-France-Hawaii Telescope on Maunakea, Hawaii (1979): a white sphere 32 m across on a round corrugated
 * building, a gallery round its waist, two rails running over the whole dome with the shutter between them, rows of
 * vents and portholes, and hooded windows at the foot. A small white tower with a seeing monitor stands to the south.
 *
 * Frame (footprint.json): origin on the axis of the mapped dome, +Z along the mapped slit toward the south-south-west
 * (the side seen from Gemini North), +X toward the east-south-east; Y = 0 is the levelled site. The published height is
 * 38 m; heights between are scaled from a photograph taken near Gemini North by the mapped width of the gallery.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { RAD, arc, bar, ladder, line, offset, pane, pick, plank, polar, rail, range, revolve, wall } from './dome.mjs';

export const surfaces = {
  sheet: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  shell: { slot: 'roof', graph: 'metal_painted', roughness: 0.5 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const WALL = rgb('e3e3e1'),
  SHELL = rgb('e6e6e3'),
  SHELL2 = rgb('e0e0dd'),
  SHUTTER = rgb('dcdcd9'),
  RAIL = rgb('efefec'),
  TRIM = rgb('ececea'),
  VENT = rgb('c4c5bf'),
  SLAT = rgb('a9aba7'),
  PORT = rgb('9da0a0'),
  JOINT = rgb('8b8e90'),
  SHADE = rgb('6f7376'),
  GLASS = rgb('2f373c'),
  GREY = rgb('9a9c9b'),
  CONCRETE = rgb('b3aea5');

const DRUM = 15.1,
  R = 16,
  MID = 21.3, // height of the dome's centre
  N = (detail) => pick(detail, 16, 32, 60, 96);
/** Doors and hooded windows in the drum: azimuth in degrees, half width, foot, top. */
const OPENINGS = [[-37, 0.6, 0, 3], [-59, 0.6, 0, 3], [-92, 0.7, 0, 3], [120, 1.8, 0, 4], [165, 0.6, 0, 3], [-140, 0.6, 0, 3], [-5, 2.05, 0, 4], [27, 2.05, 0, 4], [43, 2.05, 0, 4], [59, 2.05, 0, 4], [-58, 0.6, 10.3, 12.6], [62, 0.6, 10.3, 12.6], [148, 0.6, 10.3, 12.6], [-152, 0.6, 10.3, 12.6]];
/** Radius of the sphere at height y. */
const at = (y) => Math.sqrt(Math.max(0, R * R - (y - MID) * (y - MID)));

/** Upright ribs of the corrugated cladding from y0 to y1; `skip` holds openings as [azimuth in degrees, half width, foot, top]. */
function ribs(out, y0, y1, count, skip) {
  for (const i of range(count)) {
    const a = ((i + 0.5) / count) * 2 * Math.PI;
    if (skip.some(([deg, half, lo, hi]) => Math.abs(Math.atan2(Math.sin(a - deg * RAD), Math.cos(a - deg * RAD))) * DRUM < half + 0.35 && lo < y1 && hi > y0)) continue;
    const P = (u, d, y) => polar(a + u / DRUM, y, DRUM + d);
    for (const [u, d, v, e] of [[-0.24, -0.02, -0.13, 0.05], [-0.13, 0.05, 0.13, 0.05], [0.13, 0.05, 0.24, -0.02]]) quad4(out, 'sheet', P(u, d, y0), P(v, e, y0), P(v, e, y1), P(u, d, y1), WALL);
  }
}

function drum(out, detail) {
  const n = N(detail);
  revolve(out, 'concrete', [[-3, DRUM + 0.25], [0.25, DRUM + 0.25], [0.25, DRUM]], n, CONCRETE);
  revolve(out, 'sheet', [[0.2, DRUM], [13.8, DRUM]], n, WALL);
  // The gallery with its rail.
  revolve(out, 'white', detail > 0 ? [[9.9, DRUM], [9.9, 16.35], [10.3, 16.35], [10.3, DRUM]] : [[9.9, DRUM], [10.1, 16.35], [10.3, DRUM]], n, TRIM);
  if (detail === 1) revolve(out, 'white', [[10.3, 16.3], [11.4, 16.3]], n, TRIM);
  if (detail > 1) {
    const m = pick(detail, 0, 0, 36, 60),
      ring = range(m + 1).map((i) => polar((i / m) * 2 * Math.PI, 10.3, 16.27));
    rail(out, 'white', ring, TRIM, { height: 1.15, r: detail > 2 ? 0.035 : 0.05, rails: detail > 2 ? [1, 0.75, 0.5, 0.25] : [1, 0.5], sides: 3 });
    for (const i of range(detail > 2 ? 48 : 24)) {
      const F = wall((i / (detail > 2 ? 48 : 24)) * 2 * Math.PI, DRUM);
      fbox(out, 'white', F, -0.09, 0.09, 9.6, 9.92, 0, 1.15, TRIM, { bottom: true });
    }
    for (const a of [-58, 62, 148, -152]) {
      const F = wall(a * RAD, DRUM);
      pane(out, 'dark', F, -0.5, 0.5, 10.32, 12.4, 0.07, SHADE);
      if (detail > 2) fbox(out, 'white', F, -0.62, 0.62, 12.4, 12.55, 0, 0.3, TRIM, { bottom: true });
    }
  }
}

/** A window or vent of width w on the sphere at azimuth a, from y0 to y1, k strips high. */
function patch(out, slot, a, w, y0, y1, d, color, k = 3) {
  const F = wall(a, R);
  for (const i of range(k)) {
    const y = y0 + ((y1 - y0) * i) / k,
      Y = y0 + ((y1 - y0) * (i + 1)) / k,
      e = at(y) - R + d,
      E = at(Y) - R + d;
    quad4(out, slot, F.P(-w / 2, y, e), F.P(w / 2, y, e), F.P(w / 2, Y, E), F.P(-w / 2, Y, E), color);
  }
}

function dome(out, detail) {
  const n = N(detail),
    rows = pick(detail, 6, 10, 18, 28),
    foot = -Math.asin((MID - 16.1) / R);
  revolve(out, detail > 1 ? 'dark' : 'shell', [[13.8, DRUM], [13.95, DRUM + 0.12]], n, detail > 1 ? JOINT : SHELL);
  revolve(out, 'shell', [[13.95, DRUM + 0.12], [15.6, DRUM + 0.12], [16.1, at(16.1)]], n, SHELL2);
  const profile = range(rows + 1).map((i) => {
    const e = foot + ((Math.PI / 2 - foot) * i) / rows;
    return [MID + R * Math.sin(e), i === rows ? 0 : R * Math.cos(e)];
  });
  revolve(out, 'shell', profile, n, SHELL);
  // Vents under small hoods, portholes below them, every 15 degrees beside the shutter.
  const spots = range(9).flatMap((i) => [27.5 + 15 * i, -27.5 - 15 * i]).map((v) => v * RAD);
  for (const a of spots) {
    patch(out, 'dark', a, 1.65, 19.9, 25.1, pick(detail, 0.35, 0.22, 0.12, 0.09), VENT, pick(detail, 1, 2, 3, 5));
    if (detail < 1) continue;
    const F = wall(a, R);
    if (detail > 1) {
      fbox(out, 'white', F, -0.95, 0.95, 25.1, 25.32, at(25.2) - R - 0.1, at(25.2) - R + 0.5, TRIM, { bottom: true });
      const m = pick(detail, 0, 0, 8, 14),
        e = at(16.45) - R + 0.1;
      fan(out, 'dark', range(m).map((i) => F.P(0.5 * Math.cos((i / m) * 2 * Math.PI), 16.45 + 0.5 * Math.sin((i / m) * 2 * Math.PI), e + 0.16 * Math.sin((i / m) * 2 * Math.PI))), PORT);
    }
    if (detail > 2) {
      for (const k of range(6)) patch(out, 'dark', a, 1.6, 20.6 + 0.78 * k, 20.66 + 0.78 * k, 0.12, SLAT, 1);
      for (const s of [-1, 1]) {
        const p = range(6).map((i) => 19.8 + (5.3 * i) / 5).map((y) => F.P(s * 0.86, y, at(y) - R + 0.07));
        line(out, 'white', p, 0.05, TRIM, 4);
      }
    }
  }
  if (detail > 2)
    for (const i of range(24)) {
      const a = (i * 15 + 5) * RAD,
        p = profile.filter((_, k) => k < rows - 2).map(([y, r]) => polar(a, y, r + 0.012));
      line(out, 'shell', p, 0.035, SHELL2, 3);
    }
}

const RAILS = [4.05, 4.7];
/** The shutter over the front, the two rails right over the dome, their ladders and landings, the fences at the top. */
function slit(out, detail) {
  const n = pick(detail, 8, 14, 26, 44),
    over = arc(0, MID, 16.7, -23 * RAD, 203 * RAD, n);
  for (const s of [-1, 1]) plank(out, 'white', over, Math.min(s * RAILS[0], s * RAILS[1]), Math.max(s * RAILS[0], s * RAILS[1]), RAIL, { inner: offset(over, -1.9) });
  const m = pick(detail, 5, 8, 14, 24),
    front = arc(0, MID, 16.55, -21.5 * RAD, 98 * RAD, m);
  plank(out, 'shell', front, -RAILS[0], RAILS[0], SHUTTER, { inner: offset(front, -1.2) });
  if (detail > 1) for (const p of arc(0, MID, 16.56, -14 * RAD, 92 * RAD, 9)) bar(out, 'shell', [-RAILS[0], p[1], p[0]], [RAILS[0], p[1], p[0]], 0.07, SHELL2, 4);
  // Beam at the crown.
  if (detail > 0) abox(out, 'white', [-RAILS[1], 37, -2.9], [RAILS[1], 37.95, -2.3], RAIL);
  if (detail < 2) return;
  const thin = detail > 2 ? 0.035 : 0.055;
  for (const z of [1, -1])
    for (const s of [-1, 1]) {
      const y = 17.6,
        x0 = Math.min(s * 4.7, s * 7.5),
        x1 = Math.max(s * 4.7, s * 7.5);
      abox(out, 'white', [x0, y - 0.15, Math.min(z * 13.4, z * 16.3)], [x1, y, Math.max(z * 13.4, z * 16.3)], TRIM);
      rail(out, 'white', [[x0, y, z * 16.2], [(x0 + x1) / 2, y, z * 16.2], [x1, y, z * 16.2]], TRIM, { height: 1.1, r: thin, rails: detail > 2 ? [1, 0.66, 0.33] : [1, 0.5], sides: 3 });
      abox(out, 'white', [s * 6.6 - 0.55, y, Math.min(z * 13, z * 15.2)], [s * 6.6 + 0.55, y + 2.2, Math.max(z * 13, z * 15.2)], SHELL2);
      if (detail > 2) {
        const climb = arc(0, MID, 15.95, -12 * RAD, 82 * RAD, 24).map(([d, h]) => [s * 5.15, h, z * d]);
        ladder(out, 'white', climb, GREY, { width: 0.45, r: 0.03, step: 0.5, sides: 3 });
      }
    }
  // Fenced platforms on both flanks of the crown.
  const r = 7.9,
    h = MID + Math.sqrt(R * R - r * r),
    k = pick(detail, 0, 0, 7, 12);
  for (const s of [-1, 1]) {
    const ring = range(k + 1).map((i) => polar(s * (38 + (104 * i) / k) * RAD, h - 0.05, r));
    for (const i of range(k)) {
      const up = (p, v) => [p[0], p[1] + v, p[2]],
        [a, b] = s > 0 ? [ring[i], ring[i + 1]] : [ring[i + 1], ring[i]];
      quad4(out, 'white', up(a, 0.15), up(b, 0.15), up(b, 1.15), up(a, 1.15), SHUTTER);
    }
    rail(out, 'white', ring, TRIM, { height: 1.3, r: 0.06, rails: [1, 0.12], sides: 4 });
  }
  abox(out, 'dark', [6.6, h - 0.2, -2.4], [7.4, h + 1.2, -1.6], SHADE);
}

/** Hooded windows and doors at the foot. */
function foot(out, detail) {
  const hoods = [[-5, false], [27, true], [43, true], [59, true]];
  for (const [deg, slanted] of hoods) {
    const F = wall(deg * RAD, DRUM),
      w = 2.05,
      P = F.P;
    if (detail < 2) {
      fbox(out, 'sheet', F, -w, w, 2, 3.6, -0.4, 1.5, WALL, { bottom: true });
      pane(out, 'dark', F, -w + 0.1, w - 0.1, 0.2, 2, 0.12, GLASS);
      continue;
    }
    quad4(out, 'sheet', P(-w, 2.05, 1.9), P(w, 2.05, 1.9), P(w, 4, -0.1), P(-w, 4, -0.1), TRIM);
    quad4(out, 'white', P(w, 1.95, 1.9), P(-w, 1.95, 1.9), P(-w, 3.86, -0.1), P(w, 3.86, -0.1), SHADE);
    quad4(out, 'white', P(-w, 1.95, 1.9), P(w, 1.95, 1.9), P(w, 2.05, 1.9), P(-w, 2.05, 1.9), TRIM);
    for (const s of [-1, 1]) tri(out, 'white', P(s * w, 2, -0.2), P(s * w, 2, 1.9), P(s * w, 4, -0.1), TRIM);
    if (slanted) {
      quad4(out, 'dark', P(-w, 0.15, 0.35), P(w, 0.15, 0.35), P(w, 2, 1.75), P(-w, 2, 1.75), GLASS);
      for (const s of [-1, 1]) quad4(out, 'white', P(s * w, 0.05, -0.2), P(s * w, 0.05, 0.42), P(s * w, 2, 1.85), P(s * w, 2, -0.2), TRIM);
      for (const u of [-w, -0.7, 0.7, w]) bar(out, 'white', P(u, 0.1, 0.36), P(u, 1.98, 1.8), 0.06, TRIM, 4);
    } else {
      pane(out, 'dark', F, -w, w, 0.15, 2.05, 0.12, GLASS);
      for (const u of [-w, -0.65, 0.65, w]) fbox(out, 'white', F, u - 0.06, u + 0.06, 0.15, 2.05, 0.1, 0.25, TRIM);
    }
  }
  if (detail < 2) return;
  for (const [deg, w, h, c] of [[-37, 1.1, 2.2, TRIM], [-59, 0.9, 2.1, TRIM], [-92, 1.2, 2.2, GREY], [120, 3.4, 3.6, TRIM], [165, 1.1, 2.2, GREY], [-140, 1.1, 2.2, GREY]]) {
    const F = wall(deg * RAD, DRUM);
    pane(out, 'dark', F, -w / 2 - 0.07, w / 2 + 0.07, 0.2, h + 0.27, 0.06, JOINT);
    pane(out, 'white', F, -w / 2, w / 2, 0.2, h + 0.2, 0.1, c);
  }
  if (detail > 2)
    for (const [deg, y] of [[-24, 12.6], [18, 12.6], [70, 12.6], [-52, 9]]) {
      const F = wall(deg * RAD, DRUM);
      fbox(out, 'white', F, -0.18, 0.18, y, y + 0.35, 0, 0.3, GREY, { bottom: true });
    }
}

/** The monitor tower beside the road, about 50 m to the south. */
function monitor(out, detail) {
  const [cx, cz] = [14.5, 51],
    g = 1;
  const corner = (s, t, k) => [cx + s * (1.75 - 0.95 * k), g + 6.6 * k, cz + t * (1.75 - 0.95 * k)];
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const r = pick(detail, 0.22, 0.16, 0.1, 0.09);
  for (const [s, t] of legs) bar(out, 'white', corner(s, t, -0.4), corner(s, t, 1), r, TRIM, detail > 1 ? 5 : 3);
  if (detail > 0) {
    legs.forEach(([s, t], i) => {
      const [p, q] = legs[(i + 1) % 4];
      for (const [a, b] of detail > 1 ? [[0, 0.5], [0.5, 1]] : [[0, 1]]) {
        bar(out, 'white', corner(s, t, a), corner(p, q, b), r * 0.6, TRIM, 3);
        bar(out, 'white', corner(p, q, a), corner(s, t, b), r * 0.6, TRIM, 3);
      }
      bar(out, 'white', corner(s, t, 0.5), corner(p, q, 0.5), r * 0.8, TRIM, 4);
    });
    abox(out, 'concrete', [cx - 2.4, g - 1.5, cz - 2.4], [cx + 2.4, g + 0.12, cz + 2.4], CONCRETE, { bottom: false });
  }
  abox(out, 'white', [cx - 1.25, g + 6.5, cz - 1.25], [cx + 1.25, g + 6.75, cz + 1.25], TRIM);
  const n = pick(detail, 6, 8, 14, 22);
  revolve(out, 'white', [[g + 6.75, 1], [g + 7.4, 1.05], [g + 7.95, 0.92], [g + 8.35, 0.6], [g + 8.55, 0]], n, SHELL, { at: [cx, cz] });
  if (detail < 2) return;
  const y = g + 6.75;
  rail(out, 'white', [[cx - 1.2, y, cz - 1.2], [cx + 1.2, y, cz - 1.2], [cx + 1.2, y, cz + 1.2], [cx - 1.2, y, cz + 1.2], [cx - 1.2, y, cz - 1.2]], GREY, { height: 0.5, r: 0.03, rails: [1], sides: 3 });
  bar(out, 'dark', [cx - 0.9, y, cz + 0.9], [cx - 0.9, y + 2.6, cz + 0.9], 0.035, SHADE, 4);
  abox(out, 'white', [cx - 1.1, g + 0.1, cz - 0.6], [cx - 0.3, g + 0.9, cz + 0.2], GREY);
}

function build(out, detail) {
  drum(out, detail);
  dome(out, detail);
  slit(out, detail);
  foot(out, detail);
  monitor(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'sheet', 'shell', 'white', 'dark'] });
/** The near levels get the ribs of the drum last: their faces are drawn the right way round already. */
const ribbed = (draw, maxTriangles) => (out) => {
  wrap(draw, maxTriangles)(out);
  ribs(out, 0.25, 9.6, 120, OPENINGS);
  ribs(out, 10.3, 13.75, 120, OPENINGS);
};
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = ribbed((out) => build(out, 2), 16000);
export const buildCloseup = ribbed((out) => build(out, 3), 64000);
