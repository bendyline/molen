/**
 * Cologne Central Mosque in metres. Podium, wings, stairs and the feet of the shells follow the
 * mapped outline in site-outline.mjs. The dome, the four hoods round it, their rims and glazing
 * were measured by resection from four open photographs (see reference-rights/open-review.md).
 */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { kanal, minFooting, plazaTop, shell, towers, venloer, wings } from './site-outline.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  paved: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.93 },
  oak: { slot: 'trim', graph: 'wood_vertical', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.06, roughness: 0.73 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.47 },
};
const wall = rgb('d5c9b3');
const pale = rgb('d8ccb6');
const shade = rgb('b5a991');
const paving = rgb('b8b3a8');
const stone = rgb('a9a59b');
const wood = rgb('8a5a38');
const steel = rgb('59656a');
const gold = rgb('c39f45');
const dark = rgb('2f3a3f');
const glazing = ['526a74', '566f79', '50676f', '5a737d'].map(rgb);
const PI = Math.PI;
const P = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A smooth curve through [y, value] pairs that never swings past them. */
const table = (...rows) => {
  const slope = rows.slice(1).map(([y, v], i) => (v - rows[i][1]) / (y - rows[i][0]));
  const lean = rows.map((_, i) => {
    const [a, b] = [slope[i - 1], slope[i]];
    if (a === undefined || b === undefined) return a ?? b;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (y) => {
    if (y <= rows[0][0]) return rows[0][1];
    for (let i = 1; i < rows.length; i++) {
      const [[a, u], [b, v]] = [rows[i - 1], rows[i]];
      if (y > b) continue;
      const [w, t] = [b - a, (y - a) / (b - a)];
      const curve = u + (v - u) * t * t * (3 - 2 * t);
      return curve + w * t * (1 - t) * (lean[i - 1] * (1 - t) - lean[i] * t);
    }
    return rows.at(-1)[1];
  };
};

function cap(out, slot, ring, y, tone, down = false) {
  const t = earcut(ring.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => P(ring[k], y));
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (up === down) tri(out, slot, a, c, b, tone);
    else tri(out, slot, a, b, c, tone);
  }
}
function stripe(out, F, u0, u1, y0, y1, d, slot, tone) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), tone);
}
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const normal = ([a, b, c]) => cross(b.map((n, k) => n - a[k]), c.map((n, k) => n - a[k]));
/** Four corners as a quad, or as triangles where they do not lie flat, facing along `way`. */
function patch(out, slot, corners, tone, way) {
  const ring = corners.filter(
    (p, i) => Math.hypot(...p.map((v, k) => v - corners.at(i - 1)[k])) > 1e-3,
  );
  if (ring.length < 3) return;
  const [a, b, c, d] = ring;
  const parts = (d ? [[a, b, c], [a, c, d]] : [ring]).filter((t) => Math.hypot(...normal(t)) > 1e-4);
  const [m, n] = parts.map(normal);
  if (n && dot(m, n) > 0.97 * Math.hypot(...m) * Math.hypot(...n)) {
    quad4(out, slot, ...(dot(m, way) < 0 ? [d, c, b, a] : ring), tone);
    return;
  }
  for (const t of parts) tri(out, slot, ...(dot(normal(t), way) < 0 ? [t[0], t[2], t[1]] : t), tone);
}
/** A curved face from a grid of points; `side` 1 looks away from the prayer hall, -1 into it. */
function skin(out, slot, at, nu, nv, tone, side = 1) {
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const corners = [at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv)];
      const m = [0, 1, 2].map((k) => corners.reduce((s, p) => s + p[k], 0) / 4);
      const way = [(m[0] - MID[0]) * side, (m[1] - 9) * side, (m[2] - MID[1]) * side];
      patch(out, slot, corners, typeof tone === 'function' ? tone(i, j, m) : tone, way);
    }
}
/** Glass panes with thin bars; rows below the hall floor are darker, with a metal band between. */
function glazed(out, tier, at, nu, nv, way) {
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const c = [at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv)];
      const y = (c[0][1] + c[2][1]) / 2;
      const band = y > 4.7 && y < 6.2;
      patch(out, band ? 'metal' : 'glass', c, band ? steel : y < 4.7 ? dark : glazing[(i * 3 + j) % 4], way);
    }
  if (tier < 2) return;
  // Bars stand 6 cm off the panes, along the slope of the glass at each crossing.
  const off = (i, j) => {
    const [u, v] = [Math.min(nu - 1, Math.max(1, i)), Math.min(nv - 1, Math.max(1, j))];
    const step = (a, b) => at(...b).map((n, k) => n - at(...a)[k]);
    const [e, f] = [step([(u - 1) / nu, v / nv], [(u + 1) / nu, v / nv]), step([u / nu, (v - 1) / nv], [u / nu, (v + 1) / nv])];
    const n = unit(cross(e, f));
    return dot(n, way) < 0 ? n.map((k) => -k) : n;
  };
  const bar = (p, q, w) => {
    const [a, b] = [at(p[0] / nu, p[1] / nv), at(q[0] / nu, q[1] / nv)];
    const l = Math.hypot(...a.map((v, k) => v - b[k]));
    if (l < 0.3) return;
    const [m, n] = [off(...p), off(...q)];
    const s = unit(cross(m, b.map((v, k) => v - a[k])));
    const e = (c, o, k) => c.map((v, i) => v + o[i] * 0.06 + s[i] * k * w);
    patch(out, 'metal', [e(a, m, -1), e(b, n, -1), e(b, n, 1), e(a, m, 1)], dark, way);
  };
  for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) bar([i, j], [i, j + 1], 0.055);
  for (let j = 1; j < nv; j++) for (let i = 0; i < nu; i++) bar([i, j], [i + 1, j], 0.05);
}
/** Where two level lines, a to b and c to d, cross each other; null if they do not. */
function crossing(a, b, c, d) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]);
  const [m, n] = [side(c, d, a), side(c, d, b)];
  if (m * n >= 0 || side(a, b, c) * side(a, b, d) >= 0) return null;
  return mix(a, b, m / (m - n));
}
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((n) => n / l);
};

// ---- The prayer hall: an ellipsoid dome cut by a glazed slit, with two hoods on each side. ----
const MID = [16.6, 17.2];
const DOME = { r: 16.4, y: 11.7, v: 23 };
const FOOT = -0.6;
const TURN = 20.4;
const domeR = (y) =>
  y < 3 ? table([FOOT, 13.1], [0, 13.4], [3, 15.2])(y) : DOME.r * Math.sqrt(Math.max(0, 1 - ((y - DOME.y) / DOME.v) ** 2));
const polar = (r, degrees, y) => {
  const a = (degrees * PI) / 180;
  return [MID[0] + r * Math.cos(a), y, MID[1] + r * Math.sin(a)];
};
/** Azimuth, in degrees, of the dome's surface at height y and distance w beyond its axis. */
const eastOf = (y, w) => (Math.asin(w / domeR(y)) * 180) / PI;

/** Slit edges: distance from the axis toward the south, sliding a little from east to west. */
const slit = (u, side) => 1 - (0.5 * u) / 15 + side * 1.25;
/** Tall opening on the street side: straight on the north, arched on the south. */
const arch = table([FOOT, 6.8], [3.7, 7.8], [9, 8.5], [13.9, 8.6], [16.6, 8], [18.8, 6.5], [19.8, 4.7], [20.2, 2.1], [TURN, 1.75]);
/** The same on the courtyard side, arched toward the north. */
const court = table([5.6, -2.7], [14, -2.7], [16.6, -2.4], [18.4, -1.5], [19.5, -0.6], [TURN, 0.25]);

/**
 * The four hoods. `foot` is the radius of the mapped foot by azimuth, `form` the radius over
 * height as a share of it, `east` and `west` the azimuth of each rim over height, `top` the
 * height of the crest from east to west, `edge` where the glass beside a rim meets the next skin.
 */
const hoods = {
  outerSouth: {
    foot: table([69, 23.4], [79, 23.55], [91, 23.7], [101, 23.9], [111, 24.1], [120, 24.3], [130, 24.55], [139, 24.8]),
    form: table([0, 1], [0.35, 0.995], [0.55, 0.985], [0.7, 0.96], [0.83, 0.91], [0.93, 0.865], [1, 0.82]),
    east: table([FOOT, 69.2], [7.5, 68.5], [13.5, 71.5], [16.5, 74]),
    west: table([FOOT, 138.5], [11.7, 138], [18.5, 136]),
    top: table([0, 16.5], [0.4, 17.4], [1, 18.5]),
    glassEast: { top: 13.4, edge: table([FOOT, 67.5], [6, 68.5], [8.6, 70], [11, 75], [13.4, 82]) },
    inside: 'innerSouth',
  },
  innerSouth: {
    foot: () => 17.65,
    form: table([0, 1], [0.3, 1.04], [0.5, 1.035], [0.7, 0.99], [0.85, 0.935], [1, 0.87]),
    east: table([FOOT, 57], [7, 55.5], [14, 60], [18.7, 65.5], [24.4, 73.5]),
    west: table([FOOT, 153], [14, 151], [17.7, 149], [20.6, 145], [22.6, 142]),
    top: table([0, 24.4], [0.45, 25], [1, 22.6]),
    glassEast: { top: 18.9, edge: table([FOOT, 49], [4.5, 46.5], [9, 46.5], [12, 51], [14.5, 60], [18.9, 71]) },
  },
  innerNorth: {
    foot: () => 18.4,
    form: table([0, 1], [0.3, 1.03], [0.5, 1.02], [0.7, 0.975], [0.85, 0.92], [1, 0.86]),
    east: table([FOOT, -36.6], [7, -35.5], [14, -39], [19, -43], [23.4, -46]),
    west: table([FOOT, -153], [14, -151], [17.7, -149], [22.4, -142]),
    top: table([0, 23.4], [0.5, 24.2], [1, 22.4]),
    glassEast: { top: 18.5, edge: table([FOOT, -31.8], [5, -27], [9, -26], [12, -30], [15, -37], [18.5, -47]) },
    glassWest: { top: 17, edge: table([FOOT, -161], [9, -161.5], [13, -157], [17, -146]) },
  },
  outerNorth: {
    foot: table([-78, 25], [-72.7, 24.8], [-62.5, 24.5], [-48, 24.1]),
    form: table([0, 1], [0.35, 0.995], [0.55, 0.985], [0.7, 0.96], [0.83, 0.91], [0.93, 0.865], [1, 0.82]),
    east: table([FOOT, -48.2], [7, -47.5], [12, -50], [14.6, -55]),
    west: table([FOOT, -138], [11, -137], [14.6, -136]),
    top: table([0, 14.6], [0.5, 15.4], [1, 14.6]),
    glassEast: { top: 12, edge: table([FOOT, -46.5], [6, -46], [8, -48], [10, -53], [12, -60]) },
    glassWest: { top: 12, edge: table([FOOT, -140], [6, -140.5], [9, -137], [12, -128]) },
    inside: 'innerNorth',
  },
};
/** Radius of a hood's outer skin; the skin stands up straighter toward its two rims. */
function hoodR(hood, y, degrees) {
  const [e, w] = [hood.east(y), hood.west(y)];
  const s = Math.min(1, Math.max(0, (degrees - e) / (w - e)));
  const top = hood.top(s);
  const t = Math.min(1, Math.max(0, (y - FOOT) / (top - FOOT)));
  const near = Math.max(0, 1 - Math.min(Math.abs(degrees - e), Math.abs(degrees - w)) / 16);
  const form = hood.form(t);
  return hood.foot(degrees) * (form < 1 ? 1 - (1 - form) * (1 - 0.58 * near) : form);
}
function hoodSkin(out, hood, tier) {
  const way = Math.sign(hood.west(0) - hood.east(0));
  const nu = [6, 9, 20, 32][tier];
  const nv = [2, 4, 9, 14][tier];
  const next = hood.inside ? hoods[hood.inside] : null;
  const nextR = (y, a) => (next ? hoodR(next, y, a) : domeR(y));
  const at = (s, t, inset = 0) => {
    const y = FOOT + (hood.top(s) - FOOT) * t;
    const a = hood.east(y) + (hood.west(y) - hood.east(y)) * s;
    return polar(hoodR(hood, y, a) - inset, a, y);
  };
  skin(out, 'concrete', (s, t) => at(s, t), nu, nv, pale);
  // The crest, one metre thick, and a flat behind it that closes onto the next skin.
  const deep = 0.12;
  for (let i = 0; i < nu; i++) {
    const [s, q] = [i / nu, (i + 1) / nu];
    patch(out, 'concrete', [at(s, 1), at(q, 1), at(q, 1, 1), at(s, 1, 1)], shade, [0, 1, 0]);
    if (tier) skin(out, 'concrete', (u, v) => at(s + (q - s) * u, 0.55 + 0.45 * v, 1), 1, 1, shade, -1);
  }
  const lid = (s) => {
    const y = hood.top(s) - (tier ? 0.9 : 0.05);
    const a = hood.east(y) + (hood.west(y) - hood.east(y)) * s;
    return [polar(hoodR(hood, y, a) - 0.9, a, y), polar(nextR(y, a) - 0.4, a, y)];
  };
  const [first, last] = [deep, hood.glassWest ? 1 - deep : 1];
  for (let i = 0; i < nu; i++) {
    const [s, q] = [i, i + 1].map((k) => first + ((last - first) * k) / nu);
    patch(out, 'concrete', [...lid(s), ...lid(q).reverse()], shade, [0, 1, 0]);
  }
  for (const [end, glass] of [
    [0, hood.glassEast],
    [1, hood.glassWest],
  ]) {
    const rim = end ? hood.west : hood.east;
    const inward = end ? -way : way;
    const a0 = (rim(0) * PI) / 180;
    // Which way the open side looks: along the ring, away from the hood.
    const look = [inward * Math.sin(a0), 0, -inward * Math.cos(a0)];
    const top = hood.top(end);
    const rows = [3, 5, 12, 16][tier];
    const edge = (y, inset) => polar(hoodR(hood, y, rim(y)) - inset, rim(y), y);
    const y = (j) => FOOT + ((top - FOOT) * j) / rows;
    for (let j = 0; j < rows; j++)
      patch(out, 'concrete', [edge(y(j), 0), edge(y(j), 1.05), edge(y(j + 1), 1.05), edge(y(j + 1), 0)], pale, look);
    const back = (h) => {
      const a = hood.east(h) + (hood.west(h) - hood.east(h)) * (end ? 1 - deep : deep);
      return [polar(hoodR(hood, h, a) - 0.9, a, h), polar(nextR(h, a) - 0.4, a, h)];
    };
    if (!glass) {
      // A closed rim: concrete from the rim to the skin inside it.
      for (let j = 0; j < rows; j++) {
        const inner = (h) => polar(nextR(h, rim(h)) - 0.4, rim(h) + inward * 0.6, h);
        patch(out, 'concrete', [edge(y(j), 1), inner(y(j)), inner(y(j + 1)), edge(y(j + 1), 1)], shade, look);
      }
      continue;
    }
    const low = end ? plazaTop : 0;
    const line = (h) => [
      polar(hoodR(hood, h, rim(h)) - 1, rim(h) + inward * 1.6, h),
      polar(nextR(h, glass.edge(h)) + 0.04, glass.edge(h), h),
    ];
    const pane = (u, v) => mix(...line(low + (glass.top - low) * v), u);
    glazed(out, tier, pane, [1, 2, 4, 5][tier], [2, 3, 9, 11][tier], unit([look[0], 0.12, look[2]]));
    // Sill over the glass and the wall set back under the crest.
    const [a, b] = line(glass.top);
    const [c, d] = back(glass.top);
    // Where the glass ends behind the foot of that wall the two lines cross: a sill in front of
    // the crossing, the underside of the wall behind it.
    const k = crossing(a, b, c, d);
    if (k) {
      patch(out, 'concrete', [a, k, c], shade, [0, 1, 0]);
      patch(out, 'concrete', [b, d, k], shade, [0, -1, 0]);
    } else patch(out, 'concrete', [a, b, d, c], shade, [0, 1, 0]);
    const [e, f] = back(top - (tier ? 0.9 : 0.05));
    patch(out, 'concrete', [c, d, f, e], shade, look);
  }
}
function domeSkin(out, tier) {
  // Upper part, in slices along the slit.
  const nu = [8, 12, 22, 30][tier];
  const ns = [2, 3, 6, 8][tier];
  const ring = domeR(TURN);
  const lift = (u, w, k = 1) => {
    const q = Math.min(1, (u * u + w * w) / DOME.r ** 2);
    return [MID[0] + u * k, DOME.y + DOME.v * k * Math.sqrt(1 - q), MID[1] + w * k];
  };
  // Columns of both parts meet at the same bearings where the zones join.
  const joint = [1, -1].map((side) => {
    const [a, b] = [eastOf(TURN, slit(15, side)), side * 180 - eastOf(TURN, slit(-15, side))];
    return Array.from({ length: nu + 1 }, (_, i) => a + ((b - a) * i) / nu);
  });
  for (const [half, side] of [1, -1].entries()) {
    const along = (i) => ring * Math.cos((joint[half][Math.round(i * nu)] * PI) / 180);
    const at = (i, s) => {
      const u = along(i);
      const e = slit(u, side);
      const far = side * Math.sqrt(Math.max(0, ring ** 2 - u * u));
      return lift(u, e + (far - e) * Math.sin((s * PI) / 2));
    };
    skin(out, 'concrete', at, nu, ns, side > 0 ? pale : wall);
    if (tier)
      for (let i = 0; i < nu; i++) {
        const [u, v] = [i, i + 1].map((k) => along(k / nu));
        const e = (x, k) => lift(x, slit(x, side), k);
        patch(out, 'concrete', [e(u, 1), e(v, 1), e(v, 0.965), e(u, 0.965)], shade, [0, 0, -side]);
      }
  }
  const n = [6, 10, 20, 26][tier];
  const crown = (i, s) => {
    const u = 15 * Math.cos(PI * i);
    return lift(u, slit(u, -1) + (slit(u, 1) - slit(u, -1)) * s, 0.97);
  };
  for (let i = 0; i < n; i++) {
    const c = [crown(i / n, 0), crown((i + 1) / n, 0), crown((i + 1) / n, 1), crown(i / n, 1)];
    const m = [0, 1, 2].map((k) => (c[0][k] + c[2][k]) / 2);
    const way = unit([m[0] - MID[0], m[1] - 9, m[2] - MID[1]]);
    patch(out, 'glass', c, glazing[i % 4], way);
    if (tier >= 2) {
      const [a, b] = [crown(i / n, 0), crown(i / n, 1)].map((p) => p.map((v, k) => v + way[k] * 0.07));
      const t = [way[1], -way[0], 0].map((v) => v * 0.06);
      const e = (p, k) => p.map((v, q) => v + t[q] * k);
      patch(out, 'metal', [e(a, -1), e(a, 1), e(b, 1), e(b, -1)], steel, way);
    }
  }
  // Lower part: four strips of wall between the two tall openings and the hoods.
  const beyond = (hood, glass, rim, sign) => (y) => {
    const reach = [glass ? glass.edge(y) : rim(y), y > 16 || !glass ? rim(y) : null].filter((v) => v !== null);
    return (sign > 0 ? Math.max(...reach) : Math.min(...reach)) + sign * 5;
  };
  const { innerSouth: S, innerNorth: N } = hoods;
  const strips = [
    [FOOT, (y) => eastOf(y, arch(y)), beyond(S, S.glassEast, S.east, 1)],
    [FOOT, (y) => eastOf(y, slit(15, -1)), beyond(N, N.glassEast, N.east, -1)],
    [plazaTop - 0.2, (y) => 180 - eastOf(y, slit(-15, 1)), beyond(S, null, S.west, -1)],
    [plazaTop - 0.2, (y) => -180 - eastOf(y, court(y)), beyond(N, N.glassWest, N.west, 1)],
  ];
  const levels = [
    [0, 9, 16, TURN],
    [0, 6, 13, 17.5, 19.6, TURN],
    [0, 3, 6, 9, 12, 14.5, 16.5, 18, 19.1, 19.9, TURN],
    [0, 2, 4, 6, 8, 10, 12, 13.8, 15.4, 16.8, 18, 18.9, 19.6, 20.1, TURN],
  ][tier];
  for (const [k, [low, from, to]] of strips.entries()) {
    const ys = [low, ...levels.filter((y) => y > low + 0.4)];
    const all = joint[k % 2];
    const [low0, high0] = [Math.min, Math.max].map((f) => f(...ys.flatMap((y) => [from(y), to(y)])));
    const mid = all.filter((a) => a > low0 && a < high0);
    const lines = to(8) > from(8) ? [low0, ...mid, high0] : [high0, ...mid.sort((a, b) => b - a), low0];
    const nx = lines.length - 1;
    const at = (u, v) => {
      const y = ys[Math.round(v * (ys.length - 1))];
      const [a, b] = [from(y), to(y)].sort((p, q) => p - q);
      return polar(domeR(y), Math.min(b, Math.max(a, lines[Math.round(u * nx)])), y);
    };
    skin(out, 'concrete', at, nx, ys.length - 1, pale);
    if (!tier) continue;
    for (let j = 1; j < ys.length; j++) {
      const p = (y, k) => polar(domeR(y) - k, from(y), y);
      const a = ((from(8) + (to(8) > from(8) ? -90 : 90)) * PI) / 180;
      patch(out, 'concrete', [p(ys[j - 1], 0), p(ys[j], 0), p(ys[j], 0.95), p(ys[j - 1], 0.95)], shade, [Math.cos(a), 0, Math.sin(a)]);
    }
  }
  // Glass of the two openings, set back behind the shell.
  const opening = (low, a, b, side) => (u, v) => {
    const y = low + (TURN + 0.7 - low) * v;
    const [p, q] = [a(y), b(y)];
    const w = p + (q - p) * u;
    const r = domeR(y) - 0.8;
    return [MID[0] + side * Math.sqrt(r * r - w * w), y, MID[1] + w];
  };
  const [gu, gv] = [
    [2, 3, 7, 8][tier],
    [3, 5, 13, 16][tier],
  ];
  glazed(out, tier, opening(FOOT, () => slit(15, -1) - 0.2, (y) => arch(y) + 0.3, 1), gu, gv, [1, 0, 0]);
  glazed(out, tier, opening(plazaTop, (y) => court(y) - 0.3, () => slit(-15, 1) + 0.2, -1), Math.max(2, gu - 2), Math.max(3, gv - 4), [-1, 0, 0]);
  // The free-standing slab in the street opening, behind the prayer niche.
  const slab = (u, v, k = 0) => {
    const south = table([FOOT, 4.3], [6.8, 5.5], [16.2, 5.6]);
    const north = table([FOOT, 1.2], [6.8, 2], [16.2, 2.2]);
    const y = FOOT + (15.3 + 0.9 * u - FOOT) * v;
    const w = north(y) + (south(y) - north(y)) * u;
    const r = domeR(y) - k;
    return [MID[0] + Math.sqrt(r * r - w * w), y, MID[1] + w];
  };
  const m = [2, 3, 6, 8][tier];
  skin(out, 'concrete', (u, v) => slab(u, v), tier > 1 ? 2 : 1, m, pale);
  for (const u of [0, 1])
    for (let j = 0; j < m; j++)
      patch(out, 'concrete', [slab(u, j / m), slab(u, (j + 1) / m), slab(u, (j + 1) / m, 0.9), slab(u, j / m, 0.9)], shade, [0, 0, u ? 1 : -1]);
  patch(out, 'concrete', [slab(0, 1), slab(1, 1), slab(1, 1, 0.9), slab(0, 1, 0.9)], shade, [0, 1, 0]);
  if (!tier) return;
  // The tall wooden door to the courtyard.
  const D = facade([MID[0] - 15.75, MID[1] - 1.1], [0, 1]);
  fbox(out, 'oak', D, -1.3, 1.3, plazaTop, 12, -0.6, 0.35, wood);
  if (tier >= 2) fbox(out, 'metal', D, -0.04, 0.04, plazaTop, 11.9, 0.3, 0.4, dark);
  // Street entrance and two windows in the south hood.
  const south = hoods.outerSouth;
  for (const [a0, a1, y0, y1] of [
    [101, 113, FOOT, 4.4],
    [118.5, 121, 1.2, 4.6],
    [90, 93.5, FOOT, 4.6],
  ]) {
    const cells = tier === 1 ? 2 : 4;
    skin(out, 'glass', (u, v) => {
      const [a, y] = [a0 + (a1 - a0) * u, y0 + (y1 - y0) * v];
      return polar(hoodR(south, y, a) + 0.07, a, y);
    }, cells, 1, dark);
  }
}

// ---- Podium, courtyard and wings. ----
function podium(out, tier) {
  const base = (p) => {
    let best;
    for (const q of shell.base) {
      const d = Math.hypot(q.x - p[0], q.z - p[1]);
      if (!best || d < best[0]) best = [d, q.y];
    }
    return best[1];
  };
  // The mapped outline without the shells: courtyard side and terrace.
  const o = shell.outline;
  const near = (x, z) => {
    const d = o.map((p) => Math.hypot(p[0] - x, p[1] - z));
    return d.indexOf(Math.min(...d));
  };
  const from = near(-2.02, 33.59);
  const to = near(21.7, -7.3);
  const edge = [];
  for (let i = from; ; i = (i + 1) % o.length) {
    edge.push(o[i]);
    if (i === to) break;
  }
  for (let i = 0; i + 1 < edge.length; i++) {
    const [b, a] = [edge[i], edge[i + 1]];
    const [ga, gb] = [base(a), base(b)];
    quad4(out, 'footing', P(a, minFooting), P(b, minFooting), P(b, gb + 0.4), P(a, ga + 0.4), stone);
    quad4(out, 'concrete', P(a, ga + 0.4), P(b, gb + 0.4), P(b, plazaTop), P(a, plazaTop), wall);
  }
  const inner = [];
  for (let a = 272; a >= 128; a -= tier > 1 ? 12 : 36) inner.push([MID[0] + 12.4 * Math.cos((a * PI) / 180), MID[1] + 12.4 * Math.sin((a * PI) / 180)]);
  cap(out, 'paved', [...edge, ...inner], plazaTop, paving);
  if (tier < 2) return;
  // Railing on the terrace wall beside the great stair.
  for (let i = 0; i < 3; i++) {
    const F = wallFace(edge[i + 1], edge[i]);
    stripe(out, F, 0, F.length, plazaTop + 0.95, plazaTop + 1.05, 0.02, 'metal', steel);
    for (let u = 0.2; u < F.length; u += 1.2)
      fbox(out, 'metal', F, u - 0.03, u + 0.03, plazaTop, plazaTop + 1, -0.04, 0.02, steel);
  }
  const garage = facade([-27.349, -27.52], [0, 1]);
  stripe(out, garage, -2.57, 2.57, -0.28, 2.68, 0.06, 'glass', dark);
}
/** Wings: blank ends, and long sides of tall concrete fins with windows set between them. */
function officeWings(out, tier) {
  for (const wing of wings) {
    const ring = wing.outline;
    const low = plazaTop - 0.03;
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const F = wallFace(b, a);
      const l = F.length;
      stripe(out, F, 0, l, low, wing.top, 0, 'concrete', wall);
      if (!tier || l < 2.5) continue;
      const outer = shell.outline.some((p) => Math.hypot(p[0] - a[0], p[1] - a[1]) < 0.05) && shell.outline.some((p) => Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.05);
      const from = outer ? 1.6 : low + 0.3;
      const to = wing.top - 1.5;
      const blankEnd = l < 4.3 || (wing.top < 15 && Math.abs(F.normal[1]) > 0.8 && F.normal[1] > 0);
      if (blankEnd) {
        const slots = l < 4.3 ? [l * 0.62] : [l * 0.25, l * 0.38];
        for (const u of slots) {
          stripe(out, F, u - 0.42, u + 0.42, low + 0.4, to, 0.04, 'glass', dark);
          if (tier >= 2)
            for (let y = low + 1.6; y < to; y += 1.9) fbox(out, 'oak', F, u - 0.42, u + 0.42, y, y + 0.28, 0.02, 0.1, wood);
        }
        continue;
      }
      stripe(out, F, 0.5, l - 0.5, from, to, 0.04, 'glass', dark);
      const pitch = tier === 1 ? 5 : 1.75;
      const fins = Math.max(2, Math.round((l - 1) / pitch));
      for (let k = 0; k <= fins; k++) {
        const u = 0.5 + ((l - 1) * k) / fins;
        const w = tier === 1 ? 0.8 : 0.27;
        if (tier === 1) stripe(out, F, u - w, u + w, from, to, 0.12, 'concrete', pale);
        else fbox(out, 'concrete', F, Math.max(0, u - w), Math.min(l, u + w), from, to, 0.02, 0.42, pale);
      }
      if (tier < 2) continue;
      for (let y = low + 3.3; y < to - 0.6; y += 3.4) stripe(out, F, 0.5, l - 0.5, y, y + 0.55, 0.09, 'oak', wood);
    }
    cap(out, 'concrete', ring, wing.top, shade);
  }
}
function walkStair(out, data, tier){
  const controls=data.controls;
  const lengths=controls.slice(1).map((b,i)=>Math.hypot(...b.center.map((v,k)=>v-controls[i].center[k])));
  const total=lengths.reduce((s,v)=>s+v,0);
  const first=data.approachHeight+.028;
  const count=tier===0?5:tier===1?15:Math.round((data.top-first)/.168);
  function run(t){
    const dist=t*total;
    let i=0,origin=0;
    while(i<lengths.length-1&&dist>origin+lengths[i])origin+=lengths[i++];
    const q=Math.min(1,(dist-origin)/lengths[i]);
    const a=controls[i],b=controls[i+1];
    return {left:mix(a.left,b.left,q),right:mix(a.right,b.right,q),
      leftGrade:a.leftGrade+(b.leftGrade-a.leftGrade)*q,rightGrade:a.rightGrade+(b.rightGrade-a.rightGrade)*q};
  }
  for(let i=0;i<count+(data.landing?1:0);i++){
    const a=run(i/count);
    const b=i<count?run((i+1)/count):{...a,...data.landing};
    const top=first+(data.top-first)*Math.min(1,i/(count-1));
    const loA=Math.min(a.leftGrade-.54,top-.06),loB=Math.min(a.rightGrade-.54,top-.06);
    const loC=Math.min(b.leftGrade-.54,top-.06),loD=Math.min(b.rightGrade-.54,top-.06);
    const al=P(a.left,top),ar=P(a.right,top),bl=P(b.left,top),br=P(b.right,top);
    quad4(out,'paved',al,bl,br,ar,i%2?paving:stone);
    quad4(out,'footing',P(a.left,loA),al,ar,P(a.right,loB),shade);
    quad4(out,'concrete',P(a.left,loA),P(b.left,loC),bl,al,wall);
    quad4(out,'concrete',P(b.right,loD),P(a.right,loB),ar,br,wall);
    if(tier>=2){
      const aU=[a.left,a.right].map(([x,z])=>[x,top+.165,z]);
      const bU=[b.left,b.right].map(([x,z])=>[x,top+.165,z]);
      // A narrow curb keeps the authored steps visually distinct from the retained footway.
      for(let side=0;side<2;side++)
        beam(out,'concrete',aU[side],bU[side],.156,.170,pale);
    }
  }
}


/** Minarets: a round shaft with two gold rings, cut above them into a curved quill. */
function minarets(out, tier) {
  const sides = [6, 8, 16, 24][tier];
  for (const [i, part] of towers.entries()) {
    const [x, z] = part.centroid;
    const r = 1.24;
    const cut = 45.6;
    lathe(out, 'concrete', [x, z], [[minFooting, 1.3, 1.3], [cut, r, r]], sides, pale, { capTop: false });
    // Sections of the quill: an arc of the shaft, closed by its chord.
    const high = i === 0 ? -PI / 2 : PI;
    const rows = [
      [cut, PI],
      [46.8, 2.75],
      [48, 2.3],
      [49.4, 1.8],
      [51, 1.3],
      [52.8, 0.8],
      [54.2, 0.42],
      [55, 0],
    ].filter((_, k) => tier > 1 || k % 2 === 0 || k === 7);
    const n = [4, 6, 10, 14][tier];
    const at = ([y, half], k) => {
      const a = high - half + (2 * half * k) / n;
      return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
    };
    for (let j = 1; j < rows.length; j++) {
      const [a, b] = [rows[j - 1], rows[j]];
      for (let k = 0; k < n; k++) {
        const m = at([0, (a[1] + b[1]) / 2], k + 0.5);
        patch(out, 'concrete', [at(a, k), at(a, k + 1), at(b, k + 1), at(b, k)], pale, [m[0] - x, 0, m[2] - z]);
      }
      patch(out, 'concrete', [at(a, 0), at(a, n), at(b, n), at(b, 0)], shade, [-Math.cos(high), 0.2, -Math.sin(high)]);
    }
    for (const y of [35.3, 42]) {
      lathe(out, 'metal', [x, z], [[y - 0.17, 1.2, 1.2], [y - 0.17, 1.72, 1.72], [y + 0.17, 1.72, 1.72], [y + 0.17, 1.2, 1.2]], sides, gold, { capTop: false });
    }
  }
}
function build(out, tier) {
  podium(out, tier);
  officeWings(out, tier);
  walkStair(out, venloer, tier);
  walkStair(out, kanal, tier);
  for (const hood of Object.values(hoods)) hoodSkin(out, hood, tier);
  domeSkin(out, tier);
  minarets(out, tier);
}
const level = (tier, options) => {
  const grade = minFooting;
  return layered(
    outward((out) => build(out, tier), { grade, ...options }),
    { over: ['paved', 'footing', 'concrete', 'glass', 'oak', 'metal'], grade },
  );
};
export const buildSkyline = level(0, { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = level(1, { maxTriangles: 4000, dropUnseen: true });
export const buildStreet = level(2, { maxTriangles: 16000 });
export const buildMaster = level(3, {});
