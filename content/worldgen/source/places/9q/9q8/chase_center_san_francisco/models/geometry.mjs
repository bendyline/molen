/**
 * Chase Center over its mapped outline: two silver shells that wind round the bowl and end in a
 * sharp prow each, and the tall leaning glass wall under the east shell.
 * The mapped points are meters east and south of the anchor. +Z faces west to the entrance plaza.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.8, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Atrium glazing and screen',
    roughness: 0.22,
    metallic: 0.14,
  },
};
const LAYERS = ['base', 'panel', 'roof', 'glass', 'trim'];
const silver = ['e3e4e2', 'dcdedd', 'e7e7e4', 'd6d9d9'].map((c) => rgb(c));
const roofWhite = rgb('d9dde2'),
  roofEdge = rgb('c9ced4'),
  concrete = rgb('bdb9b0'),
  soffit = rgb('8a6238'),
  groove = rgb('9b7f58'),
  black = rgb('2e3336'),
  slotGrey = rgb('7b8082'),
  deepGlass = rgb('4a6a78'),
  panes = ['74a3b5', '82b1c0', '6796a9', '8fbcc8'].map((c) => rgb(c));

const FOOT = -1.4;
const TOP = 38.1;

/** East shell, from the notch in the northeast to the prow over the southeast plaza. */
const EAST = [
  [56.7, -50.2],
  [60.2, -45.3],
  [64.5, -38.7],
  [68.4, -30.8],
  [72.3, -21.3],
  [74.9, -11.9],
  [76.7, -4.4],
  [78.2, 5.6],
  [78.5, 16.2],
  [78.6, 26.5],
  [76.7, 37.1],
  [72.4, 49],
  [67.2, 58.3],
  [61.5, 67.8],
];
/** Main shell, from the southeast round the south, west and north to the northeast prow. */
const MAIN = [
  [45.3, 57.2],
  [32.1, 67],
  [26.6, 70.4],
  [19.2, 73.4],
  [10.9, 76.5],
  [2.8, 78.3],
  [-5.2, 79.4],
  [-13.5, 79.6],
  [-22.2, 78.3],
  [-31.1, 76.3],
  [-38, 73.5],
  [-44.9, 69.7],
  [-52.4, 64.5],
  [-57.3, 59.9],
  [-62.9, 53],
  [-67.7, 46.5],
  [-72.1, 36.9],
  [-73.9, 29.5],
  [-75.6, 23.1],
  [-76, 15.2],
  [-75.9, 7.6],
  [-76, -0.6],
  [-76, -8.8],
  [-74, -14.5],
  [-72.3, -19.1],
  [-69.7, -25.1],
  [-66.9, -29.8],
  [-63.7, -35.4],
  [-60.4, -40.1],
  [-56.9, -44.4],
  [-53.3, -48.5],
  [-49.8, -51.9],
  [-44.2, -56.3],
  [-38.1, -61.1],
  [-33.4, -64.8],
  [-26.6, -68.5],
  [-18.5, -72.4],
  [-11.8, -74.9],
  [-2.7, -77.3],
  [6.3, -78.7],
  [14.5, -79.1],
  [23.8, -78.7],
  [32.5, -77.1],
  [38.3, -75.6],
  [46, -72.8],
  [52.3, -69.5],
  [59, -66.1],
  [65.6, -61.1],
];
/** Map point to model plan; `out` meters farther from the middle of the bowl. */
const at = ([e, s], out = 0) => {
  const k = 1 + out / Math.hypot(e, s);
  return [s * k, -e * k];
};
const lerp = (a, b, t) => a + (b - a) * t;

function make(out, detail) {
  const thin = (path) => {
    const step = detail === 2 ? 1 : detail === 1 ? 2 : 4;
    const kept = path
      .map((p, i) => ({ p, t: i / (path.length - 1) }))
      .filter((_, i) => i % step === 0 || i === path.length - 1);
    return kept;
  };
  const east = thin(EAST),
    main = thin(MAIN);
  const v = (p, y, d = 0) => {
    const [x, z] = at(p, d);
    return [x, y, z];
  };
  /** A band that winds along a path: lower and upper edge give [height, offset] at t. */
  const band = (slot, path, lower, upper, color, { inside = false, from = 0, to = 1 } = {}) => {
    for (let i = 0; i + 1 < path.length; i++) {
      const [p, q] = [path[i], path[i + 1]];
      if (p.t < from - 1e-6 || q.t > to + 1e-6) continue;
      const [a, b, c, d] = [v(q.p, ...lower(q.t)), v(p.p, ...lower(p.t)), v(p.p, ...upper(p.t)), v(q.p, ...upper(q.t))];
      // The path runs clockwise in plan for EAST and MAIN alike.
      const tone = typeof color === 'function' ? color(i) : color;
      if (inside) {
        tri(out, slot, c, b, a, tone);
        tri(out, slot, d, c, a, tone);
      } else {
        tri(out, slot, a, b, c, tone);
        tri(out, slot, a, c, d, tone);
      }
    }
  };
  const flat = (slot, path, y, o0, o1, color, up, range = {}) => {
    const { from = 0, to = 1 } = range;
    for (let i = 0; i + 1 < path.length; i++) {
      const [p, q] = [path[i], path[i + 1]];
      if (p.t < from - 1e-6 || q.t > to + 1e-6) continue;
      const ring = [v(p.p, y(p.t), o1(p.t)), v(p.p, y(p.t), o0(p.t)), v(q.p, y(q.t), o0(q.t)), v(q.p, y(q.t), o1(q.t))];
      const [a, b, c, d] = up ? ring : ring.reverse();
      tri(out, slot, a, b, c, color);
      tri(out, slot, a, c, d, color);
    }
  };

  // Main shell: four silver bands with narrow warm grooves that climb toward the north.
  const seams = [
    (t) => 2.6,
    (t) => lerp(9.5, 13, t),
    (t) => lerp(19, 22.5, t),
    (t) => lerp(28.5, 31, t),
    () => TOP,
  ];
  const bulge = (y) => -2.8 + 3.2 * Math.sin(Math.min(1, y / 26) * 1.45) - Math.max(0, y - 26) * 0.09;
  // The glazed lobby front on the west plaza opens the lowest band.
  const LOBBY = [20 / 47, 32 / 47];
  for (let k = 0; k < 4; k++) {
    const lo = (t) => [seams[k](t) + (k ? 0.45 : 0), bulge(seams[k](t))];
    const hi = (t) => [seams[k + 1](t), bulge(seams[k + 1](t))];
    const color = (i) => silver[(k + (detail === 2 ? Math.floor(i / 3) : 0)) % silver.length];
    if (k === 0) {
      band('panel', main, lo, hi, color, { to: LOBBY[0] });
      band('panel', main, lo, hi, color, { from: LOBBY[1] });
    } else band('panel', main, lo, hi, color);
    if (k > 0) {
      const g0 = (t) => [seams[k](t), bulge(seams[k](t)) - 0.9];
      const g1 = (t) => [seams[k](t) + 0.45, bulge(seams[k](t)) - 0.9];
      band('trim', main, g0, g1, groove);
      flat('trim', main, (t) => seams[k](t) + 0.45, (t) => bulge(seams[k](t)) - 0.9, (t) => bulge(seams[k](t)), groove, false);
      flat('panel', main, (t) => seams[k](t), (t) => bulge(seams[k](t)) - 0.9, (t) => bulge(seams[k](t)), silver[1], true);
    }
  }
  if (detail === 2)
    // Joints of the cladding: thin darker lines halfway up every band.
    for (let k = 0; k < 4; k++)
      for (const f of [0.34, 0.67]) {
        const y = (t) => lerp(seams[k](t) + 0.45, seams[k + 1](t), f);
        const o = (h) => bulge(h) + 0.09;
        const r = k === 0 ? [{ to: LOBBY[0] }, { from: LOBBY[1] }] : [{}];
        for (const range of r) band('trim', main, (t) => [y(t), o(y(t))], (t) => [y(t) + 0.13, o(y(t) + 0.13)], rgb('b9bdbd'), range);
      }
  if (detail === 2)
    // Short dark slots scattered over the panels.
    for (let k = 0; k < 4; k++)
      for (let i = 0; i + 1 < MAIN.length; i++)
        for (let row = 0; row < 3; row++) {
          if ((i + row + k) % 3 === 0) continue;
          const f = ((i * 7 + row * 5 + k * 3) % 10) / 10;
          const mix = (s) => MAIN[i].map((c, a) => lerp(c, MAIN[i + 1][a], s));
          const t = (i + f) / (MAIN.length - 1);
          if ((k === 0 && t > LOBBY[0] - 0.03 && t < LOBBY[1]) || (k === 1 && t > LOBBY[0] - 0.03 && t < LOBBY[1] && row < 2)) continue;
          const y = lerp(seams[k](t) + 0.45, seams[k + 1](t), 0.18 + row * 0.33);
          const from = mix(Math.min(f, 0.78)),
            to = mix(Math.min(f, 0.78) + 0.2);
          const o = (h) => bulge(h) + 0.11;
          tri(out, 'trim', v(to, y, o(y)), v(from, y, o(y)), v(from, y + 0.17, o(y + 0.17)), slotGrey);
          tri(out, 'trim', v(to, y, o(y)), v(from, y + 0.17, o(y + 0.17)), v(to, y + 0.17, o(y + 0.17)), slotGrey);
        }
  band('base', main, () => [FOOT, -3.4], () => [2.6, -3.4], concrete);
  flat('panel', main, () => 2.6, () => -3.4, () => bulge(2.6), silver[3], false, { to: LOBBY[0] });
  flat('panel', main, () => 2.6, () => -3.4, () => bulge(2.6), silver[3], false, { from: LOBBY[1] });
  // Lobby front: recessed doors, the glass wall over them and the big screen at its south end.
  const lobby = { from: LOBBY[0], to: LOBBY[1] };
  const [door, eaves, face] = [3.6, 17.6, 0.7];
  band('glass', main, () => [FOOT, -3.2], () => [door, -3.2], (i) => (i % 2 ? deepGlass : panes[2]), lobby);
  flat('trim', main, () => door, () => -3.2, () => face, silver[3], false, lobby);
  band('glass', main, () => [door, face], () => [eaves, face], (i) => panes[(i * 3) % panes.length], lobby);
  flat('panel', main, () => eaves, () => -3.2, () => face, silver[1], true, lobby);
  if (detail > 0)
    for (let y = door; y < eaves + 0.1; y += detail === 2 ? 2 : 7)
      band('trim', main, () => [y - 0.1, face + 0.1], () => [y + 0.1, face + 0.1], silver[1], lobby);
  for (const [index, flip] of [
    [20, false],
    [32, true],
  ]) {
    const q = [v(MAIN[index], FOOT, -3.4), v(MAIN[index], FOOT, face), v(MAIN[index], eaves, face), v(MAIN[index], eaves, -3.4)];
    // Below the eaves the wall is seen from the plaza, inside the doorway from the lobby side.
    if (!flip) q.reverse();
    tri(out, 'panel', q[0], q[1], q[2], silver[2]);
    tri(out, 'panel', q[0], q[2], q[3], silver[2]);
    const [a, b, c, d] = [v(MAIN[index], FOOT, -3.2), v(MAIN[index], door, -3.2), v(MAIN[index], door, face), v(MAIN[index], FOOT, face)];
    if (flip) quad4(out, 'trim', a, b, c, d, silver[3]);
    else quad4(out, 'trim', d, c, b, a, silver[3]);
  }
  {
    const F = wallFace(at([-77, -8.2]), at([-77.6, 7.4]));
    fbox(out, 'trim', F, -0.5, F.length + 0.5, 3.4, 13.6, -2.5, 1.5, silver[2], { bottom: true });
    fbox(out, 'glass', F, 0.3, F.length - 0.3, 4.2, 12.8, 1.4, 1.56, rgb('3f86b4'));
    if (detail > 0)
      for (const u of [0.4, F.length - 1.2]) fbox(out, 'trim', F, u, u + 0.8, FOOT, 3.5, -0.6, 0.2, rgb('4d5254'));
  }

  // East side: glazed ground floor, tall leaning glass wall, open terrace and the shell above it.
  const crest = (t) => lerp(23.5, 30.6, t);
  const under = (t) => lerp(24.4, 33.6, t ** 0.8);
  const lean = (y) => -2.2 + (2.6 * (y - 6)) / 25;
  band('glass', east, () => [0.3, -4.5], () => [5.8, -4.5], (i) => (i % 2 ? deepGlass : panes[2]));
  band('base', east, () => [FOOT, -4.3], () => [0.3, -4.3], concrete);
  flat('trim', east, () => 5.8, () => -4.5, () => lean(6), black, false);
  band('trim', east, () => [5.8, lean(6) + 0.12], () => [6.6, lean(6) + 0.12], black);
  flat('trim', east, () => 6.6, () => lean(6), () => lean(6) + 0.12, black, true);
  const rows = detail === 2 ? 6 : detail === 1 ? 2 : 1;
  for (let j = 0; j < rows; j++) {
    const h = (t, k) => lerp(6.6, crest(t), k / rows);
    const edge = (k) => (t) => [h(t, k), lean(h(t, k))];
    band('glass', east, edge(j), edge(j + 1), (i) => panes[(i * 3 + j * 2) % panes.length]);
    if (detail > 0 && j > 0)
      band('trim', east, (t) => [h(t, j) - 0.09, lean(h(t, j)) + 0.09], (t) => [h(t, j) + 0.09, lean(h(t, j)) + 0.09], rgb('a9bcc2'));
  }
  if (detail === 2)
    for (let i = 0; i + 1 < EAST.length; i++)
      for (const f of [0, 0.5]) {
        const p = EAST[i].map((c, k) => lerp(c, EAST[i + 1][k], f));
        const t = (i + f) / (EAST.length - 1);
        const [lo, hi] = [v(p, 6.6, lean(6.6) + 0.1), v(p, crest(t), lean(crest(t)) + 0.1)];
        const [dx, dz] = [EAST[i + 1][1] - EAST[i][1], EAST[i][0] - EAST[i + 1][0]];
        const l = Math.hypot(dx, dz) / 0.08;
        const m = (q, s) => [q[0] + (dx / l) * s, q[1], q[2] + (dz / l) * s];
        quad4(out, 'trim', m(lo, 1), m(lo, -1), m(hi, -1), m(hi, 1), rgb('a9bcc2'));
      }
  const deep = -12;
  flat('roof', east, crest, () => deep, (t) => lean(crest(t)), roofEdge, true);
  band('glass', east, (t) => [crest(t) - 0.1, deep], (t) => [under(t) + 0.1, deep], deepGlass);
  flat('trim', east, under, () => deep, (t) => lean(under(t)) + 1.6, soffit, false);
  const mid = (t) => lerp(under(t), TOP, 0.5);
  const shellOut = (y) => lean(30) + 1.9 - Math.max(0, y - 33) * 0.1;
  band('panel', east, (t) => [under(t), lean(under(t)) + 1.6], (t) => [mid(t), shellOut(mid(t))], (i) => silver[i % 2 ? 0 : 2]);
  band('panel', east, (t) => [mid(t), shellOut(mid(t))], () => [TOP, shellOut(TOP)], (i) => silver[i % 2 ? 2 : 1]);
  if (detail === 2) band('trim', east, (t) => [mid(t), shellOut(mid(t)) + 0.09], (t) => [mid(t) + 0.14, shellOut(mid(t)) + 0.09], rgb('b9bdbd'));
  // Round columns: street level and terrace.
  if (detail > 0)
    for (let i = 2; i < EAST.length; i += detail === 2 ? 2 : 4) {
      const p = EAST[i],
        t = i / (EAST.length - 1);
      const post = (d, y0, y1, r) => {
        const [cx, cz] = at(p, d);
        const n = detail === 2 ? 8 : 4;
        extrude(
          out,
          'trim',
          Array.from({ length: n }, (_, k) => [cx + r * Math.cos((k * 2 * Math.PI) / n), cz + r * Math.sin((k * 2 * Math.PI) / n)]),
          y0,
          y1,
          silver[3],
          { top: false },
        );
      };
      post(-2.6, FOOT, 5.9, 0.6);
      if (t > 0.35) post(-5, crest(t) - 0.1, under(t) + 0.1, 0.5);
    }

  // Prow walls where each shell ends: they follow the two surfaces they join at every height.
  const eastOffset = (y, t) => {
    if (y < 5.81) return -4.5;
    if (y <= crest(t) + 0.01) return lean(y);
    if (y >= mid(t)) return shellOut(y);
    const up = Math.max(0, (y - under(t)) / (mid(t) - under(t)));
    return lerp(lean(under(t)) + 1.6, shellOut(mid(t)), up);
  };
  const mainOffset = (y) => (y < 2.6 ? -3.4 : bulge(y));
  const prow = (heights, near, far, slot, tone, flip) => {
    for (let i = 0; i + 1 < heights.length; i++) {
      const [y0, y1] = [heights[i], heights[i + 1]];
      // Offsets jump at the ledges, so both edges of a strip are read from inside the strip.
      const [e0, e1] = [y0 + 0.02, y1 - 0.02];
      const q = [
        [...near(e0), y0],
        [...far(e0), y0],
        [...far(e1), y1],
        [...near(e1), y1],
      ].map(([p, d, y]) => v(p, y, d));
      if (flip) q.reverse();
      tri(out, slot, q[0], q[1], q[2], tone(i));
      tri(out, slot, q[0], q[2], q[3], tone(i));
    }
  };
  const se = EAST.at(-1),
    start = MAIN[0],
    ne = MAIN.at(-1),
    notch = EAST[0];
  const inner = (y) => [start, mainOffset(y)];
  const levels = detail === 0 ? [FOOT, 2.6, 5.8, 30.6] : [FOOT, 2.6, 5.8, 14, 22, 30.6];
  prow(levels, inner, (y) => [se, eastOffset(y, 1)], 'glass', (i) => (i < 2 ? deepGlass : panes[i % 2]));
  prow([30.6, 33.6], inner, () => [se, deep], 'glass', () => deepGlass);
  prow([33.6, mid(1), TOP], inner, (y) => [se, eastOffset(y, 1)], 'panel', () => silver[0]);
  // The grooves of the main shell are closed where it ends.
  for (let k = 1; k < 4; k++)
    for (const [p, t] of [
      [start, 0],
      [ne, 1],
    ]) {
      const y = seams[k](t);
      const q = [v(p, y, bulge(y) - 0.9), v(p, y, bulge(y)), v(p, y + 0.45, bulge(y)), v(p, y + 0.45, bulge(y) - 0.9)];
      if (t === 0) q.reverse();
      tri(out, 'trim', q[0], q[1], q[2], groove);
      tri(out, 'trim', q[0], q[2], q[3], groove);
    }
  // North end of the open terrace, where it runs out against the notch.
  quad4(
    out,
    'panel',
    v(notch, under(0) + 0.1, lean(crest(0)) + 1.6),
    v(notch, under(0) + 0.1, deep),
    v(notch, crest(0) - 0.1, deep),
    v(notch, crest(0) - 0.1, lean(crest(0))),
    silver[1],
  );
  // Ledges of that wall where the surfaces beside it step in or out.
  const ledge = (slot, y, d0, d1, color, up) => {
    const [a, b, c] = [v(start, y, mainOffset(y)), v(se, y, d0), v(se, y, d1)];
    if (up) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  };
  ledge('trim', 5.8, lean(5.92), -4.5, black, false);
  ledge('roof', 30.6, lean(30.58), deep, roofEdge, true);
  ledge('trim', 33.6, lean(33.62) + 1.6, deep, soffit, false);
  prow(
    detail === 0 ? [FOOT, 2.6, 5.8, 23.5, TOP] : [FOOT, 2.6, 5.8, seams[1](1), seams[2](1), 23.5, seams[3](1), TOP],
    (y) => [notch, eastOffset(y, 0)],
    (y) => [ne, mainOffset(y)],
    'panel',
    (i) => silver[i % 2],
  );

  // Roof: flat edge ring and the raised white disc over the bowl.
  const rimAt = (inset) => [
    ...main.map(({ p }) => at(p, bulge(TOP) - inset)),
    ...east.map(({ p }) => at(p, shellOut(TOP) - inset)),
  ];
  const rim = rimAt(0);
  // The edge of the shells stands over the roof: its top and its inner side.
  const inside = rimAt(0.3);
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    const p = ([x, z], y) => [x, y, z];
    quad4(out, 'panel', p(inside[j], TOP), p(rim[j], TOP), p(rim[i], TOP), p(inside[i], TOP), silver[1]);
    quad4(out, 'panel', p(inside[j], TOP - 0.6), p(inside[j], TOP), p(inside[i], TOP), p(inside[i], TOP - 0.6), silver[1]);
  }
  extrude(out, 'panel', rim, TOP - 0.6, TOP - 0.55, silver[1], { topSlot: 'roof', topColor: roofEdge });
  const n = detail === 2 ? 48 : detail === 1 ? 24 : 16;
  const disc = (r) => Array.from({ length: n }, (_, k) => [r * Math.sin((k * TAU) / n), r * Math.cos((k * TAU) / n)]);
  extrude(out, 'panel', disc(67), TOP - 0.6, TOP + 0.35, silver[2], { topSlot: 'roof', topColor: roofWhite });
  extrude(out, 'panel', disc(57.5), TOP + 0.3, TOP + 0.6, silver[3], { topSlot: 'roof', topColor: roofWhite });
}
const TAU = Math.PI * 2;
export const buildModel = layered((out) => make(out, 2), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
