// St Clement's Church, Rodel: St Clement’s Church at Rodel: a small cross-shaped church of dark grey gneiss with steep slate roofs, narrow windows and a tall plain square west tower with a parapet and a low pointed cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_clement_s_church_rodel',
  title: 'St Clement\'s Church, Rodel',
  anchor: [-6.9631049,57.7408641],
  heading: 93,
  description: 'St Clement’s Church at Rodel: a small cross-shaped church of dark grey gneiss with steep slate roofs, narrow windows and a tall plain square west tower with a parapet and a low pointed cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '716c62', roof: '57574f', trim: '8f897b', base: '57534b', glass: '1f2428', door: '3f342a' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.297,-2.699,7.1,21.4,1] },
      h: 6,
      roof: { type: 'gable', pitch: 46, dir: 91, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 5.6, w: 0.7, h: 0.34, sillAt: 0.42, trim: '8f897b', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-5.587,-6.502,5.8,5.6,1] },
      h: 4.8,
      roof: { type: 'gable', pitch: 46, dir: 1, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 5.6, w: 0.7, h: 0.34, sillAt: 0.42, trim: '8f897b', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [6.159,-6.197,5.7,5.6,1] },
      h: 4.8,
      roof: { type: 'gable', pitch: 46, dir: 1, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 5.6, w: 0.7, h: 0.34, sillAt: 0.42, trim: '8f897b', frame: '40392f' }
    },
    {
      y: 17.6,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.008,10.998,5.2,5.2,1] },
      h: 1.6,
      face: 'blank',
      roof: { type: 'pyramid', rise: 2.4, over: 0.1 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 2.2, w: 2.4, h: 4.2, head: 'pointed', lights: [3,2], trim: '8f897b' },
    { t: 'window', mass: 1, edge: 3, y: 1.4, w: 1.2, h: 2.6, head: 'pointed', lights: [2,2], trim: '8f897b' },
    { t: 'window', mass: 2, edge: 1, y: 1.4, w: 1.2, h: 2.6, head: 'pointed', lights: [2,2], trim: '8f897b' },
    { t: 'door', mass: 0, edge: 1, w: 1.4, h: 2.6, head: 'pointed', surround: 'arch', x: 16 },
    { t: 'finial', at: [0.434,-13.398], y: 9.7, h: 1.1, kind: 'cross' },
    {
      t: 'tower',
      at: [0.008,10.998],
      w: 6.8,
      d: 6.6,
      h: 18.6,
      deg: 1,
      stages: [1.8,1.2,1],
      belfry: { n: 1, w: 0.6, h: 0.5, head: 'round' },
      top: 'crenel',
      quoins: true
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
