/**
 * Arena Guilherme Paraense, Belém: a deep white drum with a strip of glass, carried over two open
 * galleries by terracotta pillars, and a lower crown set back on the roof. y = 0 is the forecourt.
 */
import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { heights, inset, outline, pillarCount, sign } from './arena-plan.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  drum: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  gallery: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  pillar: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.2, roughness: 0.66 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', metallic: 0.14, roughness: 0.74 },
  plain: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.08, roughness: 0.5 },
};
const paving = rgb('b3a997');
const white = rgb('eceee8');
const crown = rgb('dcdfdc');
const terracotta = rgb('b9512d');
const redWall = rgb('ac4a2c');
const recess = rgb('97463c');
const peach = rgb('e3b494');
const soffit = rgb('c98f6c');
const louvre = rgb('8d97b2');
const shade = rgb('3b2c26');
const glass = rgb('46525c');
const frame = rgb('c9cecd');
const door = rgb('8fa0b6');
const ink = rgb('2f4470');

/** Smooth closed curve through the mapped corner points. */
function plan(parts) {
  const ring = outwardRing(outline);
  const n = ring.length;
  return ring.flatMap((b, i) => {
    const [a, c, d] = [ring[(i + n - 1) % n], ring[(i + 1) % n], ring[(i + 2) % n]];
    return Array.from({ length: parts }, (_, j) => {
      const t = j / parts;
      return [0, 1].map(
        (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
      );
    });
  });
}
/** The curve moved toward the centre by a constant distance. */
const moved = (ring, distance) =>
  ring.map(([x, z]) => {
    const scale = 1 - distance / Math.hypot(x, z);
    return [x * scale, z * scale];
  });
function wall(out, slot, low, y0, high, y1, color) {
  for (let i = 0; i < low.length; i++) {
    const k = (i + 1) % low.length;
    const [a, b, c, d] = [low[i], low[k], high[k], high[i]];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], color);
  }
}
function ledge(out, slot, inner, outer, y, up, color) {
  for (let i = 0; i < inner.length; i++) {
    const k = (i + 1) % inner.length;
    const face = [outer[i], outer[k], inner[k], inner[i]].map(([x, z]) => [x, y, z]);
    quad4(out, slot, ...(up ? face : face.reverse()), color);
  }
}
/** Walks the curve: at(s) gives a wall frame at distance s, with u to the right for a visitor. */
function walk(ring) {
  const faces = ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
  const total = faces.reduce((sum, f) => sum + f.length, 0);
  return {
    total,
    at(s) {
      let u = ((s % total) + total) % total;
      for (const f of faces) {
        if (u <= f.length) {
          const [x, , z] = f.P(u, 0);
          return facade([x, z], f.along);
        }
        u -= f.length;
      }
      return facade(ring[0], faces[0].along);
    },
  };
}

const strokes = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.38, 0.78, 0.38]],
  E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.52, 0.75, 0.52], [0, 0, 0.9, 0]],
  G: [[1, 0.85, 0.75, 1], [0.75, 1, 0.2, 1], [0.2, 1, 0, 0.8], [0, 0.8, 0, 0.2], [0, 0.2, 0.2, 0], [0.2, 0, 1, 0], [1, 0, 1, 0.48], [1, 0.48, 0.55, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0, 1, 0, 0], [0, 0, 0.9, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  P: [[0, 0, 0, 1], [0, 1, 0.95, 1], [0.95, 1, 0.95, 0.5], [0.95, 0.5, 0, 0.5]],
  R: [[0, 0, 0, 1], [0, 1, 0.95, 1], [0.95, 1, 0.95, 0.52], [0.95, 0.52, 0, 0.52], [0.45, 0.52, 1, 0]],
  S: [[1, 0.95, 0.1, 1], [0.1, 1, 0, 0.55], [0, 0.55, 1, 0.45], [1, 0.45, 0.9, 0], [0.9, 0, 0, 0.05]],
  U: [[0, 1, 0, 0.1], [0, 0.1, 0.2, 0], [0.2, 0, 0.8, 0], [0.8, 0, 1, 0.1], [1, 0.1, 1, 1]],
};
/** Blue sign letters standing 0.3 m in front of the drum, one frame a letter so they follow it. */
function lettering(out, track, middle, text, y, height, tier) {
  const pitch = height * 0.92;
  const width = pitch * 0.68;
  const heavy = height * 0.085;
  for (const [i, letter] of [...text].entries()) {
    if (letter === ' ') continue;
    const f = track.at(middle + (i - (text.length - 1) / 2) * pitch);
    if (tier < 2) {
      fbox(out, 'metal', f, -width * 0.4, width * 0.4, y, y + height, 0.1, 0.3, ink, { bottom: true });
      continue;
    }
    for (const [a, b, c, d] of strokes[letter]) {
      const p = [(a - 0.5) * width, y + b * height];
      const q = [(c - 0.5) * width, y + d * height];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [du, dy] = [((q[0] - p[0]) / length) * heavy, ((q[1] - p[1]) / length) * heavy];
      const ends = [
        [p[0] - du + dy, p[1] - dy - du],
        [q[0] + du + dy, q[1] + dy - du],
        [q[0] + du - dy, q[1] + dy + du],
        [p[0] - du - dy, p[1] - dy + du],
      ];
      const front = ends.map(([u, v]) => f.P(u, v, 0.32));
      const back = ends.map(([u, v]) => f.P(u, v, 0.1));
      quad4(out, 'metal', ...front, ink);
      for (let e = 0; e < 4; e++) {
        const n = (e + 1) % 4;
        quad4(out, 'metal', back[e], back[n], front[n], front[e], ink);
      }
    }
  }
}

function arena(out, tier) {
  const h = heights;
  const edge = plan([1, 2, 4, 4][tier]);
  const band = moved(edge, inset.band);
  const inner = moved(edge, inset.inner);
  const step = moved(edge, inset.crownWall);
  const top = moved(edge, inset.crown);
  const kerb = moved(edge, 0.6);

  wall(out, 'foundation', kerb, h.footing, kerb, h.floor, paving);
  ledge(out, 'foundation', inner, kerb, h.floor, true, paving);
  wall(out, 'gallery', inner, h.floor, inner, h.groundWall, redWall);
  wall(out, 'gallery', inner, h.groundWall, inner, h.drum, shade);
  ledge(out, 'gallery', inner, band, h.band, false, soffit);
  wall(out, 'gallery', band, h.band, band, h.bandTop, peach);
  ledge(out, 'gallery', inner, band, h.bandTop, true, soffit);
  if (tier) {
    const slats = moved(edge, inset.band - 0.05);
    wall(out, 'metal', slats, h.louvre, slats, h.louvreTop, louvre);
  }

  ledge(out, 'gallery', inner, edge, h.drum, false, soffit);
  wall(out, 'drum', edge, h.drum, edge, h.glass, white);
  const pane = moved(edge, 0.14);
  wall(out, 'plain', pane, h.glass, pane, h.glassTop, glass);
  ledge(out, 'drum', pane, edge, h.glass, true, white);
  ledge(out, 'drum', pane, edge, h.glassTop, false, white);
  wall(out, 'drum', edge, h.glassTop, edge, h.parapet, white);
  ledge(out, 'drum', step, edge, h.parapet, true, crown);
  wall(out, 'gallery', step, h.parapet, step, h.crown, recess);
  ledge(out, 'gallery', step, top, h.crown, false, recess);
  wall(out, 'roof', top, h.crown, top, h.crownTop, crown);

  const rows = [[1, h.crownTop], [0.8, 26.95], [0.55, 28.15], [0.28, 28.8]];
  const scaled = ([r, y]) => top.map(([x, z]) => [x * r, y, z * r]);
  for (let j = 0; j + 1 < rows.length; j++) {
    const [low, high] = [scaled(rows[j]), scaled(rows[j + 1])];
    for (let i = 0; i < low.length; i++) {
      const k = (i + 1) % low.length;
      quad4(out, 'roof', low[i], low[k], high[k], high[i], crown);
    }
  }
  const last = scaled(rows.at(-1));
  for (let i = 0; i < last.length; i++)
    tri(out, 'roof', last[i], last[(i + 1) % last.length], [0, h.top, 0], crown);

  const track = walk(moved(edge, inset.pillar));
  for (let i = 0; i < pillarCount; i++) {
    const f = track.at((track.total * (i + 0.5)) / pillarCount);
    fbox(out, 'pillar', f, -1, 1, tier ? h.footing : h.floor, h.drum, -1.1, 1.1, terracotta);
    if (tier >= 2) fbox(out, 'pillar', f, -0.35, 0.35, h.drum - 0.8, h.drum - 0.04, 1.1, 2.9, soffit, { bottom: true });
  }
  if (tier === 0) return;
  const outer = walk(edge);
  // Signs hang on the east side of the drum, toward the avenue.
  let middle = 0;
  let nearest = Infinity;
  for (let s = 0; s < outer.total; s += 1) {
    const [x, , z] = outer.at(s).P(0, 0);
    const gap = Math.hypot(x - sign[0], z - sign[1]);
    if (gap < nearest) [nearest, middle] = [gap, s];
  }
  lettering(out, outer, middle, 'GUILHERME PARAENSE', h.drum + 1.6, 1.85, tier);
  lettering(out, outer, middle - 2, 'ARENA', h.drum + 3.95, 1.05, tier);
  if (tier < 2) return;

  const glassTrack = walk(pane);
  const bars = tier === 3 ? 216 : 108;
  for (let i = 0; i < bars; i++) {
    const f = glassTrack.at((glassTrack.total * i) / bars);
    fbox(out, 'metal', f, -0.06, 0.06, h.glass, h.glassTop, 0, 0.09, frame);
  }
  const rail = walk(moved(edge, 0.5));
  const base = walk(moved(edge, inset.inner));
  for (let i = 0; i < pillarCount; i++) {
    const f = base.at((base.total * i) / pillarCount);
    const wide = i % 2 === 0;
    fbox(out, 'metal', f, wide ? -1.1 : -0.8, wide ? 1.1 : 0.8, wide ? h.floor : 1, 2.25, -0.02, 0.1, wide ? door : frame);
    if (!wide) fbox(out, 'plain', f, -0.65, 0.65, 1.12, 2.12, 0.08, 0.15, shade);
    if (tier < 3) continue;
    for (let j = 0; j < 3; j++) {
      const p = rail.at((rail.total * (i * 3 + j)) / (pillarCount * 3));
      fbox(out, 'metal', p, -0.04, 0.04, h.parapet, h.parapet + 1, -0.04, 0.04, frame);
    }
  }
  if (tier < 3) return;
  const line = moved(edge, 0.5);
  const back = moved(edge, 0.56);
  for (const y of [0.5, 0.95]) {
    wall(out, 'metal', line, h.parapet + y, line, h.parapet + y + 0.06, frame);
    wall(out, 'metal', [...back].reverse(), h.parapet + y, [...back].reverse(), h.parapet + y + 0.06, frame);
  }
}

export const buildSkyline = (out) => arena(out, 0);
export const buildDistrict = (out) => arena(out, 1);
export const buildStreet = (out) => arena(out, 2);
export const buildMaster = (out) => arena(out, 3);
