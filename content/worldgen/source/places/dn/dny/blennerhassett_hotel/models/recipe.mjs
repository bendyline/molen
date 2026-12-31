// Blennerhassett Hotel: The Blennerhassett Hotel in Parkersburg: a dark red brick Queen Anne block with a round corner turret under a conical slate roof, tall gables, stone bands and arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blennerhassett_hotel',
  title: 'Blennerhassett Hotel',
  anchor: [-81.56156511,39.26477048],
  heading: 56.31,
  description: 'The Blennerhassett Hotel in Parkersburg: a dark red brick Queen Anne block with a round corner turret under a conical slate roof, tall gables, stone bands and arched windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c4a3b', trim: 'c9bda6', base: '6a5348', roof: '4f545a', glass: '293036', door: '2c201a', wall2: '9a6250' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-25.4,10.2],[7,10.2],[7,-16.1],[-25.4,-16.1]] },
      h: 15.6,
      floors: [4.6,3.8,3.8,3.4],
      face: {
        style: 'victorian',
        bay: 3.4,
        w: 1.2,
        h: 0.66,
        rows: { "0": { style: 'shop', w: 2.4 }, "2": { head: 'round', surround: 'arch' }, "3": { head: 'segment' } }
      },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.4, upper: 14 }
    },
    {
      of: { ring: [[7,10.4],[15.4,10.4],[15.4,-16.2],[7,-16.2]] },
      y: 0.02,
      h: 18,
      floors: [4.6,3.8,3.8,3,2.8],
      face: {
        style: 'victorian',
        bay: 2.7,
        w: 1.1,
        h: 0.66,
        rows: { "0": { style: 'shop' }, "2": { head: 'round', surround: 'arch' }, "4": { head: 'round' } }
      },
      courses: [1,2,3,4],
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'coped', gableColor: '8c4a3b' }
    },
    {
      of: { ring: [[15.4,15.4],[25.1,15.4],[25.1,-16.3],[15.4,-16.3]] },
      y: 0.02,
      h: 13.5,
      floors: 4,
      slot: 'wall2',
      face: { bay: 4, w: 1.1, h: 0.55, rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [-24,8.8,3,12,0] },
      y: 4.6,
      h: 15.6,
      floors: [3.8,3.8,3.4,4.6],
      face: { style: 'victorian', bay: 1.6, w: 0.8, h: 0.62, rows: { "3": { head: 'round' } } },
      courses: [1,2,3],
      base: false,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.6, over: 0.5, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, x: 8.899999999999999, w: 6, h: 1.2, rise: 4.8, out: 0.25, window: true },
    { t: 'gable', mass: 0, edge: 0, x: 17.4, w: 6, h: 1.2, rise: 4.8, out: 0.25, window: true },
    { t: 'gable', mass: 0, edge: 0, x: 25.9, w: 6, h: 1.2, rise: 4.8, out: 0.25, window: true },
    { t: 'gable', mass: 0, edge: 3, u: 0.5, w: 7, h: 1.2, rise: 5, out: 0.25, window: true },
    { t: 'canopy', mass: 0, edge: 0, w: 12, depth: 2, y: 3.4, color: '22302a' },
    { t: 'chimneys', at: [[-12,-8,22,1.2,0.9],[2,-8,22,1.2,0.9],[20,-6,18,1.4,1]], color: '8c4a3b' }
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
