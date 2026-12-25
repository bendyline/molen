import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.79, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.87, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.08 },
  wood: { graph: 'wood_vertical', slot: 'door', roughness: 0.74, metallic: 0 },
  dark: {
    localRef: 'palette:#ffffff',
    name: 'clock and recess glazing',
    slot: 'window',
    roughness: 0.54,
    metallic: 0.05,
  },
};
const yellow = rgb('dcb968'),
  light = rgb('e4cb8d'),
  cornice = rgb('cfa858'),
  white = rgb('dad9d1'),
  whiteTrim = rgb('c9c8c0'),
  statue = rgb('eceded'),
  stone = rgb('858a8c'),
  frame = rgb('6e7377'),
  tile = rgb('9a5a49'),
  rib = rgb('c8c0b2'),
  pane = rgb('39434b'),
  shade = rgb('33302d'),
  door = rgb('4a3428'),
  ball = rgb('5b5d60'),
  ink = rgb('23262a');

// Half width and half length of OSM way 151427298; the church floor stands on eight steps.
const W = 14.5,
  L = 37.4,
  F = 1.2,
  // Rear end of the tall nave (OSM building parts 1158290438 and 1158290439).
  JOIN = -8.8,
  FOOT = -1.6;
const FRONT = facade([0, 36.9], [1, 0]);
const RIGHT = facade([W, 0], [0, -1]);
const LEFT = facade([-W, 0], [0, 1]);
const REAR = facade([0, -L], [-1, 0]);

/** A band that runs round a rectangular block, with an optional second, wider lip. */
function band(out, x0, z0, x1, z1, y0, y1, over, color, slot = 'trim') {
  abox(out, slot, [x0 - over, y0, z0 - over], [x1 + over, y1, z1 + over], color);
}
function hipRoof(out, x0, x1, z0, z1, y, top, color, { gableFront = false } = {}) {
  const c = (x0 + x1) / 2,
    r0 = z0,
    r1 = z1;
  quad4(out, 'roof', [x0, y, z1], [c, top, r1], [c, top, r0], [x0, y, z0], color);
  quad4(out, 'roof', [x1, y, z0], [c, top, r0], [c, top, r1], [x1, y, z1], color);
  tri(out, 'plaster', [x1, y, z0], [x0, y, z0], [c, top, r0], white);
  if (gableFront) tri(out, 'plaster', [x0, y, z1], [x1, y, z1], [c, top, r1], white);
}
/** A standing white figure: plinth, robe, shoulders and head. */
function figure(out, x, y, z, height, detail, wings = 0) {
  const s = height / 3.2,
    n = detail === 2 ? 7 : 5;
  if (detail < 2) {
    // From a distance a statue is one tapered white stroke.
    const body = [
      [y, 0.52 * s, 0.45 * s],
      [y + 2.35 * s, 0.4 * s, 0.32 * s],
      [y + 3.12 * s, 0.14 * s, 0.14 * s],
    ];
    lathe(out, 'trim', [x, z], detail ? body : [body[0], body[2]], 4, statue);
    if (!detail || !wings) return;
  }
  if (detail === 2)
    abox(
      out,
      'trim',
      [x - 0.55 * s, y, z - 0.5 * s],
      [x + 0.55 * s, y + 0.28 * s, z + 0.5 * s],
      statue,
    );
  if (detail === 2)
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y + 0.28 * s, 0.5 * s, 0.42 * s],
        [y + 1.35 * s, 0.38 * s, 0.33 * s],
        [y + 2.25 * s, 0.5 * s, 0.32 * s],
        [y + 2.6 * s, 0.2 * s, 0.18 * s],
        [y + 2.75 * s, 0.22 * s, 0.22 * s],
        [y + 3.12 * s, 0.13 * s, 0.13 * s],
      ],
      n,
      statue,
    );
  if (!wings) return;
  // The trumpeting angels over the clock stage: one spread wing and a long trumpet.
  const w = wings;
  const wing = [
    [x + w * 0.1, y + 1.7 * s, z - 0.2],
    [x + w * 2.05, y + 2.35 * s, z - 0.35],
    [x + w * 1.9, y + 2.95 * s, z - 0.35],
    [x + w * 0.1, y + 2.5 * s, z - 0.2],
  ];
  quad4(out, 'trim', ...wing, statue);
  quad4(out, 'trim', ...wing.map(([a, b, c]) => [a, b, c - 0.12]).reverse(), statue);
  if (detail === 2)
    abox(
      out,
      'metal',
      [Math.min(x, x - w * 1.7), y + 2.62 * s, z - 0.05],
      [Math.max(x, x - w * 1.7), y + 2.74 * s, z + 0.07],
      ink,
    );
}
/** A grey framed panel with a pale relief field. */
function panel(out, u, y0, w, h, detail, dep = 0) {
  fbox(out, 'step', FRONT, u - w / 2, u + w / 2, y0, y0 + h, dep, dep + 0.1, frame);
  if (detail === 2)
    fbox(
      out,
      'plaster',
      FRONT,
      u - w / 2 + 0.2,
      u + w / 2 - 0.2,
      y0 + 0.2,
      y0 + h - 0.2,
      dep + 0.05,
      dep + 0.14,
      light,
    );
}
function pilaster(out, Fc, u, w, y0, y1, d, color, detail) {
  fbox(out, 'plaster', Fc, u - w / 2, u + w / 2, y0, y1, 0, d, color);
  if (detail < 2) return;
  fbox(out, 'trim', Fc, u - w / 2 - 0.16, u + w / 2 + 0.16, y1 - 0.95, y1, 0, d + 0.14, color);
  fbox(out, 'trim', Fc, u - w / 2 - 0.16, u + w / 2 + 0.16, y0, y0 + 0.5, 0, d + 0.14, color);
}
/** A round arch over a base line: the half-moon windows of the side walls. */
function lunette(out, Fc, u, y, r, detail) {
  if (detail < 2) {
    for (const [R, d, slot, color] of [
      [r + 0.5, 0.04, 'trim', whiteTrim],
      [r, 0.09, 'dark', pane],
    ])
      fan(
        out,
        slot,
        Array.from({ length: 7 }, (_, i) =>
          Fc.P(u + R * Math.cos((i / 6) * Math.PI), y + R * Math.sin((i / 6) * Math.PI), d),
        ),
        color,
      );
    return;
  }
  opening(out, Fc, u, y - 0.15, 2 * r, r + 0.15, {
    head: 'round',
    glassSlot: 'dark',
    glass: pane,
    frameSlot: 'trim',
    frame: whiteTrim,
    frameWidth: 0.55,
    frameDepth: 0.16,
    sill: false,
    d: 0.05,
  });
}
function wallWindow(out, Fc, u, y, w, h, detail, glass = pane) {
  if (detail < 2) {
    fbox(out, 'step', Fc, u - w / 2 - 0.2, u + w / 2 + 0.2, y, y + h + 0.2, 0, 0.05, frame);
    const p = [
      [u - w / 2, y],
      [u + w / 2, y],
      [u + w / 2, y + h],
      [u - w / 2, y + h],
    ].map(([a, b]) => Fc.P(a, b, 0.1));
    quad4(out, 'dark', ...p, glass);
    return;
  }
  opening(out, Fc, u, y, w, h, {
    head: 'tudor',
    rise: 0.3,
    glassSlot: 'dark',
    glass,
    frameSlot: 'step',
    frame,
    frameWidth: 0.24,
    frameDepth: 0.14,
    sill: false,
    mullions: 1,
    mullionColor: shade,
    d: 0.04,
  });
}

function sides(out, detail) {
  const bay = (L - JOIN) / 5;
  for (const [Fc, s] of [
    [RIGHT, -1],
    [LEFT, 1],
  ]) {
    for (let i = 0; i < 5; i++) {
      const z = L - (i + 0.5) * bay,
        u = s * z,
        own = i === 0;
      if (detail === 0) {
        // Far away only the upper windows and the half-moons under them still read.
        for (const [y0, y1, w] of [
          [9.7, 12.7, 1.6],
          [6.7, 8.5, 3.2],
        ])
          quad4(
            out,
            'dark',
            Fc.P(u - w / 2, y0, 0.05),
            Fc.P(u + w / 2, y0, 0.05),
            Fc.P(u + w / 2, y1, 0.05),
            Fc.P(u - w / 2, y1, 0.05),
            pane,
          );
        continue;
      }
      lunette(out, Fc, u, 6.6, 1.85, detail);
      wallWindow(out, Fc, u, 9.75, 1.55, 3, detail);
      wallWindow(
        out,
        Fc,
        u,
        own ? 1.6 : 2.2,
        own ? 2 : 1.35,
        own ? 3.9 : 2.7,
        detail,
        own ? door : pane,
      );
      if (detail === 2) fbox(out, 'metal', Fc, u - 1.05, u + 1.05, 9.6, 10.6, 0.3, 0.36, ink);
      pilaster(
        out,
        Fc,
        s * (L - i * bay - (own ? 0.75 : 0)),
        1.35,
        3,
        13.3,
        0.32,
        own ? yellow : white,
        detail,
      );
    }
    if (detail === 0) continue;
    pilaster(out, Fc, s * (JOIN + 0.7), 1.35, 3, 13.3, 0.32, white, detail);
    pilaster(out, Fc, s * (L - bay + 1.4), 1.2, 3, 13.3, 0.34, yellow, detail);
    // String courses at the foot of the half-moons and under the upper windows.
    fbox(
      out,
      'trim',
      Fc,
      Math.min(s * JOIN, s * (L - bay)),
      Math.max(s * JOIN, s * (L - bay)),
      6.2,
      6.55,
      0,
      0.22,
      whiteTrim,
    );
    fbox(
      out,
      'trim',
      Fc,
      Math.min(s * JOIN, s * (L - bay)),
      Math.max(s * JOIN, s * (L - bay)),
      9.05,
      9.4,
      0,
      0.22,
      whiteTrim,
    );
    fbox(
      out,
      'trim',
      Fc,
      Math.min(s * -L, s * JOIN),
      Math.max(s * -L, s * JOIN),
      6.2,
      6.55,
      0,
      0.22,
      whiteTrim,
    );
    for (let i = 0; i < 4; i++) {
      const u = s * (JOIN - (i + 0.5) * ((L + JOIN) / 4));
      lunette(out, Fc, u, 6.6, 1.75, detail);
      wallWindow(out, Fc, u, 2.2, 1.35, 2.6, detail);
    }
  }
}

function rear(out, detail) {
  // The low rear rooms wrap round a gabled chancel with a narrow pedimented centre.
  abox(out, 'plaster', [-W, FOOT, -L], [W, 10.2, JOIN + 0.3], white);
  band(out, -W, -L, W, JOIN - 0.7, 10.1, 10.75, 0.45, whiteTrim);
  abox(out, 'plaster', [-W + 0.1, 10.7, -L + 0.1], [W - 0.1, 11.7, JOIN + 0.2], white);
  for (const s of [-1, 1]) {
    const a = s * (W - 0.5),
      b = s * 5.6;
    const p = [
      [a, 11.75, -L + 0.4],
      [a, 11.75, JOIN],
      [b, 14.4, JOIN],
      [b, 14.4, -L + 0.4],
    ];
    quad4(out, 'roof', ...(s > 0 ? p.reverse() : p), tile);
  }
  abox(out, 'plaster', [-5.7, 10, -L - 0.12], [5.7, 15.2, JOIN + 0.2], white);
  hipRoof(out, -5.95, 5.95, -L - 0.2, JOIN + 0.2, 15.2, 18.6, tile);
  abox(out, 'plaster', [-2.9, FOOT, -L - 0.55], [2.9, 16.9, -L + 0.6], white);
  abox(out, 'trim', [-3.3, 16.4, -L - 0.95], [3.3, 17.1, -L + 0.9], whiteTrim);
  tri(out, 'plaster', [3.1, 17.1, -L - 0.7], [-3.1, 17.1, -L - 0.7], [0, 18.7, -L - 0.7], white);
  tri(out, 'plaster', [-3.1, 17.1, -L + 0.7], [3.1, 17.1, -L + 0.7], [0, 18.7, -L + 0.7], white);
  for (const s of [-1, 1]) {
    const q = [
      [s * 3.1, 17.1, -L - 0.7],
      [0, 18.7, -L - 0.7],
      [0, 18.7, -L + 0.7],
      [s * 3.1, 17.1, -L + 0.7],
    ];
    quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), whiteTrim);
  }
  if (detail) {
    fbox(out, 'trim', REAR, -W, W, 6.2, 6.55, 0, 0.22, whiteTrim);
    for (const u of [-8.8, 8.8]) {
      lunette(out, REAR, u, 6.6, 2.2, detail);
      wallWindow(out, REAR, u, 2.2, 1.35, 2.6, detail);
    }
  }
  // Dome over the crossing (centre and tile colour from OSM part 1158290441 and the 2008 photograph).
  const n = [8, 14, 24][detail],
    z = -14.1;
  abox(out, 'plaster', [-4.85, 15, z - 5], [4.85, 17.3, z + 5], white);
  lathe(
    out,
    'plaster',
    [0, z],
    [
      [17.2, 4, 4],
      [20.3, 4, 4],
    ],
    n,
    white,
  );
  lathe(
    out,
    'trim',
    [0, z],
    [
      [20.2, 4.3, 4.3],
      [20.9, 4.3, 4.3],
    ],
    n,
    whiteTrim,
  );
  const cap = [
    [20.9, 3.85, 3.85],
    [22.4, 3.62, 3.62],
    [23.8, 2.85, 2.85],
    [24.8, 1.7, 1.7],
    [25.2, 0.9, 0.9],
  ];
  lathe(out, 'roof', [0, z], detail ? cap : [cap[0], cap[2], cap[4]], n, tile);
  if (detail)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      for (let j = 0; j + 1 < cap.length; j++) {
        const at = (k, d) => {
          const r = cap[k][1] + 0.08;
          return [Math.cos(a + d / r) * r, cap[k][0] + 0.05, z + Math.sin(a + d / r) * r];
        };
        quad4(out, 'trim', at(j, 0.2), at(j, -0.2), at(j + 1, -0.2), at(j + 1, 0.2), rib);
      }
    }
  lathe(
    out,
    'trim',
    [0, z],
    [
      [25.1, 0.9, 0.9],
      [26.6, 0.7, 0.7],
    ],
    detail ? 8 : 5,
    whiteTrim,
  );
  if (detail) figure(out, 0, 26.6, z, 3, detail);
}

function front(out, detail) {
  // Ground storey: plinth, wall, four attached columns, corner pilasters and entablature.
  abox(out, 'step', [-W, FOOT, 27], [W, F + 2, 36.95], stone);
  abox(out, 'plaster', [-W + 0.05, F, 28.2], [W - 0.05, 14.1, 36.9], yellow);
  for (const x of [-13.5, -8.9, 8.9, 13.5]) {
    abox(out, 'step', [x - 0.95, FOOT, 36.8], [x + 0.95, F + 1.98, 37.55], stone);
    pilaster(out, FRONT, x, 1.6, F + 2, 14.1, 0.42, yellow, detail);
  }
  const cols = [-7.15, -3.15, 3.15, 7.15];
  for (const x of cols) {
    abox(out, 'step', [x - 0.98, FOOT, 36.7], [x + 0.98, F + 1.98, 38.55], stone);
    lathe(
      out,
      'plaster',
      [x, 37.6],
      [
        [F + 1.98, 0.92, 0.92],
        [F + 2.5, 0.8, 0.8],
        [12.95, 0.68, 0.68],
      ],
      [5, 8, 16][detail],
      yellow,
      { capTop: false },
    );
    if (detail) abox(out, 'trim', [x - 0.86, 12.85, 36.8], [x + 0.86, 13.55, 38.42], light);
  }
  band(out, -W, 28.2, W, 37.3, 14, 15.75, 0.12, yellow, 'plaster');
  band(out, -W, 28.2, W, 37.3, 15.7, 16.75, 0.75, cornice);
  abox(out, 'plaster', [-8.2, 13.5, 36.9], [8.2, 15.8, 38.5], yellow);
  abox(out, 'trim', [-8.85, 15.7, 37], [8.85, 16.78, 39.15], cornice);
  // Pediment over the four columns.
  const zf = 38.55,
    zb = 36.6,
    apex = 20.0;
  tri(out, 'plaster', [-8.6, 16.75, zf], [8.6, 16.75, zf], [0, apex, zf], yellow);
  for (const s of [-1, 1]) {
    const e = [s * 9, 16.75],
      a = [0, apex + 0.12];
    const t = 0.62;
    const strip = (z0, z1, y0, y1) => {
      const q = [
        [e[0], e[1] + y1, z0],
        [a[0], a[1] + y1, z0],
        [a[0], a[1] + y1, z1],
        [e[0], e[1] + y1, z1],
      ];
      quad4(out, 'trim', ...(s > 0 ? q.reverse() : q), cornice);
      const f = [
        [e[0], e[1] + y0, z1],
        [a[0], a[1] + y0, z1],
        [a[0], a[1] + y1, z1],
        [e[0], e[1] + y1, z1],
      ];
      quad4(out, 'trim', ...(s > 0 ? f.reverse() : f), cornice);
    };
    strip(zb, 39.15, 0, t);
  }
  if (detail === 2)
    tri(
      out,
      'trim',
      [-2.5, 17.35, zf + 0.06],
      [2.5, 17.35, zf + 0.06],
      [0, 18.5, zf + 0.06],
      statue,
    );
  if (detail) {
    fbox(out, 'metal', FRONT, -6.1, 6.1, 14.6, 15.15, 1.6, 1.64, rgb('b98f45'));
    // Sunk arches with white saints, relief panels and the three doors.
    for (const x of [-11.2, 11.2]) {
      opening(out, FRONT, x, F + 0.4, 2.35, 7.6, {
        head: 'round',
        glassSlot: 'plaster',
        glass: light,
        frameSlot: 'step',
        frame,
        frameWidth: 0.42,
        frameDepth: 0.2,
        sill: false,
        d: 0.05,
      });
      figure(out, x, F + 2, 37.35, 2.7, detail);
      abox(out, 'plaster', [x - 0.7, F, 36.9], [x + 0.7, F + 2, 37.85], yellow);
      panel(out, x, 10.5, 2.8, 1.75, detail);
    }
    for (const x of [-5.15, 5.15]) {
      panel(out, x, 10.5, 2.15, 1.75, detail);
      panel(out, x, 7.1, 2.15, 1.95, detail);
      opening(out, FRONT, x, F, 1.75, 3.9, {
        glassSlot: 'wood',
        glass: shade,
        frameSlot: 'step',
        frame,
        frameWidth: 0.34,
        frameDepth: 0.2,
        sill: false,
        d: 0.05,
      });
    }
    panel(out, 0, 10.5, 4, 1.75, detail);
    opening(out, FRONT, 0, F, 3.6, 7.5, {
      head: 'round',
      glassSlot: 'wood',
      glass: shade,
      frameSlot: 'step',
      frame,
      frameWidth: 0.6,
      frameDepth: 0.3,
      sill: false,
      d: 0.05,
    });
    fbox(out, 'wood', FRONT, -1.8, 1.8, 6.05, 6.4, 0.06, 0.2, door);
  } else {
    for (const [x, w, h] of [
      [0, 4, 6.6],
      [-5.15, 1.9, 3.9],
      [5.15, 1.9, 3.9],
    ])
      quad4(
        out,
        'wood',
        FRONT.P(x - w / 2, F, 0.06),
        FRONT.P(x + w / 2, F, 0.06),
        FRONT.P(x + w / 2, F + h, 0.06),
        FRONT.P(x - w / 2, F + h, 0.06),
        shade,
      );
  }
  // Attic with corner blocks and the four evangelists.
  abox(out, 'plaster', [-W + 0.4, 16.7, 28.6], [W - 0.4, 19.4, 36.7], yellow);
  for (const x of [-13.2, -8.6, 8.6, 13.2]) {
    if (detail) abox(out, 'plaster', [x - 0.85, 16.7, 35.2], [x + 0.85, 19.75, 37.05], light);
    figure(out, x, detail ? 19.75 : 19.4, 36, 3.2, detail);
  }
  // Clock stage.
  const C = facade([0, 36.1], [1, 0]);
  abox(out, 'plaster', [-7.35, 19, 28.4], [7.35, 28.6, 36.1], yellow);
  band(out, -7.35, 28.4, 7.35, 36.1, 28.3, 29.9, 0.35, yellow, 'plaster');
  band(out, -7.35, 28.4, 7.35, 36.1, 29.1, 30, 0.85, cornice);
  abox(out, 'plaster', [-6.9, 29.9, 28.8], [6.9, 31, 35.8], yellow);
  if (detail)
    for (const x of [-6.75, -2.9, 2.9, 6.75])
      pilaster(out, C, x, 1.1, 19.4, 28.4, 0.3, light, detail);
  for (const x of [-4.8, 4.8])
    opening(out, C, x, 20.9, 2.25, 4.9, {
      head: 'round',
      glassSlot: 'dark',
      glass: pane,
      frameSlot: 'trim',
      frame: light,
      frameWidth: detail ? 0.42 : 0,
      frameDepth: 0.2,
      sill: detail > 0,
      mullions: detail === 2 ? 2 : 0,
      transoms: detail === 2 ? 2 : 0,
      mullionColor: ball,
      d: 0.06,
    });
  if (detail) fbox(out, 'step', C, -2.1, 2.1, 21.2, 25.9, 0, 0.08, frame);
  if (detail) fbox(out, 'plaster', C, -1.95, 1.95, 21.35, 25.75, 0.05, 0.14, light);
  const dial = (r, d, color, slot, n) => {
    const at = (i) =>
      C.P(Math.cos((i / n) * Math.PI * 2) * r, 23.55 + Math.sin((i / n) * Math.PI * 2) * r, d);
    for (let i = 0; i < n; i++) tri(out, slot, C.P(0, 23.55, d), at(i), at(i + 1), color);
  };
  const n = [10, 14, 24][detail];
  dial(1.8, 0.2, rgb('c9ccd0'), 'trim', n);
  if (detail) {
    dial(1.32, 0.25, rgb('f2f2ee'), 'trim', n);
    for (const [a, r] of [
      [2.35, 0.8],
      [2.95, 1.12],
    ]) {
      const c = Math.cos(a),
        q = Math.sin(a),
        w = 0.07;
      quad4(
        out,
        'metal',
        C.P(w * q, 23.55 - w * c, 0.3),
        C.P(r * c + w * q, 23.55 + r * q - w * c, 0.3),
        C.P(r * c - w * q, 23.55 + r * q + w * c, 0.3),
        C.P(-w * q, 23.55 + w * c, 0.3),
        ink,
      );
    }
  }
  if (detail === 2)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        c = Math.cos(a),
        q = Math.sin(a),
        w = 0.05;
      quad4(
        out,
        'metal',
        C.P(1.0 * c + w * q, 23.55 + 1.0 * q - w * c, 0.3),
        C.P(1.22 * c + w * q, 23.55 + 1.22 * q - w * c, 0.3),
        C.P(1.22 * c - w * q, 23.55 + 1.22 * q + w * c, 0.3),
        C.P(1.0 * c - w * q, 23.55 + 1.0 * q + w * c, 0.3),
        ink,
      );
    }
  for (const s of [-1, 1]) figure(out, s * 6.2, 31, 34.9, 3.1, detail, -s);
  // Belfry with an open bell arch on each side, a deep cornice, finials and the white spire.
  const zc = 32.5,
    h = 3.4;
  abox(out, 'plaster', [-h, 30.9, zc - h], [h, 38, zc + h], yellow);
  for (const [o, a] of [
    [
      [0, zc + h],
      [1, 0],
    ],
    [
      [0, zc - h],
      [-1, 0],
    ],
    [
      [h, zc],
      [0, -1],
    ],
    [
      [-h, zc],
      [0, 1],
    ],
  ]) {
    const G = facade(o, a);
    opening(out, G, 0, 31.4, 2.2, 4.9, {
      head: 'round',
      glassSlot: 'dark',
      glass: shade,
      frameSlot: 'trim',
      frame: light,
      frameWidth: detail ? 0.45 : 0,
      frameDepth: 0.22,
      sill: false,
      d: 0.05,
    });
    if (detail < 1) continue;
    for (const u of [-2.85, 2.85]) pilaster(out, G, u, 0.95, 31, 37.9, 0.22, light, detail);
    if (detail < 2) continue;
    fbox(out, 'wood', G, -1.1, -0.85, 31.4, 34.9, 0.06, 0.2, door);
    fbox(out, 'wood', G, 0.85, 1.1, 31.4, 34.9, 0.06, 0.2, door);
    fbox(out, 'wood', G, -1.1, 1.1, 34.6, 34.9, 0.06, 0.2, door);
    // The bell hangs in the arch.
    const bell = [
      [-0.62, 32],
      [0.62, 32],
      [0.36, 33.4],
      [-0.36, 33.4],
    ].map(([u, y]) => G.P(u, y, 0.16));
    quad4(out, 'metal', ...bell, ball);
  }
  band(out, -h, zc - h, h, zc + h, 37.8, 38.7, 0.2, yellow, 'plaster');
  band(out, -h, zc - h, h, zc + h, 38.6, 39.5, 0.75, cornice);
  if (detail)
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const cx = x * 3.35,
          cz = zc + z * 3.35;
        abox(out, 'plaster', [cx - 0.42, 39.4, cz - 0.42], [cx + 0.42, 40.6, cz + 0.42], light);
        lathe(
          out,
          'trim',
          [cx, cz],
          [
            [40.6, 0.24, 0.24],
            [41, 0.38, 0.38],
            [41.5, 0.16, 0.16],
            [42.4, 0, 0],
          ],
          detail === 2 ? 8 : 5,
          statue,
        );
      }
  lathe(
    out,
    'metal',
    [0, zc],
    [
      [39.4, 2.6, 2.6],
      [40.2, 2.45, 2.45],
      [45.2, 0.62, 0.62],
    ],
    8,
    rgb('dfe3e6'),
    { rotation: Math.PI / 8 },
  );
  lathe(
    out,
    'metal',
    [0, zc],
    [
      [45.1, 0.34, 0.34],
      [45.5, 0.66, 0.66],
      [46, 0.72, 0.72],
      [46.5, 0.5, 0.5],
      [46.75, 0.1, 0.1],
    ],
    detail === 2 ? 12 : 6,
    ball,
  );
  const cross = detail === 0 ? 0.13 : 0.08;
  abox(out, 'metal', [-cross, 46.6, zc - cross], [cross, 49.9, zc + cross], ink);
  abox(out, 'metal', [-1, 48.7, zc - cross], [1, 48.7 + 2 * cross, zc + cross], ink);
}

function cathedral(out, detail) {
  // Tall nave: two storeys of windows under the same cornice as the front, a tiled roof behind it.
  abox(out, 'step', [-W - 0.05, FOOT, JOIN], [W + 0.05, 2.4, 29], detail ? white : stone);
  abox(out, 'plaster', [-W, 1, JOIN], [W, 14.2, 28.3], white);
  band(out, -W, JOIN, W, 28.4, 14, 15.75, 0.1, white, 'plaster');
  band(out, -W, JOIN + 0.2, W, 27.7, 15.7, 16.7, 0.7, whiteTrim);
  hipRoof(out, -W, W, JOIN, 28.7, 16.7, 22.6, tile);
  if (detail) {
    // The raking parapet of the nave's rear gable.
    for (const s of [-1, 1]) {
      const a = [s * (W + 0.2), 16.7],
        b = [0, 22.9];
      const lift = 0.55;
      for (const z of [JOIN - 0.25, JOIN + 0.45]) {
        const q = [
          [a[0], a[1], z],
          [b[0], b[1], z],
          [b[0], b[1] + lift, z],
          [a[0], a[1] + lift, z],
        ];
        quad4(out, 'trim', ...(s > 0 === z > JOIN ? q.reverse() : q), whiteTrim);
      }
      const t = [
        [a[0], a[1] + lift, JOIN + 0.45],
        [b[0], b[1] + lift, JOIN + 0.45],
        [b[0], b[1] + lift, JOIN - 0.25],
        [a[0], a[1] + lift, JOIN - 0.25],
      ];
      quad4(out, 'trim', ...(s > 0 ? t.reverse() : t), whiteTrim);
    }
  }
  rear(out, detail);
  sides(out, detail);
  front(out, detail);
  const t = detail === 2 ? 8 : detail ? 4 : 1;
  for (let i = 0; i < t; i++) {
    const y = (F * (t - i)) / t;
    const run = 0.42 * (8 / t);
    abox(out, 'step', [-9.6, FOOT, 37.4], [9.6, y, 38.7 + run * (i + 1)], stone);
  }
}
const wrap = (detail, maxTriangles) =>
  layered(
    outward((out) => cathedral(out, detail), { grade: FOOT, maxTriangles }),
    { over: ['step', 'plaster', 'roof', 'trim', 'dark', 'wood', 'metal'], grade: FOOT },
  );
export const buildMaster = wrap(2, 16000);
export const buildDistrict = wrap(1, 4000);
export const buildSkyline = wrap(0, 1000);
