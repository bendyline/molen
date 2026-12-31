// Charles Fort: The star fort on the harbour shore at Summercove near Kinsale: thick rubble ramparts with arrow-shaped bastions, a pedimented gate behind a timber footbridge on the landward side, and roofless barrack ranges inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charles_fort_ireland',
  title: 'Charles Fort',
  anchor: [-8.498913,51.6963653],
  heading: 10,
  description: 'The star fort on the harbour shore at Summercove near Kinsale: thick rubble ramparts with arrow-shaped bastions, a pedimented gate behind a timber footbridge on the landward side, and roofless barrack ranges inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[41.38,14.7],[16.3,17.42],[15.15,7.68],[2.99,9.07],[1.46,-8.15],[-3.49,-7.46],[-16.38,22.81],[-16,27.07],[53.24,20.12],[51.65,2.55],[42.8,3.55]]
    },
    {
      ring: [[16.62,-2.17],[13.39,-31.11],[38.83,-33.9],[42.8,3.55],[51.65,2.55],[46.82,-41.89],[5.87,-37.49],[9.77,-1.53]]
    },
    { ring: [[-33.97,25.35],[-25.27,28.9],[-22,20.8],[-30.73,17.08]] },
    { ring: [[6.43,-49.23],[4.37,-60.89],[1.82,-60.44],[3.88,-48.78]] },
    { ring: [[3.88,-48.78],[5.87,-37.49],[8.45,-37.75],[6.43,-49.23]] }
  ],
  parts: [],
  ground: {
    x: -130.1,
    z: -118.1,
    step: 10,
    nx: 25,
    h: [-3.3,-2.6,-1.4,-0.2,0.9,2,3.1,4.3,5.5,6.5,7.5,8.6,9.8,11,11.8,12.3,12.4,12.4,12.3,12.2,12,11.7,11.5,11.6,11.8,-3.4,-2.5,-1.5,-0.4,0.7,1.7,2.8,4.1,5.2,6.2,7.2,8.1,9.2,10.4,11.2,11.7,11.9,11.8,11.5,11.4,11.1,10.8,10.7,10.7,10.7,-3.3,-2.5,-1.6,-0.6,0.5,1.5,2.6,3.7,4.8,5.8,6.7,7.5,8.6,9.7,10.6,11.1,11.3,11.1,10.9,10.6,10.3,10,9.8,9.8,9.9,-3.4,-2.6,-1.8,-0.8,0.2,1.2,2.3,3.4,4.4,5.2,6.1,6.9,7.9,8.9,9.9,10.5,10.7,10.5,10.2,9.8,9.5,9.2,9,9,9,-4.3,-2.7,-2,-1.1,-0.1,0.9,1.9,2.9,3.8,4.6,5.4,6.1,7.1,8.1,9.1,9.8,10.1,9.9,9.5,9.1,8.8,8.4,8.2,8.2,8.2,-4.8,-2.8,-2.1,-1.4,-0.4,0.5,1.5,2.4,3.3,4,4.6,5.3,6.2,7.2,8.2,9,9.4,9.2,8.8,8.4,8,7.7,7.5,7.4,7.4,-5.3,-3,-2.5,-1.7,-0.8,0.1,1,1.9,2.7,3.3,3.9,4.5,5.2,6.1,7.2,8,8.5,8.5,8,7.6,7.3,7,6.8,6.7,6.6,-5.8,-3.3,-2.7,-2.1,-1.3,-0.4,0.4,1.3,2.1,2.6,3.1,3.6,4.2,5.1,6.1,6.9,7.4,7.5,7.2,6.8,6.6,6.3,6.2,6.1,5.8,-6.2,-3.8,-3,-2.5,-1.8,-1,-0.1,0.7,1.4,1.9,2.3,2.7,3.3,4.1,5,5.7,6.3,6.6,6.5,6.1,5.8,5.7,5.5,5.3,5.1,-6.3,-4.4,-3.3,-2.8,-2.2,-1.5,-0.7,0,0.7,1.1,1.4,1.8,2.3,3,3.8,4.5,5.2,5.5,5.6,5.4,5.2,5,4.9,4.7,4.4,-6.5,-4.9,-3.5,-3.1,-2.5,-2,-1.3,-0.6,0,0.3,0.5,0.9,1.3,1.9,2.7,3.4,3.9,4.4,4.7,4.7,4.7,4.5,4.3,4.1,3.8,-6.7,-5.3,-3.8,-3.4,-2.8,-2.4,-1.9,-1.3,-0.8,-0.5,-0.3,0,0.4,0.9,1.5,2.1,2.8,3.4,3.8,4.1,4.1,3.9,3.7,3.5,3.2,-7.1,-6.1,-4,-3.6,-3.2,-2.9,-2.5,-2,-1.6,-1.4,-1.1,-0.9,-0.6,-0.2,0.3,1,1.6,2.3,2.9,3.3,3.5,3.4,3.2,3,2.8,-7.5,-7.4,-5.6,-4.3,-3.7,-3.4,-3.1,-2.8,-2.4,-2.3,-2.1,-1.8,-1.6,-1.2,-0.7,0,0.6,1.3,1.9,2.4,2.8,2.8,2.7,2.5,2.3,-7.6,-8.1,-7,-5.3,-4.2,-4,-3.7,-3.5,-3.2,-3.1,-3,-2.8,-2.4,-2.1,-1.7,-1.1,-0.4,0.3,0.9,1.5,1.9,2.1,2.1,1.9,1.8,-7.7,-8.1,-7.5,-6.1,-4.9,-4.8,-4.4,-4.2,-4,-3.9,-3.9,-3.7,-3.3,-3,-2.6,-2,-1.4,-0.7,0,0.6,1.1,1.3,1.4,1.3,1.3,-7.9,-8,-7.8,-6.8,-5.6,-5.6,-5.2,-4.9,-4.7,-4.6,-4.7,-4.6,-4.1,-3.8,-3.4,-2.9,-2.3,-1.6,-0.9,-0.2,0.2,0.5,0.7,0.6,0.7,-8.1,-8.4,-8.7,-7.9,-6.4,-6.1,-5.7,-5.3,-5,-5.1,-5.3,-5.2,-4.9,-4.6,-4.2,-3.8,-3.2,-2.4,-1.7,-1,-0.4,-0.1,0,-0.1,-0.1,-8.4,-8.5,-9,-9,-7.3,-6.9,-6.6,-6.2,-5.7,-5.1,-5.7,-5.8,-5.6,-5.3,-4.9,-4.5,-3.8,-3,-2.3,-1.5,-0.9,-0.6,-0.7,-0.8,-0.8,-8.9,-8.8,-9.7,-9.2,-8.4,-8.2,-8.1,-7.7,-7.2,-6.6,-6.4,-6.2,-6,-5.7,-5.4,-4.9,-4.2,-3.5,-2.7,-2.6,-2.8,-3.5,-2.4,-1.5,-1.6,-9.5,-9.1,-10,-9.4,-9,-9,-9.2,-9.4,-9,-8.4,-7.4,-6.5,-6.4,-6.2,-6.2,-6,-5.8,-5.8,-5.7,-6.9,-7.2,-7.5,-4.8,-2.1,-2.3,-10.1,-9.5,-9.8,-9.2,-8.5,-8.6,-10.8,-11.1,-10.7,-10.2,-9.3,-8.7,-8.4,-8.1,-8.3,-8,-7.8,-7.9,-7.5,-7.9,-8.1,-8.8,-6.8,-2.6,-2.9,-10.6,-10,-8.1,-9,-8.5,-8.3,-12.1,-12.2,-12.1,-11.8,-11.1,-10.5,-10.3,-9.9,-9.9,-9.7,-9.3,-9.4,-8.7,-8.7,-9.3,-10,-8.8,-4.9,-3.8,6.3,10.3,3.3,-9.5,-8.9,-8.3,-12,-12.9,-12.9,-12.8,-12.1,-11.4,-11.5,-11.4,-11.2,-10.7,-10.2,-10.1,-9.6,-9.6,-10.1,-11,-11.9,-12.2,-6.1]
  }
};

const design = {
  bury: 3,
  tone: { wall: '8d7f6a', wall2: 'a89a86', trim: 'a39986', roof: '5d625f', base: '83775f', glass: '2f3336', door: '8a6748' },
  mat: { wall: 'stone_drywall', wall2: 'stone_ashlar', trim: 'stone_ashlar', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-29,-73],[-29,-88],[-43,-107],[-56,-88],[-50,-72],[-45,-64],[-29,-64]] },
      y: -3,
      h: 8.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[1,-73],[1,-64],[20,-64],[37,-60],[42,-72],[41,-82],[49,-114],[27,-99],[17,-86],[15,-73]] },
      y: -3,
      h: 8.719999999999999,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[37,-60],[44,-54],[60,-41],[68,-28],[79,-29],[101,-39],[89,-56],[66,-54],[42,-72]] },
      y: -3,
      h: 8.84,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[68,-28],[78,62],[66,67],[72,80],[97,101],[102,75],[89,60],[79,-29]] },
      y: -3,
      h: 8.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[78,62],[66,67],[58,63],[45,64],[37,50],[37,42],[44,42],[50,55],[76,54]] },
      y: -3,
      h: 8.719999999999999,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[37,50],[37,42],[-6,46],[-6,55]] },
      y: -3,
      h: 8.84,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[-6,55],[-6,46],[-14,44],[-34,47],[-46,38],[-53,47],[-41,82],[-3,74]] },
      y: -3,
      h: 8.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[-46,38],[-69,19],[-79,25],[-53,47]] },
      y: -3,
      h: 8.719999999999999,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[-69,19],[-67,-12],[-78,-13],[-79,25]] },
      y: -3,
      h: 8.84,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: {
        ring: [[-67,-12],[-76,-24],[-103,-22],[-113,-14],[-126,-40],[-113,-52],[-104,-40],[-96,-34],[-78,-32],[-68,-28],[-60,-14]]
      },
      y: -3,
      h: 8.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[-104,-40],[-56,-73],[-50,-72],[-45,-64],[-98,-28]] },
      y: -3,
      h: 8.719999999999999,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9d917b',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[-29,-73],[-17.6,-73],[-17.6,-64],[-29,-64]] },
      y: -3,
      h: 8.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { ring: [[-10.4,-73],[1,-73],[1,-64],[-10.4,-64]] },
      y: -3,
      h: 8.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', slot: 'wall', color: '76804f' }
    },
    {
      of: { rect: [-14,-68.6,7.6,9.8,0] },
      h: 7.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      quoins: 'b3a792',
      cornice: 'classical',
      corniceScale: 0.9,
      corniceColor: 'a99c86',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.45, verge: 'board', color: '7f8078' }
    },
    {
      of: 'plan',
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      color: '9b8f7c',
      roof: { type: 'flat', parapet: 7.5, thick: 0.8, copingOut: 0, coping: '9b8f7c' }
    },
    {
      of: 'plan:1',
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      color: '978b78',
      roof: { type: 'flat', parapet: 6.7, thick: 0.8, copingOut: 0, coping: '978b78' }
    },
    { of: 'plan:2', h: 4.6, floors: 1, face: 'slits', roof: { type: 'hip', pitch: 34 } },
    { of: 'plan:3', h: 3.4, floors: 1, face: 'cottage', roof: { type: 'gable', pitch: 32 } },
    { of: 'plan:4', h: 3.2, floors: 1, face: 'cottage', roof: { type: 'gable', pitch: 32 } }
  ],
  parts: [
    { t: 'door', mass: 13, edge: 2, w: 3, h: 4.9, head: 'round', lights: [1,1], color: '8a6748' },
    { t: 'wall', path: [[-14,-73.7],[-14,-90]], thick: 3.4, h: 0.6, slot: 'trim', color: '927e6a' },
    {
      t: 'rods',
      color: '8d7358',
      lines: [
        [[-15.620000000000001,1.75,-74],[-15.620000000000001,2.15,-79.2],0.09],
        [[-15.620000000000001,0,-74],[-15.620000000000001,1.75,-74],0.09],
        [[-15.620000000000001,0.75,-74],[-15.620000000000001,2.1,-79.2],0.06],
        [[-15.620000000000001,1.7,-74],[-15.620000000000001,1.05,-79.2],0.06],
        [[-15.620000000000001,1.75,-79.2],[-15.620000000000001,2.15,-84.4],0.09],
        [[-15.620000000000001,0,-79.2],[-15.620000000000001,1.75,-79.2],0.09],
        [[-15.620000000000001,0.75,-79.2],[-15.620000000000001,2.1,-84.4],0.06],
        [[-15.620000000000001,1.7,-79.2],[-15.620000000000001,1.05,-84.4],0.06],
        [[-15.620000000000001,1.75,-84.4],[-15.620000000000001,2.15,-89.60000000000001],0.09],
        [[-15.620000000000001,0,-84.4],[-15.620000000000001,1.75,-84.4],0.09],
        [[-15.620000000000001,0.75,-84.4],[-15.620000000000001,2.1,-89.60000000000001],0.06],
        [[-15.620000000000001,1.7,-84.4],[-15.620000000000001,1.05,-89.60000000000001],0.06],
        [[-15.620000000000001,0,-89.6],[-15.620000000000001,1.75,-89.6],0.09],
        [[-12.379999999999999,1.75,-74],[-12.379999999999999,2.15,-79.2],0.09],
        [[-12.379999999999999,0,-74],[-12.379999999999999,1.75,-74],0.09],
        [[-12.379999999999999,0.75,-74],[-12.379999999999999,2.1,-79.2],0.06],
        [[-12.379999999999999,1.7,-74],[-12.379999999999999,1.05,-79.2],0.06],
        [[-12.379999999999999,1.75,-79.2],[-12.379999999999999,2.15,-84.4],0.09],
        [[-12.379999999999999,0,-79.2],[-12.379999999999999,1.75,-79.2],0.09],
        [[-12.379999999999999,0.75,-79.2],[-12.379999999999999,2.1,-84.4],0.06],
        [[-12.379999999999999,1.7,-79.2],[-12.379999999999999,1.05,-84.4],0.06],
        [[-12.379999999999999,1.75,-84.4],[-12.379999999999999,2.15,-89.60000000000001],0.09],
        [[-12.379999999999999,0,-84.4],[-12.379999999999999,1.75,-84.4],0.09],
        [[-12.379999999999999,0.75,-84.4],[-12.379999999999999,2.1,-89.60000000000001],0.06],
        [[-12.379999999999999,1.7,-84.4],[-12.379999999999999,1.05,-89.60000000000001],0.06],
        [[-12.379999999999999,0,-89.6],[-12.379999999999999,1.75,-89.6],0.09]
      ]
    },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.07142857142857142,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.21428571428571427,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.35714285714285715,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    { t: 'window', mass: 14, edge: 0, u: 0.5, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.6428571428571429,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.7857142857142857,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.9285714285714286,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    { t: 'window', mass: 14, edge: 7, u: 0.0625, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.1875, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.3125, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.4375, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.5625, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.6875, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.8125, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 14, edge: 7, u: 0.9375, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    {
      t: 'window',
      mass: 14,
      edge: 5,
      u: 0.07142857142857142,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 5,
      u: 0.21428571428571427,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 5,
      u: 0.35714285714285715,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    { t: 'window', mass: 14, edge: 5, u: 0.5, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    {
      t: 'window',
      mass: 14,
      edge: 5,
      u: 0.6428571428571429,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 5,
      u: 0.7857142857142857,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 14,
      edge: 5,
      u: 0.9285714285714286,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    { t: 'window', mass: 15, edge: 3, u: 0.0625, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.1875, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.3125, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.4375, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.5625, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.6875, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.8125, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 3, u: 0.9375, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.0625, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.1875, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.3125, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.4375, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.5625, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.6875, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.8125, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    { t: 'window', mass: 15, edge: 6, u: 0.9375, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    {
      t: 'window',
      mass: 15,
      edge: 1,
      u: 0.08333333333333333,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    { t: 'window', mass: 15, edge: 1, u: 0.25, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    {
      t: 'window',
      mass: 15,
      edge: 1,
      u: 0.4166666666666667,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 15,
      edge: 1,
      u: 0.5833333333333334,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    },
    { t: 'window', mass: 15, edge: 1, u: 0.75, y: 1.6, w: 1.2, h: 2.1, head: 'flat', trim: 'a89a86', lights: [1,1] },
    {
      t: 'window',
      mass: 15,
      edge: 1,
      u: 0.9166666666666666,
      y: 1.6,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      trim: 'a89a86',
      lights: [1,1]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
