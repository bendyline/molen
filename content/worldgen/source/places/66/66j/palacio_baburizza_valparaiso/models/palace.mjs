import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  tower,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../native-map.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.74, metallic: 0.32 },
  slate: { slot: 'trim', graph: 'slate', roughness: 0.91 },
  oak: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.83 },
  tiles: { slot: 'trim', graph: 'tile_glazed', roughness: 0.83 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
};

const tone = Object.fromEntries(
  Object.entries({
    stucco: 'ece8db',
    shade: 'd4d1bf',
    base: '788b9a',
    copper: '699084',
    seam: '487365',
    ink: '344338',
    windows: '4d6a69',
    sage: '788779',
    red: '936557',
    yellow: 'c1a371',
    wood: '63584a',
    baluster: 'd9d9cd',
    tileWhite: 'e8e5d4',
  }).map(([k, v]) => [k, rgb(v)]),
);

const run = fit.roofLocal[1].map((v, i) => v - fit.roofLocal[0][i]);
const axis = run.map((v) => v / Math.hypot(...run)),
  toward = [-axis[1], axis[0]];
export const mapPoint = (u, v) => [
  axis[0] * u + toward[0] * v * 0.76,
  axis[1] * u + toward[1] * v * 0.76,
];
const p = mapPoint;
export const northwestFooting = [
  [-22.4, 3.13],
  [-17.2, 3.13],
  [-17.2, 2.42],
  [-7.2, 2.42],
  [-7.2, 7.1],
  [-22.4, 7.1],
].map(([u, v]) => p(u, v));
export const northwestGroundCap = 0.82;
const point = (u, y, v) => {
  const [x, z] = p(u, v);
  return [x, y, z];
};
const mainNorth = facade(
  p(0, 3.95),
  axis.map((v) => -v),
);
const mainSouth = facade(p(0, 25.98), axis);
const sideWest = facade(p(-22, 0), toward);
const forePavilion = facade(
  p(-12.3, 3.3),
  axis.map((v) => -v),
);
const bg = (u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];

function rangeBody(out, u0, u1, v0, v1, eave) {
  const shell = withFootprintCaps(out);
  const trace = bg(u0, u1, v0, v1);
  extrude(shell, 'base', trace, -9.66, 1.24, tone.base);
  extrude(shell, 'wall', trace, 1.24, eave, tone.stucco);
}

function curvedEaves(out, F, u0, u1, depth, yAt, lod) {
  const divisions = [3, 7, 11, 19][lod];
  for (let i = 0; i < divisions; i++) {
    const a = u0 + ((u1 - u0) * i) / divisions,
      b = u0 + ((u1 - u0) * (i + 1)) / divisions;
    const ay = yAt(a),
      by = yAt(b);
    quad4(
      out,
      'copper',
      F.P(a, ay, depth),
      F.P(b, by, depth),
      F.P(b, by + 0.56, 0),
      F.P(a, ay + 0.56, 0),
      tone.copper,
    );
    quad4(
      out,
      'oak',
      F.P(b, by - 0.2, depth),
      F.P(a, ay - 0.2, depth),
      F.P(a, ay - 0.2, 0),
      F.P(b, by - 0.2, 0),
      tone.ink,
    );
    beamPath(out, 'oak', [F.P(a, ay - 0.1, depth), F.P(b, by - 0.1, depth)], 0.16, 0.19, tone.ink);
    if (lod > 1 && i % 2 === 0) {
      beamPath(
        out,
        'oak',
        [F.P(a, ay - 0.225, 0.11), F.P(a, ay - 0.225, depth - 0.14)],
        0.09,
        0.077,
        tone.yellow,
      );
    }
  }
}

function mansionRoof(out, lod) {
  const u0 = -22.36,
    u1 = 5.58;
  const profile = [
    [3.34, 8.7],
    [4.5, 9.2],
    [6.76, 11.8],
    [8.11, 12.86],
    [11.84, 14.03],
  ];
  for (const side of [-1, 1]) {
    const strips = profile.map(([v, y]) => [11.84 + (11.84 - v) * side, y]);
    for (let i = 0; i + 1 < strips.length; i++) {
      const [[v0, y0], [v1, y1]] = strips.slice(i, i + 2);
      const vertices = [point(u0, y0, v0), point(u1, y0, v0), point(u1, y1, v1), point(u0, y1, v1)];
      quad4(out, 'copper', ...(side === 1 ? vertices : vertices.toReversed()), tone.copper);
      if (lod > 1) {
        const divisions = lod === 2 ? 21 : 47;
        for (let j = 1; j < divisions; j++) {
          const u = u0 + ((u1 - u0) * j) / divisions;
          beamPath(
            out,
            'copper',
            [point(u, y0 + 0.017, v0), point(u, y1 + 0.017, v1)],
            0.034,
            0.047,
            tone.seam,
          );
        }
      }
    }
  }
  const cross = [
    ...profile,
    ...profile
      .slice(0, -1)
      .toReversed()
      .map(([v, y]) => [23.68 - v, y]),
  ];
  const endPanel = [[3.97, 8.971], ...cross.slice(1, -1), [19.71, 8.971]];
  for (const side of [-1, 1]) {
    const u = side === 1 ? 5.196 : -22.005;
    for (let i = 0; i + 1 < endPanel.length; i++) {
      const [[a, h], [b, k]] = endPanel.slice(i, i + 2);
      const end = [point(u, 8.963, a), point(u, 8.963, b), point(u, k, b), point(u, h, a)];
      quad4(out, 'wall', ...(side === -1 ? end : end.toReversed()), tone.stucco);
    }
  }
  if (lod > 0) {
    for (const v of [3.34, 20.34]) {
      beamPath(out, 'oak', [point(u0, 8.62, v), point(u1, 8.62, v)], 0.24, 0.34, tone.ink);
      if (lod > 1)
        for (let u = -21.89; u < 5.4; u += 0.49) {
          const inside = v < 10 ? 0.31 : -0.31;
          beamPath(
            out,
            'oak',
            [point(u, 8.48, v), point(u, 8.48, v + inside)],
            0.078,
            0.071,
            tone.yellow,
          );
        }
    }
    for (const u of [u0, u1]) {
      beamPath(
        out,
        'oak',
        cross.map(([v, y]) => point(u, y - 0.105, v)),
        0.202,
        0.195,
        tone.ink,
      );
    }
  }
}

function roofRun(out, a, b, width, eave, ridge, lod) {
  gableRoof(out, 'copper', a, b, width, eave, ridge, tone.copper, {
    overhang: 0.39,
    endSlot: 'wall',
    endColor: tone.stucco,
  });
  if (lod === 0) return;
  const F = facade(
    a,
    b.map((v, i) => v - a[i]),
  );
  const len = Math.hypot(...b.map((v, i) => v - a[i]));
  const h = width / 2 + 0.39,
    down = ((ridge - eave) * 0.39) / (width * 0.5);
  const start = -0.401,
    end = len + 0.401;
  for (const side of [-1, 1]) {
    const z = h * side;
    const e = eave - down - 0.075;
    beamPath(out, 'oak', [F.P(start, e, z), F.P(end, e, z)], 0.168, 0.164, tone.ink);
    for (const u of [start, end])
      beamPath(out, 'oak', [F.P(u, ridge + 0.04, 0), F.P(u, e, z)], 0.207, 0.19, tone.wood);
    if (lod > 1) {
      const steps = lod === 2 ? 13 : 30;
      for (let i = 1; i < steps; i++) {
        const u = start + ((end - start) * i) / steps;
        beamPath(
          out,
          'copper',
          [F.P(u, ridge + 0.062, 0), F.P(u, e + 0.112, z)],
          0.039,
          0.034,
          tone.seam,
        );
      }
    }
  }
}

function windows(out, f, list, lod) {
  for (const { u, y, w, h, round = false } of list) {
    if (lod === 0) {
      const left = u - w / 2,
        right = u + w / 2;
      quad4(
        out,
        'dark',
        f.P(left, y, 0.058),
        f.P(right, y, 0.058),
        f.P(right, y + h, 0.058),
        f.P(left, y + h, 0.058),
        tone.windows,
      );
      continue;
    }
    opening(out, f, u, y, w, h, {
      head: round ? 'round' : 'flat',
      glassSlot: 'dark',
      frameSlot: 'oak',
      glass: tone.windows,
      frame: tone.sage,
      frameWidth: 0.091,
      frameDepth: 0.13,
      d: 0.052,
      mullions: lod > 1 ? Math.max(1, Math.round(w / 0.96) - 1) : 0,
      transoms: lod > 1 ? 1 : 0,
      sill: !round,
    });
  }
}

function checker(out, F, u0, u1, y0, y1, lod) {
  if (lod === 0) {
    fbox(out, 'tiles', F, u0, u1, y0, y1, 0.006, 0.041, tone.red);
    return;
  }
  const size = lod === 1 ? 0.6 : 0.39;
  for (let r = 0; y0 + r * size < y1 - 0.013; r++) {
    for (let i = 0; u0 + i * size < u1 - 0.013; i++) {
      if ((i + r) % 2) continue;
      const u = u0 + i * size,
        y = y0 + r * size;
      quad4(
        out,
        'tiles',
        F.P(u, y, 0.038),
        F.P(Math.min(u + 0.87 * size, u1), y, 0.038),
        F.P(Math.min(u + 0.87 * size, u1), Math.min(y + size * 0.9, y1), 0.038),
        F.P(u, Math.min(y + size * 0.9, y1), 0.038),
        tone.red,
      );
    }
  }
}

function turret(out, u, v, base, neck, cap, height, lod, main) {
  const shell = withFootprintCaps(out);
  const center = p(u, v);
  const n = [6, 12, 18, 24][lod],
    r = main ? 2.38 : 1.17;
  if (main) tower(shell, 'base', center, r + 0.06, n, -7.95, base + 0.12, tone.base);
  tower(shell, 'wall', center, r, n, base, neck, tone.stucco);
  (lod === 0 ? [neck - 0.09] : [base + 0.17, neck - 0.59, neck - 0.09]).forEach((h, i) => {
    tower(shell, 'wall', center, r + 0.1 + i * 0.038, n, h - 0.12, h + 0.115, tone.shade);
  });
  if (lod > 0) {
    const angles = main
      ? [-Math.PI * 0.47, -Math.PI * 0.82, Math.PI * 0.82]
      : [Math.PI * 0.95, Math.PI * 1.32];
    for (const a of angles) {
      const nx = Math.cos(a),
        nz = Math.sin(a);
      const frame = facade(
        center.map((v, i) => v + (i ? nz : nx) * r * 0.982),
        [nz, -nx],
      );
      windows(
        out,
        frame,
        [{ u: 0, y: neck - (main ? 2.6 : 1.8), w: main ? 0.96 : 0.48, h: main ? 1.75 : 1.13 }],
        lod,
      );
    }
  }
  lathe(
    out,
    'copper',
    center,
    [
      [neck, r + 0.2, r + 0.2],
      [neck + 0.16, r + 0.19, r + 0.19],
      [cap, r * 0.72, r * 0.72],
      [cap + height * 0.52, r * 0.45, r * 0.45],
      [cap + height * 0.85, r * 0.18, r * 0.18],
      [cap + height, r * 0.055, r * 0.055],
    ],
    n,
    tone.copper,
  );
  lathe(
    out,
    'slate',
    center,
    [
      [cap + height, r * 0.065, r * 0.065],
      [cap + height + 0.34, r * 0.085, r * 0.085],
      [cap + height + 0.61, r * 0.05, r * 0.05],
      [cap + height + 1.13, 0.018, 0.018],
    ],
    Math.min(n, 10),
    tone.ink,
  );
}

function northFront(out, lod) {
  const f = mainNorth;
  extrude(withFootprintCaps(out), 'base', northwestFooting, -0.38, 0.77, tone.base);
  rangeBody(out, -22, 5.2, 3.97, 19.7, 8.98);
  mansionRoof(out, lod);
  rangeBody(out, -16.31, -8.59, 3.34, 10.73, 10.01);
  roofRun(out, p(-12.45, 3.32), p(-12.45, 11.31), 7.74, 9.98, 16.04, lod);
  turret(out, 2.64, 5.29, -1.05, 13.14, 13.7, 5.91, lod, true);
  turret(out, 6.02, 9.38, 4.93, 10.46, 10.74, 1.48, lod, false);
  checker(out, f, 0.04, 7.92, 1.39, 4.28, lod);
  checker(out, f, 16.85, 21.79, 1.48, 4.04, lod);
  windows(
    out,
    f,
    [
      { u: 18.82, y: 1.41, w: 3.02, h: 3.69, round: true },
      { u: 1.95, y: 1.48, w: 1.52, h: 3.07, round: true },
      { u: 5.34, y: 5.51, w: 3.26, h: 2.67 },
      { u: 17.8, y: 5.51, w: 2.39, h: 2.51 },
      { u: 20.55, y: 5.51, w: 2.39, h: 2.51 },
    ],
    lod,
  );
  windows(
    out,
    forePavilion,
    [
      { u: 0, y: 1.55, w: 3.51, h: 3.55 },
      { u: 0, y: 5.91, w: 4.6, h: 2.73 },
      { u: -1.53, y: 10.2, w: 0.64, h: 1.67 },
      { u: 0, y: 10.22, w: 0.83, h: 3.31 },
      { u: 1.53, y: 10.2, w: 0.64, h: 1.86 },
    ],
    lod,
  );
  if (lod > 0) {
    const upperGable = facade(
      p(-12.3, 3.26),
      axis.map((v) => -v),
    );
    for (let i = -4; i <= 4; i++) {
      const u = i * 0.78,
        t = 1 - Math.abs(u / 3.92),
        high = 10.03 + 5.34 * t;
      if (Math.abs(u) < 1.6 && Math.abs(u) >= 0.55) continue;
      fbox(out, 'oak', upperGable, u - 0.067, u + 0.067, 9.99, high, 0.018, 0.1, tone.wood);
    }
    for (const u of [-1.55, 1.54]) {
      fbox(out, 'wall', forePavilion, u - 1.29, u + 1.29, 4.92, 5.61, 0.1, 1.3, tone.stucco);
      checker(
        out,
        facade(
          p(-12.3, 2.04),
          axis.map((v) => -v),
        ),
        u - 1.2,
        u + 1.23,
        5.04,
        5.34,
        lod,
      );
      for (const side of [-1, 1]) {
        beamPath(
          out,
          'oak',
          [
            forePavilion.P(u + side * 0.96, 4.18, 0.1),
            forePavilion.P(u + side * 0.96, 4.48, 0.66),
            forePavilion.P(u + side * 0.96, 4.98, 1.1),
          ],
          0.12,
          0.14,
          tone.sage,
        );
      }
    }
    fbox(out, 'slate', f, 15.52, 16.54, 1.01, 12.77, 0.028, 0.34, tone.ink);
    const shed = facade(
      p(-19.67, 6.75),
      axis.map((v) => -v),
    );
    fbox(out, 'wall', shed, -1.68, 1.68, 11.6, 13.15, -2.02, 0.19, tone.stucco);
    fbox(out, 'copper', shed, -1.86, 1.86, 13.12, 13.32, -2.28, 0.42, tone.copper);
    const dormerFront = facade(
      p(-19.67, 6.47),
      axis.map((v) => -v),
    );
    windows(out, dormerFront, [{ u: 0, y: 11.71, w: 2.36, h: 1.24 }], lod);
  }
  windows(
    out,
    sideWest,
    [
      { u: 8.67, y: 1.91, w: 2.58, h: 3.06, round: true },
      { u: 13.18, y: 1.91, w: 2.6, h: 3.18, round: true },
      { u: 7.65, y: 5.17, w: 3.15, h: 2.64 },
      { u: 13.25, y: 5.16, w: 2.39, h: 2.57 },
    ],
    lod,
  );
  const shell = withFootprintCaps(out);
  const bay = [
    p(-22.01, 6.28),
    p(-23.28, 5.76),
    p(-23.87, 4.51),
    p(-23.22, 3.24),
    p(-21.86, 3.36),
    p(-21.06, 4.57),
  ];
  extrude(shell, 'wall', bay, 4.63, 9.02, tone.stucco);
  if (lod > 0) {
    for (let i = 1; i < 5; i++) {
      const a = bay[i],
        b = bay[i + 1];
      const face = facade(
        b,
        a.map((v, j) => v - b[j]),
      );
      const len = Math.hypot(...a.map((v, j) => v - b[j]));
      windows(out, face, [{ u: len / 2, y: 5.79, w: len * 0.73, h: 2.28 }], lod);
      checker(out, face, 0.028, len - 0.028, 4.88, 5.48, lod);
      fbox(out, 'oak', face, -0.039, len + 0.038, 8.77, 8.98, 0.035, 0.129, tone.ink);
    }
  }
}

function southeastEntrance(out, lod) {
  rangeBody(out, -17.4, 8.21, 18.14, 25.98, 8.93);
  roofRun(out, p(-17.39, 22.06), p(8.19, 22.06), 5.96, 8.92, 12.77, lod);
  rangeBody(out, -3.43, 7.88, 17.43, 27.62, 11.62);
  roofRun(out, p(2.22, 17.41), p(2.22, 27.59), 11.31, 11.62, 15.7, lod);
  rangeBody(out, 7.9, 16.9, 14.25, 28.29, 7.84);
  roofRun(out, p(7.87, 19.35), p(16.91, 19.35), 7.9, 8.22, 11.06, lod);
  const f = mainSouth,
    g = facade(p(0, 27.62), axis);
  const gallery = facade(p(0, 28.29), axis);
  const end = facade(
    p(16.91, 28.29),
    toward.map((v) => -v),
  );
  windows(
    out,
    f,
    [
      { u: -13.58, y: 4.2, w: 1.93, h: 3.02 },
      { u: -13.6, y: 7.85, w: 2.38, h: 1.0 },
      { u: -7.54, y: 5.34, w: 2.47, h: 3.66, round: true },
    ],
    lod,
  );
  windows(
    out,
    g,
    [-1.97, 0.55, 3.13, 5.7].flatMap((u) => [
      { u, y: 8.42, w: 1.35, h: 2.3 },
      { u, y: 5.18, w: 1.08, h: 2.04 },
    ]),
    lod,
  );
  windows(
    out,
    gallery,
    [9.04, 10.93, 13.16, 15.52].map((u) => ({ u, y: 5.09, w: 1.3, h: 1.68 })),
    lod,
  );
  windows(
    out,
    end,
    [1.63, 4.15, 7.3].map((u) => ({ u, y: 4.61, w: 1.06, h: 2.0, round: true })),
    lod,
  );
  fbox(out, 'wall', gallery, 7.79, 17.0, 7.18, 7.91, -0.95, 0.28, tone.stucco);
  fbox(out, 'base', gallery, 7.76, 17.06, 7.73, 7.97, -0.99, 0.34, tone.tileWhite);
  fbox(out, 'wall', gallery, 8.45, 16.72, 7.82, 8.64, -2.97, -1.6, tone.stucco);
  fbox(out, 'copper', gallery, 8.33, 16.84, 8.63, 8.79, -3.6, -1.49, tone.copper);
  checker(out, f, -11.79, -5.51, 4.06, 5.42, lod);
  curvedEaves(out, f, -15.55, -11.6, 1.4, () => 7.56, lod);
  curvedEaves(
    out,
    f,
    -10.7,
    -4.39,
    1.17,
    (u) => 9.62 + 0.7 * Math.sin((Math.PI * (u + 10.7)) / 6.31),
    lod,
  );
  if (lod > 0) {
    for (const u of [-2.96, -0.67, 1.84, 4.45, 6.83])
      fbox(out, 'oak', g, u - 0.068, u + 0.068, 4.63, 11.54, 0.025, 0.12, tone.sage);
    for (const u of [-15.24, -11.88]) {
      beamPath(
        out,
        'oak',
        [f.P(u, 6.7, 0.12), f.P(u, 7.09, 0.57), f.P(u, 7.37, 1.25)],
        0.195,
        0.2,
        tone.wood,
      );
    }
    fbox(out, 'wall', f, -14.93, -12.23, 7.22, 7.46, 0.062, 0.16, tone.tileWhite);
    fbox(out, 'base', g, -3.52, 7.97, 4.81, 5.05, 0.016, 0.23, tone.tileWhite);
    for (const u of [8.2, 9.91, 12.0, 14.38, 16.48]) {
      fbox(out, 'wall', gallery, u - 0.112, u + 0.112, 4.55, 7.17, 0.027, 0.17, tone.shade);
    }
    for (let i = 0; i < 5; i++) {
      const top = 4.11 - i * 0.157;
      fbox(out, 'base', f, -15.31, -11.9, top - 0.32, top, 0.04, i * 0.24 + 1.17, tone.base);
    }
  }
}

function build(out, lod) {
  northFront(out, lod);
  southeastEntrance(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
