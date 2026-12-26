/**
 * Thomas M. Menino Convention & Exhibition Center, Boston: one long steel roof, curved across and
 * falling from a high canopy at the Summer Street front to the low south end, with flat-roofed
 * meeting-room and service wings on both sides. +Z is the north-east front, X runs across the
 * hall from its axis, and Y = 0 lies 3 m above sea level (NAVD 88).
 * Plan and heights follow the public 2021 lidar survey and OpenStreetMap way 94482797.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.3, roughness: 0.55 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  panel: { slot: 'wall', graph: 'metal_painted', metallic: 0.25, roughness: 0.55 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.3 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.5 },
};

const silver = rgb('ccd1d2');
const silverB = rgb('c2c8ca');
const soffit = rgb('cbcecd');
const soffitB = rgb('c5c8c8');
const belly = rgb('6d7375');
const rim = rgb('d3d7d7');
const deck = rgb('c6c8c4');
const plant = rgb('b3b7b6');
const stone = rgb('bab4a7');
const joint = rgb('8f8a80');
const metal = rgb('a9b0b4');
const metalDark = rgb('8b9396');
const glass = rgb('5d7782');
const glassDark = rgb('445a64');
const dark = rgb('4a5256');
const white = rgb('dcdedb');

/** Foundations reach below the lowest ground around the hall. */
const BASE = -4;
const FRONT = 243.3;
const BACK = -226.4;
const HALF = 47.7;
const THICK = 1.1;

/** Height of the roof's crown along the hall, from the lidar survey. */
const CROWN = [
  [-226.4, 26.2],
  [-195, 27.4],
  [-165, 28.4],
  [-135, 29.4],
  [-105, 30.3],
  [-75, 31.1],
  [-45, 31.8],
  [-15, 32.5],
  [15, 33.1],
  [45, 33.6],
  [75, 34.05],
  [105, 34.4],
  [135, 34.65],
  [165, 34.85],
  [195, 35.0],
  [243.3, 35.15],
];
/** How far the long edges lie below the crown. */
const DROP = [
  [-226.4, 3.85],
  [-195, 4.2],
  [-135, 4.85],
  [-75, 5.4],
  [-15, 5.9],
  [45, 6.3],
  [105, 6.55],
  [243.3, 6.75],
];
const at = (line, z) => {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (z <= b[0]) return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]);
  }
  return line.at(-1)[1];
};
const roofY = (x, z) => at(CROWN, z) - at(DROP, z) * (x / HALF) ** 2;
/** The front edge is an arc in plan; the last rows of the roof bend into it. */
const bend = (x, z) => (z <= 190 ? z : z - ((z - 190) / (FRONT - 190)) * 13.4 * (x / HALF) ** 2);

const row = (n, a, b) =>
  Array.from({ length: n + 1 }, (_, i) => (i === n ? b : a + ((b - a) * i) / n));
const both = (fn) => {
  for (const side of [-1, 1]) fn(side);
};
/** A box by its limits across, up and along the hall. */
function block(out, slot, [x0, x1], [y0, y1], [z0, z1], color, options = {}) {
  extrude(
    out,
    slot,
    [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ],
    y0,
    y1,
    color,
    options,
  );
}
const span = (side, a, b) => (side > 0 ? [a, b] : [-b, -a]);
/** The outward plane of a wing's long wall at distance x from the axis, u running from z0. */
const longWall = (side, x, z0, z1) =>
  side > 0 ? facade([x, z1], [0, -1]) : facade([-x, z0], [0, 1]);

/** The curved roof skin, its underside where it is open, and the edge band. */
function roof(out, d) {
  const xs = [...new Set([...row(d.across, -HALF, HALF), ...(d.rim ? [5 - HALF, HALF - 5] : [])])];
  xs.sort((a, b) => a - b);
  const zs = [
    ...new Set([
      ...row(d.long, BACK, 142),
      ...row(d.front, 142, GLASS - 12),
      ...row(d.front, GLASS - 12, d.rim ? FRONT - 5 : FRONT),
      FRONT,
    ]),
  ];
  const top = (x, z) => [x, roofY(x, z), bend(x, z)];
  // The canopy has a thin rim and swells toward the building.
  const depth = (x, z) => {
    if (z < GLASS - 12) return THICK;
    const inset = Math.min(HALF - Math.abs(x), FRONT - z);
    return 0.55 + 0.3 * Math.min(inset, 5) + 0.05 * Math.max(0, Math.min(inset, 40) - 5);
  };
  const under = (x, z) => [x, roofY(x, z) - depth(x, z), bend(x, z)];
  for (let i = 1; i < zs.length; i++) {
    const [a, b] = [zs[i - 1], zs[i]];
    for (let j = 1; j < xs.length; j++) {
      const [l, r] = [xs[j - 1], xs[j]];
      const color = d.seams && j % 2 ? silverB : silver;
      quad4(out, 'roof', top(l, b), top(r, b), top(r, a), top(l, a), color);
      if (a > GLASS - 13) {
        const shade = d.seams && (i + j) % 2 ? soffitB : soffit;
        tri(out, 'roof', under(l, a), under(r, a), under(r, b), shade);
        tri(out, 'roof', under(l, a), under(r, b), under(l, b), shade);
      }
    }
    both((side) => {
      const x = side * HALF;
      const edge = [under(x, b), under(x, a), top(x, a), top(x, b)];
      quad4(out, 'steel', ...(side > 0 ? edge : [edge[1], edge[0], edge[3], edge[2]]), rim);
      if (b > GLASS - 11) return;
      const inner = side * 42;
      const eave = [under(inner, a), under(x, a), under(x, b), under(inner, b)];
      quad4(out, 'roof', ...(side > 0 ? eave : eave.reverse()), soffit);
    });
  }
  for (let j = 1; j < xs.length; j++) {
    const [l, r] = [xs[j - 1], xs[j]];
    quad4(out, 'steel', under(l, FRONT), under(r, FRONT), top(r, FRONT), top(l, FRONT), rim);
    quad4(out, 'steel', under(r, BACK), under(l, BACK), top(l, BACK), top(r, BACK), rim);
  }
  if (!d.kerb) return;
  // The raised gutter that runs round the roof a little inside its edge.
  both((side) => {
    const x = side * 46;
    for (let i = 1; i < zs.length; i++) {
      const [a, b] = [zs[i - 1], zs[i]];
      if (b > 235) continue;
      beam(
        out,
        'steel',
        [x, roofY(x, a) + 0.2, bend(x, a)],
        [x, roofY(x, b) + 0.2, bend(x, b)],
        0.5,
        0.5,
        rim,
      );
    }
  });
}

/** Line of the entrance glass under the canopy. */
const GLASS = 190;

/** Walls that carry the roof above the low side strips: they lean in towards the eaves. */
function clerestory(out, d) {
  const zs = row(d.long, BACK + 8, 142);
  const foot = 14.3;
  const lean = (y) => 50 - (y - foot) * 0.545;
  both((side) => {
    const place = (y, z) => [side * lean(y), y, z];
    for (let i = 1; i < zs.length; i++) {
      const [a, b] = [zs[i - 1], zs[i]];
      const head = (z) => roofY(43.5, z) - THICK + 0.25;
      const sill = 18.2;
      const lower = [place(foot, b), place(foot, a), place(sill, a), place(sill, b)];
      const upper = [place(sill, b), place(sill, a), place(head(a), a), place(head(b), b)];
      const turn = (p) => (side > 0 ? p : [p[1], p[0], p[3], p[2]]);
      quad4(out, 'panel', ...turn(lower), metal);
      quad4(out, 'panel', ...turn(upper), metalDark);
      if (d.ribs)
        beam(
          out,
          'steel',
          [side * (lean(foot) + 0.1), foot, b],
          [side * (lean(head(b)) + 0.1), head(b), b],
          0.5,
          0.5,
          rim,
        );
    }
  });
}

/** Side strips, meeting-room wings, stair towers and the low south wings. */
function wings(out, d) {
  both((side) => {
    const s = (a, b) => span(side, a, b);
    block(out, 'wall', s(46, 72.7), [BASE, 14.3], [-217, 142.6], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    block(out, 'wall', s(72.5, 102.5), [BASE, 22.3], [-123.5, 143], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    block(out, 'wall', s(102.4, 107.5), [BASE, 22.2], [-123.4, 142.9], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    block(out, 'wall', s(72.4, 107.4), [BASE, 14.9], [-206.5, -123.3], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    // The two raised roofs with their parapets.
    for (const [z0, z1] of [
      [46, 109.5],
      [-73.5, -9.5],
    ]) {
      block(out, 'panel', s(72.6, 102.4), [22, 24.6], [z0, z1], metal, {
        topSlot: 'roof',
        topColor: deck,
      });
      block(out, 'panel', s(107.3, 112.4), [BASE, 20.3], [z0, z1], metal, {
        topSlot: 'roof',
        topColor: deck,
      });
    }
    for (const [z0, z1] of [
      [9.3, 27.3],
      [-109.5, -92],
    ])
      block(out, 'panel', s(107.3, 112.3), [BASE, 20.2], [z0, z1], metal, {
        topSlot: 'roof',
        topColor: deck,
      });
    // Stair towers.
    for (const z of [118.5, 36.7, 0, -82.4, -118.6])
      block(out, 'wall', s(105, 111.6), [BASE, 25.6], [z - 5.3, z + 5.3], stone, {
        topSlot: 'roof',
        topColor: deck,
      });
    block(out, 'wall', s(105, 111.6), [BASE, 18.4], [-206.4, -194.5], stone, {
      topSlot: 'roof',
      topColor: deck,
    });
    // Shoulders beside the entrance hall.
    block(out, 'panel', s(46.5, 55.3), [BASE, 25.1], [142.4, 166.6], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    block(out, 'wall', s(44.5, 54.6), [BASE, 25.4], [166.5, 178.6], stone, {
      topSlot: 'roof',
      topColor: deck,
    });
    block(out, 'panel', s(46.5, 63.6), [14, 25], [130.5, 142.4], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    block(out, 'panel', s(46.5, 72.7), [14, 21.1], [118, 130.6], metal, {
      topSlot: 'roof',
      topColor: deck,
    });
    if (!d.plant) return;
    // Plant rooms on the side strips.
    for (const z of d.plant === 1
      ? [70, -40, -150]
      : [105, 86.5, 68, 49.5, -14, -32, -50.5, -69, -132.5, -151, -169])
      block(
        out,
        'panel',
        s(54.5, 72.6),
        [14.2, 19.3],
        d.plant === 1 ? [z - 24, z + 24] : [z - 5.5, z + 5.5],
        plant,
      );
  });
  // Back wall of the hall under the low end of the roof.
  extrude(
    out,
    'panel',
    [
      [-46.2, -218],
      [-46.2, -190],
      [46.2, -190],
      [46.2, -218],
    ],
    BASE,
    21.4,
    metal,
    { top: false },
  );
  const xs = row(d.across, -43.5, 43.5);
  for (let j = 1; j < xs.length; j++) {
    const [l, r] = [xs[j - 1], xs[j]];
    const y = (x) => roofY(x, -218) - THICK + 0.3;
    quad4(
      out,
      'panel',
      [r, 21.3, -218],
      [l, 21.3, -218],
      [l, y(l), -218],
      [r, y(r), -218],
      metalDark,
    );
  }
}

/** Window bands and doors of the long outer walls. */
function sides(out, d) {
  if (!d.windows) return;
  both((side) => {
    const wall = (x, z0, z1, fn) => fn(longWall(side, x, z0, z1), z1 - z0);
    // Dark ribbon window over the open lower level, on the raised wings and beside the entrance.
    for (const [x, z0, z1, share] of [
      [112.4, 46, 109.5, 1],
      [112.4, -73.5, -9.5, 1],
      [55.3, 142.4, 166.6, 0.45],
    ])
      wall(x, z0, z1, (F, w) => {
        const n = Math.max(2, Math.round(d.windows * share));
        for (let i = 0; i < n; i++) {
          const u0 = (w * i) / n + 0.15;
          const u1 = (w * (i + 1)) / n - 0.15;
          fbox(out, 'glazing', F, u0, u1, 12.2, 16.4, -0.1, 0.12, glassDark);
        }
        fbox(out, 'steel', F, 0, w, 11.1, 12.2, -0.1, 0.6, metal, { bottom: true });
        fbox(out, 'panel', F, 0.4, w - 0.4, BASE, 11, -0.1, 0.06, dark);
      });
    wall(107.4, -194, -123.6, (F, w) => {
      const n = Math.max(4, Math.round(d.windows * 0.9));
      for (let i = 0; i < n; i++)
        fbox(out, 'panel', F, (w * i) / n + 1.2, (w * (i + 1)) / n - 1.2, 0, 6, -0.1, 0.06, dark);
    });
  });
}

/** Right half of the raised foyer floor, from the stone end wall to the middle bay. */
const FLOOR = [
  [44.6, 178],
  [44.6, 198.5],
  [32, 198.5],
  [32, 206],
  [17.5, 206],
];
const SLAB = [17.5, 19.9];

/**
 * Entrance: a set-back lobby, the raised foyer with stepped glass walls under the canopy, its
 * white middle bay with a leaning ribbon window, and the leaning steel columns.
 */
function front(out, d) {
  const plan = [...FLOOR.map(([x, z]) => [-x, z]), ...FLOOR.toReversed()];
  // Lobby glass behind the columns.
  const L = facade([-44.6, 188], [1, 0]);
  const n = d.bays;
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [(89.2 * i) / n, (89.2 * (i + 1)) / n];
    quad4(
      out,
      'glazing',
      L.P(u0, BASE, 0),
      L.P(u1, BASE, 0),
      L.P(u1, SLAB[0], 0),
      L.P(u0, SLAB[0], 0),
      glassDark,
    );
    if (d.mullions && i)
      fbox(out, 'steel', L, u0 - 0.1, u0 + 0.1, BASE, SLAB[0], -0.1, 0.25, metalDark);
  }
  both((side) => {
    const G = side > 0 ? facade([44.55, 188], [0, -1]) : facade([-44.55, 178], [0, 1]);
    quad4(
      out,
      'glazing',
      G.P(0, BASE, 0),
      G.P(10, BASE, 0),
      G.P(10, SLAB[0], 0),
      G.P(0, SLAB[0], 0),
      glassDark,
    );
  });
  if (d.mullions) fbox(out, 'steel', L, 0, 89.2, 11, 11.6, -0.1, 0.4, metal, { bottom: true });
  // Raised floor: a pale edge band with a dark underside.
  const wide = plan.map(([x, z], i) => [
    x + Math.sign(x) * (i === 0 || i === plan.length - 1 ? 0 : 0.9),
    z + 0.9,
  ]);
  extrude(out, 'panel', wide, SLAB[0], SLAB[1], white, { bottom: false });
  out.addCap(
    'panel',
    'palette:#ffffff',
    [...wide].reverse(),
    [],
    () => SLAB[0],
    [0, -1, 0],
    (p) => p,
    belly,
  );
  // Stepped glass between the floor and the canopy.
  const head = (x, z) => roofY(x, z) - 1.6;
  for (let i = 1; i < plan.length; i++) {
    const [a, b] = [plan[i - 1], plan[i]];
    const F = wallFace(a, b);
    const steps = d.mullions ? Math.max(1, Math.round(F.length / (i === FLOOR.length ? 8 : 4))) : 1;
    for (let k = 0; k < steps; k++) {
      const [u0, u1] = [(F.length * k) / steps, (F.length * (k + 1)) / steps];
      const y = (u) => {
        const q = F.P(u, 0, 0);
        return head(q[0], q[2]);
      };
      quad4(
        out,
        'glazing',
        F.P(u0, SLAB[1], 0),
        F.P(u1, SLAB[1], 0),
        F.P(u1, y(u1), 0),
        F.P(u0, y(u0), 0),
        glass,
      );
      if (d.mullions)
        fbox(out, 'steel', F, u0 - 0.09, u0 + 0.09, SLAB[1], y(u0), -0.1, 0.22, white);
    }
    if (d.mullions)
      for (const y of [22.4, 24.9, 27.4])
        fbox(out, 'steel', F, 0, F.length, y - 0.07, y + 0.07, -0.1, 0.16, white);
  }
  // Middle bay: its front leans outward toward the top.
  const bay = (x, y) => [x, y, 211.5 + (y - 17) * 0.38];
  const [w, y0, y1] = [17.5, 17, 26.6];
  quad4(out, 'panel', bay(-w, y0), bay(w, y0), bay(w, y1), bay(-w, y1), white);
  quad4(out, 'panel', [-w, y1, 205.5], bay(-w, y1), bay(w, y1), [w, y1, 205.5], white);
  quad4(out, 'panel', [w, y0, 205.5], bay(w, y0), bay(-w, y0), [-w, y0, 205.5], belly);
  both((side) => {
    const wall = [[w, y0, 205.5], [w, y1, 205.5], bay(w, y1), bay(w, y0)].map(([x, y, z]) => [
      side * x,
      y,
      z,
    ]);
    quad4(out, 'panel', ...(side > 0 ? wall : wall.reverse()), white);
  });
  const pane = (x, y) => {
    const q = bay(x, y);
    return [q[0], q[1], q[2] + 0.12];
  };
  const m = d.mullions ? 14 : 1;
  for (let k = 0; k < m; k++) {
    const [a, b] = [-w + 1.2 + ((2 * w - 2.4) * k) / m, -w + 1.2 + ((2 * w - 2.4) * (k + 1)) / m];
    const gap = d.mullions ? 0.1 : 0;
    quad4(
      out,
      'glazing',
      pane(a + gap, 19.6),
      pane(b - gap, 19.6),
      pane(b - gap, 24.4),
      pane(a + gap, 24.4),
      glassDark,
    );
  }
  // Tall pairs of columns up to the canopy, short pairs up to the raised floor.
  const tube = (a, b, t) => beam(out, 'steel', a, b, t, t, metal);
  // Each pair meets in a low footing on the open terrain in front of the hall.
  const GROUND = 2.8;
  const footing = (x, z, w) =>
    block(out, 'wall', [x - w, x + w], [BASE, GROUND + 0.5], [z - w, z + w], stone);
  both((side) => {
    const foot = [side * 38, GROUND, 203];
    footing(foot[0], foot[2], 1.4);
    for (const [x, z] of [
      [46, 205],
      [30, 215],
    ])
      tube(foot, [side * x, roofY(x, z) - 1.9, z], 1.3);
    if (!d.columns) return;
    for (const [x, z] of [
      [9.5, 207],
      [25, 202.5],
    ]) {
      footing(side * x, z, 1.1);
      for (const lean of [-5, 5])
        tube([side * x, GROUND, z], [side * x + lean, SLAB[0] + 0.1, z], 0.95);
    }
    if (d.columns > 1)
      for (const x of [17, 33])
        for (const lean of [-4, 4])
          tube([side * x, GROUND - 0.2, 194], [side * x + lean, SLAB[0] + 0.1, 194], 0.85);
  });
  if (!d.mullions) return;
  // Joints of the stone end walls.
  both((side) => {
    for (const y of [9, 13, 17, 21]) {
      const F = longWall(side, 54.6, 166.5, 178.6);
      fbox(out, 'wall', F, 0, 12.1, y - 0.06, y + 0.06, -0.1, 0.05, joint);
      const E = facade(side > 0 ? [44.6, 178.6] : [-54.6, 178.6], [1, 0]);
      fbox(out, 'wall', E, 0, 10, y - 0.06, y + 0.06, -0.1, 0.05, joint);
    }
  });
}

function build(out, d) {
  roof(out, d);
  clerestory(out, d);
  wings(out, d);
  sides(out, d);
  front(out, d);
}

export const buildSkyline = outward(
  (out) => build(out, { long: 6, front: 1, across: 6, bays: 1 }),
  {
    maxTriangles: 1000,
  },
);
export const buildDistrict = outward(
  (out) =>
    build(out, {
      long: 10,
      front: 2,
      across: 10,
      bays: 4,
      plant: 1,
      windows: 4,
      columns: 1,
      rim: true,
    }),
  { maxTriangles: 4000 },
);
export const buildStreet = outward(
  (out) =>
    build(out, {
      rim: true,
      columns: 2,
      long: 20,
      front: 4,
      across: 16,
      bays: 16,
      plant: 2,
      windows: 9,
      ribs: true,
      mullions: true,
      kerb: true,
      seams: true,
    }),
  { maxTriangles: 16000 },
);
export const buildCloseup = outward(
  (out) =>
    build(out, {
      rim: true,
      columns: 2,
      long: 40,
      front: 6,
      across: 24,
      bays: 24,
      plant: 2,
      windows: 18,
      ribs: true,
      mullions: true,
      kerb: true,
      seams: true,
    }),
  { maxTriangles: 64000 },
);
