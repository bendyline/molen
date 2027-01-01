// Boston Avenue Methodist Church: Art Deco church in pale limestone and buff terracotta: a slender finned tower ending in a dark green glass crown, a half-round sanctuary ringed by tall fins with narrow dark windows, and a flat-roofed wing beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boston_avenue_methodist_church',
  title: 'Boston Avenue Methodist Church',
  anchor: [-95.9843661,36.1438621],
  heading: -2,
  description: 'Art Deco church in pale limestone and buff terracotta: a slender finned tower ending in a dark green glass crown, a half-round sanctuary ringed by tall fins with narrow dark windows, and a flat-roofed wing beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-54.54,3.2],[-52.57,8.82],[-48.42,14.27],[-43.44,16.86],[-38.62,17.03],[-38.69,19.2],[-20.62,19.83],[-20.91,28.02],[-4.76,28.58],[-4.06,8.58],[5.81,8.93],[5.49,18.08],[7.18,18.14],[6.92,25.62],[20.65,26.1],[20.91,18.62],[26.94,18.83],[26.81,22.45],[25.85,22.42],[25.69,26.99],[46.42,27.48],[46.5,25.31],[48.9,25.39],[48.86,26.6],[52,26.71],[52.22,20.44],[54.15,20.51],[54.98,-17.1],[52.32,-17.19],[52.54,-23.46],[49.68,-24.28],[49.51,-19.46],[47.1,-19.55],[47.28,-24.61],[26.08,-25.59],[25.91,-20.77],[27.6,-20.71],[27.46,-16.85],[20.48,-17.1],[20.71,-23.84],[8.67,-24.5],[8.13,-15.84],[5.73,-16.17],[5.63,-13.51],[6.35,-13.49],[6.05,-4.81],[4.36,-4.87],[4.49,-8.49],[-2.98,-8.75],[-2.31,-27.79],[-19.18,-28.38],[-19.48,-19.94],[-23.57,-20.08],[-23.51,-22.01],[-33.87,-22.38],[-33.93,-20.69],[-38.03,-20.83],[-38.07,-19.62],[-42.46,-18.33],[-53.7,-7.14],[-54.81,-3.08]]
    }
  ],
  parts: [],
  ground: {
    x: -58.9,
    z: -32.5,
    step: 6,
    nx: 21,
    h: [2.9,2.6,2.4,2.1,1.9,1.6,1.3,1,0.6,0.3,0,-0.3,-0.6,-0.8,-1,-1.2,-1.3,-1.5,-1.7,-1.9,-2.1,2.8,2.6,2.3,2.1,1.8,1.5,1.2,0.9,0.6,0.3,0,-0.3,-0.5,-0.7,-1,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,2.8,2.5,2.3,2,1.7,1.5,1.2,0.9,0.6,0.3,0.1,-0.2,-0.4,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,2.8,2.5,2.2,1.9,1.7,1.4,1.2,0.9,0.6,0.3,0.1,-0.2,-0.4,-0.6,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,2.7,2.5,2.2,1.9,1.6,1.3,1.1,0.8,0.5,0.3,0.1,-0.2,-0.4,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2.2,2.6,2.4,2.1,1.8,1.5,1.2,1,0.7,0.5,0.2,0,-0.2,-0.5,-0.7,-0.9,-1.1,-1.3,-1.6,-1.8,-2.1,-2.3,2.6,2.3,2,1.7,1.4,1.1,0.8,0.6,0.4,0.1,-0.1,-0.3,-0.6,-0.8,-1,-1.2,-1.4,-1.6,-1.9,-2.2,-2.4,2.4,2.2,1.9,1.6,1.3,1,0.7,0.5,0.2,0,-0.2,-0.4,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.3,-2.5,2.3,2,1.7,1.5,1.2,0.9,0.6,0.3,0,-0.2,-0.4,-0.6,-0.8,-0.9,-1.2,-1.4,-1.6,-1.9,-2.2,-2.4,-2.7,2.3,2,1.7,1.4,1.1,0.8,0.4,0.1,-0.2,-0.4,-0.6,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.3,-2.6,-2.8,2.3,2,1.7,1.4,1,0.7,0.3,0,-0.4,-0.6,-0.8,-1,-1.1,-1.3,-1.5,-1.7,-1.9,-2.2,-2.4,-2.7,-3,2.2,2,1.7,1.4,1,0.6,0.2,-0.2,-0.5,-0.8,-1,-1.2,-1.3,-1.5,-1.6,-1.9,-2.1,-2.3,-2.6,-2.8,-3.1]
  }
};

const design = {
  front: 7,
  tone: {
    wall: 'd6c49f',
    wall2: 'c99d62',
    trim: 'e3d5b4',
    roof: '8b877e',
    base: 'b4a585',
    glass: '26313a',
    door: '3a2a20',
    metal: '3f5a50'
  },
  mat: { wall: 'stone_limestone', wall2: 'tile_ceramic', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [3.6,3.8,3.8,3.8],
      face: { style: 'modern', bay: 3.4, w: 1.2, h: 0.6 },
      base: { h: 0.8 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: {
        ring: [[-18,-20],[-34,-22],[-42.5,-18.3],[-50,-11],[-54,-2],[-52.6,8.8],[-48.4,14.3],[-42,18],[-30,19.6],[-18,19.6]]
      },
      h: 23,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 1.7, h: 0.8, lights: [2,6], surround: 'none' },
      pilasters: { bay: 4.6, w: 1.5, d: 0.8, caps: false, under: -2.2 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [10,0,48,30,0] },
      h: 19,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 1.4, h: 0.72, lights: [1,5], surround: 'none' },
      pilasters: { bay: 4.4, w: 1.1, d: 0.55, caps: false, under: -1.8 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-11.5,-15,17,17,0] },
      h: 30,
      floors: 1,
      face: { style: 'lancet', bay: 4.8, w: 1.8, h: 0.62, lights: [2,6], surround: 'none' },
      pilasters: { bay: 4.25, w: 1.3, d: 0.8, caps: false, under: -3 },
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-11.5,-15,12.6,12.6,0] },
      y: 30,
      h: 32,
      floors: 1,
      face: { style: 'modern', bay: 3.1, w: 1.1, h: 0.9, lights: [1,9], surround: 'none', edge: 0.9 },
      pilasters: { bay: 3.15, w: 1.25, d: 0.75, caps: false, under: -3 },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-11.5,-15,6.2,8,22.5] },
      y: 62,
      h: 3.5,
      floors: 1,
      face: { style: 'slits', bay: 2, w: 0.8 },
      slot: 'wall2',
      color: '3f5a50',
      base: false,
      pilasters: { bay: 2.3, w: 0.6, d: 0.5, caps: false, under: -3, color: 'd6c49f' },
      roof: { type: 'cone', rise: 11, color: '3f5a50', ribs: '6a857a' }
    }
  ],
  parts: [
    { t: 'fins', near: 2, mass: 3, edges: [0], n: 4, w: 0.5, d: 0.7, y: 1, h: 13, color: 'c99d62' },
    { t: 'box', near: 1, at: [-15.8,14.5,-5.9], size: [1.2,4.2,0.7], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-11.5,14.5,-5.9], size: [1.2,4.2,0.7], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-7.2,14.5,-5.9], size: [1.2,4.2,0.7], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-7.2,14.5,-24.1], size: [1.2,4.2,0.7], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-11.5,14.5,-24.1], size: [1.2,4.2,0.7], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-15.8,14.5,-24.1], size: [1.2,4.2,0.7], color: 'c99d62', slot: 'trim' },
    { t: 'door', mass: 3, edge: 2, w: 3.4, h: 5.5, head: 'pointed', steps: 5 },
    { t: 'door', mass: 3, edge: 0, w: 3.4, h: 5.5, head: 'pointed', steps: 5 },
    {
      t: 'rods',
      color: '3f5a50',
      lines: [
        [[-5.6,65,-15],[-9.9,76,-15],0.3],
        [[-7.328069990999369,65,-10.82806999099937],[-10.368629150101524,76,-13.868629150101524],0.3],
        [[-11.5,65,-9.1],[-11.5,76,-13.4],0.3],
        [[-15.67193000900063,65,-10.828069990999369],[-12.631370849898476,76,-13.868629150101524],0.3],
        [[-17.4,65,-15],[-13.1,76,-15],0.3],
        [[-15.671930009000633,65,-19.17193000900063],[-12.631370849898476,76,-16.131370849898477],0.3],
        [[-11.500000000000002,65,-20.9],[-11.5,76,-16.6],0.3],
        [[-7.328069990999371,65,-19.171930009000633],[-10.368629150101524,76,-16.131370849898477],0.3],
        [[-11.5,74,-15],[-11.5,80,-15],0.28],
        [[-13,75,-15],[-11.75,80.5,-15],0.3],
        [[-10,75,-15],[-11.25,80.5,-15],0.3]
      ]
    },
    { t: 'box', near: 1, at: [-50,23,-11], size: [1.1,3.4,1.1], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-54,23,-2], size: [1.1,3.4,1.1], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-52.6,23,8.8], size: [1.1,3.4,1.1], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-42.5,23,-18.3], size: [1.1,3.4,1.1], color: 'c99d62', slot: 'trim' },
    { t: 'box', near: 1, at: [-48.4,23,14.3], size: [1.1,3.4,1.1], color: 'c99d62', slot: 'trim' }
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
