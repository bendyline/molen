// Babe Ruth Birthplace and Museum: The Babe Ruth Birthplace on Emory Street in Baltimore: a row of plain three-storey red brick houses with white sashes, white doors on stone stoops and a tall banner by the blank end wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'babe_ruth_birthplace_and_museum',
  title: 'Babe Ruth Birthplace and Museum',
  anchor: [-76.6248161,39.2855776],
  heading: 0.032742,
  description: 'The Babe Ruth Birthplace on Emory Street in Baltimore: a row of plain three-storey red brick houses with white sashes, white doors on stone stoops and a tall banner by the blank end wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-6.46,-0.43],[-5.53,-0.4],[-5.58,0.98],[-6.5,0.95],[-6.49,7.65],[6.46,7.62],[6.49,-7.64],[-2.06,-7.69],[-2.1,-6.3],[-6.49,-6.45]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 5,
  tone: { wall: '9a4c3b', trim: 'e4e0d6', roof: '57514d', base: '8d4a3b', glass: '37424c', door: 'e6e2d8' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9.8,
      floors: [3.4,3.2,3],
      face: 'blank',
      faces: {
        "3": { style: 'georgian', bay: 3, w: 0.9 },
        "5": { style: 'georgian', n: 9, w: 0.85, h: 0.62, sillAt: 0.22, frame: 'ece9e0', surround: 'lintel', edge: 0.25 },
        "9": { style: 'georgian', bay: 3, w: 0.9 }
      },
      base: { h: 0.5, out: 0.05 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 5, u: 0.167, w: 0.95, h: 2.6, steps: 2 },
    { t: 'door', mass: 0, edge: 5, u: 0.389, w: 0.95, h: 2.6, steps: 2 },
    { t: 'door', mass: 0, edge: 5, u: 0.611, w: 0.95, h: 2.6, steps: 2 },
    { t: 'box', at: [6.72,4.2,-6.5], size: [0.12,6.2,1.5], color: 'a8262f' },
    { t: 'box', at: [6.8,8.4,-6.5], size: [0.06,1.7,1.2], color: '223a6b' },
    { t: 'box', at: [6.8,4.5,-6.5], size: [0.06,1.3,1.2], color: '223a6b' },
    { t: 'box', at: [6.8,6.2,-6.5], size: [0.06,2,0.7], color: 'd9d4c8' },
    {
      t: 'chimneys',
      at: [[4.8,-7.25,11.2,0.7,0.45],[0.6,-7.25,11.2,0.7,0.45],[-4,6.9,11,0.7,0.45],[1.5,7.2,11,0.7,0.45]]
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
