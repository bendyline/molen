import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.96 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.87 },
};
const { axis, front, layout } = site;
const P = (x, y, z) => [axis[0] * x + front[0] * z, y, axis[1] * x + front[1] * z];
const xy = (u, v) => [P(u, 0, v)[0], P(u, 0, v)[2]];
const fixed = { P };
const block = (out, s, a, b, y, h, c, d, t, bottom = false) =>
  fbox(out, s, fixed, a, b, y, h, c, d, t, { bottom });
const granite = rgb('9c978b'),
  court = rgb('777970'),
  curb = rgb('a19b8f'),
  seam = rgb('99a9b1'),
  shield = rgb('ada395'),
  iron = rgb('4c4d48'),
  wood = rgb('6e6353'),
  copper = rgb('717c76');
const glassColours = ['716e62', '847968', '666761', '9b866b', '79766a', '868171', '686b64'].map(
  rgb,
);
const shift = (c, t) => c.map((x) => x * t);
const mix = (a, b, t) => a + (b - a) * t;
const along = (v) => facade(xy(0, v), axis);
const back = (v) =>
  facade(
    xy(0, v),
    axis.map((x) => -x),
  );
const end = (u) =>
  facade(
    xy(u, 0),
    front.map((x) => -x),
  );
const otherEnd = (u) => facade(xy(u, 0), front);

const face = (out, slot, F, d, points, tint) => {
  const p = points.map(([u, y]) => F.P(u, y, d));
  if (p.length === 3) tri(out, slot, p[0], p[1], p[2], tint);
  else quad4(out, slot, ...p, tint);
};
const panel = (out, slot, F, a, b, y, h, d, tint) =>
  face(
    out,
    slot,
    F,
    d,
    [
      [a, y],
      [b, y],
      [b, h],
      [a, h],
    ],
    tint,
  );

function tallArch(out, level, F, x, width, low, spring, tint, innerDepth) {
  const r = width / 2,
    n = [4, 6, 9, 13][level];
  const d = innerDepth;
  const points = roundArch(r, n);
  panel(out, 'glass', F, x - r, x + r, low, spring, d, tint);
  for (let j = 0; j < n; j++) {
    const [a, h] = points[j],
      [b, k] = points[j + 1];
    face(
      out,
      'glass',
      F,
      d,
      [
        [x, spring],
        [x + b, spring + k],
        [x + a, spring + h],
      ],
      tint,
    );
    if (level > 1) {
      const extra = 0.19 / r;
      const outerA = a * (1 + extra),
        outerB = b * (1 + extra),
        outerH = h * (1 + extra),
        outerK = k * (1 + extra);
      quad4(
        out,
        'stone',
        F.P(x + b, spring + k, d),
        F.P(x + a, spring + h, d),
        F.P(x + a, spring + h, -0.02),
        F.P(x + b, spring + k, -0.02),
        curb,
      );
      face(
        out,
        'stone',
        F,
        0.036,
        [
          [x + a, spring + h],
          [x + b, spring + k],
          [x + outerB, spring + outerK],
          [x + outerA, spring + outerH],
        ],
        shift(curb, 0.95 + 0.022 * (j % 4)),
      );
    }
  }
  if (level > 0) {
    for (const u of [x - r, x + r]) {
      fbox(out, 'stone', F, u - 0.031, u + 0.031, low, spring, d, 0.02, curb);
    }
    fbox(out, 'stone', F, x - r - 0.14, x + r + 0.14, low - 0.089, low, d, 0.126, curb);
    const mullionCount = level === 1 ? 1 : 5;
    for (let i = 1; i < mullionCount; i++) {
      const u = mix(-r, r, i / mullionCount);
      const rise = Math.sqrt(r * r - u * u);
      panel(
        out,
        'metal',
        F,
        x + u - 0.021,
        x + u + 0.021,
        low,
        spring + rise - 0.025,
        d + 0.016,
        iron,
      );
    }
    const bars = level > 1 ? Math.round((spring - low) / 0.47) : 0;
    for (let j = 1; j <= bars; j++) {
      const y = mix(low, spring + 0.12, j / (bars + 1));
      panel(out, 'metal', F, x - r, x + r, y - 0.02, y + 0.02, d + 0.016, iron);
    }
  }
  return points;
}

function roundRow(
  out,
  level,
  F,
  a,
  b,
  count,
  y0,
  spring,
  top,
  width,
  { tints = glassColours, trim = true } = {},
) {
  const pitch = (b - a) / count,
    r = width * 0.5;
  if (level <= 1 && (!trim || level === 0)) {
    panel(out, 'ashlar', F, a, b, y0, top, 0, granite);
    for (let i = 0; i < count; i++) {
      if (level === 0 && count > 13 && i % 2) continue;
      tallArch(out, 0, F, a + pitch * (i + 0.5), width, y0, spring, tints[i % tints.length], 0.005);
    }
    return;
  }
  for (let i = 0; i < count; i++) {
    const x = a + pitch * (i + 0.5),
      d = level === 0 ? -0.005 : -0.17;
    const tint = tints[i % tints.length];
    const points = trim
      ? tallArch(out, level, F, x, width, y0, spring, tint, d)
      : tallArch(out, 0, F, x, width, y0, spring, tint, d);
    const x0 = a + pitch * i,
      x1 = x0 + pitch;
    panel(out, 'ashlar', F, x0, x - r, y0, top, 0, granite);
    panel(out, 'ashlar', F, x + r, x1, y0, top, 0, granite);
    for (let j = 0; j < points.length - 1; j++) {
      const [u, h] = points[j],
        [v, k] = points[j + 1];
      face(
        out,
        'ashlar',
        F,
        0,
        [
          [x + u, spring + h],
          [x + v, spring + k],
          [x + v, top],
          [x + u, top],
        ],
        granite,
      );
    }
  }
}

function squaredRow(
  out,
  level,
  F,
  a,
  b,
  count,
  y0,
  y1,
  width,
  { slot = 'ashlar', wall = granite, doorAt = -1 } = {},
) {
  const pitch = (b - a) / count,
    r = width / 2;
  for (let i = 0; i < count; i++) {
    const x0 = a + i * pitch,
      x1 = x0 + pitch,
      x = x0 + pitch * 0.5;
    [
      [x0, x - r],
      [x + r, x1],
    ].forEach(([p, q]) => {
      panel(out, slot, F, p, q, y0, y1, 0, wall);
    });
    panel(
      out,
      i === doorAt ? 'wood' : 'glass',
      F,
      x - r,
      x + r,
      y0,
      y1,
      -0.125,
      i === doorAt ? wood : shift(glassColours[i % glassColours.length], 0.85),
    );
    if (level > 1) {
      const trim = level === 1 ? [0.5] : [0.24, 0.5, 0.75];
      for (const k of trim) {
        const u = mix(x - r, x + r, k);
        panel(out, 'metal', F, u - 0.022, u + 0.022, y0, y1, -0.103, iron);
      }
      for (const k of [0.34, 0.68]) {
        const y = mix(y0, y1, k);
        panel(out, 'metal', F, x - r, x + r, y - 0.021, y + 0.021, -0.103, iron);
      }
      fbox(
        out,
        'stone',
        F,
        x - r - 0.105,
        x + r + 0.105,
        y0 - 0.115,
        y0 - 0.01,
        -0.13,
        0.095,
        curb,
      );
    }
  }
}

function plinth(out, level, F, a, b, n) {
  if (level === 0) {
    panel(out, 'base', F, a, b, -6.42, 1.2, 0, court);
    return;
  }
  const y0 = -1.45,
    y1 = -0.05;
  panel(out, 'base', F, a, b, -6.42, y0, 0, court);
  squaredRow(out, level, F, a, b, n, y0, y1, 1.05, {
    slot: 'base',
    wall: court,
    doorAt: n % 2 === 0 ? -1 : Math.floor(n / 2),
  });
  panel(out, 'base', F, a, b, y1, 1.2, 0, court);
  fbox(out, 'stone', F, a, b, 1.11, 1.281, -0.023, 0.24, curb);
}

function facadeMain(out, level) {
  const {
      main: [a, b, v],
    } = layout,
    F = along(v);
  plinth(out, level, F, a, b, 13);
  panel(out, 'ashlar', F, a, b, 1.28, 1.83, 0, granite);
  squaredRow(out, level, F, a, b, 13, 1.83, 3.79, 2.08, { doorAt: 6 });
  panel(out, 'ashlar', F, a, b, 3.79, 5.03, 0, granite);
  roundRow(out, level, F, a, b, 13, 5.03, 7.33, 9.15, 2.26);
  panel(out, 'ashlar', F, a, b, 9.15, 10.32, 0, granite);
  if (level > 0)
    roundRow(out, level, F, a, b, 39, 10.32, 11.61, 12.14, 0.63, {
      tints: [rgb('655c50'), rgb('493f39'), rgb('746150')],
      trim: false,
    });
  else panel(out, 'ashlar', F, a, b, 10.32, 12.14, 0, shift(granite, 0.91));
  panel(out, 'ashlar', F, a, b, 12.14, 13.41, 0, granite);
  fbox(out, 'stone', F, a, b, 12.99, 13.46, -0.016, 0.18, curb);
  if (level > 1) {
    for (let j = 0; j < 57; j++) {
      const x = mix(a + 0.31, b - 0.31, j / 56);
      panel(out, 'glass', F, x - 0.088, x + 0.088, 12.58, 12.74, 0.005, rgb('6a6257'));
    }
    for (let j = 0; j < 40; j++) {
      const x = mix(a + 0.13, b - 0.13, j / 39);
      fbox(
        out,
        'stone',
        F,
        x - 0.105,
        x + 0.105,
        11.17,
        11.43,
        -0.14,
        0.14,
        shift(curb, 0.96 + 0.01 * (j % 4)),
      );
    }
  }
}

function endFront(out, level, a, b, v) {
  const F = along(v);
  plinth(out, level, F, a, b, 2);
  panel(out, 'ashlar', F, a, b, 1.28, 3.1, 0, granite);
  roundRow(out, level, F, a, b, 2, 3.1, 9.52, 12.1, 2.6);
  if (level > 0)
    roundRow(out, level, F, a, b, 10, 12.1, 12.58, 13.75, 0.57, {
      tints: [rgb('6b6459')],
      trim: false,
    });
  else panel(out, 'ashlar', F, a, b, 12.1, 13.75, 0, granite);
  panel(out, 'ashlar', F, a, b, 13.75, 15.25, 0, granite);
  fbox(out, 'stone', F, a, b, 14.35, 14.64, -0.02, 0.165, curb);
}

function projectedTower(out, level, a, b, v, behind) {
  const F = along(v);
  plinth(out, level, F, a, b, 1);
  panel(out, 'ashlar', F, a, b, 1.28, 2.22, 0, granite);
  squaredRow(out, level, F, a, b, 2, 2.22, 3.9, 0.87);
  panel(out, 'ashlar', F, a, b, 3.9, 5.64, 0, granite);
  roundRow(out, level, F, a, b, 2, 5.64, 7.16, 9.51, 1.1);
  panel(out, 'ashlar', F, a, b, 9.51, 14.96, 0, granite);
  block(out, 'ashlar', a, a + 0.25, -6.42, 15.7, behind, v, granite);
  block(out, 'ashlar', b - 0.25, b, -6.42, 15.7, behind, v, granite);
  fbox(out, 'stone', F, a, b, 14.64, 14.94, -0.022, 0.19, curb);
  block(out, 'stone', a - 0.08, b + 0.08, 15.7, 15.92, behind, v + 0.17, curb);
  capRoof(out, level, a - 0.13, b + 0.13, behind - 0.03, v + 0.18, 15.92, 16.78);
  if (level > 1)
    for (const x of [a + 0.27, b - 0.27]) {
      const t = F.P(x, 14.58, 0.11),
        u = F.P(x, -2.55, 0.11);
      beam(out, 'metal', t, u, 0.12, 0.17, rgb('727576'));
    }
}

function capRoof(out, level, a, b, c, d, e, h) {
  const mid = (c + d) * 0.5;
  const da = b - a;
  const hip = Math.min(da * 0.21, (d - c) * 0.34);
  const front = [P(a, e, d), P(b, e, d), P(b - hip, h, mid), P(a + hip, h, mid)];
  const rear = [P(b, e, c), P(a, e, c), P(a + hip, h, mid), P(b - hip, h, mid)];
  quad4(out, 'zinc', ...front, seam);
  quad4(out, 'zinc', ...rear, shift(seam, 0.95));
  tri(out, 'zinc', P(a, e, c), P(a, e, d), P(a + hip, h, mid), seam);
  tri(out, 'zinc', P(b, e, d), P(b, e, c), P(b - hip, h, mid), seam);
  if (level > 0)
    beam(out, 'metal', P(a + hip, h + 0.036, mid), P(b - hip, h + 0.036, mid), 0.11, 0.08, copper);
  if (level > 1) {
    const count = Math.round((b - a) / 3.4);
    for (let j = 1; j < count; j++) {
      const u = mix(a + 0.21, b - 0.21, j / count);
      const q = mix(a + hip, b - hip, j / count);
      beam(
        out,
        'metal',
        P(u, e + 0.032, d - 0.1),
        P(q, h + 0.042, mid),
        0.033,
        0.061,
        shift(seam, 0.87),
      );
      beam(
        out,
        'metal',
        P(u, e + 0.032, c + 0.1),
        P(q, h + 0.042, mid),
        0.033,
        0.061,
        shift(seam, 0.93),
      );
    }
  }
}

function decoratedGable(out, level) {
  const {
      gable: [a, b, v],
    } = layout,
    F = along(v),
    x = (a + b) * 0.5;
  const arc = [
    [a, 13.31],
    [b, 13.31],
    [b - 1.42, 14.26],
    [x + 2.07, 17.21],
    [x + 2.07, 17.53],
    [x - 2.07, 17.53],
    [x - 2.07, 17.21],
    [a + 1.42, 14.26],
  ];
  for (let i = 1; i < arc.length - 1; i++) {
    face(out, 'ashlar', F, 0.085, [arc[0], arc[i], arc[i + 1]], granite);
    face(out, 'ashlar', F, -0.18, [arc[0], arc[i + 1], arc[i]], shift(granite, 0.97));
  }
  for (let i = 0; i < arc.length; i++) {
    const a = arc[i],
      b = arc[(i + 1) % arc.length];
    quad4(
      out,
      'stone',
      F.P(...a, 0.085),
      F.P(...a, -0.18),
      F.P(...b, -0.18),
      F.P(...b, 0.085),
      curb,
    );
  }
  const pts = [...arc.slice(1), arc[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i],
      q = pts[i + 1];
    beam(out, 'stone', F.P(...p, 0.107), F.P(...q, 0.107), 0.16, 0.2, curb);
  }
  // The gable roof returns into the long turbine hall behind the front masonry.
  const back = 3.6,
    near = v - 0.09;
  quad4(
    out,
    'zinc',
    P(a, 13.46, near),
    P(x, 17.4, near),
    P(x, 17.63, back),
    P(a, 15.64, back),
    seam,
  );
  quad4(
    out,
    'zinc',
    P(x, 17.4, near),
    P(b, 13.46, near),
    P(b, 15.64, back),
    P(x, 17.63, back),
    shift(seam, 0.97),
  );
  panel(out, 'ashlar', along(near), a + 0.05, b - 0.05, 13.34, 13.47, 0, granite);
  const profile = [
    [x - 0.77, 13.67],
    [x + 0.77, 13.67],
    [x + 0.906, 14.43],
    [x + 0.905, 15.56],
    [x - 0.905, 15.56],
    [x - 0.905, 14.43],
  ];
  for (let i = 1; i < profile.length - 1; i++)
    face(out, 'stone', F, 0.199, [profile[0], profile[i], profile[i + 1]], shield);
  if (level > 1) {
    const relief = [
      [
        [x - 0.4, 14.21],
        [x - 0.4, 15.08],
      ],
      [
        [x - 0.4, 15.08],
        [x - 0.19, 14.92],
      ],
      [
        [x - 0.4, 14.66],
        [x - 0.15, 14.37],
      ],
      [
        [x + 0.2, 14.19],
        [x + 0.2, 15.06],
      ],
      [
        [x + 0.2, 14.62],
        [x + 0.46, 15.02],
      ],
      [
        [x + 0.2, 14.62],
        [x + 0.47, 14.23],
      ],
    ];
    for (const [p, q] of relief)
      beam(out, 'stone', F.P(...p, 0.23), F.P(...q, 0.23), 0.049, 0.061, shift(shield, 0.84));
    panel(out, 'glass', F, x - 0.27, x + 0.27, 15.73, 16.08, 0.095, rgb('665b50'));
  }
}

function stationShell(out, level) {
  const {
    rear: [a, b, backV, frontV],
    tierX,
  } = layout;
  const sideF = end(b),
    sideG = otherEnd(a),
    rearF = back(backV);
  const v0 = backV + 0.02,
    v1 = frontV - 0.08;
  plinth(out, level, rearF, -b, -a, 14);
  panel(out, 'ashlar', rearF, -b, -a, 1.28, 5.06, 0, granite);
  roundRow(out, level, rearF, -b, -a, 14, 5.06, 9.3, 12.1, 2.77, {
    tints: [rgb('716c60'), rgb('69685f'), rgb('827565')],
  });
  panel(out, 'ashlar', rearF, -b, -a, 12.1, 15.3, 0, granite);
  for (const [F, x0, x1] of [
    [sideF, -v1, -v0],
    [sideG, v0, v1],
  ]) {
    plinth(out, level, F, x0, x1, 3);
    panel(out, 'ashlar', F, x0, x1, 1.28, 4.16, 0, granite);
    roundRow(out, level, F, x0, x1, 4, 4.16, 9.58, 12.14, 2.72);
    panel(out, 'ashlar', F, x0, x1, 12.14, 15.25, 0, granite);
  }
  for (const [x0, x1] of tierX) endFront(out, level, x0, x1, frontV);
  block(out, 'ashlar', a, b, 14.88, 15.36, backV, frontV, granite, true);
  capRoof(out, level, a - 0.16, b + 0.16, backV - 0.17, frontV + 0.13, 15.37, 20.31);
  const [q, r, v] = layout.main;
  const inner = frontV - 0.11;
  slabCanopy(out, level, q, r, inner, v + 0.13);
}

function slabCanopy(out, level, a, b, c, d) {
  // The lower north aisle meets the taller hall behind its single standing-seam pitch.
  quad4(out, 'zinc', P(a, 13.44, d), P(b, 13.44, d), P(b, 15.14, c), P(a, 15.14, c), seam);
  if (level > 1)
    for (let i = 0; i < 25; i++) {
      const x = mix(a + 0.25, b - 0.25, i / 24);
      beam(out, 'metal', P(x, 13.48, d - 0.09), P(x, 15.181, c + 0.02), 0.043, 0.056, seam);
    }
}

function model(out, level) {
  stationShell(out, level);
  facadeMain(out, level);
  for (const [a, b, v] of layout.towers) projectedTower(out, level, a, b, v, 8.94);
  decoratedGable(out, level);
}

export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
