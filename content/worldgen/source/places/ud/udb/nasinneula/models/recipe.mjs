// Näsinneula: Concrete observation tower of 1971 in Tampere, 168 metres high. A smooth shaft flares out to a round head with two dark window bands, and a slim mast stands on top; the low aquarium building and a small planetarium dome lie at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nasinneula',
  title: 'Näsinneula',
  anchor: [23.74279982,61.50480757],
  heading: -18,
  description: 'Concrete observation tower of 1971 in Tampere, 168 metres high. A smooth shaft flares out to a round head with two dark window bands, and a slim mast stands on top; the low aquarium building and a small planetarium dome lie at its foot.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.99,-6.58],[-18.48,1.87],[26.43,20.35],[33.61,4.72],[37.83,2.79],[40.25,0.43],[42.03,-2.28],[43.3,-7.12],[42.77,-11.93],[40.71,-15.75],[36.9,-19.23],[32.69,-21.05],[27.65,-21.19],[26.35,-20.86],[17.35,-24.54],[10.32,-7.95],[-11.01,-16.52],[-11.89,-14.26],[-12.7,-14.53],[-8.06,-25.6],[-17.73,-29.49],[-25.29,-10.84]]
    }
  ],
  parts: [],
  ground: {
    x: -29.4,
    z: -33.6,
    step: 6,
    nx: 14,
    h: [-1.1,-1.3,-1.6,-1.9,-2.2,-2.6,-2.9,-3.2,-3.6,-3.9,-4.3,-4.7,-5.1,-5.5,-0.4,-0.7,-0.9,-1.1,-1.5,-1.8,-2.1,-2.5,-2.9,-3.2,-3.6,-4,-4.3,-4.7,0.1,-0.1,-0.4,-0.6,-0.9,-1.2,-1.4,-1.8,-2.2,-2.5,-2.9,-3.4,-3.8,-4.2,0.7,0.4,0.1,-0.1,-0.4,-0.7,-1,-1.3,-1.6,-1.9,-2.3,-2.8,-3.3,-3.8,0.9,0.8,0.6,0.3,0,-0.3,-0.6,-1,-1.3,-1.6,-2,-2.4,-2.8,-3.3,1.1,0.9,0.7,0.4,0.2,0,-0.3,-0.7,-1.1,-1.5,-1.9,-2.3,-2.7,-3.2,1.2,1,0.7,0.4,0.2,0,-0.4,-0.6,-0.9,-1.3,-1.8,-2.2,-2.7,-3.3,1.2,1,0.7,0.4,0.1,-0.2,-0.5,-0.8,-1.1,-1.5,-1.9,-2.2,-2.7,-3.3,1,0.8,0.5,0.2,0,-0.3,-0.7,-1,-1.4,-1.8,-2.3,-2.7,-3.2,-3.7,0.9,0.6,0.2,-0.1,-0.4,-0.7,-1,-1.3,-1.7,-2.2,-2.7,-3.2,-3.7,-4.3,0.6,0.3,-0.1,-0.5,-0.8,-1.2,-1.6,-1.9,-2.4,-2.8,-3.2,-3.7,-4.3,-4.9]
  }
};

const design = {
  tone: {
    wall: 'bdb8ac',
    wall2: 'd4d1c8',
    roof: '8d8f8c',
    trim: 'e6e5e0',
    base: '8f8b80',
    glass: '2f4350',
    door: '3c4144',
    metal: 'c9c9c4'
  },
  mat: { wall: 'concrete_plain', wall2: 'concrete_panel', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.34, sillAt: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [30.4,-8.6,12.2,28,0] },
      h: 9.6,
      floors: [5.6,4],
      slot: 'wall2',
      face: { style: 'curtain', h: 0.62 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,0],
      y: 6.1,
      r: 6.7,
      drum: 2.2,
      rise: 5.6,
      wins: 0,
      finial: false,
      color: 'd4d1c8',
      dome: 'c7c9c6'
    },
    {
      t: 'turned',
      at: [30.4,-8.6],
      layers: [[-1,8.2],[9.4,6.9],[14,6.1],[20,5.5],[30,5.1],[108,4.6],[111,5.1],[114.4,7.2],[117.6,10.3],[118.6,11]]
    },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', layers: [[118.5,11.5],[119.5,11.7],[119.5,11]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'glass', color: '2f4350', layers: [[119.4,11.2],[122.2,11.6]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', layers: [[122.1,12.1],[123.4,12.3],[123.4,11.6]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'glass', color: '2f4350', layers: [[123.3,11.7],[126.2,12.1]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', layers: [[126.1,12.4],[127.3,12.4],[127.4,11.6],[127.9,9]] },
    { t: 'turned', at: [30.4,-8.6], layers: [[127.7,6.3],[131.4,6.1],[131.5,5.6]] },
    { t: 'turned', at: [30.4,-8.6], layers: [[131.3,2.9],[140,2.3],[140.1,1.9]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', color: 'cfcfca', n: 8, layers: [[140,1.15],[147,1.05]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', n: 8, layers: [[146.9,0.95],[153.6,0.85]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', color: 'cfcfca', n: 8, layers: [[153.5,0.72],[160,0.6]] },
    { t: 'turned', at: [30.4,-8.6], slot: 'trim', n: 6, layers: [[159.9,0.42],[168,0.12]] },
    {
      t: 'rods',
      color: 'c9c9c4',
      lines: [
        [[42.3,128.5,-8.6],[41.39,128.5,-4.05],0.07],
        [[41.39,128.5,-4.05],[38.81,128.5,-0.19],0.07],
        [[38.81,128.5,-0.19],[34.95,128.5,2.39],0.07],
        [[34.95,128.5,2.39],[30.4,128.5,3.3],0.07],
        [[30.4,128.5,3.3],[25.85,128.5,2.39],0.07],
        [[25.85,128.5,2.39],[21.99,128.5,-0.19],0.07],
        [[21.99,128.5,-0.19],[19.41,128.5,-4.05],0.07],
        [[19.41,128.5,-4.05],[18.5,128.5,-8.6],0.07],
        [[18.5,128.5,-8.6],[19.41,128.5,-13.15],0.07],
        [[19.41,128.5,-13.15],[21.99,128.5,-17.01],0.07],
        [[21.99,128.5,-17.01],[25.85,128.5,-19.59],0.07],
        [[25.85,128.5,-19.59],[30.4,128.5,-20.5],0.07],
        [[30.4,128.5,-20.5],[34.95,128.5,-19.59],0.07],
        [[34.95,128.5,-19.59],[38.81,128.5,-17.01],0.07],
        [[38.81,128.5,-17.01],[41.39,128.5,-13.15],0.07],
        [[41.39,128.5,-13.15],[42.3,128.5,-8.6],0.07]
      ]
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
