// Imam Ali Mosque (Basra): Imam Ali Mosque on the old site at Basra: the broken round brick minaret of the early mosque on a stone plinth, and beside it the newer prayer hall with a patterned pale dome and a tall slender brick minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'imam_ali_mosque_basra',
  title: 'Imam Ali Mosque (Basra)',
  anchor: [47.73313095,30.3995522],
  heading: 63.43494882,
  description: 'Imam Ali Mosque on the old site at Basra: the broken round brick minaret of the early mosque on a stone plinth, and beside it the newer prayer hall with a patterned pale dome and a tall slender brick minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8c49a', trim: 'e4d6b4', roof: 'b0a184', base: '8c8678', glass: '34404a', door: '6a4528' },
  mat: { wall: 'earth_adobe', roof: 'membrane', base: 'stone_marble' },
  masses: [
    {
      of: { rect: [0,-6,19,17,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1.6, h: 0.6, frame: 'e8ddc0', surround: 'arch', trim: '9a7250' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [0,-6,5.2,12,0] },
      y: 7.4,
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 0.9, h: 0.6, sillAt: 0.2, frame: 'e8ddc0', surround: 'arch', trim: '9a7250' },
      base: false,
      cornice: 'classical',
      roof: { type: 'pointed', rise: 5.4, over: 0.35, ribs: true, color: 'cfd2c8' }
    },
    {
      of: { circle: [-12,9,3.9,8,22.5] },
      h: 2.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'band',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-12,9],
      layers: [[2.2,3.1],[12.6,2.6],[13,2.95],[15.8,2.95],[16.1,3.25],[16.7,3.25],[16.9,2.6],[19.4,2.5]],
      color: 'bc8e62',
      n: 12
    },
    { t: 'box', at: [-12,13.4,11.82], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-10.59,13.4,11.442191638672117], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-9.557808361327883,13.4,10.41], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-9.18,13.4,9], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-9.557808361327883,13.4,7.590000000000001], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-10.59,13.4,6.557808361327883], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-12,13.4,6.18], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-13.41,13.4,6.557808361327883], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-14.442191638672117,13.4,7.589999999999999], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-14.82,13.4,9], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-14.442191638672117,13.4,10.41], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'box', at: [-13.410000000000002,13.4,11.442191638672115], size: [0.7,2.1,0.7], color: '9a7250', near: 1 },
    { t: 'turned', at: [-12.3,9], layers: [[19.4,1.9],[20.2,1.7]], color: '9a7250', n: 9 },
    { t: 'box', at: [-10.3,19.4,9.4], size: [1,1.3,1.6], color: 'bc8e62' },
    { t: 'box', at: [13,0,-11], size: [3.2,4,3.2], color: 'bc8e62' },
    {
      t: 'turned',
      at: [13,-11],
      layers: [[4,1.45],[19,1.3],[19.6,2],[20.4,2],[20.6,1.1],[24.4,1.05],[24.8,1.4],[25.3,1.4],[25.4,0.85],[27.2,0.85]],
      color: 'bc8e62',
      n: 8
    },
    { t: 'turned', at: [13,-11], layers: [[19.2,1.55],[19.62,1.7]], color: '2e2a28', n: 8 },
    { t: 'turned', at: [13,-11], layers: [[27.2,1],[27.9,1.1],[28.6,0.8],[29.3,0.1]], color: '3c4a7a', n: 8 },
    { t: 'finial', at: [13,-11], y: 29.2, kind: 'crescent', h: 1.4 },
    { t: 'finial', at: [0,-6], y: 16.2, kind: 'crescent', h: 1.4 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch', steps: 2 },
    {
      t: 'wall',
      path: [[15.5,-19.5],[-16,-19.5],[-25,-4.5],[-22.5,12],[-10.2,23.2],[11.3,22.6],[25.2,-5.6],[15.5,-19.5]],
      thick: 0.35,
      h: 1.9,
      color: 'd8c49a'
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
