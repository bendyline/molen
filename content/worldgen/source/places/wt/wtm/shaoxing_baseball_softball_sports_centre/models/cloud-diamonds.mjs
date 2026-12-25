/** The two Shaoxing competition parcels, placed on OpenStreetMap geometry with the published plan. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['screen', 'concrete', 'frame'];

export const surfaces = {
  membrane: { graph: 'metal_painted', slot: 'roof', metallic: 0.03, roughness: 0.76 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.18, roughness: 0.68 },
  screen: { graph: 'metal_painted', slot: 'trim', metallic: 0.2, roughness: 0.69 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  turf: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  clay: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
};

// Local metres (+X east, +Z south) from OpenStreetMap, with generic rules where nothing is mapped:
// - fields: OSM pitches 1188391158, 1188391160, 1317496304 and 1317496305, each squared to the
//   intersection of its two straight edges. Home plate sits on that corner's bisector, 18.3 m
//   (baseball) or 7.6 m (softball) out, and the bases sit 45 degrees either side of the bisector.
// - stands: 3 m outside the two straight pitch edges, over the length the mapped stand building
//   touches, with points every 15 m.
// - roofs: OSM stand buildings 1188391157, 1188391159 and 1317496306. The crest runs through the
//   stand-line ends and corner, pushed back by the seating depth plus 10 m. Supports are every
//   18 m, 2 m behind the seating.
// - gym: the OSM rooftop training pitch 1188391161 stands in for the gym below it.
// - hotel: OSM way 1128379526.
// - bridges: a generic straight 10 m walkway between the two mapped stand buildings.
const trace = {
  fields: [
    {
      name: 'Main baseball',
      outline: [
        [-229.26, -93.24],
        [-127.7, -110.42],
        [-118.02, -125.69],
        [-114.67, -130.9],
        [-110.57, -138.73],
        [-107.22, -151.02],
        [-104.99, -164.42],
        [-105.73, -188.26],
        [-112.06, -203.16],
        [-120.99, -216.19],
        [-131.8, -227.37],
        [-147.45, -236.68],
        [-161.97, -241.89],
        [-174.63, -242.63],
        [-191.02, -240.41],
        [-205.55, -235.56],
        [-217.84, -227.37],
      ],
      home: [-216.86, -106.7],
      first: [-189.46, -107.83],
      third: [-218, -134.11],
      size: 27.43,
      stands: [
        [-223.74, -193.4],
        [-224.96, -179.13],
        [-226.17, -164.86],
        [-227.39, -150.58],
        [-228.6, -136.31],
        [-229.82, -122.04],
        [-231.03, -107.76],
        [-232.57, -89.63],
        [-214.66, -92.66],
        [-200.57, -95.05],
        [-186.48, -97.43],
        [-172.38, -99.82],
        [-158.29, -102.2],
        [-144.2, -104.59],
        [-130.11, -106.97],
      ],
      booths: [],
    },
    {
      name: 'Second baseball',
      outline: [
        [-33.84, -98.15],
        [38.41, -99.62],
        [77.15, -121.22],
        [82.73, -136.11],
        [86.83, -147.67],
        [87.58, -155.86],
        [88.32, -170.75],
        [86.09, -181.18],
        [83.48, -192.36],
        [77.15, -202.41],
        [68.95, -212.46],
        [55.18, -224.01],
        [44.37, -230.34],
        [28.73, -233.69],
        [16.07, -233.69],
        [-0.69, -231.09],
        [-9.63, -228.85],
        [-21.55, -221.4],
        [-33.84, -176.71],
      ],
      home: [-21.03, -111.22],
      first: [6.4, -111.5],
      third: [-21.31, -138.65],
      size: 27.43,
      stands: [
        [-36.84, -176.71],
        [-36.84, -161],
        [-36.84, -145.29],
        [-36.84, -129.58],
        [-36.84, -113.86],
        [-36.84, -95.09],
        [-19.33, -95.45],
        [-4.88, -95.74],
        [9.57, -96.03],
        [24.02, -96.33],
        [38.47, -96.62],
      ],
      booths: [],
    },
    {
      name: 'Main softball',
      outline: [
        [166.36, 239.41],
        [240.91, 240.11],
        [240.91, 227.15],
        [238.64, 215.33],
        [233.64, 199.42],
        [225.9, 186.92],
        [216.82, 177.6],
        [200.91, 169.19],
        [191.36, 166.69],
        [180.91, 165.1],
        [165.9, 165.55],
      ],
      home: [171.74, 234.04],
      first: [190.03, 234.07],
      third: [171.77, 215.75],
      size: 18.29,
      stands: [
        [163, 181.51],
        [163.09, 195.99],
        [163.18, 210.47],
        [163.27, 224.95],
        [163.38, 242.38],
        [181.85, 242.56],
        [197.37, 242.7],
        [212.89, 242.85],
        [228.41, 242.99],
      ],
      booths: [],
    },
    {
      name: 'Second softball',
      outline: [
        [269.54, 210.38],
        [347.03, 211.28],
        [346.36, 199.46],
        [344.76, 186.28],
        [339.09, 171.97],
        [330.68, 160.38],
        [321.35, 149.47],
        [307.72, 141.97],
        [291.81, 136.05],
        [280.22, 134.01],
        [269.08, 134.7],
      ],
      home: [274.93, 205.02],
      first: [293.22, 205.07],
      third: [274.98, 186.73],
      size: 18.29,
      stands: [
        [266.37, 181.75],
        [266.45, 196.07],
        [266.56, 213.35],
        [283.95, 213.55],
        [298.39, 213.72],
      ],
      booths: [],
    },
  ],
  roofs: [
    {
      name: 'Main cloud roof',
      outline: [
        [-243.16, -194.22],
        [-226.03, -199.06],
        [-222.68, -199.06],
        [-220.82, -196.82],
        [-220.08, -193.09],
        [-226.78, -122.33],
        [-226.4, -116.01],
        [-224.54, -110.79],
        [-222.31, -107.07],
        [-217.84, -102.59],
        [-213.74, -99.24],
        [-206.29, -97.75],
        [-200.33, -98.13],
        [-130.69, -110.42],
        [-127.7, -110.42],
        [-125.1, -107.81],
        [-125.1, -103.72],
        [-131.43, -89.94],
        [-135.52, -85.84],
        [-196.61, -62.37],
        [-207.03, -57.53],
        [-215.97, -50.08],
        [-222.68, -43.37],
        [-227.52, -36.3],
        [-232.73, -26.62],
        [-235.34, -19.17],
        [-236.46, -9.11],
        [-238.7, 14.73],
        [-240.19, 18.82],
        [-244.66, 22.92],
        [-256.57, 28.51],
        [-260.67, 27.76],
        [-262.94, 25.49],
        [-264.02, 24.41],
        [-263.65, -64.6],
        [-264.02, -72.06],
        [-267.75, -80.62],
        [-272.59, -88.06],
        [-277.43, -92.91],
        [-286.37, -97.38],
        [-327.34, -98.13],
        [-334.41, -100.35],
        [-336.65, -104.08],
        [-334.04, -120.47],
        [-331.06, -122.71],
        [-280.78, -124.94],
        [-273.71, -126.8],
        [-267.75, -130.15],
        [-261.78, -135.38],
        [-258.07, -141.33],
        [-254.71, -149.15],
      ],
      crest: [
        [-250.25, -195.66],
        [-250.61, -70.08],
        [-125.67, -80.74],
      ],
      supports: [
        [-242.27, -194.98],
        [-243.49, -180.71],
        [-244.7, -166.43],
        [-245.92, -152.16],
        [-247.13, -137.89],
        [-248.35, -123.61],
        [-249.56, -109.34],
        [-247.37, -92.65],
        [-245.19, -75.96],
        [-228.37, -75.14],
        [-211.56, -74.32],
        [-197.47, -76.71],
        [-183.37, -79.09],
        [-169.28, -81.48],
        [-155.19, -83.86],
        [-141.1, -86.25],
        [-127, -88.63],
      ],
    },
    {
      name: 'Second baseball roof',
      outline: [
        [-50.6, -175.6],
        [-62.89, -108.56],
        [-62.89, -101.48],
        [-61.77, -94.4],
        [-58.42, -87.7],
        [-53.21, -79.5],
        [-45.39, -73.54],
        [-38.68, -70.19],
        [-31.98, -69.44],
        [-25.65, -68.71],
        [-14.1, -69.82],
        [29.1, -79.87],
        [32.45, -81.74],
        [41.39, -93.29],
        [41.39, -98.13],
        [38.41, -99.62],
        [-16.71, -98.5],
        [-22.67, -99.99],
        [-26.77, -103.34],
        [-30.12, -108.18],
        [-33.1, -112.66],
        [-33.84, -117.12],
        [-33.84, -176.71],
        [-35.71, -180.06],
        [-39.43, -180.06],
      ],
      crest: [
        [-59.24, -176.71],
        [-53.07, -79.66],
        [38.93, -74.23],
      ],
      supports: [
        [-51.24, -176.71],
        [-51.24, -161],
        [-51.24, -145.29],
        [-51.24, -129.58],
        [-51.24, -113.86],
        [-49.26, -99.52],
        [-47.28, -85.17],
        [-33.16, -83.11],
        [-19.04, -81.05],
        [-4.59, -81.34],
        [9.86, -81.64],
        [24.31, -81.93],
        [38.76, -82.22],
      ],
    },
    {
      name: 'Main softball roof',
      outline: [
        [164.2, 181.5],
        [145.67, 184.24],
        [140.21, 214.69],
        [138.85, 239.69],
        [141.8, 255.38],
        [148.62, 265.61],
        [157.26, 271.29],
        [168.4, 273.33],
        [221.13, 266.29],
        [231.81, 250.15],
        [232.26, 246.28],
        [228.4, 244.01],
        [173.42, 243.64],
        [167.02, 240.36],
        [164.53, 236.29],
      ],
      crest: [
        [142.1, 181.64],
        [149, 257.55],
        [228.21, 263.89],
      ],
      supports: [
        [150.1, 181.59],
        [150.19, 196.07],
        [150.28, 210.55],
        [150.37, 225.03],
        [152.44, 238.39],
        [154.51, 251.75],
        [168.12, 253.6],
        [181.73, 255.46],
        [197.25, 255.6],
        [212.77, 255.75],
        [228.29, 255.89],
      ],
    },
  ],
  gym: [
    [-327.34, -98.13],
    [-339.87, -98.46],
    [-354.94, 15.97],
    [-354.02, 20.89],
    [-351.25, 23.97],
    [-346.95, 26.13],
    [-262.94, 25.49],
    [-263.65, -64.6],
    [-264.02, -72.06],
    [-267.75, -80.62],
    [-272.59, -88.06],
    [-277.43, -92.91],
    [-286.37, -97.38],
  ],
  hotel: [
    [-330.63, -177.14],
    [-293.08, -178.53],
    [-284.05, -184.79],
    [-271.19, -219.2],
    [-246.5, -218.85],
    [-260.06, -168.45],
    [-269.44, -154.2],
    [-282.3, -144.82],
    [-298.65, -142.38],
    [-334.45, -138.9],
    [-337.57, -144.47],
    [-334.45, -172.28],
  ],
  bridges: [
    [
      [-125.1, -110.6],
      [-114.73, -110.6],
      [-104.36, -110.6],
      [-93.99, -110.6],
      [-83.63, -110.6],
      [-73.26, -110.6],
      [-62.89, -110.6],
      [-62.89, -100.6],
      [-73.26, -100.6],
      [-83.63, -100.6],
      [-93.99, -100.6],
      [-104.36, -100.6],
      [-114.73, -100.6],
      [-125.1, -100.6],
    ],
  ],
};
const white = [0.91, 0.92, 0.89];
const soffit = [0.78, 0.8, 0.79];
const stone = [0.52, 0.52, 0.48];
const glass = [0.24, 0.37, 0.43];
const bronze = [0.48, 0.37, 0.31];
const lawn = [0.105, 0.26, 0.15];
const clay = [0.63, 0.33, 0.24];
const softballClay = [0.71, 0.5, 0.33];
const seats = [0.55, 0.6, 0.61];
const paint = [0.85, 0.84, 0.77];
const rootFloors = [1.9, 1.5, 0.25, 0.6];

const scale = (rgb, value) => rgb.map((channel) => channel * value);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const P = ([x, z], y) => [x, y, z];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const mag = (v) => Math.hypot(...v);
const unit = (v) => v.map((n) => n / mag(v));
const times = (v, n) => v.map((x) => x * n);

function surface(out, material, points, facing, tone) {
  const normal = normalFor(...points.slice(0, 3));
  const oriented =
    normal.reduce((sum, x, i) => sum + x * facing[i], 0) >= 0 ? points : [...points].reverse();
  if (oriented.length === 3) {
    out.addTriangle(
      material,
      'palette:#ffffff',
      oriented,
      normalFor(...oriented),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tone,
    );
  } else {
    quad(out, material, oriented, normalFor(...oriented.slice(0, 3)), tone);
  }
}

function floor(out, material, ring, y, tone) {
  const list = earcut(ring.flat());
  for (let i = 0; i < list.length; i += 3) {
    surface(
      out,
      material,
      list.slice(i, i + 3).map((j) => P(ring[j], y)),
      [0, 1, 0],
      tone,
    );
  }
}

function edges(out, material, ring, y0, y1, tone) {
  const reversed =
    ring.reduce((sum, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) < 0;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const d = sub(b, a);
    const dir = P(times([d[1], -d[0]], reversed ? -1 : 1), 0);
    surface(out, material, [P(a, y0), P(b, y0), P(b, y1), P(a, y1)], dir, tone);
  }
}

function slab(out, material, ring, y0, y1, tone) {
  edges(out, material, ring, y0, y1, tone);
  floor(out, material, ring, y1, tone);
}

function paintLine(out, a, b, y, width, tone) {
  const [dx, dz] = unit(sub(b, a));
  const d = times([dz, -dx], width / 2);
  surface(
    out,
    'frame',
    [P(add(a, d), y), P(add(b, d), y), P(sub(b, d), y), P(sub(a, d), y)],
    [0, 1, 0],
    tone,
  );
}

function playField(out, field, y, detail) {
  if (detail === 0) floor(out, 'turf', field.outline, y, lawn);
  else slab(out, 'turf', field.outline, 0, y, lawn);
  const { home, first, size } = field;
  const east = unit(sub(first, home));
  const north = [-east[1], east[0]].map((v) => -v);
  const point = (a, b) => add(home, add(times(east, a), times(north, b)));
  const pad = (one, two, r) => [
    point(one - r, two),
    point(one, two - r),
    point(one + r, two),
    point(one, two + r),
  ];
  const infield =
    field.size > 20
      ? [
          [-2, -3],
          [size + 3, -1],
          [size + 8, 9],
          [size + 9, 23],
          [size + 5, size + 3],
          [19, size + 9],
          [7, size + 8],
          [-1, size + 4],
        ]
      : [
          [-2, -3],
          [size + 6, -2],
          [size + 11, 5],
          [size + 12, 12],
          [size + 9, 21],
          [size + 3, 27],
          [10, 30],
          [1, 27],
          [-3, size + 3],
        ];
  const dirt = field.size > 20 ? clay : softballClay;
  floor(
    out,
    'clay',
    infield.map(([a, b]) => point(a, b)),
    y + 0.025,
    dirt,
  );
  if (field.size > 20) {
    floor(
      out,
      'turf',
      [
        [2, 2],
        [size - 2, 2],
        [size - 2, size - 2],
        [2, size - 2],
      ].map(([a, b]) => point(a, b)),
      y + 0.05,
      scale(lawn, 1.11),
    );
  }
  floor(
    out,
    'clay',
    pad(size / 2, size / 2, field.size > 20 ? 2.8 : 1.4),
    y + 0.075,
    scale(dirt, 1.28),
  );
  for (const [a, b] of [
    [0, 0],
    [size, 0],
    [size, size],
    [0, size],
  ]) {
    floor(out, 'frame', pad(a, b, field.size > 20 ? 0.68 : 0.52), y + 0.09, paint);
  }
  if (detail > 0) {
    const short = field.size > 20 ? 91 : 62;
    for (const [a, b] of [
      [short, 0],
      [0, short],
    ])
      paintLine(out, home, point(a, b), y + 0.105, 0.22, paint);
    for (let i = 1; i < field.outline.length - 1; i++) {
      const a = field.outline[i],
        b = field.outline[i + 1];
      const innerA = mix(a, home, 0.035),
        innerB = mix(b, home, 0.035);
      surface(
        out,
        'clay',
        [P(a, y + 0.06), P(b, y + 0.06), P(innerB, y + 0.06), P(innerA, y + 0.06)],
        [0, 1, 0],
        scale(clay, 0.88),
      );
      const vec = sub(b, a);
      surface(
        out,
        'screen',
        [P(a, y + 0.08), P(b, y + 0.08), P(b, y + 2.55), P(a, y + 2.55)],
        P([vec[1], -vec[0]], 0),
        [0.22, 0.34, 0.32],
      );
      // The fence is seen from the street as well, so it has a back and an edge on top.
      const away = times(unit([-vec[1], vec[0]]), 0.15);
      const [c, d] = [add(a, away), add(b, away)];
      surface(
        out,
        'screen',
        [P(c, 0), P(d, 0), P(d, y + 2.55), P(c, y + 2.55)],
        P(away, 0),
        [0.2, 0.31, 0.29],
      );
      surface(
        out,
        'screen',
        [P(a, y + 2.55), P(b, y + 2.55), P(d, y + 2.55), P(c, y + 2.55)],
        [0, 1, 0],
        [0.22, 0.34, 0.32],
      );
    }
  }
}

function stand(out, field, index, detail) {
  const y = rootFloors[index];
  const rows = [1, 3, 8][detail];
  const depth = [16.6, 12.4, 10.9, 6.6][index];
  const totalRise = [9.9, 6.3, 4.4, 2.9][index];
  const wide = field.stands.map((point, i, all) => {
    const [dx, dz] = unit(sub(all[Math.min(i + 1, all.length - 1)], all[Math.max(0, i - 1)]));
    return add(point, times([-dz, dx], depth));
  });
  for (let i = 0; i < field.stands.length - 1; i++) {
    const [a, b, c, d] = [field.stands[i], field.stands[i + 1], wide[i + 1], wide[i]];
    const [dx, dz] = unit(sub(b, a));
    const facing = [-dz, 0, dx];
    const sill = y + 0.46;
    for (let row = 0; row < rows; row++) {
      const p = row / rows,
        q = (row + 1) / rows;
      const f = mix(a, d, p),
        g = mix(b, c, p),
        h = mix(b, c, q),
        j = mix(a, d, q);
      const top = sill + totalRise * q;
      surface(
        out,
        'concrete',
        [P(f, top), P(g, top), P(h, top), P(j, top)],
        [0, 1, 0],
        scale(seats, 0.88 + 0.06 * ((i + row) % 3)),
      );
      surface(
        out,
        'concrete',
        [P(f, top - totalRise / rows), P(g, top - totalRise / rows), P(g, top), P(f, top)],
        times(facing, -1),
        stone,
      );
    }
    surface(
      out,
      'concrete',
      [P(c, 0), P(d, 0), P(d, sill + totalRise), P(c, sill + totalRise)],
      facing,
      stone,
    );
    // Stepped end walls close the space below the seats.
    for (const [near, far, side] of detail === 0
      ? []
      : [...(i === 0 ? [[a, d, -1]] : []), ...(i === field.stands.length - 2 ? [[b, c, 1]] : [])]) {
      for (let row = 0; row < rows; row++) {
        const [f, g] = [mix(near, far, row / rows), mix(near, far, (row + 1) / rows)];
        const top = sill + (totalRise * (row + 1)) / rows;
        surface(
          out,
          'concrete',
          [P(f, 0), P(g, 0), P(g, top), P(f, top)],
          [dx * side, 0, dz * side],
          scale(stone, 0.94),
        );
      }
    }
    if (detail > 0 && index < 3) {
      const deck = sill + totalRise * 0.56;
      surface(
        out,
        'frame',
        [P(c, deck - 0.18), P(d, deck - 0.18), P(d, deck + 0.16), P(c, deck + 0.16)],
        facing,
        soffit,
      );
      const strips = detail === 2 ? Math.ceil(mag(sub(c, d)) / 2.1) : 3;
      for (let j = 0; j < strips; j++) {
        const off = times([-dz, dx], 0.24);
        const u = add(mix(c, d, j / strips), off),
          v = add(mix(c, d, (j + 0.76) / strips), off);
        surface(
          out,
          'screen',
          [
            P(u, deck + 1.15),
            P(v, deck + 1.15),
            P(v, sill + totalRise + 0.45),
            P(u, sill + totalRise + 0.45),
          ],
          facing,
          scale(bronze, 0.87 + 0.08 * (j % 3)),
        );
      }
    }
  }
}

const segmentDistance = (p, a, b) => {
  const u = sub(b, a),
    v = sub(p, a);
  const t = Math.max(0, Math.min(1, (v[0] * u[0] + v[1] * u[1]) / (u[0] * u[0] + u[1] * u[1])));
  return mag(sub(p, mix(a, b, t)));
};

/** Whether a point lies under a mapped roof, at least `margin` meters inside its edge. */
function covered(point, outline, margin) {
  let inside = false;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    if (segmentDistance(point, a, b) < margin) return false;
    if (
      a[1] > point[1] !== b[1] > point[1] &&
      point[0] < a[0] + ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1])
    )
      inside = !inside;
  }
  return inside;
}

function soffitLattice(out, outline, height) {
  // Clip the architect's orthogonal main truss grid to the mapped membrane edge.
  const spacing = 9;
  for (const axis of [0, 1]) {
    const run = 1 - axis;
    const values = outline.map((p) => p[axis]);
    for (
      let y = Math.ceil(Math.min(...values) / spacing) * spacing;
      y < Math.max(...values);
      y += spacing
    ) {
      const intersections = [];
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i],
          b = outline[(i + 1) % outline.length];
        if ((a[axis] <= y && y < b[axis]) || (b[axis] <= y && y < a[axis])) {
          intersections.push(mix(a, b, (y - a[axis]) / (b[axis] - a[axis]))[run]);
        }
      }
      intersections.sort((a, b) => a - b);
      for (let i = 0; i + 1 < intersections.length; i += 2) {
        const start = intersections[i] + 0.45,
          end = intersections[i + 1] - 0.45;
        if (end - start < 2) continue;
        const n = Math.ceil((end - start) / 18);
        const point = (t) => (axis === 0 ? [y, t] : [t, y]);
        for (let j = 0; j < n; j++) {
          const a = point(start + ((end - start) * j) / n),
            b = point(start + ((end - start) * (j + 1)) / n);
          beam(
            out,
            'frame',
            P(a, height(a) - 0.09),
            P(b, height(b) - 0.09),
            0.13,
            0.18,
            [0.68, 0.71, 0.69],
          );
        }
      }
    }
  }
}

function canopy(out, roof, index, detail) {
  const { outline, crest, supports } = roof;
  const segments = outline.map((point, i) => [point, outline[(i + 1) % outline.length]]);
  const curve = crest.slice(1).map((point, i) => [crest[i], point]);
  const floorY = [1.9, 1.5, 0.25][index];
  const rim = [23.25, 14.6, 8.5][index];
  const crestRise = [8.05, 3.55, 3.05][index];
  const height = (p) => {
    const edge = Math.min(...segments.map(([a, b]) => segmentDistance(p, a, b)));
    const distance = Math.min(...curve.map(([a, b]) => segmentDistance(p, a, b)));
    const lift =
      Math.min(1, edge / [12.5, 9.5, 8.6][index]) *
      Math.max(0.23, 1 - distance / [77, 48, 42][index]);
    return floorY + rim + crestRise * lift + 0.4 * Math.sin((p[0] + p[1]) * 0.055);
  };
  const low = (p) =>
    height(p) -
    1.03 -
    Math.min(2.6, Math.min(...segments.map(([a, b]) => segmentDistance(p, a, b))) * 0.12);
  const panels = earcut(outline.flat());
  function membrane(a, b, c, m, n) {
    if (n > 0) {
      const p = mix(a, b, 0.5),
        q = mix(b, c, 0.5),
        r = mix(c, a, 0.5);
      membrane(a, p, r, m, n - 1);
      membrane(p, b, q, m, n - 1);
      membrane(r, q, c, m, n - 1);
      membrane(p, q, r, m, n - 1);
      return;
    }
    const triangle = [a, b, c];
    surface(
      out,
      'membrane',
      triangle.map((p) => P(p, height(p))),
      [0, 1, 0],
      scale(white, 0.97 + 0.012 * (m % 3)),
    );
    if (detail > 0)
      surface(
        out,
        'membrane',
        triangle.map((p) => P(p, low(p))),
        [0, -1, 0],
        soffit,
      );
  }
  for (let i = 0; i < panels.length; i += 3) {
    const [a, b, c] = panels.slice(i, i + 3).map((j) => outline[j]);
    membrane(a, b, c, i, detail);
  }
  const wound =
    outline.reduce((sum, p, i) => {
      const q = outline[(i + 1) % outline.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) > 0
      ? 1
      : -1;
  const panelsPerEdge = 2 ** detail;
  for (const [a, b] of segments) {
    const [dx, dz] = sub(b, a);
    for (let i = 0; i < panelsPerEdge; i++) {
      const u = mix(a, b, i / panelsPerEdge),
        v = mix(a, b, (i + 1) / panelsPerEdge);
      surface(
        out,
        'frame',
        [P(u, height(u)), P(v, height(v)), P(v, low(v)), P(u, low(u))],
        [wound * dz, 0, -wound * dx],
        white,
      );
    }
  }
  const standing = supports.filter((p) => covered(p, outline, 0.9));
  const columns =
    detail === 2 ? standing : standing.filter((_, i) => i % (detail === 1 ? 2 : 5) === 0);
  for (const [i, p] of columns.entries()) {
    tube(
      out,
      'frame',
      P(p, 0),
      P(p, low(p) + 0.06),
      i % 3 === 0 ? 0.44 : 0.26,
      white,
      detail === 2 ? 6 : 4,
    );
    if (detail === 2 && i % 2 === 0 && covered(add(p, [2.3, -1.4]), outline, 0.6)) {
      const small = add(p, [2.3, -1.4]);
      tube(out, 'frame', P(small, 0), P(small, low(small)), 0.17, white, 5);
    }
  }
  if (detail === 2 && index === 0) soffitLattice(out, outline, low);
}

function hotel(out, detail) {
  const outline = trace.hotel;
  const mid = outline[5];
  const scaled = (factor) => outline.map((p) => mix(mid, p, factor));
  const lobby = 9.72;
  const roof = 1.9 + 47.35;
  slab(out, 'concrete', outline, 0, lobby, stone);
  const middle = scaled(0.97);
  slab(out, 'screen', middle, lobby, roof, glass);
  for (let i = 0; i < (detail === 0 ? 1 : 10); i++) {
    const height = lobby + 0.23 + (detail === 0 ? 13 : 3.8) * i;
    const edge = scaled(1.018 - 0.004 * i);
    slab(out, 'frame', edge, height, height + 0.28, white);
  }
  slab(out, 'concrete', scaled(0.97), roof - 0.4, roof, white);
}

function gymnasium(out, detail) {
  // Generic rule: roof, turf and a 46 x 92 m line set centred on the mapped pitch centroid.
  const [x, z] = trace.gym.reduce((sum, p) => add(sum, p), [0, 0]).map((v) => v / trace.gym.length);
  const y = 1.9 + 22.75;
  if (detail === 0) slab(out, 'screen', trace.gym, 0, y, bronze);
  else {
    slab(out, 'concrete', trace.gym, 0, 6.9, stone);
    slab(out, 'screen', trace.gym, 6.9, y, bronze);
  }
  const roof = trace.gym.map((p) => mix([x, z], p, 0.947));
  const field = roof.map((p) => mix([x, z], p, 0.81));
  slab(out, 'concrete', roof, y - 0.55, y, soffit);
  floor(out, 'clay', roof, y + 0.04, scale(clay, 0.9));
  floor(out, 'turf', field, y + 0.067, lawn);
  if (detail > 0) {
    const pitch = [
      [x - 23, z - 46],
      [x + 23, z - 46],
      [x + 23, z + 46],
      [x - 23, z + 46],
    ];
    for (const [i, point] of pitch.entries())
      paintLine(out, point, pitch[(i + 1) % pitch.length], y + 0.086, 0.2, paint);
    paintLine(out, [x - 23, z], [x + 23, z], y + 0.087, 0.2, paint);
  }
}

function build(out, detail) {
  for (const [i, field] of trace.fields.entries()) {
    playField(out, field, rootFloors[i] + 0.25, detail);
    stand(out, field, i, detail);
    for (const booth of field.booths) slab(out, 'frame', booth, 0, 5.45, white);
  }
  for (const [i, roof] of trace.roofs.entries()) canopy(out, roof, i, detail);
  for (const walkway of trace.bridges) {
    slab(out, 'concrete', walkway, 6.37, 7.45, soffit);
    if (detail > 0) {
      for (const p of [
        mix(walkway[2], walkway.at(-3), 0.4),
        mix(walkway[4], walkway.at(-5), 0.45),
      ]) {
        tube(out, 'frame', P(p, 0), P(p, 6.37), 0.47, soffit, 5);
      }
    }
  }
  hotel(out, detail);
  gymnasium(out, detail);
}

export const buildSkyline = layered(
  outward((out) => build(out, 0), { maxTriangles: 1000 }),
  { over: LAYERS },
);
export const buildDistrict = layered(
  outward((out) => build(out, 1), { maxTriangles: 4000 }),
  { over: LAYERS },
);
export const buildMaster = layered(
  outward((out) => build(out, 2)),
  { over: LAYERS },
);
