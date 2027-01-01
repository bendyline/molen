// Zaans Museum: The Zaans Museum at the Zaanse Schans: a long pale grey hall with a brown curved roof over a glazed ground floor, a flat-roofed glass entrance with a red and white panel, and the museum name in black and blue.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zaans_museum',
  title: 'Zaans Museum',
  anchor: [4.82233175,52.47355946],
  heading: 70.665,
  description: 'The Zaans Museum at the Zaanse Schans: a long pale grey hall with a brown curved roof over a glazed ground floor, a flat-roofed glass entrance with a red and white panel, and the museum name in black and blue.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.89,-16.51],[-31.97,15.11],[-29.86,16.81],[-15.04,14.69],[-15.65,13.13],[-15.7,12.15],[8,8.89],[7.74,10.16],[9.87,10.71],[12.98,10.64],[15.46,10.16],[18.07,8.77],[17.91,7.56],[23.57,6.84],[23.36,8.5],[30.03,8.72],[31.26,-14.55],[28.96,-14.6],[28.94,-16.72]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'c4c2bc', trim: 'e8e6e0', base: '6e6a64', roof: '73523f', glass: '3c4c54', door: '2a2c2e' },
  mat: { wall: 'concrete_panel', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 3.8,
      face: { style: 'curtain', bay: 2.4, frame: '2a2c2e' },
      faces: { "0": { style: 'ribbon', h: 0.5 }, "18": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[29,-16.4],[-30,-16.4],[-30,8.6],[29,8.6]] },
      y: 3.8,
      h: 4.6,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { ring: [[27,-15],[-28,-15],[-28,7],[27,7]] },
      y: 8.45,
      h: 1.2,
      color: '73523f',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'barrel', rise: 3.6, over: 0.5, color: '73523f' },
      gableColor: '73523f'
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: '26282a', at: [[-23,3.5,16.3,15,0.45,3.6]] },
    {
      t: 'rods',
      color: '2a2c2e',
      lines: [[[-30,0,17.8],[-30,3.6,17.8],0.09],[[-23,0,17.8],[-23,3.6,17.8],0.09],[[-16,0,17.8],[-16,3.6,17.8],0.09]]
    },
    { t: 'boxes', slot: 'trim', color: 'e4e0da', at: [[-13.8,0,15.4,2.4,6.2,0.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c23228',
      near: 1,
      at: [[-14.2,0.6,15.58,1,2,0.08],[-13.3,2.4,15.58,1.1,1.4,0.08],[-14.3,3.6,15.58,1.2,1.6,0.08],[-13.4,5,15.58,0.9,0.8,0.08]]
    },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 2.6, h: 2.8, head: 'flat', steps: 0 },
    { t: 'flag', at: [10,20], y: 0, h: 12, color: 'e8e8e8' },
    { t: 'sign', at: [-7,8.65], deg: 0, y: 6.3, h: 1.5, text: 'ZAANS MUSEUM', color: '17181a', w: 15.4, weight: 0.2 },
    { t: 'sign', at: [-6,8.65], deg: 0, y: 4.5, h: 1.3, text: 'ZAANSE SCHANS', color: '2f9fd4', w: 14.4, weight: 0.2 }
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
