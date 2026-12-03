import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.84 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
};
const C = {
  stone: rgb('c0aa84'),
  dark: rgb('a58e6d'),
  pale: rgb('d3bd96'),
  dome: rgb('d7c4a4'),
  white: rgb('e2d5bd'),
  paving: rgb('b4a389'),
  reveal: rgb('666359'),
  wood: rgb('685641'),
  bronze: rgb('847653'),
  band: rgb('8b7460'),
};
const y = (h) => site.grade + h;
const profile = (points) => points.map(([h, r]) => [y(h), r, r]);
const xz = ([x, , z]) => [x, z];
const faces = (ring, interior = false) => {
  const r = outwardRing(ring);
  if (interior) r.reverse();
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};

function iwan(out, w, d) {
  const W = wallFace(...w.face),
    mid = W.length * 0.5,
    half = w.width * 0.5,
    top = w.top;
  const ring = pointedArch(half, w.rise, [3, 6, 12, 18][d]);
  const P = (u, h, t = 0) => W.P(u + mid, y(h), t);
  for (let i = 1; i < ring.length; i++) {
    const [a, k] = ring[i - 1],
      [b, l] = ring[i],
      ha = w.base + k,
      hb = w.base + l;
    quad4(out, 'limestone', P(a, ha), P(b, hb), P(b, top), P(a, top), C.stone);
    quad4(
      out,
      'dressed',
      P(a, ha, -0.018),
      P(a, ha, -w.depth),
      P(b, hb, -w.depth),
      P(b, hb, -0.018),
      C.pale,
    );
    if (d) {
      const dc = i % 2 ? C.pale : C.dark;
      quad4(
        out,
        'dressed',
        P(a, ha, 0.038),
        P(b, hb, 0.038),
        P(b, hb + 0.61, 0.06),
        P(a, ha + 0.61, 0.06),
        dc,
      );
      if (d >= 2) {
        const offset = -w.depth * 0.36;
        quad4(
          out,
          'dressed',
          P(a, ha - 0.18, offset + 0.24),
          P(a, ha - 0.18, offset - 0.15),
          P(b, hb - 0.18, offset - 0.15),
          P(b, hb - 0.18, offset + 0.24),
          dc,
        );
      }
    }
  }
  const shoulder = (a, b) =>
    fbox(out, 'limestone', W, a, b, y(0.14), y(top), -1.71, 0.032, C.stone);
  shoulder(0, mid - half);
  shoulder(mid + half, W.length);
  // The top closes the vault while the four courtyard mouths stay open below the arch spring.
  fbox(out, 'roof', W, 0, W.length, y(top - 0.06), y(top + 0.24), -w.depth, 0.11, C.dome, {
    bottom: false,
  });
  if (d) {
    for (const u of [mid - half - 0.28, mid + half + 0.28])
      fbox(out, 'dressed', W, u - 0.14, u + 0.14, y(0.19), y(w.base - 0.07), -0.045, 0.117, C.pale);
    if (w.name === 'qibla') {
      const back = facade(xz(W.P(0, 0, -w.depth + 0.24)), W.along);
      opening(out, back, mid, y(0.24), 2.86, 6.54, {
        head: 'pointed',
        rise: 1.83,
        glass: C.reveal,
        frame: C.pale,
        glassSlot: 'glass',
        frameSlot: 'dressed',
        frameWidth: d >= 2 ? 0.29 : 0.1,
        d: 0.065,
        sill: false,
      });
      for (const u of [mid - 4.72, mid + 4.72])
        opening(out, back, u, y(10.37), 1.58, 4.26, {
          head: 'round',
          glass: C.reveal,
          frame: C.pale,
          frameSlot: 'dressed',
          frameWidth: d >= 2 ? 0.2 : 0,
          d: 0.042,
          sill: false,
        });
    }
  }
}

function stoneDome(out, p, base, rise, r, d, small = false) {
  const n = small ? [6, 10, 18, 28][d] : [8, 16, 24, 40][d],
    k = small ? [3, 5, 8, 11][d] : [3, 6, 10, 15][d];
  const shape = Array.from({ length: k + 1 }, (_, i) => {
    const a = (i * Math.PI) / (2 * k);
    return [base + rise * Math.sin(a), i === k ? 0 : r * Math.cos(a)];
  });
  lathe(out, 'roof', p, profile(shape), n, small ? C.white : C.dome);
  if (d)
    lathe(
      out,
      'bronze',
      p,
      profile([
        [base + rise - 0.038, 0.13],
        [base + rise + 0.4, 0.15],
        [base + rise + 0.52, 0.27],
        [base + rise + 0.72, 0.12],
        [base + rise + 1.06, 0],
      ]),
      d >= 2 ? 10 : 6,
      C.bronze,
    );
}

function fountain(out, d) {
  const center = site.fountain,
    n = d >= 2 ? 12 : 8;
  lathe(
    out,
    'paving',
    center,
    profile([
      [0.07, 5.76],
      [0.22, 5.76],
      [0.28, 5.49],
      [0.49, 5.49],
    ]),
    8,
    C.paving,
    { rotation: Math.PI / 8 },
  );
  if (d >= 2)
    lathe(
      out,
      'dressed',
      center,
      profile([
        [0.47, 2.21],
        [0.74, 2.21],
        [0.8, 2.34],
        [1.13, 2.34],
        [1.15, 2.12],
        [1.0, 2.02],
        [0.91, 1.88],
      ]),
      8,
      C.pale,
      { rotation: Math.PI / 8 },
    );
  for (let i = 0; i < 8; i += d ? 1 : 2) {
    const a = ((i + 0.5) * Math.PI) / 4,
      p = [center[0] + 4.66 * Math.cos(a), center[1] + 4.66 * Math.sin(a)];
    const col = [
      [0.46, 0.38],
      [0.68, 0.35],
      [0.7, 0.248],
      [6.04, 0.198],
      [6.19, 0.34],
      [6.38, 0.39],
    ];
    lathe(
      out,
      'dressed',
      p,
      profile(d >= 2 ? col : [col[2], col[3], col.at(-1)]),
      d >= 2 ? 8 : 5,
      C.pale,
    );
  }
  const canopy = [
    [6.27, 4.86],
    [6.47, 5.26],
    [6.64, 5.28],
    [6.76, 5.13],
    [7.02, 4.49],
    [7.09, 4.42],
    [9.78, 4.39],
    [10.02, 4.56],
    [10.19, 4.55],
    [10.3, 4.32],
  ];
  lathe(
    out,
    'dressed',
    center,
    profile(d ? canopy : [canopy[0], canopy[5], canopy.at(-1)]),
    8,
    C.pale,
    { rotation: Math.PI / 8, capBottom: true },
  );
  stoneDome(out, center, 10.3, 3.21, 4.32, d, true);
  if (!d) return;
  const r = 4.42 * Math.cos(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 1) * Math.PI) / 4,
      x = Math.cos(a),
      z = Math.sin(a),
      W = facade([center[0] + r * x, center[1] + r * z], [z, -x]);
    for (const u of [-0.64, 0.64])
      opening(out, W, u, y(7.56), 0.85, 1.83, {
        head: 'round',
        glass: C.reveal,
        frame: C.white,
        frameSlot: 'dressed',
        frameWidth: d >= 2 ? 0.087 : 0,
        frameDepth: 0.132,
        d: 0.087,
        sill: false,
        mullions: d === 3 ? 1 : 0,
      });
  }
  lathe(
    out,
    'dressed',
    center,
    profile([
      [9.73, 4.46],
      [9.94, 4.55],
      [10.06, 4.55],
    ]),
    n,
    C.band,
  );
}

function mausoleum(out, d) {
  const center = site.domeCenter,
    n = [8, 12, 20, 32][d],
    val = 33.82;
  extrude(out, 'limestone', site.hall, y(25.72), y(29.12), C.stone, {
    topSlot: 'roof',
    topColor: C.dome,
  });
  lathe(
    out,
    'dressed',
    center,
    profile([
      [28.75, 11.84],
      [29.69, 11.55],
      [29.98, 11.33],
      [32.44, 10.27],
      [33.19, 9.77],
      [val, 9.82],
    ]),
    n,
    C.pale,
  );
  stoneDome(out, center, val, 13.16, 9.88, d);
  if (!d) return;
  for (let i = 0; i < (d >= 2 ? 12 : 8); i++) {
    const a = (i * Math.PI * 2) / (d >= 2 ? 12 : 8),
      x = Math.cos(a),
      z = Math.sin(a);
    const W = facade([center[0] + 10.61 * x, center[1] + 10.61 * z], [z, -x]);
    opening(out, W, 0, y(30.25), 1.18, 2.32, {
      head: 'round',
      glass: C.reveal,
      frame: C.pale,
      frameSlot: 'dressed',
      frameWidth: d >= 2 ? 0.117 : 0,
      d: 0.039,
      sill: false,
    });
  }
}

function tower(out, item, d) {
  const { center, height, scale } = item,
    n = [6, 10, 14, 22][d],
    at = (f) => f * height;
  const stairs = [
    [0, 4.14],
    [0.098, 4.12],
    [0.111, 4.28],
    [0.326, 3.55],
    [0.337, 3.36],
    [0.455, 2.82],
    [0.465, 3.01],
    [0.483, 3.86],
    [0.497, 4.03],
    [0.514, 3.92],
    [0.52, 2.42],
    [0.623, 2.41],
    [0.633, 2.83],
    [0.647, 3.21],
    [0.664, 3.29],
    [0.68, 2.12],
    [0.784, 1.87],
    [0.797, 2.27],
    [0.813, 2.51],
    [0.832, 2.4],
    [0.844, 1.26],
    [0.876, 1.3],
    [0.902, 1.38],
    [0.933, 1.08],
    [0.951, 0.41],
    [0.964, 0.18],
    [1, 0],
  ];
  const outline =
    d >= 2
      ? stairs
      : d === 1
        ? stairs.filter((_, i) => i % 2 === 0)
        : [0, 3, 5, 8, 10, 14, 15, 18, 20, 22, 26].map((i) => stairs[i]);
  lathe(
    out,
    'limestone',
    center,
    profile(outline.map(([h, r]) => [at(h), r * scale])),
    n,
    C.stone,
    { rotation: Math.PI / 8 },
  );
  if (!d) return;
  const [x, z] = center;
  for (const [f, r] of [
    [0.492, 4.07],
    [0.662, 3.31],
    [0.813, 2.53],
  ]) {
    lathe(
      out,
      'dressed',
      center,
      profile([
        [at(f - 0.006), r * scale],
        [at(f + 0.002), (r + 0.11) * scale],
        [at(f + 0.008), r * scale],
      ]),
      n,
      C.pale,
      { capTop: false, rotation: Math.PI / 8 },
    );
    if (d >= 2)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          u = Math.cos(a),
          v = Math.sin(a),
          R = (r - 0.3) * scale,
          W = facade([x + R * u, z + R * v], [v, -u]);
        const [A, B, C0, D] = [
          W.P(-0.26, y(at(f - 0.031)), -0.88),
          W.P(0.26, y(at(f - 0.031)), -0.88),
          W.P(0.43, y(at(f - 0.006)), 0.059),
          W.P(-0.43, y(at(f - 0.006)), 0.059),
        ];
        quad4(out, 'dressed', A, B, C0, D, C.dark);
      }
  }
}

function walls(out, ring, d, inside = false) {
  for (const W of faces(ring, inside)) {
    if (W.length < 2.2) continue;
    fbox(out, 'dressed', W, 0, W.length, y(0.11), y(0.69), -0.03, 0.12, C.dark);
    fbox(out, 'dressed', W, 0, W.length, y(25.69), y(26.42), -0.04, 0.3, C.pale);
    if (d && W.length > 6) {
      const n = Math.max(1, Math.round(W.length / (inside ? 5.21 : 5.41))),
        step = W.length / n;
      for (let j = 0; j < n; j++) {
        const u = step * (j + 0.5);
        const openingStyle = {
          head: d === 1 ? 'flat' : 'round',
          glass: C.reveal,
          frame: C.pale,
          frameSlot: 'dressed',
          frameWidth: 0,
          d: 0.042,
          sill: d === 3,
          frameDepth: 0.131,
          mullions: d === 3 ? 1 : 0,
        };
        for (const [b, h, w] of [
          [2.15, 3.84, 0.98],
          [9.42, 3.26, 1.12],
          [16.42, 2.92, 0.77],
          [21.62, 1.59, 0.52],
        ])
          if (d === 3 || (d === 2 && b < 20) || b === 9.42 || (b === 16.42 && !inside))
            opening(out, W, u, y(b), Math.min(w, step * 0.31), h, openingStyle);
        if (d >= 2) {
          fbox(
            out,
            'dressed',
            W,
            u - step * 0.348,
            u - step * 0.277,
            y(1.48),
            y(22.85),
            -0.07,
            0.148,
            C.pale,
          );
          if (d === 3)
            fbox(
              out,
              'dressed',
              W,
              u - step * 0.3,
              u + step * 0.3,
              y(23.02),
              y(23.2),
              -0.05,
              0.145,
              C.pale,
            );
        }
      }
    }
    if (d >= 2) {
      const n = Math.max(1, Math.round(W.length / (d === 3 ? 1.42 : 2.85)));
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * W.length) / n;
        fbox(out, 'dressed', W, u - 0.181, u + 0.181, y(26.3), y(26.65), -0.11, 0.16, C.pale);
        if (d === 3) {
          tri(
            out,
            'dressed',
            W.P(u - 0.177, y(26.64), 0.16),
            W.P(u + 0.177, y(26.64), 0.16),
            W.P(u, y(26.9), 0.16),
            C.pale,
          );
        }
      }
    }
  }
}

function gate(out, d) {
  const F = facade(site.portal.origin, site.portal.axis),
    w = 3.67,
    back = facade(xz(F.P(0, 0, -5.14)), F.along);
  const arch = pointedArch(w - 0.08, 4.71, d >= 2 ? 12 : 4);
  for (let i = 1; i < arch.length; i++) {
    const [a, h] = arch[i - 1],
      [b, k] = arch[i],
      A = y(14.2 + h),
      B = y(14.2 + k);
    quad4(
      out,
      'dressed',
      F.P(a, A, 0.078),
      F.P(b, B, 0.078),
      F.P(b, y(26.42), 0.078),
      F.P(a, y(26.42), 0.078),
      C.pale,
    );
    quad4(
      out,
      'dressed',
      F.P(a, A, 0.078),
      F.P(a, A, -1.4),
      F.P(b, B, -1.4),
      F.P(b, B, 0.078),
      C.dark,
    );
    if (d)
      for (let j = 0; j < (d === 3 ? 4 : 2); j++) {
        const v = j * 0.4;
        quad4(
          out,
          'dressed',
          F.P(a, A - v, 0.12 + v * 0.36),
          F.P(b, B - v, 0.12 + v * 0.36),
          F.P(b, B - v + 0.17, 0.148 + v * 0.36),
          F.P(a, A - v + 0.17, 0.148 + v * 0.36),
          j % 2 ? C.pale : C.dark,
        );
      }
  }
  fbox(out, 'roof', F, -w, w, y(26.32), y(26.51), -5.32, 0.13, C.dome);
  for (const u of [-w, w])
    fbox(out, 'dressed', F, u - 0.36, u + 0.36, y(0.38), y(21.8), -0.077, 0.38, C.pale);
  if (d) {
    opening(out, back, 0, y(0.46), 4.32, 7.16, {
      head: 'round',
      glass: C.wood,
      frame: C.dark,
      glassSlot: 'wood',
      frameSlot: 'dressed',
      frameWidth: 0.31,
      frameDepth: 0.161,
      mullions: d === 3 ? 2 : 0,
      sill: false,
    });
    for (let i = 0; i < 5; i++)
      fbox(
        out,
        'paving',
        F,
        -w - 0.31,
        w + 0.31,
        y(-0.1),
        y(0.04 + i * 0.108),
        -0.44,
        1.22 - i * 0.24,
        C.paving,
      );
  }
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  extrude(out, 'paving', site.body, site.foundation, y(0.092), C.paving);
  extrude(out, 'limestone', site.shell, y(0.08), y(26.42), C.stone, {
    holes: [site.courtOpening],
    topSlot: 'roof',
    topColor: C.dome,
  });
  for (const v of site.iwans) iwan(out, v, d);
  fountain(out, d);
  mausoleum(out, d);
  for (const m of site.minarets) tower(out, m, d);
  gate(out, d);
  if (d) {
    walls(out, site.shell, d);
    walls(out, site.courtOpening, d, true);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
