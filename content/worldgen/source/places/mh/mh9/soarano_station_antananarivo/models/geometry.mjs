/**
 * Soarano station house, Antananarivo. +Z faces the avenue, y = 0 is the pavement at the entrance.
 * Plan from OpenStreetMap way 53260159; bays and heights measured on open photographs of the front
 * (see reference-rights/open-review.md). The track side has no open picture and is kept plain.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  body: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.87, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  tiles: { graph: 'tile_ceramic', slot: 'trim', roughness: 0.5, metallic: 0 },
  roofing: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.62, metallic: 0.35 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.69, metallic: 0.29 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.3, metallic: 0.14 },
};
const buff = rgb('cda77e');
const trim = rgb('d6b48b');
const cream = rgb('f0e3bf');
const columnGrey = rgb('9d9184');
const green = rgb('3f8a5c');
const yellow = rgb('e3c25a');
const iron = rgb('2c4b4a');
const frame = rgb('857a70');
const panel = rgb('6f6c69');
const zinc = rgb('a3aaae');
const shade = rgb('70787c');
const pane = rgb('2a3237');
const dial = rgb('ece4cb');
const ink = rgb('26262a');
const white = rgb('f4f1e8');

const FOOT = -2.6;
const WING = 7.75; // front wall of the three-arch wings
const END = 8.04; // front wall of the end pavilions
const BACK = -10.36;
const HALF = 26.84;
const PAV = 19.15; // inner edge of the end pavilions
const MID = 9.15; // front wall of the clock pavilion
const ARCHES = [7.35, 12.12, 16.9];
const SPRING = 5.9;

/** Quads along a list of [x, y] points on a front plane, between two radii of a round arch. */
const arcPoint = (cx, cy, r, i, n) => {
  const a = Math.PI - (Math.PI * i) / n;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

/** Raised stone ring round an arch: face, outer edge and (optionally) inner edge. */
function archRing(out, slot, F, cx, cy, r0, r1, d0, d1, n, color, inner = false) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [arcPoint(cx, cy, r0, i, n), arcPoint(cx, cy, r0, i + 1, n)];
    const [c, d] = [arcPoint(cx, cy, r1, i + 1, n), arcPoint(cx, cy, r1, i, n)];
    quad4(out, slot, F.P(...a, d1), F.P(...b, d1), F.P(...c, d1), F.P(...d, d1), color);
    quad4(out, slot, F.P(...d, d1), F.P(...c, d1), F.P(...c, d0), F.P(...d, d0), color);
    if (inner)
      quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color);
  }
}

/**
 * A wall strip u0..u1, y0..y1 with one round-headed opening set back by `depth`. The part above the
 * spring line takes `head`, which lets the wings keep their cream plaster over stone piers.
 */
function archBay(out, F, u0, u1, y0, y1, o) {
  const { cx, r, sill, spring, depth, n, low, high, glass = pane } = o;
  const wall = (a, b, c, d, [slot, color]) =>
    quad4(out, slot, F.P(a, b), F.P(c, b), F.P(c, d), F.P(a, d), color);
  if (sill > y0) wall(cx - r, y0, cx + r, sill, low);
  wall(u0, y0, cx - r, spring, low);
  wall(cx + r, y0, u1, spring, low);
  wall(u0, spring, cx - r, y1, high);
  wall(cx + r, spring, u1, y1, high);
  const edge = (p, q, [slot, color]) =>
    quad4(out, slot, F.P(...q, -depth), F.P(...p, -depth), F.P(...p, 0), F.P(...q, 0), color);
  edge([cx - r, spring], [cx - r, sill], low);
  edge([cx + r, sill], [cx + r, spring], low);
  if (sill > y0) edge([cx - r, sill], [cx + r, sill], low);
  const ring = [];
  for (let i = 0; i <= n; i++) ring.push(arcPoint(cx, spring, r, i, n));
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    quad4(out, high[0], F.P(...a), F.P(...b), F.P(b[0], y1), F.P(a[0], y1), high[1]);
    edge(b, a, low);
  }
  fan(
    out,
    'glass',
    [
      F.P(cx - r, sill, -depth),
      F.P(cx + r, sill, -depth),
      ...ring.toReversed().map((p) => F.P(...p, -depth)),
    ],
    glass,
  );
}

/** The same opening for the far levels: dark glass just proud of a plain wall. */
function flatArch(out, F, cx, r, sill, spring, n) {
  const ring = [];
  for (let i = n; i >= 0; i--) ring.push(arcPoint(cx, spring, r, i, n));
  fan(out, 'glass', [[cx - r, sill], [cx + r, sill], ...ring].map((p) => F.P(...p, 0.05)), pane);
}

/** Four-sided or round shaft without caps, for columns and balusters. */
function shaft(out, slot, x, z, y0, y1, r0, r1, sides, color, turn = 0) {
  const p = (i, r, y) => {
    const a = turn + (2 * Math.PI * i) / sides;
    return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
  };
  for (let i = 0; i < sides; i++)
    quad4(out, slot, p(i, r0, y0), p(i + 1, r0, y0), p(i + 1, r1, y1), p(i, r1, y1), color);
}

/** Low square pyramid or frustum on a centre, used for caps and the small dome. */
function frustum(out, slot, x, z, y0, y1, h0, h1, color, cap = true) {
  shaft(out, slot, x, z, y0, y1, h0 * Math.SQRT2, h1 * Math.SQRT2, 4, color, Math.PI / 4);
  if (cap)
    quad4(
      out,
      slot,
      [x - h1, y1, z + h1],
      [x + h1, y1, z + h1],
      [x + h1, y1, z - h1],
      [x - h1, y1, z - h1],
      color,
    );
}

function ball(out, slot, x, y, z, r, sides, color) {
  const rows = [-0.92, -0.38, 0.38, 0.92].map((s) => [r * s, r * Math.sqrt(1 - s * s)]);
  for (let i = 0; i + 1 < rows.length; i++)
    shaft(out, slot, x, z, y + rows[i][0], y + rows[i + 1][0], rows[i][1], rows[i + 1][1], sides, color);
}

/** Capital letters as straight strokes on a unit box: enough for the two stone inscriptions. */
const LETTERS = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.2, 0.4, 0.8, 0.4],
  B: [0, 0, 0, 1, 0, 1, 0.8, 1, 0.8, 1, 0.8, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  D: [0, 0, 0, 1, 0, 1, 0.7, 1, 0.7, 1, 1, 0.6, 1, 0.6, 1, 0.4, 1, 0.4, 0.7, 0, 0.7, 0, 0, 0],
  E: [0, 0, 0, 1, 0, 1, 1, 1, 0, 0.5, 0.8, 0.5, 0, 0, 1, 0],
  G: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0.5, 1, 0.5, 0.5, 0.5],
  I: [0.5, 0, 0.5, 1],
  K: [0, 0, 0, 1, 0, 0.45, 1, 1, 0.3, 0.6, 1, 0],
  L: [0, 1, 0, 0, 0, 0, 1, 0],
  M: [0, 0, 0, 1, 0, 1, 0.5, 0.4, 0.5, 0.4, 1, 1, 1, 1, 1, 0],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  O: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0],
  P: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5],
  R: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5, 0.4, 0.5, 1, 0],
  S: [1, 1, 0, 1, 0, 1, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  T: [0, 1, 1, 1, 0.5, 1, 0.5, 0],
  V: [0, 1, 0.5, 0, 0.5, 0, 1, 1],
  "'": [0.5, 1, 0.5, 0.7],
};

/** One letter; `place(u, v)` maps metres on the inscription to a point on the wall. */
function letter(out, slot, ch, w, h, weight, place, color) {
  const s = LETTERS[ch];
  if (!s) return;
  for (let i = 0; i < s.length; i += 4) {
    const a = [s[i] * w, s[i + 1] * h];
    const b = [s[i + 2] * w, s[i + 3] * h];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [du, dv] = [((b[0] - a[0]) / len) * weight, ((b[1] - a[1]) / len) * weight];
    // Widen each stroke to both sides of its line, facing the viewer.
    quad4(
      out,
      slot,
      place(a[0] - dv, a[1] + du),
      place(a[0] + dv, a[1] - du),
      place(b[0] + dv, b[1] - du),
      place(b[0] - dv, b[1] + du),
      color,
    );
  }
}

function balustrade(out, F, u0, u1, y, detail) {
  if (u1 - u0 < 0.3) return;
  if (detail === 0) {
    fbox(out, 'stone', F, u0, u1, y, y + 0.95, -0.34, -0.06, trim);
    return;
  }
  fbox(out, 'stone', F, u0, u1, y, y + 0.14, -0.4, 0, trim);
  fbox(out, 'stone', F, u0, u1, y + 0.74, y + 0.95, -0.42, 0.02, trim, { bottom: true });
  const count = Math.max(2, Math.round((u1 - u0) / (detail === 1 ? 1 : 0.34)));
  for (let i = 0; i < count; i++) {
    const [x, , z] = F.P(u0 + ((i + 0.5) * (u1 - u0)) / count, 0, -0.2);
    if (detail < 2) shaft(out, 'stone', x, z, y + 0.14, y + 0.74, 0.15, 0.15, 4, trim, Math.PI / 4);
    else {
      shaft(out, 'stone', x, z, y + 0.14, y + 0.36, 0.08, 0.14, 4, trim, Math.PI / 4);
      shaft(out, 'stone', x, z, y + 0.36, y + 0.74, 0.14, 0.07, 4, trim, Math.PI / 4);
    }
  }
}

function post(out, x, z, y, half, height, finial, detail) {
  abox(out, 'stone', [x - half, y, z - half], [x + half, y + height, z + half], trim, {
    bottom: false,
  });
  if (detail > 0)
    abox(
      out,
      'stone',
      [x - half - 0.07, y + height, z - half - 0.07],
      [x + half + 0.07, y + height + 0.13, z + half + 0.07],
      trim,
    );
  if (!finial) return;
  frustum(out, 'stone', x, z, y + height, y + height + (detail > 0 ? 0.42 : 0.9), half * 0.7, 0.12, trim, false);
  if (detail === 0) return;
  ball(out, 'stone', x, y + height + 0.66, z, 0.29, [4, 5, 8, 10][detail], trim);
}

/** Frieze, cornice and blocking course shared by the wings and the end pavilions. */
function crownBand(out, F, u0, u1, detail, tileEnds = 0) {
  if (detail === 0) {
    const [a, b] = [u0 + tileEnds, u1 - tileEnds];
    fbox(out, 'stone', F, u0, u1, 9.72, 10.45, -0.4, 0.3, trim, { bottom: true });
    quad4(out, 'tiles', F.P(a, 8.92, 0.08), F.P(b, 8.92, 0.08), F.P(b, 9.52, 0.08), F.P(a, 9.52, 0.08), green);
    return;
  }
  fbox(out, 'body', F, u0, u1, 8.5, 9.72, 0, 0.05, trim);
  fbox(out, 'stone', F, u0, u1, 9.72, 10.12, -0.02, 0.36, trim, { bottom: true });
  fbox(out, 'stone', F, u0, u1, 10.12, 10.45, -0.4, 0.12, trim);
  fbox(out, 'tiles', F, u0 + tileEnds, u1 - tileEnds, 8.92, 9.52, 0.05, 0.09, green);
  if (detail < 2) return;
  const count = Math.round((u1 - u0 - 2 * tileEnds) / 0.62);
  for (let i = 0; i < count; i++) {
    const u = u0 + tileEnds + ((i + 0.5) * (u1 - u0 - 2 * tileEnds)) / count;
    const p = (du, dy) => F.P(u + du, 9.22 + dy, 0.125);
    quad4(out, 'tiles', p(0, -0.2), p(0.2, 0), p(0, 0.2), p(-0.2, 0), yellow);
  }
  if (detail === 3) fbox(out, 'stone', F, u0, u1, 8.42, 8.56, 0.02, 0.13, trim, { bottom: true });
}

/** Glazing bars in a round-headed wing opening; the middle bay of each wing is a door. */
function glazing(out, F, cx, r, sill, spring, depth, door, detail) {
  const d0 = -depth + 0.02;
  const d1 = -depth + 0.1;
  const bar = (u0, u1, y0, y1) => fbox(out, 'metal', F, u0, u1, y0, y1, d0, d1, frame);
  bar(cx - 0.06, cx + 0.06, sill, spring + r - 0.05);
  bar(cx - r, cx + r, spring - 1.35, spring - 1.2);
  for (const s of [-1, 1]) bar(cx + s * r * 0.66 - 0.05, cx + s * r * 0.66 + 0.05, sill, spring);
  if (door) fbox(out, 'metal', F, cx - r * 0.7, cx + r * 0.7, sill, sill + 1.55, d0, d1 + 0.05, panel);
  bar(cx - r, cx + r, spring - 0.05, spring + 0.07);
  const n = detail === 3 ? 12 : 8;
  archRing(out, 'metal', F, cx, spring, r * 0.72, r * 0.79, d0, d1, n, frame);
  if (detail < 3) return;
  for (let i = 1; i < 10; i++) {
    const a = arcPoint(cx, spring, r * 0.79, i, 10);
    const b = arcPoint(cx, spring, r * 0.99, i, 10);
    const [tu, tv] = [((b[1] - a[1]) / r) * 0.12, (-(b[0] - a[0]) / r) * 0.12];
    quad4(
      out,
      'metal',
      F.P(a[0] - tu, a[1] - tv, d1),
      F.P(a[0] + tu, a[1] + tv, d1),
      F.P(b[0] + tu, b[1] + tv, d1),
      F.P(b[0] - tu, b[1] - tv, d1),
      frame,
    );
  }
}

/** Iron canopy over the three arches of one wing (side = -1 or 1). */
function canopy(out, side, detail) {
  const [u0, u1] = side > 0 ? [5.0, 19.75] : [-19.75, -5.0];
  const F = facade([0, WING], [1, 0]);
  const top = [F.P(u0, 6.02), F.P(u1, 6.02), F.P(u1, 5.78, 2.65), F.P(u0, 5.78, 2.65)];
  const low = top.map(([x, y, z]) => [x, y - 0.13, z]);
  quad4(out, 'roofing', top[3], top[2], top[1], top[0], shade);
  quad4(out, 'metal', low[0], low[1], low[2], low[3], iron);
  quad4(out, 'metal', low[3], low[2], top[2], top[3], iron);
  quad4(out, 'metal', low[2], low[1], top[1], top[2], iron);
  quad4(out, 'metal', low[0], low[3], top[3], top[0], iron);
  if (detail === 0) return;
  fbox(out, 'metal', F, u0, u1, 5.52, 5.8, 2.55, 2.68, iron, { bottom: true });
  for (const x of [5.18, 9.73, 14.5, 19.32]) {
    const u = side * x;
    // The bracket: a wall post on a stone corbel and a curved arm out to the gutter.
    fbox(out, 'metal', F, u - 0.07, u + 0.07, 3.7, 5.86, 0.02, 0.17, iron);
    fbox(out, 'stone', F, u - 0.17, u + 0.17, 3.38, 3.72, 0, 0.3, trim, { bottom: true });
    const arm = detail > 1 ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1];
    const curve = arm.map((t) => [0.17 + 2.3 * t * t * 0.6 + 2.3 * t * 0.4, 3.95 + 1.72 * Math.sqrt(t)]);
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, b] = [curve[i], curve[i + 1]];
      for (const s of [-1, 1]) {
        const p = ([d, y], up) => F.P(u + s * 0.045, y + up, d);
        const q = [p(a, -0.07), p(b, -0.07), p(b, 0.07), p(a, 0.07)];
        if (s > 0) q.reverse();
        quad4(out, 'metal', ...q, iron);
      }
      const e = (s, [d, y], up) => F.P(u + s * 0.045, y + up, d);
      quad4(out, 'metal', e(-1, a, -0.07), e(1, a, -0.07), e(1, b, -0.07), e(-1, b, -0.07), iron);
    }
  }
}

function wing(out, side, detail) {
  const n = [4, 8, 10, 14][detail];
  const F = facade([0, WING], [1, 0]);
  const low = ['body', buff];
  const high = ['plaster', cream];
  const edges = [4.4, 9.73, 14.5, PAV];
  ARCHES.forEach((x, i) => {
    const cx = side * x;
    const u = [side * edges[i], side * edges[i + 1]].sort((a, b) => a - b);
    const door = i === 1;
    const sill = door ? 0.12 : 1.65;
    if (detail === 0) {
      flatArch(out, F, cx, 1.75, sill, SPRING, 5);
      return;
    }
    archBay(out, F, u[0], u[1], 0, 8.5, {
      cx,
      r: 1.75,
      sill,
      spring: SPRING,
      depth: 0.38,
      n,
      low,
      high,
    });
    if (detail > 0) {
      archRing(out, 'body', F, cx, SPRING, 1.75, 2.28, 0, 0.07, n, trim);
      if (detail > 1) glazing(out, F, cx, 1.75, sill, SPRING, 0.38, door, detail);
      fbox(out, 'stone', F, cx - 0.21, cx + 0.21, SPRING + 1.72, 8.5, 0, 0.15, trim, {
        bottom: true,
      });
    }
    if (detail > 1 && !door)
      fbox(out, 'stone', F, cx - 1.86, cx + 1.86, 1.52, 1.67, 0, 0.1, trim, { bottom: true });
  });
  const span = side > 0 ? [4.4, PAV] : [-PAV, -4.4];
  if (detail === 0) {
    const [a, b] = span;
    quad4(out, 'body', F.P(a, 0), F.P(b, 0), F.P(b, SPRING), F.P(a, SPRING), buff);
    quad4(out, 'plaster', F.P(a, SPRING), F.P(b, SPRING), F.P(b, 9.8), F.P(a, 9.8), cream);
  }
  fbox(out, 'body', F, span[0], span[1], FOOT, 0, -0.5, 0.0, buff);
  if (detail > 0) fbox(out, 'stone', F, span[0], span[1], FOOT, 0.42, -0.1, 0.09, trim);
  crownBand(out, F, span[0], span[1], detail, 0.35);
  const y = 10.45;
  const posts = [9.73, 14.5];
  const stops = [4.4, ...posts, PAV];
  if (detail === 0) balustrade(out, F, span[0], span[1], y, 0);
  for (let i = 0; i < 3 && detail > 0; i++) {
    const inner = i > 0 ? 0.26 : 0;
    const outer = i < 2 ? 0.26 : 0;
    const u = [side * (stops[i] + inner), side * (stops[i + 1] - outer)].sort((a, b) => a - b);
    balustrade(out, F, u[0], u[1], y, detail);
  }
  if (detail > 0) for (const x of posts) post(out, side * x, WING - 0.2, y, 0.26, 1.02, false, detail);
  if (detail > 1) {
    // Rainwater pipes in the two corners of the wing.
    for (const x of [5.02, 18.95]) {
      const u = side * x;
      fbox(out, 'metal', F, u - 0.07, u + 0.07, 0.1, 9.55, 0.03, 0.17, iron);
      fbox(out, 'metal', F, u - 0.17, u + 0.17, 9.35, 9.8, 0.03, 0.38, iron, { bottom: true });
    }
  }
}

/** Two storeys of three small shuttered windows on a wall plane, in a cream field. */
function smallWindows(out, F, centre, detail) {
  for (const step of [-1.85, 0, 1.85]) {
    const u = centre + step;
    for (const [y0, y1] of [
      [1.5, 3.55],
      [5.75, 8.2],
    ]) {
      fan(
        out,
        'glass',
        [F.P(u - 0.5, y0, 0.05), F.P(u + 0.5, y0, 0.05), F.P(u + 0.5, y1, 0.05), F.P(u - 0.5, y1, 0.05)],
        iron,
      );
      if (detail < 2) continue;
      for (const s of [-1, 1])
        fbox(out, 'stone', F, u + s * 0.6 - 0.1, u + s * 0.6 + 0.1, y0, y1, 0, 0.14, trim);
      fbox(out, 'stone', F, u - 0.7, u + 0.7, y1, y1 + 0.16, 0, 0.16, trim, { bottom: true });
      fbox(out, 'stone', F, u - 0.7, u + 0.7, y0 - 0.14, y0, 0, 0.16, trim, { bottom: true });
      if (detail === 3) {
        fbox(out, 'metal', F, u - 0.03, u + 0.03, y0, y1, 0.05, 0.1, ink);
        for (let k = 1; k < 4; k++) {
          const y = y0 + ((y1 - y0) * k) / 4;
          fbox(out, 'metal', F, u - 0.5, u + 0.5, y - 0.03, y + 0.03, 0.05, 0.09, ink);
        }
      }
    }
    if (detail > 0) {
      fbox(out, 'plaster', F, u - 0.72, u + 0.72, 3.95, 4.55, 0, 0.04, cream);
      fbox(out, 'plaster', F, u - 0.72, u + 0.72, 4.78, 5.4, 0, 0.04, cream);
    }
  }
}

function endPavilion(out, side, detail) {
  const x = side > 0 ? [PAV, HALF] : [-HALF, -PAV];
  const F = facade([0, END], [1, 0]);
  abox(out, 'body', [x[0], FOOT, BACK], [x[1], 10.3, END], buff, { bottom: false });
  if (detail > 0) fbox(out, 'stone', F, x[0], x[1], FOOT, 0.42, -0.02, 0.09, trim);
  const centre = side * (PAV + HALF) * 0.5;
  smallWindows(out, F, centre, detail);
  crownBand(out, F, x[0], x[1], detail, 1.0);
  const S =
    side > 0 ? facade([HALF, END], [0, -1]) : facade([-HALF, BACK], [0, 1]);
  const length = END - BACK;
  crownBand(out, S, 0, length, Math.min(detail, 1), 1.0);
  if (detail > 0) fbox(out, 'stone', S, 0, length, FOOT, 0.42, -0.02, 0.09, trim);
  if (detail > 0) for (const c of [length * 0.25, length * 0.72]) smallWindows(out, S, c, detail - 1);
  // Corner strips of dressed stone.
  for (const u of detail > 0 ? [x[0] + 0.55, x[1] - 0.55] : [])
    fbox(out, 'body', F, u - 0.55, u + 0.55, 0.42, 8.5, 0, 0.12, trim);
  const y = 10.45;
  for (const px of [PAV + 0.45, HALF - 0.45])
    post(out, side * px, END - 0.42, y, 0.42, 1.12, true, detail);
  const front = side > 0 ? [PAV + 0.87, HALF - 0.87] : [-HALF + 0.87, -PAV - 0.87];
  balustrade(out, F, front[0], front[1], y, detail);
  if (detail > 1)
    for (const t of [1 / 3, 2 / 3])
      post(out, front[0] + (front[1] - front[0]) * t, END - 0.2, y, 0.2, 0.97, false, 1);
  // The balustrade returns along the first part of the gable end.
  const back = side > 0 ? [0.87, 7] : [length - 7, length - 0.87];
  balustrade(out, S, back[0], back[1], y, detail);
  post(out, side * (HALF - 0.42), END - 7.4, y, 0.4, 1.12, detail > 0, detail);
  fbox(
    out,
    'body',
    S,
    side > 0 ? 7.8 : 0,
    side > 0 ? length : length - 7.8,
    y,
    y + 0.8,
    -0.35,
    0,
    trim,
  );
}

/** Metal roofs with a raised louvred ridge behind the parapets. */
function wingRoof(out, side, detail) {
  const x = side > 0 ? [4.4, HALF - 0.4] : [-HALF + 0.4, -4.4];
  const hip = side > 0 ? [x[0], x[1] - 5] : [x[0] + 5, x[1]];
  const [zf, zb, zr] = [WING - 0.45, BACK + 0.2, -1.3];
  const [y0, y1] = [10.35, 12.75];
  const [a, b, c, d] = [
    [x[0], y0, zf],
    [x[1], y0, zf],
    [x[1], y0, zb],
    [x[0], y0, zb],
  ];
  const [e, f] = [
    [hip[0], y1, zr],
    [hip[1], y1, zr],
  ];
  quad4(out, 'roofing', a, b, f, e, zinc);
  quad4(out, 'roofing', c, d, e, f, zinc);
  tri(out, 'roofing', b, c, f, zinc);
  tri(out, 'roofing', d, a, e, zinc);
  // Ridge ventilator seen above the balustrade.
  const v = side > 0 ? [6.6, 18.4] : [-18.4, -6.6];
  abox(out, 'metal', [v[0], 12.1, zr - 1.25], [v[1], 13.35, zr + 1.25], shade, { bottom: false });
  const R = [
    [v[0] - 0.35, 13.25, zr + 1.65],
    [v[1] + 0.35, 13.25, zr + 1.65],
    [v[1] + 0.35, 13.25, zr - 1.65],
    [v[0] - 0.35, 13.25, zr - 1.65],
    [v[0] - 0.35, 13.95, zr],
    [v[1] + 0.35, 13.95, zr],
  ];
  quad4(out, 'roofing', R[0], R[1], R[5], R[4], zinc);
  quad4(out, 'roofing', R[2], R[3], R[4], R[5], zinc);
  tri(out, 'roofing', R[1], R[2], R[5], zinc);
  tri(out, 'roofing', R[3], R[0], R[4], zinc);
  quad4(out, 'roofing', R[3], R[2], R[1], R[0], shade);
  if (detail < 2) return;
  const F = facade([0, zr + 1.25], [1, 0]);
  for (let u = v[0] + 0.9; u < v[1]; u += 1.8)
    fbox(out, 'metal', F, u - 0.05, u + 0.05, 12.35, 13.25, 0, 0.06, zinc);
}

/** Outline of the clock gable from the left impost over the crown to the right one. */
function gableOutline(n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (Math.PI * i) / n;
    const x = 4.12 * Math.cos(a);
    // The curve lifts to the lantern base over the middle third.
    const lift = Math.max(0, 1 - Math.abs(x) / 2.3);
    pts.push([x, 13.05 + 4.15 * Math.sin(a) + 1.05 * lift * lift]);
  }
  return pts;
}

function clockPavilion(out, detail) {
  const F = facade([0, MID], [1, 0]);
  const n = [6, 10, 14, 20][detail];
  const wall = ['body', buff];
  const Y = 13.05;
  const R = 2.78;
  // Ground storey with the great door, then the storey of the inscription.
  archBay(out, F, -4.6, 4.6, 0, 10.05, {
    cx: 0,
    r: 1.92,
    sill: 0.1,
    spring: 5.72,
    depth: 0.6,
    n: [5, 8, 12, 16][detail],
    low: wall,
    high: wall,
  });
  fbox(out, 'body', F, -4.6, 4.6, FOOT, 0, -1.4, 0, buff);
  for (const s of [-1, 1]) {
    // Side walls of the projecting block, up to the impost.
    const S = s > 0 ? facade([4.6, MID], [0, -1]) : facade([-4.6, BACK], [0, 1]);
    const L = MID - BACK;
    const [u0, u1] = s > 0 ? [0, 4.2] : [L - 4.2, L];
    quad4(out, 'body', S.P(u0, 0), S.P(u1, 0), S.P(u1, 12.4), S.P(u0, 12.4), buff);
  }
  // Gable wall: jambs and arch round the clock recess.
  const g = facade([0, MID], [1, 0]);
  for (const s of [-1, 1]) {
    const strip = (x0, x1, y1) => {
      const u = [s * x0, s * x1].sort((a, b) => a - b);
      quad4(out, 'body', g.P(u[0], 10.05), g.P(u[1], 10.05), g.P(u[1], y1), g.P(u[0], y1), buff);
    };
    strip(R, 4.12, Y);
    strip(4.12, 4.6, 12.4);
    // Upright foot of the vault, and the ledge that closes the projecting block.
    const S = s > 0 ? facade([4.12, MID], [0, -1]) : facade([-4.12, MID - 3.2], [0, 1]);
    quad4(out, 'roofing', S.P(0, 12.3), S.P(3.2, 12.3), S.P(3.2, Y), S.P(0, Y), zinc);
    const ledge = [g.P(s * 3.4, 12.4), g.P(s * 4.6, 12.4), g.P(s * 4.6, 12.4, -4.2), g.P(s * 3.4, 12.4, -4.2)];
    quad4(out, 'body', ...(s < 0 ? ledge.toReversed() : ledge), trim);
  }
  const outline = gableOutline(n);
  for (let i = 0; i < n; i++) {
    const a = arcPoint(0, Y, R, i, n);
    const b = arcPoint(0, Y, R, i + 1, n);
    const [c, d] = [outline[i + 1], outline[i]];
    quad4(out, 'body', g.P(...a), g.P(...b), g.P(...c), g.P(...d), buff);
    // Reveal of the recess and the zinc vault behind the gable.
    quad4(out, 'body', g.P(...b), g.P(...a), g.P(...a, -0.55), g.P(...b, -0.55), trim);
    quad4(out, 'roofing', g.P(...d, 0), g.P(...c, 0), g.P(...c, -3.2), g.P(...d, -3.2), zinc);
    if (detail > 0) {
      const k = 0.915;
      const inner = ([x, y]) => [x * k, Y + (y - Y) * k];
      const [ci, di] = [inner(c), inner(d)];
      quad4(out, 'stone', g.P(...di, 0.2), g.P(...ci, 0.2), g.P(...c, 0.2), g.P(...d, 0.2), trim);
      quad4(out, 'stone', g.P(...d, 0.2), g.P(...c, 0.2), g.P(...c, 0), g.P(...d, 0), trim);
      quad4(out, 'stone', g.P(...di, 0), g.P(...ci, 0), g.P(...ci, 0.2), g.P(...di, 0.2), trim);
    }
  }
  // Closing face of the vault at the rear.
  fan(out, 'body', [g.P(-4.12, 12.3, -3.2), ...outline.map((p) => g.P(...p, -3.2)), g.P(4.12, 12.3, -3.2)], buff);
  const field = [[-R, 10.05], [R, 10.05]];
  for (let i = 0; i <= n; i++) field.push(arcPoint(0, Y, R, n - i, n));
  fan(out, 'body', field.map((p) => g.P(...p, -0.55)), trim);
  for (const s of [-1, 1]) {
    const e = [g.P(s * R, 10.05, -0.55), g.P(s * R, 10.05), g.P(s * R, Y), g.P(s * R, Y, -0.55)];
    quad4(out, 'body', ...(s < 0 ? e.toReversed() : e), trim);
  }
  const sill = [g.P(-R, 10.05), g.P(R, 10.05), g.P(R, 10.05, -0.55), g.P(-R, 10.05, -0.55)];
  quad4(out, 'body', ...sill, trim);
  // Clock: carved ring, dial, numerals and hands.
  const sides = [8, 16, 24, 32][detail];
  const disc = (r, d, color, slot) =>
    fan(
      out,
      slot,
      Array.from({ length: sides }, (_, i) => {
        const a = (2 * Math.PI * i) / sides;
        return g.P(r * Math.cos(a), Y + r * Math.sin(a), d);
      }),
      color,
    );
  disc(1.88, -0.48, buff, 'body');
  disc(1.45, -0.44, ink, 'metal');
  disc(1.36, -0.4, dial, 'plaster');
  const hand = (angle, length, weight, d) => {
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    const p = (along, across) => g.P(s * along + c * across, Y + c * along - s * across, d);
    quad4(out, 'metal', p(-0.12, -weight), p(-0.12, weight), p(length, weight), p(length, -weight), ink);
  };
  if (detail > 0) {
    hand(-0.72, 1.02, 0.06, -0.35);
    hand(-2.6, 0.72, 0.08, -0.35);
  }
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6;
      const [s, c] = [Math.sin(a), Math.cos(a)];
      const w = detail === 3 && i % 3 === 0 ? 0.11 : 0.07;
      const p = (r, t) => g.P(s * r + c * t, Y + c * r - s * t, -0.365);
      quad4(out, 'metal', p(0.92, -w), p(0.92, w), p(1.24, w), p(1.24, -w), ink);
    }
  if (detail === 3) {
    // REPOBLIKAN'I MADAGASIKARA on the arc above the clock.
    const words = "REPOBLIKAN'I MADAGASIKARA";
    const w = 0.17;
    [...words].forEach((ch, i) => {
      const a = ((i - (words.length - 1) / 2) / words.length) * 2.05;
      const [s, c] = [Math.sin(a), Math.cos(a)];
      letter(out, 'plaster', ch, w, 0.3, 0.032, (u, v) => {
        const r = 2.2 + v;
        const t = u - w / 2;
        return g.P(s * r + c * t, Y + c * r - s * t, -0.5);
      }, white);
    });
  }
  // Impost cornices at the foot of the arch.
  for (const s of [-1, 1]) {
    const u = [s * 3.55, s * 4.86].sort((a, b) => a - b);
    fbox(out, 'stone', g, u[0], u[1], 12.36, 12.62, -2.1, 0.32, trim, { bottom: true });
    fbox(out, 'stone', g, u[0] + (s < 0 ? 0.12 : 0), u[1] - (s > 0 ? 0.12 : 0), 12.02, 12.36, -2, 0.2, trim);
  }
  // Keystone with its boss, running up into the lantern base.
  const key = [
    [-0.38, 15.7],
    [0.38, 15.7],
    [0.62, 18],
    [-0.62, 18],
  ];
  fan(out, 'stone', key.map((p) => g.P(...p, 0.34)), trim);
  quad4(out, 'stone', g.P(...key[0], 0), g.P(...key[0], 0.34), g.P(...key[3], 0.34), g.P(...key[3], 0), trim);
  quad4(out, 'stone', g.P(...key[1], 0.34), g.P(...key[1], 0), g.P(...key[2], 0), g.P(...key[2], 0.34), trim);
  quad4(out, 'stone', g.P(...key[1], 0.34), g.P(...key[0], 0.34), g.P(...key[0], -0.4), g.P(...key[1], -0.4), trim);
  if (detail > 1) ball(out, 'stone', 0, 17.35, MID + 0.36, 0.22, 8, trim);

  // Coupled columns on pedestals either side of the door.
  for (const s of [-1, 1]) {
    const u = [s * 2.55, s * 4.92].sort((a, b) => a - b);
    fbox(out, 'body', g, u[0], u[1], FOOT, 2.3, -0.02, 0.98, buff);
    fbox(out, 'stone', g, u[0] - 0.08, u[1] + 0.08, 2.3, 2.52, 0, 1.08, trim, { bottom: true });
    if (detail > 1) fbox(out, 'stone', g, u[0] - 0.05, u[1] + 0.05, FOOT, 0.35, 0, 1.04, trim);
    fbox(out, 'body', g, u[0] + 0.1, u[1] - 0.1, 8.5, 9.75, 0, 0.88, buff, { bottom: true });
    fbox(out, 'stone', g, u[0] - 0.12, u[1] + 0.12, 9.75, 10.12, 0, 1.08, trim, { bottom: true });
    if (detail > 0) fbox(out, 'stone', g, u[0], u[1], 8.42, 8.62, 0, 0.96, trim, { bottom: true });
    for (const x of [3.18, 4.14]) {
      const [cx, cz] = [s * x, MID + 0.5];
      const m = [5, 8, 12, 16][detail];
      shaft(out, 'stone', cx, cz, 2.52, 8.42, 0.35, 0.29, m, columnGrey);
      if (detail === 0) continue;
      abox(out, 'stone', [cx - 0.42, 2.52, cz - 0.42], [cx + 0.42, 2.72, cz + 0.42], trim);
      abox(out, 'stone', [cx - 0.4, 8.22, cz - 0.4], [cx + 0.4, 8.43, cz + 0.4], trim);
      if (detail > 1) {
        shaft(out, 'stone', cx, cz, 2.72, 2.88, 0.43, 0.36, m, columnGrey);
        shaft(out, 'stone', cx, cz, 7.98, 8.22, 0.29, 0.39, m, trim);
      }
    }
  }
  // Moulded arch, transom, gates and inscription of the entrance.
  if (detail > 0) {
    archRing(out, 'stone', F, 0, 5.72, 1.92, 2.36, 0, 0.09, n, trim);
    for (const s of [-1, 1]) {
      const u = [s * 1.92, s * 2.36].sort((a, b) => a - b);
      fbox(out, 'stone', F, u[0], u[1], 0, 5.72, 0, 0.09, trim);
    }
    fbox(out, 'stone', F, -0.2, 0.2, 7.55, 8.5, 0, 0.24, trim, { bottom: true });
    fbox(out, 'stone', F, -2.55, 2.55, 8.5, 8.66, 0, 0.14, trim, { bottom: true });
    fbox(out, 'stone', F, -2.55, 2.55, 9.88, 10.05, 0, 0.14, trim, { bottom: true });
    fbox(out, 'metal', F, -2.0, 2.0, 4.86, 5.02, -0.58, 0.04, panel, { bottom: true });
    fbox(out, 'metal', F, -1.45, 1.45, 0.1, 1.55, -0.58, -0.44, panel);
  }
  if (detail > 1) {
    const bars = detail === 3 ? 13 : 7;
    for (let i = 0; i <= bars; i++) {
      const u = -1.88 + (3.76 * i) / bars;
      fbox(out, 'metal', F, u - 0.03, u + 0.03, 1.55, 4.86, -0.56, -0.5, frame);
    }
    for (const u of [-1.45, 0, 1.45])
      fbox(out, 'metal', F, u - 0.07, u + 0.07, 0.1, 4.86, -0.56, -0.42, frame);
    // Fan light: spokes and two arcs.
    archRing(out, 'metal', F, 0, 5.72, 1.4, 1.48, -0.56, -0.5, 14, frame);
    archRing(out, 'metal', F, 0, 5.72, 0.5, 0.58, -0.56, -0.5, 8, frame);
    fbox(out, 'metal', F, -1.92, 1.92, 5.66, 5.78, -0.56, -0.48, frame);
    for (let i = 1; i < 12; i++) {
      const a = arcPoint(0, 5.72, 0.55, i, 12);
      const b = arcPoint(0, 5.72, 1.9, i, 12);
      const [tu, tv] = [((b[1] - a[1]) / 1.35) * 0.025, (-(b[0] - a[0]) / 1.35) * 0.025];
      quad4(
        out,
        'metal',
        F.P(a[0] - tu, a[1] - tv, -0.52),
        F.P(a[0] + tu, a[1] + tv, -0.52),
        F.P(b[0] + tu, b[1] + tv, -0.52),
        F.P(b[0] - tu, b[1] - tv, -0.52),
        frame,
      );
    }
    const name = 'ANTANANARIVO';
    const pitch = 0.4;
    [...name].forEach((ch, i) => {
      const u = (i - (name.length - 1) / 2) * pitch - 0.13;
      letter(out, 'plaster', ch, 0.26, 0.5, 0.034, (a, v) => F.P(u + a, 9.0 + v, 0.05), white);
    });
  }
}

function lantern(out, detail) {
  const z = MID - 0.95;
  const base = 18.05;
  frustum(out, 'stone', 0, z, base - 0.6, base + 0.2, 1.12, 1.05, trim, false);
  frustum(out, 'stone', 0, z, base + 0.2, base + 0.85, 1.05, 1.36, trim);
  const y = base + 0.85;
  const F = [
    facade([0, z + 1.32], [1, 0]),
    facade([1.32, z], [0, -1]),
    facade([0, z - 1.32], [-1, 0]),
    facade([-1.32, z], [0, 1]),
  ];
  for (const f of F) {
    if (detail === 0) fbox(out, 'stone', f, -1.32, 1.32, y, y + 0.8, -0.2, 0, trim);
    else {
      fbox(out, 'stone', f, -1.32, 1.32, y + 0.64, y + 0.82, -0.24, 0.03, trim, { bottom: true });
      const m = detail > 1 ? 6 : 4;
      for (let i = 0; i < m; i++) {
        const [px, , pz] = f.P(-1.1 + (2.2 * i) / (m - 1), 0, -0.13);
        shaft(out, 'stone', px, pz, y, y + 0.64, 0.12, 0.09, 4, trim, Math.PI / 4);
      }
    }
  }
  // Four piers, open arches between them.
  const top = 21.05;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      abox(
        out,
        'body',
        [sx * 0.64 - 0.23, y, z + sz * 0.64 - 0.23],
        [sx * 0.64 + 0.23, top, z + sz * 0.64 + 0.23],
        buff,
        { bottom: false },
      );
  const m = [2, 4, 6, 8][detail];
  for (const f of F) {
    for (const d of detail > 1 ? [-0.45, -0.89] : [-0.45]) {
      for (let i = 0; i < m; i++) {
        const a = arcPoint(0, 20.28, 0.41, i, m);
        const b = arcPoint(0, 20.28, 0.41, i + 1, m);
        const q = [f.P(...a, d), f.P(...b, d), f.P(b[0], top, d), f.P(a[0], top, d)];
        if (d < -0.5) q.reverse();
        quad4(out, 'body', ...q, buff);
        if (detail > 1 && d > -0.5)
          quad4(out, 'body', f.P(...b, d), f.P(...a, d), f.P(...a, -0.89), f.P(...b, -0.89), buff);
      }
    }
  }
  quad4(out, 'body', [-0.87, top, z - 0.87], [0.87, top, z - 0.87], [0.87, top, z + 0.87], [-0.87, top, z + 0.87], buff);
  abox(out, 'body', [-0.88, top, z - 0.88], [0.88, top + 0.42, z + 0.88], buff);
  frustum(out, 'stone', 0, z, top + 0.42, top + 0.72, 0.9, 1.07, trim);
  frustum(out, 'stone', 0, z, top + 0.72, top + 1.02, 0.95, 0.86, trim);
  // Small stepped dome and the spike with its star.
  const bell = [
    [0.8, 22.07],
    [0.72, 22.5],
    [0.52, 22.88],
    [0.28, 23.08],
    [0.14, 23.35],
  ];
  const s = [6, 8, 12, 16][detail];
  for (let i = 0; i + 1 < bell.length; i++)
    shaft(out, 'body', 0, z, bell[i][1], bell[i + 1][1], bell[i][0], bell[i + 1][0], s, trim);
  shaft(out, 'metal', 0, z, 23.35, 25.95, 0.07, 0.012, detail > 1 ? 6 : 4, frame);
  if (detail > 0) ball(out, 'metal', 0, 23.68, z, 0.16, 6, frame);
  if (detail > 1) {
    ball(out, 'metal', 0, 24.55, z, 0.09, 6, frame);
    const star = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * i) / 5;
      const r = i % 2 ? 0.07 : 0.17;
      return [r * Math.sin(a), 25.28 + r * Math.cos(a)];
    });
    for (let i = 0; i < 10; i++) {
      const [a, b] = [star[i], star[(i + 1) % 10]];
      tri(out, 'metal', [0, 25.28, z + 0.05], [b[0], b[1], z + 0.04], [a[0], a[1], z + 0.04], frame);
      tri(out, 'metal', [0, 25.28, z - 0.05], [a[0], a[1], z - 0.04], [b[0], b[1], z - 0.04], frame);
    }
  }
  for (const x of [-1.05, 1.05])
    if (detail > 0) shaft(out, 'metal', x, z + 1.36, y, 24.05, 0.045, 0.03, 5, frame);
}

/** Metal roof of the entrance hall, running back from the clock gable to the tracks. */
function hallRoof(out, detail) {
  const [zf, zb] = [MID - 3.2, BACK + 0.15];
  const section = [
    [-4.6, 10.3],
    [-4.35, 12.4],
    [-2.6, 15.3],
    [0, 15.95],
    [2.6, 15.3],
    [4.35, 12.4],
    [4.6, 10.3],
  ];
  for (let i = 0; i + 1 < section.length; i++) {
    const [a, b] = [section[i], section[i + 1]];
    quad4(out, 'roofing', [...a, zf], [...b, zf], [...b, zb], [...a, zb], zinc);
  }
  fan(out, 'plaster', section.map((p) => [...p, zb]), cream);
  if (detail > 0)
    for (const s of [-1, 1])
      abox(out, 'metal', [s * 2.6 - 0.1, 15.24, zb], [s * 2.6 + 0.1, 15.42, zf], shade, {
        bottom: false,
      });
}

/** Track side: no open photograph, so only the wall and plain round-headed openings. */
function rear(out, detail) {
  const B = facade([PAV, BACK], [-1, 0]);
  const width = 2 * PAV;
  if (detail < 2) {
    if (detail > 0)
      for (let i = 0; i < 7; i++) flatArch(out, B, (width * (i + 0.5)) / 7, 1.5, 0.1, 4.6, 8);
    quad4(out, 'plaster', B.P(0, FOOT), B.P(width, FOOT), B.P(width, 10.4), B.P(0, 10.4), cream);
  } else {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const u0 = (width * i) / count;
      const u1 = (width * (i + 1)) / count;
      archBay(out, B, u0, u1, 0, 10.4, {
        cx: (u0 + u1) / 2,
        r: 1.5,
        sill: 0.1,
        spring: 4.6,
        depth: 0.3,
        n: [4, 6, 8, 10][detail],
        low: ['plaster', cream],
        high: ['plaster', cream],
      });
      if (detail > 1) archRing(out, 'body', B, (u0 + u1) / 2, 4.6, 1.5, 1.9, 0, 0.06, 10, trim);
    }
    fbox(out, 'body', B, 0, width, FOOT, 0, -0.5, 0, buff);
    fbox(out, 'stone', B, 0, width, FOOT, 0.42, -0.02, 0.07, trim);
  }
  fbox(out, 'stone', B, -HALF + PAV, width + HALF - PAV, 9.9, 10.35, -0.2, 0.24, trim, {
    bottom: true,
  });
}

function station(out, detail) {
  for (const side of [-1, 1]) {
    wing(out, side, detail);
    endPavilion(out, side, detail);
    wingRoof(out, side, detail);
    canopy(out, side, detail);
  }
  clockPavilion(out, detail);
  lantern(out, detail);
  hallRoof(out, detail);
  rear(out, detail);
}

export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildMaster = (out) => station(out, 3);
