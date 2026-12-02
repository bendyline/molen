import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  trim: { graph: 'stone_marble', slot: 'trim', roughness: 0.78, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  dome: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.61, metallic: 0.29 },
  paint: { graph: 'metal_painted', slot: 'roof', roughness: 0.76, metallic: 0.1 },
  windows: {
    localRef: 'palette:#ffffff',
    name: 'recessed palace glazing',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.14,
  },
};
const ivory = [0.81, 0.76, 0.65],
  pale = [0.88, 0.84, 0.72],
  limestone = [0.64, 0.58, 0.47],
  body = [0.73, 0.66, 0.54];
const silver = [0.61, 0.64, 0.62],
  dark = [0.2, 0.25, 0.247],
  frieze = [0.64, 0.59, 0.48];

function section(out, side) {
  const rotate = ([x, y, z]) =>
    side === 0 ? [x, y, z] : side === 1 ? [z, y, -x] : side === 2 ? [-x, y, -z] : [-z, y, x];
  return {
    addQuad: (slot, ref, points, n, uv, color) =>
      out.addQuad(slot, ref, points.map(rotate), rotate(n), uv, color),
    addTriangle: (slot, ref, points, n, uv, color) =>
      out.addTriangle(slot, ref, points.map(rotate), rotate(n), uv, color),
    addConvexPolygon: (slot, ref, points, n, uv, color) =>
      out.addConvexPolygon(slot, ref, points.map(rotate), rotate(n), uv, color),
  };
}

function doric(out, x, z, roof, base, detail) {
  const radius = 0.63;
  if (!detail) {
    box(out, 'trim', [x - radius, base, z - radius], [x + radius, roof, z + radius], pale);
    return;
  }
  box(out, 'trim', [x - 0.61, base, z - 0.61], [x + 0.61, base + 0.34, z + 0.61], pale);
  profile(
    out,
    [
      [base + 0.34, radius, radius, 'trim', pale],
      [roof - 0.75, radius * 0.83, radius * 0.83, 'trim', pale],
      [roof - 0.42, radius * 0.95, radius * 0.95, 'trim', pale],
    ],
    detail > 1 ? 12 : 6,
    [x, z],
  );
  box(out, 'trim', [x - 0.63, roof - 0.43, z - 0.63], [x + 0.63, roof, z + 0.63], pale);
}

// Retained building and structural column centers in the aligned geographic frame.
export const palaceOutline = [
  [-45.1854, 19.5271],
  [-58.9926, 19.3753],
  [-59.0268, -19.7628],
  [-44.8406, -19.7404],
  [-44.7019, -18.0948],
  [-21.3956, -18.0127],
  [-21.5344, -19.6583],
  [21.4033, -19.7205],
  [21.4172, -17.8207],
  [45.611, -17.6185],
  [45.7265, -19.1392],
  [59.0252, -19.237],
  [58.9347, 20.1553],
  [45.7608, 19.9988],
  [45.7421, 17.4657],
  [21.4236, 17.5177],
  [21.3128, 19.6718],
  [-21.8791, 19.6092],
  [-21.8931, 17.7094],
  [-45.1994, 17.6273],
];
const columnCenters = [
  [-58.2591, 14.7697],
  [-58.1855, 3.6211],
  [-58.1785, 7.0349],
  [-58.1674, -3.7615],
  [-58.1575, -7.5253],
  [-58.144, 18.5035],
  [-58.1426, -15.1673],
  [-58.1127, 11.0634],
  [-58.0803, -0.1178],
  [-58.0795, -11.4946],
  [-58.0495, -18.9028],
  [-54.3801, 18.4349],
  [-54.2623, -18.921],
  [-50.5805, 18.4069],
  [-50.5651, -18.7906],
  [-46.785, 18.5316],
  [-46.7254, 16.7941],
  [-46.6711, -18.9036],
  [-43.095, 16.7252],
  [-43.0066, -17.2206],
  [-39.3595, 16.7574],
  [-39.2291, -17.1639],
  [-35.8088, 16.771],
  [-35.7864, -17.147],
  [-31.97, 16.7068],
  [-31.9382, -17.1331],
  [-28.3396, 16.8031],
  [-28.2281, -17.0337],
  [-24.6465, 16.7237],
  [-24.4285, -17.0616],
  [-20.7963, 18.6302],
  [-20.7403, 16.5926],
  [-20.5773, -16.9632],
  [-20.4051, -18.7818],
  [-17.2013, 18.4349],
  [-17.1364, -18.6968],
  [-13.3521, 18.3644],
  [-13.2076, -18.7261],
  [-9.5158, 18.371],
  [-9.4747, -18.6492],
  [-5.8321, 18.6258],
  [-5.8068, -18.7252],
  [-2.1276, 18.5774],
  [-1.9584, -18.7255],
  [1.5235, 18.4415],
  [1.5452, -18.6035],
  [5.2431, 18.6225],
  [5.4155, -18.6742],
  [9.1666, -18.7439],
  [9.206, 18.7276],
  [12.6423, 18.6378],
  [12.7669, -18.6944],
  [16.4419, 18.6099],
  [16.5564, -18.5644],
  [20.2707, 18.6345],
  [20.362, 16.6935],
  [20.4406, -18.5735],
  [20.5208, -16.5053],
  [24.0788, 16.6263],
  [24.1175, -16.5373],
  [27.834, 16.5478],
  [27.8445, -16.4941],
  [31.6441, -16.522],
  [31.6761, 16.5558],
  [35.3579, -16.7409],
  [35.3793, 16.4385],
  [39.1575, -16.7689],
  [39.1688, 16.5852],
  [42.6813, 16.6034],
  [42.9195, -16.6707],
  [46.2906, 16.5931],
  [46.62, 19.0825],
  [46.6921, -16.5063],
  [46.8723, -18.3455],
  [50.2713, 19.0428],
  [50.3117, -18.3285],
  [54.0925, -18.2719],
  [54.1154, 19.0655],
  [57.8635, 19.0655],
  [57.9352, -18.1795],
  [57.9983, 7.6422],
  [58.0012, -14.9425],
  [58.0099, 14.969],
  [58.0292, -11.1428],
  [58.0323, -3.529],
  [58.0334, 11.2647],
  [58.0773, 0.1069],
  [58.0799, -7.3198],
  [58.1633, 3.6932],
];
const foot = -4.65;
const deck = 1.1;
export const entrances = [
  {
    side: 0,
    back: 19.45,
    front: 22.0,
    half: 16.4,
    low: 0.46,
    mid: -0.21,
    high: -0.8,
    landing: deck,
  },
  {
    side: 1,
    back: 58.82,
    front: 62.1,
    half: 13.0,
    low: -2.23,
    mid: -1.37,
    high: -0.34,
    landing: deck,
  },
  {
    side: 2,
    back: 19.45,
    front: 22.1,
    half: 16.4,
    low: 0.205,
    mid: 0.8,
    high: 1.55,
    landing: 2.05,
  },
  { side: 3, back: 58.8, front: 62.2, half: 13.0, low: 3.016, mid: 2.2, high: 1.1, landing: 3.45 },
];

function cap(out, slot, y, color, facingUp = true) {
  const indices = earcut(palaceOutline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((n) => palaceOutline[n]);
    const up = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    const ring = up === facingUp ? [a, b, c] : [a, c, b];
    const points = ring.map(([x, z]) => [x, y, z]);
    tri(out, slot, ...points, color);
  }
}

function platform(out, slot, low, high, color) {
  extrude(out, slot, palaceOutline, low, high, color, { top: false });
  cap(out, slot, low, color, false);
  cap(out, slot, high, color);
}

function stairs(out, detail, entry) {
  const { side, back, front, half, low, mid, high, landing } = entry;
  const shaped = section(out, side);
  const rows = detail > 1 ? 13 : detail ? 9 : 3;
  const height = (toe, index) => toe + ((landing - toe) * index) / rows;
  const profile = [
    [-half, low],
    [0, mid],
    [half, high],
  ];
  for (let i = 0; i < rows; i++) {
    const z0 = front - ((front - back) * i) / rows;
    const z1 = front - ((front - back) * (i + 1)) / rows;
    for (let j = 1; j < profile.length; j++) {
      const [x0, toe0] = profile[j - 1];
      const [x1, toe1] = profile[j];
      const a = [x0, height(toe0, i), z0];
      const b = [x1, height(toe1, i), z0];
      const c = [x1, height(toe1, i), z1];
      const d = [x0, height(toe0, i), z1];
      quad4(shaped, 'base', a, b, c, d, limestone);
      quad4(
        shaped,
        'base',
        d,
        c,
        [x1, height(toe1, i + 1), z1],
        [x0, height(toe0, i + 1), z1],
        limestone,
      );
    }
    quad4(
      shaped,
      'base',
      [-half, height(low, i), z0],
      [-half, height(low, i), z1],
      [-half, foot, z1],
      [-half, foot, z0],
      limestone,
    );
    quad4(
      shaped,
      'base',
      [half, height(high, i), z1],
      [half, height(high, i), z0],
      [half, foot, z0],
      [half, foot, z1],
      limestone,
    );
  }
  for (let j = 1; j < profile.length; j++) {
    const [x0, y0] = profile[j - 1];
    const [x1, y1] = profile[j];
    quad4(
      shaped,
      'base',
      [x0, foot, front],
      [x1, foot, front],
      [x1, y1, front],
      [x0, y0, front],
      limestone,
    );
  }
  if (landing > deck) {
    box(shaped, 'base', [-half, deck, back - 4.2], [half, landing, back], limestone);
  }
  const wall = side % 2 === 0 ? 13.48 : 54.38;
  for (const offset of detail ? [-4.7, 0, 4.7] : [0]) {
    box(
      shaped,
      'windows',
      [offset - 1.05, landing, wall],
      [offset + 1.05, 5.85, wall + 0.16],
      dark,
    );
  }
}

function pediment(out, side) {
  const shaped = section(out, side);
  const z = side % 2 === 0 ? 19.54 : 58.7;
  const back = z - 7.5;
  const half = side % 2 === 0 ? 21.05 : 18.53;
  const left = [-half, 9.05, z],
    right = [half, 9.05, z],
    peak = [0, 13.9, z];
  box(shaped, 'trim', [-half, 8.67, back], [half, 9.07, z], pale);
  tri(shaped, 'wall', left, right, peak, ivory);
  tri(shaped, 'wall', [half, 9.05, back], [-half, 9.05, back], [0, 13.9, back], ivory);
  quad4(shaped, 'paint', left, peak, [0, 13.9, back], [-half, 9.05, back], silver);
  quad4(shaped, 'paint', peak, right, [half, 9.05, back], [0, 13.9, back], silver);
}

function arts(out, detail) {
  platform(out, 'base', foot, deck, limestone);
  box(out, 'wall', [-54.38, deck, -13.48], [54.38, 8.05, 13.48], ivory);
  box(out, 'wall', [-56.15, deck, -15.75], [-43.4, 8.05, 15.75], ivory);
  box(out, 'wall', [44.5, deck, -15.75], [56.1, 8.05, 15.75], ivory);
  platform(out, 'trim', 7.95, 8.7, pale);
  box(out, 'paint', [-55.5, 8.7, -13.2], [55.5, 10.7, 13.2], silver);
  profile(
    out,
    [
      [10.65, 11.52, 11.52, 'trim', pale],
      [11.42, 11.52, 11.52, 'trim', pale],
      [14.65, 9.51, 9.51, 'wall', ivory],
      [15.1, 9.51, 9.51, 'trim', pale],
    ],
    detail > 1 ? 36 : detail ? 20 : 12,
  );
  profile(
    out,
    [
      [15.1, 8.43, 8.43, 'dome', silver],
      [16.27, 8.27, 8.27, 'dome', silver],
      [17.72, 7.4, 7.4, 'dome', silver],
      [18.94, 5.67, 5.67, 'dome', silver],
      [19.66, 3.33, 3.33, 'dome', silver],
      [20.03, 1.1, 1.1, 'dome', silver],
    ],
    detail > 1 ? 36 : detail ? 22 : 12,
  );
  box(out, 'trim', [-0.88, 19.98, -0.88], [0.88, 20.52, 0.88], frieze);
  for (const entry of entrances) {
    stairs(out, detail, entry);
    pediment(out, entry.side);
  }
  for (let index = 0; index < columnCenters.length; index++) {
    const [x, z] = columnCenters[index];
    if (!detail && index % 6 !== 0) continue;
    const columnDetail = detail > 1 ? 2 : 0;
    const bottom =
      x < -57 && Math.abs(z) < 13
        ? entrances[3].landing
        : z < -18 && Math.abs(x) < 16.4
          ? entrances[2].landing
          : deck;
    doric(out, x, z, 8.1, bottom, columnDetail);
  }
  if (detail) {
    for (const side of [0, 2]) {
      const actor = section(out, side);
      for (const x of [-52, -44.3, -36.6, -28.9, -21.2, 21.2, 28.9, 36.6, 44.3, 52]) {
        const wall = Math.abs(x) > 44.5 ? 15.75 : 13.48;
        box(actor, 'windows', [x - 0.76, 2.3, wall], [x + 0.76, 6.53, wall + 0.11], dark);
      }
    }
  }
}

export const buildSkyline = (out) => arts(out, 0);
export const buildDistrict = (out) => arts(out, 1);
export const buildMaster = (out) => arts(out, 2);
