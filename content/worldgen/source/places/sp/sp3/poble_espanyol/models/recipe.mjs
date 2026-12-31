// Poble Espanyol: Poble Espanyol on Montjuïc: the gate with two round towers after the walls of Ávila, the main square with arcaded houses from many regions, the large town hall of Valderrobres at its east side, and the Mudéjar tower of Utebo behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'poble_espanyol',
  title: 'Poble Espanyol',
  anchor: [2.1470236,41.368768],
  heading: 0.46364671579229366,
  description: 'Poble Espanyol on Montjuïc: the gate with two round towers after the walls of Ávila, the main square with arcaded houses from many regions, the large town hall of Valderrobres at its east side, and the Mudéjar tower of Utebo behind it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.41,-46.98],[-7.12,-47.09],[-7.33,-50.69],[-8.13,-52.6],[-11.04,-53.8],[-12.84,-53.2],[-14.14,-50.59],[-13.94,-41.47],[4.5,-41.78],[4.7,-50.19],[3.99,-52.8],[1.79,-53.9],[-0.31,-53.7],[-1.82,-52.19]]
    },
    {
      ring: [[-24.66,-39.56],[-13.94,-41.47],[-13.94,-45.49],[-19.35,-44.68],[-38.09,-35.76],[-38.19,-30.55],[-25.36,-31.65],[-25.27,-32.36],[-23.46,-32.46]]
    },
    {
      ring: [[44.29,-39.67],[31.75,-43.18],[30.96,-44.58],[29.55,-43.78],[20.43,-45.58],[19.63,-42.48],[38.67,-37.96],[43.28,-36.16]]
    },
    { ring: [[6.01,-35.76],[14.42,-35.57],[14.92,-43.58],[4.7,-45.68],[4.5,-41.78],[3,-41.77],[2.29,-35.36],[6,-35.26]] },
    { ring: [[26.85,-33.86],[38.67,-29.44],[41.38,-36.87],[38.67,-37.96],[28.65,-39.97]] },
    { ring: [[-35.89,-16.12],[-30.88,-16.12],[-30.88,-15.12],[-19.95,-17.42],[-21.46,-27.95],[-37.09,-24.23]] },
    { ring: [[-19.95,-17.42],[-12.14,-18.52],[-12.44,-23.94],[-11.23,-24.33],[-11.63,-29.55],[-21.46,-27.95]] },
    { ring: [[-25.86,-16.12],[-25.07,-10.71],[-11.54,-13.22],[-12.14,-18.52]] },
    { ring: [[-11.44,-12.41],[6,-12.71],[6.2,-24.64],[-12.44,-23.94]] },
    {
      ring: [[35.77,-12.62],[30.65,-12.92],[30.76,-17.62],[6.1,-19.42],[6.1,-13.42],[25.75,-12.12],[25.65,-7.4],[35.57,-7.2]]
    },
    { ring: [[35.67,-18.93],[35.57,-7.2],[45.68,-6.4],[46.38,-16.32]] },
    { ring: [[50,-1.99],[32.66,-2.89],[31.05,23.87],[48.49,24.57]] },
    { ring: [[-53.02,28.68],[-43.5,28.17],[-44.51,11.13],[-44.61,-12.21],[-53.92,-11.61]] },
    { ring: [[-44.51,11.13],[-38.59,11.34],[-38.49,-6.9],[-44.21,-7]] },
    { ring: [[-43.5,28.17],[-38.59,27.37],[-38.59,11.34],[-44.51,11.13]] },
    { ring: [[-53.12,36.89],[-42.2,37.09],[-43.5,28.17],[-53.02,28.68]] },
    {
      ring: [[-6.73,55.83],[16.13,53.72],[21.13,44.21],[25.34,43.81],[25.24,43.01],[21.23,40],[-5.63,42.6],[-6.82,41.5]]
    },
    {
      ring: [[-31.08,46.41],[-26.47,46.21],[-26.17,56.13],[-6.73,55.83],[-6.82,41.5],[-25.37,41.5],[-25.26,42.8],[-26.57,43.9],[-26.46,45.21],[-31.18,45.11]]
    },
    {
      ring: [[-33.28,44.81],[-26.46,45.21],[-26.57,43.9],[-25.26,42.8],[-25.37,41.5],[-12.64,41.6],[-13.03,40.4],[-21.55,40.4],[-21.46,36.18],[-32.98,35.69]]
    },
    { ring: [[8.5,41.4],[21.23,40],[25.24,43.01],[25.34,43.81],[26.14,44.21],[25.44,34.59],[21.63,37.19],[8.51,37.39]] },
    { ring: [[21.84,59.34],[32.25,49.02],[26.24,45.01],[26.14,44.21],[21.13,44.21],[16.13,53.72]] },
    {
      ring: [[-53.92,-11.61],[-44.61,-12.21],[-44.21,-7],[-38.49,-6.9],[-38.8,-18.83],[-44.61,-18.72],[-44.71,-18.03],[-54.32,-17.83]]
    },
    {
      ring: [[-29.78,29.27],[-26.97,31.69],[-23.26,31.78],[-20.46,29.17],[-20.55,24.87],[-23.56,22.37],[-27.17,22.56],[-29.87,25.47]]
    }
  ],
  parts: [],
  ground: {
    x: -59.9,
    z: -57.9,
    step: 8,
    nx: 23,
    h: [-1.6,-1.7,-2,-2.5,-3,-3.7,-4.5,-5.4,-6.3,-7.2,-8.1,-9,-9.8,-10.7,-11.6,-12.6,-13.8,-14.8,-15.7,-16.6,-17.3,-18.1,-18.9,-0.7,-0.8,-1.1,-1.6,-2.1,-2.9,-3.7,-4.6,-5.5,-6.3,-7.3,-8.1,-8.9,-9.8,-10.7,-11.7,-12.7,-13.6,-14.6,-15.4,-16.2,-17.1,-17.9,0.1,0,-0.3,-0.7,-1.4,-2.1,-2.9,-3.8,-4.7,-5.5,-6.4,-7.2,-8,-8.8,-9.7,-10.7,-11.6,-12.5,-13.4,-14.1,-15,-15.9,-16.8,0.9,0.8,0.4,0,-0.7,-1.4,-2.2,-3,-3.9,-4.7,-5.5,-6.3,-7,-7.8,-8.7,-9.6,-10.5,-11.5,-12.3,-13.1,-13.8,-14.7,-15.5,1.5,1.4,1.1,0.7,0,-0.7,-1.4,-2.2,-3.1,-3.9,-4.7,-5.4,-6.1,-6.8,-7.6,-8.4,-9.4,-10.3,-11.2,-12,-12.7,-13.4,-14.1,2.1,1.9,1.6,1.2,0.7,0.1,-0.6,-1.4,-2.3,-3,-3.8,-4.4,-5.1,-5.9,-6.7,-7.5,-8.3,-9.1,-10,-10.7,-11.4,-12.1,-12.8,2.6,2.3,2,1.6,1.2,0.7,0.1,-0.6,-1.4,-2.1,-2.8,-3.5,-4.2,-4.9,-5.7,-6.5,-7.2,-8,-8.8,-9.5,-10.2,-10.8,-11.4,2.9,2.7,2.4,2.1,1.7,1.3,0.8,0.1,-0.5,-1.2,-1.9,-2.5,-3.3,-4,-4.7,-5.4,-6.2,-6.9,-7.6,-8.3,-9,-9.6,-10.2,3.1,2.9,2.7,2.5,2.2,1.9,1.5,0.9,0.3,-0.4,-1,-1.7,-2.4,-3.1,-3.7,-4.4,-5.2,-5.9,-6.5,-7.2,-7.8,-8.4,-8.9,3.3,3.1,2.9,2.8,2.7,2.5,2.1,1.6,1,0.3,-0.4,-1,-1.6,-2.2,-2.9,-3.5,-4.2,-4.8,-5.4,-6,-6.6,-7.1,-7.7,3.5,3.3,3.2,3.1,3,2.9,2.6,2.2,1.6,0.9,0.3,-0.3,-0.9,-1.4,-2,-2.6,-3.1,-3.6,-4.2,-4.8,-5.3,-5.8,-6.3,3.6,3.5,3.4,3.4,3.4,3.3,3,2.7,2.2,1.5,1,0.5,-0.1,-0.6,-1,-1.5,-2,-2.5,-2.9,-3.5,-4,-4.5,-4.9,3.6,3.6,3.6,3.7,3.7,3.6,3.5,3.2,2.8,2.3,1.8,1.4,0.9,0.4,0,-0.4,-0.9,-1.3,-1.7,-2.1,-2.6,-3.1,-3.5,3.7,3.7,3.8,3.9,4,4.1,4,3.7,3.4,3,2.5,2.2,1.8,1.4,1,0.6,0.2,-0.2,-0.6,-0.9,-1.3,-1.6,-2,3.7,3.8,3.9,4.1,4.3,4.4,4.4,4.3,4,3.7,3.3,2.9,2.6,2.3,2,1.6,1.2,0.9,0.5,0.2,-0.1,-0.4,-0.7,3.7,3.8,4.1,4.3,4.5,4.7,4.8,4.8,4.7,4.4,4.1,3.7,3.3,3.1,2.7,2.4,2.1,1.8,1.5,1.2,0.9,0.7,0.5,3.8,4,4.3,4.6,4.8,5,5.2,5.3,5.2,5,4.7,4.4,4,3.7,3.4,3.1,2.7,2.4,2.3,2.1,1.8,1.7,1.5]
  }
};

const design = {
  front: 1,
  deg: 0,
  tone: {
    wall: 'c9ab7a',
    wall2: '9c8468',
    roof: '8d4c39',
    trim: 'd8c8a8',
    base: 'a8957a',
    glass: '3a3d40',
    door: '5a3c28',
    metal: '3a3a3a'
  },
  mat: { wall: 'stucco', wall2: 'stone_ashlar', roof: 'tile_ceramic', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 1 },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.9, style: 'pointed' } }
    },
    {
      of: {
        ring: [[-14.1,-42],[-14.1,-50.2],[-13.2,-52.4],[-11.6,-53.6],[-9.799999999999999,-53.6],[-8.2,-52.4],[-7.299999999999999,-50.2],[-7.299999999999999,-42]]
      },
      h: 14.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 1.1, style: 'pointed' } }
    },
    {
      of: {
        ring: [[-2.4,-42],[-2.4,-50.2],[-1.5,-52.4],[0.09999999999999998,-53.6],[1.9,-53.6],[3.5,-52.4],[4.4,-50.2],[4.4,-42]]
      },
      h: 14.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 1.1, style: 'pointed' } }
    },
    {
      of: { rect: [-4.85,-49.6,5.2,1.6,0] },
      y: 10.6,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.8, style: 'pointed' } }
    },
    {
      of: 'plan:1',
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 6, w: 0.9, h: 0.4 },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.9, style: 'pointed' } }
    },
    {
      of: 'plan:2',
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.9, style: 'pointed' } }
    },
    {
      of: 'plan:3',
      h: 7.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'b79c76',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:4',
      h: 7.2,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'cdb48c',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: -20 }
    },
    {
      of: 'plan:5',
      h: 9.6,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'd9b45e',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:6',
      h: 9.2,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'c49a62',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:7',
      h: 9,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'd8a94e',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: -11 }
    },
    {
      of: 'plan:8',
      h: 10,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'e8e2d2',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:9',
      h: 10.4,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'c2a47a',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:10',
      h: 11.4,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'a98c66',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:11',
      h: 15,
      floors: [5.4,4.4,3,2.2],
      slot: 'wall2',
      color: 'a98d6c',
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.3,
        h: 0.56,
        lights: [2,2],
        surround: 'pediment',
        rows: {
          "0": { style: 'arched', bay: 4.4, w: 3, h: 0.82, glass: '2f2b27' },
          "2": { style: 'cottage', bay: 4.2, w: 0.8, h: 0.36 },
          "3": { style: 'arched', bay: 1.45, w: 0.95, h: 0.72, glass: '3a322a' }
        }
      },
      courses: [1,3],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 21, color: '8d4c39', over: 1.2 }
    },
    {
      of: 'plan:12',
      h: 5.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 5,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 5, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'b39a78',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: 90 }
    },
    {
      of: 'plan:13',
      h: 8.4,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'd3b98c',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: 90 }
    },
    {
      of: 'plan:14',
      h: 8,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'c49a6a',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: 90 }
    },
    {
      of: 'plan:15',
      h: 6.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'b79c76',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: 0 }
    },
    {
      of: 'plan:16',
      h: 7.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 5,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 5, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'b8a07a',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45, dir: -4 }
    },
    {
      of: 'plan:17',
      h: 7.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 5,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 5, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'c2a67c',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:18',
      h: 6.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'cdb48c',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:19',
      h: 8,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'c9a870',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:20',
      h: 6.8,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.52,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8c8a8',
        rows: { "0": { style: 'arched', bay: 3.4, w: 2.1, h: 0.74, glass: '3a342e', surround: 'arch' } }
      },
      color: 'b8a07a',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, maxGable: 20, color: '8d4c39', over: 0.45 }
    },
    {
      of: 'plan:21',
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4 },
      roof: { type: 'hip', pitch: 20, color: '8d4c39', over: 0.45 }
    },
    { of: 'plan:22', h: 0.9, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat', slot: 'base' } },
    {
      of: 'plan:22',
      grow: -0.5,
      y: 4.2,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      color: 'd8c8a8',
      roof: { type: 'hip', pitch: 22, over: 0.7, color: '8d6a50' }
    }
  ],
  parts: [
    { t: 'gate', at: [-4.8,-47.2], deg: 180, w: 6.2, h: 7.6, thick: 1.6, slot: 'wall2', arches: [{"w":3.4,"h":5.2}] },
    {
      t: 'colonnade',
      near: 1,
      mass: 26,
      edges: 'all',
      y: -3.4,
      h: 3.4,
      depth: 0.3,
      inset: 0.3,
      bay: 4,
      r: 0.13,
      beam: 0.2,
      roof: 0,
      color: '5a4a3c'
    },
    {
      t: 'tower',
      at: [101.8,49.1],
      w: 7.4,
      h: 15.5,
      stages: [2,1.4],
      shrink: 0.98,
      slot: 'wall2',
      color: 'b58a62',
      belfry: { n: 2, w: 1.1, h: 0.5, head: 'round' },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'tower',
      at: [101.8,49.1],
      y: 15.5,
      w: 6.2,
      n: 8,
      h: 9.5,
      stages: [1.2,1],
      shrink: 0.88,
      slot: 'wall2',
      color: 'c0966c',
      belfry: { n: 1, w: 1.2, h: 0.56, head: 'round' },
      cornice: 'classical',
      top: 'none',
      buttress: false
    },
    {
      t: 'cupola',
      at: [101.8,49.1],
      y: 25,
      r: 2,
      n: 8,
      drum: 2.6,
      rise: 2.4,
      slot: 'wall2',
      color: 'b58a62',
      shape: 'baroque',
      dome: '8c5a42',
      finial: 'spire',
      finialH: 1.8
    },
    { t: 'balcony', mass: 14, edge: 1, u: 0.5, y: 6, w: 6, depth: 1 }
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
