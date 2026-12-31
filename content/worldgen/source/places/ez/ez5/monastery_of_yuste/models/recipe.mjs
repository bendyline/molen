// Monastery of Yuste: Hieronymite monastery to which Charles V retired: a tall plain Gothic church, his small palace against its south side with a covered terrace over arches at the garden end, and two cloisters on the north side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_yuste',
  title: 'Monastery of Yuste',
  anchor: [-5.7386371,40.1134117],
  heading: 0.216629,
  description: 'Hieronymite monastery to which Charles V retired: a tall plain Gothic church, his small palace against its south side with a covered terrace over arches at the garden end, and two cloisters on the north side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  bury: 4.5,
  tone: {
    wall: 'c2ad8b',
    wall2: 'b0704e',
    roof: 'a9694c',
    trim: 'cdbb9b',
    base: '9c8a6e',
    glass: '2c2a28',
    door: '5a3d28',
    metal: '4a3a2c'
  },
  mat: { wall: 'stone_granite', wall2: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-21.4,-7.9],[17.6,-8.1],[21.6,-4.4],[21.6,0.6],[16.9,6.9],[-21.2,7.4]] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 9.4, w: 1.4, h: 0.34, sillAt: 0.52, lights: [2,3], surround: 'flat' },
      faces: { "5": 'blank' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 21, over: 0.5 }
    },
    {
      of: { rect: [-18.79,-28.73,15.38,32.95,0] },
      h: 11.2,
      floors: [4.4,3.6,3.2],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "1": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: '3a3029' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.9, over: 0.6, type: 'gable', dir: 90, maxGable: 40, verge: 'none' }
    },
    {
      of: { rect: [9.34,-28.73,11.08,32.95,0] },
      h: 11.2,
      floors: [4.4,3.6,3.2],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "3": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: '3a3029' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.9, over: 0.6, type: 'gable', dir: 90, maxGable: 40, verge: 'none' }
    },
    {
      of: { rect: [-5.8,-12.25,41.6,7.9,0] },
      h: 11.2,
      floors: [4.4,3.6,3.2],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "2": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: '3a3029' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.9, over: 0.6, type: 'hip', dir: 0 }
    },
    {
      of: { rect: [-5.8,-45.2,41.6,12.4,0] },
      h: 11.2,
      floors: [4.4,3.6,3.2],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: '3a3029' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.9, over: 0.6, type: 'hip', dir: 0 }
    },
    {
      of: { rect: [17.96,-27.95,5.48,32,0] },
      h: 12.2,
      floors: [4.4,4.1,3.7],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "1": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: 'a87f4c' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.7, over: 0.6, type: 'gable', dir: 90, maxGable: 40, verge: 'none' }
    },
    {
      of: { rect: [51.29,-27.95,13.38,32,0] },
      h: 12.2,
      floors: [4.4,4.1,3.7],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "3": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: 'a87f4c' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.7, over: 0.6, type: 'gable', dir: 90, maxGable: 40, verge: 'none' }
    },
    {
      of: { rect: [36.6,-11.95,43,6.9,0] },
      h: 12.2,
      floors: [4.4,4.1,3.7],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "2": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: 'a87f4c' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.7, over: 0.6, type: 'hip', dir: 0 }
    },
    {
      of: { rect: [36.6,-43.95,43,14.7,0] },
      h: 12.2,
      floors: [4.4,4.1,3.7],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.8,
          w: 2.9,
          h: 0.78,
          sillAt: 0.05,
          lights: [1,1],
          glass: '3a3029',
          sill: false,
          rows: {
            "2": { style: 'arched', bay: 3.8, w: 3.1, h: 0.72, sillAt: 0.24, head: 'segment', lights: [1,1], glass: 'a87f4c' }
          }
        }
      },
      cornice: 'eaves',
      roof: { rise: 2.7, over: 0.6, type: 'hip', dir: 0 }
    },
    {
      of: { rect: [-42.5,-53.5,36.6,9.4,0] },
      h: 10.6,
      floors: [4.2,3.4,3],
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.42, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { ring: [[18.4,-8.4],[58,-8.4],[57.6,8],[39.8,7.3],[39.8,-0.1],[26.7,-0.4],[24.6,5.2],[20.4,1.8]] },
      h: 8.6,
      floors: 2,
      face: { style: 'cottage', bay: 4.2, w: 1.1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { ring: [[0.6,7],[17.1,7],[24.6,5.2],[19.6,18.3],[0.6,18.3]] },
      y: -3.4,
      h: 11.6,
      floors: [4,3.8,3.8],
      face: { style: 'cottage', bay: 4.3, w: 1.3, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    {
      of: { rect: [-4.6,12.7,10.4,11.2,0] },
      y: -3.4,
      h: 4.9,
      floors: 1,
      slot: 'wall2',
      color: 'b98a68',
      face: { style: 'arched', bay: 2.8, w: 2.1, h: 0.74, sillAt: 0.04, lights: [1,1], glass: '2a2420', sill: false },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'wall', color: 'b9a07e' }
    },
    {
      of: { rect: [-2.2,10.4,5.6,6.6,0] },
      y: 1.5,
      h: 4,
      floors: 1,
      color: 'd2bd98',
      face: 'blank',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-4.6,12.7,10.4,11.2,0] },
      y: 5.4,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      color: 'b0704e',
      face: 'blank',
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.9 }
    },
    {
      of: { rect: [10.4,18.9,7.4,2.6,0] },
      y: -3.4,
      h: 10.4,
      floors: [4,3.4,3],
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.5, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    { of: { rect: [-4.6,12.7,9.9,10.7,0] }, y: 1.5, h: 3.9, hidden: true }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a9694a',
      at: [[-9.3,1.5,17.8,1.5,4,1.5,0],[-9.4,1.5,7.6,1,4,1,0],[0.1,1.5,17.9,1,4,1,0]]
    },
    { t: 'column', at: [-9.4,11], y: 1.5, h: 3.95, r: 0.24, order: 'doric', color: 'd8ccb2' },
    { t: 'column', at: [-9.4,14.3], y: 1.5, h: 3.95, r: 0.24, order: 'doric', color: 'd8ccb2' },
    { t: 'column', at: [-6.1,17.9], y: 1.5, h: 3.95, r: 0.24, order: 'doric', color: 'd8ccb2' },
    { t: 'column', at: [-3,17.9], y: 1.5, h: 3.95, r: 0.24, order: 'doric', color: 'd8ccb2' },
    { t: 'balustrade', mass: 16, edges: 'all', y: 0.02, d: 0.1, kind: 1, color: '5a4634', near: 2 },
    { t: 'balcony', mass: 14, edge: 0, w: 7.6, depth: 1, y: 0.5, color: '5a4030', rail: '5a4030' },
    { t: 'balcony', mass: 11, edge: 3, x: 7, w: 3.4, depth: 1, y: 7.6, color: '5a4030', rail: '5a4030' },
    { t: 'buttresses', mass: 0, edges: [0], n: 3, w: 1.3, d: 1.5, h: 13.6 },
    { t: 'buttresses', mass: 0, edges: [1,2,3], n: 1, w: 1.1, d: 1.3, h: 13.4 },
    { t: 'portal', mass: 0, edge: 5, w: 4, h: 5.4, d: 0.5, doorW: 2.2, doorH: 3.7, rise: 1 },
    { t: 'rose', mass: 0, edge: 5, y: 10.4, r: 1.2, petals: 8 },
    { t: 'box', at: [-19.4,15,-6.2], size: [4.6,2.6,1.1] },
    {
      t: 'gate',
      at: [-19.4,-6.2],
      y: 17.55,
      w: 4.4,
      h: 2.9,
      thick: 1,
      arches: [{"u":0.28,"w":1.2,"h":2.2},{"u":0.72,"w":1.2,"h":2.2}]
    },
    {
      t: 'gate',
      at: [-19.4,-6.2],
      y: 20.5,
      w: 2,
      h: 1.9,
      thick: 0.9,
      arches: [{"w":0.9,"h":1.4}],
      roof: { type: 'gable', pitch: 30, over: 0.15 }
    },
    { t: 'finial', at: [-19.4,23,-6.2], h: 1.3, kind: 'cross', color: 'metal' },
    { t: 'turned', at: [-19.6,6], slot: 'trim', layers: [[15,0.6],[17,0.6],[17.2,0.75],[19.4,0.05]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
