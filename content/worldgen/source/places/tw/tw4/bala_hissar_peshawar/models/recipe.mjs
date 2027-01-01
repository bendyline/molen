// Bala Hissar, Peshawar: Bala Hissar, the brick fortress above the old city of Peshawar: a lower battlemented wall with round corner bastions follows the mapped outline, and a much higher battered inner wall with its own round towers carries the buildings of the garrison.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bala_hissar_peshawar',
  title: 'Bala Hissar, Peshawar',
  anchor: [71.56990906,34.01269385],
  heading: 17,
  description: 'Bala Hissar, the brick fortress above the old city of Peshawar: a lower battlemented wall with round corner bastions follows the mapped outline, and a much higher battered inner wall with its own round towers carries the buildings of the garrison.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 7,
  ground: false,
  tone: {
    wall: 'b5714f',
    wall2: 'a26247',
    trim: 'bd7d5b',
    roof: '96866c',
    roof2: '87905f',
    base: 'a5684b',
    glass: '33261f',
    door: '3a2a20'
  },
  mat: { wall: 'brick', wall2: 'brick', trim: 'brick', roof: 'gravel', roof2: 'gravel', base: 'brick' },
  masses: [
    {
      of: {
        ring: [[-124,102.7],[-120.6,111.7],[-113,117.2],[-103.7,116.4],[-94.3,107.3],[-35.3,109.7],[-34.5,115],[-28,117.9],[-22.2,113.7],[-22.9,109],[63.4,105.9],[69.5,105.4],[94.9,101.2],[105,114.9],[115,114.6],[122.9,108],[122.5,94],[114.3,81],[107.7,80.7],[97.1,30.7],[105,25.5],[106.4,19.5],[102.5,10.4],[92.3,7.3],[62.9,-73.5],[73,-81],[74.4,-93],[68.8,-106.9],[55.7,-115.8],[34.7,-117.5],[30.7,-107.9],[-33,-111.2],[-33.4,-97.4],[-88.1,-98.5],[-89,-106],[-95,-113.3],[-107,-115.5],[-118,-107.5],[-119.2,-94.5],[-108.2,-82.8],[-112.9,-48.3],[-102.7,36.6],[-103.4,64],[-110.8,85.4],[-120,91.8]]
      },
      h: 12,
      floors: [8.6,3.4],
      face: {
        bay: 4.2,
        w: 0.8,
        h: 0.95,
        sillAt: 0.4,
        lights: [1,1],
        surround: 'none',
        sill: false,
        edge: 1.2,
        rows: { "0": null }
      },
      base: { h: 3.4, out: 0.45, color: 'b87a58' },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.5, h: 0.8 }, thick: 0.8, coping: 'a5684b', slot: 'roof2' }
    },
    {
      of: {
        ring: [[-95.66,75.3],[-98.54,80.56],[-98.75,86.55],[-96.24,92],[-91.56,95.75],[-85.7,97],[-79.9,95.48],[-34,91],[58,89],[78.9,87.48],[84.55,88.99],[90.29,87.88],[94.96,84.36],[97.61,79.14],[97.72,73.3],[95.24,68],[79,31],[73,9],[45,-66],[49.92,-77.66],[51.5,-84],[49.92,-90.34],[45.55,-95.19],[39.41,-97.43],[32.94,-96.52],[27.66,-92.68],[24.8,-86.81],[9.94,-90.84],[8.54,-93.92],[5.69,-95.76],[2.31,-95.76],[-0.54,-93.92],[-1.94,-90.84],[-78.96,-81.87],[-83.22,-86.5],[-89.19,-88.47],[-95.37,-87.29],[-100.19,-83.25],[-102.42,-77.37],[-101.52,-71.14],[-97.7,-66.15],[-93,-46],[-86,36]]
      },
      h: 23,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 13.6, out: 0.9, color: 'a8684b' },
      cornice: 'simple',
      corniceColor: 'b07353',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.5, h: 0.8 }, thick: 0.8, coping: 'a5684b', slot: 'roof2' }
    },
    {
      of: { circle: [-34.8,-111,5,12,0] },
      h: 15.4,
      floors: [7,5,3.4],
      face: { style: 'slits', bay: 2.5, w: 0.4, h: 1.2, rows: { "0": null } },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.45, h: 0.8 }, thick: 0.6 }
    },
    {
      of: { circle: [-44.5,-99.5,4.8,12,0] },
      h: 15.4,
      floors: [7,5,3.4],
      face: { style: 'slits', bay: 2.5, w: 0.4, h: 1.2, rows: { "0": null } },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.45, h: 0.8 }, thick: 0.6 }
    },
    { of: { rect: [-40.5,-104.6,8.6,5,49] }, h: 11.6, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { ring: [[-48.1,9.6],[-31.8,8.5],[-31.1,21.2],[-9.5,19.8],[-11,-6.2],[-49.4,-4.8]] },
      y: 23,
      h: 7,
      floors: 2,
      color: 'c98f6d',
      face: { bay: 4, w: 1.5, h: 0.5, lights: [2,2] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { ring: [[2.3,50],[0.9,38.6],[-49.7,43.2],[-48.4,55]] },
      y: 23,
      h: 4.6,
      floors: 1,
      color: 'c98f6d',
      face: { bay: 4, w: 1.5, h: 0.5, lights: [2,2] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { ring: [[39,-17.8],[50,-17.6],[50.3,-46.1],[48.6,-51.8],[39.3,-51.6]] },
      y: 23,
      h: 4.6,
      floors: 1,
      color: 'c98f6d',
      face: { bay: 4, w: 1.5, h: 0.5, lights: [2,2] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 2, w: 4, h: 6, head: 'pointed', surround: 'arch', color: '3a2a20' },
    {
      t: 'dome',
      at: [-12,-88],
      y: 23.6,
      r: 1.3,
      drum: 3,
      columns: 6,
      rise: 1.4,
      shape: 'dome',
      dome: 'a86c50',
      finial: 'spire'
    },
    { t: 'flag', at: [10,23,-60], h: 14, color: '3f7a4c' },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'd9cfae',
      faces: [
        [[16.25,14.57,-91.82],[15.8,13.79,-91.83],[14.4,15.08,-91.87],[15.13,15.59,-91.85]],
        [[15.13,15.59,-91.85],[14.4,15.08,-91.87],[13.67,16.84,-91.9],[14.55,16.99,-91.87]],
        [[14.55,16.99,-91.87],[13.67,16.84,-91.9],[13.75,18.74,-91.9],[14.62,18.51,-91.87]],
        [[14.62,18.51,-91.87],[13.75,18.74,-91.9],[14.63,20.43,-91.87],[15.32,19.85,-91.85]],
        [[15.32,19.85,-91.85],[14.63,20.43,-91.87],[16.14,21.59,-91.82],[16.52,20.77,-91.81]],
        [[16.52,20.77,-91.81],[16.14,21.59,-91.82],[18,22,-91.76],[18,21.1,-91.76]],
        [[18,21.1,-91.76],[18,22,-91.76],[19.86,21.59,-91.7],[19.48,20.77,-91.72]],
        [[19.48,20.77,-91.72],[19.86,21.59,-91.7],[21.37,20.43,-91.66],[20.68,19.85,-91.68]],
        [[20.68,19.85,-91.68],[21.37,20.43,-91.66],[22.25,18.74,-91.63],[21.38,18.51,-91.66]],
        [[21.38,18.51,-91.66],[22.25,18.74,-91.63],[22.33,16.84,-91.63],[21.45,16.99,-91.65]],
        [[21.45,16.99,-91.65],[22.33,16.84,-91.63],[21.6,15.08,-91.65],[20.87,15.59,-91.67]],
        [[20.87,15.59,-91.67],[21.6,15.08,-91.65],[20.2,13.79,-91.69],[19.75,14.57,-91.71]]
      ]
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
