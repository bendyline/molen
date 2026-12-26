import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  fan,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};
/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['base', 'wall', 'dark', 'glass', 'trim'];

const concrete = rgb('cbc3b0'),
  cap = rgb('c4bdab'),
  roof = rgb('bfbab0'),
  travertine = rgb('d9d2c1'),
  shade = rgb('4a4a45'),
  teak = rgb('a57c4e'),
  soil = rgb('9a8565'),
  water = rgb('7fb0b0'),
  panel = rgb('3f5670'),
  glass = rgb('54666a');

/** Zero is the court. The walls go down to the lowest ground beside the canyon. */
const FOOT = -9.5;
/** Tower height from the photograph's camera, solved over the mapped tower corners. */
const TOP = 12.85;
const ROW = TOP / 4;
const LAB_TOP = 13.1;

/** Mapped plan, metres from the middle of the court: +X east, distance from the axis outward. */
const LAB = 26.7; // court wall of both laboratories
const WING = [
  { side: -1, back: 52.7, services: 57.4 }, // north
  { side: 1, back: 51.6, services: 56.7 }, // south
];
const SERVICE_X = [
  [-36.8, -30.3],
  [-18.6, -11.9],
  [-0.3, 6.4],
  [18.2, 24.9],
  [36.2, 43.0],
];
const TOWER_X = [-39.4, -21.2, -2.9, 15.6, 34.2];
const LINK_X = [-34.7, -16.5, 1.7, 20.2, 37.2];
const LINK_W = 3.3;
const INNER = 20.5; // the towers' side toward the laboratory
const VALLEY = 14.75; // window bays
const POINT = 12.35; // tips of the angled walls

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = false) =>
    abox(
      out,
      slot,
      [Math.min(x0, x1), y0, Math.min(z0, z1)],
      [Math.max(x0, x1), y1, Math.max(z0, z1)],
      color,
      { bottom },
    );
  // The court, its water channel, the basin and the lower terrace over the canyon.
  box('base', -28, FOOT, -INNER, 43.4, 0, INNER, travertine);
  box('glass', -26.4, 0.02, -0.28, 36, 0.05, 0.28, water);
  box('base', -34.6, FOOT, -INNER, -28, -0.65, INNER, travertine);
  box('glass', -34, -0.6, -9.6, -28.4, -0.56, 9.6, water);
  box('base', -52, FOOT, -LAB, -34.6, -1.3, LAB, travertine);
  // The two garden beds and the path between them on the street side.
  for (const side of [-1, 1]) {
    box('base', 43.4, FOOT, side * 2.6, 60, 0.45, side * LAB, cap);
    if (detail) box('dark', 44, 0.45, side * 3.2, 59.4, 0.49, side * (LAB - 0.6), soil);
  }
  box('base', 43.4, FOOT, -2.6, 58, 0.02, 2.6, travertine);
  if (detail)
    for (let i = 0; i < 4; i++)
      box('base', 58 + i * 0.5, FOOT, -2.6, 58.5 + i * 0.5, -0.18 * (i + 1), 2.6, travertine);

  for (const { side, back, services } of WING) {
    const z = (v) => side * v;
    /** A wall plane seen from its outer side: from a to b [x, distance], outside toward `to`. */
    const wall = (a, b, to) => {
      const F = facade([a[0], z(a[1])], [b[0] - a[0], z(b[1]) - z(a[1])]);
      const out2 = F.normal[0] * to[0] + F.normal[1] * z(to[1]);
      const G =
        out2 > 0 ? F : facade([b[0], z(b[1])], [a[0] - b[0], z(a[1]) - z(b[1])]);
      return { ...G, length: Math.hypot(b[0] - a[0], b[1] - a[1]) };
    };
    const ring = (points) => points.map(([x, v]) => [x, z(v)]);
    const pane = (slot, F, u0, u1, y0, y1, d, color) =>
      fan(out, slot, [F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d)], color);

    // Laboratory block with the office block toward the ocean, and the plant block toward the street.
    extrude(
      out,
      'wall',
      ring([
        [-51.7, LAB + 1],
        [-50.2, LAB],
        [44, LAB],
        [44, back],
        [-51.7, back],
        [-51.7, 40],
        [-47.6, 40],
        [-47.6, 35.4],
        [-51.7, 35.4],
      ]),
      FOOT,
      LAB_TOP,
      concrete,
      { topSlot: 'base', topColor: roof },
    );
    extrude(
      out,
      'wall',
      ring([
        [44, LAB - 0.3],
        [58.9, LAB - 0.3],
        [58.9, back - 0.2],
        [44, back - 0.2],
      ]),
      FOOT,
      LAB_TOP - 0.25,
      concrete,
      { topSlot: 'base', topColor: roof },
    );
    // Glass of the two laboratory floors, concrete at the service floors between them.
    const courtWall = wall([-50, LAB], [44, LAB], [0, -1]);
    const outerWall = wall([-51.7, back], [44, back], [0, 1]);
    const labRows = [
      [0.35, 3.05],
      [6.75, 9.45],
    ];
    for (const [y0, y1] of labRows) {
      pane('glass', courtWall, 0.6, courtWall.length - 0.6, y0, y1, 0.05, glass);
      pane('glass', outerWall, 0.6, outerWall.length - 0.6, y0, y1, 0.05, glass);
      if (detail > 1) {
        const piers = 30;
        for (const F of [courtWall, outerWall])
          for (let i = 1; i < piers; i++) {
            const u = (F.length * i) / piers;
            fbox(out, 'wall', F, u - 0.17, u + 0.17, y0, y1, 0.05, 0.2, concrete);
          }
      }
      if (detail) {
        // slots of the service floors
        for (const F of [courtWall, outerWall])
          pane('dark', F, 0.6, F.length - 0.6, y1 + 1.1, y1 + 1.75, 0.04, shade);
      }
    }
    // Offices toward the ocean: teak and glass between concrete floors.
    const west = [
      wall([-51.7, LAB + 1], [-51.7, 35.4], [-1, 0]),
      wall([-51.7, 40], [-51.7, back], [-1, 0]),
    ];
    for (const F of west) {
      const bays = detail === 0 ? 1 : F.length > 9 ? 3 : 2;
      for (let row = -1; row < 4; row++)
        for (let i = 0; i < bays; i++) {
          const u0 = (F.length * i) / bays + 0.45,
            u1 = (F.length * (i + 1)) / bays - 0.45;
          const y = row * ROW + 0.55;
          pane('glass', F, u0, u1, y, y + 2.35, 0.05, glass);
          if (detail)
            fbox(out, 'trim', F, u0, u0 + (u1 - u0) * 0.42, y, y + 2.35, 0.02, 0.11, teak);
        }
    }
    // Stair and service shafts on the far side.
    for (const [x0, x1] of SERVICE_X) {
      box('wall', x0, FOOT, z(back - 0.5), x1, LAB_TOP - 0.1, z(services), concrete);
      box('base', x0 + 0.3, LAB_TOP - 0.1, z(back - 0.5), x1 - 0.3, LAB_TOP, z(services - 0.3), roof);
      if (detail) {
        const F = wall([x0, back], [x0, services], [-1, 0]),
          G = wall([x1, back], [x1, services], [1, 0]);
        for (const W of [F, G])
          for (let row = 0; row < 4; row++)
            pane('dark', W, 1.6, 3, row * ROW + 0.5, row * ROW + 2.6, 0.04, shade);
      }
    }
    // Solar panels on the laboratory roof, as in the 2020s orthophoto.
    const rows = detail === 0 ? 1 : detail === 1 ? 3 : 10;
    for (const [x0, x1] of [
      [-30.5, 13.2],
      [14.6, 41.8],
    ])
      for (let i = 0; i < rows; i++) {
        const d = (back - LAB - 5.4) / rows,
          a = LAB + 2.7 + i * d;
        box('glass', x0, LAB_TOP, z(a + 0.12), x1, LAB_TOP + 0.3, z(a + d - (rows > 1 ? 0.35 : 0)), panel);
      }
    // Plant block: a tall slot and fins on the garden side, blind panels toward the street.
    const street = wall([58.9, LAB - 0.3], [58.9, back - 0.2], [1, 0]);
    const garden = wall([44, LAB - 0.3], [58.9, LAB - 0.3], [0, -1]);
    const uOf = (F, x) => (side < 0 ? x - 44 : 58.9 - x) || 0;
    if (detail) {
      for (const [x, w, y0, y1] of [
        [53.2, 1.3, 6.5, 12.2],
        [51.7, 0.8, 0.6, 6],
      ]) {
        const u = uOf(garden, x);
        pane('dark', garden, u - w / 2, u + w / 2, y0, y1, 0.05, shade);
        fbox(out, 'wall', garden, u + w / 2, u + w / 2 + 0.35, 0, LAB_TOP + 0.35, 0, 1.1, concrete);
      }
      for (const u of [6.4, 15.2]) {
        pane('dark', street, u, u + 1.9, 0.9, 11.6, 0.05, shade);
        fbox(out, 'wall', street, u + 1.9, u + 2.3, 0, 12.6, 0, 0.7, concrete);
      }
      for (const v of [32.5, 45])
        box('trim', 47.5, LAB_TOP - 0.25, z(v - 3.4), 55.5, LAB_TOP + 1.05, z(v + 3.4), roof);
    }

    // Links between the laboratories and the study towers, with the open stairs beside the light wells.
    LINK_X.forEach((x0) => {
      box('wall', x0, FOOT, z(INNER - 0.4), x0 + LINK_W, TOP, z(LAB + 0.3), concrete);
      if (!detail) return;
      for (const [x, dir] of [
        [x0, -1],
        [x0 + LINK_W, 1],
      ]) {
        const F = wall([x, INNER + 0.5], [x, LAB - 0.5], [dir, 0]);
        const L = F.length;
        pane('dark', F, 0, L, 3 * ROW + 0.5, TOP - 0.6, 0.05, shade);
        for (const row of [1, 2])
          fan(
            out,
            'dark',
            [
              F.P(0, row * ROW + 0.3, 0.05),
              F.P(L, row * ROW + 0.3, 0.05),
              F.P(L, row * ROW + 2.9, 0.05),
            ],
            shade,
          );
        pane('dark', F, 0, L, 0.05, 2.7, 0.05, shade);
      }
    });

    // Study towers: two blind walls set at an angle, each beside a bay of teak and glass.
    TOWER_X.forEach((x, index) => {
      const half = index === 4;
      const teeth = half ? [0] : [0, 6.3];
      const end = half ? 6.3 : 12.1;
      const recess = detail ? 1.5 : 0;
      const points = [];
      for (const t of teeth) {
        const stop = t ? end : 6.3;
        points.push([x + t, POINT], [x + t + 2.2, VALLEY]);
        if (recess)
          points.push(
            [x + t + 2.5, VALLEY],
            [x + t + 2.5, VALLEY + recess],
            [x + stop - 0.35, VALLEY + recess],
            [x + stop - 0.35, VALLEY],
          );
        points.push([x + stop, VALLEY]);
      }
      points.push([x + end, INNER], [x, INNER]);
      extrude(out, 'wall', ring(points), FOOT, TOP, concrete, { topSlot: 'base', topColor: cap });
      for (const t of teeth) {
        const stop = t ? end : 6.3;
        const bay = wall([x + t + 2.5, VALLEY], [x + stop - 0.35, VALLEY], [0, -1]);
        const L = bay.length;
        if (!detail) {
          for (const row of [1, 3])
            pane('trim', bay, 0, L, row * ROW + 0.2, (row + 1) * ROW - 0.35, 0.06, teak);
          for (const row of [0, 2])
            pane('dark', bay, 0, L, row * ROW, (row + 1) * ROW - 0.35, 0.06, shade);
          continue;
        }
        // Floors across the bay; studies at the second and fourth, open porches between them.
        for (let row = 1; row <= 4; row++)
          fbox(out, 'wall', bay, 0, L, row * ROW - 0.34, row * ROW, -recess, -0.02, concrete, {
            bottom: true,
          });
        for (const row of [0, 2])
          pane('dark', bay, 0, L, row * ROW, (row + 1) * ROW - 0.34, -recess + 0.05, shade);
        for (const row of [1, 3]) {
          const y0 = row * ROW,
            y1 = (row + 1) * ROW - 0.34;
          pane('glass', bay, 0, L, y0, y1, -0.42, glass);
          // The sliding shutter stands on the side away from the ocean light, a sill under the pane.
          const shutter = side < 0 ? [0, L * 0.46] : [L * 0.54, L];
          const window = side < 0 ? [L * 0.46, L] : [0, L * 0.54];
          fbox(out, 'trim', bay, ...shutter, y0, y1, -0.42, -0.2, teak);
          if (detail > 1) {
            fbox(out, 'trim', bay, ...window, y0, y0 + 0.75, -0.42, -0.24, teak);
            fbox(out, 'trim', bay, window[0], window[0] + 0.14, y0, y1, -0.42, -0.24, teak);
            fbox(out, 'trim', bay, window[1] - 0.14, window[1], y0, y1, -0.42, -0.24, teak);
          }
        }
        // Porch railing
        if (detail > 1) {
          fbox(out, 'trim', bay, 0, L, 2 * ROW + 1, 2 * ROW + 1.08, -0.2, -0.12, shade);
          for (let i = 0; i <= 10; i++) {
            const u = (L * i) / 10;
            fbox(out, 'trim', bay, u, u + 0.05, 2 * ROW, 2 * ROW + 1, -0.19, -0.13, shade);
          }
        }
        // The short wall of each angle looks west to the ocean.
        const ocean = wall([x + t, POINT + 0.45], [x + t, VALLEY + (t ? -0.2 : 0.9)], [-1, 0]);
        for (const row of [1, 3]) {
          const y0 = row * ROW + 0.25,
            y1 = (row + 1) * ROW - 0.5;
          pane('glass', ocean, 0, ocean.length, y0, y1, 0.04, glass);
          fbox(out, 'trim', ocean, 0, ocean.length, y0, y0 + 0.7, 0.02, 0.1, teak);
        }
      }
    });
    // Travertine benches in front of the towers.
    if (detail > 1)
      for (const x of [-12, 6.2, 24.8])
        box('base', x, 0, z(9.6), x + 6.4, 0.45, z(10.5), travertine);
  }
}
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
