import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  sandstone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  doors: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
};

const { axis, front, body, porch, mausoleum, gradeGrid } = site;
const buff = rgb('c4af90'),
  pale = rgb('d0bda2'),
  rough = rgb('a99a80'),
  shade = rgb('998b75'),
  slate = rgb('69717a');
const lead = rgb('7e858b'),
  clock = rgb('313e45'),
  hands = rgb('c3b59a'),
  iron = rgb('4b4b42'),
  wood = rgb('8e6749'),
  darkGlass = rgb('44525b');
const tau = Math.PI * 2;
const tint = (a, s) => a.map((v) => v * s),
  mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j) =>
  0.58 * Math.sin(i * 7.259 + j * 3.647) + 0.42 * Math.cos(i * 10.303 - j * 8.378);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const box = (out, slot, u0, u1, v0, v1, y0, y1, color) =>
  extrude(
    out,
    slot,
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ].map(XZ),
    y0,
    y1,
    color,
    { bottom: false },
  );
function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function rings(
  out,
  slot,
  cx,
  cz,
  rows,
  n,
  color,
  { half = false, phase = 0, fluted = false, square = false } = {},
) {
  const loops = rows.map(([y, rx, rz], j) =>
    Array.from({ length: half ? n + 1 : n }, (_, i) => {
      const a = (half ? (Math.PI * i) / n - Math.PI / 2 : (tau * i) / n - Math.PI / 2) + phase;
      const rib = fluted && j > 1 && j < rows.length - 2 ? 1 - 0.06 * (i % 2) : 1;
      const x = Math.cos(a),
        z = Math.sin(a);
      const rounded = square ? Math.pow(Math.pow(x, 6) + Math.pow(z, 6), -1 / 6) : 1;
      return W(cx + rx * x * rib * rounded, y, cz + rz * z * rib * rounded);
    }).reverse(),
  );
  for (let k = 1; k < loops.length; k++) {
    const lower = loops[k - 1],
      upper = loops[k];
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      quad4(
        out,
        slot,
        lower[i],
        lower[j],
        upper[j],
        upper[i],
        tint(color, 0.98 + 0.055 * noise(i, k)),
      );
    }
  }
  fan(out, slot, loops.at(-1), tint(color, 1.035));
  fan(out, slot, loops[0].toReversed(), tint(color, 0.945));
}

function column(out, u, v, base, top, r, level) {
  const h = top - base,
    n = [5, 8, 14, 28][level];
  const profile =
    level === 0
      ? [
          [0, 1.17],
          [0.88, 0.76],
          [1, 1.19],
        ]
      : level === 1
        ? [
            [0, 1.38],
            [0.036, 1.15],
            [0.081, 1.0],
            [0.8, 0.82],
            [0.905, 0.92],
            [0.96, 1.21],
            [1, 1.34],
          ]
        : [
            [0, 1.38],
            [0.024, 1.38],
            [0.031, 1.15],
            [0.068, 1.11],
            [0.081, 1.0],
            [0.2, 0.97],
            [0.8, 0.82],
            [0.87, 0.814],
            [0.905, 0.92],
            [0.957, 1.21],
            [1, 1.34],
          ];
  rings(
    out,
    'carved',
    u,
    v,
    profile.map(([t, q]) => [base + h * t, r * q, r * q]),
    n,
    tint(buff, 1.024),
    { fluted: level > 1 },
  );
  if (level < 2) return;
  const nLeaves = level === 2 ? 6 : 12;
  for (let i = 0; i < nLeaves; i++) {
    const a = (i * tau) / nLeaves,
      b = a + 0.19;
    const P = (angle, radius, y) =>
      W(u + radius * Math.cos(angle), y, v + radius * Math.sin(angle));
    tri(
      out,
      'carved',
      P(a - 0.16, r * 0.94, base + h * 0.905),
      P(b, r * 0.95, base + h * 0.909),
      P(a, r * 1.25, base + h * 0.961),
      tint(pale, 0.947 + 0.078 * noise(i, u)),
    );
    if (level === 3)
      tri(
        out,
        'carved',
        P(a, r * 1.25, base + h * 0.961),
        P(a + 0.17, r, base + h * 0.938),
        P(a + 0.11, r * 1.27, base + h * 0.975),
        pale,
      );
  }
}

function nave(out, level) {
  const { rear, shoulder, north, south } = body;
  box(out, 'sandstone', rear, shoulder, north, south, -1.48, 3.1, rough);
  box(out, 'ashlar', rear, shoulder, north, south, 3.082, 11.78, buff);
  box(out, 'carved', rear - 0.15, shoulder + 0.08, north - 0.15, south + 0.15, 11.7, 12.27, pale);
  const z = (north + south) * 0.5;
  const a = W(rear - 0.17, 12.23, north - 0.17),
    b = W(shoulder + 0.22, 12.4, north - 0.17),
    c = W(shoulder + 0.22, 12.4, south + 0.17),
    d = W(rear - 0.17, 12.23, south + 0.17);
  const e = W(rear + 0.72, 15.32, z),
    f = W(shoulder - 0.72, 15.19, z);
  quad4(out, 'slate', a, e, f, b, slate);
  quad4(out, 'slate', c, f, e, d, tint(slate, 0.93));
  tri(out, 'slate', a, d, e, tint(slate, 0.91));
  tri(out, 'slate', b, f, c, tint(slate, 1.025));
  if (level > 1) {
    const n = level === 2 ? 22 : 40;
    for (let i = 1; i < n; i++) {
      const t = i / n,
        x = mix(rear + 0.62, shoulder - 0.68, t);
      for (const side of [-1, 1]) {
        const v = z + (side * (south - north)) / 2;
        const y = 12.36 + 0.07 * noise(i, 22);
        const points = [
          W(x - 0.022, y, v),
          W(x + 0.022, y, v),
          W(x + 0.021, 15.36, z),
          W(x - 0.021, 15.36, z),
        ];
        if (side < 0) points.reverse();
        quad4(out, 'slate', ...points, tint(slate, 0.84 + 0.096 * noise(i, 17)));
      }
    }
  }
  for (const v of [north, south]) {
    const f =
      v === north
        ? wallFace(XZ([shoulder, v]), XZ([rear, v]))
        : wallFace(XZ([rear, v]), XZ([shoulder, v]));
    const n = 5;
    for (let i = 0; i < n; i++) {
      const m = ((i + 0.55) * f.length) / n;
      opening(out, f, m, 4.36, 1.66, 4.22, {
        head: 'flat',
        d: 0.028,
        glassSlot: 'inset',
        glass: tint(darkGlass, 0.97 + 0.08 * noise(i, v)),
        frameSlot: 'carved',
        frame: pale,
        frameWidth: level < 2 ? 0 : 0.17,
        frameDepth: 0.19,
        sill: level > 1,
        mullions: level > 1 ? 1 : 0,
        transoms: level > 1 ? 1 : 0,
      });
      if (level === 0) continue;
      const u = mix(rear, shoulder, (i + 0.05) / n);
      const pos = v === north ? shoulder - u : u - rear;
      fbox(
        out,
        'carved',
        f,
        pos - 0.29,
        pos + 0.29,
        3.06,
        11.67,
        -0.018,
        0.213,
        tint(pale, 0.976 + 0.049 * noise(i, v)),
      );
      if (level > 1) {
        fbox(out, 'carved', f, pos - 0.38, pos + 0.38, 10.74, 11.75, 0.083, 0.36, buff);
        fbox(out, 'carved', f, m - 1.06, m + 1.06, 8.6, 8.78, 0.064, 0.31, pale);
        for (const s of [-1, 1])
          fbox(
            out,
            'carved',
            f,
            m + s * 0.93 - 0.13,
            m + s * 0.93 + 0.13,
            8.45,
            8.69,
            0.081,
            0.31,
            pale,
          );
      }
    }
  }
}

function portico(out, level) {
  const { u, v, rx, rz, floor } = porch;
  const n = [8, 13, 22, 34][level];
  const steps = level === 0 ? 2 : 5;
  for (let i = 0; i < steps; i++) {
    // The lowest step reaches the nave's foundation, so sloping ground never opens a gap below it.
    const y = i ? mix(floor - 1.11, floor, i / steps) : -1.48,
      top = mix(floor - 1.11, floor, (i + 1) / steps);
    const k = 1 - (0.096 * i) / (steps - 1);
    rings(
      out,
      'sandstone',
      u,
      v,
      [
        [y, rx * k, rz * k],
        [top, rx * k, rz * k],
      ],
      n,
      tint(rough, 1.04 + 0.05 * noise(i, 5)),
      { half: true },
    );
  }
  const frame = [-1.225, -0.74, -0.25, 0.25, 0.74, 1.225];
  for (const a of frame) {
    const x = u + rx * 0.83 * Math.cos(a),
      z = v + rz * 0.83 * Math.sin(a);
    column(out, x, z, floor, 12.55, 0.425, level);
  }
  rings(
    out,
    'ashlar',
    u - 0.1,
    v,
    [
      [3.09, 3.51, 5.79],
      [12.58, 3.51, 5.79],
    ],
    n,
    buff,
    { half: true },
  );
  for (const [a, i] of [-0.7, 0, 0.7].map((a, i) => [a, i])) {
    const inset = facade(
      XZ([u - 0.1 + 3.53 * Math.cos(a), v + 5.81 * Math.sin(a)]),
      XZ([Math.sin(a), -Math.cos(a)]),
    );
    opening(out, inset, 0, floor + 0.028, i === 1 ? 2.3 : 1.32, i === 1 ? 4.33 : 3.82, {
      head: 'flat',
      d: 0.029,
      glassSlot: 'doors',
      glass: tint(wood, 0.92 + 0.086 * i),
      frameSlot: 'carved',
      frame: pale,
      frameWidth: level < 2 ? 0 : 0.215,
      frameDepth: 0.25,
      sill: false,
      mullions: level > 1 && i === 1 ? 1 : 0,
    });
    if (level > 0)
      opening(out, inset, 0, 7.9, i === 1 ? 1.49 : 1.15, 1.83, {
        head: 'flat',
        d: 0.022,
        glassSlot: 'inset',
        glass: darkGlass,
        frameSlot: 'carved',
        frame: pale,
        frameWidth: level > 1 ? 0.127 : 0,
        frameDepth: 0.15,
        sill: false,
      });
  }
  rings(
    out,
    'carved',
    u,
    v,
    [
      [12.49, rx * 0.94, rz * 0.94],
      [12.75, rx * 0.985, rz * 0.985],
      [13.42, rx, rz],
      [13.63, rx * 1.035, rz * 1.031],
    ],
    n,
    pale,
    { half: true },
  );
  rings(
    out,
    'lead',
    u,
    v,
    [
      [13.59, rx * 1.032, rz * 1.03],
      [13.79, rx * 0.93, rz * 0.935],
      [14.56, 4.66, 4.59],
    ],
    n,
    lead,
    { half: true },
  );
  if (level > 1) {
    const num = level === 2 ? 25 : 38;
    for (let i = 0; i < num; i++) {
      const a = -Math.PI * 0.5 + ((i + 0.48) * Math.PI) / num;
      const x = u + rx * 0.986 * Math.cos(a),
        z = v + rz * 0.991 * Math.sin(a);
      const f = facade(XZ([x, z]), XZ([Math.sin(a), -Math.cos(a)]));
      fbox(out, 'carved', f, -0.071, 0.071, 13.18, 13.33, 0.007, 0.13, tint(buff, 0.967));
    }
  }
}

function radialFace(u, v, angle, r) {
  return facade(
    XZ([u + r * Math.cos(angle), v + r * Math.sin(angle)]),
    XZ([Math.sin(angle), -Math.cos(angle)]),
  );
}
function disk(out, slot, f, y, r, d, level, color) {
  const n = [5, 8, 18, 24][level];
  const points = Array.from({ length: n }, (_, i) => {
    const a = (tau * i) / n;
    return f.P(r * Math.cos(a), y + r * Math.sin(a), d);
  });
  fan(out, slot, points, color);
}
function tower(out, level) {
  const u = porch.u + 0.12,
    v = porch.v,
    n = [8, 14, 24, 36][level];
  const rows =
    level === 0
      ? [
          [13.98, 4.65],
          [17.86, 3.99],
          [18.81, 3.22],
        ]
      : [
          [13.97, 4.63],
          [14.46, 4.63],
          [14.65, 4.49],
          [15.55, 4.49],
          [15.64, 4.56],
          [15.95, 4.56],
          [16.13, 4.23],
          [17.54, 4.23],
          [17.84, 4.41],
          [18.14, 4.36],
          [18.58, 3.63],
          [18.79, 3.51],
        ];
  rings(
    out,
    'ashlar',
    u,
    v,
    rows.map(([y, r]) => [y, r, r]),
    n,
    tint(shade, 1.06),
  );
  const octagon =
    level === 0
      ? [
          [18.63, 3.37],
          [25.99, 3.55],
        ]
      : [
          [18.63, 3.37],
          [19.02, 3.38],
          [25.73, 3.36],
          [25.94, 3.61],
          [26.2, 3.49],
        ];
  const cornice =
    level === 0
      ? [
          [25.86, 3.55],
          [26.72, 3.73],
        ]
      : [
          [25.59, 3.55],
          [25.88, 3.76],
          [26.26, 3.82],
          [26.53, 3.69],
          [26.71, 3.72],
        ];
  rings(
    out,
    'ashlar',
    u,
    v,
    octagon.map(([y, r]) => [y, r, r]),
    8,
    tint(buff, 1.016),
    { phase: Math.PI / 8 },
  );
  rings(
    out,
    'carved',
    u,
    v,
    cornice.map(([y, r]) => [y, r, r]),
    n,
    shade,
  );
  const dome =
    level === 0
      ? [
          [26.61, 3.64],
          [28.16, 2.79],
          [29.96, 0.47],
        ]
      : [
          [26.62, 3.58],
          [27.18, 3.54],
          [28.04, 3.28],
          [28.92, 2.63],
          [29.63, 1.55],
          [30.13, 0.48],
          [30.29, 0.3],
        ];
  rings(
    out,
    'lead',
    u,
    v,
    dome.map(([y, r]) => [y, r, r]),
    n,
    lead,
  );
  if (level > 1) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * tau) / 8 + Math.PI / 8;
      const point = (y, r, offset) =>
        W(
          u + (r + 0.039) * Math.cos(angle + offset),
          y,
          v + (r + 0.039) * Math.sin(angle + offset),
        );
      for (let k = 0; k + 1 < dome.length; k++) {
        const [y, r] = dome[k],
          [h, s] = dome[k + 1];
        const b = 0.047 / r,
          c = 0.047 / s;
        quad4(
          out,
          'lead',
          point(y, r, b),
          point(y, r, -b),
          point(h, s, -c),
          point(h, s, c),
          tint(lead, 1.21),
        );
      }
    }
  }
  rings(
    out,
    'inset',
    u,
    v,
    [
      [30.13, 0.28, 0.28],
      [30.42, 0.23, 0.23],
      [30.64, 0.1, 0.1],
      [30.9, 0.12, 0.12],
      [32.37, 0.013, 0.013],
    ],
    level === 0 ? 5 : 9,
    tint(hands, 1.16),
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      f = radialFace(u, v, a, 4.198),
      y = 16.94;
    disk(out, 'carved', f, y, 0.91, 0.073, level, pale);
    disk(out, 'inset', f, y, 0.76, 0.096, level, clock);
    if (level > 1) {
      for (let j = 0; j < 12; j++) {
        const a = (j * tau) / 12,
          x = 0.64 * Math.sin(a),
          h = y + 0.64 * Math.cos(a);
        fbox(
          out,
          'inset',
          f,
          x - 0.019,
          x + 0.019,
          h - 0.031,
          h + 0.031,
          0.103,
          0.131,
          tint(hands, 1.05),
        );
      }
      tri(
        out,
        'inset',
        f.P(-0.043, y - 0.01, 0.135),
        f.P(0.045, y - 0.046, 0.135),
        f.P(0.481, y + 0.208, 0.135),
        hands,
      );
      tri(
        out,
        'inset',
        f.P(-0.018, y - 0.042, 0.14),
        f.P(0.046, y + 0.048, 0.14),
        f.P(-0.212, y + 0.318, 0.14),
        hands,
      );
    }
    if (level > 0) {
      const o = radialFace(u, v, a + Math.PI / 4, 4.23);
      disk(out, 'carved', o, 16.95, 0.54, 0.068, level, buff);
      disk(out, 'inset', o, 16.95, 0.44, 0.085, level, tint(iron, 0.88));
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      b = a + Math.PI / 8,
      f = radialFace(u, v, a, 3.14);
    if (level > 0) {
      opening(out, f, 0, 19.43, 1.07, 5.75, {
        head: 'flat',
        d: 0.076,
        glassSlot: 'inset',
        glass: tint(iron, 0.83),
        frameSlot: 'carved',
        frame: shade,
        frameWidth: level > 1 ? 0.155 : 0,
        frameDepth: 0.17,
        sill: false,
      });
      if (level > 1)
        for (let k = 0; k < 5; k++) {
          const h = 20.05 + k * 0.99;
          disk(out, 'inset', f, h, 0.25, 0.101, level, tint(hands, 0.78 + 0.1 * noise(i, k)));
          disk(out, 'inset', f, h, 0.165, 0.121, level, tint(iron, 0.9));
        }
    }
    column(out, u + 3.31 * Math.cos(b), v + 3.31 * Math.sin(b), 18.9, 25.84, 0.265, level);
  }
}

function tomb(out, level) {
  const { u0, u1, v0, v1 } = mausoleum;
  const uc = (u0 + u1) * 0.5,
    vc = (v0 + v1) * 0.5,
    ground = grade(uc, vc),
    h = ground + 5.45;
  box(out, 'sandstone', u0, u1, v0, v1, ground - 0.41, ground + 0.64, rough);
  box(out, 'ashlar', u0 + 0.08, u1 - 0.08, v0 + 0.08, v1 - 0.08, ground + 0.61, h, buff);
  box(out, 'carved', u0 - 0.08, u1 + 0.08, v0 - 0.08, v1 + 0.08, h - 0.27, h + 0.41, pale);
  const a = (u1 - u0) * 0.5,
    b = (v1 - v0) * 0.5,
    n = level === 0 ? 8 : level === 1 ? 8 : 24;
  const cap = [
    [h + 0.37, a + 0.05, b + 0.05],
    [h + 1.42, a * 0.79, b * 0.81],
    [h + 2.31, a * 0.45, b * 0.47],
    [h + 2.55, a * 0.21, b * 0.21],
  ];
  rings(out, 'lead', uc, vc, cap, n, lead, { phase: Math.PI / 4, square: true });
  for (const [a, b] of [
    [
      [u0 + 0.05, v1],
      [u1 - 0.05, v1],
    ],
    [
      [u1, v1 - 0.05],
      [u1, v0 + 0.05],
    ],
    [
      [u0, v0 + 0.05],
      [u0, v1 - 0.05],
    ],
  ]) {
    const f = wallFace(XZ(a), XZ(b)),
      x = f.length * 0.5;
    opening(out, f, x, ground + 0.85, Math.min(2.48, f.length * 0.57), 3.52, {
      head: 'round',
      d: 0.1,
      glassSlot: 'carved',
      glass: tint(shade, 1.035),
      frameSlot: 'carved',
      frame: pale,
      frameWidth: level < 2 ? 0 : 0.19,
      frameDepth: 0.18,
      sill: false,
    });
    if (level === 0) continue;
    for (const c of [0.24, f.length - 0.25])
      fbox(out, 'carved', f, c - 0.205, c + 0.205, ground + 0.66, h - 0.27, 0.05, 0.34, pale);
    if (level > 1) {
      const centerY = ground + 3.05;
      for (let i = 1; i <= 13; i++) {
        const a = (i * Math.PI) / 14;
        tri(
          out,
          'carved',
          f.P(x - 0.06, centerY, 0.121),
          f.P(x + 0.07, centerY, 0.121),
          f.P(x + 1.04 * Math.cos(a), centerY + 1.04 * Math.sin(a), 0.144),
          tint(pale, 0.96 + 0.071 * noise(i, 6)),
        );
      }
      const n = Math.floor(f.length / 0.36);
      for (let i = 1; i < n; i++) {
        const x = (i * f.length) / n;
        fbox(
          out,
          'carved',
          f,
          x - 0.078,
          x + 0.078,
          h - 0.22,
          h - 0.118,
          0.104,
          0.26,
          tint(buff, 0.967),
        );
      }
    }
  }
  if (level > 1) {
    rings(
      out,
      'carved',
      uc,
      v1 + 0.26,
      [
        [ground + 0.04, 0.49, 0.49],
        [ground + 0.16, 0.49, 0.49],
        [ground + 0.23, 0.39, 0.39],
        [ground + 1.57, 0.36, 0.36],
        [ground + 1.65, 0.43, 0.43],
      ],
      10,
      tint(rough, 0.88),
    );
    rings(
      out,
      'carved',
      uc,
      v1 + 0.26,
      [
        [ground + 1.6, 0.29, 0.29],
        [ground + 1.75, 0.37, 0.37],
        [ground + 2.13, 0.48, 0.48],
        [ground + 2.31, 0.33, 0.33],
        [ground + 2.42, 0.17, 0.17],
      ],
      10,
      tint(shade, 1.08),
    );
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  nave(out, level);
  portico(out, level);
  tower(out, level);
  tomb(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
