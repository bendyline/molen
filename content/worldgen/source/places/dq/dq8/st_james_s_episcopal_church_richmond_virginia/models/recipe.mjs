// St. James's Episcopal Church (Richmond, Virginia): St. James's Episcopal Church on West Franklin Street, Richmond: a tan brick church with a six column Corinthian portico under a pediment, and behind it a tall tower in square and octagonal stages with a slender green copper spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_james_s_episcopal_church_richmond_virginia',
  title: 'St. James\'s Episcopal Church (Richmond, Virginia)',
  anchor: [-77.45661034,37.55138233],
  heading: 36.11934085,
  description: 'St. James\'s Episcopal Church on West Franklin Street, Richmond: a tan brick church with a six column Corinthian portico under a pediment, and behind it a tall tower in square and octagonal stages with a slender green copper spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a98a6c', roof: '57554f', trim: 'd8d0bf', base: '8f8578', glass: '394250', door: '59402e' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,3.2,22.4,36.4,0] },
      h: 11.6,
      floors: 1,
      face: { style: 'arched', bay: 4.9, w: 1.8, h: 0.7, sillAt: 0.16, frame: 'd8d0bf', surround: 'arch', trim: 'd8d0bf' },
      faces: { "2": 'blank' },
      base: { h: 1.4, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'd8d0bf',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, gableColor: 'a98a6c' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 18,
      depth: 4,
      n: 6,
      h: 9.6,
      r: 0.55,
      order: 'corinthian',
      ped: 3.4,
      steps: 7,
      color: 'd8d0bf'
    },
    { t: 'door', at: [-4.5,-15.1], deg: 180, w: 1.9, h: 3.6, y: 1.4 },
    { t: 'door', at: [0,-15.1], deg: 180, w: 1.9, h: 3.6, y: 1.4 },
    { t: 'door', at: [4.5,-15.1], deg: 180, w: 1.9, h: 3.6, y: 1.4 },
    {
      t: 'prism',
      of: { rect: [0,-10.4,7.4,7.4,0] },
      y: 0,
      h: 28.4,
      inset: 0.15,
      color: 'a98a6c',
      top: 'd8d0bf',
      rows: [
        { y: 17, h: 3, w: 1.4, bay: 6, color: '394250', frame: 'd8d0bf' },
        { y: 23, h: 3.8, w: 2.2, bay: 6, color: '394250', frame: 'd8d0bf' }
      ]
    },
    { t: 'box', at: [0,14,-10.4], size: [8,0.5,8], color: 'd8d0bf' },
    { t: 'box', at: [0,21.6,-10.4], size: [8,0.5,8], color: 'd8d0bf' },
    { t: 'box', at: [0,28,-10.4], size: [8,0.5,8], color: 'd8d0bf' },
    {
      t: 'prism',
      of: { circle: [0,-10.4,3.2,8,22.5] },
      y: 28.5,
      h: 6,
      inset: 0.02,
      color: 'd8d0bf',
      top: 'd8d0bf',
      rows: [{"y":1.2,"h":3.4,"w":1,"bay":2.45,"color":"394250","frame":"d8d0bf"}]
    },
    { t: 'prism', of: { circle: [0,-10.4,3.6,8,22.5] }, y: 34.5, h: 0.5, inset: 0, color: 'd8d0bf', top: 'd8d0bf' },
    { t: 'prism', of: { circle: [0,-10.4,2.4,8,22.5] }, y: 35, h: 3.4, inset: 0, color: 'd8d0bf', top: '6f9284' },
    { t: 'turned', at: [0,-10.4], layers: [[38.4,2.6],[39.4,1.9],[52,0.09]], color: '6f9284', n: 8 },
    { t: 'finial', at: [0,-10.4], y: 51.8, kind: 'cross', h: 1.4 }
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
