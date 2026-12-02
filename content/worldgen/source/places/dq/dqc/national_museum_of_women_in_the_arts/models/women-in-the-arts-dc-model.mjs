import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  ashlar: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.71 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const C = {
  limestone: rgb('b6a58b'),
  ashlar: rgb('c1b7a3'),
  trim: rgb('d3c8b1'),
  roof: rgb('9f998a'),
  glass: rgb('606d6b'),
  door: rgb('5b5447'),
  recess: rgb('827969'),
  dark: rgb('625f54'),
};
const Y = (y) => site.grade + y,
  F = wallFace(...site.thirteenth),
  N = wallFace(...site.newYork),
  S = wallFace(...site.south);
const fs = (ring) => outwardRing(ring).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));
const band = (out, G, l, r, b, h, d, tint = C.trim) =>
  fbox(out, 'trim', G, l, r, Y(b), Y(b + h), -0.12, d, tint);
const pane = (out, slot, G, l, r, b, h, d, tint) =>
  quad4(out, slot, G.P(l, Y(b), d), G.P(r, Y(b), d), G.P(r, Y(h), d), G.P(l, Y(h), d), tint);
function storeys(out, mesh, level) {
  for (const [r, ...holes] of site.lowerCore)
    extrude(mesh, 'ashlar', r, site.foundation, Y(7.45), C.ashlar, {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
  const outline = site.outline;
  extrude(mesh, 'limestone', outline, Y(7.42), Y(19.83), C.limestone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const c = outline.reduce(
    ([x, z], [a, b]) => [x + a / outline.length, z + b / outline.length],
    [0, 0],
  );
  const inner = outline.map(([x, z]) => [c[0] + (x - c[0]) * 0.968, c[1] + (z - c[1]) * 0.968]);
  extrude(mesh, 'limestone', inner, Y(19.81), Y(22.78), C.limestone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const G of fs(outline)) {
    band(out, G, -0.06, G.length + 0.06, 7.13, 0.3, 0.27);
    band(out, G, -0.07, G.length + 0.07, 18.93, 0.32, 0.34);
    band(out, G, -0.1, G.length + 0.1, 19.36, 0.39, 0.51);
    if (level >= 1) {
      band(out, G, -0.12, G.length + 0.12, 19.76, 0.18, 0.34);
      const n = Math.ceil(G.length / (level === 1 ? 1.79 : 0.93));
      if (G.length > 1.7)
        for (let i = 0; i < n; i++) {
          const u = (G.length * (i + 0.54)) / n;
          band(out, G, u - 0.13, u + 0.13, 19.09, 0.252, 0.42, C.trim);
        }
    }
  }
  for (const G of fs(inner)) {
    band(out, G, -0.045, G.length + 0.045, 22.58, 0.33, 0.29);
    if (level >= 2 && G.length > 8) {
      const n = Math.floor(G.length / 6.09);
      for (let j = 0; j < n; j++) {
        const u = (G.length * (j + 0.5)) / n;
        pane(out, 'trim', G, u - 0.31, u + 0.31, 21.55, 22.01, 0.058, C.trim);
      }
    }
  }
}
function order(out, G, portal, level) {
  const range = portal
    ? [
        [0, G.length * 0.5 - 1.71],
        [G.length * 0.5 + 1.71, G.length],
      ]
    : [[0.03, G.length - 0.03]];
  for (const [a, b] of range) band(out, G, a, b, 0.14, 0.49, 0.07, C.ashlar);
  if (level >= 1) {
    for (const [a, b] of range) {
      for (let i = 1; i <= 11; i++) {
        const y = 0.59 + i * 0.53;
        pane(out, 'limestone', G, a, b, y, y + 0.075, 0.026, i % 4 === 0 ? C.recess : C.limestone);
      }
    }
  }
}
function panel(out, G, u, y, w, h, d, level, { head = 'flat', tint = C.glass } = {}) {
  if (level <= 1) {
    pane(out, 'trim', G, u - w * 0.5 - 0.11, u + w * 0.5 + 0.11, y - 0.1, y + h + 0.12, d, C.trim);
    if (head === 'round' && level === 1) {
      const r = w * 0.5,
        p = (u0, y0) => G.P(u + u0, Y(y0), d + 0.011);
      const arch = roundArch(r, 4)
        .reverse()
        .map(([u, z]) => p(u, y + h - r + z));
      fan(out, 'glass', [p(-r, y), p(r, y), ...arch], tint);
    } else {
      pane(out, 'glass', G, u - w * 0.5, u + w * 0.5, y, y + h, d + 0.011, tint);
    }
  } else {
    opening(out, G, u, Y(y), w, h, {
      head,
      d: d + 0.014,
      glassSlot: 'glass',
      glass: tint,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: 0.135,
      frameDepth: 0.13,
      transoms: level >= 2 ? 1 : 0,
      mullions: level >= 2 ? 1 : 0,
    });
  }
}
function entrance(out, level) {
  const L = F.length,
    u = L * 0.5,
    r = 1.65,
    top = 7.45,
    spring = 4.05;
  const arc = roundArch(r, [5, 7, 10, 12][level]);
  const P = (x, y, d) => F.P(u + x, Y(y), d);
  for (const [i, [x, y]] of arc.slice(0, -1).entries()) {
    const [a, b] = arc[i + 1],
      y0 = spring + y,
      y1 = spring + b;
    quad4(
      out,
      'ashlar',
      P(x, y0, 0.101),
      P(a, y1, 0.101),
      P(a, top, 0.101),
      P(x, top, 0.101),
      C.ashlar,
    );
    quad4(out, 'trim', P(a, y1, 0.105), P(x, y0, 0.105), P(x, y0, -1.15), P(a, y1, -1.15), C.trim);
    if (level >= 1) {
      const O = (a, b) => P(a * 1.22, spring + b * 1.13 + 0.17, 0.188);
      quad4(out, 'trim', P(x, y0, 0.184), P(a, y1, 0.184), O(a, b), O(x, y), C.trim);
    }
  }
  for (const sign of [-1, 1]) {
    const o = u + sign * r;
    fbox(out, 'trim', F, o - 0.13, o + 0.13, Y(0.03), Y(spring), -1.18, 0.148, C.trim);
  }
  const door = [
    P(-1.23, 0.1, -1.181),
    P(1.23, 0.1, -1.181),
    P(1.23, 3.88, -1.181),
    P(-1.23, 3.88, -1.181),
  ];
  quad4(out, 'door', ...door, C.door);
  pane(out, 'glass', F, u - 1.07, u + 1.07, 2.03, 3.72, -1.167, C.dark);
  if (level >= 1) {
    for (const t of [-0.53, 0, 0.53])
      pane(out, 'trim', F, u + t - 0.025, u + t + 0.025, 2.04, 3.71, -1.155, C.trim);
    for (const [i, d] of [0.39, 0.67, 0.91].entries())
      fbox(out, 'ashlar', F, u - 1.66, u + 1.66, Y(-0.37), Y(0.1 - i * 0.148), -0.06, d, C.ashlar);
    band(out, F, u - 0.18, u + 0.18, spring + r + 0.006, 0.44, 0.26);
  }
  order(out, F, true, level);
  for (const [b, h] of [
    [8.75, 2.83],
    [12.74, 3.08],
  ])
    panel(out, F, u, b, 1.64, h, 0.055, level);
  panel(out, F, u, 16.69, 2.03, 1.48, 0.045, level, { tint: C.recess });
  for (const k of [0.205, 0.793]) {
    const d = F.P(L * k, 0, 0.121);
    const center = [d[0], d[2]];
    const rows = [
      [7.83, 0.54],
      [8.07, 0.51],
      [8.26, 0.42],
      [17.22, 0.37],
      [17.48, 0.53],
      [17.76, 0.56],
    ];
    lathe(
      out,
      'trim',
      center,
      rows.map(([y, r]) => [Y(y), r, r]),
      level === 0 ? 6 : level === 1 ? 8 : 12,
      C.trim,
    );
  }
  band(out, F, L * 0.13, L * 0.87, 7.48, 0.36, 0.44);
}
function grille(out, G, u, y, w, level) {
  const h = 1.03;
  pane(out, 'trim', G, u - w * 0.5, u + w * 0.5, y, y + h, 0.071, C.trim);
  if (level < 2) return;
  const a = w / 5;
  for (let i = -2; i <= 2; i++) {
    const x = u + i * a,
      z = y + 0.51,
      d = 0.083;
    const D = (x, y) => G.P(x, Y(y), d);
    quad4(
      out,
      'limestone',
      D(x - a * 0.31, z),
      D(x, z - 0.28),
      D(x + a * 0.31, z),
      D(x, z + 0.28),
      C.recess,
    );
  }
}
function facade(out, G, num, level) {
  order(out, G, false, level);
  for (let i = 0; i < num; i++) {
    const q = (i + 0.5) / num,
      u = G.length * q;
    const w = Math.min(1.33, (G.length / num) * 0.39);
    panel(out, G, u, 3.25, w * 1.16, 2.76, 0.054, level, { head: 'round', tint: C.dark });
    panel(out, G, u, 8.63, w, 2.63, 0.057, level);
    panel(out, G, u, 12.24, w, 2.84, 0.057, level);
    if (level >= 1) {
      grille(out, G, u, 16.44, w * 1.33, level);
      for (const y of [8.19, 11.8, 15.47]) band(out, G, u - w * 0.63, u + w * 0.63, y, 0.14, 0.2);
      if (i === 0 || i === num - 1) {
        const v = (i === 0 ? 0.026 : 0.975) * G.length;
        for (let k = 0; k < 14; k++) {
          const y = 7.44 + k * 0.76;
          pane(out, 'trim', G, v - 0.34, v + 0.34, y, y + 0.7, 0.041, C.ashlar);
        }
      }
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  storeys(out, mesh, level);
  entrance(out, level);
  facade(out, N, 8, level);
  facade(out, S, 9, level);
  if (level >= 1)
    for (const G of fs(site.outline).filter((g) => g.length > 4.5)) {
      if ([F, N, S].some((f) => G.normal[0] * f.normal[0] + G.normal[1] * f.normal[1] > 0.97))
        continue;
      facade(out, G, Math.max(2, Math.round(G.length / 5.75)), level);
    }
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
