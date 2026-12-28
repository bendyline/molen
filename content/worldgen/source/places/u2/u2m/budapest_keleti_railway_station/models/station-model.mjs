/** Original complete Budapest Keleti passenger building with explicit open courts. */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const lin = (h) =>
  h.match(/\w\w/g).map((v) => {
    const s = parseInt(v, 16) / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
const C = {
  stone: lin('ded6c7'),
  blind: lin('bdb5a6'),
  wall: lin('dfbf77'),
  base: lin('a4aaa1'),
  roof: lin('8d9996'),
  slate: lin('718782'),
  metal: lin('9eaaa5'),
  glass: lin('617a80'),
  doorGlass: lin('627d83'),
  clock: lin('e6dfcc'),
};
export const stationSurfaces = {
  far: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.91 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  blind: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  clock: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.8, metallic: 0.14 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  metal: { slot: 'door', graph: 'metal_painted', roughness: 0.78, metallic: 0.16 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.42 },
  doorGlass: { slot: 'window', graph: 'window_grid', roughness: 0.42 },
};
const cfg = {
  skyline: { round: 4, detail: false },
  district: { round: 8, detail: true },
  street: { round: 12, detail: true, recess: true, fine: true },
  closeup: { round: 24, detail: true, recess: true, fine: true, near: true },
  master: { round: 64, detail: true, recess: true, fine: true, near: true, master: true },
};
export const stationPlans = [
  [
    [-92.419959, -19.114198],
    [-88.587358, -19.129387],
    [-88.689687, -44.948866],
    [-70.535266, -45.020817],
    [-70.51448, -39.776244],
    [-64.866438, -39.798629],
    [-64.86634056770156, -39.79862894923423],
    [-61, -39.813952196538516],
    [-61, 41.49227459999475],
    [-64.5441450924769, 41.49284498150721],
    [-70.192302, 41.51523],
    [-70.15153, 51.802817],
    [-88.306751, 51.67305],
    [-88.404285, 27.063558],
    [-92.236885, 27.078748],
    [-92.419959, -19.114198],
  ],
  [
    [-61, -39.813952196538516],
    [-39.046816, -39.900958],
    [-39.04635712680718, -39.785175798162534],
    [-21, -39.7757729893158],
    [-21, -36],
    [-61, -36],
    [-61, -39.813952196538516],
  ],
  [
    [-61, -25],
    [-21, -25],
    [-21, 31],
    [-61, 31],
    [-61, -25],
  ],
  [
    [-61, 37.5],
    [-21, 37.5],
    [-21, 41.48583714895845],
    [-61, 41.49227459999475],
    [-61, 37.5],
  ],
  [
    [-21, -39.7757729893158],
    [-19.883016, -39.775191],
    [-19.903801, -45.019764],
    [-11.83517, -45.051742],
    [-11.861551, -51.708308],
    [18.598333, -51.627311],
    [18.624715, -44.970744],
    [27, -45.00393744349127],
    [27, 41.36085949098252],
    [18.966879, 41.363591],
    [18.998058, 49.230568],
    [-6.217216, 49.128781],
    [-11.461827, 49.149567],
    [-11.492206, 41.484307],
    [-21, 41.48583714895845],
    [-21, -39.7757729893158],
  ],
  [
    [27, -45.00393744349127],
    [27.096778, -45.004321],
    [27.117564, -39.759749],
    [65, -39.747996385407184],
    [65, -36],
    [27, -36],
    [27, -45.00393744349127],
  ],
  [
    [27, -25],
    [65, -25],
    [65, 31],
    [27, 31],
    [27, -25],
  ],
  [
    [27, 37.5],
    [65, 37.5],
    [65, 41.34793831841904],
    [27, 41.36085949098252],
    [27, 37.5],
  ],
  [
    [65, -39.747996385407184],
    [74.31986, -39.745105],
    [74.299074, -44.989678],
    [92.050064, -45.06003],
    [92.4338, 51.763614],
    [74.68201, 51.632248],
    [74.641238, 41.34466],
    [65, 41.34793831841904],
    [65, -39.747996385407184],
  ],
];
export const nativePlans = {
  491: [
    [-92.419959, -19.114198],
    [-88.587358, -19.129387],
    [-88.404285, 27.063558],
    [-92.236885, 27.078748],
    [-92.419959, -19.114198],
  ],
  492: [
    [-88.587358, -19.129387],
    [-64.78451152679878, -19.126964642358164],
    [-64.784895, -19.223722],
    [92.151594, -19.442263],
    [92.334667, 26.750686],
    [-38.78193539626525, 26.9332683255193],
    [-38.781399, 27.068611],
    [-88.404285, 27.063558],
    [-88.587358, -19.129387],
  ],
  493: [
    [-88.689687, -44.948866],
    [-70.535266, -45.020817],
    [-70.432937, -19.201338],
    [-88.587358, -19.129387],
    [-88.689687, -44.948866],
  ],
  494: [
    [-88.404285, 27.063558],
    [-70.249863, 26.991608],
    [-70.15153, 51.802817],
    [-88.306751, 51.67305],
    [-88.404285, 27.063558],
  ],
  495: [
    [-70.51448, -39.776244],
    [-64.86643799826844, -39.79862856309321],
    [-64.866438, -39.798629],
    [-64.86634056770156, -39.79862894923423],
    [-39.046816, -39.900958],
    [-39.04635712587191, -39.78517579816205],
    [-19.883016, -39.775191],
    [-19.903801, -45.019764],
    [-11.83517, -45.051742],
    [-11.732841, -19.232262],
    [-38.96488336053817, -19.227878349901196],
    [-38.964473, -19.124337],
    [-70.432937, -19.201338],
    [-70.51448, -39.776244],
  ],
  496: [
    [-70.249863, 26.991608],
    [-64.60167750573471, 27.005429050420982],
    [-64.601821, 26.969223],
    [-11.549767, 26.960685],
    [-11.492206, 41.484307],
    [-64.5441450924769, 41.49284498150721],
    [-70.192302, 41.51523],
    [-70.249863, 26.991608],
  ],
  621: [
    [-92.419959, -19.114198],
    [-88.587358, -19.129387],
    [-88.689687, -44.948866],
    [-70.535266, -45.020817],
    [-70.51448, -39.776244],
    [-64.86643799826844, -39.79862856309321],
    [-64.866438, -39.798629],
    [-64.86634056770156, -39.79862894923423],
    [-39.046816, -39.900958],
    [-39.04635712680718, -39.785175798162534],
    [-19.883016, -39.775191],
    [-19.903801, -45.019764],
    [-11.83517, -45.051742],
    [-11.861551, -51.708308],
    [18.598333, -51.627311],
    [18.624715, -44.970744],
    [27.096778, -45.004321],
    [27.117564, -39.759749],
    [74.31986, -39.745105],
    [74.299074, -44.989678],
    [92.050064, -45.06003],
    [92.4338, 51.763614],
    [74.68201, 51.632248],
    [74.641238, 41.34466],
    [18.966879, 41.363591],
    [18.998058, 49.230568],
    [-6.217216, 49.128781],
    [-11.461827, 49.149567],
    [-11.492206, 41.484307],
    [-64.5441450924769, 41.49284498150721],
    [-70.192302, 41.51523],
    [-70.15153, 51.802817],
    [-88.306751, 51.67305],
    [-88.404285, 27.063558],
    [-92.236885, 27.078748],
    [-92.419959, -19.114198],
  ],
  1107: [
    [-11.861551, -51.708308],
    [18.598333, -51.627311],
    [18.726244, -19.352979],
    [-11.732841, -19.232262],
    [-11.861551, -51.708308],
  ],
  1108: [
    [-11.549767, 26.960685],
    [18.909318, 26.839968],
    [18.966879, 41.363591],
    [18.998058, 49.230568],
    [-11.461827, 49.149567],
    [-11.549767, 26.960685],
  ],
  1109: [
    [74.299074, -44.989678],
    [92.050064, -45.06003],
    [92.151594, -19.442263],
    [74.400604, -19.371912],
    [74.299074, -44.989678],
  ],
  1110: [
    [74.583677, 26.821037],
    [92.334667, 26.750686],
    [92.4338, 51.763614],
    [74.68201, 51.632248],
    [74.583677, 26.821037],
  ],
  1112: [
    [18.624715, -44.970744],
    [27.096778, -45.004321],
    [27.117564, -39.759749],
    [74.31986, -39.745105],
    [74.400604, -19.371912],
    [18.726244, -19.352979],
    [18.624715, -44.970744],
  ],
  1114: [
    [18.909318, 26.839968],
    [74.583677, 26.821037],
    [74.641238, 41.34466],
    [18.966879, 41.363591],
    [18.909318, 26.839968],
  ],
};
export const controls = {
  groups: {
    491: [
      [
        [
          [-92.419959, -19.114198],
          [-88.587358, -19.129387],
          [-88.404285, 27.063558],
          [-92.236885, 27.078748],
          [-92.419959, -19.114198],
        ],
      ],
    ],
    492: [
      [
        [
          [-88.587358, -19.129387],
          [-64.78451152679878, -19.126964642358164],
          [-64.784895, -19.223722],
          [92.151594, -19.442263],
          [92.334667, 26.750686],
          [-38.78193539626525, 26.9332683255193],
          [-38.781399, 27.068611],
          [-88.404285, 27.063558],
          [-88.587358, -19.129387],
        ],
      ],
    ],
    493: [
      [
        [
          [-88.689687, -44.948866],
          [-70.535266, -45.020817],
          [-70.432937, -19.201338],
          [-88.587358, -19.129387],
          [-88.689687, -44.948866],
        ],
      ],
    ],
    494: [
      [
        [
          [-88.404285, 27.063558],
          [-70.249863, 26.991608],
          [-70.15153, 51.802817],
          [-88.306751, 51.67305],
          [-88.404285, 27.063558],
        ],
      ],
    ],
    495: [
      [
        [
          [-70.51448, -39.776244],
          [-64.86643799826844, -39.79862856309321],
          [-64.866438, -39.798629],
          [-64.86634056770156, -39.79862894923423],
          [-39.046816, -39.900958],
          [-39.04635712587191, -39.78517579816205],
          [-19.883016, -39.775191],
          [-19.903801, -45.019764],
          [-11.83517, -45.051742],
          [-11.732841, -19.232262],
          [-38.96488336053817, -19.227878349901196],
          [-38.964473, -19.124337],
          [-70.432937, -19.201338],
          [-70.51448, -39.776244],
        ],
      ],
    ],
    496: [
      [
        [
          [-70.249863, 26.991608],
          [-64.60167750573471, 27.005429050420982],
          [-64.601821, 26.969223],
          [-11.549767, 26.960685],
          [-11.492206, 41.484307],
          [-64.5441450924769, 41.49284498150721],
          [-70.192302, 41.51523],
          [-70.249863, 26.991608],
        ],
      ],
    ],
    621: [
      [
        [
          [-92.419959, -19.114198],
          [-88.587358, -19.129387],
          [-88.689687, -44.948866],
          [-70.535266, -45.020817],
          [-70.51448, -39.776244],
          [-64.86643799826844, -39.79862856309321],
          [-64.866438, -39.798629],
          [-64.86634056770156, -39.79862894923423],
          [-39.046816, -39.900958],
          [-39.04635712680718, -39.785175798162534],
          [-19.883016, -39.775191],
          [-19.903801, -45.019764],
          [-11.83517, -45.051742],
          [-11.861551, -51.708308],
          [18.598333, -51.627311],
          [18.624715, -44.970744],
          [27.096778, -45.004321],
          [27.117564, -39.759749],
          [74.31986, -39.745105],
          [74.299074, -44.989678],
          [92.050064, -45.06003],
          [92.4338, 51.763614],
          [74.68201, 51.632248],
          [74.641238, 41.34466],
          [18.966879, 41.363591],
          [18.998058, 49.230568],
          [-6.217216, 49.128781],
          [-11.461827, 49.149567],
          [-11.492206, 41.484307],
          [-64.5441450924769, 41.49284498150721],
          [-70.192302, 41.51523],
          [-70.15153, 51.802817],
          [-88.306751, 51.67305],
          [-88.404285, 27.063558],
          [-92.236885, 27.078748],
          [-92.419959, -19.114198],
        ],
      ],
    ],
    1107: [
      [
        [
          [-11.861551, -51.708308],
          [18.598333, -51.627311],
          [18.726244, -19.352979],
          [-11.732841, -19.232262],
          [-11.861551, -51.708308],
        ],
      ],
    ],
    1108: [
      [
        [
          [-11.549767, 26.960685],
          [18.909318, 26.839968],
          [18.966879, 41.363591],
          [18.998058, 49.230568],
          [-11.461827, 49.149567],
          [-11.549767, 26.960685],
        ],
      ],
    ],
    1109: [
      [
        [
          [74.299074, -44.989678],
          [92.050064, -45.06003],
          [92.151594, -19.442263],
          [74.400604, -19.371912],
          [74.299074, -44.989678],
        ],
      ],
    ],
    1110: [
      [
        [
          [74.583677, 26.821037],
          [92.334667, 26.750686],
          [92.4338, 51.763614],
          [74.68201, 51.632248],
          [74.583677, 26.821037],
        ],
      ],
    ],
    1112: [
      [
        [
          [18.624715, -44.970744],
          [27.096778, -45.004321],
          [27.117564, -39.759749],
          [74.31986, -39.745105],
          [74.400604, -19.371912],
          [18.726244, -19.352979],
          [18.624715, -44.970744],
        ],
      ],
    ],
    1114: [
      [
        [
          [18.909318, 26.839968],
          [74.583677, 26.821037],
          [74.641238, 41.34466],
          [18.966879, 41.363591],
          [18.909318, 26.839968],
        ],
      ],
    ],
  },
  ranges: {
    493: [
      [
        [
          [-88.689687, -44.948866],
          [-70.535266, -45.020817],
          [-70.432937, -19.201338],
          [-88.587358, -19.129387],
          [-88.689687, -44.948866],
        ],
      ],
    ],
    494: [
      [
        [
          [-88.404285, 27.063558],
          [-70.249863, 26.991608],
          [-70.15153, 51.802817],
          [-88.306751, 51.67305],
          [-88.404285, 27.063558],
        ],
      ],
    ],
    495: [
      [
        [
          [-70.51448, -39.776244],
          [-64.86643799826844, -39.79862856309321],
          [-64.866438, -39.798629],
          [-64.86634056770156, -39.79862894923423],
          [-39.046816, -39.900958],
          [-39.04635712587191, -39.78517579816205],
          [-19.883016, -39.775191],
          [-19.903801, -45.019764],
          [-11.83517, -45.051742],
          [-11.732841, -19.232262],
          [-38.96488336053817, -19.227878349901196],
          [-38.964473, -19.124337],
          [-70.432937, -19.201338],
          [-70.51448, -39.776244],
        ],
        [
          [-61, -36],
          [-61, -25],
          [-21, -25],
          [-21, -36],
          [-61, -36],
        ],
      ],
    ],
    496: [
      [
        [
          [-70.249863, 26.991608],
          [-64.60167750573471, 27.005429050420982],
          [-64.601821, 26.969223],
          [-11.549767, 26.960685],
          [-11.492206, 41.484307],
          [-64.5441450924769, 41.49284498150721],
          [-70.192302, 41.51523],
          [-70.249863, 26.991608],
        ],
        [
          [-61, 31],
          [-61, 37.5],
          [-21, 37.5],
          [-21, 31],
          [-61, 31],
        ],
      ],
    ],
    1107: [
      [
        [
          [-11.861551, -51.708308],
          [18.598333, -51.627311],
          [18.726244, -19.352979],
          [-11.732841, -19.232262],
          [-11.861551, -51.708308],
        ],
      ],
    ],
    1108: [
      [
        [
          [-11.549767, 26.960685],
          [18.909318, 26.839968],
          [18.966879, 41.363591],
          [18.998058, 49.230568],
          [-11.461827, 49.149567],
          [-11.549767, 26.960685],
        ],
      ],
    ],
    1109: [
      [
        [
          [74.299074, -44.989678],
          [92.050064, -45.06003],
          [92.151594, -19.442263],
          [74.400604, -19.371912],
          [74.299074, -44.989678],
        ],
      ],
    ],
    1110: [
      [
        [
          [74.583677, 26.821037],
          [92.334667, 26.750686],
          [92.4338, 51.763614],
          [74.68201, 51.632248],
          [74.583677, 26.821037],
        ],
      ],
    ],
    1112: [
      [
        [
          [18.624715, -44.970744],
          [27.096778, -45.004321],
          [27.117564, -39.759749],
          [74.31986, -39.745105],
          [74.400604, -19.371912],
          [18.726244, -19.352979],
          [18.624715, -44.970744],
        ],
        [
          [27, -36],
          [27, -25],
          [65, -25],
          [65, -36],
          [27, -36],
        ],
      ],
    ],
    1114: [
      [
        [
          [18.909318, 26.839968],
          [74.583677, 26.821037],
          [74.641238, 41.34466],
          [18.966879, 41.363591],
          [18.909318, 26.839968],
        ],
        [
          [27, 31],
          [27, 37.5],
          [65, 37.5],
          [65, 31],
          [27, 31],
        ],
      ],
    ],
  },
  courtBounds: [
    [-61, -21, -36, -25],
    [27, 65, -36, -25],
    [-61, -21, 31, 37.5],
    [27, 65, 31, 37.5],
  ],
  courts: [
    [
      [
        [-61, -36],
        [-21, -36],
        [-21, -25],
        [-61, -25],
        [-61, -36],
      ],
    ],
    [
      [
        [27, -36],
        [65, -36],
        [65, -25],
        [27, -25],
        [27, -36],
      ],
    ],
    [
      [
        [-61, 31],
        [-21, 31],
        [-21, 37.5],
        [-61, 37.5],
        [-61, 31],
      ],
    ],
    [
      [
        [27, 31],
        [65, 31],
        [65, 37.5],
        [27, 37.5],
        [27, 31],
      ],
    ],
  ],
  occupied: [
    [
      [
        [-92.419959, -19.114198],
        [-88.587358, -19.129387],
        [-88.689687, -44.948866],
        [-70.535266, -45.020817],
        [-70.51448, -39.776244],
        [-64.86643799826844, -39.79862856309321],
        [-64.866438, -39.798629],
        [-64.86634056770156, -39.79862894923423],
        [-39.046816, -39.900958],
        [-39.04635712680718, -39.785175798162534],
        [-19.883016, -39.775191],
        [-19.903801, -45.019764],
        [-11.83517, -45.051742],
        [-11.861551, -51.708308],
        [18.598333, -51.627311],
        [18.624715, -44.970744],
        [27.096778, -45.004321],
        [27.117564, -39.759749],
        [74.31986, -39.745105],
        [74.299074, -44.989678],
        [92.050064, -45.06003],
        [92.4338, 51.763614],
        [74.68201, 51.632248],
        [74.641238, 41.34466],
        [18.966879, 41.363591],
        [18.998058, 49.230568],
        [-6.217216, 49.128781],
        [-11.461827, 49.149567],
        [-11.492206, 41.484307],
        [-64.5441450924769, 41.49284498150721],
        [-70.192302, 41.51523],
        [-70.15153, 51.802817],
        [-88.306751, 51.67305],
        [-88.404285, 27.063558],
        [-92.236885, 27.078748],
        [-92.419959, -19.114198],
      ],
      [
        [-61, -36],
        [-61, -25],
        [-21, -25],
        [-21, -36],
        [-61, -36],
      ],
      [
        [-61, 31],
        [-61, 37.5],
        [-21, 37.5],
        [-21, 31],
        [-61, 31],
      ],
      [
        [27, -36],
        [27, -25],
        [65, -25],
        [65, -36],
        [27, -36],
      ],
      [
        [27, 31],
        [27, 37.5],
        [65, 37.5],
        [65, 31],
        [27, 31],
      ],
    ],
  ],
  levels: {
    floor: 0.85,
    foundation: -6.5,
    westFacade: 31.4,
    sourceCrest: 34.4,
    mainNaveEaves: 18.5,
    mainNaveCrown: 31,
    raisedRooflight: 32,
    sidePavilions: 14,
    lowRanges: 8,
  },
};
const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  sub = (a, b) => a.map((v, i) => v - b[i]);
function T(o, c, p, s, col, N) {
  p = p.map((p) => p.map(Math.fround));
  let n = cross(sub(p[1], p[0]), sub(p[2], p[0])),
    d = Math.hypot(...n);
  if (d < 1e-8) return;
  if (N && n.reduce((s, v, i) => s + v * N[i], 0) < 0) {
    p.reverse();
    n = n.map((v) => -v);
  }
  n = n.map((v) => v / d);
  o.addTriangle(
    c === cfg.skyline ? 'far' : s,
    'palette:#ffffff',
    p,
    n,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    col,
  );
}
function Q(o, c, p, s, col, N) {
  T(o, c, p.slice(0, 3), s, col, N);
  T(o, c, [p[0], p[2], p[3]], s, col, N);
}
function box(o, c, x0, x1, y0, y1, z0, z1, s = 'stone', col = C[s]) {
  for (const [p, N] of [
    [
      [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      [0, 0, 1],
    ],
    [
      [
        [x1, y0, z0],
        [x0, y0, z0],
        [x0, y1, z0],
        [x1, y1, z0],
      ],
      [0, 0, -1],
    ],
    [
      [
        [x0, y0, z0],
        [x0, y0, z1],
        [x0, y1, z1],
        [x0, y1, z0],
      ],
      [-1, 0, 0],
    ],
    [
      [
        [x1, y0, z1],
        [x1, y0, z0],
        [x1, y1, z0],
        [x1, y1, z1],
      ],
      [1, 0, 0],
    ],
    [
      [
        [x0, y1, z1],
        [x1, y1, z1],
        [x1, y1, z0],
        [x0, y1, z0],
      ],
      [0, 1, 0],
    ],
    [
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y0, z1],
        [x0, y0, z1],
      ],
      [0, -1, 0],
    ],
  ])
    Q(o, c, p, s, col, N);
}
const adapter = (o, c) => ({
  addTriangle: (s, r, p, n, uv, col) => T(o, c, p, s, col, n),
  addQuad: (s, r, p, n, uv, col) => Q(o, c, p, s, col, n),
  addConvexPolygon: (s, r, p, n, uv, col) => {
    for (let i = 1; i < p.length - 1; i++) T(o, c, [p[0], p[i], p[i + 1]], s, col, n);
  },
});
const rect = (u, y, w, h) => [
  [u - w / 2, y],
  [u + w / 2, y],
  [u + w / 2, y + h],
  [u - w / 2, y + h],
];
const openRing = (r) =>
  r.length > 1 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.00001
    ? r.slice(0, -1)
    : r;
function wall(o, c, p, L, lo, hi, holes = [], surface = 'stone') {
  const outer = rect(L / 2, lo, L, hi - lo),
    active = c.recess ? holes : [],
    flat = [...outer, ...active.flatMap((h) => h.ring)],
    starts = active.map(
      (h, i) => outer.length + active.slice(0, i).reduce((n, h) => n + h.ring.length, 0),
    ),
    ids = earcut(flat.flat(), starts),
    N = sub(p([0, 0, 1]), p([0, 0, 0]));
  for (let i = 0; i < ids.length; i += 3)
    T(
      o,
      c,
      ids.slice(i, i + 3).map((j) => p([...flat[j], 0])),
      surface,
      C[surface],
      N,
    );
  for (const h of holes) {
    const depth = c.recess ? (h.depth ?? 0.2) : -0.02,
      r = h.ring,
      frameSurface = h.kind === 'blind' ? 'stone' : 'metal';
    if (c.recess)
      for (let i = 0; i < r.length; i++) {
        const a = r[i],
          b = r[(i + 1) % r.length];
        Q(
          o,
          c,
          [p([...a, 0]), p([...b, 0]), p([...b, -depth]), p([...a, -depth])],
          frameSurface,
          C[frameSurface],
        );
      }
    const ix = earcut(r.flat());
    for (let i = 0; i < ix.length; i += 3)
      T(
        o,
        c,
        ix.slice(i, i + 3).map((j) => p([...r[j], -depth])),
        h.kind,
        C[h.kind],
        N,
      );
    if (c.master)
      beamPath(
        adapter(o, c),
        frameSurface,
        r.map(([u, y]) => p([u, y, 0.035])),
        c.near ? 0.09 : 0.065,
        0.12,
        C[frameSurface],
        true,
      );
    if (c.near) {
      const xs = r.map((p) => p[0]),
        ys = r.map((p) => p[1]),
        u = (Math.min(...xs) + Math.max(...xs)) / 2,
        lo = Math.min(...ys),
        hi = Math.max(...ys);
      if (hi - lo > 5)
        beam(
          adapter(o, c),
          frameSurface,
          p([Math.min(...xs), lo + (hi - lo) * 0.5, -depth + 0.04]),
          p([Math.max(...xs), lo + (hi - lo) * 0.5, -depth + 0.04]),
          0.065,
          0.075,
          C[frameSurface],
        );
      if (h.kind === 'doorGlass')
        beam(
          adapter(o, c),
          frameSurface,
          p([u, lo, -depth + 0.04]),
          p([u, hi, -depth + 0.04]),
          0.08,
          0.09,
          C[frameSurface],
        );
    }
  }
}
function edge(ring, i) {
  const a = ring[i],
    b = ring[(i + 1) % ring.length],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    U = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    N = [U[1], 0, -U[0]],
    p = ([u, y, d]) => [b[0] - U[0] * u + N[0] * d, y, b[1] - U[1] * u + N[2] * d];
  return { a, b, L, N, p };
}
function slab(o, c, ring, y0, y1, s = 'base') {
  ring = openRing(ring);
  const ix = earcut(ring.flat());
  for (let i = 0; i < ix.length; i += 3) {
    T(
      o,
      c,
      ix.slice(i, i + 3).map((j) => [ring[j][0], y1, ring[j][1]]),
      s,
      C[s],
      [0, 1, 0],
    );
    T(
      o,
      c,
      ix.slice(i, i + 3).map((j) => [ring[j][0], y0, ring[j][1]]),
      s,
      C[s],
      [0, -1, 0],
    );
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    Q(
      o,
      c,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      s,
      C[s],
      [b[1] - a[1], 0, a[0] - b[0]],
    );
  }
}
function outlineBeam(o, c, ring, y, width = 0.12, s = 'metal') {
  if (c.detail)
    beamPath(
      adapter(o, c),
      s,
      openRing(ring).map(([x, z]) => [x, y, z]),
      width,
      width,
      C[s],
      true,
    );
}
const FLOOR = 0.85,
  FOOT = -6.5;
function simplify(r, t = 0.3) {
  r = openRing(r).map((p) => [...p]);
  let changed = true;
  while (changed && r.length > 3) {
    changed = false;
    for (let i = 0; i < r.length; i++) {
      const a = r[(i + r.length - 1) % r.length],
        p = r[i],
        b = r[(i + 1) % r.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L && Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L < t) {
        r.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return r;
}
function panel(o, c, poly, y, s, N = [0, 1, 0]) {
  const rs = poly.map((r) => (c === cfg.skyline ? simplify(r) : openRing(r))),
    a = rs.flat(),
    holes = rs.slice(1).map((_, i) => rs.slice(0, i + 1).reduce((n, r) => n + r.length, 0)),
    ix = earcut(a.flat(), holes);
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      c,
      ix.slice(i, i + 3).map((j) => [a[j][0], typeof y === 'function' ? y(a[j]) : y, a[j][1]]),
      s,
      C[s],
      N,
    );
}
function solid(o, c, poly, lo, hi, s) {
  panel(o, c, poly, hi, s);
  panel(o, c, poly, lo, s, [0, -1, 0]);
  for (let j = 0; j < poly.length; j++) {
    const r = c === cfg.skyline ? simplify(poly[j]) : openRing(poly[j]);
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      Q(
        o,
        c,
        [
          [a[0], lo, a[1]],
          [b[0], lo, b[1]],
          [b[0], hi, b[1]],
          [a[0], hi, a[1]],
        ],
        s,
        C[s],
        [b[1] - a[1], 0, a[0] - b[0]].map((v) => (j ? -v : v)),
      );
    }
  }
}
function arch(u, y, w, straight, rise, n) {
  const r = [
    [u - w / 2, y],
    [u + w / 2, y],
    [u + w / 2, y + straight],
  ];
  for (let j = 1; j <= n; j++) {
    const a = (j / n) * Math.PI;
    r.push([u + (w / 2) * Math.cos(a), y + straight + rise * Math.sin(a)]);
  }
  return r;
}
function band(o, c, e, y, h = 0.2, s = 'stone', d = 0.08) {
  Q(
    o,
    c,
    [e.p([0, y, d]), e.p([e.L, y, d]), e.p([e.L, y + h, d]), e.p([0, y + h, d])],
    s,
    C[s],
    e.N,
  );
}
function roundColumn(o, c, center, y0, y1, r, s = 'stone') {
  const [x, z] = center,
    n = c === cfg.skyline ? 4 : c.round;
  for (let j = 0; j < n; j++) {
    const a = (j / n) * Math.PI * 2,
      b = ((j + 1) / n) * Math.PI * 2;
    Q(
      o,
      c,
      [
        [x + r * Math.cos(a), y0, z + r * Math.sin(a)],
        [x + r * Math.cos(b), y0, z + r * Math.sin(b)],
        [x + r * Math.cos(b), y1, z + r * Math.sin(b)],
        [x + r * Math.cos(a), y1, z + r * Math.sin(a)],
      ],
      s,
      C[s],
      [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
    );
  }
  if (c.fine) {
    box(o, c, x - r * 1.7, x + r * 1.7, y0 - 0.25, y0 + 0.2, z - r * 1.4, z + r * 1.4, s);
    box(o, c, x - r * 1.5, x + r * 1.5, y1 - 0.1, y1 + 0.35, z - r * 1.5, z + r * 1.5, s);
  }
}
function archBand(o, c, p, u, spring, R0, R1, s = 'stone', d = 0.1, n = c.round) {
  for (let j = 0; j < n; j++) {
    const a = (j / n) * Math.PI,
      b = ((j + 1) / n) * Math.PI;
    Q(
      o,
      c,
      [
        p([u + R0 * Math.cos(a), spring + R0 * Math.sin(a), d]),
        p([u + R0 * Math.cos(b), spring + R0 * Math.sin(b), d]),
        p([u + R1 * Math.cos(b), spring + R1 * Math.sin(b), d]),
        p([u + R1 * Math.cos(a), spring + R1 * Math.sin(a), d]),
      ],
      s,
      C[s],
      sub(p([0, 0, 1]), p([0, 0, 0])),
    );
  }
}
function sideRanges(o, c) {
  for (const [i, polys] of Object.entries(controls.ranges)) {
    const high = [493, 494, 1107, 1108, 1109, 1110].includes(+i),
      top = high ? 14 : 8,
      eave = high ? 10.8 : 6.2;
    for (const poly of polys) {
      const rings = poly.map((r) => (c === cfg.skyline ? simplify(r) : openRing(r)));
      for (let k = 0; k < rings.length; k++) {
        const r = rings[k];
        for (let j = 0; j < r.length; j++) {
          let e = edge(r, j);
          if (k) {
            const p = e.p;
            e = { ...e, p: (v) => p([v[0], v[1], -v[2]]), N: e.N.map((v) => -v) };
          }
          const holes = [],
            n =
              c === cfg.skyline
                ? 1
                : Math.max(1, Math.floor(e.L / (c.master ? 4.5 : c.near ? 5.8 : c.fine ? 12 : 25))),
            w = e.L / n,
            rows = high && c.detail ? 2 : 1;
          if (e.L > 3)
            for (let a = 0; a < n; a++)
              for (let row = 0; row < rows; row++) {
                const lo = FLOOR + 1.1 + row * 4.3,
                  h = high ? (rows === 1 ? 7.9 : 3.5) : 3.8,
                  width = c.detail ? Math.min(2.6, w - 0.6) : e.L * 0.64;
                if (width > 0.4 && lo + h < eave - 0.2)
                  holes.push({
                    ring: arch((a + 0.5) * w, lo, width, h - width / 2, width / 2, c.round),
                    kind: 'glass',
                  });
              }
          wall(o, c, e.p, e.L, FLOOR, eave, holes, 'wall');
          if (c.fine) {
            band(o, c, e, eave - 0.35, 0.35);
            band(o, c, e, FLOOR + 0.2, 0.17);
            if (high) band(o, c, e, 5.3, 0.25);
            if (c.near)
              for (let u = 0.3; u < e.L; u += c.master ? 4.5 : 5.8)
                beam(
                  adapter(o, c),
                  'stone',
                  e.p([u, FLOOR, 0.14]),
                  e.p([u, eave - 0.5, 0.14]),
                  0.22,
                  0.22,
                  C.stone,
                );
          }
        }
      }
      // Hip/mansard surfaces follow each full footprint and its court openings.
      panel(o, c, poly, eave, 'slate');
      const r = rings[0],
        xs = r.map((p) => p[0]),
        zs = r.map((p) => p[1]),
        x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        z0 = Math.min(...zs),
        z1 = Math.max(...zs),
        center = [(x0 + x1) / 2, (z0 + z1) / 2];
      if (poly.length === 1) {
        const inner = r.map((p) => [
          center[0] + (p[0] - center[0]) * 0.72,
          center[1] + (p[1] - center[1]) * 0.72,
        ]);
        for (let j = 0; j < r.length; j++) {
          const a = r[j],
            b = r[(j + 1) % r.length],
            A = inner[j],
            B = inner[(j + 1) % r.length];
          Q(
            o,
            c,
            [
              [a[0], eave, a[1]],
              [b[0], eave, b[1]],
              [B[0], top, B[1]],
              [A[0], top, A[1]],
            ],
            'slate',
            C.slate,
            [0, 1, 0],
          );
        }
        panel(o, c, [inner], top, 'slate');
        if (c.fine)
          beamPath(
            adapter(o, c),
            'metal',
            inner.map(([x, z]) => [x, top + 0.15, z]),
            0.07,
            0.08,
            C.metal,
            true,
          );
      } else {
        panel(o, c, poly, top, 'slate');
        for (const rr of rings)
          for (let j = 0; j < rr.length; j++) {
            const a = rr[j],
              b = rr[(j + 1) % rr.length];
            Q(
              o,
              c,
              [
                [a[0], eave, a[1]],
                [b[0], eave, b[1]],
                [b[0], top, b[1]],
                [a[0], top, a[1]],
              ],
              'slate',
              C.slate,
              [b[1] - a[1], 0, a[0] - b[0]],
            );
          }
      }
      if (c.near && high)
        for (let x = x0 + 3; x < x1 - 2; x += c.master ? 4.5 : 6) {
          const z = z0 + 0.5;
          box(o, c, x - 0.55, x + 0.55, eave + 0.55, eave + 1.55, z - 0.25, z + 0.9, 'stone');
          Q(
            o,
            c,
            [
              [x - 0.35, eave + 0.75, z - 0.27],
              [x + 0.35, eave + 0.75, z - 0.27],
              [x + 0.35, eave + 1.35, z - 0.27],
              [x - 0.35, eave + 1.35, z - 0.27],
            ],
            'glass',
            C.glass,
            [0, 0, -1],
          );
        }
    }
  }
}
function front(o, c) {
  const p = ([u, y, d]) => [-92.45 - d, y, u - 19.1],
    L = 46.2,
    holes = [
      { ring: arch(L / 2, FLOOR, 31, 9.85, 15.5, c.round * 2), kind: 'doorGlass', depth: 0.8 },
    ];
  for (const u of [3.2, L - 3.2]) {
    holes.push({ ring: arch(u, FLOOR, 2.8, 3.7, 1.4, c.round), kind: 'doorGlass' });
    if (c.detail) holes.push({ ring: arch(u, 17.0, 3.0, 4.5, 1.5, c.round), kind: 'blind' });
  }
  wall(o, c, p, L, FLOOR, 31.4, holes, 'stone');
  // A four-metre masonry body, with an open rear arch, supports the front columns.
  // The rear skin is essential: a single-sided facade disappears in rear views.
  const rear = ([u, y]) => [-88.4, y, u - 19.1],
    opening = holes[0].ring,
    outer = rect(L / 2, FLOOR, L, 31.4 - FLOOR),
    flat = [...outer, ...opening],
    indices = earcut(flat.flat(), [outer.length]);
  for (let i = 0; i < indices.length; i += 3)
    T(
      o,
      c,
      indices.slice(i, i + 3).map((j) => rear(flat[j])),
      'stone',
      C.stone,
      [1, 0, 0],
    );
  for (const u of [0, L])
    Q(
      o,
      c,
      [p([u, FLOOR, 0]), rear([u, FLOOR]), rear([u, 31.4]), p([u, 31.4, 0])],
      'stone',
      C.stone,
      [0, 0, u === 0 ? -1 : 1],
    );
  Q(
    o,
    c,
    [p([0, 31.4, 0]), p([L, 31.4, 0]), rear([L, 31.4]), rear([0, 31.4])],
    'stone',
    C.stone,
    [0, 1, 0],
  );
  for (let i = 0; i < opening.length; i++) {
    const a = opening[i],
      b = opening[(i + 1) % opening.length];
    Q(o, c, [p([...a, -0.8]), p([...b, -0.8]), rear(b), rear(a)], 'stone', C.stone);
  }
  const pane = earcut(opening.flat());
  for (let i = 0; i < pane.length; i += 3)
    T(
      o,
      c,
      pane.slice(i, i + 3).map((j) => p([...opening[j], -0.803])),
      'glass',
      C.glass,
      [1, 0, 0],
    );
  if (c.detail) {
    archBand(o, c, p, L / 2, 10.7, 15.5, 16.4, 'stone', 0.28, c.round * 2);
    archBand(o, c, p, L / 2, 10.7, 16.6, 17.0, 'stone', 0.1, c.round * 2);
    for (const y of [7.0, 7.5, 28.6, 29.6, 30.8])
      band(o, c, { p, L, N: [-1, 0, 0] }, y, y > 28 ? 0.3 : 0.23, 'stone', 0.2);
  }
  if (c.fine) {
    for (const u of [L / 2 - 15, L / 2 - 10, L / 2 - 5, L / 2, L / 2 + 5, L / 2 + 10, L / 2 + 15])
      beam(adapter(o, c), 'metal', p([u, FLOOR, -0.12]), p([u, 10.7, -0.12]), 0.16, 0.18, C.metal);
    for (const y of [5.8, 11.1, 15])
      beam(
        adapter(o, c),
        'metal',
        p([L / 2 - 14, y, -0.1]),
        p([L / 2 + 14, y, -0.1]),
        0.11,
        0.13,
        C.metal,
      );
    archBand(o, c, p, L / 2, 12, 8.1, 8.3, 'metal', -0.14, c.round);
  }
  if (c.near) {
    for (const u of [0.9, 6.1, L - 6.1, L - 0.9])
      roundColumn(o, c, [-93.0, u - 19.1], 14.0, 27.7, 0.37);
    for (let j = 1; j < c.round * 2; j++) {
      const a = (j / (c.round * 2)) * Math.PI,
        u = L / 2 + 15.4 * Math.cos(a),
        hi = 10.7 + 15.4 * Math.sin(a);
      beam(adapter(o, c), 'metal', p([u, 7.8, -0.11]), p([u, hi, -0.11]), 0.07, 0.09, C.metal);
    }
  }
  clock(o, c, p, L / 2, 12.9, 1.3);
  if (c.detail) {
    box(o, c, -94.0, -88.3, 31.1, 32.8, -3.6, 11.0, 'stone');
    for (const [z, h] of [
      [0.1, 33.2],
      [3.8, 34.4],
      [7.5, 33.2],
    ]) {
      box(o, c, -92.7, -91.0, 32.8, h, z - 0.6, z + 0.6, 'stone');
    }
  }
  // Three compact solid steps end at the actual entry, not at a new plaza plane.
  const n = c.near ? 6 : 3;
  for (let j = 0; j < n; j++) {
    const x0 = -96.4 + (3.95 * j) / n,
      x1 = -96.4 + (3.95 * (j + 1)) / n,
      y = (FLOOR * (j + 1)) / n;
    box(o, c, x0, x1, -0.25, y, -12.5, 20.5, 'stone');
  }
}
function nave(o, c) {
  const x0 = -88.45,
    x1 = 92.25,
    zc = 3.8,
    R = 23.1,
    eave = 18.5,
    H = (z) => eave + (31 - eave) * Math.sqrt(Math.max(0, 1 - Math.pow((z - zc) / R, 2))),
    n = c.round * 2;
  for (const z of [zc - R, zc + R]) {
    const sign = z < zc ? -1 : 1,
      p = ([u, y, d]) => [x0 + u, y, z + sign * d],
      holes = [],
      count = c.detail ? Math.max(1, Math.floor((x1 - x0) / (c.near ? 6.2 : c.fine ? 20 : 45))) : 2;
    for (let j = 0; j < count; j++)
      holes.push({
        ring: arch(
          ((j + 0.5) * (x1 - x0)) / count,
          9.3,
          c.detail ? Math.min(3.5, (x1 - x0) / count - 0.7) : 55,
          4.8,
          1.7,
          c.round,
        ),
        kind: 'glass',
      });
    wall(o, c, p, x1 - x0, FLOOR, eave, holes, 'wall');
  }
  const back = ([u, y, d]) => [x1 + d, y, u + zc - R],
    holes = [{ ring: rect(R, 2, R * 1.5, 5.2), kind: 'glass' }];
  wall(o, c, back, 2 * R, FLOOR, 8, holes, 'wall');
  for (let j = 0; j < n; j++) {
    const a = zc - R + (2 * R * j) / n,
      b = zc - R + (2 * R * (j + 1)) / n;
    Q(
      o,
      c,
      [
        [x1, 8, a],
        [x1, 8, b],
        [x1, H(b), b],
        [x1, H(a), a],
      ],
      'glass',
      C.glass,
      [1, 0, 0],
    );
    if (c.near)
      beam(adapter(o, c), 'metal', [x1 + 0.04, 8, a], [x1 + 0.04, H(a), a], 0.08, 0.11, C.metal);
  }
  for (let j = 0; j < n; j++) {
    const a = zc - R + (2 * R * j) / n,
      b = zc - R + (2 * R * (j + 1)) / n,
      ps = [
        [x0, H(a), a],
        [x1, H(a), a],
        [x1, H(b), b],
        [x0, H(b), b],
      ];
    Q(o, c, ps, 'roof', C.roof, [0, 1, 0]);
    if (c.detail)
      Q(
        o,
        c,
        ps.map((p) => [p[0], p[1] - 0.18, p[2]]),
        'roof',
        C.roof,
        [0, -1, 0],
      );
  }
  if (c.fine)
    for (let x = x0; x <= x1; x += c.master ? 3 : c.near ? 7 : 28)
      beamPath(
        adapter(o, c),
        'metal',
        Array.from({ length: n + 1 }, (_, j) => {
          const z = zc - R + (2 * R * j) / n;
          return [x, H(z) + 0.04, z];
        }),
        0.08,
        0.12,
        C.metal,
        false,
      );
  const a = -77,
    b = 78,
    z0 = zc - 5,
    z1 = zc + 5;
  for (const z of [z0, z1])
    Q(
      o,
      c,
      [
        [a, 31.7, z],
        [b, 31.7, z],
        [b, 32, z],
        [a, 32, z],
      ],
      'metal',
      C.metal,
      [0, 0, z === z0 ? -1 : 1],
    );
  for (const z of [z0, z1])
    Q(
      o,
      c,
      [
        [a, 30.5, z],
        [b, 30.5, z],
        [b, 31.7, z],
        [a, 31.7, z],
      ],
      'glass',
      C.glass,
      [0, 0, z === z0 ? -1 : 1],
    );
  Q(
    o,
    c,
    [
      [a, 32, z0],
      [b, 32, z0],
      [b, 32, z1],
      [a, 32, z1],
    ],
    'slate',
    C.slate,
    [0, 1, 0],
  );
  for (const x of [a, b])
    Q(
      o,
      c,
      [
        [x, 30.5, z0],
        [x, 30.5, z1],
        [x, 32, z1],
        [x, 32, z0],
      ],
      'metal',
      C.metal,
      [x === a ? -1 : 1, 0, 0],
    );
  if (c.near)
    for (let x = a; x <= b; x += c.master ? 2.5 : 6)
      for (const z of [z0, z1])
        beam(adapter(o, c), 'metal', [x, 30.5, z], [x, 31.7, z], 0.065, 0.08, C.metal);
}
function clock(o, c, p, u, y, R) {
  const n = c.round * 2,
    r = Array.from({ length: n }, (_, i) => [
      u + R * Math.cos((i / n) * Math.PI * 2),
      y + R * Math.sin((i / n) * Math.PI * 2),
    ]);
  for (let i = 1; i < r.length - 1; i++)
    T(
      o,
      c,
      [r[0], r[i], r[i + 1]].map(([u, y]) => p([u, y, 0.34])),
      'clock',
      C.clock,
      [-1, 0, 0],
    );
  if (c.detail) {
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * Math.PI * 2;
      beam(
        adapter(o, c),
        'metal',
        p([u + R * 0.8 * Math.cos(t), y + R * 0.8 * Math.sin(t), 0.38]),
        p([u + R * 0.94 * Math.cos(t), y + R * 0.94 * Math.sin(t), 0.38]),
        0.05,
        0.05,
        C.metal,
      );
    }
    beam(
      adapter(o, c),
      'metal',
      p([u, y, 0.4]),
      p([u + R * 0.55, y + R * 0.2, 0.4]),
      0.07,
      0.07,
      C.metal,
    );
    beam(
      adapter(o, c),
      'metal',
      p([u, y, 0.4]),
      p([u - R * 0.25, y + R * 0.6, 0.4]),
      0.07,
      0.07,
      C.metal,
    );
  }
}
export function buildStationLevel(o, level = 'master', mark = () => {}) {
  const c = cfg[level];
  if (!c) throw Error('Unknown Keleti tier ' + level);
  for (const p of controls.occupied) solid(o, c, p, FOOT, FLOOR, 'base');
  mark('closed-occupied-floor-with-four-open-courts');
  sideRanges(o, c);
  mark('all-yellow-low-ranges-and-six-mansard-pavilions');
  nave(o, c);
  mark('full-barrel-nave-and-raised-rooflight');
  front(o, c);
  mark('complete-classical-arched-west-front-clock-and-steps');
}
export const buildStationSkyline = outward((o) => buildStationLevel(o, 'skyline'), { grade: -7, maxTriangles: 1000 });
export const buildStationDistrict = outward((o) => buildStationLevel(o, 'district'), { grade: -7, maxTriangles: 4000 });
export const buildStationStreet = layered(outward((o) => buildStationLevel(o, 'street'), { grade: -7, maxTriangles: 16000 }));
export const buildStationCloseup = layered(outward((o) => buildStationLevel(o, 'closeup'), { grade: -7, maxTriangles: 64000 }));
