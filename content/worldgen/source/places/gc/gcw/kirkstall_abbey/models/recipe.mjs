// Kirkstall Abbey: Ruins of Kirkstall Abbey, a Cistercian house of about 1152: the roofless church with its pointed nave arcades, the broken crossing tower that stands on one side to nearly full height, and the walls of the cloister ranges to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kirkstall_abbey',
  title: 'Kirkstall Abbey',
  anchor: [-1.60673608,53.82062085],
  heading: 109,
  description: 'Ruins of Kirkstall Abbey, a Cistercian house of about 1152: the roofless church with its pointed nave arcades, the broken crossing tower that stands on one side to nearly full height, and the walls of the cloister ranges to the south.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -70.1,
    z: -45.7,
    step: 6,
    nx: 18,
    h: [4.5,3.9,3.4,2.9,2.4,2.1,1.6,1.3,1,0.7,0.5,0.3,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,4.1,3.5,3,2.5,2.1,1.8,1.5,1.2,0.9,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.4,-0.6,-0.8,3.7,3.2,2.7,2.3,1.9,1.6,1.3,1.1,0.9,0.6,0.4,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.8,3.4,2.9,2.4,2,1.7,1.4,1.1,0.9,0.8,0.6,0.4,0.2,0.1,-0.1,-0.3,-0.5,-0.7,-0.8,3.1,2.6,2.2,1.8,1.5,1.2,1,0.8,0.7,0.5,0.4,0.2,0,-0.2,-0.3,-0.5,-0.7,-0.9,2.8,2.3,1.9,1.6,1.3,1.1,0.9,0.8,0.6,0.4,0.3,0.2,0,-0.2,-0.4,-0.5,-0.7,-0.9,2.5,2.1,1.7,1.4,1.2,0.9,0.8,0.7,0.5,0.4,0.3,0.1,0,-0.2,-0.4,-0.6,-0.7,-0.9,2.4,2,1.6,1.3,1.1,0.9,0.8,0.7,0.5,0.4,0.2,0.1,0,-0.2,-0.4,-0.6,-0.8,-0.9,2.2,1.8,1.5,1.2,1,0.8,0.7,0.6,0.5,0.4,0.3,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-1,2.1,1.7,1.4,1.2,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.1,-0.1,-0.3,-0.4,-0.6,-0.8,-0.9,2,1.7,1.4,1.2,1,0.8,0.7,0.5,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,2,1.7,1.4,1.2,1,0.8,0.7,0.6,0.4,0.3,0.2,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.8,2,1.7,1.4,1.2,1,0.8,0.7,0.6,0.5,0.3,0.2,0.2,0,-0.2,-0.3,-0.5,-0.6,-0.8,2,1.7,1.4,1.2,1,0.8,0.7,0.6,0.5,0.4,0.2,0.1,0,-0.2,-0.4,-0.5,-0.6,-0.8,2,1.7,1.4,1.2,1,0.9,0.7,0.6,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '8c7d66', trim: '94866f', roof: '6b6862', base: '7d705c', glass: '2c2b28', door: '4a3b2c' },
  mat: { wall: 'stone_ashlar', trim: 'stone_ashlar', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-64.9,-24.2],[-65.3,-29.8],[-52,-30.5],[-51.7,-24.9]] },
      h: 6.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.2, w: 1.1, h: 0.5 },
      roof: { type: 'shed', down: -93, pitch: 20 }
    },
    {
      of: { ring: [[-40.2,-25.4],[-40.4,-32.1],[-27.4,-32.8],[-27,-26.2]] },
      h: 6.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.2, w: 1.1, h: 0.5 },
      roof: { type: 'shed', down: -93, pitch: 20 }
    },
    {
      of: { ring: [[-22.4,-27],[-22.9,-37.8],[-10.8,-38.5],[-10.2,-28.1],[-10.2,-27.6]] },
      h: 6.2,
      floors: 1,
      face: { style: 'romanesque', bay: 5.6, w: 1.6, h: 0.56 },
      roof: { type: 'hip', pitch: 12 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-47.6,30.6],[-50.2,-15]],
      h: 9,
      thick: 1.8,
      ragged: 0.01,
      step: 6,
      holes: [{"n":8,"bay":5.55,"w":4,"h":7.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-47.6,30.6],[-50.2,-15]],
      y: 9,
      h: 5.8,
      thick: 1.6,
      ragged: 0.22,
      step: 6,
      holes: [{"n":8,"bay":5.55,"w":1.5,"h":2.8,"sill":1.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-36.9,29.9],[-39.4,-15.6]],
      h: 9,
      thick: 1.8,
      ragged: 0.01,
      step: 6,
      holes: [{"n":8,"bay":5.55,"w":4,"h":7.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-36.9,29.9],[-39.4,-15.6]],
      y: 9,
      h: 5.8,
      thick: 1.6,
      ragged: 0.22,
      step: 6,
      holes: [{"n":8,"bay":5.55,"w":1.5,"h":2.8,"sill":1.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-54.4,32],[-56.9,-15]],
      h: 8,
      thick: 1.3,
      ragged: 0.16,
      step: 6,
      holes: [{"n":3,"bay":14,"w":1.5,"h":3,"sill":3,"head":"round"}]
    },
    { t: 'wall', path: [[-30.3,30.8],[-32.6,-15.2]], h: 7.6, thick: 1.3, ragged: 0.16, step: 6 },
    {
      t: 'wall',
      path: [[-54.6,32.2],[-48.4,31.8]],
      h: [9,11],
      thick: 1.6,
      ragged: 0.1,
      holes: [{"w":1.3,"h":3,"sill":3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-48.4,31.8],[-42.2,31.4],[-36,31]],
      h: [16,19.4,16],
      thick: 2,
      ragged: 0.08,
      step: 1.4,
      holes: [
        { edge: 0, at: 6.2, w: 0.1, h: 0.1 },
        { edge: 0, at: 4, w: 1.8, h: 5, sill: 8.4, head: 'round' },
        { edge: 1, at: 2.2, w: 1.8, h: 5, sill: 8.4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-36,31],[-29.8,30.6]],
      h: [11,9],
      thick: 1.6,
      ragged: 0.1,
      holes: [{"w":1.3,"h":3,"sill":3,"head":"round"}]
    },
    {
      t: 'gate',
      at: [-42.2,32.6],
      deg: -3.7,
      w: 6,
      h: 6.6,
      thick: 1.6,
      arches: [{"w":2.8,"h":4.8}],
      cornice: 'none',
      roof: { type: 'gable', dir: 86, rise: 2.4, slot: 'trim', color: '94866f', over: 0.1 }
    },
    {
      t: 'tower',
      at: [-48.8,31.9],
      w: 2.2,
      h: 19,
      stages: 3,
      belfry: false,
      top: 'pyramid',
      topH: 3,
      topSlot: 'trim',
      topColor: '94866f',
      finial: false,
      cornice: 'simple',
      deg: -3.7,
      face: 'blank'
    },
    {
      t: 'tower',
      at: [-35.7,31],
      w: 2.2,
      h: 19,
      stages: 3,
      belfry: false,
      top: 'pyramid',
      topH: 3,
      topSlot: 'trim',
      topColor: '94866f',
      finial: false,
      cornice: 'simple',
      deg: -3.7,
      face: 'blank'
    },
    {
      t: 'wall',
      path: [[-50,-15.4],[-64.1,-14.8],[-64.9,-24.6],[-51.4,-25.2]],
      h: 14.4,
      thick: 1.6,
      ragged: 0.14,
      holes: [
        { edge: 0, n: 2, bay: 5, w: 1.4, h: 3.4, sill: 9.2, head: 'round' },
        { edge: 1, n: 3, bay: 2.8, w: 1.4, h: 4.4, sill: 8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-39.6,-16],[-27,-16.7],[-27.6,-26.6],[-40.2,-25.9]],
      h: 14.4,
      thick: 1.6,
      ragged: 0.14,
      holes: [
        { edge: 0, n: 2, bay: 4.6, w: 1.4, h: 3.4, sill: 9.2, head: 'round' },
        { edge: 1, n: 2, bay: 3.6, w: 1.6, h: 4, sill: 8.6, head: 'round' }
      ]
    },
    {
      t: 'tower',
      near: 1,
      at: [-64.3,-14.9],
      w: 1.8,
      h: 15,
      stages: 1,
      belfry: false,
      face: 'blank',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'trim',
      topColor: '94866f',
      finial: false,
      cornice: 'none',
      deg: -3.4
    },
    {
      t: 'tower',
      near: 1,
      at: [-65,-24.8],
      w: 1.8,
      h: 15,
      stages: 1,
      belfry: false,
      face: 'blank',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'trim',
      topColor: '94866f',
      finial: false,
      cornice: 'none',
      deg: -3.4
    },
    {
      t: 'tower',
      near: 1,
      at: [-26.8,-16.6],
      w: 1.8,
      h: 15,
      stages: 1,
      belfry: false,
      face: 'blank',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'trim',
      topColor: '94866f',
      finial: false,
      cornice: 'none',
      deg: -3.4
    },
    {
      t: 'tower',
      near: 1,
      at: [-27.4,-26.7],
      w: 1.8,
      h: 15,
      stages: 1,
      belfry: false,
      face: 'blank',
      top: 'pyramid',
      topH: 3.2,
      topSlot: 'trim',
      topColor: '94866f',
      finial: false,
      cornice: 'none',
      deg: -3.4
    },
    {
      t: 'wall',
      path: [[-51.9,-27],[-52.4,-40.3],[-40.8,-40.9],[-40.2,-27.4]],
      h: 14.6,
      thick: 1.6,
      ragged: 0.08,
      holes: [
        { edge: 0, n: 2, bay: 4.6, w: 1.4, h: 3.4, sill: 9.6, head: 'round' },
        { edge: 1, w: 5.4, h: 8.4, sill: 4, head: 'round' },
        { edge: 2, n: 2, bay: 4.6, w: 1.4, h: 3.4, sill: 9.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      closed: true,
      path: [[-38.6,-14.6],[-39.2,-26.9],[-51.9,-26.2],[-51.3,-13.9]],
      h: 15.6,
      thick: 1.9,
      ragged: 0.01,
      step: 7,
      holes: [
        { edge: 0, w: 7, h: 12.6, head: 'round' },
        { edge: 1, w: 7, h: 12.6, head: 'round' },
        { edge: 2, w: 7, h: 12.6, head: 'round' },
        { edge: 3, w: 7, h: 12.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-39.5,-15.6],[-40.1,-26],[-51,-25.4]],
      y: 15.6,
      h: [15.6,15.6,12],
      thick: 1.8,
      ragged: 0.06,
      step: 1.8,
      holes: [
        { edge: 0, w: 4, h: 7.4, sill: 5.6, head: 'round' },
        { edge: 1, at: 5.4, w: 4, h: 7.4, sill: 5.2, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-39.5,-15.6],[-50.4,-15],[-51,-25.4]],
      y: 15.6,
      h: [15.4,3.4,9],
      thick: 1.8,
      ragged: 0.1,
      step: 1.6
    },
    {
      t: 'tower',
      at: [-39.6,-15.6],
      w: 2.7,
      h: 31.6,
      stages: 4,
      belfry: false,
      face: 'blank',
      top: 'flat',
      parapet: 0.3,
      cornice: 'none',
      deg: -3.4,
      shrink: 0.97
    },
    {
      t: 'tower',
      at: [-40.2,-26],
      w: 2.7,
      h: 31.6,
      stages: 4,
      belfry: false,
      face: 'blank',
      top: 'flat',
      parapet: 0.3,
      cornice: 'none',
      deg: -3.4,
      shrink: 0.97
    },
    {
      t: 'wall',
      path: [[-31.4,-15.9],[1.8,-17.7],[1.2,-28.2],[-26.6,-26.7]],
      h: 8.6,
      thick: 1.4,
      ragged: 0.3,
      step: 3.4,
      holes: [{"edge":0,"n":5,"bay":5.8,"w":2.4,"h":4.2,"head":"round"}]
    },
    { t: 'wall', path: [[1.8,-17],[4.4,28.6]], h: 6.4, thick: 1.3, ragged: 0.4, step: 5 },
    { t: 'wall', path: [[4.4,28.6],[-29.4,30.4]], h: 6.4, thick: 1.3, ragged: 0.45, step: 5 },
    { t: 'wall', path: [[2.8,2],[22,1],[21.4,-10],[2.4,-9]], h: 7, thick: 1.3, ragged: 0.3, step: 7 },
    {
      t: 'wall',
      path: [[8,-28.4],[24.4,-29.4]],
      h: [10.4,9.4],
      thick: 1.3,
      ragged: 0.2,
      holes: [{"n":3,"bay":5,"w":1.6,"h":4.6,"sill":2,"head":"round"}]
    },
    { t: 'wall', path: [[7.4,-38.4],[23.8,-39.4]], h: [10.4,9.4], thick: 1.3, ragged: 0.25, step: 4 },
    {
      t: 'wall',
      path: [[24.4,-29.4],[24.1,-34.4],[23.8,-39.4]],
      h: [9.6,16.4,9.6],
      thick: 1.4,
      ragged: 0.06,
      step: 0.9,
      holes: [{"edge":0,"at":4.9,"w":0.1,"h":0.1}]
    }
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
