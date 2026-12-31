// Arnsberg Castle: The palace ruin on the Schlossberg at Arnsberg: a long wall of gray-brown rubble round the hilltop, at the south end the high front wall between two tower stumps, on the west side the paved way through a round arch, a pointed gate and the passage under the narrow Westturm, a wall with blind arches beside it, and at the north end the statue of Jungfer Gertrud with her lion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arnsberg_castle',
  title: 'Arnsberg Castle',
  anchor: [8.06193179,51.40170339],
  heading: 72.89727103,
  description: 'The palace ruin on the Schlossberg at Arnsberg: a long wall of gray-brown rubble round the hilltop, at the south end the high front wall between two tower stumps, on the west side the paved way through a round arch, a pointed gate and the passage under the narrow Westturm, a wall with blind arches beside it, and at the north end the statue of Jungfer Gertrud with her lion.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -81,
    z: -41.5,
    step: 7,
    nx: 25,
    h: [-13.3,-13.4,-13.5,-13.5,-13.1,-12.7,-12.1,-11.5,-10.8,-10.1,-9.5,-8.9,-8.4,-8,-7.7,-7.5,-7.3,-7.1,-7,-7,-6.9,-6.9,-6.9,-6.9,-7,-11.7,-11.8,-11.9,-11.9,-11.5,-11.2,-10.6,-9.9,-9.3,-8.6,-7.9,-7.3,-6.7,-6.3,-6,-5.8,-5.6,-5.5,-5.4,-5.4,-5.5,-5.5,-5.6,-5.7,-5.8,-10,-10.2,-10.2,-10.1,-9.8,-9.4,-9,-8.3,-7.7,-7,-6.3,-5.7,-5.1,-4.7,-4.4,-4.2,-4,-3.9,-4,-4,-4.1,-4.2,-4.4,-4.5,-4.6,-8.4,-8.5,-8.5,-8.5,-8.3,-7.9,-7.4,-6.7,-6.1,-5.4,-4.8,-4.1,-3.6,-3.1,-2.9,-2.7,-2.6,-2.5,-2.6,-2.7,-2.8,-3,-3.2,-3.4,-3.6,-7.1,-7.1,-7.1,-7,-6.8,-6.4,-5.9,-5.3,-4.6,-4,-3.3,-2.7,-2.2,-1.8,-1.5,-1.3,-1.1,-1.2,-1.3,-1.4,-1.6,-1.8,-2.1,-2.4,-2.8,-5.9,-5.8,-5.8,-5.6,-5.4,-5,-4.5,-3.9,-3.3,-2.6,-2,-1.4,-0.9,-0.5,-0.2,-0.1,0.1,-0.1,-0.1,-0.2,-0.5,-0.9,-1.2,-1.5,-2,-4.9,-4.8,-4.7,-4.5,-4.1,-3.7,-3.2,-2.7,-2,-1.4,-0.8,-0.2,0.3,0.6,0.8,1,1,0.9,0.7,0.5,0.2,-0.1,-0.4,-0.8,-1.4,-4.1,-3.9,-3.7,-3.5,-3.1,-2.7,-2.1,-1.5,-0.8,-0.3,0.3,0.8,1.3,1.5,1.8,1.8,1.8,1.6,1.4,1.2,0.8,0.5,0,-0.4,-0.9,-3.4,-3.2,-3,-2.6,-2.2,-1.7,-1.1,-0.6,0,0.6,1.1,1.7,2.1,2.3,2.4,2.4,2.3,2.2,1.9,1.6,1.2,0.8,0.4,-0.1,-0.6,-2.9,-2.7,-2.3,-1.9,-1.4,-1,-0.5,0.1,0.7,1.3,1.8,2.2,2.5,2.8,2.8,2.8,2.6,2.4,2.1,1.8,1.4,0.9,0.4,-0.1,-0.6,-2.6,-2.2,-1.9,-1.4,-0.9,-0.5,0.1,0.6,1.1,1.7,2.1,2.5,2.8,3,2.9,2.8,2.7,2.4,2.2,1.8,1.3,0.8,0.3,-0.2,-0.7,-2.4,-2,-1.6,-1.1,-0.6,-0.2,0.3,0.8,1.3,1.8,2.2,2.5,2.7,2.8,2.8,2.7,2.5,2.2,1.8,1.5,1,0.5,0,-0.5,-1.2,-2.4,-1.9,-1.5,-1,-0.6,-0.2,0.3,0.8,1.2,1.5,1.9,2.1,2.3,2.4,2.3,2.1,1.9,1.6,1.3,1,0.4,-0.1,-0.7,-1.2,-1.8]
  }
};

const design = {
  front: 0,
  bury: 2,
  tone: { wall: '827a6e', trim: '8f8576', base: '665f55', glass: '14100c' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    { of: { rect: [39.6,29,40,40,0] }, h: 1, hidden: true, floors: 1, face: 'blank', base: false, cornice: 'none' },
    { of: { rect: [-69,-3.6,4.4,4.4,0] }, h: 1, hidden: true, floors: 1, face: 'blank', base: false, cornice: 'none' }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-68,9],[-76,-8],[-72,-17],[-55,-21.5],[-25,-29.5],[0,-33.5],[2,-36],[24,-36]],
      h: [1.6,2.6,3.6,4.4,4.2,4.4,4.8,5],
      thick: 1.8,
      ragged: 0.12,
      step: 2,
      color: '827a6e'
    },
    {
      t: 'wall',
      path: [[-53.5,30],[-42,35.5],[-24,36.5],[-6,35],[12,31.4]],
      h: [2.6,3.4,3.6,3.4,3.6],
      thick: 1.8,
      ragged: 0.12,
      step: 2,
      color: '827a6e'
    },
    {
      t: 'wall',
      path: [[-68.21212121212122,-18.735353535353536],[-68.56212121212121,-20.535353535353536]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-60.63636363636364,-20.806060606060605],[-60.98636363636364,-22.606060606060606]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-53.06060606060606,-22.876767676767674],[-53.410606060606064,-24.676767676767675]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-45.484848484848484,-24.947474747474747],[-45.834848484848486,-26.747474747474747]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-38.778409090909086,-26.544318181818184],[-39.12840909090909,-28.344318181818185]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-32.8125,-27.7375],[-33.1625,-29.5375]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-26.846590909090907,-28.93068181818182],[-27.196590909090908,-30.73068181818182]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-20.88068181818182,-30.123863636363637],[-21.23068181818182,-31.923863636363638]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-14.914772727272727,-31.317045454545458],[-15.264772727272726,-33.117045454545455]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-8.948863636363633,-32.51022727272727],[-9.298863636363633,-34.310227272727275]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[-2.9829545454545396,-33.70340909090909],[-3.3329545454545397,-35.503409090909095]],
      h: [3.4,2.2],
      thick: 1.3,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      near: 2
    },
    {
      t: 'wall',
      path: [[71.6,-12.6],[67.6,5],[63.2,22]],
      h: [6.6,6.8,6.4],
      thick: 2.6,
      ragged: 0.05,
      step: 2,
      color: '827a6e',
      holes: [{"edge":0,"n":2,"bay":7,"w":1.3,"h":2,"sill":2.2,"head":"flat"}]
    },
    {
      t: 'ivy',
      path: [[71.75,-6.1],[72.45,-9.1]],
      w: 3.2,
      h: 6.6,
      y: 0,
      thick: 0.35,
      lean: 0.1,
      color: '56693a',
      seed: 4,
      near: 1
    },
    {
      t: 'ivy',
      path: [[72.75,-10.4],[73.35,-13]],
      w: 3,
      h: 6.8,
      y: 0,
      thick: 0.5,
      color: '56693a',
      seed: 9,
      near: 1,
      over: true
    },
    {
      t: 'wall',
      path: [[60.647,-16.199],[73.649,-12.957]],
      h: [7.2,6.6000000000000005],
      thick: 2,
      ragged: 0.12,
      step: 2,
      color: '827a6e',
      holes: [{"edge":0,"w":1.4,"h":2,"sill":2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[73.649,-12.957],[76.553,-24.601]],
      h: [6.6000000000000005,5.800000000000001],
      thick: 2,
      ragged: 0.12,
      step: 2,
      color: '827a6e'
    },
    {
      t: 'wall',
      path: [[76.553,-24.601],[63.551,-27.843]],
      h: [5.800000000000001,6.8],
      thick: 2,
      ragged: 0.12,
      step: 2,
      color: '827a6e'
    },
    {
      t: 'wall',
      path: [[63.551,-27.843],[60.647,-16.199]],
      h: [6.8,7.2],
      thick: 2,
      ragged: 0.12,
      step: 2,
      color: '827a6e'
    },
    { t: 'wall', path: [[63,-26],[68,-27.4]], h: [9.2,8.8], thick: 3, ragged: 0.08, step: 2, color: '827a6e' },
    { t: 'ivy', path: [[75.123,-14.651],[77.058,-22.414]], w: 7, h: 4.8, thick: 0.4, color: '56693a', seed: 2, near: 1 },
    {
      t: 'gate',
      at: [62.9,28.9],
      deg: 97,
      w: 9.6,
      h: 6.6,
      thick: 2.2,
      arches: [{"w":4.2,"h":5,"head":"round"}],
      color: '827a6e',
      trim: '8f8576'
    },
    { t: 'wall', path: [[62.4,33.8],[51.4,32.8]], h: [6.4,6], thick: 1.8, ragged: 0.12, step: 2, color: '827a6e' },
    { t: 'wall', path: [[63.8,24],[52.8,23.4]], h: [6.4,6.2], thick: 2.2, ragged: 0.12, step: 2, color: '827a6e' },
    {
      t: 'gate',
      at: [51.6,28.1],
      deg: 97,
      w: 9.4,
      h: 6.4,
      thick: 1.8,
      arches: [{"w":2.9,"h":4.5,"head":"pointed"}],
      color: '8f8576',
      trim: '8f8576'
    },
    { t: 'box', at: [52.165,1.6,31.293], size: [1,1.4,0.14], color: '3a4a4c', deg: 97, slot: 'glass', near: 1 },
    { t: 'ivy', path: [[52.958,25.244],[53.153,23.656]], w: 1.8, h: 4.6, thick: 0.4, color: '56693a', seed: 5, near: 2 },
    { t: 'wall', path: [[50.6,32.6],[41,31.6]], h: [5.8,5], thick: 1.6, ragged: 0.12, step: 2, color: '827a6e' },
    { t: 'wall', path: [[52,23.2],[41.6,22.2]], h: [6,5.4], thick: 1.8, ragged: 0.12, step: 2, color: '827a6e' },
    {
      t: 'gate',
      at: [40.6,26.8],
      deg: 97,
      w: 5.2,
      h: 6.4,
      thick: 4.4,
      arches: [{"w":3,"h":5.4,"head":"pointed"}],
      color: '827a6e',
      trim: '665f55'
    },
    { t: 'box', at: [40.6,6.4,26.8], size: [5.2,5.4,4.4], color: '827a6e', deg: 97 },
    { t: 'box', at: [42.898,0,25.319], size: [1.5,11.95,1.1], color: '8f8576', deg: 97 },
    { t: 'box', at: [38.729,0,24.807], size: [1.5,11.95,1.1], color: '8f8576', deg: 97 },
    {
      t: 'boxes',
      color: '8f8576',
      at: [[42.535,11.8,27.038,5.2,0.35,0.5,97],[38.555,11.8,27.456,3.2,0.3,0.5,97]],
      near: 2
    },
    { t: 'box', at: [41.646,0,23.201], size: [2.4,6.2,3], color: '827a6e', deg: 97 },
    { t: 'boxes', color: 'c8c8c4', at: [[40.783,11.9,25.311,0.12,3.6,0.12,97]], near: 1 },
    { t: 'wall', path: [[38.4,22.4],[14,18.6]], h: [3.8,3.6], thick: 1.6, ragged: 0.04, step: 2, color: '827a6e' },
    { t: 'wall', path: [[37,30.6],[20,28.8]], h: [1.4,0.9], thick: 1.2, ragged: 0.35, step: 2, color: '827a6e' },
    {
      t: 'wall',
      path: [[18,28.6],[12,27.8],[12,31.4]],
      h: [2.6,2.5,2.4],
      thick: 2.4,
      ragged: 0.03,
      step: 2,
      color: '827a6e'
    },
    {
      t: 'boxes',
      color: '8f8576',
      near: 1,
      at: [[36.7,0,23.24722222222222,0.7,3.4,0.6,8.8],[34.1,0,22.841666666666665,0.7,3.4,0.6,8.8],[31.5,0,22.43611111111111,0.7,3.4,0.6,8.8],[28.9,0,22.030555555555555,0.7,3.4,0.6,8.8],[26.3,0,21.625,0.7,3.4,0.6,8.8],[23.7,0,21.219444444444445,0.7,3.4,0.6,8.8],[21.1,0,20.813888888888886,0.7,3.4,0.6,8.8],[18.5,0,20.40833333333333,0.7,3.4,0.6,8.8],[15.900000000000002,0,20.002777777777776,0.7,3.4,0.6,8.8]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      bars: false,
      color: '2a2622',
      near: 2,
      at: [[35.4,0.3,22.774444444444445,1.1,2,0.12,8.8],[32.8,0.3,22.36888888888889,1.1,2,0.12,8.8],[30.200000000000003,0.3,21.963333333333335,1.1,2,0.12,8.8],[27.6,0.3,21.557777777777776,1.1,2,0.12,8.8],[25,0.3,21.15222222222222,1.1,2,0.12,8.8],[22.400000000000002,0.3,20.746666666666666,1.1,2,0.12,8.8],[19.8,0.3,20.34111111111111,1.1,2,0.12,8.8],[17.200000000000003,0.3,19.935555555555556,1.1,2,0.12,8.8]]
    },
    {
      t: 'ivy',
      path: [[35.6,22.95],[38,23.3]],
      w: 2.4,
      h: 4.2,
      thick: 0.5,
      color: '56693a',
      seed: 7,
      over: true,
      near: 1
    },
    { t: 'wall', path: [[58.6,18.8],[66.2,-10.4]], h: [2.6,2], thick: 1.6, ragged: 0.3, step: 2, color: '827a6e' },
    {
      t: 'wall',
      path: [[41,21.6],[44.5,10],[51,-14.6]],
      h: [3.4,2.6,2.4],
      thick: 2.4,
      ragged: 0.25,
      step: 2,
      color: '827a6e'
    },
    { t: 'wall', path: [[50.5,16.6],[58.4,19]], h: [2.6,2.2], thick: 1.4, ragged: 0.3, step: 2, color: '827a6e' },
    { t: 'turned', at: [49.4,9.6], n: 12, color: '665f55', layers: [[0,2.5],[2.6,2.4],[2.62,1.7],[0.6,1.7]] },
    {
      t: 'wall',
      path: [[62,-26],[54,-28.4],[24,-36.6]],
      h: [6,5.2,4.6],
      thick: 1.8,
      ragged: 0.1,
      step: 2,
      color: '827a6e',
      holes: [{"edge":1,"n":5,"bay":5.2,"w":1.3,"h":1.9,"sill":1.5,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[51,-14.6],[22,-23.6],[24,-35.4]],
      h: [2,1.6,2.4],
      thick: 1.4,
      ragged: 0.3,
      step: 2,
      color: '827a6e'
    },
    {
      t: 'wall',
      path: [[39.5,-19],[42.2,-31]],
      h: [1.6,2.4],
      thick: 1.2,
      ragged: 0.3,
      step: 2,
      color: '827a6e',
      near: 1
    },
    { t: 'boxes', at: [[30,0,-4,0.3,22,0.3]], color: 'a9acab', near: 0 },
    { t: 'boxes', at: [[30,0,-4,1.6,0.8,1.6]], color: '665f55', near: 2 },
    { t: 'turned', at: [13,-23], color: '8d8476', n: 10, layers: [[0,1.8],[1.1,1.8],[1.12,1.3]] },
    { t: 'boxes', at: [[-69,-0.5,-3.6,2.9,1.3,1.5,90],[-69,0.78,-3.6,3.1,0.14,1.7,90]], color: '9d9584', near: 0 },
    {
      t: 'statue',
      at: [-69,-3],
      y: 0.92,
      deg: -90,
      h: 2.6,
      pedestal: [0,0],
      wear: 'toga',
      color: 'b5ac99',
      hair: 'bun',
      arms: ["down","chest"]
    },
    {
      t: 'statue',
      at: [-68.9,-4.25],
      y: 0.92,
      deg: -90,
      h: 1.25,
      kind: 'lion',
      pose: 'sit',
      pedestal: [0,0],
      color: 'b5ac99',
      near: 1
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
