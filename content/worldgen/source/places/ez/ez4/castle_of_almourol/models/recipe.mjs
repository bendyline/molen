// Castle of Almourol: Almourol Castle on its granite islet in the Tagus: a crenellated curtain of tawny stone with tall round turrets following the rock, and a square keep rising high above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_almourol',
  title: 'Castle of Almourol',
  anchor: [-8.38388176,39.46192468],
  heading: 18.43494882,
  description: 'Almourol Castle on its granite islet in the Tagus: a crenellated curtain of tawny stone with tall round turrets following the rock, and a square keep rising high above it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.91,2.95],[-17.23,5.43],[-18.39,10.67],[-21.6,11.26],[-19.2,14.83],[-20.79,18.77],[-10.37,19.43],[7.34,10.6],[14.56,11.12],[12.96,9.21],[20.39,-16.59],[10.84,-19.72],[9.68,-17.39],[-0.45,-17.17],[-2.87,-20.01],[-3.44,-16.66],[-17.52,-8.57],[-20.65,-9.22],[-20.8,0.54]],
      holes: [
        [[-1.26,0.84],[-5.71,-0.84],[-13.58,6.16],[-15.98,6.23],[-17.88,18.04],[-8.11,17.46],[6.83,9.08],[11.06,10.09],[18.94,-16.59],[13.24,-16.15],[3.34,-7.98],[0.71,-0.55]],
        [[-4.98,-1.57],[-0.68,-0.33],[2.1,-8.78],[8.36,-14.76],[-2.79,-15.42],[-18.53,-6.52],[-19.41,1.78],[-14.96,4.91],[-10.81,2.8],[-15.55,-1.93],[-9.93,-6.97]]
      ]
    },
    { ring: [[-4.98,-1.57],[-9.93,-6.97],[-15.55,-1.93],[-10.08,3.53]] }
  ],
  parts: [],
  ground: {
    x: -27.4,
    z: -25.2,
    step: 6,
    nx: 11,
    h: [0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.6,0.5,0.1,-0.5,0.2,0.3,0.4,0.5,0.6,0.8,0.9,0.9,0.7,-0.3,-1.5,0.3,0.4,0.5,0.7,0.8,0.9,0.8,0.7,0.5,-0.7,-2.3,0.4,0.6,0.6,0.5,0.5,0.5,0.6,0.4,0.3,-0.8,-2.9,0.2,0.3,0.2,0.1,0,0.1,0.2,-0.2,-0.8,-1.7,-3.7,-0.1,-0.1,-0.2,-0.3,-0.8,-1,-1.3,-1.7,-2.2,-2.8,-4.6,-0.3,-0.8,-1.2,-1.7,-2.2,-2.6,-2.8,-3.1,-3.7,-4.4,-5.7,-1.7,-2.1,-2.6,-3.2,-3.7,-4.1,-4.5,-5,-5.6,-6.3,-7.1,-3,-3.5,-4.1,-4.7,-5.4,-6,-6.4,-6.9,-7.5,-8.2,-8.7,-4.6,-5.2,-5.9,-6.5,-7.1,-7.8,-8.3,-8.7,-9,-9.3,-9.6]
  }
};

const design = {
  tone: { wall: 'ab9270', base: '937d61', glass: '1d1712' },
  mat: { wall: 'stone_drywall', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 9,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.65, h: 0.85, style: 'pointed' } }
    },
    {
      of: 'plan:1',
      h: 20.5,
      floors: 4,
      face: { style: 'slits', bay: 3.4, rows: { "0": 'blank', "3": { style: 'arched', bay: 4, w: 0.8, h: 0.5 } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.65, h: 0.85, style: 'pointed' } }
    },
    {
      of: { circle: [-20.4,3.4,1.7,10] },
      h: 11.6,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [-21,13,1.9,10] },
      h: 12,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [-20.3,19,1.9,10] },
      h: 11.4,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [-9.4,19.3,1.8,10] },
      h: 12.6,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [14.2,11,1.9,10] },
      h: 12.4,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [17.3,-1.6,1.9,10] },
      h: 12.8,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [21.8,-17.4,1.9,10] },
      h: 12.2,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [11,-18.6,1.6,10] },
      h: 11.8,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [-2.8,-18.8,1.7,10] },
      h: 12.4,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    },
    {
      of: { circle: [-19.6,-8.4,1.9,10] },
      h: 11.6,
      face: { style: 'slits', bay: 3.6, near: 1 },
      floors: 2,
      base: { h: 1.2, out: 0.3, color: '937d61' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.6, gap: 0.5, h: 0.75, style: 'pointed' } }
    }
  ],
  parts: [
    { t: 'wall', path: [[19.6,-16],[17.43,-9]], h: 10.2, thick: 0.3, color: 'ab9270' },
    { t: 'wall', path: [[17.43,-9],[15.88,-4]], h: 9.75, thick: 0.3, color: 'ab9270' },
    { t: 'wall', path: [[15.88,-4],[14.18,1.5]], h: 9.4, thick: 0.3, color: 'ab9270' },
    { t: 'door', at: [-13,19.95], deg: 0, w: 1.4, h: 2.4, head: 'round', color: '2a1d12' }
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
