// Allen Fieldhouse: Allen Fieldhouse at the University of Kansas: a long limestone hall under a broad arched metal roof, entered on the east through the Booth Family Hall of Athletics with its tall gridded windows and the statue of Phog Allen in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'allen_fieldhouse',
  title: 'Allen Fieldhouse',
  anchor: [-95.2528219,38.9542876],
  heading: -90,
  description: 'Allen Fieldhouse at the University of Kansas: a long limestone hall under a broad arched metal roof, entered on the east through the Booth Family Hall of Athletics with its tall gridded windows and the statue of Phog Allen in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-56.34,-39.02],[-56.34,19.26],[-50.08,19.26],[-50.08,39],[-40.09,39],[-40.09,38.07],[45.82,38.07],[45.82,38.76],[55.57,38.76],[55.34,-39.02],[54.41,-38.79],[45.82,-38.79],[45.82,-38.09],[-40.09,-38.09],[-40.09,-39.25]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'c3b597', trim: 'd2c9b2', base: 'a5987c', roof: '777c7e', glass: '33424c', door: '3a3c3e', metal: '55584f' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [4.5,10.5],
      face: {
        style: 'modern',
        bay: 6.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.3,
        lights: [2,5],
        glass: '33424c',
        frame: '8a8c86',
        surround: 'flat',
        trim: 'd2c9b2',
        rows: { "0": { style: 'modern', bay: 6.4, w: 1.6, h: 0.45, lights: [2,1] } }
      },
      cornice: 'band',
      corniceColor: 'd2c9b2',
      base: { h: 1.2, out: 0.15 },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [0,0,92,66,0] },
      y: 15,
      h: 3.2,
      floors: 1,
      color: 'c3b597',
      face: { style: 'ribbon', ribbon: true, h: 0.45, sillAt: 0.3, glass: '33424c' },
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', dir: 0, rise: 10, over: 0.5 }
    },
    {
      of: { rect: [3,44.2,56,11.600000000000001,0] },
      y: 0.03,
      h: 13.5,
      floors: [4.6,5,3.9],
      face: 'blank',
      faces: { "0": { style: 'curtain', bay: 2.2, glass: '35485a', frame: 'd6d4cc', edge: 1.5, rows: { "2": 'blank' } } },
      cornice: 'band',
      corniceColor: 'd2c9b2',
      base: { h: 0.5, out: 0.1 },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-24.2,0,50.3], size: [1.7,9.8,0.8], color: 'c3b597' },
    { t: 'box', at: [-15,0,50.3], size: [1.7,9.8,0.8], color: 'c3b597' },
    { t: 'box', at: [-5,0,50.3], size: [1.7,9.8,0.8], color: 'c3b597' },
    { t: 'box', at: [11,0,50.3], size: [1.7,9.8,0.8], color: 'c3b597' },
    { t: 'box', at: [21,0,50.3], size: [1.7,9.8,0.8], color: 'c3b597' },
    { t: 'box', at: [30.2,0,50.3], size: [1.7,9.8,0.8], color: 'c3b597' },
    { t: 'box', at: [3,9.6,50.3], size: [56,3.3,0.5], color: 'd2c9b2' },
    { t: 'sign', at: [3,50.62], y: 10.5, h: 1.45, w: 44, text: 'BOOTH FAMILY HALL OF ATHLETICS', color: '5a5448' },
    { t: 'door', at: [3,50.5], w: 7, h: 3.8, lights: [4,1], color: '2e3236' },
    { t: 'box', at: [3,4.1,51.4], size: [10,0.35,2.4], color: 'd2c9b2' },
    {
      t: 'statue',
      at: [3,62],
      h: 2.9,
      pose: 'stand',
      wear: 'suit',
      arms: ["down","chest"],
      add: [{"ball":[0.12,0.64,0.14],"r":0.075}],
      pedestal: [2.4,2.2],
      stone: 'b4a78a',
      color: '4d4a3c'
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
