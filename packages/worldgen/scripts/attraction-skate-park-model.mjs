/** 'attraction_skate_park': a neighbourhood concrete skate plaza. A double-ended mini ramp
 * closes the back of the park, with a banked street box between two shorter lines of travel. */
import './install-deterministic-math.mjs';
import { linear, polygonPrism, sweep, tube } from './attraction-structure-kit.mjs';

const palette = {
  concrete: '#c6c4be',
  worn: '#a3a19b',
  flatBottom: '#9e9c96',
  joint: '#96948e',
  steel: '#3d4247',
  polished: '#676d70',
  yellow: '#e3c13b',
  granite: '#858781',
  soil: '#4d392a',
  grass: '#6f7d4b',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const slabY = 0.15;
const ref = 'palette:#ffffff';
const rad = Math.PI / 180;

// A face collapses to a triangle at the toe of a bank. The explicit normal also lets
// the same section run along either world axis.
function face(out, surface, points, normal, tint) {
  const corners = points.filter((p, i) => {
    const q = points[(i + 1) % points.length];
    return p.some((value, k) => Math.abs(value - q[k]) > 1e-8);
  });
  if (corners.length === 4) out.addQuad(surface, ref, corners, normal, [], tint);
  if (corners.length === 3) out.addTriangle(surface, ref, corners, normal, [], tint);
}

// Sixteen circular chords, horizontal at the tangent to the runout. The last
// station is the actual deck lip, shared by the concrete and the coping layout.
function transition(toe, direction, radius, rise) {
  const angle = Math.acos(1 - rise / radius);
  return Array.from({ length: 17 }, (_, i) => {
    const a = (angle * i) / 16;
    return [toe + direction * radius * Math.sin(a), i === 16 ? rise : radius * (1 - Math.cos(a))];
  });
}

// A pour consists of one or more bays across its width. The narrow, flush strip at
// a construction joint follows the entire profile, including the radius.
function pour(out, { axis, start, end, profile, bays = 1, openStart, openEnd, openLast }, holes) {
  const point = (u, h, v) => (axis === 'x' ? [u, slabY + h, v] : [v, slabY + h, u]);
  const vector = (u, h, v) => (axis === 'x' ? [u, h, v] : [v, h, u]);
  const first = profile[0][0],
    last = profile.at(-1)[0];
  holes.push(axis === 'x' ? [start, end, first, last] : [first, last, start, end]);
  const bands = [start];
  for (let i = 1; i < bays; i++) {
    const u = start + ((end - start) * i) / bays;
    bands.push(u - 0.009, u + 0.009);
  }
  bands.push(end);
  for (let i = 1; i < profile.length; i++) {
    const [v0, h0] = profile[i - 1],
      [v1, h1, tint = c.worn] = profile[i];
    const mid = (v0 + v1) / 2;
    const length = Math.hypot(v1 - v0, h1 - h0);
    const n = vector(0, (v1 - v0) / length, (h0 - h1) / length);
    for (let j = 1; j < bands.length; j++) {
      const u = bands[j - 1],
        w = bands[j];
      face(
        out,
        'pour',
        [point(u, h0, v0), point(w, h0, v0), point(w, h1, v1), point(u, h1, v1)],
        n,
        j % 2 === 0 ? c.joint : tint,
      );
    }
    for (const [u, sign, open] of [
      [start, -1, openStart],
      [end, 1, openEnd],
    ]) {
      if (open?.(mid)) continue;
      face(
        out,
        'concrete',
        [point(u, 0, v0), point(u, h0, v0), point(u, h1, v1), point(u, 0, v1)],
        vector(sign, 0, 0),
        c.worn,
      );
    }
  }
  for (const [v, h, sign] of [
    [first, profile[0][1], -1],
    [last, profile.at(-1)[1], 1],
  ]) {
    if (sign === 1 && openLast) continue;
    face(
      out,
      'concrete',
      [point(start, 0, v), point(end, 0, v), point(end, h, v), point(start, h, v)],
      vector(0, 0, sign),
      c.worn,
    );
  }
}

function miniRamp(out, holes) {
  const left = -6.6,
    right = 5.4;
  const back = transition(-6.95, -1, 2, 1.5).reverse();
  const front = transition(-3.95, 1, 2, 1.5);
  const rearLip = back[0][0],
    frontLip = front.at(-1)[0];
  front[0][2] = c.flatBottom;
  pour(
    out,
    {
      axis: 'x',
      start: left,
      end: right,
      bays: 6,
      profile: [[rearLip - 2, 1.5], ...back, ...front, [frontLip + 2, 1.5]],
      openStart: (z) => z < rearLip || z > frontLip,
    },
    holes,
  );
  for (const [lip, sign] of [
    [rearLip, -1],
    [frontLip, 1],
  ]) {
    const z = lip + sign * 0.023;
    tube(out, 'metal', [left + 0.012, 1.637, z], [right - 0.012, 1.637, z], 0.06, c.steel, 8);
    pour(
      out,
      {
        axis: 'z',
        start: Math.min(lip, lip + sign * 2),
        end: Math.max(lip, lip + sign * 2),
        profile: [
          [left - 3.25, 0],
          [left, 1.5],
        ],
        openLast: true,
      },
      holes,
    );
  }
}

function streetFeatures(out, holes) {
  const quarter = transition(
    -14.55 + 1.2 + Math.sqrt(2 * 1.8 * 1.2 - 1.2 * 1.2),
    -1,
    1.8,
    1.2,
  ).reverse();
  const lip = quarter[0][0];
  pour(
    out,
    {
      axis: 'z',
      start: 4.55,
      end: 8.55,
      bays: 2,
      profile: [[lip - 1.2, 1.2], ...quarter],
      openStart: (x) => x < lip,
    },
    holes,
  );
  pour(
    out,
    {
      axis: 'x',
      start: lip - 1.2,
      end: lip,
      profile: [
        [4.55 - 1.2 / Math.tan(25 * rad), 0],
        [4.55, 1.2],
      ],
      openLast: true,
    },
    holes,
  );
  tube(out, 'metal', [lip - 0.018, 1.34, 4.56], [lip - 0.018, 1.34, 8.54], 0.05, c.steel, 8);

  const toe = 1.5 + 1 / Math.tan(25 * rad);
  pour(
    out,
    {
      axis: 'z',
      start: 4.05,
      end: 8.05,
      // A 100 mm stripe stands 5 mm proud on each lip and turns down the bank.
      profile: [
        [-toe, 0],
        [-1.59, 1 - 0.09 * Math.tan(25 * rad)],
        [-1.5, 1.005, c.yellow],
        [-1.4, 1.005, c.yellow],
        [-1.388, 1, c.yellow],
        [1.388, 1],
        [1.4, 1.005, c.yellow],
        [1.5, 1.005, c.yellow],
        [1.59, 1 - 0.09 * Math.tan(25 * rad), c.yellow],
        [toe, 0],
      ],
    },
    holes,
  );
  // Carry the stripe around the front arris of each ledge so its return is visible
  // from a standing eye. The raised paint is part of the closed section.
  sweep(
    out,
    'metal',
    [
      [7.57, 1.13],
      [7.57, 1.524],
      [7.596, 1.55, 'metal', c.polished],
      [7.882, 1.55],
      [7.884, 1.555, 'pour', c.yellow],
      [7.984, 1.555, 'pour', c.yellow],
      [8.015, 1.524, 'pour', c.yellow],
      [8.015, 1.45, 'pour', c.yellow],
      [8.01, 1.45, 'pour', c.yellow],
      [8.01, 1.13],
    ],
    -1.49,
    1.49,
    c.steel,
  );

  const platformEnd = -5.2,
    crest = platformEnd + 1.5;
  pour(
    out,
    {
      axis: 'x',
      start: 9.55,
      end: 14.55,
      bays: 2,
      profile: [
        [platformEnd, 1],
        [crest, 1],
        [crest + 1 / Math.tan(30 * rad), 0],
      ],
    },
    holes,
  );
  sweep(
    out,
    'granite',
    [
      [2.05, 0.132],
      [2.05, 0.572],
      [2.078, 0.6],
      [2.42, 0.6],
      [2.422, 0.605, 'pour', c.yellow],
      [2.522, 0.605, 'pour', c.yellow],
      [2.555, 0.572, 'pour', c.yellow],
      [2.555, 0.5, 'pour', c.yellow],
      [2.55, 0.5, 'pour', c.yellow],
      [2.55, 0.132],
    ],
    9.55,
    14.55,
    c.granite,
  );
}

// Cut the ramp footprints from each slab panel. The shared slab underside closes
// the whole casting, so no buried slab floor crosses a transition or its access bank.
function subtractRect(rect, hole) {
  const [x0, x1, z0, z1] = rect;
  const l = Math.max(x0, hole[0]),
    r = Math.min(x1, hole[1]);
  const b = Math.max(z0, hole[2]),
    f = Math.min(z1, hole[3]);
  if (r - l < 1e-7 || f - b < 1e-7) return [rect];
  return [
    [x0, l, z0, z1],
    [r, x1, z0, z1],
    [l, r, z0, b],
    [l, r, f, z1],
  ].filter(([a, b, c, d]) => b - a > 1e-7 && d - c > 1e-7);
}

function slab(out, holes) {
  // Flush saw cuts sit between large rectangular pours. Along the front, the last
  // 60 cm feathers down to grade to admit walkers directly from the host plaza.
  const divisions = (lo, hi, pitch) => {
    const cuts = [lo];
    for (let s = lo + pitch; s < hi - 0.02; s += pitch) cuts.push(s - 0.008, s + 0.008);
    return [...cuts, hi];
  };
  const xs = divisions(-15, 15, 3),
    zs = [...divisions(-11, 10.4, 3.5), 11];
  const height = (z) => (z > 10.4 ? (slabY * (11 - z)) / 0.6 : slabY);
  for (let i = 1; i < xs.length; i++) {
    for (let j = 1; j < zs.length; j++) {
      let tiles = [[xs[i - 1], xs[i], zs[j - 1], zs[j]]];
      for (const hole of holes) tiles = tiles.flatMap((tile) => subtractRect(tile, hole));
      for (const [l, r, b, f] of tiles) {
        const bevel = b >= 10.4;
        const seam = i % 2 === 0 || (!bevel && j % 2 === 0);
        face(
          out,
          'concrete',
          [
            [l, height(b), b],
            [l, height(f), f],
            [r, height(f), f],
            [r, height(b), b],
          ],
          bevel ? [0, 4 / Math.sqrt(17), 1 / Math.sqrt(17)] : [0, 1, 0],
          seam ? c.joint : c.concrete,
        );
      }
    }
  }
  for (const x of [-15, 15]) {
    for (const [b, f] of [
      [-11, 10.4],
      [10.4, 11],
    ]) {
      face(
        out,
        'concrete',
        [
          [x, -0.3, b],
          [x, -0.3, f],
          [x, height(f), f],
          [x, height(b), b],
        ],
        [Math.sign(x), 0, 0],
        c.concrete,
      );
    }
  }
  for (const z of [-11, 11]) {
    face(
      out,
      'concrete',
      [
        [-15, -0.3, z],
        [15, -0.3, z],
        [15, height(z), z],
        [-15, height(z), z],
      ],
      [0, 0, Math.sign(z)],
      c.concrete,
    );
  }
  face(
    out,
    'concrete',
    [
      [-15, -0.3, -11],
      [15, -0.3, -11],
      [15, -0.3, 11],
      [-15, -0.3, 11],
    ],
    [0, -1, 0],
    c.concrete,
  );
}

function flatRail(out) {
  const z = 10.04,
    y = slabY + 0.4 - 0.036;
  tube(out, 'metal', [7.5, y, z], [11.5, y, z], 0.036, c.steel, 8);
  for (const x of [8.12, 10.88]) {
    polygonPrism(out, 'metal', 0.123, 8, 0.138, 0.168, c.steel, [x, z]);
    tube(out, 'metal', [x, 0.163, z], [x, y, z], 0.032, c.steel, 8);
    for (const dx of [-0.061, 0.061])
      for (const dz of [-0.061, 0.061]) {
        polygonPrism(out, 'metal', 0.012, 6, 0.166, 0.179, c.polished, [x + dx, z + dz]);
      }
  }
}

function kerbs(out) {
  // Chamfered precast troughs with an inset soil margin and a narrow grass strip.
  for (const x of [-14.79, 14.79]) {
    for (const [start, end] of [
      [-10.72, -6.1],
      [-1.35, 1.35],
      [6.4, 10.24],
    ]) {
      const section = [
        [-0.2, 0.133],
        [-0.2, 0.565],
        [-0.167, 0.6],
        [-0.132, 0.6],
        [-0.118, 0.575],
        [-0.067, 0.575],
        [0.067, 0.575],
        [0.118, 0.575],
        [0.132, 0.6],
        [0.167, 0.6],
        [0.2, 0.565],
        [0.2, 0.133],
      ];
      // Close the pockets with 10 cm of concrete at each end.
      const rows = [start, start + 0.1, end - 0.1, end];
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < section.length; i++) {
          const k = (i + 1) % section.length;
          const [a, h] = section[i],
            [b, g] = section[k];
          const length = Math.hypot(b - a, g - h);
          const tint =
            j === 1 && i === 5 ? c.grass : j === 1 && (i === 4 || i === 6) ? c.soil : c.concrete;
          face(
            out,
            'concrete',
            [
              [x + a, h, rows[j]],
              [x + b, g, rows[j]],
              [x + b, g, rows[j + 1]],
              [x + a, h, rows[j + 1]],
            ],
            [(h - g) / length, (b - a) / length, 0],
            tint,
          );
        }
      }
      for (const z of [start, end]) {
        for (let i = 1; i < section.length - 2; i++) {
          const [a, h] = section[i],
            [b, g] = section[i + 1];
          face(
            out,
            'concrete',
            [
              [x + a, 0.133, z],
              [x + a, h, z],
              [x + b, g, z],
              [x + b, 0.133, z],
            ],
            [0, 0, z === start ? -1 : 1],
            c.concrete,
          );
        }
      }
    }
  }
}

// A flush drain at each corner of the riding area. Each slotted cover replaces
// a rectangle of slab. Its rounded slot mouths bevel down to shallow closed beds.
function drain(out, x, z, holes) {
  const halfWidth = 0.16,
    pitch = 0.075,
    count = 10;
  const back = z - (count * pitch) / 2;
  holes.push([x - halfWidth, x + halfWidth, back, back + count * pitch]);
  const rim = 0.012;
  for (let i = 0; i < count; i++) {
    const mid = back + (i + 0.5) * pitch;
    // Eight perimeter stations correspond to the flats and bevels of each slot.
    const outline = (w, d, bevel, y) =>
      [
        [-w + bevel, -d],
        [w - bevel, -d],
        [w, -d + bevel],
        [w, d - bevel],
        [w - bevel, d],
        [-w + bevel, d],
        [-w, d - bevel],
        [-w, -d + bevel],
      ].map(([dx, dz]) => [x + dx, y, mid + dz]);
    const outer = outline(halfWidth, pitch / 2, rim, slabY);
    const mouth = outline(0.118, 0.018, 0.011, slabY);
    const bed = outline(0.114, 0.014, 0.008, slabY - 0.024);
    for (let k = 0; k < 8; k++) {
      const next = (k + 1) % 8;
      face(out, 'metal', [outer[k], outer[next], mouth[next], mouth[k]], [0, 1, 0], c.polished);
      const dx = mouth[next][0] - mouth[k][0],
        dz = mouth[next][2] - mouth[k][2];
      const run = Math.hypot(dx, dz);
      const inwardX = -dz / run,
        inwardZ = dx / run;
      const inset = inwardX * (bed[k][0] - mouth[k][0]) + inwardZ * (bed[k][2] - mouth[k][2]);
      const length = Math.hypot(0.024, inset);
      face(
        out,
        'metal',
        [mouth[k], mouth[next], bed[next], bed[k]],
        [(inwardX * 0.024) / length, inset / length, (inwardZ * 0.024) / length],
        c.steel,
      );
    }
    out.addConvexPolygon('metal', ref, bed, [0, 1, 0], () => [0, 0], c.steel);
    // Square off the cover's four corners so successive ribs share a continuous face.
    for (const [a, b, k] of [
      [7, 0, [-1, -1]],
      [1, 2, [1, -1]],
      [3, 4, [1, 1]],
      [5, 6, [-1, 1]],
    ]) {
      face(
        out,
        'metal',
        [outer[a], [x + k[0] * halfWidth, slabY, mid + (k[1] * pitch) / 2], outer[b]],
        [0, 1, 0],
        c.polished,
      );
    }
  }
}

function build(out) {
  const holes = [];
  miniRamp(out, holes);
  streetFeatures(out, holes);
  for (const x of [-13.8, 13.8]) {
    for (const z of [-8.8, 9.55]) drain(out, x, z, holes);
  }
  slab(out, holes);
  flatRail(out);
  kerbs(out);
}

export const skatePark = {
  id: 'attraction_skate_park',
  recipe: 'attraction-skate-park-model.mjs',
  title: 'Neighbourhood skate park',
  category: 'skate-park',
  brief:
    'A pale poured-concrete plaza with a full-width mini-ramp line at the back, a yellow-striped funbox in the middle and a low grind rail at the entrance. Narrow planted kerbs frame the quarter pipe and granite ledge.',
  origin:
    'The slab is centred on Y=0 grade and extends down to -0.3 m. Walk in from +Z across its feathered front edge.',
  scaleBasis:
    '30 by 22 m slab at Y=0.15 m. The 12 m wide mini ramp rises 1.5 m from its 3 m flat. The quarter pipe rises 1.2 m, both street banks rise 1 m, and the front rail stands 0.4 m high.',
  palette,
  surfaces: {
    concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
    pour: { name: 'skate-trowelled-concrete', slot: 'foundation', roughness: 0.77, metallic: 0 },
    metal: {
      graph: 'metal_stainless',
      slot: 'trim',
      roughness: 0.4,
      metallic: 0.65,
      projection: 'long-edge',
    },
    granite: { graph: 'stone_granite', slot: 'wall', roughness: 0.67, metallic: 0 },
  },
  maxRelief: 0.3,
  hostPlacement: {
    overrideSize: [34, 26],
    surface: 'plaza',
    notes:
      'Keep the front apron at grade for roll-in access. The mini ramp has a separate access bank at the left end of each deck.',
  },
  limits: 'Static castings and hardware. Skaters and their motion belong to the host scene.',
  qaCameras: [
    { name: 'eye-30m', position: [-18, 1.7, 24], lookAt: [0, 0.65, 0] },
    { name: 'half-pipe', position: [-5.95, 1.72, -5.45], lookAt: [2.5, 0.94, -5.25] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
