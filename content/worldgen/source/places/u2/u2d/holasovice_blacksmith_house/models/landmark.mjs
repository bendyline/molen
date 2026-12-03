import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.95),
  trim: surface('trim', 'plaster_lime', 0.91),
  stone: surface('foundation', 'stone_granite', 0.98),
  tile: surface('roof', 'tile_ceramic', 0.91),
  wood: surface('door', 'wood_plain', 0.85),
};
const colors = palette({
  wall: 'f3c083',
  trim: 'f4e9d8',
  sill: 'cbb38f',
  reveal: 'b68955',
  stone: '8b8c87',
  stoneLow: 'aa9576',
  tile: 'd0795d',
  ridge: 'b3614c',
  wood: '6a4432',
  stave: '82553a',
  shadow: '3c3934',
  glass: '555953',
  glassLight: '656961',
  gutter: '54473d',
  plaque: 'c39868',
  chimney: 'ece4d4',
  flashing: '90513e',
});
const { outline, base, eave, ridge, stockLocalCornerHeights: grade } = site;
const orient = areaSign(outline);
const walls = outline.map((p, i) => edge(p, outline[(i + 1) % 4], orient));
const east = walls[0],
  south = walls[3];
const up = [0, 1, 0];
const interval = (wall, center, width, low, high, depth, kind) => ({
  l: wall.length * center - width / 2,
  r: wall.length * center + width / 2,
  low,
  high,
  depth,
  kind,
});
const mainWindows = [0.223, 0.503, 0.783].map((t) =>
  interval(east, t, 0.98, 0.86, 2.18, 0.13, 'window'),
);
const vents = [0.384, 0.621].map((t) => interval(east, t, 0.42, 3.86, 4.29, 0.12, 'vent'));
const doors = site.entranceNodes.map(({ edgeFraction, threshold, name }, i) =>
  interval(
    south,
    edgeFraction,
    i === 0 ? 1.09 : 0.86,
    threshold,
    2.37,
    i === 0 ? 0.085 : 0.3,
    name,
  ),
);
const shopWindows = [
  interval(south, 0.481, 1.19, 0.7, 2.36, 0.105, 'window'),
  interval(south, 0.783, 1.69, 0.45, 2.35, 0.13, 'display'),
];

function wallFace(out, w, profile, openings, slot, color, project = 0) {
  const corners = [...profile],
    holes = [];
  for (const { l, r, low, high } of openings) {
    holes.push(corners.length);
    corners.push([l, low], [r, low], [r, high], [l, high]);
  }
  const cells = earcut(corners.flat(), holes);
  for (let i = 0; i < cells.length; i += 3)
    face(
      out,
      slot,
      cells.slice(i, i + 3).map((k) => w.p(...corners[k], project)),
      w.normal,
      color,
    );
}
function facade(out, index, openings) {
  const w = walls[index],
    l = w.length;
  const cap = index % 2 === 0 ? [[l / 2, ridge]] : [];
  wallFace(
    out,
    w,
    [[0, base], [l, base], [l, eave], ...cap, [0, eave]],
    openings,
    'wall',
    colors.wall,
  );
  const h0 = grade[index] + 0.49,
    h1 = grade[(index + 1) % 4] + 0.49;
  const paintTop = (u) => mix(h0, h1, u / l);
  const breaks = [
    0,
    ...openings.filter((o) => o.low < paintTop((o.l + o.r) / 2)).flatMap((o) => [o.l, o.r]),
    l,
  ].sort((a, b) => a - b);
  for (let i = 0; i < breaks.length - 1; i++) {
    const a = breaks[i],
      b = breaks[i + 1];
    const upper = openings.find((o) => o.l <= a && o.r >= b && o.low < paintTop((o.l + o.r) / 2));
    face(
      out,
      'stone',
      [
        w.p(a, base, 0.008),
        w.p(b, base, 0.008),
        w.p(b, upper?.low ?? paintTop(b), 0.008),
        w.p(a, upper?.low ?? paintTop(a), 0.008),
      ],
      w.normal,
      colors.stone,
    );
    if (!upper)
      face(
        out,
        'stone',
        [
          w.p(a, base, 0.013),
          w.p(b, base, 0.013),
          w.p(b, paintTop(b) - 0.43, 0.013),
          w.p(a, paintTop(a) - 0.43, 0.013),
        ],
        w.normal,
        colors.stoneLow,
      );
  }
}
function niche(out, w, o, lod, white) {
  const { l, r, low, high, depth, kind } = o;
  const d = -depth;
  const door = kind === 'WC' || kind === 'shop';
  const vent = kind === 'vent';
  const planar = [
    [l, low],
    [r, low],
    [r, high],
    [l, high],
  ];
  const tangent = w.p(1, 0).map((v, i) => v - w.p(0, 0)[i]);
  const normals = [up, tangent.map((v) => -v), [0, -1, 0], tangent];
  for (let i = 0; i < 4; i++) {
    const a = planar[i],
      b = planar[(i + 1) % 4];
    const lip = door && i === 0 ? 0.065 : 0;
    face(
      out,
      i === 0 && door ? 'stone' : 'wall',
      [w.p(...a, lip), w.p(...b, lip), w.p(...b, d), w.p(...a, d)],
      normals[i],
      i === 0 && door ? colors.sill : colors.reveal,
    );
  }
  panel(out, 'wood', w, l, r, low, high, d, door ? colors.wood : colors.shadow);
  const pad = vent ? 0.075 : 0.087;
  if (white) {
    for (const [a, b] of [
      [l - pad, l],
      [r, r + pad],
    ])
      panel(out, 'trim', w, a, b, low - pad, high + pad, 0.022, colors.trim);
    for (const [a, b] of [
      [low - pad, low],
      [high, high + pad],
    ])
      panel(out, 'trim', w, l, r, a, b, 0.022, colors.trim);
  }
  if (!door) {
    const border = vent ? 0.044 : 0.066;
    const frame = 0.03 + d;
    for (const [a, b] of [
      [l, l + border],
      [r - border, r],
    ])
      panel(out, 'wood', w, a, b, low, high, frame, colors.wood);
    for (const [a, b] of [
      [low, low + border],
      [high - border, high],
    ])
      panel(out, 'wood', w, l + border, r - border, a, b, frame, colors.wood);
    if (vent) {
      const count = [2, 4, 6, 7][lod];
      for (let i = 1; i <= count; i++) {
        const y = mix(low + 0.035, high - 0.035, (i - 0.29) / count);
        panel(out, 'wood', w, l + 0.042, r - 0.042, y - 0.018, y + 0.014, d + 0.041, colors.stave);
      }
      return;
    }
    const widthFrames = kind === 'display' ? [0.3, 0.66] : [0.5];
    panel(
      out,
      'wood',
      w,
      l + border,
      r - border,
      low + border,
      high - border,
      d + 0.006,
      colors.glass,
    );
    const barY = kind === 'display' ? [0.3, 0.75] : [0.34, 0.67];
    for (const f of barY) {
      const y = mix(low, high, f);
      panel(out, 'wood', w, l + border, r - border, y - 0.022, y + 0.022, d + 0.049, colors.stave);
    }
    for (const f of widthFrames) {
      const x = mix(l, r, f);
      panel(
        out,
        'wood',
        w,
        x - 0.024,
        x + 0.024,
        low + border,
        high - border,
        d + 0.052,
        colors.wood,
      );
    }
    if (kind === 'display' && lod > 0)
      for (const f of [0.16, 0.45, 0.82]) {
        const x = mix(l, r, f);
        panel(
          out,
          'wood',
          w,
          x - 0.017,
          x + 0.017,
          mix(low, high, 0.75),
          high - border,
          d + 0.057,
          colors.wood,
        );
      }
    if (lod > 1)
      panel(
        out,
        'wood',
        w,
        l + 0.16,
        r - 0.1,
        high - 0.1,
        high - 0.071,
        d + 0.017,
        colors.glassLight,
      );
    return;
  }
  if (kind === 'shop')
    panel(out, 'wood', w, l + 0.11, r - 0.105, low + 0.85, high - 0.13, d + 0.015, colors.glass);
  for (const f of kind === 'shop' ? [0.18, 0.34, 0.63] : [0.2, 0.39, 0.57, 0.77]) {
    const mid = (l + r) / 2,
      y = mix(low, high, f);
    for (const [a, b] of [
      [l + 0.1, mid - 0.03],
      [mid + 0.03, r - 0.1],
    ]) {
      panel(out, 'wood', w, a, b, y - 0.048, y + 0.048, d + 0.013, colors.shadow);
      panel(out, 'wood', w, a + 0.023, b - 0.023, y - 0.019, y + 0.03, d + 0.019, colors.stave);
    }
  }
  if (lod > 0)
    panel(out, 'wood', w, r - 0.2, r - 0.125, low + 1, low + 1.065, d + 0.06, colors.sill);
}
function rakeBand(out, w, a, b, lod) {
  const count = [0, 15, 25, 32][lod];
  const run = [b[0] - a[0], b[1] - a[1]],
    length = Math.hypot(...run);
  const normal = [run[1] / length, -run[0] / length];
  const lifted = (p, deep) => p.map((v, i) => v + normal[i] * deep);
  const p = (v) => w.p(...v, 0.031);
  face(out, 'trim', [p(a), p(b), p(lifted(b, 0.076)), p(lifted(a, 0.076))], w.normal, colors.trim);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      u = (n) => [mix(a[0], b[0], n), mix(a[1], b[1], n)];
    const c = u(t),
      p1 = u(t - 0.43 / count),
      p2 = u(t + 0.43 / count);
    face(
      out,
      'trim',
      [
        p(lifted(p1, 0.071)),
        p(lifted(p2, 0.071)),
        p(lifted(u(t + 0.22 / count), 0.13)),
        p(lifted(c, 0.152)),
        p(lifted(u(t - 0.22 / count), 0.13)),
      ],
      w.normal,
      colors.trim,
    );
  }
}
const strokes = {
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.23, 0.42],
      [0.77, 0.42],
    ],
  ],
  C: [
    [
      [0.94, 0.92],
      [0.65, 1],
      [0.22, 0.94],
      [0, 0.7],
      [0, 0.27],
      [0.22, 0.06],
      [0.65, 0],
      [0.94, 0.08],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  K: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0.95, 1],
      [0, 0.45],
      [1, 0],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.92, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  O: [
    [
      [0.25, 0],
      [0.75, 0],
      [1, 0.26],
      [1, 0.74],
      [0.75, 1],
      [0.25, 1],
      [0, 0.74],
      [0, 0.26],
      [0.25, 0],
    ],
  ],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.78, 1],
      [1, 0.78],
      [0.78, 0.54],
      [0, 0.54],
    ],
  ],
  W: [
    [
      [0, 1],
      [0.26, 0],
      [0.52, 0.69],
      [0.76, 0],
      [1, 1],
    ],
  ],
  V: [
    [
      [0, 1],
      [0.5, 0],
      [1, 1],
    ],
  ],
  Á: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.23, 0.42],
      [0.77, 0.42],
    ],
    [
      [0.57, 1.14],
      [0.82, 1.36],
    ],
  ],
};
function lettering(out, w, word, center, y, sz, width, color) {
  const u0 = center - (sz * 0.81 * word.length) / 2;
  for (const [i, ch] of [...word].entries())
    for (const row of strokes[ch])
      for (let j = 1; j < row.length; j++) {
        const place = ([x, v]) => w.p(u0 + (i * 0.81 + x * 0.61) * sz, y + v * sz, 0.042);
        beam(out, 'trim', place(row[j - 1]), place(row[j]), width, 0.009, color);
      }
}
function detailGable(out, lod) {
  const w = east,
    l = w.length;
  const fascia = eave - 0.09;
  panel(out, 'trim', w, 0, l, fascia - 0.12, fascia + 0.022, 0.036, colors.trim);
  for (const [a, b] of [
    [0, 0.17],
    [l - 0.17, l],
  ])
    panel(out, 'trim', w, a, b, grade[0] + 0.48, fascia, 0.025, colors.trim);
  rakeBand(out, w, [0, eave - 0.05], [l / 2, ridge - 0.003], lod);
  rakeBand(out, w, [l / 2, ridge - 0.003], [l, eave - 0.05], lod);
  if (lod > 0) {
    const count = [0, 32, 59, 84][lod];
    for (let i = 0; i < count; i++) {
      const x = (l * (i + 0.5)) / count,
        dx = (l * 0.34) / count;
      face(
        out,
        'trim',
        [
          w.p(x - dx, fascia - 0.11, 0.038),
          w.p(x + dx, fascia - 0.11, 0.038),
          w.p(x, fascia - 0.17, 0.038),
        ],
        w.normal,
        colors.trim,
      );
    }
    for (const { l, r, high } of mainWindows) {
      const x = (l + r) / 2;
      face(
        out,
        'trim',
        [
          w.p(x - 0.07, high + 0.078, 0.033),
          w.p(x + 0.07, high + 0.078, 0.033),
          w.p(x, high + 0.214, 0.033),
        ],
        w.normal,
        colors.trim,
      );
    }
    const radius = 0.295,
      cym = 4.07;
    const leaves = lod === 1 ? 9 : lod === 2 ? 16 : 24;
    for (let i = 0; i < leaves; i++) {
      const th = ((i + 0.25) * 2 * Math.PI) / leaves;
      const u = l / 2 + Math.cos(th) * radius,
        y = cym + Math.sin(th) * radius;
      const a = w.p(u - 0.037 * Math.sin(th), y + 0.037 * Math.cos(th), 0.034);
      const b = w.p(u + 0.037 * Math.sin(th), y - 0.037 * Math.cos(th), 0.034);
      face(
        out,
        'trim',
        [
          a,
          w.p(u + 0.063 * Math.cos(th), y + 0.063 * Math.sin(th), 0.034),
          b,
          w.p(u - 0.04 * Math.cos(th), y - 0.04 * Math.sin(th), 0.034),
        ],
        w.normal,
        colors.trim,
      );
    }
    if (lod > 1) {
      lettering(out, w, 'WP', l / 2, 4.11, 0.155, 0.013, colors.trim);
      panel(out, 'trim', w, l / 2 - 0.16, l / 2 + 0.16, 4.067, 4.085, 0.039, colors.trim);
      lettering(out, w, 'KOLONIÁL', l / 2, 3.22, 0.3, 0.017, colors.plaque);
      lettering(out, south, 'WC', (doors[0].l + doors[0].r) / 2, 2.43, 0.135, 0.011, colors.gutter);
    }
  }
}
function roof(out, lod) {
  const f = (i, t, y, sc = 0) => walls[i].p(walls[i].length * t, y, sc);
  const extend = (v, delta, scale) => v.map((x, i) => x + scale * delta[i]);
  const near = [
    f(0, -0.041, eave - 0.025, 0.09),
    f(0, 0.5, ridge + 0.09, 0.09),
    f(0, 1.041, eave - 0.025, 0.09),
  ];
  const far = [
    f(2, 1.041, eave - 0.025, 0.09),
    f(2, 0.5, ridge + 0.09, 0.09),
    f(2, -0.041, eave - 0.025, 0.09),
  ];
  const thickness = [0, -0.117, 0],
    lowered = (v) => extend(v, thickness, 1);
  for (const i of [0, 1]) {
    const top = [near[i], far[i], far[i + 1], near[i + 1]];
    face(out, 'tile', top, up, colors.tile);
    face(out, 'tile', top.map(lowered), [0, -1, 0], colors.ridge);
    for (const [a, b] of [
      [near[i], near[i + 1]],
      [far[i], far[i + 1]],
    ])
      face(
        out,
        'tile',
        [a, b, lowered(b), lowered(a)],
        a === near[i] ? east.normal : walls[2].normal,
        colors.ridge,
      );
  }
  for (const i of [0, 2]) {
    const a = near[i],
      b = far[i],
      normal = walls[i === 0 ? 3 : 1].normal;
    face(out, 'tile', [a, b, lowered(b), lowered(a)], normal, colors.ridge);
    beam(
      out,
      'wood',
      extend(lowered(a), normal, 0.037),
      extend(lowered(b), normal, 0.037),
      0.108,
      0.095,
      colors.gutter,
    );
    if (lod > 0) {
      const corner = i === 0 ? 0 : 1;
      const [x, z] = outline[corner];
      const atWall = (y) => extend(extend([x, y, z], normal, 0.041), east.normal, 0.037);
      const elbow = atWall(eave - 0.43);
      beam(out, 'wood', extend(lowered(a), normal, 0.025), elbow, 0.071, 0.071, colors.gutter);
      beam(out, 'wood', elbow, atWall(grade[corner] + 0.07), 0.071, 0.071, colors.gutter);
    }
  }
  beam(out, 'tile', near[1], far[1], lod === 0 ? 0.12 : 0.15, 0.14, colors.ridge);
  const stack = east.p(east.length * 0.422, 0, -site.depth * 0.525);
  box(
    out,
    'tile',
    [stack[0] - 0.31, ridge - 0.73, stack[2] - 0.32],
    [stack[0] + 0.31, ridge - 0.28, stack[2] + 0.32],
    colors.flashing,
  );
  box(
    out,
    'trim',
    [stack[0] - 0.24, ridge - 0.66, stack[2] - 0.245],
    [stack[0] + 0.24, ridge + 0.65, stack[2] + 0.245],
    colors.chimney,
  );
  box(
    out,
    'trim',
    [stack[0] - 0.277, ridge + 0.65, stack[2] - 0.277],
    [stack[0] + 0.277, ridge + 0.745, stack[2] + 0.277],
    colors.trim,
  );
  const bonnet = (x, y, z) => [stack[0] + x, ridge + y, stack[2] + z];
  const high = 0.953;
  const eaveTop = 0.782;
  for (const s of [-1, 1]) {
    const peak = bonnet(s * 0.3, high, 0);
    const a = bonnet(s * 0.3, eaveTop, -0.3);
    const b = bonnet(s * 0.3, eaveTop, 0.3);
    const inset = ([, y, z]) => [stack[0] + s * 0.29, y - 0.031, z];
    face(out, 'wood', [inset(a), inset(b), inset(peak)], [s, 0, 0], colors.gutter);
    const far = (p) => [p[0] - s * 0.6, p[1], p[2]];
    const start = s < 0 ? a : b;
    face(out, 'tile', [start, far(start), far(peak), peak], up, colors.ridge);
  }
  if (lod > 0)
    box(
      out,
      'trim',
      [stack[0] - 0.258, ridge + 0.43, stack[2] - 0.258],
      [stack[0] + 0.258, ridge + 0.491, stack[2] + 0.258],
      colors.trim,
    );
}
function build(out, lod) {
  facade(out, 0, [...mainWindows, ...vents]);
  facade(out, 1, []);
  facade(out, 2, []);
  facade(out, 3, [...doors, ...shopWindows]);
  for (const o of [...mainWindows, ...vents]) niche(out, east, o, lod, true);
  for (const o of [...doors, ...shopWindows]) niche(out, south, o, lod, false);
  detailGable(out, lod);
  roof(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
