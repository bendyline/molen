// Dusseldorf Castle: The surviving round castle tower on Burgplatz: a plain lower shaft with small windows, two upper storeys of round-arched windows and a low conical roof with a lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dusseldorf_castle',
  title: 'Dusseldorf Castle',
  anchor: [6.77108561,51.2273913],
  heading: 63.43494882,
  description: 'The surviving round castle tower on Burgplatz: a plain lower shaft with small windows, two upper storeys of round-arched windows and a low conical roof with a lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[0.14,6.69],[2.73,6.1],[4.74,4.61],[6.07,2.34],[6.5,-0.16],[6.16,-2.42],[5.15,-4.18],[3.32,-5.52],[1.31,-6.52],[-0.45,-6.78],[-2.29,-6.43],[-3.95,-5.6],[-5.38,-4.42],[-6.55,-2.5],[-6.97,-0.41],[-6.97,1.68],[-6.05,3.6],[-4.54,5.19],[-2.45,6.44]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'c7ab86', trim: 'e2d3b8', roof: '5a626a', base: '9a7c66', glass: '343c44', door: '4a3226' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: [5.5,4.5,4.5,4.5],
      face: { style: 'romanesque', bay: 5.2, w: 0.9, h: 0.42, sillAt: 0.3 },
      base: { h: 1.4, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: -0.25,
      y: 19,
      h: 9.6,
      floors: 2,
      color: 'd6bd98',
      face: { style: 'arched', bay: 2.6, w: 1.5, h: 0.68, sillAt: 0.14, surround: 'arch' },
      cornice: 'band',
      roof: { type: 'none' }
    },
    { of: 'plan', grow: -0.3, y: 28.6, h: 0.3, face: 'blank', roof: { type: 'cone', rise: 3.6, over: 0.6 } },
    {
      of: { circle: [-0.2,0,2.2,8,22.5] },
      y: 30.6,
      h: 3,
      floors: 1,
      color: 'd9ccb4',
      face: { style: 'arched', bay: 1.6, w: 1, h: 0.7, sillAt: 0.14 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.2, over: 0.4, finial: 'ball' }
    }
  ],
  parts: [{"t":"door","edge":1,"w":1.8,"h":2.8,"head":"round"}],
  bury: 1.55
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
