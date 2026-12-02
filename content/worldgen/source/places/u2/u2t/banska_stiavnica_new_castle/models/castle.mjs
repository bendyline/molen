import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../native-map.json' with { type: 'json' };

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  dressed: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.93 },
  shakes: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.92 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.23 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const pigment = Object.fromEntries(
  Object.entries({
    lime: 'eeeade',
    aged: 'd7d0bc',
    base: 'a7a294',
    reveal: 'beb8a8',
    shake: '574537',
    seam: '46382f',
    plank: '625247',
    glass: '33393c',
    order: '494039',
    zinc: '5c564b',
  }).map(([k, h]) => [k, rgb(h)]),
);
const fromUV = ([u, v]) => [
  u * fit.across[0] + v * fit.toward[0],
  u * fit.across[1] + v * fit.toward[1],
];
const roofStart = 19.35,
  foot = -4.55;
const block = fit.boundsUv.map(fromUV);
const approachAt = fit.entry.uv[1] - fit.boundsUv[0][1];

function band(out, F, a, b, low, high) {
  if (b - a < 0.001 || high - low < 0.001) return;
  quad4(out, 'render', F.P(a, low), F.P(b, low), F.P(b, high), F.P(a, high), pigment.lime);
}

function reveal(out, F, window, higher, lod) {
  const { center, width, y, height, rise = 0, door = false } = window;
  const l = center - width / 2,
    r = center + width / 2;
  const count = rise > 0 ? [2, 5, 8, 11][lod] : 1;
  const head = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    return [
      l + width * t,
      y + height - rise + Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1))) * rise,
    ];
  });
  const opening = [[l, y], [r, y], ...head.toReversed()];
  const frameDepth = door ? 0.44 : 0.3;
  for (let i = 0; i < head.length - 1; i++) {
    const [[a, aY], [b, bY]] = head.slice(i, i + 2);
    quad4(out, 'render', F.P(a, aY), F.P(b, bY), F.P(b, higher), F.P(a, higher), pigment.lime);
  }
  for (let i = 0; i < opening.length; i++) {
    const [a, aY] = opening[i],
      [b, bY] = opening[(i + 1) % opening.length];
    quad4(
      out,
      'dressed',
      F.P(a, aY),
      F.P(b, bY),
      F.P(b, bY, -frameDepth),
      F.P(a, aY, -frameDepth),
      pigment.reveal,
    );
  }
  fan(
    out,
    door ? 'timber' : 'shadow',
    opening.map(([u, y]) => F.P(u, y, -frameDepth)),
    door ? pigment.plank : pigment.glass,
  );
  if (lod < 2) return;
  const upper = y + height - rise;
  if (door) {
    for (const u of [-0.61, -0.29, 0.0, 0.29, 0.61]) {
      const dx = u * width * 0.63;
      beamPath(
        out,
        'timber',
        [
          F.P(center + dx, y + 0.06, -frameDepth + 0.013),
          F.P(center + dx, upper + 0.23, -frameDepth + 0.014),
        ],
        0.028,
        0.026,
        pigment.order,
      );
    }
    for (const yLine of [y + 0.42, y + 1.22]) {
      beamPath(
        out,
        'iron',
        [F.P(l + 0.09, yLine, -frameDepth + 0.045), F.P(r - 0.09, yLine, -frameDepth + 0.045)],
        0.055,
        0.051,
        pigment.zinc,
      );
    }
    return;
  }
  beamPath(
    out,
    'timber',
    [
      F.P(center, y + 0.05, -frameDepth + 0.035),
      F.P(center, y + height - 0.07, -frameDepth + 0.035),
    ],
    0.055,
    0.05,
    pigment.plank,
  );
  if (width > 0.45)
    beamPath(
      out,
      'timber',
      [
        F.P(l + 0.06, y + 0.42 * height, -frameDepth + 0.036),
        F.P(r - 0.06, y + 0.42 * height, -frameDepth + 0.036),
      ],
      0.041,
      0.047,
      pigment.plank,
    );
  if (height > 1.55 && width > 0.98)
    for (const fraction of [0.25, 0.5, 0.75]) {
      const x = l + fraction * width;
      beamPath(
        out,
        'iron',
        [
          F.P(x, y + 0.059, -frameDepth + 0.076),
          F.P(x, y + height - rise - 0.03, -frameDepth + 0.074),
        ],
        0.041,
        0.044,
        pigment.order,
      );
    }
  fbox(out, 'dressed', F, l - 0.058, r + 0.058, y - 0.08, y, 0, 0.106, pigment.aged);
}

function face(out, a, b, top, rows, lod) {
  const F = wallFace(b, a);
  let rowBase = foot;
  for (const openings of rows) {
    const y = openings[0].y,
      high = Math.max(...openings.map((o) => o.y + o.height)) + 0.045;
    band(out, F, 0, F.length, rowBase, y);
    let u = 0;
    for (const o of openings) {
      band(out, F, u, o.center - o.width / 2, y, high);
      reveal(out, F, o, high, lod);
      u = o.center + o.width / 2;
    }
    band(out, F, u, F.length, y, high);
    rowBase = high;
  }
  band(out, F, 0, F.length, rowBase, top);
}

const lite = (center, y, width, height, rise = 0) => ({ center, y, width, height, rise });
function keep(out, lod) {
  for (let i = 0; i < block.length; i++) {
    const a = block[i],
      b = block[(i + 1) % block.length],
      length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const middle = i === 3 ? approachAt : length * 0.5;
    const openings = [];
    if (i === 3) {
      openings.push([{ ...lite(middle, 0.52, 1.49, 2.77, 0.49), door: true }]);
      const F = wallFace(b, a);
      for (let k = 0; k < (lod === 0 ? 1 : 3); k++) {
        const rise = 0.49 - k * 0.173;
        fbox(
          out,
          'dressed',
          F,
          middle - 1.03,
          middle + 1.03,
          rise - 0.18,
          rise,
          -0.04,
          0.47 + k * 0.37,
          pigment.base,
        );
      }
      if (lod > 0) openings.push([lite(middle, 5.09, 1.06, 1.77, 0.27)]);
    } else {
      if (lod > 0 && i !== 1) openings.push([lite(middle + 0.45, 4.3, 0.74, 0.93, 0.21)]);
      if (lod > 0) openings.push([lite(middle - 0.36, 7.8, 1.1, 1.66, 0.3)]);
    }
    if (lod > 0 && i !== 3) openings.push([lite(middle, 10.6, 1.16, 1.72, 0.27)]);
    if (lod > 0)
      openings.push([
        lite(middle - 2.12, 13.2, 0.6, 0.96, 0.17),
        lite(middle + 2.12, 13.2, 0.61, 0.94, 0.16),
      ]);
    if (lod > 0)
      openings.push([
        lite(middle - 1.37, 15.43, 0.5, 0.72, 0.22),
        lite(middle + 1.69, 15.43, 0.49, 0.7, 0.22),
      ]);
    openings.push([lite(middle - 2.44, 17.75, 1.64, 0.7), lite(middle + 2.57, 17.75, 1.72, 0.71)]);
    face(out, a, b, roofStart, openings, lod);
  }
  const closed = withFootprintCaps(out);
  extrude(closed, 'render', block, roofStart - 0.14, roofStart + 0.13, pigment.lime);
  const profile = [
    [19.25, 1.113],
    [19.73, 0.973],
    [20.44, 0.802],
    [21.49, 0.612],
    [22.75, 0.424],
    [24.21, 0.235],
    [25.09, 0.113],
  ];
  const tiers = lod === 0 ? [profile[0], profile[3], profile[6]] : profile;
  const roofRing = (scale) => block.map(([x, z]) => [x * scale, z * scale]);
  for (let i = 0; i < tiers.length - 1; i++) {
    const [[aY, aQ], [bY, bQ]] = tiers.slice(i, i + 2);
    const a = roofRing(aQ),
      b = roofRing(bQ);
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      const p = ([x, z], y) => [x, y, z];
      quad4(out, 'shakes', p(a[j], aY), p(b[j], bY), p(b[k], bY), p(a[k], aY), pigment.shake);
      if (lod > 1) {
        const n = lod === 2 ? 13 : 23;
        for (let h = 1; h < n; h++) {
          const t = h / n;
          const ridge = ([x, z], [w, q], y) => [x + (w - x) * t, y + 0.024, z + (q - z) * t];
          beamPath(
            out,
            'shakes',
            [ridge(a[j], a[k], aY), ridge(b[j], b[k], bY)],
            0.053,
            0.042,
            pigment.seam,
          );
        }
      }
    }
  }
  const eave = roofRing(tiers[0][1]);
  const under = roofRing(0.997);
  for (let j = 0; j < eave.length; j++) {
    const k = (j + 1) % eave.length;
    const layer = ([x, z], y) => [x, y, z];
    quad4(
      out,
      'timber',
      layer(eave[j], 19.16),
      layer(eave[k], 19.16),
      layer(under[k], 19.19),
      layer(under[j], 19.19),
      pigment.order,
    );
    quad4(
      out,
      'timber',
      layer(eave[k], 19.16),
      layer(eave[j], 19.16),
      layer(eave[j], 19.25),
      layer(eave[k], 19.25),
      pigment.order,
    );
    if (lod > 0)
      beamPath(
        out,
        'timber',
        [layer(eave[j], 19.205), layer(eave[k], 19.205)],
        0.178,
        0.17,
        pigment.order,
      );
  }
}

function bastion(out, { center, radius }, index, lod) {
  const n = [10, 16, 24, 36][lod];
  const [x, z] = fromUV(center);
  const top = [11.2, 11.43, 11.51, 11.12][index];
  const points = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)];
  });
  const front = Math.atan2(z, x);
  const facing = Array.from({ length: n }, (_, i) =>
    Math.cos((2 * Math.PI * (i + 0.5)) / n - front),
  );
  for (let i = 0; i < n; i++) {
    const a = points[i],
      b = points[(i + 1) % n],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const c = length * 0.5,
      rows = [];
    const centerBay = facing[i] === Math.max(...facing);
    if (centerBay && lod > 0) {
      rows.push([lite(c, 3.64, 0.42, 0.62, 0.13)]);
      rows.push([lite(c, 6.48, 0.49, 0.78, 0.15)]);
    }
    if (lod > 0 && (centerBay || (facing[i] > 0.41 && i % (lod === 3 ? 5 : 3) === 0)))
      rows.push([lite(c, 9.29, Math.min(length * 0.72, 0.61), 0.82, 0.18)]);
    face(out, a, b, top, rows, lod);
  }
  const R = radius;
  const cap = [
    [top - 0.15, R * 1.08, R * 1.08],
    [top + 0.05, R * 1.105, R * 1.105],
    [top + 0.43, R * 0.97, R * 0.97],
    [top + 1.34, R * 0.74, R * 0.74],
    [top + 2.74, R * 0.42, R * 0.42],
    [top + 4.16, R * 0.14, R * 0.14],
    [top + 4.79, 0.085, 0.085],
  ];
  lathe(
    out,
    'shakes',
    [x, z],
    lod === 0 ? [cap[0], cap[3], cap[4], cap[6]] : cap,
    n,
    pigment.shake,
    { capBottom: true },
  );
  if (lod > 0)
    lathe(
      out,
      'timber',
      [x, z],
      [
        [top - 0.17, R, R],
        [top - 0.14, R * 1.1, R * 1.1],
        [top + 0.015, R * 1.11, R * 1.11],
      ],
      n,
      pigment.order,
    );
}

function lantern(out, lod) {
  const square = (r) =>
    [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ].map(fromUV);
  const base = square(0.97);
  extrude(withFootprintCaps(out), 'timber', base, 24.88, 25.72, pigment.order);
  extrude(withFootprintCaps(out), 'timber', square(1.03), 27.32, 27.63, pigment.order);
  for (const [x, z] of square(0.785)) {
    beamPath(
      out,
      'timber',
      [
        [x, 25.55, z],
        [x, 27.45, z],
      ],
      0.265,
      0.27,
      pigment.plank,
    );
    if (lod > 1)
      beamPath(
        out,
        'timber',
        [
          [x, 26.97, z],
          [x * 0.47, 27.36, z * 0.47],
        ],
        0.1,
        0.1,
        pigment.plank,
      );
  }
  if (lod > 0) {
    const ring = square(0.87);
    for (let j = 0; j < 4; j++) {
      const [x, z] = ring[j],
        [a, b] = ring[(j + 1) % 4];
      beamPath(
        out,
        'iron',
        [
          [x, 26.21, z],
          [a, 26.21, b],
        ],
        0.09,
        0.098,
        pigment.zinc,
      );
      if (lod > 1)
        for (const t of [0.26, 0.5, 0.74]) {
          const u = x + (a - x) * t,
            v = z + (b - z) * t;
          beamPath(
            out,
            'iron',
            [
              [u, 25.75, v],
              [u, 26.21, v],
            ],
            0.049,
            0.045,
            pigment.order,
          );
        }
    }
    lathe(
      out,
      'iron',
      [0, 0],
      [
        [25.85, 0.48, 0.48],
        [25.94, 0.53, 0.53],
        [26.13, 0.43, 0.43],
        [26.58, 0.29, 0.29],
        [26.7, 0.15, 0.15],
      ],
      10,
      pigment.zinc,
    );
  }
  const onion = [
    [27.49, 1.14, 1.14],
    [27.69, 1.02, 1.02],
    [28.12, 0.66, 0.66],
    [28.43, 0.52, 0.52],
    [28.71, 0.67, 0.67],
    [29.1, 0.74, 0.74],
    [29.51, 0.63, 0.63],
    [29.89, 0.34, 0.34],
    [30.23, 0.16, 0.16],
  ];
  lathe(
    out,
    'shakes',
    [0, 0],
    lod === 0 ? [onion[0], onion[3], onion[5], onion[8]] : onion,
    lod === 0 ? 8 : 16,
    pigment.shake,
  );
  beamPath(
    out,
    'iron',
    [
      [0, 30.15, 0],
      [0, 32.12, 0],
    ],
    0.081,
    0.082,
    pigment.zinc,
  );
  lathe(
    out,
    'iron',
    [0, 0],
    [
      [30.88, 0.08, 0.08],
      [31.01, 0.2, 0.2],
      [31.21, 0.18, 0.18],
      [31.35, 0.05, 0.05],
    ],
    10,
    pigment.zinc,
  );
  quad4(
    out,
    'iron',
    [0.04, 31.59, 0.013],
    [0.57, 31.78, 0.057],
    [0.77, 32.03, 0.06],
    [0.04, 32.08, 0.024],
    pigment.zinc,
  );
}

function build(out, lod) {
  keep(out, lod);
  fit.bastions.forEach((plan, i) => {
    bastion(out, plan, i, lod);
  });
  lantern(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
