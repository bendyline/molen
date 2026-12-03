import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './cathedral-fit.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.9 },
  doors: { slot: 'trim', graph: 'wood_vertical', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};

const ochre = rgb('e6ac50');
const amber = rgb('d4a04d');
const limestone = rgb('b6a78a');
const relief = rgb('c8ba9f');
const eggshell = rgb('e4d7ba');
const coral = rgb('b97761');
const rose = rgb('c58c73');
const roof = rgb('975e49');
const glaze = rgb('66594b');
const timber = rgb('674837');
const darkMetal = rgb('55584a');
const bell = rgb('74704d');

const {
  east,
  south,
  outline,
  plan: { nw, sw, se, ne },
  floor,
} = site;
const model = ([x, z]) => [x * east[0] + z * south[0], x * east[1] + z * south[1]];
const V = (x, y, z) => {
  const [a, b] = model([x, z]);
  return [a, y, b];
};
const west = wallFace(model(nw), model(sw));
const southWall = wallFace(model(sw), model(se));
const eastWall = wallFace(model(se), model(ne));
const north = wallFace(model(ne), model(nw));
const centerX = nw[0] + 4.23,
  centerZ = nw[1] + 4.18;
const roofHalf = 6.08;
const westX = (nw[0] + sw[0]) * 0.5;
const eastX = (ne[0] + se[0]) * 0.5;
const r = (x0, x1, z0, z1) =>
  [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ].map(model);
const levels = [
  { arc: 4, dome: 8, cylinder: 5, facade: 0 },
  { arc: 6, dome: 8, cylinder: 5, facade: 1 },
  { arc: 12, dome: 24, cylinder: 10, facade: 2 },
  { arc: 16, dome: 32, cylinder: 14, facade: 3 },
];

function box(out, slot, cx, cz, half, y0, y1, color, overhang = 0) {
  const halfWidth = half + overhang;
  const ring = r(cx - halfWidth, cx + halfWidth, cz - halfWidth, cz + halfWidth);
  extrude(out, slot, ring, y0, y1, color, { top: false });
  const cap = ring.map(([x, z]) => [x, y1, z]).reverse();
  fan(out, slot, cap, color);
}

function cutout(u, y, width, height, rise = 0, back = timber) {
  return { u, y, width, height, rise, back };
}

/** Continuous wall bands, genuine holes, and interior jamb returns. */
function punched(
  out,
  F,
  slot,
  color,
  y0,
  y1,
  holes,
  p,
  { from = 0, to = F.length, depth = 0.48 } = {},
) {
  const strip = (a, b, low, high) => {
    if (b - a > 1e-5 && high - low > 1e-5)
      quad4(out, slot, F.P(a, low), F.P(b, low), F.P(b, high), F.P(a, high), color);
  };
  let edge = from;
  for (const { u, y, width, height, rise, back } of holes) {
    const lo = u - width * 0.5,
      hi = u + width * 0.5,
      top = y + height,
      shoulder = top - rise;
    strip(edge, lo, y0, y1);
    strip(lo, hi, y0, y);
    const points = rise
      ? roundArch(width * 0.5, p.arc).map(([x, v]) => [
          u + x,
          shoulder + (v * rise) / (width * 0.5),
        ])
      : [
          [lo, top],
          [hi, top],
        ];
    for (let i = 1; i < points.length; i++) {
      const [a, ya] = points[i - 1],
        [b, yb] = points[i];
      quad4(out, slot, F.P(a, ya), F.P(b, yb), F.P(b, y1), F.P(a, y1), color);
      quad4(out, 'trim', F.P(b, yb), F.P(a, ya), F.P(a, ya, -depth), F.P(b, yb, -depth), limestone);
    }
    quad4(
      out,
      'trim',
      F.P(lo, y),
      F.P(lo, y, -depth),
      F.P(lo, shoulder, -depth),
      F.P(lo, shoulder),
      limestone,
    );
    quad4(
      out,
      'trim',
      F.P(hi, y, -depth),
      F.P(hi, y),
      F.P(hi, shoulder),
      F.P(hi, shoulder, -depth),
      limestone,
    );
    if (back) {
      const panel = [[lo, y], [hi, y], ...points.slice().reverse()];
      fan(
        out,
        'doors',
        panel.map(([x, v]) => F.P(x, v, -depth)),
        back,
      );
    }
    edge = hi;
  }
  strip(edge, to, y0, y1);
}

function archedMolding(out, F, h, p, color, thickness = 0.18, projection = 0.23) {
  const { u, y, width, height, rise } = h,
    half = width * 0.5,
    spring = y + height - rise;
  for (const side of [-1, 1]) {
    const a = u + side * half,
      b = a + side * thickness;
    fbox(out, 'trim', F, Math.min(a, b), Math.max(a, b), y, spring - 0.001, 0, projection, color);
  }
  const pts = roundArch(half, p.arc);
  const pnt = ([x, z], d, t) => F.P(u + x * (1 + t / half), spring + (z * (rise + t)) / half, d);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i];
    quad4(
      out,
      'trim',
      pnt(a, projection, 0),
      pnt(b, projection, 0),
      pnt(b, projection, thickness),
      pnt(a, projection, thickness),
      color,
    );
    if (p.facade === 1) continue;
    quad4(
      out,
      'trim',
      pnt(b, projection, 0),
      pnt(a, projection, 0),
      pnt(a, 0, 0),
      pnt(b, 0, 0),
      color,
    );
    quad4(
      out,
      'trim',
      pnt(a, projection, thickness),
      pnt(b, projection, thickness),
      pnt(b, 0, thickness),
      pnt(a, 0, thickness),
      color,
    );
  }
}

function pilaster(out, F, u, y0, y1, width, d, col, level) {
  if (level === 1) {
    fbox(out, 'trim', F, u - width * 0.37, u + width * 0.37, y0, y1, 0, d, col);
    return;
  }
  fbox(out, 'trim', F, u - width * 0.34, u + width * 0.34, y0 + 0.46, y1 - 0.37, 0, d, col);
  fbox(out, 'trim', F, u - width * 0.49, u + width * 0.49, y0, y0 + 0.46, 0, d + 0.1, col);
  fbox(out, 'trim', F, u - width * 0.52, u + width * 0.52, y1 - 0.37, y1, 0, d + 0.13, col);
  if (level < 2) return;
  for (const [y, w] of [
    [y0 + 0.14, 0.56],
    [y0 + 0.42, 0.48],
    [y1 - 0.32, 0.52],
    [y1 - 0.1, 0.58],
  ])
    fbox(out, 'trim', F, u - width * w, u + width * w, y, y + 0.09, 0, d + 0.2, eggshell);
}

function pediment(out, F, u, y, width, rise, d, color, fill) {
  const a = u - width * 0.5,
    b = u + width * 0.5,
    L = F.P(a, y, d),
    R = F.P(b, y, d),
    tip = F.P(u, y + rise, d);
  if (fill) tri(out, 'trim', L, R, tip, fill);
  for (const [start, end] of [
    [
      [a, y],
      [u, y + rise],
    ],
    [
      [u, y + rise],
      [b, y],
    ],
  ]) {
    const [ax, ay] = start,
      [bx, by] = end;
    quad4(
      out,
      'trim',
      F.P(ax, ay - 0.1, d + 0.03),
      F.P(bx, by - 0.1, d + 0.03),
      F.P(bx, by + 0.12, d + 0.03),
      F.P(ax, ay + 0.12, d + 0.03),
      color,
    );
    quad4(
      out,
      'trim',
      F.P(ax, ay + 0.12, d + 0.03),
      F.P(bx, by + 0.12, d + 0.03),
      F.P(bx, by + 0.12, 0),
      F.P(ax, ay + 0.12, 0),
      color,
    );
  }
}

function leafwork(out, F, h, p) {
  if (p.facade < 2) return;
  for (const s of [-1, 1]) {
    const x = h.u + s * h.width * 0.24;
    fbox(
      out,
      'doors',
      F,
      x - 0.035,
      x + 0.035,
      h.y + 0.09,
      h.y + h.height - h.rise + 0.35,
      -0.481,
      -0.447,
      glaze,
    );
    for (let i = 0; i < (p.facade === 3 ? 6 : 4); i++) {
      const y = h.y + 0.56 + i * 0.48;
      fbox(out, 'doors', F, x - 0.27, x + 0.27, y, y + 0.042, -0.479, -0.45, glaze);
    }
  }
}

function altarFront(out, p) {
  const u = west.length * 0.522;
  const door = cutout(u, floor, 3.34, 5.15, 1.57);
  const small = [
    cutout(west.length * 0.325, floor, 1.58, 3.32, 0.76),
    cutout(west.length * 0.836, floor, 1.65, 3.5, 0.77),
  ];
  punched(
    out,
    west,
    'plaster',
    ochre,
    -0.31,
    9.48,
    p.facade ? [small[0], door, small[1]] : [door],
    p,
  );
  fbox(out, 'trim', west, 0, 0.7, -0.28, 9.52, 0, 0.085, limestone);
  fbox(out, 'trim', west, west.length - 0.77, west.length, -0.28, 9.52, 0, 0.13, limestone);
  archedMolding(out, west, door, p, relief, 0.31, 0.29);
  for (const side of [-1, 1]) {
    const base = u + side * 2.31;
    if (p.facade) {
      pilaster(out, west, base, floor, 6.62, 0.73, 0.33, limestone, p.facade);
      pilaster(out, west, base + side * 0.59, floor, 6.4, 0.41, 0.22, relief, p.facade);
    }
  }
  fbox(out, 'trim', west, u - 3.1, u + 3.1, 6.34, 6.66, 0.06, 0.53, limestone);
  if (p.facade) {
    fbox(out, 'trim', west, u - 2.96, u + 2.96, 6.69, 6.95, 0.02, 0.42, relief);
    fbox(out, 'trim', west, u - 2.25, u + 2.25, 7.03, 8.53, 0.01, 0.1, ochre);
    pediment(out, west, u, 8.78, 4.56, 1.31, 0.39, relief, limestone);
    for (const side of [-1, 1]) {
      const x = u + side * 1.71;
      pilaster(out, west, x, 7.0, 8.82, 0.48, 0.22, relief, p.facade);
      fbox(
        out,
        'trim',
        west,
        u + side * 2.87 - 0.22,
        u + side * 2.87 + 0.22,
        6.89,
        7.16,
        0,
        0.22,
        relief,
      );
      lathe(
        out,
        'trim',
        [...west.P(u + side * 2.87, 0, 0.16)].filter((_, i) => i !== 1),
        [
          [7.14, 0.23, 0.13],
          [7.34, 0.24, 0.15],
          [7.62, 0.12, 0.1],
          [7.77, 0, 0],
        ],
        p.cylinder,
        relief,
      );
    }
    fbox(out, 'trim', west, u - 0.5, u + 0.5, 7.36, 8.2, 0.08, 0.14, limestone);
    fbox(out, 'doors', west, u - 0.26, u + 0.26, 7.46, 8.05, 0.141, 0.174, glaze);
  }
  for (const h of small) {
    if (p.facade) archedMolding(out, west, h, p, eggshell, 0.13, 0.17);
    if (p.facade) {
      for (const s of [-1, 1])
        pilaster(
          out,
          west,
          h.u + s * 1.07,
          floor,
          h.y + h.height + 0.38,
          0.29,
          0.22,
          eggshell,
          p.facade,
        );
      pediment(out, west, h.u, h.y + h.height + 0.49, 2.66, 0.68, 0.3, eggshell, ochre);
    }
    leafwork(out, west, h, p);
  }
  leafwork(out, west, door, p);
  for (const h of p.facade ? [small[0], door, small[1]] : [door]) {
    const w = h.width * 0.5 + 0.24;
    fbox(out, 'trim', west, h.u - w, h.u + w, floor - 0.14, floor, -0.14, 0.62, relief);
    fbox(
      out,
      'trim',
      west,
      h.u - w - 0.03,
      h.u + w + 0.03,
      floor - 0.29,
      floor - 0.138,
      -0.12,
      0.83,
      limestone,
    );
  }
  fbox(out, 'trim', west, 0, west.length, 9.32, 9.57, -0.03, 0.21, limestone);
}

function flanks(out, p) {
  const h = 9.48;
  const grade = site.sideThreshold.floor;
  const bodyDoor = cutout(southWall.length * 0.648, grade, 2.62, 4.74, 1.15);
  const visibleWindows = [0.12, 0.231, 0.352, 0.462, 0.775, 0.888].map((t) =>
    cutout(southWall.length * t, 4.41, 1.27, 2.39, 0, glaze),
  );
  const apertures = [...visibleWindows, bodyDoor].sort((a, b) => a.u - b.u);
  punched(out, southWall, 'stone', limestone, -0.31, h, p.facade ? apertures : [], p);
  punched(
    out,
    eastWall,
    'stone',
    limestone,
    -0.31,
    h,
    p.facade
      ? [0.24, 0.5, 0.75].map((t) => cutout(eastWall.length * t, 3.3, 1.08, 2.26, 0, glaze))
      : [],
    p,
  );
  punched(
    out,
    north,
    'stone',
    limestone,
    -0.31,
    h,
    p.facade
      ? [0.17, 0.37, 0.55, 0.79].map((t) => cutout(north.length * t, 4.04, 1.13, 2.26, 0, glaze))
      : [],
    p,
  );
  if (p.facade) {
    archedMolding(out, southWall, bodyDoor, p, relief, 0.15, 0.2);
    for (const s of [-1, 1])
      pilaster(
        out,
        southWall,
        bodyDoor.u + s * 1.74,
        grade - 0.09,
        grade + 5.25,
        0.51,
        0.3,
        relief,
        p.facade,
      );
    fbox(
      out,
      'trim',
      southWall,
      bodyDoor.u - 2.21,
      bodyDoor.u + 2.21,
      grade + 5.16,
      grade + 5.45,
      0,
      0.43,
      limestone,
    );
    pediment(out, southWall, bodyDoor.u, grade + 5.51, 3.92, 0.85, 0.36, relief, limestone);
    for (const { u, y, width } of visibleWindows) {
      fbox(
        out,
        'trim',
        southWall,
        u - width * 0.66,
        u + width * 0.66,
        y - 0.13,
        y,
        -0.1,
        0.15,
        relief,
      );
      if (p.facade < 2) continue;
      for (let k = -2; k <= 2; k++)
        fbox(
          out,
          'iron',
          southWall,
          u + k * 0.18 - 0.013,
          u + k * 0.18 + 0.013,
          y + 0.09,
          y + 2.3,
          -0.36,
          -0.33,
          darkMetal,
        );
    }
  }
  fbox(
    out,
    'trim',
    southWall,
    bodyDoor.u - 1.65,
    bodyDoor.u + 1.65,
    grade - 0.22,
    grade,
    -0.07,
    0.51,
    relief,
  );
  for (const F of [southWall, eastWall, north]) {
    fbox(out, 'trim', F, 0, F.length, 9.32, 9.58, -0.01, 0.23, limestone);
    if (p.facade > 1) fbox(out, 'trim', F, 0, F.length, -0.34, -0.1, 0, 0.065, relief);
  }
}

function body(out, p) {
  extrude(out, 'stone', outline, -2.8, -0.32, limestone, { top: false });
  altarFront(out, p);
  flanks(out, p);
  for (const [westEnd, eastEnd, side] of [
    [sw, se, 1],
    [nw, ne, -1],
  ]) {
    const edge = side > 0 ? 0.21 : -0.21;
    const a = V(westEnd[0] - 0.12, 9.56, westEnd[1] + edge),
      b = V(eastEnd[0] + 0.12, 9.56, eastEnd[1] + edge);
    const d = V(westEnd[0] - 0.11, 13.55, roofHalf * side),
      c = V(eastEnd[0] + 0.08, 13.55, roofHalf * side);
    const path = side > 0 ? [a, b, c, d] : [b, a, d, c];
    tri(out, 'tile', path[0], path[1], path[2], roof);
    tri(out, 'tile', path[0], path[2], path[3], roof);
    const front =
      side > 0
        ? [a, d, V(westEnd[0] - 0.11, 9.42, roofHalf * side)]
        : [d, a, V(westEnd[0] - 0.11, 9.42, roofHalf * side)];
    const rear =
      side > 0
        ? [c, b, V(eastEnd[0] + 0.12, 9.42, roofHalf * side)]
        : [b, c, V(eastEnd[0] + 0.12, 9.42, roofHalf * side)];
    tri(out, 'plaster', ...front, side > 0 ? ochre : amber);
    tri(out, 'stone', ...rear, limestone);
  }
  const nave = r(westX + 0.06, eastX - 0.13, -roofHalf, roofHalf);
  const mainWall = [
    wallFace(nave[0], nave[3]),
    wallFace(nave[3], nave[2]),
    wallFace(nave[2], nave[1]),
    wallFace(nave[1], nave[0]),
  ];
  const high = 16.87;
  for (const [i, F] of mainWall.entries()) {
    const xs =
      p.facade === 0
        ? [0.52]
        : i % 2
          ? p.facade === 1
            ? [0.15, 0.32, 0.48, 0.64, 0.81]
            : [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.93]
          : [0.26, 0.52, 0.77];
    const hs = xs.map((t) => cutout(F.length * t, 13.72, i % 2 ? 1.19 : 1.52, 1.89, 0.58, glaze));
    punched(out, F, 'plaster', i === 0 ? ochre : amber, 9.41, high, hs, p, { depth: 0.38 });
    if (p.facade) fbox(out, 'trim', F, 0, F.length, 16.63, 16.92, -0.015, 0.23, limestone);
  }
  gableRoof(
    out,
    'tile',
    model([westX + 0.06, 0]),
    model([eastX - 0.13, 0]),
    roofHalf * 2,
    high,
    20.95,
    roof,
    { overhang: 0.23, endSlot: 'plaster', endColor: ochre },
  );
}

function lantern(out, p, base) {
  const center = model([centerX, centerZ]);
  const n = Math.max(p.dome, 8);
  lathe(
    out,
    'tile',
    center,
    [
      [base, 3.03, 3.03],
      [base + 0.66, 3.12, 3.12],
      [base + 2.15, 2.88, 2.88],
      [base + 3.36, 2.38, 2.38],
      [base + 4.42, 1.59, 1.59],
      [base + 5.32, 0.67, 0.67],
    ],
    n,
    rose,
  );
  if (p.facade) {
    const R = [
      [base + 0.05, 3.12],
      [base + 0.67, 3.16],
      [base + 2.15, 2.92],
      [base + 3.36, 2.42],
      [base + 4.43, 1.64],
      [base + 5.31, 0.71],
    ];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const pt = ([y, r], t) =>
        V(centerX + (r + 0.015) * Math.cos(a + t), y, centerZ + (r + 0.015) * Math.sin(a + t));
      for (let j = 1; j < R.length; j++) {
        const w = 0.035,
          low = R[j - 1],
          top = R[j];
        tri(out, 'trim', pt(low, -w), pt(top, -w), pt(top, w), eggshell);
        tri(out, 'trim', pt(low, -w), pt(top, w), pt(low, w), eggshell);
      }
    }
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]) {
      const direction = model([dz, -dx]);
      const F = facade(model([centerX + dx * 3.06, centerZ + dz * 3.06]), direction);
      // The sculpted gables stand ahead of the domed roof, with recessed panels.
      fbox(out, 'trim', F, -0.86, 0.86, base - 0.75, base + 0.48, 0, 0.154, relief);
      pediment(out, F, 0, base + 0.46, 2.0, 1.8, 0.39, eggshell, relief);
      fbox(out, 'doors', F, -0.39, 0.39, base - 0.55, base + 0.43, 0.156, 0.17, glaze);
      fbox(out, 'trim', F, -0.25, 0.25, base + 0.61, base + 0.82, 0.393, 0.416, eggshell);
      if (p.facade > 1) {
        fbox(out, 'trim', F, -0.085, 0.085, base + 0.44, base + 1.01, 0.4, 0.44, eggshell);
        for (const u of [-0.49, 0.49])
          fbox(
            out,
            'trim',
            F,
            u - 0.045,
            u + 0.045,
            base - 0.57,
            base + 0.48,
            0.155,
            0.2,
            eggshell,
          );
      }
    }
  }
  lathe(
    out,
    'trim',
    center,
    [
      [base + 5.21, 0.77, 0.77],
      [base + 5.48, 0.76, 0.76],
      [base + 5.51, 0.54, 0.54],
    ],
    n,
    eggshell,
  );
  lathe(
    out,
    'plaster',
    center,
    [
      [base + 5.47, 0.54, 0.54],
      [base + 6.68, 0.5, 0.5],
      [base + 6.81, 0.63, 0.63],
    ],
    n,
    coral,
  );
  if (p.facade) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const c = model([centerX + 0.497 * Math.cos(a), centerZ + 0.497 * Math.sin(a)]);
      lathe(
        out,
        'trim',
        c,
        [
          [base + 5.49, 0.061, 0.061],
          [base + 6.73, 0.057, 0.057],
        ],
        p.cylinder,
        eggshell,
        { capTop: false },
      );
    }
  }
  lathe(
    out,
    'trim',
    center,
    [
      [base + 6.74, 0.63, 0.63],
      [base + 6.95, 0.64, 0.64],
      [base + 7.03, 0.49, 0.49],
    ],
    n,
    eggshell,
  );
  spire(out, 'tile', center, 0.49, n, base + 7.01, 2.39, rose);
  lathe(
    out,
    'iron',
    center,
    [
      [base + 9.3, 0.065, 0.065],
      [base + 9.4, 0.119, 0.119],
      [base + 9.53, 0.08, 0.08],
      [base + 9.83, 0.027, 0.027],
    ],
    p.cylinder,
    darkMetal,
  );
}

function belfry(out, p) {
  const half = 3.97,
    low = 13.46,
    sill = 21.05,
    top = 25.38;
  const center = model([centerX, centerZ]);
  const tower = r(centerX - half, centerX + half, centerZ - half, centerZ + half);
  extrude(out, 'plaster', tower, -0.23, low, amber, { top: false });
  const walls = [
    wallFace(tower[0], tower[3]),
    wallFace(tower[3], tower[2]),
    wallFace(tower[2], tower[1]),
    wallFace(tower[1], tower[0]),
  ];
  for (const F of walls) {
    const u = F.length * 0.5;
    const panel = cutout(u, 16.51, 1.5, 2.92, 0.74, glaze);
    punched(out, F, 'plaster', coral, low, sill, p.facade ? [panel] : [], p);
    fbox(out, 'plaster', F, 0.48, F.length - 0.48, 13.6, 15.74, 0.02, 0.049, amber);
    if (p.facade) {
      archedMolding(out, F, panel, p, eggshell, 0.12, 0.15);
      fbox(out, 'trim', F, u - 0.66, u + 0.66, 19.72, 20.3, 0.03, 0.1, eggshell);
      fbox(out, 'plaster', F, u - 0.42, u + 0.42, 19.82, 20.21, 0.104, 0.126, ochre);
      for (const side of [-1, 1]) {
        pilaster(out, F, u + side * 3.1, 13.63, 20.92, 0.66, 0.3, ochre, p.facade);
        fbox(
          out,
          'plaster',
          F,
          u + side * 2.48 - 0.21,
          u + side * 2.48 + 0.21,
          7.8,
          13.25,
          0,
          0.11,
          coral,
        );
      }
    }
    const opening = cutout(u, sill + 0.22, 2.9, 3.62, 1.18, null);
    punched(out, F, 'plaster', ochre, sill, top, [opening], p, { depth: 0.92 });
    if (p.facade) {
      archedMolding(out, F, opening, p, eggshell, 0.2, 0.28);
      for (const side of [-1, 1])
        pilaster(out, F, u + side * 2.58, sill + 0.31, top - 0.23, 0.55, 0.28, relief, p.facade);
      for (const y of [sill + 0.41, sill + 1.16])
        fbox(out, 'iron', F, u - 1.42, u + 1.42, y, y + 0.052, 0.12, 0.19, darkMetal);
      for (let i = 0; i <= (p.facade === 1 ? 5 : 9); i++) {
        const x = u - 1.34 + (2.68 * i) / (p.facade === 1 ? 5 : 9);
        fbox(out, 'iron', F, x - 0.022, x + 0.022, sill + 0.41, sill + 1.16, 0.13, 0.18, darkMetal);
      }
    }
  }
  box(out, 'trim', centerX, centerZ, half, 13.24, 13.66, limestone, 0.18);
  box(out, 'trim', centerX, centerZ, half, 20.82, 21.13, eggshell, 0.2);
  box(out, 'trim', centerX, centerZ, half, 25.31, 25.79, limestone, 0.18);
  const inner = model([centerX, centerZ]);
  if (p.facade) {
    lathe(
      out,
      'iron',
      inner,
      [
        [sill + 1.09, 0.58, 0.58],
        [sill + 1.31, 0.59, 0.59],
        [sill + 1.68, 0.41, 0.41],
        [sill + 2.05, 0.32, 0.32],
        [sill + 2.28, 0.2, 0.2],
      ],
      p.cylinder,
      bell,
      { capBottom: true },
    );
  }
  if (p.facade > 1) {
    for (const [y, d] of [
      [13.33, 0.25],
      [13.56, 0.23],
      [20.93, 0.27],
      [25.52, 0.25],
      [25.72, 0.21],
    ])
      box(out, 'trim', centerX, centerZ, half, y, y + 0.09, eggshell, d);
  }
  lathe(
    out,
    'trim',
    center,
    [
      [25.67, 3.91, 3.91],
      [25.91, 3.8, 3.8],
      [26.04, 3.16, 3.16],
    ],
    p.dome,
    relief,
  );
  lantern(out, p, 26.02);
}

function build(out, index) {
  const p = levels[index];
  body(out, p);
  belfry(out, p);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
