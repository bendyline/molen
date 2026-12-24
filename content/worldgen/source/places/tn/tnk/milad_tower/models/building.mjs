/**
 * Milad Tower, Tehran: the 435 m telecommunication tower by Mohammad Reza Hafezi (completed 2007, opened 2008). A
 * round lobby building, a bowl of cream bands and glass carried on twenty crossed concrete struts,
 * stands on a terrace of the hill; the concrete shaft rises from it as an octagon that narrows evenly, with a
 * tall glazed recess between splayed walls on four of its sides. The head opens from a ribbed cup
 * into a glass cone behind a net of concrete struts, steps back in terraces above the open deck and
 * ends in a blue dome under the antenna mast.
 *
 * Frame (footprint.json): the origin is on the axis of the shaft; +Z runs south and 20 degrees west,
 * square to one of the glazed sides. Y = 0 is the paving of the terrace. Heights and radii follow
 * the mapped stages and are corrected from photographs against the published 315 m of the head's roof
 * and 435 m of the mast. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.92 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.1 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const PAVE = rgb('bdb6a9'),
  SHAFT = rgb('d3c9b4'),
  SPLAY = rgb('c6bba5'),
  CREAM = rgb('dccdaf'),
  BONE = rgb('e4dac4'),
  SOFFIT = rgb('b9ad96'),
  CUP = rgb('b5a88f'),
  STRUT = rgb('cfc1a4'),
  GLASS = rgb('55707c'),
  DEEPGLASS = rgb('3f545f'),
  LIFT = rgb('6f8f90'),
  MULLION = rgb('a9b1b2'),
  RAIL = rgb('d3dada'),
  DOME = rgb('8fadbf'),
  MAST = rgb('d6d9da'),
  MASTDARK = rgb('a3a9ad');
const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;

/** A point at angle a, radius r and height y. */
const at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];

/** A strip on a surface of revolution between two of its points, `half` radians wide on either side. */
function strip(out, slot, a0, r0, y0, a1, r1, y1, width, color) {
  const h0 = width / 2 / r0,
    h1 = width / 2 / r1;
  quad4(
    out,
    slot,
    at(a0 - h0, r0, y0),
    at(a1 - h1, r1, y1),
    at(a1 + h1, r1, y1),
    at(a0 + h0, r0, y0),
    color,
  );
}

/** Half the width of the octagonal shaft at height y, measured to its sides. */
const apothem = (y) => 15.3 - 0.0305 * y;

/** The shaft: an octagon whose four sides on the axes are cut back to a glazed strip. */
function shaft(out, detail) {
  const from = 20,
    top = 239.5,
    closed = 236,
    open = 226;
  // Per level: [height, how far the recess is open].
  const levels = [
    [from, 1],
    [open, 1],
    [closed, 0],
    [top, 0],
  ];
  const ring = ([y, depth]) => {
    const a = apothem(y),
      half = a * Math.tan(Math.PI / 8),
      points = [];
    for (let k = 0; k < 4; k++) {
      const n = [Math.sin((k * TAU) / 4), Math.cos((k * TAU) / 4)],
        t = [n[1], -n[0]];
      const p = (u, d) => [n[0] * d + t[0] * u, y, n[1] * d + t[1] * u];
      const mouth = half * (detail ? 0.9 : 1),
        pane = half * 0.42,
        back = a - a * 0.25 * depth;
      if (detail > 0) points.push([p(-half, a), 'concrete', SHAFT]);
      points.push(
        [p(-mouth, a), 'concrete', SPLAY],
        [p(-pane, back), 'pane', LIFT],
        [p(pane, back), 'concrete', SPLAY],
        [p(mouth, a), 'concrete', SHAFT],
      );
      if (detail > 0) points.push([p(half, a), 'concrete', SHAFT]);
    }
    return points;
  };
  const rings = levels.map(ring);
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < rings[j].length; i++) {
      const k = (i + 1) % rings[j].length,
        [p, kind, color] = rings[j][i];
      const slot = kind === 'pane' && j === 0 ? 'glass' : 'concrete';
      quad4(
        out,
        slot,
        p,
        rings[j][k][0],
        rings[j + 1][k][0],
        rings[j + 1][i][0],
        kind === 'pane' && j > 0 ? SPLAY : color,
      );
    }
  fan(
    out,
    'concrete',
    rings
      .at(-1)
      .map(([p]) => p)
      .filter((_, i, all) => i % (all.length / 4) === 0 || i % (all.length / 4) === all.length / 4 - 1),
    SHAFT,
  );
  if (detail < 2) return;
  // Transoms of the lift glazing.
  const rows = pick(detail, 0, 0, 14, 34);
  for (let k = 0; k < 4; k++) {
    const n = [Math.sin((k * TAU) / 4), Math.cos((k * TAU) / 4)],
      t = [n[1], -n[0]];
    for (let r = 1; r <= rows; r++) {
      const y = 29 + ((open - 32) * r) / rows,
        p = (u, yy) => {
          const a = apothem(yy),
            d = a * 0.75 + 0.06,
            w = a * Math.tan(Math.PI / 8) * 0.42 * u;
          return [n[0] * d + t[0] * w, yy, n[1] * d + t[1] * w];
        };
      quad4(out, 'steel', p(-1, y), p(1, y), p(1, y + 0.45), p(-1, y + 0.45), MULLION);
    }
  }
}

/** The lobby building: glazed walls, crossed struts and the bowl-shaped ring they carry. */
function base(out, detail) {
  const sides = pick(detail, 16, 32, 80, 120);
  if (detail > 0)
    lathe(
      out,
      'paving',
      [0, 0],
      [
        [-3, 52, 52],
        [0.3, 52, 52],
      ],
      pick(detail, 20, 32, 80, 120),
      PAVE,
    );
  const wall = (slot, y0, y1, color, r = 36.9) =>
    lathe(
      out,
      slot,
      [0, 0],
      [
        [y0, r, r],
        [y1, r, r],
      ],
      sides,
      color,
      { capTop: false },
    );
  if (detail === 0) wall('glass', -1.2, 12.2, DEEPGLASS);
  else {
    wall('panel', -1.2, 0.7, BONE);
    wall('glass', 0.7, 3.6, DEEPGLASS);
    wall('panel', 3.6, 5.4, BONE, 37.2);
    wall('glass', 5.4, 9.2, GLASS);
    wall('panel', 9.2, 12.2, BONE, 37.2);
    for (const [y, down] of detail < 2 ? [] : [
      [3.6, true],
      [5.4, false],
      [9.2, true],
    ])
      lathe(
        out,
        'panel',
        [0, 0],
        down
          ? [
              [y, 36.9, 36.9],
              [y, 37.2, 37.2],
            ]
          : [
              [y, 37.2, 37.2],
              [y, 36.9, 36.9],
            ],
        sides,
        SOFFIT,
        { capTop: false },
      );
  }
  // The ring: soffit, lower band, glazing, parapet, and the shallow roof up to the shaft.
  const ring = (slot, layers, color) => lathe(out, slot, [0, 0], layers, sides, color, { capTop: false });
  const s = (y, r) => [y, r, r];
  ring('panel', [s(12.2, 36.6), s(12.6, 42.4)], SOFFIT);
  if (detail < 2) {
    ring('panel', [s(12.6, 42.4), s(17.3, 44)], CREAM);
    ring('glass', [s(17.3, 44), s(21.4, 45)], GLASS);
    ring('panel', [s(21.4, 45), s(24.3, 45.6)], CREAM);
    ring('panel', [s(24.3, 45.6), s(29.1, 10.2)], SOFFIT);
  } else {
    ring('panel', [s(12.6, 42.4), s(13.4, 43.3), s(17.3, 44.2), s(17.3, 43.7)], CREAM);
    ring('glass', [s(17.3, 43.7), s(21.4, 44.5)], GLASS);
    ring('panel', [s(21.4, 44.5), s(21.4, 45.1), s(24.3, 45.6), s(24.3, 44.8), s(23.8, 44.8)], CREAM);
    ring('panel', [s(23.8, 44.8), s(29.1, 10.2)], SOFFIT);
  }
  // Crossed struts, twenty pairs.
  const crosses = pick(detail, 12, 20, 20, 20),
    foot = 0.093,
    head = 0.112;
  for (let i = 0; i < crosses; i++) {
    const a = ((i + 0.5) / crosses) * TAU;
    for (const side of [-1, 1]) {
      const p = at(a + side * foot, 39.6, -1.2),
        q = at(a - side * head, 42.6, 13);
      if (detail === 0) {
        if (side === 1) continue;
        strip(out, 'steel', a, 39.4, -1.2, a, 42.4, 12.6, 2.4, STRUT);
      } else if (detail === 1) {
        strip(out, 'steel', a + side * foot, 39.6, -1.2, a - side * head, 42.4, 12.6, 1.9, STRUT);
      } else beam(out, 'concrete', p, q, 1.9, side > 0 ? 1.15 : 1.05, STRUT);
    }
  }
  if (detail < 2) return;
  // The roof's net of ribs, two families of shallow curves.
  const ribs = pick(detail, 0, 0, 20, 24),
    steps = pick(detail, 0, 0, 3, 6);
  const roof = (t, lift) => [44.2 - 28.4 * t, 23.9 + (4.6 * (44.8 - (44.2 - 28.4 * t))) / 30.6 + lift];
  for (const turn of [-1, 1])
    for (let i = 0; i < ribs; i++)
      for (let k = 0; k < steps; k++) {
        const [r0, y0] = roof(k / steps, turn > 0 ? 0.12 : 0.2),
          [r1, y1] = roof((k + 1) / steps, turn > 0 ? 0.12 : 0.2),
          a = (i / ribs) * TAU;
        strip(
          out,
          'steel',
          a + (turn * 0.8 * k) / steps,
          r0,
          y0,
          a + (turn * 0.8 * (k + 1)) / steps,
          r1,
          y1,
          0.55,
          BONE,
        );
      }
  // Small windows along the lower band, mullions, and the doors.
  const small = pick(detail, 0, 0, 40, 80),
    paneWidth = 174 / small;
  for (let i = 0; i < small; i++) {
    const a = ((i + 0.5) / small) * TAU;
    strip(out, 'glass', a, 43.95, 15.7, a, 44.17, 16.7, paneWidth, DEEPGLASS);
  }
  if (detail < 3) return;
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU;
    strip(out, 'steel', a, 43.78, 17.3, a, 44.58, 21.4, 0.28, MULLION);
    strip(out, 'steel', a, 36.98, 5.4, a, 36.98, 9.2, 0.25, MULLION);
    strip(out, 'steel', a, 36.98, 0.7, a, 36.98, 3.6, 0.25, MULLION);
  }
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU;
    lathe(
      out,
      'glass',
      [38.1 * Math.cos(a), 38.1 * Math.sin(a)],
      [
        [0.3, 2, 2],
        [2.9, 2, 2],
      ],
      16,
      GLASS,
      { capTop: false },
    );
    lathe(
      out,
      'panel',
      [38.1 * Math.cos(a), 38.1 * Math.sin(a)],
      [
        [2.9, 2, 2],
        [2.9, 2.25, 2.25],
        [3.5, 2.25, 2.25],
      ],
      16,
      BONE,
    );
  }
}

/** The head: cup, glass cone behind its net, open deck, terraces and dome. */
function head(out, detail) {
  const sides = pick(detail, 16, 32, 64, 96),
    s = (y, r) => [y, r, r];
  const turn = (slot, layers, color, options = {}) =>
    lathe(out, slot, [0, 0], layers, sides, color, { capTop: false, ...options });
  // Neck, corbel ring and ribbed cup.
  if (detail < 2) {
    turn('concrete', [s(239.2, 7.8), s(246, 9.4), s(254.6, 15.2)], CUP);
    turn('panel', [s(254.6, 15.2), s(261, 18.7)], CREAM);
  } else {
    turn('concrete', [s(239.2, 7.8), s(243.4, 7.8)], SHAFT);
    turn('concrete', [s(243.4, 7.8), s(243.8, 9.5), s(246, 9.5), s(246, 8.9)], SHAFT);
    turn('concrete', [s(246, 8.9), s(249.5, 10.3), s(254.2, 14.2)], CUP);
    turn('panel', [s(254.2, 14.2), s(254.2, 15.7), s(255.5, 15.9), s(255.5, 15.3)], CREAM);
    turn('panel', [s(255.5, 15.3), s(261, 18.7), s(261, 17.6)], CREAM);
    const ribs = pick(detail, 0, 0, 16, 24);
    for (let i = 0; i < ribs; i++) {
      const a = ((i + 0.5) / ribs) * TAU;
      beam(out, 'concrete', at(a, 9.1, 246), at(a, 14.6, 254.4), 0.7, 1.1, SHAFT);
    }
  }
  const outer = (y) => 18.7 + ((y - 261) * 12.3) / 19.3,
    inset = pick(detail, 0, 0.35, 1, 1);
  turn('glass', [s(261, 18.7 - inset), s(280.3, 31 - inset)], GLASS);
  // The net: sixteen nodes on the belt, crossed struts below them and a zigzag above.
  const nodes = pick(detail, 8, 16, 16, 16),
    belt = 273.4;
  for (let i = 0; i < nodes; i++) {
    const a = (i / nodes) * TAU,
      step = TAU / nodes;
    for (const side of [-1, 1]) {
      const below = [a + side * step, 261.2],
        above = [a + (side * step) / 2, 280.2];
      if (detail < 2) {
        const lift = detail === 0 ? 0.25 : 0.12;
        // Straight across the flat facets of the cone, in two pieces.
        if (detail === 1) {
          const mid = (261.2 + belt) / 2;
          strip(out, 'steel', below[0], outer(261.2) + lift, 261.2, a + (side * step) / 2, outer(mid) + lift, mid, 1.5, CREAM);
          strip(out, 'steel', a + (side * step) / 2, outer(mid) + lift, mid, a, outer(belt) + lift, belt, 1.5, CREAM);
          strip(out, 'steel', a, outer(belt) + lift, belt, above[0], outer(280.2) + lift, 280.2, 1.5, CREAM);
        } else {
          strip(out, 'steel', a, outer(261.2) + lift, 261.2, a + (side * step) / 2, outer(280.2) + lift, 280.2, 2, CREAM);
        }
      } else {
        const deep = side > 0 ? 1 : 0.9;
        beam(out, 'panel', at(below[0], outer(261) - 0.3, 260.8), at(a, outer(belt), belt), 1.15, deep, CREAM);
        beam(out, 'panel', at(a, outer(belt), belt), at(above[0], outer(280.4) - 0.2, 280.4), 1.15, deep, CREAM);
      }
    }
  }
  if (detail > 0) {
    const r = outer(belt);
    if (detail === 1)
      turn('steel', [s(belt - 0.5, outer(belt - 0.5) + 0.2), s(belt + 0.5, outer(belt + 0.5) + 0.2)], CREAM);
    else
      turn('panel', [s(belt - 0.55, r - 1.4), s(belt - 0.55, r + 0.25), s(belt + 0.55, r + 0.75), s(belt + 0.55, r - 0.6)], CREAM);
  }
  // Deck and terraces.
  if (detail === 0) {
    turn('panel', [s(280.3, 31), s(282.6, 31.6), s(282.6, 25.6)], CREAM);
    turn('glass', [s(282.6, 25.6), s(286.2, 26)], DEEPGLASS);
    turn('panel', [s(286.2, 26), s(289.7, 26.4), s(291.6, 19.8), s(298.4, 18.4), s(302.4, 13.6), s(302.4, 11.9)], CREAM);
  } else if (detail === 1) {
    turn('panel', [s(280.3, 30.7), s(282.4, 31.6), s(282.4, 25.6)], CREAM);
    turn('glass', [s(282.4, 25.6), s(286.2, 26.2)], GLASS);
    turn('panel', [s(286.2, 26.2), s(289.7, 26.9), s(291.4, 20), s(293.4, 19.8)], CREAM);
    turn('glass', [s(293.4, 19.8), s(293.5, 17.4), s(295.4, 17.4)], DEEPGLASS);
    turn('panel', [s(295.4, 17.4), s(295.4, 18.6), s(298.4, 18.7), s(299.2, 14.2), s(302.4, 14.2), s(302.4, 11.9)], CREAM);
  } else {
    turn('panel', [s(280.3, 29.6), s(280.3, 31), s(281.5, 31.7), s(281.5, 25.4)], CREAM);
    turn('steel', [s(281.5, 31.5), s(283.4, 31.9), s(283.4, 31.6), s(281.5, 31.2)], RAIL);
    turn('glass', [s(281.5, 25.4), s(286.2, 25.4)], GLASS);
    turn('panel', [s(286.2, 25.4), s(286.2, 26.6), s(289.7, 26.9), s(289.9, 26.2), s(291.4, 20), s(293.4, 19.8), s(293.4, 17)], CREAM);
    turn('glass', [s(293.4, 17), s(295.4, 17)], DEEPGLASS);
    turn('panel', [s(295.4, 17), s(295.4, 18.5), s(298.4, 18.7), s(298.7, 18), s(299.2, 14), s(299.2, 13.1)], CREAM);
    turn('glass', [s(299.2, 13.1), s(300.2, 13.1)], DEEPGLASS);
    turn('panel', [s(300.2, 13.1), s(300.2, 14.1), s(302.4, 14.3), s(302.4, 11.9)], CREAM);
  }
  const bands = pick(detail, 2, 3, 5, 7),
    dome = [];
  for (let i = 0; i <= bands; i++) {
    const t = (i / bands) * 1.09;
    dome.push(s(302.4 + 11.9 * Math.sin(t), 11.9 * Math.cos(t)));
  }
  turn('dome', dome, DOME);
  const [topY] = dome.at(-1),
    topR = dome.at(-1)[1];
  if (detail < 2) turn('panel', [s(topY, topR), s(316.6, 4.6), s(316.6, 2)], CREAM);
  else turn('panel', [s(topY, topR), s(topY, 6.2), s(topY + 1.1, 6.2), s(topY + 1.1, 4.5), s(316.6, 4.5), s(316.6, 2)], CREAM);
  if (detail < 2) return;
  // Posts of the open gallery, mullions of the drum and ribs of the dome.
  for (let i = 0; i < 32; i++) {
    const a = ((i + 0.5) / 32) * TAU;
    if (detail === 3) beam(out, 'panel', at(a, 17.9, 293.3), at(a, 17.9, 295.5), 0.5, 0.5, BONE);
    else strip(out, 'steel', a, 17.1, 293.4, a, 17.1, 295.4, 0.6, BONE);
  }
  const mullions = pick(detail, 0, 0, 32, 64);
  for (let i = 0; i < mullions; i++) {
    const a = ((i + 0.5) / mullions) * TAU;
    strip(out, 'steel', a, 25.5, 281.5, a, 25.5, 286.2, 0.35, MULLION);
  }
  if (detail < 3) return;
  for (let i = 0; i < 32; i++) {
    const a = ((i + 0.5) / 32) * TAU;
    for (let b = 0; b < bands; b++)
      strip(out, 'steel', a, dome[b][1] + 0.05, dome[b][0], a, dome[b + 1][1] + 0.05, dome[b + 1][0] + 0.03, 0.22, MULLION);
    // Glazing bars of the cone.
    strip(out, 'steel', a, outer(261.2) - inset + 0.08, 261.2, a, outer(belt) - inset + 0.08, belt, 0.25, MULLION);
    strip(out, 'steel', a, outer(belt) - inset + 0.08, belt, a, outer(280.2) - inset + 0.08, 280.2, 0.25, MULLION);
  }
  for (const y of [264.2, 267.3, 270.4, 276.8])
    turn('steel', [s(y, outer(y) - inset + 0.1), s(y + 0.3, outer(y + 0.3) - inset + 0.1)], MULLION);
}

/** The antenna mast in its stages. */
function mast(out, detail) {
  const sides = pick(detail, 5, 6, 10, 14);
  const stages = [
    [316.4, 355, 2.6, 2.25, MAST],
    [355, 381, 1.95, 1.7, MASTDARK],
    [381, 405, 1, 0.8, MAST],
    [405, 421, 0.55, 0.45, MASTDARK],
    [421, 435, 0.3, 0.08, MAST],
  ];
  for (const [y0, y1, r0, r1, color] of stages) {
    const grow = detail === 0 ? 1.15 : 1;
    lathe(
      out,
      'steel',
      [0, 0],
      [
        [y0, r0 * grow, r0 * grow],
        [y1, r1 * grow, r1 * grow],
      ],
      sides,
      color,
    );
  }
  if (detail < 2) return;
  // Flanges, the panels of the second stage and the crossed arms on its top.
  const flanges = pick(detail, 0, 0, [335, 355, 381, 405], [322, 328.5, 335, 341.5, 348, 355, 381, 393, 405, 421]);
  for (const y of flanges) {
    const r = y < 356 ? 2.95 : y < 381 ? 2.7 : y < 400 ? 2.1 : 1.1;
    lathe(
      out,
      'steel',
      [0, 0],
      [
        [y - 0.25, r - 0.7, r - 0.7],
        [y - 0.25, r, r],
        [y + 0.25, r, r],
      ],
      sides,
      MASTDARK,
    );
  }
  for (let k = 0; k < 4; k++) {
    const a = ((k + 0.5) / 4) * TAU;
    beam(out, 'steel', at(a, 1.2, 380.4), at(a, 4.4, 380.4), 0.4, 0.4, MASTDARK);
    if (detail < 3) continue;
    for (let y = 358; y < 379; y += 3)
      beam(out, 'steel', at(a, 2.25, y), at(a, 2.25, y + 2.3), 1.1, 0.5, MAST);
  }
}

function build(out, detail) {
  base(out, detail);
  shaft(out, detail);
  head(out, detail);
  mast(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['paving', 'concrete', 'panel', 'dome', 'glass', 'steel'],
  });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
