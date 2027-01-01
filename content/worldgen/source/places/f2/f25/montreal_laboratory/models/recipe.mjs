// Montreal Laboratory: The main pavilion of the Université de Montréal by Ernest Cormier, where the wartime Montreal Laboratory worked: long pale yellow brick wings round a court, a stepped front with tall narrow windows, and a slim ribbed tower with a lantern and a small dark dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'montreal_laboratory',
  title: 'Montreal Laboratory',
  anchor: [-73.6154875,45.5029087],
  heading: -0.352065,
  description: 'The main pavilion of the Université de Montréal by Ernest Cormier, where the wartime Montreal Laboratory worked: long pale yellow brick wings round a court, a stepped front with tall narrow windows, and a slim ribbed tower with a lantern and a small dark dome.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.7,137.43],[-5.76,146.36],[-1.06,146.41],[-1.14,137.08],[3.96,137],[3.88,114.95],[22.3,115.33],[47.97,114.81],[47.95,103.21],[56.43,103.22],[56.35,96.35],[59.66,96.24],[58.7,75.42],[47.3,75.37],[48.2,58.99],[55.55,58.96],[54.71,26.95],[58.41,26.7],[59.76,25.54],[63.71,24.75],[63.64,20.32],[93.18,20.61],[97.94,20.21],[97.64,16.97],[99.41,5.39],[97.93,-4.09],[97.59,-11.1],[63.42,-11.26],[63.35,-15.69],[58.99,-15.43],[58.83,-18.27],[55.79,-18.05],[55.57,-49.62],[48.95,-49.42],[48.8,-52.26],[78,-52.28],[78.19,-59.04],[73.51,-66.91],[63.18,-67.12],[63.3,-69.85],[60.3,-72.53],[61.51,-74.1],[61.34,-81.83],[56.89,-86.67],[56.47,-93.87],[49.52,-93.99],[49.6,-106.51],[6.57,-106.53],[7.09,-128.78],[5.5,-128.87],[5.21,-133.9],[4.08,-133.92],[3.76,-137.82],[-4.04,-137.85],[-4.12,-133.81],[-5.91,-133.82],[-6.02,-128.65],[-45.95,-128.7],[-46.17,-127.5],[-49.94,-127.45],[-50.52,-126.57],[-53.56,-126.35],[-53.55,-119.66],[-50.64,-119.63],[-50.58,-117.63],[-44.09,-117.57],[-44.12,-86.12],[-46.03,-85.86],[-45.85,-84.15],[-50.48,-84],[-50.52,-82.88],[-54.09,-82.9],[-53.95,-75.83],[-50.76,-75.66],[-50.84,-74.06],[-46.21,-74.21],[-46.1,-72.68],[-44.31,-72.68],[-44.67,-42.68],[-46.57,-42.41],[-46.41,-41.36],[-51.5,-41.27],[-51.25,-39.36],[-54.55,-39.26],[-54.14,-32.06],[-51.88,-31.99],[-51.7,-30.28],[-47.93,-30.32],[-44.92,-29.42],[-4.96,-28.05],[-4.95,-18.91],[2.21,-18.87],[2.15,-22.64],[3.34,-23.08],[3.91,-25.74],[3.73,-27.45],[5.65,-27.71],[5.7,-50.02],[40.21,-49.55],[39.42,-18.93],[37.2,-17.68],[37.62,26.54],[39.6,26.48],[39.02,57.67],[4.51,57.2],[4.63,36.87],[2.5,29.85],[2.12,26.42],[-6.1,25.87],[-6.83,34.83],[-46.61,35.18],[-46.52,37.82],[-50.91,37.43],[-52.01,48.98],[-45.79,48.93],[-45.83,56.07],[-48.22,56.28],[-48.28,80.39],[-51.58,80.48],[-51.4,90.68],[-48.29,90.64],[-47.95,123.74],[-52.19,123.74],[-52.2,134.66],[-47.68,134.79],[-47.5,136.5]]
    }
  ],
  parts: [],
  ground: {
    x: -58.5,
    z: -141.9,
    step: 13,
    nx: 14,
    h: [-6.5,-5.1,-4.2,-3.5,-2.3,-0.3,2.4,5,6.9,8.3,9.8,11.4,12.7,13.8,-6.4,-5,-3.9,-3.1,-2.2,-0.6,1.7,4.2,6.3,7.8,9.3,10.9,12.1,13.2,-6.3,-5,-3.7,-2.9,-1.9,-0.5,1.4,3.7,5.6,7.2,8.8,10.3,11.5,12.5,-6.2,-4.9,-3.5,-2.6,-1.5,-0.1,1.6,3.4,5.1,6.8,8.2,9.6,10.8,11.8,-6.2,-4.8,-3.4,-2.2,-1,0.3,1.7,3.3,5,6.5,7.7,8.9,10.1,11.1,-6,-4.7,-3.3,-2.1,-0.8,0.7,1.8,3.2,4.9,6.3,7.3,8.3,9.3,10.4,-5.8,-4.6,-3.3,-2,-0.6,0.7,1.9,3.2,4.6,6,7,7.7,8.6,9.6,-5.6,-4.4,-3.1,-1.8,-0.5,0.6,1.8,3,4.3,5.6,6.7,7.4,8.1,9,-5.6,-4.2,-3,-1.6,-0.4,0.6,1.7,2.9,4.1,5.3,6.4,7.2,7.9,8.6,-5.6,-4.1,-3,-1.6,-0.3,0.8,1.7,2.8,4,5.2,6.1,6.9,7.6,8.4,-5.7,-4.2,-3,-1.8,-0.5,0.8,1.7,2.7,3.9,5,6,6.8,7.4,8.1,-5.7,-4.3,-3.1,-1.9,-0.7,0.6,1.6,2.5,3.7,4.9,6.1,6.9,7.3,7.8,-5.9,-4.5,-3.2,-2,-0.8,0.4,1.5,2.5,3.5,4.7,6,7,7.5,7.5,-6.3,-4.8,-3.4,-2.1,-0.9,0.3,1.5,2.6,3.6,4.5,5.8,6.9,7.4,7.5,-6.5,-5.1,-3.6,-2.3,-1.1,0.2,1.4,2.6,3.7,4.9,5.8,6.6,7.2,7.4,-6.7,-5.2,-3.7,-2.5,-1.3,0,1.2,2.4,3.8,5.1,6,6.5,6.9,7.3,-6.8,-5.2,-3.8,-2.6,-1.4,-0.2,1,2.2,3.7,5.2,6.1,6.5,7,7.4,-6.7,-5.3,-4,-2.8,-1.5,-0.3,0.8,2,3.6,5,5.9,6.7,7.2,7.3,-6.7,-5.5,-4.2,-3,-1.8,-0.6,0.6,2.1,3.6,4.9,5.9,6.7,7.3,7.3,-6.9,-5.6,-4.4,-3.2,-2.1,-1.1,0.3,1.8,3.5,5,6,6.8,7.3,7.3,-6.9,-5.5,-4.2,-3.2,-2.4,-1.7,-0.3,1.1,3,4.8,6.1,7,7.3,7.3,-7,-5.4,-4,-3.2,-2.7,-2,-0.9,0.6,2.5,4.5,6.1,7.1,7.3,7.2,-7.2,-5.4,-3.9,-3,-2.7,-2.3,-1.4,0.1,2.1,4.2,6.1,7.1,7.3,7.2,-7.7,-5.7,-4,-2.9,-2.6,-2.5,-2,-0.5,1.9,4.1,5.8,6.8,7.2,7.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'cdb584', trim: 'ddcfae', roof: '8a867c', base: '9c927e', glass: '34404c', door: '6b4a2c', metal: '4f7a63' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 21,
      floors: 5,
      face: { style: 'modern', bay: 3.4, w: 1.5, h: 0.55, sillAt: 0.25, frame: 'd8d0bc' },
      faces: {
        "98": { style: 'modern', bay: 6.5, w: 1.1, h: 0.6, sillAt: 0.2, frame: 'd8d0bc', skip: [2] },
        "99": 'blank',
        "100": 'blank',
        "101": 'blank',
        "102": { style: 'modern', bay: 6.5, w: 1.1, h: 0.6, sillAt: 0.2, frame: 'd8d0bc', skip: [2] }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [50.5,5,22,58,0] },
      h: 23.6,
      floors: 6,
      face: { style: 'modern', bay: 4.2, w: 1.2, h: 0.55, frame: 'd8d0bc' },
      faces: { "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [48.95,4.4,23.2,44.2,0] },
      h: 27,
      floors: 6,
      face: { style: 'modern', bay: 4.2, w: 1.2, h: 0.55, frame: 'd8d0bc' },
      faces: { "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    { of: { rect: [48.2,4.4,21.8,32,0] }, h: 29.6, face: 'blank', cornice: 'band', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { rect: [51.5,5,17.4,17.4,0] },
      h: 60,
      face: 'blank',
      pilasters: { bay: 2.1, w: 0.75, d: 0.35, caps: false, under: -0.35, color: 'cdb584', slot: 'wall' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [51.5,5,18.4,11.6,0] },
      h: 62.6,
      y: 0.03,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [51.5,5,11.6,18.4,0] },
      h: 62.6,
      y: 0.05,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [51.5,5,13.4,13.4,0] },
      y: 60,
      h: 6,
      face: 'blank',
      base: false,
      pilasters: { bay: 2.1, w: 0.75, d: 0.35, caps: false, under: -0.35, color: 'cdb584', slot: 'wall' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [51.5,5,11.2,11.2,0] },
      y: 64,
      h: 9.4,
      face: 'blank',
      base: false,
      pilasters: { bay: 2.6, w: 0.9, d: 0.35, caps: false, under: -0.35, color: 'cdb584', slot: 'wall' },
      cornice: 'classical',
      corniceScale: 0.6,
      corniceColor: 'ddcfae',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [51.5,5,4.9,8,22.5] },
      y: 73.4,
      h: 3,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'ddcfae',
      roof: { type: 'dome', rise: 3.9, over: 0.1, color: '3f4d59', ribs: false }
    }
  ],
  parts: [
    { t: 'box', at: [60.72,32,5], size: [0.12,28.5,1.9], color: '2f3a42', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [60.9,31,3.65], size: [0.7,31.5,0.6], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [60.85,31,1.4], size: [0.5,30.5,0.8], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [60.9,31,6.35], size: [0.7,31.5,0.6], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [60.85,31,8.6], size: [0.5,30.5,0.8], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [60.76,34.6,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,37.7,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,40.800000000000004,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,43.900000000000006,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,47,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,50.1,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,53.2,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,56.3,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [60.76,59.400000000000006,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [57.22,65.4,2.4], size: [0.12,6.4,1.1], color: '33404a', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [57.22,65.4,5], size: [0.12,6.4,1.1], color: '33404a', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [57.22,65.4,7.6], size: [0.12,6.4,1.1], color: '33404a', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [42.28,32,5], size: [0.12,28.5,1.9], color: '2f3a42', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [42.1,31,6.35], size: [0.7,31.5,0.6], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [42.15,31,8.6], size: [0.5,30.5,0.8], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [42.1,31,3.65], size: [0.7,31.5,0.6], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [42.15,31,1.4], size: [0.5,30.5,0.8], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [42.24,34.6,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,37.7,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,40.800000000000004,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,43.900000000000006,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,47,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,50.1,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,53.2,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,56.3,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [42.24,59.400000000000006,5], size: [0.14,0.55,1.9], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [45.78,65.4,7.6], size: [0.12,6.4,1.1], color: '33404a', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [45.78,65.4,5], size: [0.12,6.4,1.1], color: '33404a', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [45.78,65.4,2.4], size: [0.12,6.4,1.1], color: '33404a', slot: 'glass', bars: false, near: 1 },
    {
      t: 'box',
      at: [51.5,32,14.219999999999999],
      size: [1.9,28.5,0.12],
      color: '2f3a42',
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [50.15,31,14.399999999999999], size: [0.6,31.5,0.7], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [47.9,31,14.35], size: [0.8,30.5,0.5], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [52.85,31,14.399999999999999], size: [0.6,31.5,0.7], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [55.1,31,14.35], size: [0.8,30.5,0.5], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [51.5,34.6,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,37.7,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,40.800000000000004,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,43.900000000000006,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,47,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,50.1,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,53.2,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,56.3,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,59.400000000000006,14.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [48.9,65.4,10.719999999999999],
      size: [1.1,6.4,0.12],
      color: '33404a',
      slot: 'glass',
      bars: false,
      near: 1
    },
    {
      t: 'box',
      at: [51.5,65.4,10.719999999999999],
      size: [1.1,6.4,0.12],
      color: '33404a',
      slot: 'glass',
      bars: false,
      near: 1
    },
    {
      t: 'box',
      at: [54.1,65.4,10.719999999999999],
      size: [1.1,6.4,0.12],
      color: '33404a',
      slot: 'glass',
      bars: false,
      near: 1
    },
    {
      t: 'box',
      at: [51.5,32,-4.219999999999999],
      size: [1.9,28.5,0.12],
      color: '2f3a42',
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [52.85,31,-4.399999999999999], size: [0.6,31.5,0.7], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [55.1,31,-4.35], size: [0.8,30.5,0.5], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [50.15,31,-4.399999999999999], size: [0.6,31.5,0.7], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [47.9,31,-4.35], size: [0.8,30.5,0.5], color: 'cdb584', slot: 'wall', near: 1 },
    { t: 'box', at: [51.5,34.6,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,37.7,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,40.800000000000004,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,43.900000000000006,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,47,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,50.1,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,53.2,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,56.3,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    { t: 'box', at: [51.5,59.400000000000006,-4.26], size: [1.9,0.55,0.14], color: '8d8168', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [54.1,65.4,-0.7199999999999998],
      size: [1.1,6.4,0.12],
      color: '33404a',
      slot: 'glass',
      bars: false,
      near: 1
    },
    {
      t: 'box',
      at: [51.5,65.4,-0.7199999999999998],
      size: [1.1,6.4,0.12],
      color: '33404a',
      slot: 'glass',
      bars: false,
      near: 1
    },
    {
      t: 'box',
      at: [48.9,65.4,-0.7199999999999998],
      size: [1.1,6.4,0.12],
      color: '33404a',
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [37.13,10.5,-8], size: [0.14,12.5,2], color: '35424c', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [36.95,9.6,-9.35], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [36.95,9.6,-6.65], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [37.05,12.8,-8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,15.600000000000001,-8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,18.4,-8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,21.2,-8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [37.13,10.5,-1.7999999999999998],
      size: [0.14,12.5,2],
      color: '35424c',
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [36.95,9.6,-3.15], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [36.95,9.6,-0.44999999999999973], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [37.05,12.8,-1.7999999999999998], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [37.05,15.600000000000001,-1.7999999999999998],
      size: [0.16,0.5,2],
      color: '7c6a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [37.05,18.4,-1.7999999999999998], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,21.2,-1.7999999999999998], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.13,10.5,4.4], size: [0.14,12.5,2], color: '35424c', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [36.95,9.6,3.0500000000000003], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [36.95,9.6,5.75], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [37.05,12.8,4.4], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,15.600000000000001,4.4], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,18.4,4.4], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,21.2,4.4], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [37.13,10.5,10.600000000000001],
      size: [0.14,12.5,2],
      color: '35424c',
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [36.95,9.6,9.250000000000002], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [36.95,9.6,11.950000000000001], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [37.05,12.8,10.600000000000001], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [37.05,15.600000000000001,10.600000000000001],
      size: [0.16,0.5,2],
      color: '7c6a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [37.05,18.4,10.600000000000001], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,21.2,10.600000000000001], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.13,10.5,16.8], size: [0.14,12.5,2], color: '35424c', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [36.95,9.6,15.450000000000001], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [36.95,9.6,18.150000000000002], size: [0.55,14.6,0.6], color: 'ddcfae', slot: 'wall', near: 1 },
    { t: 'box', at: [37.05,12.8,16.8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,15.600000000000001,16.8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,18.4,16.8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.05,21.2,16.8], size: [0.16,0.5,2], color: '7c6a52', slot: 'trim', near: 2 },
    { t: 'box', at: [37.11,0.9,-1.7999999999999998], size: [0.2,4.6,2.7], color: '6b4a2c', slot: 'door' },
    { t: 'box', at: [37.05,0.9,-1.7999999999999998], size: [0.2,4.6,0.12], color: '3f2c1c', slot: 'door', near: 2 },
    { t: 'box', at: [37.05,4.1,-1.7999999999999998], size: [0.2,0.14,2.7], color: '3f2c1c', slot: 'door', near: 2 },
    { t: 'box', at: [36.25,5.9,-1.7999999999999998], size: [1.8,0.9,4.4], color: '4f7a63', slot: 'metal', near: 1 },
    { t: 'box', at: [37.11,0.9,4.4], size: [0.2,4.6,2.7], color: '6b4a2c', slot: 'door' },
    { t: 'box', at: [37.05,0.9,4.4], size: [0.2,4.6,0.12], color: '3f2c1c', slot: 'door', near: 2 },
    { t: 'box', at: [37.05,4.1,4.4], size: [0.2,0.14,2.7], color: '3f2c1c', slot: 'door', near: 2 },
    { t: 'box', at: [36.25,5.9,4.4], size: [1.8,0.9,4.4], color: '4f7a63', slot: 'metal', near: 1 },
    { t: 'box', at: [37.11,0.9,10.600000000000001], size: [0.2,4.6,2.7], color: '6b4a2c', slot: 'door' },
    { t: 'box', at: [37.05,0.9,10.600000000000001], size: [0.2,4.6,0.12], color: '3f2c1c', slot: 'door', near: 2 },
    { t: 'box', at: [37.05,4.1,10.600000000000001], size: [0.2,0.14,2.7], color: '3f2c1c', slot: 'door', near: 2 },
    { t: 'box', at: [36.25,5.9,10.600000000000001], size: [1.8,0.9,4.4], color: '4f7a63', slot: 'metal', near: 1 },
    { t: 'boxes', at: [[34.65,0,4.4,4.6,1,22,0],[33.15,0,4.4,4.6,0.5,25,0]], color: 'a9a08c', slot: 'base' },
    { t: 'rods', color: '6a6e68', lines: [[[51.5,80,5],[51.5,85.5,5],0.12]] }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
