/** Victor Horta's residence and studio, in their common mapped Rue Américaine shell. */
import { readFileSync } from 'node:fs';
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.86 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.95 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.76 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
};
const C = Object.fromEntries(
  Object.entries({
    limestone: 'ddd6bf',
    studio: 'd7d1bb',
    moulding: 'e5dcc4',
    ash: '9ba3a3',
    band: '839298',
    roofGray: 'bbbdb4',
    slate: '636a67',
    brick: 'a37f70',
    clay: '93644d',
    bronze: 'e2b678',
    darkerBronze: 'ba8957',
    gutter: '6f7771',
    copper: '7a9983',
    oak: 'a96a32',
    redOak: '864c38',
    deepOak: '734829',
    linen: 'cccabd',
    glass: '596f7e',
    glassDeep: '415461',
    glassSky: '6e899a',
    shadow: '443d36',
    wine: '926f63',
  }).map(([key, value]) => [key, rgb(value)]),
);
const { local, front, foundation, u, v } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const F = facade([front.center, front.z], [-1, 0]);
const left = front.center - front.xMax,
  right = front.center - front.xMin,
  joint = left + 6.7;
const houseTop = 13.57,
  studioTop = 11.49,
  stoneTop = 11.43;
const houseDoor = { x: -0.79, width: 2.1, bottom: 0.09, top: 2.78, depth: 0.225 };
const studioDoor = { x: 1.53, width: 1.24, bottom: 0.142, top: 2.81, depth: 0.244 };

function rotateBuilder(builder) {
  const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  return withFootprintCaps(
    Object.fromEntries(
      ['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, points, normal, uv, color) =>
          builder[name](slot, ref, points.map(rotate), rotate(normal), uv, color),
      ]),
    ),
  );
}
function pane(out, slot, a, b, y0, y1, d, color) {
  if (b - a < 0.004 || y1 - y0 < 0.004) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
function trim(out, a, b, y0, y1, depth, tint = C.moulding, start = 0) {
  fbox(out, 'trim', F, a, b, y0, y1, start, depth, tint);
}
function line(out, slot, points, w, h, color, closed = false) {
  beamPath(
    out,
    slot,
    points.map((point) => F.P(...point)),
    w,
    h,
    color,
    closed,
  );
}
function cap(out, slot, polygon, y, tint) {
  if (
    !out.addCap(
      slot,
      'palette:#ffffff',
      polygon,
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      tint,
    )
  )
    throw new Error('Roof does not form a simple mapped polygon');
}
function pitchedCap(out, slot, a, b, z0, z1, y, peak, tint) {
  const base = [
    [a, y, z0],
    [a, y, z1],
    [b, y, z1],
    [b, y, z0],
  ];
  const top = [
    [a + 0.05, peak, z0 + 2.5],
    [a + 0.06, peak, z1 - 1.2],
    [b - 0.06, peak, z1 - 1.2],
    [b - 0.05, peak, z0 + 2.5],
  ];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    quad4(out, slot, base[i], base[k], top[k], top[i], tint);
  }
  fan(out, slot, top, tint);
}
function core(out, level) {
  const ring = outwardRing(local),
    split = front.center - joint,
    street = front.z;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (Math.abs(a[1] - street) < 0.006 && Math.abs(b[1] - street) < 0.006) continue;
    quad4(
      out,
      'brick',
      [a[0], foundation, a[1]],
      [b[0], foundation, b[1]],
      [b[0], 10.67, b[1]],
      [a[0], 10.67, a[1]],
      C.brick,
    );
  }
  cap(out, 'slate', ring, 10.67, C.slate);
  abox(
    out,
    'brick',
    [split, 10.62, street + 0.022],
    [front.xMax - 0.065, houseTop, -0.78],
    C.brick,
  );
  pitchedCap(
    out,
    'slate',
    split,
    front.xMax - 0.065,
    street + 0.022,
    -0.78,
    houseTop,
    14.43,
    C.slate,
  );
  abox(
    out,
    'brick',
    [front.xMin + 0.055, 10.62, street + 0.047],
    [split, studioTop, -0.77],
    C.brick,
  );
  pitchedCap(
    out,
    'tile',
    front.xMin + 0.055,
    split,
    street + 0.047,
    -0.77,
    studioTop,
    12.47,
    C.clay,
  );
  abox(out, 'brick', [split + 0.29, 14.02, -4.46], [split + 0.72, 15.19, -3.64], C.limestone);
  abox(out, 'brick', [front.xMax - 0.67, 14.05, -4.13], [front.xMax - 0.22, 15.66, -3.23], C.brick);
  for (const [a, b, z, y] of [
    [split + 0.25, split + 0.76, -4.48, 15.19],
    [front.xMax - 0.71, front.xMax - 0.18, -4.17, 15.66],
  ]) {
    abox(out, 'trim', [a, y, z], [b, y + 0.16, z + 0.89], C.ash);
  }
  if (level > 0) {
    const r = [
      [-1.44, 10.69, 3.8],
      [-1.44, 10.69, 5.44],
      [-0.15, 11.39, 5.44],
      [-0.15, 11.39, 3.8],
    ];
    quad4(out, 'glass', ...r, C.glassSky);
    quad4(
      out,
      'glass',
      [-0.15, 11.39, 3.8],
      [-0.15, 11.39, 5.44],
      [1.16, 10.69, 5.44],
      [1.16, 10.69, 3.8],
      C.glassDeep,
    );
    fan(
      out,
      'glass',
      [
        [-1.44, 10.69, 3.8],
        [-0.15, 11.39, 3.8],
        [1.16, 10.69, 3.8],
      ],
      C.glassDeep,
    );
    fan(
      out,
      'glass',
      [
        [1.16, 10.69, 5.44],
        [-0.15, 11.39, 5.44],
        [-1.44, 10.69, 5.44],
      ],
      C.glassDeep,
    );
    for (const b of [3.81, 4.62, 5.43])
      beamPath(
        out,
        'bronze',
        [
          [-1.43, 10.71, b],
          [-0.15, 11.4, b],
          [1.16, 10.71, b],
        ],
        0.05,
        0.045,
        C.darkerBronze,
      );
    for (const a of [front.xMin + 0.83, front.xMin + 2.65, split - 0.95]) {
      quad4(
        out,
        'glass',
        [a, 11.87, street + 1.0],
        [a, 12.13, street + 1.63],
        [a + 0.59, 12.13, street + 1.63],
        [a + 0.59, 11.87, street + 1.0],
        C.glassDeep,
      );
    }
  }
}

/** Shallow masonry arches and continuous glass, with the divisions added in near tiers. */
function window(
  out,
  {
    x,
    y,
    w,
    h,
    d,
    rise = 0.18,
    tint = C.glass,
    frame = C.redOak,
    stone = false,
    curtain = 0,
    split = 1,
    transom = 0.72,
    level,
  },
) {
  const a = x - w / 2,
    b = x + w / 2,
    top = y + h,
    segments = level === 0 ? 3 : level === 1 ? 4 : 7;
  const crown = Array.from({ length: segments + 1 }, (_, i) => {
    const t = (2 * i) / segments - 1;
    return [x + (t * w) / 2, top - rise * t * t, d];
  });
  fan(
    out,
    'glass',
    [
      F.P(a, y, d),
      F.P(b, y, d),
      ...crown
        .slice()
        .reverse()
        .map((point) => F.P(...point)),
    ],
    tint,
  );
  if (curtain > 0)
    pane(out, 'glass', a + 0.042, b - 0.042, y + 0.035, y + h * curtain, d + 0.012, C.linen);
  if (level === 0) return;
  if (stone) {
    for (const side of [a, b])
      trim(
        out,
        side - 0.095,
        side + 0.095,
        y - 0.05,
        top - rise - 0.025,
        d + 0.048,
        C.moulding,
        d - 0.028,
      );
    if (level > 1)
      line(
        out,
        'trim',
        crown.map(([u, y1, z]) => [u, y1 + 0.02, z + 0.025]),
        0.17,
        0.105,
        C.moulding,
      );
    trim(out, a - 0.1, b + 0.1, y - 0.092, y, d + 0.135, C.ash, d - 0.06);
  }
  line(
    out,
    'oak',
    [
      [a, y, d + 0.034],
      ...crown.map(([u, y1, z]) => [u, y1 - 0.008, z + 0.033]),
      [b, y, d + 0.034],
    ],
    0.06,
    0.058,
    frame,
  );
  fbox(out, 'oak', F, a, b, y - 0.015, y + 0.039, d + 0.006, d + 0.064, frame);
  for (let i = 1; i <= split; i++) {
    const u = a + (w * i) / (split + 1);
    fbox(out, 'oak', F, u - 0.022, u + 0.022, y + 0.027, top - rise, d + 0.007, d + 0.061, frame);
  }
  if (transom > 0) {
    const y1 = y + h * transom;
    fbox(out, 'oak', F, a, b, y1 - 0.036, y1 + 0.027, d + 0.012, d + 0.061, frame);
  }
}
function entrance(out, door, tint, level) {
  const a = door.x - door.width / 2,
    b = door.x + door.width / 2,
    d = -door.depth;
  pane(out, 'oak', a, b, door.bottom, door.top, d, tint);
  for (const x of [a, b]) {
    const jamb = [
      F.P(x, door.bottom, d),
      F.P(x, door.bottom, 0.019),
      F.P(x, door.top, 0.019),
      F.P(x, door.top, d),
    ];
    quad4(out, 'trim', ...(x === a ? jamb : jamb.reverse()), C.moulding);
  }
  trim(out, a - 0.094, b + 0.096, -0.035, door.bottom, 0.105, C.ash, d);
  trim(out, a - 0.08, b + 0.08, door.top, door.top + 0.12, 0.123, C.moulding, 0.01);
  if (level === 0) return;
  const panels =
    door === houseDoor
      ? [
          [0.125, 0.08],
          [0.5, 0.3],
          [0.875, 0.08],
        ]
      : [
          [0.25, 0.2],
          [0.75, 0.2],
        ];
  for (const [center, half] of panels) {
    const x = a + door.width * center,
      w = door.width * half;
    pane(out, 'glass', x - w, x + w, 1.55, door.top - 0.11, d + 0.021, C.glassDeep);
    fbox(out, 'oak', F, x - w, x + w, 0.36, 1.41, d + 0.013, d + 0.039, tint);
    if (level > 1) {
      line(
        out,
        'oak',
        [
          [x - w, 0.39, d + 0.053],
          [x + w, 0.39, d + 0.053],
          [x + w, 1.41, d + 0.053],
          [x, 1.49, d + 0.05],
          [x - w, 1.41, d + 0.053],
        ],
        0.042,
        0.033,
        C.deepOak,
        true,
      );
      line(
        out,
        'bronze',
        [
          [x - 0.03, 1.23, d + 0.101],
          [x - 0.038, 1.12, d + 0.112],
          [x - 0.1, 1.1, d + 0.089],
        ],
        0.035,
        0.032,
        C.darkerBronze,
      );
      if (door === houseDoor) scroll(out, x, 2.17, d + 0.033, w * 0.72, 0.32, 1, level);
    }
  }
  const frames = door === houseDoor ? [a + door.width * 0.183, b - door.width * 0.183] : [door.x];
  for (const x of frames)
    fbox(out, 'oak', F, x - 0.027, x + 0.027, door.bottom, door.top, d + 0.03, d + 0.051, C.redOak);
}
function foundationFront(out, a, b, door, tint, level) {
  const cuts = [
    [a, door.x - door.width / 2],
    [door.x + door.width / 2, b],
  ];
  for (const [x0, x1] of cuts) {
    pane(out, 'stone', x0, x1, foundation, 3.03, 0.006, tint);
    pane(out, 'trim', x0, x1, foundation, 0.46, 0.014, C.ash);
    pane(out, 'trim', x0, x1, 0.455, 0.552, 0.017, C.band);
  }
  pane(out, 'stone', door.x - door.width / 2, door.x + door.width / 2, door.top, 3.03, 0.007, tint);
  pane(
    out,
    'trim',
    door.x - door.width / 2,
    door.x + door.width / 2,
    foundation,
    door.bottom,
    0.009,
    C.ash,
  );
  entrance(out, door, door === houseDoor ? C.oak : C.deepOak, level);
}

/** Scrolls are based on two opposing continuous curves, with simpler silhouettes at distance. */
function scroll(out, x, y, d, width, height, sign, level) {
  const steps = level > 2 ? 11 : 7,
    points = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      r = 1 - 0.86 * t,
      angle = t * Math.PI * 2.2;
    points.push([x + Math.cos(angle) * width * r * sign, y + Math.sin(angle) * height * r, d]);
  }
  line(out, 'bronze', points, 0.024, 0.023, C.bronze);
}
function railing(out, a, b, y, d, arc, height, level, spans) {
  const z = (x) => d + arc * Math.sin((Math.PI * (x - a)) / (b - a));
  const path = (y1) =>
    Array.from({ length: spans + 1 }, (_, i) => {
      const x = a + (i * (b - a)) / spans;
      return [x, y1, z(x)];
    });
  line(out, 'bronze', path(y + height), 0.044, 0.049, C.bronze);
  line(out, 'bronze', path(y + 0.075), 0.037, 0.038, C.darkerBronze);
  if (level === 0) return;
  for (let i = 0; i <= spans; i++) {
    const x = a + (i * (b - a)) / spans;
    line(
      out,
      'bronze',
      [
        [x, y, z(x)],
        [x, y + height, z(x)],
      ],
      0.029,
      0.033,
      C.bronze,
    );
    if (level > 1 && i < spans) {
      const w = (b - a) / spans,
        c = x + w / 2;
      scroll(out, c, y + height * 0.51, z(c) + 0.008, w * 0.4, height * 0.38, 1, level);
      if (level > 2)
        scroll(out, c, y + height * 0.61, z(c) - 0.009, w * 0.32, height * 0.25, -1, level);
    }
  }
}

function residence(out, level) {
  foundationFront(out, left, joint - 0.021, houseDoor, C.limestone, level);
  pane(out, 'stone', left, joint, 3.02, stoneTop, 0.007, C.limestone);
  pane(out, 'stone', left + 0.1, joint - 0.11, stoneTop, houseTop, 0.008, C.roofGray);
  const dwellingY = [3.78, 7.72];
  for (const y of dwellingY)
    window(out, { x: -4.94, y, w: 1.3, h: 2.54, d: 0.037, level, stone: true, curtain: 0.25 });
  window(out, {
    x: -4.99,
    y: 0.82,
    w: 2.12,
    h: 1.88,
    d: 0.034,
    level,
    tint: C.glassDeep,
    split: 2,
    curtain: 0.55,
    transom: 0,
  });
  window(out, {
    x: -2.78,
    y: 1.08,
    w: 0.65,
    h: 1.51,
    d: 0.029,
    level,
    tint: C.glassDeep,
    split: 0,
    stone: true,
  });
  for (const x of [-5.37, -4.3, -2.86])
    pane(out, 'glass', x - 0.34, x + 0.34, 0.3, 0.69, 0.032, C.shadow);
  if (level > 0)
    for (const [a, b] of [
      [-6.01, -3.94],
      [-3.05, -2.51],
    ]) {
      const bars = level > 1 ? 9 : 4;
      for (let i = 0; i <= bars; i++) {
        const x = a + ((b - a) * i) / bars;
        line(
          out,
          'bronze',
          [
            [x, 0.89, 0.132],
            [x, 2.63, 0.132],
          ],
          0.025,
          0.027,
          C.bronze,
        );
      }
      for (const y of [0.89, 2.49])
        line(
          out,
          'bronze',
          [
            [a, y, 0.133],
            [b, y, 0.133],
          ],
          0.042,
          0.041,
          C.bronze,
        );
    }
  for (const x of [-3.09, -1.14])
    window(out, { x, y: 3.74, w: 1.38, h: 2.6, d: 0.051, level, stone: true, curtain: 0.24 });
  const bayLeft = -4.15,
    bayRight = 0.17,
    bayDepth = 0.67;
  fbox(out, 'stone', F, bayLeft, bayRight, 7.19, stoneTop, 0.009, bayDepth, C.limestone, {
    bottom: true,
  });
  trim(out, bayLeft - 0.04, bayRight + 0.04, 7.18, 7.32, bayDepth + 0.074, C.ash, 0.009);
  for (const x of [-3.13, -1.14])
    window(out, {
      x,
      y: 8.14,
      w: 1.37,
      h: 2.72,
      d: bayDepth + 0.024,
      level,
      stone: true,
      curtain: 0.25,
    });
  for (const x of [bayLeft, -2.07, bayRight]) {
    trim(out, x - 0.075, x + 0.075, 7.26, 11.47, bayDepth + 0.05, C.moulding, bayDepth - 0.028);
    line(
      out,
      'bronze',
      [
        [x, 5.67, 0.041],
        [x, 6.14, 0.12],
        [x, 6.71, 0.46],
        [x, 7.24, bayDepth + 0.034],
      ],
      level === 0 ? 0.095 : 0.126,
      0.092,
      C.darkerBronze,
    );
    if (level > 1)
      line(
        out,
        'bronze',
        [
          [x + 0.049, 5.76, 0.1],
          [x + 0.043, 6.31, 0.205],
          [x + 0.08, 6.73, 0.5],
          [x + 0.035, 7.19, 0.71],
        ],
        0.043,
        0.042,
        C.bronze,
      );
  }
  const balcony = [-4.18, 0.2],
    d = 0.77;
  fbox(out, 'bronze', F, ...balcony, 3.08, 3.26, 0.009, d, C.darkerBronze, { bottom: true });
  quad4(
    out,
    'bronze',
    F.P(balcony[0], 3.078, 0.15),
    F.P(balcony[1], 3.078, 0.15),
    F.P(balcony[1], 3.078, d - 0.08),
    F.P(balcony[0], 3.078, d - 0.08),
    C.copper,
  );
  railing(out, ...balcony, 3.25, d, 0.135, 0.8, level, level === 0 ? 3 : 7);
  railing(out, bayLeft + 0.1, bayRight - 0.08, 11.4, bayDepth + 0.022, 0.024, 0.72, level, 3);
  if (level > 1)
    for (const x of [-3.09, -0.94]) {
      line(
        out,
        'bronze',
        [
          [x - 0.91, 11.56, 0.741],
          [x - 0.6, 11.55, 0.742],
          [x + 0.15, 11.96, 0.745],
          [x + 0.61, 12.16, 0.746],
          [x + 0.84, 12.01, 0.744],
        ],
        0.039,
        0.039,
        C.darkerBronze,
      );
      scroll(out, x + 0.41, 11.88, 0.76, 0.35, 0.2, -1, level);
    }
  for (const [x, w] of [
    [-4.88, 1.17],
    [-2.18, 1.35],
  ]) {
    fbox(
      out,
      'trim',
      F,
      x - w / 2 - 0.15,
      x + w / 2 + 0.15,
      11.29,
      13.3,
      0.006,
      0.205,
      C.limestone,
    );
    window(out, {
      x,
      y: 11.52,
      w,
      h: 1.89,
      d: 0.245,
      rise: 0.29,
      level,
      stone: true,
      curtain: 0,
      transom: 0,
    });
    if (level > 0) {
      const sections = level === 1 ? 4 : 8;
      const hood = Array.from({ length: sections + 1 }, (_, i) => {
        const t = (2 * i) / sections - 1;
        return [x + t * (w / 2 + 0.13), 13.53 - 0.23 * t * t, 0.36];
      });
      line(out, 'trim', hood, 0.152, 0.23, C.moulding);
      line(
        out,
        'slate',
        hood.map(([x, y, z]) => [x, y + 0.071, z]),
        0.058,
        0.263,
        C.ash,
      );
    }
  }
  trim(out, left - 0.081, joint + 0.015, 13.48, houseTop, 0.34, C.ash, 0.001);
  trim(out, left - 0.04, joint + 0.005, 13.23, 13.48, 0.22, C.moulding, 0.002);
}

function atelier(out, level) {
  foundationFront(out, joint, right, studioDoor, C.studio, level);
  pane(out, 'stone', joint, right, 3.02, studioTop, 0.011, C.studio);
  window(out, {
    x: 4.35,
    y: 0.3,
    w: 2.96,
    h: 2.77,
    d: 0.026,
    level,
    stone: true,
    tint: C.glassDeep,
    curtain: 0.54,
    split: 2,
    transom: 0.49,
  });
  railing(out, 2.89, 5.79, 0.22, 0.17, 0.078, 0.86, level, level === 0 ? 3 : 6);
  for (const [x, w] of [
    [1.88, 1.52],
    [3.52, 1.54],
    [5.45, 0.96],
  ]) {
    window(out, {
      x,
      y: 4.16,
      w,
      h: 2.6,
      d: 0.043,
      rise: 0.24,
      level,
      stone: true,
      tint: C.glass,
      curtain: 0.29,
      split: w > 1.4 ? 1 : 0,
    });
    railing(out, x - w / 2, x + w / 2, 4.19, 0.146, 0.011, 0.52, level, level === 0 ? 2 : 3);
  }
  trim(out, 2.622, 2.765, 4.16, 6.56, 0.192, C.moulding, 0.009);
  if (level > 0) {
    line(
      out,
      'trim',
      [
        [2.52, 3.82, 0.024],
        [2.614, 4.05, 0.111],
        [2.7, 4.16, 0.214],
        [2.8, 4.05, 0.105],
        [2.91, 3.82, 0.024],
      ],
      0.095,
      0.061,
      C.moulding,
    );
    if (level > 1)
      for (const sign of [-1, 1])
        for (const t of [0.11, 0.22, 0.33]) {
          line(
            out,
            'trim',
            [
              [2.7 + sign * t * 0.41, 3.73, 0.02],
              [2.7 + sign * t * 0.71, 3.94, 0.072],
              [2.7 + sign * t, 4.14, 0.116],
            ],
            0.037,
            0.039,
            C.moulding,
          );
        }
    for (const y of [7.66, 7.75, 10.99])
      trim(out, joint + 0.12, right - 0.13, y, y + 0.073, 0.133, C.ash, 0.009);
  }
  const a = joint + 0.27,
    b = right - 0.18,
    d = 0.075;
  pane(out, 'oak', a, b, 7.76, 8.14, d, C.wine);
  const panels = level === 0 ? 3 : 9;
  for (let i = 0; i < panels; i++) {
    const x0 = a + ((b - a) * i) / panels,
      x1 = a + ((b - a) * (i + 1)) / panels;
    pane(out, 'glass', x0, x1, 8.14, 10.97, d, i % 3 === 1 ? C.glassSky : C.glassDeep);
    if (level > 0 && i > 0)
      fbox(out, 'bronze', F, x0 - 0.016, x0 + 0.016, 8.135, 10.97, d - 0.014, d + 0.033, C.bronze);
  }
  for (const y of [8.14, 8.68, 10.45, 10.91])
    fbox(out, 'bronze', F, a, b, y, y + 0.042, d - 0.013, d + 0.046, C.bronze);
  for (const t of [1 / 3, 2 / 3]) {
    const x = a + t * (b - a);
    fbox(out, 'bronze', F, x - 0.047, x + 0.047, 7.82, 11.15, d - 0.009, 0.19, C.bronze);
    if (level > 1)
      for (const y of [7.84, 11.02])
        fbox(out, 'bronze', F, x - 0.137, x + 0.137, y, y + 0.125, 0.042, 0.235, C.darkerBronze);
  }
  for (const [y0, y1, depth] of [
    [10.99, 11.19, 0.23],
    [11.19, 11.37, 0.36],
    [11.37, studioTop, 0.437],
  ]) {
    fbox(out, 'oak', F, joint - 0.042, right + 0.082, y0, y1, 0.025, depth, C.redOak);
  }
  if (level > 1)
    for (let i = 0; i < 21; i++) {
      const x = a + ((b - a) * i) / 20;
      fbox(out, 'oak', F, x - 0.06, x + 0.06, 11.04, 11.27, 0.051, 0.328, C.oak);
    }
  trim(out, joint - 0.042, joint + 0.036, 0.08, studioTop + 0.075, 0.059, C.band, 0.015);
}

function build(builder, level) {
  const out = rotateBuilder(builder);
  core(out, level);
  residence(out, level);
  atelier(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
