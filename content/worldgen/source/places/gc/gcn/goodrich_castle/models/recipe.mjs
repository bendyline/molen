// Goodrich Castle: Ruined red sandstone castle above the River Wye: round corner towers that rise from square bases with pyramid spurs, a pale grey Norman keep inside the south wall, a chapel tower and gatehouse at the north-east corner, and a causeway to a half-round barbican. Heights are estimates from photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'goodrich_castle',
  title: 'Goodrich Castle',
  anchor: [-2.6158002,51.8767948],
  heading: -0.176176,
  description: 'Ruined red sandstone castle above the River Wye: round corner towers that rise from square bases with pyramid spurs, a pale grey Norman keep inside the south wall, a chapel tower and gatehouse at the north-east corner, and a causeway to a half-round barbican. Heights are estimates from photographs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[56.4,-17.63],[57.57,-21.57],[56.63,-26.84],[54.21,-29.96],[50.12,-31.86],[44.91,-31.68],[40.13,-28.03],[38.29,-24.7],[39.62,-14.08],[44.4,-11.37],[50.31,-11.86]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  bury: 5,
  tone: { wall: 'a07b6b', wall2: 'b0a99c', base: '8f6c5e', trim: 'a58576', roof: 'c9b69a', roof2: 'c9b69a', glass: '2e2826' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_limestone', base: 'stone_sandstone', roof: 'gravel' },
  masses: [
    { of: 'plan', h: 2.7, floors: 1, face: 'blank', slot: 'base', base: false, cornice: 'none', roof: { type: 'flat' } },
    {
      of: { rect: [33,-21,15,4.4,0] },
      h: 2.5,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, coping: '9b7565' }
    },
    {
      of: { rect: [8.4,15.4,5.6,8.2,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-3.2,11.3],[5.4,11.3],[5.4,19.2],[-3.2,19.2],[-3.2,11.3]],
      thick: 1.7,
      h: 19.4,
      ragged: 0.07,
      step: 2.2,
      holes: [
        { edge: 0, w: 1, h: 2, sill: 12.6, n: 2, bay: 3.2, head: 'round' },
        { edge: 1, w: 1, h: 2, sill: 12.6, n: 1, bay: 3.2, head: 'round' },
        { edge: 2, w: 1, h: 2, sill: 12.6, n: 2, bay: 3.2, head: 'round' },
        { edge: 3, w: 1, h: 2, sill: 12.6, n: 1, bay: 3.2, head: 'round' }
      ]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a29b8d',
      at: [[-3.9,0,10.6,1.9,17.4,1.9,0],[6.1,0,10.6,1.9,18.1,1.9,0],[6.1,0,19.9,1.9,18.8,1.9,0],[-3.9,0,19.9,1.9,17.4,1.9,0]]
    },
    {
      t: 'wall',
      path: [[22.579,23.182],[20.896,26.096],[17.982,27.779],[14.618,27.779],[11.704,26.096],[10.021,23.182],[10.021,19.818],[11.704,16.904],[14.618,15.221],[17.982,15.221],[20.896,16.904],[22.579,19.818],[22.579,23.182],[20.896,26.096]],
      thick: 2.2,
      h: 16.6,
      ragged: 0.12,
      step: 1.5,
      holes: [
        { edge: 1, w: 0.7, h: 2.2, sill: 8, head: 'flat' },
        { edge: 3, w: 0.7, h: 2.2, sill: 6, head: 'flat' },
        { edge: 5, w: 0.7, h: 2.2, sill: 9, head: 'flat' },
        { edge: 11, w: 0.7, h: 2.2, sill: 7, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-13.984,22.998],[-15.382,25.418],[-17.802,26.816],[-20.598,26.816],[-23.018,25.418],[-24.416,22.998],[-24.416,20.202],[-23.018,17.782],[-20.598,16.384],[-17.802,16.384],[-15.382,17.782],[-13.984,20.202],[-13.984,22.998],[-15.382,25.418]],
      thick: 2.1,
      h: 15.6,
      ragged: 0.14,
      step: 1.5,
      holes: [
        { edge: 2, w: 0.7, h: 2.2, sill: 8, head: 'flat' },
        { edge: 4, w: 0.7, h: 2.2, sill: 6, head: 'flat' },
        { edge: 6, w: 0.7, h: 2.2, sill: 9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-15.764,-21.158],[-17.006,-19.006],[-19.158,-17.764],[-21.642,-17.764],[-23.794,-19.006],[-25.036,-21.158],[-25.036,-23.642],[-23.794,-25.794],[-21.642,-27.036],[-19.158,-27.036],[-17.006,-25.794],[-15.764,-23.642],[-15.764,-21.158],[-17.006,-19.006]],
      thick: 2,
      h: 8.4,
      ragged: 0.4,
      step: 2.4,
      holes: [{"edge":7,"w":0.8,"h":2,"sill":3.4}]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '9a7566',
      faces: [
        [[24.33,-4,21.661],[24.33,-4,29.53],[21.556,10.6,26.756]],
        [[24.33,-4,29.53],[16.461,-4,29.53],[21.556,10.6,26.756]],
        [[8.27,-4,21.661],[8.27,-4,29.53],[11.044,10.6,26.756]],
        [[8.27,-4,29.53],[16.139,-4,29.53],[11.044,10.6,26.756]],
        [[24.33,-4,21.339],[24.33,-4,13.47],[21.556,10.6,16.244]],
        [[24.33,-4,13.47],[16.461,-4,13.47],[21.556,10.6,16.244]],
        [[-12.38,-4,21.736],[-12.38,-4,28.42],[-14.736,9.4,26.064]],
        [[-12.38,-4,28.42],[-19.064,-4,28.42],[-14.736,9.4,26.064]],
        [[-26.02,-4,21.736],[-26.02,-4,28.42],[-23.664,9.4,26.064]],
        [[-26.02,-4,28.42],[-19.336,-4,28.42],[-23.664,9.4,26.064]],
        [[-26.02,-4,21.464],[-26.02,-4,14.78],[-23.664,9.4,17.136]],
        [[-26.02,-4,14.78],[-19.336,-4,14.78],[-23.664,9.4,17.136]],
        [[-26.56,-4,-22.277],[-26.56,-4,-16.24],[-24.432,5,-18.368]],
        [[-26.56,-4,-16.24],[-20.523,-4,-16.24],[-24.432,5,-18.368]],
        [[-26.56,-4,-22.523],[-26.56,-4,-28.56],[-24.432,5,-26.432]],
        [[-26.56,-4,-28.56],[-20.523,-4,-28.56],[-24.432,5,-26.432]],
        [[-14.24,-4,-22.523],[-14.24,-4,-28.56],[-16.368,5,-26.432]],
        [[-14.24,-4,-28.56],[-20.277,-4,-28.56],[-16.368,5,-26.432]]
      ]
    },
    { t: 'wall', path: [[-13.6,18.8],[-4,18.8]], thick: 2.1, h: [8,9.4], ragged: 0.3, step: 2.2 },
    { t: 'wall', path: [[5,18.8],[10.4,18.8]], thick: 2.1, h: [11.4,13], ragged: 0.3, step: 2 },
    {
      t: 'wall',
      path: [[20.2,15.4],[20.2,-8.4]],
      thick: 2.2,
      h: [12.6,9.6],
      ragged: 0.24,
      step: 2.2,
      holes: [
        { w: 1.1, h: 2.3, sill: 5.6, at: 5.2, n: 2, bay: 1.7, head: 'round' },
        { w: 0.8, h: 2, sill: 6, at: 14, n: 2, bay: 5, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-19.6,15.4],[-19.6,-17]],
      thick: 2,
      h: [9.4,10],
      ragged: 0.28,
      step: 2.4,
      holes: [{"w":1.5,"h":4.6,"sill":3.6,"n":4,"bay":6.2,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-15,-23.8],[9,-23.8]],
      thick: 2,
      h: [11,7],
      ragged: 0.42,
      step: 2.4,
      holes: [{"w":1.3,"h":2.6,"sill":3,"n":3,"bay":6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-11.6,-22.8],[-11.6,-12.6],[-18.4,-12.6]],
      thick: 1.5,
      h: [15,13.4,9],
      ragged: 0.3,
      step: 2,
      holes: [{"edge":0,"w":4.2,"h":8.2,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-11.4,-11],[-11.2,13.4]],
      thick: 1.2,
      h: [6.4,3.4],
      ragged: 0.5,
      step: 2.4,
      holes: [{"w":1.6,"h":3,"sill":0,"n":2,"bay":12}]
    },
    { t: 'wall', path: [[12.2,13.8],[12.2,-6.6]], thick: 1.2, h: [2.2,3], ragged: 0.5, step: 2.6 },
    {
      t: 'wall',
      path: [[10,-16.6],[20.4,-16.6],[23.8,-14.8],[23.8,-10.6],[20.4,-8.4],[10,-8.4],[10,-16.6]],
      thick: 1.8,
      h: 14,
      ragged: 0.16,
      step: 2,
      holes: [
        { edge: 2, w: 2, h: 4.2, sill: 6.2, head: 'pointed' },
        { edge: 5, w: 1.6, h: 3.4, sill: 4.4, head: 'pointed' },
        { edge: 4, w: 1.4, h: 3, sill: 5.6, n: 2, bay: 4, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[10,-17.6],[10,-23.8],[24.2,-23.8],[24.2,-17.6]],
      thick: 1.8,
      h: [11,11.6,13.6,13],
      ragged: 0.16,
      step: 2,
      holes: [{"edge":0,"w":2.8,"h":4,"sill":0,"head":"round"},{"edge":2,"w":2.8,"h":6.4,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[7.6,-8],[10.4,-8],[10.4,-5.2],[7.6,-5.2],[7.6,-8]],
      thick: 0.9,
      h: 14.6,
      ragged: 0.18,
      step: 1.6,
      holes: [{"edge":2,"w":0.7,"h":1.6,"sill":7}]
    },
    {
      t: 'wall',
      slot: 'base',
      y: 2.4,
      path: [[55.8,-17.9],[56.9,-21.6],[55.9,-26.5],[53.7,-29.4],[49.9,-31.1],[45.1,-30.9],[40.8,-27.7],[39.2,-24.5]],
      thick: 1.5,
      h: 1.9,
      ragged: 0.5,
      step: 2.2
    },
    {
      t: 'wall',
      slot: 'base',
      y: 2.4,
      path: [[39.6,-18],[40.4,-14.3],[44.7,-12.2],[50,-12.7],[55.6,-17.4]],
      thick: 1.5,
      h: 1.7,
      ragged: 0.55,
      step: 2.2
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
