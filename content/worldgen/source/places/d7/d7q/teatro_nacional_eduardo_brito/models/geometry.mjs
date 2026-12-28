import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { graph: 'stone_travertine', slot: 'wall', roughness: 0.78, metallic: 0 },
  apron: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.93, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.87, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed modernist glazing',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.2,
  },
};
const chalk = [0.84, 0.8, 0.71],
  pale = [0.88, 0.85, 0.77],
  ground = [0.58, 0.55, 0.46],
  stone = [0.65, 0.61, 0.53];
const dark = [0.16, 0.26, 0.28],
  metal = [0.56, 0.57, 0.54];

// Signed campus plan from the retained theatre envelope and attached architectural parts.
export const theatreOutline = [
  [-11.049, 45.927],
  [-25.679, 46.049],
  [-25.606, 41.103],
  [-30.551, 41.029],
  [-30.537, 28.185],
  [-25.592, 28.259],
  [-25.494, -0.04],
  [-30.988, -0.252],
  [-31.009, -45.516],
  [34.105, -45.516],
  [34.126, -0.252],
  [29.73, -0.188],
  [29.75, 46.244],
  [16.356, 46.093],
  [16.35, 51.931],
  [-11.124, 52.04],
];
// The mapped slab over the columns; its inner edge runs a little under the foyer glass so no slit stays open.
const canopyOutline = [
  [28.1, -0.08],
  [29.73, -0.08],
  [29.75, 46.244],
  [-25.679, 46.049],
  [-25.494, -0.08],
  [-24.05, -0.08],
  [-24.05, 40.8],
  [28.1, 40.8],
];
// Each volume is xMin, xMax, zMin, zMax, bottom, top in model metres. Neighbours share their edges, so no two
// walls or roofs lie on one plane over the same ground.
const solidMasses = [
  [-31.033, -11.13, -23.53, -0.1, 0.55, 12],
  [16, 34.151, -23.53, -0.1, 0.55, 12],
  [-11.13, 16, -45.495, -23.53, 0.55, 12],
  [-31.033, -11.13, -45.495, -23.53, 0.55, 8],
  [16, 34.151, -45.495, -23.53, 0.55, 8],
  [-11.13, 16.363, -0.1, 40.363, 11.9, 20],
  [-11.13, 16.363, 40.363, 41.55, 18, 20],
  [-11.13, 16, -23.53, -0.1, 8, 28],
];
// The mapped glass volume behind the columns.
const foyer = { x0: -24.35, x1: 28.4, z0: -0.1, z1: 41.1, top: 11.9 };
const under = 9.98;
const pillars = [
  [-14.621, -11.044, 41.252, 46.198, 12],
  [-18.399, -17.779, 44.82, 46.125, 12],
  [-25.646, -24.204, 14.522, 15.416, 12],
  [-25.643, -24.199, 9.851, 11.019, 12],
  [-25.705, -24.263, 4.631, 5.525, 12],
  [-25.7, -24.258, -0.04, 0.854, 12],
  [28.489, 29.931, 4.756, 5.651, 12],
  [28.346, 29.856, 9.976, 10.94, 12],
  [28.341, 29.851, 14.647, 15.61, 12],
  [28.405, 29.916, 18.839, 20.006, 12],
  [28.4, 29.907, 23.714, 28.18, 12],
  [28.392, 29.902, 31.887, 32.851, 12],
  [28.387, 29.897, 36.558, 37.521, 12],
  [-25.679, -21.553, 41.103, 46.19, 12],
  [-7.065, -6.446, 45.038, 46.206, 12],
  [-3.287, -2.601, 45.111, 46.141, 12],
  [0.491, 1.177, 45.184, 46.214, 12],
  [4.337, 4.955, 45.119, 46.149, 12],
  [8.115, 8.733, 45.054, 46.222, 12],
  [11.893, 12.579, 45.127, 46.157, 12],
  [22.813, 23.637, 45.276, 46.169, 12],
  [16.087, 20.134, 41.151, 46.165, 12],
  [25.698, 29.824, 41.157, 46.244, 12],
  [11.759, 12.651, 41.143, 42.31, 12],
  [7.981, 8.874, 41.277, 42.238, 12],
  [4.41, 5.028, 41.204, 42.372, 12],
  [0.632, 1.251, 41.131, 42.299, 12],
  [-3.352, -2.528, 41.196, 42.226, 12],
  [-6.992, -6.306, 41.261, 42.291, 12],
  [15.47, 16.363, 40.254, 41.353, 20],
  [11.692, 12.585, 40.182, 41.281, 20],
  [8.188, 8.806, 40.246, 41.414, 20],
  [4.342, 5.028, 40.311, 41.341, 20],
  [0.565, 1.251, 40.238, 41.268, 20],
  [-3.213, -2.596, 40.303, 41.333, 20],
  [-6.992, -6.374, 40.23, 41.398, 20],
  [-11.112, -10.219, 40.295, 41.256, 20],
  [-18.325, -17.708, 41.18, 42.21, 12],
  [22.817, 23.436, 41.155, 42.459, 12],
  [-25.665, -24.36, 32.037, 32.93, 12],
  [-25.67, -24.365, 36.707, 37.327, 12],
  [-25.592, -24.355, 23.588, 28.259, 12],
  [-25.582, -24.347, 18.918, 19.812, 12],
];
// Cover the lowest terrain sample at the apron on both elevation sources.
const foot = -4.85;
const landing = 0.55;
export const stairProfile = {
  edge: 51.83,
  toe: 57.2,
  shoulders: [
    [-10.9, -1.15],
    [-9.6, -1.125],
    [-3, -0.998],
    [2.6, -0.974],
    [8, -0.903],
    [14.8, -0.83],
    [16.1, -0.814],
  ],
};

function slab(out, slot, outline, bottom, top, color) {
  extrude(out, slot, outline, bottom, top, color, { top: false });
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => outline[index]);
    const facesUp = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    const face = facesUp ? [a, b, c] : [a, c, b];
    tri(out, slot, ...face.map(([x, z]) => [x, top, z]), color);
    tri(out, slot, ...face.map(([x, z]) => [x, bottom, z]).reverse(), color);
  }
}

function frontStairs(out, detail) {
  const { edge, toe, shoulders } = stairProfile;
  const count = detail > 1 ? 9 : detail ? 6 : 3;
  const y = (height, step) => height + ((landing - height) * step) / count;
  for (let i = 0; i < count; i++) {
    const z0 = toe - ((toe - edge) * i) / count;
    const z1 = toe - ((toe - edge) * (i + 1)) / count;
    for (let j = 1; j < shoulders.length; j++) {
      const [x0, a] = shoulders[j - 1],
        [x1, b] = shoulders[j];
      quad4(
        out,
        'apron',
        [x0, y(a, i), z0],
        [x1, y(b, i), z0],
        [x1, y(b, i), z1],
        [x0, y(a, i), z1],
        stone,
      );
      quad4(
        out,
        'apron',
        [x0, y(a, i), z1],
        [x1, y(b, i), z1],
        [x1, y(b, i + 1), z1],
        [x0, y(a, i + 1), z1],
        chalk,
      );
    }
    const [x0, a] = shoulders[0],
      [x1, b] = shoulders.at(-1);
    quad4(
      out,
      'apron',
      [x0, y(a, i), z0],
      [x0, y(a, i), z1],
      [x0, foot, z1],
      [x0, foot, z0],
      stone,
    );
    quad4(
      out,
      'apron',
      [x1, y(b, i), z1],
      [x1, y(b, i), z0],
      [x1, foot, z0],
      [x1, foot, z1],
      stone,
    );
  }
  for (let i = 1; i < shoulders.length; i++) {
    const [x0, a] = shoulders[i - 1],
      [x1, b] = shoulders[i];
    quad4(out, 'apron', [x0, foot, toe], [x1, foot, toe], [x1, b, toe], [x0, a, toe], stone);
  }
}

// Three storeys of glass on the front and both flanks of the foyer, behind the columns.
function foyerGlass(out, detail) {
  const { x0, x1, z0, z1 } = foyer,
    low = landing + 0.05;
  const bar = (at, y0, y1) => {
    for (const [c, half] of at) box(out, 'trim', ...bars(c, half, y0, y1), metal);
  };
  const bars = ([x, z], [hx, hz], y0, y1) => [
    [x - hx, y0, z - hz],
    [x + hx, y1, z + hz],
  ];
  box(out, 'glass', [x0 + 0.4, low, z1], [x1 - 0.4, under - 0.4, z1 + 0.08], dark);
  box(out, 'glass', [x0 - 0.08, low, z0 + 0.6], [x0, under - 0.4, z1 - 0.4], dark);
  box(out, 'glass', [x1, low, z0 + 0.6], [x1 + 0.08, under - 0.4, z1 - 0.4], dark);
  if (!detail) return;
  const front = detail > 1 ? 28 : 14,
    flank = detail > 1 ? 18 : 9,
    posts = [];
  for (let i = 1; i < front; i++) {
    posts.push([[x0 + 0.4 + ((x1 - x0 - 0.8) * i) / front, z1 + 0.09], [0.07, 0.08]]);
  }
  for (let i = 1; i < flank; i++) {
    const z = z0 + 0.6 + ((z1 - z0 - 1) * i) / flank;
    posts.push([[x0 - 0.09, z], [0.08, 0.07]], [[x1 + 0.09, z], [0.08, 0.07]]);
  }
  bar(posts, low, under - 0.45);
  for (const y of [3.7, 6.85]) {
    bar(
      [
        [
          [(x0 + x1) / 2, z1 + 0.1],
          [(x1 - x0) / 2 - 0.45, 0.13],
        ],
        [
          [x0 - 0.1, (z0 + z1) / 2 + 0.1],
          [0.13, (z1 - z0) / 2 - 0.6],
        ],
        [
          [x1 + 0.1, (z0 + z1) / 2 + 0.1],
          [0.13, (z1 - z0) / 2 - 0.6],
        ],
      ],
      y,
      y + 0.35,
    );
  }
}

// The tourism ministry identifies travertine arches. Carbonell's biography
// describes galleries on both tiers. Use the mapped piers as spring points
// and estimate a segmental rise of one quarter of each clear opening.
function arcade(out, detail, tall) {
  const row = pillars
    .filter(([, , z, end, height]) => tall ? height === 20 : height === 12 && end > 45)
    .sort((a,b)=>a[0]-b[0]);
  const top = tall ? 18 : under;
  const front = tall ? 41.21 : 45.82;
  const back = tall ? 40.52 : 45.33;
  const n = detail === 2 ? 10 : 5;
  for (let j=1;j<row.length;j++) {
    const left=row[j-1][1], right=row[j][0];
    const rise=(right-left)/4;
    function section(i) {
      const t=i/n, x=left+(right-left)*t;
      const y=top-0.19-rise*(2*t-1)**2;
      return [[x,top,front],[x,y,front],[x,y,back],[x,top,back]];
    }
    for(let i=0;i<n;i++) {
      const a=section(i),b=section(i+1);
      for (let k=0;k<3;k++) quad4(out,'marble',a[k],a[k+1],b[k+1],b[k],pale);
    }
  }
}

function theatre(out, detail) {
  slab(out, 'apron', theatreOutline, foot, landing, ground);
  box(
    out,
    'marble',
    [foyer.x0, landing, foyer.z0],
    [foyer.x1, foyer.top, foyer.z1],
    chalk,
  );
  for (const [x0, x1, z0, z1, lower, upper] of solidMasses) {
    box(out, 'marble', [x0, lower, z0], [x1, upper, z1], chalk);
  }
  slab(out, 'marble', canopyOutline, under, 12, pale);
  box(out, 'marble', [-11.05, 3.03, 45.6], [16.29, 4.0, 51.96], pale);
  // Each column stops under the slab it carries and stays inside its edge.
  for (const [x0, x1, z0, z1, upper] of pillars) {
    const tall = upper > 12;
    box(
      out,
      'marble',
      [Math.max(x0, -25.35), tall ? 11.8 : landing, tall ? 40.43 : Math.max(z0, 0.05)],
      [Math.min(x1, 29.58), tall ? 18 : under, Math.min(z1, 45.9)],
      pale,
    );
  }
  box(out, 'glass', [-10.3, 12.24, 40.363], [15.6, 17.7, 40.42], dark);
  foyerGlass(out, detail);
  if(detail){arcade(out, detail, false); arcade(out, detail, true);}
  if (detail) {
    for (const x of [-8.6, -4.8, -1, 2.8, 6.6, 10.4, 14]) {
      box(out, 'trim', [x - 0.07, 12.3, 40.4], [x + 0.07, 17.6, 40.5], metal);
    }
  }
  frontStairs(out, detail);
}

export const buildSkyline = (out) => theatre(out, 0);
export const buildDistrict = (out) => theatre(out, 1);
export const buildMaster = (out) => theatre(out, 2);
