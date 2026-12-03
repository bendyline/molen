import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
};
const C = {
  wall: rgb('a09c90'),
  trim: rgb('b1a998'),
  roof: rgb('966e5b'),
  lead: rgb('7a7a73'),
  dark: rgb('514e46'),
  glass: rgb('5f6764'),
  door: rgb('625046'),
};
const y = (h) => site.grade + h;
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const prof = (rows) => rows.map(([h, r]) => [y(h), r, r]);
const byId = new Map(site.parts.map((p) => [p.id, p]));

function pane(out, W, u, b, w, h, d, glass = C.dark) {
  opening(out, W, u, y(b), w, h, {
    head: 'round',
    glass,
    frame: C.trim,
    frameWidth: d === 3 ? 0.112 : 0,
    frameDepth: 0.116,
    mullions: d > 1 ? 1 : 0,
    transoms: d === 3 ? 2 : 0,
    sill: d > 1,
  });
}
function shaft(out, p, d) {
  const { center, radius: r, low: l, height: h } = p;
  const n = [6, 9, 14, 18][d];
  if (d === 0) {
    lathe(
      out,
      'trim',
      center,
      prof([
        [l, r],
        [l + 0.28, r * 0.75],
        [h, r * 0.68],
      ]),
      n,
      C.trim,
    );
    return;
  }
  const mid = (l + h) * 0.5;
  const mold = (a, b) => {
    lathe(
      out,
      'trim',
      center,
      prof([
        [a, 0.95 * r],
        [a + 0.17, 0.98 * r],
        [a + 0.32, 0.78 * r],
        [b - 0.41, 0.65 * r],
        [b - 0.22, 0.82 * r],
        [b - 0.06, 0.96 * r],
        [b, 0.98 * r],
      ]),
      n,
      C.trim,
    );
  };
  mold(l, mid);
  mold(mid, h);
}
function smallDome(out, p, d, slot = 'lead') {
  const n = [6, 10, 16, 22][d];
  const count = [3, 5, 8, 11][d];
  const rise = p.height - p.low;
  const [a, b] = [(p.u1 - p.u0) * 0.49, (p.v1 - p.v0) * 0.49];
  const profile = [[y(p.low - 0.08), a, b]];
  for (let i = 1; i <= count; i++) {
    const q = (i * Math.PI) / (2 * count),
      f = i === count ? 0 : Math.cos(q);
    profile.push([y(p.low + rise * Math.sin(q)), a * f, b * f]);
  }
  lathe(out, slot, p.center, profile, n, C[slot], {
    capBottom: true,
    rotation: Math.atan2(site.axis[1], site.axis[0]),
  });
}

function slopedRoof(out, mesh, p, b, cover) {
  const { u0, u1, v0, v1 } = p,
    U = (u0 + u1) / 2,
    V = (v0 + v1) / 2;
  const alongV = p.id === 1118218045 || v1 - v0 >= (u1 - u0) * 0.81;
  const slot = cover === 'wall' ? 'lead' : 'roof';
  if (p.type === 'pyramidal') {
    const r = outwardRing(p.ring);
    const crest = [p.center[0], y(p.height), p.center[1]];
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b0 = r[(i + 1) % r.length];
      tri(out, slot, [a[0], y(b), a[1]], [b0[0], y(b), b0[1]], crest, C[slot]);
    }
    return;
  }
  const a = alongV ? P(U, v0) : P(u0, V),
    z = alongV ? P(U, v1) : P(u1, V);
  const width = alongV ? u1 - u0 : v1 - v0;
  gableRoof(out, slot, a, z, width, y(b), y(p.height), C[slot], {
    overhang: 0.045,
    endSlot: 'wall',
    endColor: C.wall,
  });
}
function volume(out, mesh, p, d) {
  if (p.type === 'column') {
    shaft(out, p, d);
    return;
  }
  if (p.type === 'dome' && p.low > 0) {
    smallDome(out, p, d);
    return;
  }
  const flat = p.type === 'flat';
  const eave = flat
    ? p.height
    : p.id === 1118218045
      ? 13.47
      : p.height - Math.min(3.83, Math.max(1.15, Math.min(p.u1 - p.u0, p.v1 - p.v0) * 0.185));
  const base = p.low || Math.min(10.32, eave - 0.33);
  const stone =
    p.id === 1120480056 || p.id === 1118218045 || p.id === 1118218044 || p.id === 1118218047;
  const top = stone ? 'lead' : 'roof';
  extrude(mesh, 'wall', p.ring, y(base), y(eave), C.wall, { topSlot: top, topColor: C[top] });
  if (!flat && p.type === 'dome') smallDome(out, { ...p, low: eave }, d, 'roof');
  else if (!flat) slopedRoof(out, mesh, p, eave, stone ? 'wall' : 'roof');
  if (d && p.id === 1120480056)
    for (const W of courtyardWalls(p.ring)) {
      if (W.length < 2.75) continue;
      const u = W.length * 0.5;
      pane(out, W, u, 15.66, 1.36, 3.63, d);
      pane(out, W, u, 21.56, 1.3, 3.41, d);
      for (const h of [14.24, 19.78, 25.57])
        fbox(out, 'trim', W, 0.013, W.length - 0.019, y(h), y(h + 0.22), -0.013, 0.139, C.trim);
      if (d > 1)
        for (let i = 0; i < 5; i++) {
          const x = u + (i - 2) * 0.193;
          fbox(out, 'trim', W, x - 0.024, x + 0.024, y(15.68), y(16.29), 0.048, 0.076, C.trim);
        }
    }
}

function rose(out, W, u, b, R, d) {
  const sides = d > 1 ? 24 : 12;
  const p = (a, r) => W.P(u + r * Math.cos(a), y(b + r * Math.sin(a)), 0.132);
  for (let i = 0; i < sides; i++) {
    const theta = (i * Math.PI * 2) / sides,
      next = ((i + 1) * Math.PI * 2) / sides;
    tri(out, 'glass', W.P(u, y(b), 0.128), p(theta, R - 0.106), p(next, R - 0.106), C.glass);
    quad4(out, 'trim', p(theta, R - 0.11), p(theta, R), p(next, R), p(next, R - 0.11), C.trim);
    if (d > 1 && i % 2 === 0) {
      const rod = R * 0.91,
        a = p(theta - 0.035, rod),
        b0 = p(theta + 0.035, rod);
      tri(
        out,
        'trim',
        W.P(u, y(b), 0.142),
        a.map((x, i) => (i === 1 ? x : x + W.normal[i === 0 ? 0 : 1] * 0.013)),
        b0.map((x, i) => (i === 1 ? x : x + W.normal[i === 0 ? 0 : 1] * 0.013)),
        C.trim,
      );
    }
  }
}

function monument(out, d) {
  const W = wallFace(...site.front),
    width = W.length,
    mid = width * 0.496;
  if (d) {
    opening(out, W, mid, y(0.29), 3.7, 5.74, {
      head: 'round',
      glassSlot: 'door',
      glass: C.door,
      frame: C.trim,
      frameWidth: d > 1 ? 0.244 : 0,
      frameDepth: 0.143,
      sill: false,
      d: 0.092,
    });
    for (const [b, k] of [
      [6.62, 6.98],
      [12.99, 13.34],
    ])
      fbox(out, 'trim', W, width * 0.224, width * 0.778, y(b), y(k), -0.18, 0.206, C.trim);
    pane(out, W, mid, 7.52, 2.42, 2.96, d, C.glass);
    for (const x of [-4.93, 4.93]) {
      pane(out, W, mid + x, 7.41, 1.12, 2.9, d);
      pane(out, W, mid + x, 1.42, 0.95, 2.79, d);
    }
    rose(out, W, mid, 14.6, 1.37, d);
    const u = width * 0.871;
    pane(out, W, u, 8.42, 1.4, 2.31, d);
  }
  if (d > 1) {
    const stump = byId.get(1118218044);
    for (const F of courtyardWalls(stump.ring)) {
      if (F.length < 2) continue;
      fbox(out, 'trim', F, 0.03, F.length - 0.03, y(14.59), y(14.76), -0.14, 0.063, C.trim);
      const n = Math.round(F.length / 0.41);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * F.length) / n;
        fbox(out, 'trim', F, u - 0.033, u + 0.034, y(13.97), y(14.65), -0.07, 0.049, C.trim);
      }
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'wall', site.shell, site.foundation, y(11.04), C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const p of site.parts) volume(out, mesh, p, d);
  monument(out, d);
  if (d)
    for (const W of courtyardWalls(site.outline)) {
      if (W.length < 7.17) continue;
      const front = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] > 0.96;
      if (front) continue;
      const n = Math.max(1, Math.round(W.length / 5.78));
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * W.length) / n;
        pane(out, W, u, 5.14, 1.26, 3.42, d, C.glass);
        if (d > 1 && i < n - 1)
          fbox(out, 'wall', W, u + 1.82, u + 2.43, y(0.12), y(9.04), -0.03, 0.46, C.wall);
      }
    }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
