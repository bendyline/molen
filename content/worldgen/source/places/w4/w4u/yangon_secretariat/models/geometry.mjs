/**
 * The Secretariat (Ministers' Building), Yangon: three brick wings with pale yellow stone trim round
 * a court that opens north. Two-storey arcades link seven taller pavilions: two at the north ends
 * with four domed towers each, two in the middle of the long wings with a giant arch, a clock and a
 * glazed lantern, the south centre with its two gables, and two plain ones at the south corners.
 *
 * Frame: the outline is way 264732913 (reference-rights/osm-outline.json); +Z is south, +X east.
 * Y = 0 is the pavement. Heights are measured in open photographs with the mapped widths as scale
 * (reference-rights/open-review.md). One recipe draws four levels: 0 skyline to 3 closeup.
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_flemish', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.72, metallic: 0.05 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.82 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'Sashes and arcade shadow', roughness: 0.7 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
};
const BRICK = rgb('b0503f'),
  DEEP = rgb('9a4335'),
  STONE = rgb('ddb67e'),
  CREAM = rgb('e8c998'),
  FOOT = rgb('9a7d62'),
  SHEET = rgb('a45a50'),
  DOME = rgb('a34b45'),
  WHITE = rgb('e9e4d8'),
  SASH = rgb('47504f'),
  HOLLOW = rgb('574a42'),
  GLASS = rgb('9ba9a6'),
  STEEL = rgb('5e6462');

const FOUND = -5.4;
// Storeys: ground arcade, belt, upper storey, cornice; pavilions carry one more.
const BELT = 5.15,
  FLOOR = 6.1,
  EAVE = 10.75,
  CORNICE = 11.7,
  PARAPET = 12.4,
  THIRD = 13.1,
  CROWN = 17,
  TOP = 18.2,
  WALL = 18.9;
const pick = (t, ...v) => v[t];

const sheet = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A block standing forward from a wall: no back, and an underside only where it is seen. */
function relief(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom = false, top = true } = {}) {
  const p = F.P;
  quad4(out, slot, p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1), color);
  quad4(out, slot, p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), color);
  quad4(out, slot, p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1), color);
  if (top) quad4(out, slot, p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0), color);
  if (bottom) quad4(out, slot, p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), color);
}
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Half circle over [c - w, c + w], from the left spring to the right one. */
const arc = (c, w, spring, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = Math.PI * (1 - i / n);
  return [c + w * Math.cos(a), spring + w * Math.sin(a)];
});

/** A flat arched shape a little in front of the wall. */
function archPatch(out, slot, F, c, w, low, spring, n, d, color) {
  const p = [[c + w, low], ...arc(c, w, spring, n).reverse(), [c - w, low]];
  fan(out, slot, p.map(([u, y]) => F.P(u, y, d)), color);
}

/** A band of stone round an arch. */
function ringOf(out, F, c, w, spring, thick, n, d, color) {
  const a = arc(c, w, spring, n),
    b = arc(c, w + thick, spring, n);
  for (let i = 0; i < n; i++) quad4(out, 'trim', F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), F.P(...b[i], d), color);
}

/** Wall between u0..u1 and y0..y1 with arched or square openings set back into it. */
function pierced(out, F, u0, u1, y0, y1, holes, color, t) {
  const n = pick(t, 2, 2, 4, 6);
  let at = u0;
  const fill = (a, b, y, Y) => {
    if (b - a > 1e-3 && Y - y > 1e-3) sheet(out, 'wall', F, a, b, y, Y, 0, color);
  };
  for (const { c, w, low, spring, flat = false, depth = 0.6, back = SASH } of holes) {
    const top = flat ? spring : spring + w;
    fill(at, c - w, y0, y1);
    fill(c - w, c + w, y0, low);
    fill(c - w, c + w, top, y1);
    at = c + w;
    const curve = flat ? [[c - w, spring], [c + w, spring]] : arc(c, w, spring, n);
    const line = [[c - w, low], ...curve, [c + w, low]];
    if (!flat)
      for (let i = 0; i < n; i++) {
        const corner = i < n / 2 ? [c - w, top] : [c + w, top];
        tri(out, 'wall', F.P(...curve[i], 0), F.P(...curve[i + 1], 0), F.P(...corner, 0), color);
      }
    for (let i = 0; i + 1 < line.length; i++) quad4(out, 'trim', F.P(...line[i], 0), F.P(...line[i], -depth), F.P(...line[i + 1], -depth), F.P(...line[i + 1], 0), CREAM);
    quad4(out, 'trim', F.P(c - w, low, 0), F.P(c + w, low, 0), F.P(c + w, low, -depth), F.P(c - w, low, -depth), CREAM);
    fan(out, 'dark', [...line].reverse().map(([u, y]) => F.P(u, y, -depth)), back);
  }
  fill(at, u1, y0, y1);
}

/** The two-storey arcades of a wing: arches in threes between broad piers. */
function arcade(out, a, b, t, { open = true } = {}) {
  const F = wallFace(a, b),
    L = length(a, b);
  sheet(out, 'trim', F, 0, L, FOUND, 0, 0, FOOT);
  if (t < 2) {
    sheet(out, 'wall', F, 0, L, 0, PARAPET, 0, BRICK);
    sheet(out, 'trim', F, 0, L, BELT, FLOOR, 0.06, STONE);
    sheet(out, 'trim', F, 0, L, EAVE, CORNICE, 0.06, STONE);
    const n = Math.max(2, Math.round(L / pick(t, 17, 6.4)));
    for (let i = 0; i < n; i++) {
      const c = ((i + 0.5) * L) / n,
        w = (L / n) * 0.36;
      if (!t) {
        sheet(out, 'dark', F, c - w, c + w, 1, 4.4, 0.06, HOLLOW);
        sheet(out, 'dark', F, c - w, c + w, 7, 10, 0.06, HOLLOW);
      } else for (const s of [-1, 1]) for (const [y, Y] of [[0.9, 4.4], [6.9, 10.1]]) sheet(out, 'dark', F, c + s * 1.45 - 1, c + s * 1.45 + 1, y, Y, 0.06, HOLLOW);
    }
    return;
  }
  // Groups of three arches; what is left over goes to the broad piers.
  const step = 2.85,
    groups = Math.max(1, Math.round(L / 9.9)),
    G = L / groups;
  const holes = [];
  for (let g = 0; g < groups; g++) for (const k of [-1, 0, 1]) holes.push((g + 0.5) * G + k * step);
  const w = 1.02;
  if (t < 3) {
    sheet(out, 'wall', F, 0, L, 0, PARAPET, 0, BRICK);
    for (const [y, Y] of [[BELT, FLOOR], [EAVE, CORNICE]]) relief(out, 'trim', F, 0, L, y, Y, 0, 0.3, STONE, { bottom: true });
    for (const c of holes) {
      archPatch(out, 'trim', F, c, w + 0.2, 0.1, 3.35, 4, 0.06, CREAM);
      archPatch(out, 'dark', F, c, w, 0.15, 3.35, 4, 0.11, open ? HOLLOW : SASH);
      archPatch(out, 'dark', F, c, 0.95, open ? 7.2 : 6.35, 9.15, 4, 0.11, open ? HOLLOW : SASH);
      if (open) sheet(out, 'trim', F, c - 0.95, c + 0.95, 6.35, 7.2, 0.11, CREAM);
    }
    for (let g = 0; g <= groups; g++) {
      const u = Math.min(L - 0.42, Math.max(0.42, g * G));
      sheet(out, 'trim', F, u - 0.42, u + 0.42, 0, BELT, 0.16, STONE);
      sheet(out, 'trim', F, u - 0.5, u + 0.5, EAVE - 0.5, EAVE, 0.16, CREAM);
    }
    return;
  }
  pierced(out, F, 0, L, 0, BELT, holes.map((c) => ({ c, w, low: open ? 0.15 : 0.9, spring: 3.35, depth: open ? 1.2 : 0.5, back: open ? HOLLOW : SASH })), BRICK, t);
  pierced(out, F, 0, L, FLOOR, EAVE, holes.map((c) => ({ c, w: 0.95, low: 6.35, spring: 9.15, depth: open ? 1.2 : 0.5, back: open ? HOLLOW : SASH })), BRICK, t);
  sheet(out, 'wall', F, 0, L, BELT, FLOOR, 0, BRICK);
  sheet(out, 'wall', F, 0, L, EAVE, PARAPET, 0, BRICK);
  belts(out, F, 0, L, t, [[BELT, FLOOR], [EAVE, CORNICE]]);
  fbox(out, 'trim', F, 0, L, PARAPET - 0.2, PARAPET + 0.08, -0.45, 0.14, CREAM, { bottom: true });
  for (let g = 0; g <= groups; g++) {
    const u = Math.min(L - 0.42, Math.max(0.42, g * G));
    for (const [y, Y] of [[0, BELT], [FLOOR, EAVE]]) relief(out, y ? 'wall' : 'trim', F, u - 0.42, u + 0.42, y, Y, 0, 0.2, y ? DEEP : STONE);
    relief(out, 'trim', F, u - 0.5, u + 0.5, EAVE - 0.5, EAVE, 0, 0.27, CREAM);
  }
  for (const c of holes) {
    ringOf(out, F, c, w, 3.35, 0.24, 6, 0.06, CREAM);
    ringOf(out, F, c, 0.95, 9.15, 0.2, 6, 0.06, DEEP);
    relief(out, 'trim', F, c - 0.13, c + 0.13, 3.35 + w, 3.35 + w + 0.42, 0, 0.14, CREAM);
    for (const s of [-1, 1]) {
      const u = c + s * (step / 2);
      if (Math.abs(((u / G) % 1) - 0.5) < 0.45) {
        relief(out, 'trim', F, u - 0.36, u + 0.36, 3.05, 3.35, 0, 0.1, CREAM);
        relief(out, 'trim', F, u - 0.34, u + 0.34, 8.87, 9.15, 0, 0.1, CREAM);
      }
    }
    if (open) {
      // Stone balustrades in the openings.
      relief(out, 'trim', F, c - 0.95, c + 0.95, 7.12, 7.26, -0.32, -0.12, CREAM, { bottom: true });
      for (let i = -2; i <= 2; i++) sheet(out, 'trim', F, c + i * 0.38 - 0.08, c + i * 0.38 + 0.08, 6.35, 7.12, -0.2, CREAM);
    } else {
      sheet(out, 'trim', F, c - 0.05, c + 0.05, 6.35, 9.9, -0.44, CREAM);
      sheet(out, 'trim', F, c - 0.95, c + 0.95, 9.05, 9.2, -0.42, CREAM);
    }
  }
}

/** Stone belts with a dark drip course and small blocks under the upper lip. */
function belts(out, F, u0, u1, t, rows, d = 0) {
  for (const [y, Y] of rows) {
    if (t < 3) {
      relief(out, 'trim', F, u0, u1, y, Y, 0, d + 0.3, STONE, { bottom: true });
      continue;
    }
    relief(out, 'trim', F, u0, u1, y, Y - 0.25, 0, d + 0.16, STONE, { bottom: true });
    relief(out, 'trim', F, u0, u1, Y - 0.25, Y, 0, d + 0.42, CREAM, { bottom: true });
    if (Y < 7) continue;
    const n = Math.round((u1 - u0) / 1);
    for (let i = 0; i < n; i++) {
      const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
      quad4(out, 'trim', F.P(u - 0.14, Y - 0.52, d + 0.3), F.P(u + 0.14, Y - 0.52, d + 0.3), F.P(u + 0.14, Y - 0.25, d + 0.3), F.P(u - 0.14, Y - 0.25, d + 0.3), CREAM);
    }
  }
}

/** A window with a stone frame and a small pediment. */
function framed(out, F, c, w, low, high, t, { gable = true } = {}) {
  if (t < 2) return void (t && sheet(out, 'dark', F, c - w, c + w, low, high, 0.06, SASH));
  sheet(out, 'trim', F, c - w - 0.25, c + w + 0.25, low - 0.25, high + 0.25, 0.06, CREAM);
  sheet(out, 'dark', F, c - w, c + w, low, high, 0.11, SASH);
  if (gable) tri(out, 'trim', F.P(c - w - 0.45, high + 0.25, 0.14), F.P(c + w + 0.45, high + 0.25, 0.14), F.P(c, high + 0.95, 0.14), CREAM);
  if (t > 2) {
    sheet(out, 'trim', F, c - 0.04, c + 0.04, low, high, 0.15, CREAM);
    relief(out, 'trim', F, c - w - 0.35, c + w + 0.35, low - 0.4, low - 0.2, 0, 0.24, CREAM, { bottom: true });
  }
}

/** Two arched lights under one stone frame. */
function twin(out, F, c, w, low, spring, t) {
  if (t < 2) return void (t && sheet(out, 'dark', F, c - 2 * w, c + 2 * w, low, spring + w, 0.06, SASH));
  if (t > 2) sheet(out, 'trim', F, c - 2 * w - 0.35, c + 2 * w + 0.35, low - 0.22, low, 0.12, CREAM);
  for (const s of [-1, 1]) {
    archPatch(out, 'trim', F, c + s * (w + 0.1), w + 0.18, low, spring, pick(t, 2, 2, 4, 6), 0.06, CREAM);
    archPatch(out, 'dark', F, c + s * (w + 0.1), w, low, spring, pick(t, 2, 2, 4, 6), 0.11, SASH);
  }
}

const pilaster = (out, F, u, t, w = 0.33) => {
  if (t < 2) return;
  for (const [y, Y] of [[FLOOR, 11.7], [THIRD, CROWN]]) {
    if (t < 3) {
      sheet(out, 'wall', F, u - w, u + w, y, Y - 0.6, 0.1, DEEP);
      sheet(out, 'trim', F, u - w, u + w, Y - 0.6, Y, 0.1, CREAM);
      continue;
    }
    relief(out, 'wall', F, u - w, u + w, y, Y - 0.6, 0, 0.16, DEEP, { top: false });
    relief(out, 'trim', F, u - w - 0.07, u + w + 0.07, Y - 0.6, Y, 0, 0.24, CREAM, { top: false, bottom: true });
    relief(out, 'trim', F, u - w - 0.07, u + w + 0.07, y, y + 0.45, 0, 0.24, CREAM);
  }
};
const quoin = (out, F, u, t) => {
  if (t < 2) return;
  if (t < 3) return sheet(out, 'trim', F, u - 0.38, u + 0.38, 0, BELT, 0.08, STONE);
  relief(out, 'trim', F, u - 0.34, u + 0.34, 0, BELT, 0, 0.08, STONE, { top: false });
  for (let i = 0; i < 5; i++) relief(out, 'trim', F, u - 0.5, u + 0.5, i * 1.06, i * 1.06 + 0.52, 0, 0.13, STONE, { bottom: i > 0 });
};

/** Plain walls, belts and crown of one pavilion face; the parts are set on it afterwards. */
function pavilionFace(out, a, b, t, { from = 0, high = WALL } = {}) {
  const F = wallFace(a, b),
    L = length(a, b);
  // The farthest level draws wall and foundation as one face, so that its small budget reaches the gables.
  if (t) sheet(out, 'trim', F, 0, L, FOUND, 0, 0, FOOT);
  sheet(out, 'wall', F, 0, L, t ? 0 : FOUND, high, 0, BRICK);
  if (t < 2) {
    for (const [y, Y] of [[BELT, FLOOR], [11.7, THIRD], [CROWN, TOP]]) if (y >= from) sheet(out, 'trim', F, 0, L, y, Y, 0.06, STONE);
    return [F, L];
  }
  belts(out, F, 0, L, t, [[BELT, FLOOR], [11.7, THIRD], [CROWN, TOP]].filter(([y]) => y >= from));
  if (high > TOP) fbox(out, 'trim', F, 0, L, high - 0.22, high + 0.06, -0.4, 0.12, CREAM, { bottom: true });
  return [F, L];
}

/** A face with regular bays: used on the end and corner pavilions. */
function plainFace(out, a, b, t, { from = 0, tower = false } = {}) {
  const [F, L] = pavilionFace(out, a, b, t, { from });
  const edge = tower ? 3.1 : 2.6;
  if (from < FLOOR) for (const u of [0.5, L - 0.5]) quoin(out, F, u, t);
  for (const u of [0.42, 2 * edge - 0.42, L - 2 * edge + 0.42, L - 0.42]) pilaster(out, F, u, t);
  for (const c of [edge, L - edge]) {
    if (from < 1) framed(out, F, c, 0.7, 1.4, 4, t, { gable: false });
    if (from < 7) framed(out, F, c, 0.6, 7.5, 10, t);
    framed(out, F, c, 0.6, 13.9, 16, t);
  }
  const inner = L - 4 * edge,
    n = Math.max(2, Math.round(inner / 4.8));
  for (let i = 0; i < n; i++) {
    const c = 2 * edge + ((i + 0.5) * inner) / n;
    if (!t) continue;
    if (from < 1) t < 2 ? framed(out, F, c, 1.05, 1.2, 4.2, t) : lights(out, F, c, 1.2, 1.2, 2.9, t);
    if (from < 7) t < 2 ? framed(out, F, c, 0.95, 7, 10.6, t) : lights(out, F, c, 1, 6.9, 9.5, t);
    twin(out, F, c, 0.6, 13.8, 15.6, t);
    if (t > 1 && i) pilaster(out, F, 2 * edge + (i * inner) / n, t);
  }
  return [F, L];
}
function lights(out, F, c, w, low, spring, t) {
  const n = pick(t, 2, 2, 4, 6);
  archPatch(out, 'trim', F, c, w + 0.24, low, spring, n, 0.06, CREAM);
  archPatch(out, 'dark', F, c, w, low, spring, n, 0.11, SASH);
  if (t > 2) {
    sheet(out, 'trim', F, c - 0.05, c + 0.05, low, spring + w, 0.15, CREAM);
    sheet(out, 'trim', F, c - w, c + w, spring - 0.08, spring + 0.08, 0.15, CREAM);
  }
}

/** A hipped sheet roof with small gablets, inside a parapet. */
function hipped(out, x0, x1, z0, z1, y, Y, t, slot = 'roof', color = SHEET) {
  const w = x1 - x0,
    d = z1 - z0,
    run = Math.min(w, d) / 2;
  const r = w > d ? [[x0 + run, (z0 + z1) / 2], [x1 - run, (z0 + z1) / 2]] : [[(x0 + x1) / 2, z0 + run], [(x0 + x1) / 2, z1 - run]];
  const p = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  const [m, n] = r.map(([x, z]) => [x, Y, z]);
  if (length(r[0], r[1]) < 0.01) for (let i = 0; i < 4; i++) tri(out, slot, p[i], p[(i + 1) % 4], m, color);
  else if (w > d) {
    quad4(out, slot, p[0], p[1], n, m, color);
    tri(out, slot, p[1], p[2], n, color);
    quad4(out, slot, p[2], p[3], m, n, color);
    tri(out, slot, p[3], p[0], m, color);
  } else {
    tri(out, slot, p[0], p[1], n, color);
    quad4(out, slot, p[1], p[2], m, n, color);
    tri(out, slot, p[2], p[3], m, color);
    quad4(out, slot, p[3], p[0], n, m, color);
  }
}

/** The roof of a pavilion behind its parapet; the farthest level has no gutter, so the roof meets the wall. */
const hippedInside = (out, x0, x1, z0, z1, Y, t) => {
  const e = t ? 1 : 0;
  hipped(out, x0 + e, x1 - e, z0 + e, z1 - e, t ? WALL - 0.6 : WALL, Y, t);
};

/** Pitched roof of a wing with its ridge along the longer side. */
function wingRoof(out, x0, x1, z0, z1, y, Y) {
  if (x1 - x0 > z1 - z0) {
    const m = (z0 + z1) / 2;
    quad4(out, 'roof', [x0, y, z1], [x1, y, z1], [x1, Y, m], [x0, Y, m], SHEET);
    quad4(out, 'roof', [x1, y, z0], [x0, y, z0], [x0, Y, m], [x1, Y, m], SHEET);
  } else {
    const m = (x0 + x1) / 2;
    quad4(out, 'roof', [x1, y, z1], [x1, y, z0], [m, Y, z0], [m, Y, z1], SHEET);
    quad4(out, 'roof', [x0, y, z0], [x0, y, z1], [m, Y, z1], [m, Y, z0], SHEET);
  }
}

/** A square corner tower: shaft with paired arches, bracketed cornice, pinnacles, ribbed dome, lantern. */
function tower(out, x, z, t) {
  const w = 3,
    y = WALL - 0.8,
    shaft = 23.2,
    top = 24.7;
  const corners = [[x - w, z + w], [x + w, z + w], [x + w, z - w], [x - w, z - w]];
  for (let i = 0; i < 4; i++) {
    const F = wallFace(corners[i], corners[(i + 1) % 4]);
    sheet(out, 'wall', F, 0, 2 * w, y, shaft, 0, BRICK);
    if (t > 0) {
      if (t > 1) for (const u of [0.35, 2 * w - 0.35]) relief(out, 'wall', F, u - 0.35, u + 0.35, y, shaft, 0, 0.13, DEEP);
      if (t > 1) sheet(out, 'trim', F, 0.7, 2 * w - 0.7, 22.55, shaft, 0.07, STONE);
      twin(out, F, w, 0.55, 19.6, 21.4, t);
      if (t > 2) for (let k = 0; k < 7; k++) relief(out, 'trim', F, 0.35 + k * 0.88 - 0.14, 0.35 + k * 0.88 + 0.14, shaft - 0.35, shaft + 0.3, 0, 0.42, CREAM, { bottom: true });
    }
  }
  const lip = 3.45;
  if (t) abox(out, 'trim', [x - lip, shaft + 0.3, z - lip], [x + lip, shaft + 0.85, z + lip], CREAM);
  abox(out, 'trim', [x - w - 0.1, t ? shaft + 0.85 : shaft, z - w - 0.1], [x + w + 0.1, top, z + w + 0.1], STONE, { bottom: false });
  const n = pick(t, 4, 6, 8, 14);
  const rows = pick(t, [[0, 2.6], [1.7, 1.9], [2.9, 0]], [[0, 2.6], [1.5, 2.15], [2.9, 0.5]], [[0, 2.62], [0.9, 2.5], [1.8, 1.95], [2.9, 0.5]], [[0, 2.62], [0.75, 2.56], [1.5, 2.25], [2.2, 1.65], [2.65, 1.05], [2.9, 0.55]]);
  lathe(out, 'dome', [x, z], rows.map(([h, r]) => [top + h, r, r]), n, DOME, { capTop: false, rotation: Math.PI / n });
  if (!t) return lathe(out, 'trim', [x, z], [[top + 2.4, 0.55, 0.55], [30, 0, 0]], 3, WHITE);
  // Open lantern with its cap and finial.
  lathe(out, 'trim', [x, z], [[top + 2.8, 0.72, 0.72], [top + 3.05, 0.72, 0.72]], pick(t, 4, 4, 6, 8), WHITE);
  lathe(out, 'trim', [x, z], [[top + 3.05, 0.46, 0.46], [top + 4.1, 0.46, 0.46], [top + 4.15, 0.66, 0.66], [top + 4.7, 0.2, 0.2], [30.2, 0, 0]], pick(t, 4, 4, 6, 8), WHITE);
  if (t > 2)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        F = facade([x + 0.44 * Math.cos(a), z + 0.44 * Math.sin(a)], [-Math.sin(a), Math.cos(a)].map((v) => -v));
      sheet(out, 'dark', F, -0.12, 0.12, top + 3.15, top + 3.95, 0.03, SASH);
    }
  // Corner pinnacles and the round lights of the dome.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [x + sx * (w - 0.35), z + sz * (w - 0.35)];
      if (t < 3) {
        lathe(out, 'trim', c, [[top, 0.55, 0.55], [top + 2, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
        continue;
      }
      abox(out, 'trim', [c[0] - 0.48, top, c[1] - 0.48], [c[0] + 0.48, top + 1.15, c[1] + 0.48], STONE, { bottom: false });
      abox(out, 'trim', [c[0] - 0.6, top + 1.15, c[1] - 0.6], [c[0] + 0.6, top + 1.32, c[1] + 0.6], CREAM);
      lathe(out, 'trim', c, [[top + 1.32, 0.62, 0.62], [top + 1.75, 0.16, 0.16], [top + 2.5, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
    }
  if (t > 1)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const F = facade([x + 2.42 * Math.cos(a), z + 2.42 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      const disk = (r, d) => Array.from({ length: 8 }, (_, k) => F.P(r * Math.cos((k * Math.PI) / 4), top + 1.15 + r * Math.sin((k * Math.PI) / 4), d));
      fan(out, 'trim', disk(0.5, 0.2), WHITE);
      fan(out, 'dark', disk(0.3, 0.25), SASH);
    }
}

/** North pavilion: a square block with a domed tower on each corner. */
function endPavilion(out, x0, x1, z0, z1, inner, t) {
  const ring = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  for (let i = 0; i < 4; i++) plainFace(out, ring[i], ring[(i + 1) % 4], t, { tower: true, from: i === inner ? 0 : 0 });
  if (t) cap(out, x0, x1, z0, z1, WALL);
  hippedInside(out, x0, x1, z0, z1, 22, t);
  for (const x of [x0 + 2.9, x1 - 2.9]) for (const z of [z0 + 2.9, z1 - 2.9]) tower(out, x, z, t);
}
/** Top and inside of a parapet. */
function cap(out, x0, x1, z0, z1, y) {
  const p = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]],
    q = [[x0 + 0.45, z1 - 0.45], [x1 - 0.45, z1 - 0.45], [x1 - 0.45, z0 + 0.45], [x0 + 0.45, z0 + 0.45]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      at = ([x, z], h) => [x, h, z];
    quad4(out, 'trim', at(p[i], y), at(p[j], y), at(q[j], y), at(q[i], y), CREAM);
    quad4(out, 'wall', at(q[j], y - 0.75), at(q[i], y - 0.75), at(q[i], y), at(q[j], y), BRICK);
  }
  quad4(out, 'roof', at4(q[0], y - 0.75), at4(q[1], y - 0.75), at4(q[2], y - 0.75), at4(q[3], y - 0.75), SHEET);
}
const at4 = ([x, z], y) => [x, y, z];

/** South corner pavilion: the same block without towers since they were taken down. */
function cornerPavilion(out, x0, x1, z0, z1, t) {
  const ring = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  for (let i = 0; i < 4; i++) plainFace(out, ring[i], ring[(i + 1) % 4], t);
  if (t) cap(out, x0, x1, z0, z1, WALL);
  // The corner parts have a higher parapet.
  if (t > 1)
    for (const [x, sx] of [[x0, 1], [x1, -1]])
      for (const [z, sz] of [[z0, 1], [z1, -1]]) {
        const box = (a, b, c, d) => abox(out, 'wall', [Math.min(x + sx * a, x + sx * b), WALL, Math.min(z + sz * c, z + sz * d)], [Math.max(x + sx * a, x + sx * b), WALL + 0.55, Math.max(z + sz * c, z + sz * d)], BRICK, { bottom: false });
        box(0, 5.2, 0, 0.45);
        box(0, 0.45, 0.45, 5.2);
      }
  hippedInside(out, x0, x1, z0, z1, 21.6, t);
}

/** The gate front of a middle pavilion: giant arch, clock in the pediment, passage under it. */
function gateFront(out, a, b, t) {
  const [F, L] = pavilionFace(out, a, b, t, { high: TOP }),
    m = L / 2;
  const half = 8.9;
  const n = pick(t, 4, 6, 8, 14);
  // Pediment.
  tri(out, 'wall', F.P(m - half, TOP - 0.02, 0.02), F.P(m + half, TOP - 0.02, 0.02), F.P(m, 21.35, 0.02), BRICK);
  for (const s of [-1, 1]) {
    const p = (u, y, d) => F.P(m + s * u, y, d);
    const face = [p(half + 0.3, TOP, 0.4), p(half - 1.1, TOP, 0.4), p(0, 21, 0.4), p(0, 21.65, 0.4)];
    quad4(out, 'trim', ...(s > 0 ? [face[1], face[0], face[3], face[2]] : face), CREAM);
    if (t > 1) {
      const top = [p(half + 0.3, TOP, 0.4), p(0, 21.65, 0.4), p(0, 21.65, -0.3), p(half + 0.3, TOP, -0.3)];
      quad4(out, 'trim', ...(s > 0 ? top.reverse() : top), CREAM);
      const low = [p(half - 1.1, TOP, 0.4), p(0, 21, 0.4), p(0, 21, 0), p(half - 1.1, TOP, 0)];
      quad4(out, 'trim', ...(s > 0 ? low : low.reverse()), STONE);
    }
  }
  const disk = (r, k, d) => Array.from({ length: k }, (_, i) => F.P(m + r * Math.cos((2 * Math.PI * i) / k), 19.45 + r * Math.sin((2 * Math.PI * i) / k), d));
  fan(out, 'trim', disk(1.35, pick(t, 6, 8, 12, 20), 0.12), CREAM);
  if (t) fan(out, 'dark', disk(0.98, pick(t, 6, 8, 12, 20), 0.17), WHITE);
  if (t > 1) {
    const hand = (x, y, w) => {
      const l = Math.hypot(x, y),
        nx = (-y / l) * w,
        ny = (x / l) * w;
      quad4(out, 'dark', F.P(m - nx, 19.45 - ny, 0.22), F.P(m + x - nx * 0.4, 19.45 + y - ny * 0.4, 0.22), F.P(m + x + nx * 0.4, 19.45 + y + ny * 0.4, 0.22), F.P(m + nx, 19.45 + ny, 0.22), SASH);
    };
    hand(-0.42, 0.3, 0.07);
    hand(0.55, 0.5, 0.05);
  }
  // Giant arch: a stone field, darker inside its band, with the lights of two storeys.
  const inside = 2.85,
    outer = 3.6,
    spring = 13.5;
  archPatch(out, 'trim', F, m, outer, FLOOR, spring, n, 0.46, CREAM);
  if (t) {
    archPatch(out, 'wall', F, m, inside, FLOOR, spring, n, 0.52, BRICK);
    sheet(out, 'trim', F, m - inside, m + inside, 11.6, 13.4, 0.57, STONE);
    for (const s of [-1, 1]) {
      archPatch(out, 'dark', F, m + s * 1.38, 0.98, 6.9, 9.8, pick(t, 2, 2, 4, 6), 0.57, SASH);
      archPatch(out, 'dark', F, m + s * 0.66, 0.36, 13.9, 15.3, pick(t, 2, 2, 4, 6), 0.57, SASH);
    }
    if (t > 1) {
      // The band stands forward: its inner and outer edges.
      const edges = [[outer, 0, 0.46, true]];
      for (const [r, d0, d1] of edges) {
        const c = [[m - r, FLOOR], ...arc(m, r, spring, n), [m + r, FLOOR]];
        for (let i = 0; i + 1 < c.length; i++) quad4(out, 'trim', F.P(...c[i], d0), F.P(...c[i], d1), F.P(...c[i + 1], d1), F.P(...c[i + 1], d0), CREAM);
      }
      const rim = [[m - inside, FLOOR], ...arc(m, inside, spring, n), [m + inside, FLOOR]],
        far = [[m - outer, FLOOR], ...arc(m, outer, spring, n), [m + outer, FLOOR]];
      for (let i = 0; i + 1 < rim.length; i++) {
        quad4(out, 'trim', F.P(...rim[i], 0.9), F.P(...rim[i + 1], 0.9), F.P(...far[i + 1], 0.9), F.P(...far[i], 0.9), CREAM);
        quad4(out, 'trim', F.P(...rim[i], 0.9), F.P(...rim[i], 0.52), F.P(...rim[i + 1], 0.52), F.P(...rim[i + 1], 0.9), CREAM);
        quad4(out, 'trim', F.P(...far[i], 0.46), F.P(...far[i], 0.9), F.P(...far[i + 1], 0.9), F.P(...far[i + 1], 0.46), CREAM);
      }
      relief(out, 'trim', F, m - 0.3, m + 0.3, spring + inside - 0.1, spring + outer + 0.35, 0.9, 1.05, CREAM, { bottom: true });
    }
  }
  // Ground floor: the passage, four square windows and the quoins.
  sheet(out, 'dark', F, m - 2.4, m + 2.4, 0.05, 4.75, 0.08, HOLLOW);
  if (t > 1) for (const s of [-1, 1]) relief(out, 'trim', F, m + s * 2.9 - 0.42, m + s * 2.9 + 0.42, 0, BELT, 0, 0.5, STONE);
  for (const s of [-1, 1]) {
    for (const u of [6.2, 11.6]) framed(out, F, m + s * u, 0.85, 1.25, 4.2, t, { gable: false });
    for (const u of [4.1, 8.75, 9.6, 13.9]) quoin(out, F, m + s * u, t);
    for (const u of [4.25, 5, 8.3, 9.5, 13.15, 13.95]) pilaster(out, F, m + s * u, t);
    framed(out, F, m + s * 11.4, 0.6, 7.5, 9.8, t);
    framed(out, F, m + s * 11.4, 0.6, 13.9, 15.9, t);
    twin(out, F, m + s * 6.6, 0.45, 13.9, 15.6, t);
    if (t) lights(out, F, m + s * 6.6, 0.85, 7, 9.9, t);
  }
}

/** Middle pavilion of a long wing. `x0` and `x1` are its two gate fronts, west and east. */
function middlePavilion(out, x0, x1, z0, z1, t) {
  gateFront(out, [x0, z0], [x0, z1], t);
  gateFront(out, [x1, z1], [x1, z0], t);
  for (const [a, b] of [[[x1, z0], [x0, z0]], [[x0, z1], [x1, z1]]]) {
    const [F, L] = pavilionFace(out, a, b, t, { high: TOP }),
      m = L / 2,
      half = L / 2 - 5.4;
    tri(out, 'wall', F.P(m - half, TOP - 0.02, 0.02), F.P(m + half, TOP - 0.02, 0.02), F.P(m, 21.2, 0.02), DEEP);
    for (const s of [-1, 1]) {
      const p = (u, y, d) => F.P(m + s * u, y, d);
      const face = [p(half + 0.3, TOP, 0.35), p(half - 1.2, TOP, 0.35), p(0, 20.9, 0.35), p(0, 21.5, 0.35)];
      quad4(out, 'trim', ...(s > 0 ? [face[1], face[0], face[3], face[2]] : face), CREAM);
      framed(out, F, m + s * (m - 2.7), 0.7, 13.9, 16, t);
      framed(out, F, m + s * (m - 2.7), 0.7, 7.5, 9.9, t);
      framed(out, F, m + s * 5.4, 0.7, 13.9, 16, t);
      pilaster(out, F, m + s * (m - 0.42), t);
      pilaster(out, F, m + s * (m - 5), t);
      framed(out, F, m + s * (m - 2.7), 0.85, 1.25, 4.2, t, { gable: false });
      quoin(out, F, m + s * (m - 0.5), t);
    }
    framed(out, F, m, 0.7, 13.9, 16, t);
  }
  // Crossing gable roofs over a flat top.
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    hz = 9.05,
    hx = (x1 - x0) / 2 - 5.25;
  quad4(out, 'roof', [x0, TOP, z1], [x1, TOP, z1], [x1, TOP, z0], [x0, TOP, z0], SHEET);
  for (const s of [-1, 1]) {
    const a = [[x0 - 0.2, TOP, cz + s * hz], [x1 + 0.2, TOP, cz + s * hz], [x1 + 0.2, 21.6, cz], [x0 - 0.2, 21.6, cz]];
    quad4(out, 'roof', ...(s > 0 ? a : a.reverse()), SHEET);
    const b = [[cx + s * hx, TOP, z1 + 0.2], [cx + s * hx, TOP, z0 - 0.2], [cx, 21.45, z0 - 0.2], [cx, 21.45, z1 + 0.2]];
    quad4(out, 'roof', ...(s > 0 ? b : b.reverse()), SHEET);
  }
  // Brick drum with its glazed lantern.
  const r = 4;
  abox(out, 'wall', [cx - r, 19, cz - r], [cx + r, 22.2, cz + r], BRICK, { bottom: false });
  if (t > 1) {
    abox(out, 'trim', [cx - r - 0.15, 21.95, cz - r - 0.15], [cx + r + 0.15, 22.25, cz + r + 0.15], CREAM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, 'dark', [cx + sx * 4.35 - 0.1, 22.2, cz + sz * 4.35 - 0.1], [cx + sx * 4.35 + 0.1, 22.75, cz + sz * 4.35 + 0.1], STEEL);
    abox(out, 'dark', [cx - 3.7, 22.2, cz - 3.7], [cx + 3.7, 22.75, cz + 3.7], SASH, { bottom: false });
  }
  const e = 4.75,
    y = t > 1 ? 22.75 : 22.2;
  hipped(out, cx - e, cx + e, cz - e, cz + e, y, 24.7, t, 'dome', GLASS);
  if (t > 1) {
    abox(out, 'dark', [cx - e - 0.08, y - 0.14, cz - e - 0.08], [cx + e + 0.08, y + 0.02, cz + e + 0.08], STEEL);
    lathe(out, 'dark', [cx, cz], [[24.6, 0.12, 0.12], [25.6, 0, 0]], 4, STEEL);
  }
}

/** South centre: three storeys between two gabled ends, with a passage from the street to the court. */
function centre(out, x0, x1, z0, z1, t) {
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z0], [x0, z0]]]) {
    const [F, L] = pavilionFace(out, a, b, t, { high: TOP }),
      m = L / 2;
    const street = a[1] === z1;
    for (const s of [-1, 1]) {
      const c = m + s * (m - 4.15);
      // The gables with their stone relief.
      for (const [w, y, d, slot, color] of [[4.35, 20.15, 0.42, 'trim', CREAM], [3.3, 19.75, 0.47, 'trim', STONE]]) tri(out, slot, F.P(c - w, d > 0.45 ? TOP + 0.28 : TOP, d), F.P(c + w, d > 0.45 ? TOP + 0.28 : TOP, d), F.P(c, y, d), color);
      const back = [F.P(c - 4.35, TOP, 0.42), F.P(c, 20.15, 0.42), F.P(c + 4.35, TOP, 0.42)].map((p, i) => [p, F.P(c + (i - 1) * 4.35, i === 1 ? 20.15 : TOP, -5)]);
      quad4(out, 'roof', back[1][0], back[0][0], back[0][1], back[1][1], SHEET);
      quad4(out, 'roof', back[2][0], back[1][0], back[1][1], back[2][1], SHEET);
      tri(out, 'wall', back[2][1], back[0][1], back[1][1], BRICK);
      for (const u of [c - 3.75, c - 2.1, c + 2.1, c + 3.75]) pilaster(out, F, u, t);
      for (const u of [c - 3.6, c + 3.6]) quoin(out, F, u, t);
      twin(out, F, c, 0.42, 13.85, 15.7, t);
      if (t) lights(out, F, c, 0.95, 6.9, 9.9, t);
      if (t) arched(out, F, c, street ? 1.4 : 1, t);
    }
    for (const u of [-4.05, 0, 4.05]) {
      if (t) lights(out, F, m + u, 0.95, 6.9, 9.9, t);
      if (t) arched(out, F, m + u, street || !u ? 1.35 : 1, t);
      twin(out, F, m + u, 0.55, 13.6, 15.5, t);
    }
    for (const u of [-6.05, -2.02, 2.02, 6.05]) pilaster(out, F, m + u, t);
    if (!t) sheet(out, 'dark', F, m - 5, m + 5, 7, 10.8, 0.06, SASH);
  }
  for (const [a, b] of [[[x0, z0], [x0, z1]], [[x1, z1], [x1, z0]]]) {
    const [F, L] = pavilionFace(out, a, b, t, { high: TOP });
    for (const c of [3.2, L - 3.2]) {
      framed(out, F, c, 0.7, 13.9, 16, t);
      framed(out, F, c, 0.7, 7.5, 9.9, t);
      framed(out, F, c, 0.8, 1.3, 4.1, t, { gable: false });
    }
    for (const c of [10, 14.5, 19, 23.5, 27]) framed(out, F, c, 0.65, 14.2, 16.2, t);
    for (const u of [0.45, 5.9, L - 5.9, L - 0.45]) pilaster(out, F, u, t);
  }
  quad4(out, 'roof', [x0, TOP, z1], [x1, TOP, z1], [x1, TOP, z0], [x0, TOP, z0], SHEET);
  hipped(out, x0 + 1.2, x1 - 1.2, z0 + 5.2, z1 - 5.2, TOP, 20.4, t);
}
const arched = (out, F, c, w, t) => {
  const n = pick(t, 2, 3, 5, 8);
  if (t > 1) archPatch(out, 'trim', F, c, w + 0.35, 0.05, 2.9, n, 0.06, STONE);
  archPatch(out, 'dark', F, c, w, 0.05, 2.9, n, 0.11, HOLLOW);
};

function build(out, t) {
  const gutter = t ? 0.45 : 0;
  // Long wings, court side with open galleries, street side glazed.
  const flank = (x0, x1, z0, z1, court) => {
    arcade(out, [x0, z0], [x0, z1], t, { open: court < 0 });
    arcade(out, [x1, z1], [x1, z0], t, { open: court > 0 });
    wingRoof(out, x0 + gutter, x1 - gutter, z0 - 0.3, z1 + 0.3, PARAPET - (t ? 0.4 : 0), 15.6);
    if (t) for (const [x, s] of [[x0, 1], [x1, -1]]) lip(out, [x, z0], [x, z1], s, 0);
  };
  const lip = (o, a, b, sx, sz) => {
    const p = [[a[0], PARAPET, a[1]], [b[0], PARAPET, b[1]], [b[0] + sx * 0.45, PARAPET, b[1] + sz * 0.45], [a[0] + sx * 0.45, PARAPET, a[1] + sz * 0.45]];
    quad4(o, 'trim', ...(sx > 0 || sz < 0 ? p : p.reverse()), CREAM);
    const q = [p[3], p[2], [p[2][0], PARAPET - 0.4, p[2][2]], [p[3][0], PARAPET - 0.4, p[3][2]]];
    quad4(o, 'wall', ...(sx > 0 || sz < 0 ? q : q.reverse()), BRICK);
  };
  flank(-68.3, -49.12, -53.9, -14.13, 0);
  flank(-68.15, -50.18, 14.29, 52.35, 1);
  flank(48.5, 67.23, -52.41, -14, -1);
  flank(48.17, 67.11, 14.9, 53.25, -1);
  const cross = (x0, x1, z0, z1) => {
    arcade(out, [x1, z0], [x0, z0], t, { open: true });
    arcade(out, [x0, z1], [x1, z1], t, { open: true });
    wingRoof(out, x0 - 0.3, x1 + 0.3, z0 + gutter, z1 - gutter, PARAPET - (t ? 0.4 : 0), 15.9);
    if (t) {
      lip(out, [x0, z0], [x1, z0], 0, 1);
      lip(out, [x1, z1], [x0, z1], 0, -1);
    }
  };
  cross(-52.17, -15.03, 58.06, 78.71);
  cross(13.53, 50.57, 58.81, 79.9);

  // The low blocks in the inner corners of the court.
  for (const [x0, x1, z0, z1] of [[-52.2, -44.65, 52.23, 60], [43.24, 50.6, 53.26, 60.5]]) {
    const west = x0 < 0;
    const F = [wallFace([x1, z0], [x0, z0]), west ? wallFace([x1, z1], [x1, z0]) : wallFace([x0, z0], [x0, z1])];
    for (const [i, L] of [x1 - x0, z1 - z0].entries()) {
      sheet(out, 'trim', F[i], 0, L, FOUND, 0, 0, FOOT);
      sheet(out, 'wall', F[i], 0, L, 0, PARAPET, 0, BRICK);
      if (t > 1) belts(out, F[i], 0, L, t, [[BELT, FLOOR], [EAVE, CORNICE]]);
      else for (const [y, Y] of [[BELT, FLOOR], [EAVE, CORNICE]]) sheet(out, 'trim', F[i], 0, L, y, Y, 0.06, STONE);
      const c = i ? (west ? L - 2.6 : 2.6) : west ? 2.9 : L - 2.9;
      framed(out, F[i], c, 0.6, 7.3, 9.6, t, { gable: false });
      framed(out, F[i], c, 0.6, 1.5, 3.6, t, { gable: false });
    }
    abox(out, 'trim', [x0, PARAPET - 0.3, z0], [x1, PARAPET, z1], CREAM, { bottom: false });
  }

  endPavilion(out, -73.51, -42.29, -84.76, -53.89, 0, t);
  endPavilion(out, 42.65, 72.89, -82.73, -52.41, 0, t);
  middlePavilion(out, -74.74, -42.65, -14.14, 14.29, t);
  middlePavilion(out, 42.19, 73.85, -14, 14.9, t);
  cornerPavilion(out, -72.84, -52.16, 52.35, 83.91, t);
  cornerPavilion(out, 50.57, 72.49, 53.25, 84.8, t);
  centre(out, -15.03, 13.53, 50.19, 86.95, t);
}

export const buildSkyline = layered(outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -3, maxTriangles: 64000 }));
