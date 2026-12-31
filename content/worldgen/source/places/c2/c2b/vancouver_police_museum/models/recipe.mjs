// Vancouver Police Museum: Vancouver's former Coroner's Court on East Cordova Street: a brown brick front with pale stone bands, rows of tall white sashes, and a raised end bay with a stone doorway under a tall arched window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vancouver_police_museum',
  title: 'Vancouver Police Museum',
  anchor: [-123.0981696,49.2820011],
  heading: -0.022697,
  description: 'Vancouver\'s former Coroner\'s Court on East Cordova Street: a brown brick front with pale stone bands, rows of tall white sashes, and a raised end bay with a stone doorway under a tall arched window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: '855544', trim: 'c3bdaf', roof: '5b5955', base: 'a39d91', glass: '3a434c', door: '4a3b33' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[8.8,17.4],[8.9,-17.6],[-5.5,-17.5],[-5.6,-15.6],[-9.1,-15.7],[-9,17.4],[-3.6,17.4]] },
      h: 10.2,
      floors: [2,4.2,4],
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.68, frame: 'e4e0d4', surround: 'lintel' },
      faces: {
        "5": 'blank',
        "6": {
          style: 'georgian',
          n: 5,
          w: 1.25,
          h: 0.7,
          frame: 'e8e4da',
          surround: 'lintel',
          edge: 0.4,
          rows: { "0": { h: 0.4, surround: 'none' }, "1": { n: 4, skip: [] } }
        }
      },
      base: { h: 2, out: 0.14 },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1, coping: true }
    },
    {
      of: { rect: [-6.3,17.1,5.4,1.3,0] },
      h: 11.7,
      y: 0.02,
      face: 'blank',
      base: { h: 2, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    }
  ],
  parts: [
    { t: 'portal', mass: 1, edge: 0, w: 3.2, h: 4.4, d: 0.35, doorW: 1.4, doorH: 2.9, rise: 0.7, roofColor: 'b5afa1' },
    { t: 'window', mass: 1, edge: 0, y: 6, w: 1.7, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 0, edge: 6, u: 0.92, y: 5.2, r: 0.65, petals: 6 },
    { t: 'bands', mass: 0, edges: [6], ys: [8.95], h: 0.7, out: 0.12, color: 'c3bdaf' },
    { t: 'steps', mass: 1, edge: 0, w: 2.4, n: 6, h: 1.4, out: 0.33 },
    { t: 'box', at: [-0.2,3,17.62], size: [1.6,1.9,0.1], color: 'dfe3ea' },
    { t: 'box', at: [-0.2,3.5,17.69], size: [0.8,0.9,0.04], color: '27407a' }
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
