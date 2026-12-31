// Clonard Abbey: St Finian's Church of Ireland on the site of Clonard Abbey: a small warm grey stone church with a plain slate roofed hall and a square west tower with battlements and small corner pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clonard_abbey',
  title: 'Clonard Abbey',
  anchor: [-7.0071029,53.4506428],
  heading: 74,
  description: 'St Finian\'s Church of Ireland on the site of Clonard Abbey: a small warm grey stone church with a plain slate roofed hall and a square west tower with battlements and small corner pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '96806a', roof: '4f5258', trim: 'b8aa92', base: '7c6b59', glass: '343a44', door: '4f3526' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.4,-2.1,10,18,0] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5,
        w: 1.3,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        frame: 'b8aa92',
        surround: 'hood',
        trim: 'b8aa92'
      },
      faces: { "0": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'b8aa92',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.4, gableColor: '96806a', verge: 'coped' }
    },
    {
      of: { rect: [-5,-8.8,3,4.2,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 180, pitch: 28 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [1.55,8.9],
      w: 4.9,
      h: 16,
      stages: [1.4,0.8,1],
      belfry: { n: 1, w: 1, h: 2.2 },
      clock: false,
      buttress: false,
      top: 'crenel',
      pinnacles: true,
      quoins: false,
      color: '96806a'
    },
    { t: 'box', at: [1.55,11.4,8.9], size: [5.3,0.35,5.3], color: 'b8aa92', near: 1 },
    { t: 'door', at: [1.55,11.4], w: 1.5, h: 2.8, head: 'pointed' },
    { t: 'window', at: [1.55,11.4], y: 5, w: 0.9, h: 2.4, head: 'pointed', frame: 'b8aa92' },
    { t: 'window', mass: 0, edge: 2, y: 1.6, w: 2.6, h: 4.2, head: 'pointed', frame: 'b8aa92' }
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
