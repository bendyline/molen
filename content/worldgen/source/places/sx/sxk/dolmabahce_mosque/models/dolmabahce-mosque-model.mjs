import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.88 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.77 },
  brass: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.68 },
};
const C = {
  wall: rgb('c8c2af'),
  trim: rgb('ded4bd'),
  sill: rgb('b9b09d'),
  lead: rgb('777b76'),
  glass: rgb('535754'),
  grille: rgb('817f71'),
  brass: rgb('a78d50'),
  door: rgb('477976'),
};
const y = (h) => site.grade + h;
const profile = (entries) => entries.map(([h, r]) => [y(h), r, r]);
const faces = (ring) => outwardRing(ring).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));

function dressedWall(out, W, height, d, low = false) {
  if (W.length < 3.6) return;
  const bays = Math.max(1, Math.round(W.length / (low ? 3.17 : 4.65)));
  const step = W.length / bays;
  for (let i = 0; i < bays; i++) {
    const u = step * (i + 0.5),
      door = low && W.length > 12 && i === Math.floor(bays / 2) && W.normal[1] < -0.65;
    opening(out, W, u, y(door ? 0.57 : 1.5), Math.min(step * 0.58, 1.61), door ? 3.42 : 2.59, {
      head: low ? 'round' : 'flat',
      glass: door ? C.door : C.glass,
      frame: C.trim,
      d: 0.051,
      frameWidth: d >= 2 ? 0.126 : 0,
      frameDepth: 0.148,
      mullions: d >= 2 ? 1 : 0,
      transoms: d === 3 ? 2 : 0,
      mullionColor: C.grille,
    });
    opening(out, W, u, y(low ? 5.42 : 6.33), Math.min(step * 0.55, 1.57), low ? 3.15 : 3.36, {
      head: low && W.length < 12 ? 'flat' : 'round',
      glass: C.glass,
      frame: C.trim,
      d: 0.057,
      frameWidth: d >= 2 ? 0.145 : 0,
      frameDepth: 0.169,
      mullions: d >= 2 ? 1 : 0,
      transoms: d === 3 ? 2 : 0,
      mullionColor: C.grille,
    });
    if (d >= 2) {
      const left = (i + 0.95) * step;
      fbox(
        out,
        'trim',
        W,
        left - 0.236,
        left + 0.236,
        y(4.7),
        y(height - 0.45),
        -0.015,
        0.143,
        C.sill,
      );
      fbox(
        out,
        'trim',
        W,
        left - 0.294,
        left + 0.294,
        y(height - 0.83),
        y(height - 0.42),
        0.005,
        0.224,
        C.trim,
      );
    }
  }
}

function greatArch(out, W, d) {
  const u = W.length * 0.5,
    spring = 11.84,
    width = W.length * 0.424,
    rise = 8.6,
    depth = 3.23;
  const n = [6, 12, 20, 28][d],
    j = d >= 2 ? 4 : 2;
  const P = (a, r, z = 0) =>
    W.P(u + Math.cos(a) * width * r, y(spring + Math.sin(a) * rise * r), z);
  for (let k = 0; k < n; k++) {
    const a = (k * Math.PI) / n,
      b = ((k + 1) * Math.PI) / n;
    // Solid spandrels are built around recessed glazing and continue into the roof.
    if (d) {
      quad4(
        out,
        'trim',
        P(a, 0.865, 0.16),
        P(a, 1, 0.09),
        P(b, 1, 0.09),
        P(b, 0.865, 0.16),
        C.trim,
      );
      tri(out, 'wall', P(a, 0, -0.17), P(a, 0.365, -0.17), P(b, 0.365, -0.17), C.wall);
      const clear = (b - a) * (d >= 2 ? 0.11 : 0.055);
      quad4(
        out,
        'glass',
        P(a + clear, 0.404, -0.19),
        P(a + clear, 0.793, -0.19),
        P(b - clear, 0.793, -0.19),
        P(b - clear, 0.404, -0.19),
        C.glass,
      );
      quad4(
        out,
        'trim',
        P(a, 0.793, -0.02),
        P(a, 0.864, 0.15),
        P(b, 0.864, 0.15),
        P(b, 0.793, -0.02),
        C.sill,
      );
      quad4(
        out,
        'trim',
        P(a, 0.36, -0.015),
        P(a, 0.405, -0.015),
        P(b, 0.405, -0.015),
        P(b, 0.36, -0.015),
        C.trim,
      );
      quad4(
        out,
        'wall',
        P(a, 0.402, -0.11),
        P(a, 0.794, -0.11),
        P(a + clear, 0.794, -0.11),
        P(a + clear, 0.402, -0.11),
        C.trim,
      );
      quad4(
        out,
        'wall',
        P(b - clear, 0.402, -0.11),
        P(b - clear, 0.794, -0.11),
        P(b, 0.794, -0.11),
        P(b, 0.402, -0.11),
        C.trim,
      );
    } else {
      tri(out, 'wall', W.P(u, y(spring), -0.02), P(a, 1), P(b, 1), C.wall);
    }
    for (let s = 0; s < j; s++) {
      const front = 0.09 - ((depth + 0.09) * s) / j,
        back = 0.09 - ((depth + 0.09) * (s + 1)) / j;
      quad4(out, 'lead', P(a, 1, front), P(a, 1, back), P(b, 1, back), P(b, 1, front), C.lead);
    }
    if (d >= 2) {
      const a0 = a + 0.055 * (b - a);
      quad4(
        out,
        'trim',
        P(a, 0.997, 0.093),
        P(a0, 0.997, 0.093),
        P(a0, 1.02, 0.107),
        P(a, 1.02, 0.107),
        C.trim,
      );
    }
  }
  if (d) {
    fbox(
      out,
      'trim',
      W,
      u - width - 0.32,
      u + width + 0.32,
      y(spring - 0.145),
      y(spring + 0.1),
      -0.19,
      0.29,
      C.trim,
    );
    for (const u0 of [u - width - 0.21, u + width - 0.21])
      fbox(out, 'trim', W, u0, u0 + 0.46, y(9.89), y(spring + 0.11), -0.08, 0.3, C.trim);
  }
}

function dome(out, d) {
  const shaft = site.center,
    skirt = 20.02,
    start = 21.07,
    rise = site.domeTop - start;
  const n = [12, 20, 32, 48][d],
    layers = [4, 7, 11, 16][d];
  lathe(
    out,
    'trim',
    shaft,
    profile([
      [skirt - 1.4, 8.67],
      [skirt - 0.26, 8.5],
      [skirt, 8.85],
      [start - 0.4, 8.92],
      [start, 8.58],
    ]),
    n,
    C.trim,
  );
  const contours = Array.from({ length: layers + 1 }, (_, i) => {
    const a = (i * Math.PI) / (2 * layers);
    return [start + rise * Math.sin(a), i === layers ? 0 : 8.57 * Math.cos(a)];
  });
  lathe(out, 'lead', shaft, profile(contours), n, C.lead);
  lathe(
    out,
    'brass',
    shaft,
    profile([
      [28, 0.19],
      [28.21, 0.186],
      [28.22, 0.087],
      [28.68, 0.087],
      [28.9, 0.176],
      [29.06, 0.13],
      [29.1, 0.061],
      [29.69, 0],
    ]),
    d >= 2 ? 10 : 6,
    C.brass,
  );
}

function minaret(out, item, d) {
  const radius = [6, 10, 16, 22][d],
    eave = 10.35;
  extrude(out, 'wall', item.base, site.foundation, y(eave), C.wall);
  if (d)
    ribbon(out, 'trim', item.base, y(eave - 0.48), y(eave - 0.19), C.trim, {
      inset: 0,
      offset: 0.123,
    });
  const shaft = [
    [eave - 0.6, 1.44],
    [eave, 1.51],
    [eave + 0.26, 1.51],
    [eave + 0.28, 1.33],
    [eave + 2.39, 1.1],
    [38.08, 0.995],
    [38.18, 1.13],
    [38.48, 1.2],
    [38.61, 1.45],
    [38.88, 1.66],
    [39.25, 1.72],
    [39.36, 1.78],
    [40.11, 1.78],
    [40.19, 1.69],
    [40.21, 0.83],
    [43.15, 0.79],
    [43.5, 0.86],
  ];
  const simplified = [shaft[0], shaft[5], shaft[9], shaft[12], shaft[14], shaft.at(-1)];
  lathe(out, 'wall', item.center, profile(d ? shaft : simplified), radius, C.wall);
  lathe(
    out,
    'lead',
    item.center,
    profile([
      [43.48, 0.87],
      [43.83, 0.871],
      [46.29, 0.75],
      [51.86, 0.35],
      [54.19, 0.084],
      [54.58, 0.051],
    ]),
    radius,
    C.lead,
    { capTop: true },
  );
  lathe(
    out,
    'brass',
    item.center,
    profile([
      [54.5, 0.055],
      [54.61, 0.15],
      [54.77, 0.13],
      [54.86, 0.061],
      [item.height, 0],
    ]),
    d >= 2 ? 8 : 5,
    C.brass,
  );
  if (d >= 2) {
    const [x, z] = item.center;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        b = ((i + 1) * Math.PI) / 8;
      const p = [x + 1.71 * Math.cos(a), z + 1.71 * Math.sin(a)],
        q = [x + 1.71 * Math.cos(b), z + 1.71 * Math.sin(b)];
      const W = wallFace(q, p);
      fbox(out, 'trim', W, 0.14, W.length - 0.14, y(39.5), y(39.97), 0.03, 0.064, C.sill);
    }
  }
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh),
    pavilion = 9.65;
  extrude(out, 'wall', site.outline, site.foundation, y(pavilion), C.wall, {
    topSlot: 'lead',
    topColor: C.lead,
  });
  extrude(out, 'wall', site.hallCorners, y(pavilion - 0.017), y(11.87), C.wall);
  // The low imperial pavilion touches the rectangular prayer hall on the fourth side.
  const hall = faces(site.hallCorners);
  for (const W of hall) {
    greatArch(out, W, d);
    if (d) {
      const end = W.length - 0.73;
      for (const u0 of [0.36, end])
        fbox(out, 'trim', W, u0 - 0.2, u0 + 0.21, y(0.79), y(12.08), -0.1, 0.32, C.trim);
    }
  }
  const center = site.center;
  lathe(
    out,
    'wall',
    center,
    profile([
      [11.1, 10.72],
      [19.65, 9.05],
      [20.06, 8.72],
    ]),
    [10, 16, 24, 28][d],
    C.wall,
    { capTop: true },
  );
  dome(out, d);
  for (const min of site.minarets) minaret(out, min, d);
  if (!d) return;
  ribbon(out, 'trim', site.outline, y(0.38), y(0.72), C.sill, { inset: 0, offset: 0.14 });
  ribbon(out, 'trim', site.outline, y(pavilion - 0.61), y(pavilion - 0.27), C.trim, {
    inset: 0,
    offset: 0.16,
  });
  const exteriorMainEdges = [3, 4, 5, 6].map((i) => [site.outline[i], site.outline[i + 1]]);
  for (const W of faces(site.outline)) {
    const mainSide = exteriorMainEdges.some(
      (pair) =>
        pair.includes(W.origin) &&
        Math.abs(Math.hypot(pair[0][0] - pair[1][0], pair[0][1] - pair[1][1]) - W.length) < 1e-5,
    );
    dressedWall(out, W, pavilion, d, !mainSide);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
