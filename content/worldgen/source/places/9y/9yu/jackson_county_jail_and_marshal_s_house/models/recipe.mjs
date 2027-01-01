// Jackson County Jail and Marshal's House: The 1859 Jail and Marshal’s House in Independence: a two-storey red brick house on the street with pale stone lintels, dark green shutters and door and a white cornice, with the limestone cell block of the jail behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jackson_county_jail_and_marshal_s_house',
  title: 'Jackson County Jail and Marshal\'s House',
  anchor: [-94.41535902,39.09347673],
  heading: 0,
  description: 'The 1859 Jail and Marshal’s House in Independence: a two-storey red brick house on the street with pale stone lintels, dark green shutters and door and a white cornice, with the limestone cell block of the jail behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '96503f', wall2: 'bfb096', trim: 'e0dccd', base: 'a89c84', roof: '5a5752', glass: '2c3236', door: '45594a' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-14.9,6.9],[-8.3,7.1],[-8.3,4],[-4,4.2],[-4,-6.2],[-14.6,-6.6]] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.8,
        w: 0.95,
        h: 1.85,
        lights: [3,3],
        surround: 'lintel',
        trim: 'd8d0bc',
        frame: 'e4e0d4',
        sillAt: 0.22,
        shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
      },
      faces: { "5": 'blank' },
      base: { h: 0.8, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'e0dccd',
      roof: { type: 'gable', pitch: 27, over: 0.25, dir: 90 }
    },
    {
      of: { ring: [[-4,3.7],[14.9,4.8],[15.3,-5.4],[-4,-6.2]] },
      h: 5.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'slits', bay: 3.8, w: 0.7, h: 0.9 },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.867,
      y: 1.05,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.659,
      y: 1.05,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.452,
      y: 1.05,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.244,
      y: 1.05,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.867,
      y: 4.45,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.659,
      y: 4.45,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.452,
      y: 4.45,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.244,
      y: 4.45,
      w: 0.95,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.081,
      y: 4.45,
      w: 0.8,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      shutters: { color: '26402f', kind: 'louvre', w: 0.4 }
    },
    {
      t: 'boxes',
      at: [[-14.63,1.05,-5.54,0.1,1.8,0.44],[-14.56,1.05,-4.06,0.1,1.8,0.44],[-14.49,1.05,-2.74,0.1,1.8,0.44],[-14.41,1.05,-1.26,0.1,1.8,0.44],[-14.34,1.05,0.06,0.1,1.8,0.44],[-14.26,1.05,1.54,0.1,1.8,0.44],[-14.19,1.05,2.86,0.1,1.8,0.44],[-14.11,1.05,4.34,0.1,1.8,0.44],[-14.63,4.45,-5.54,0.1,1.8,0.44],[-14.56,4.45,-4.06,0.1,1.8,0.44],[-14.49,4.45,-2.74,0.1,1.8,0.44],[-14.41,4.45,-1.26,0.1,1.8,0.44],[-14.34,4.45,0.06,0.1,1.8,0.44],[-14.26,4.45,1.54,0.1,1.8,0.44],[-14.19,4.45,2.86,0.1,1.8,0.44],[-14.11,4.45,4.34,0.1,1.8,0.44],[-14.07,4.45,5.06,0.1,1.8,0.44],[-13.99,4.45,6.54,0.1,1.8,0.44]],
      color: '45594a'
    },
    { t: 'door', mass: 0, edge: 5, u: 0.91, w: 1.15, h: 3, color: '45594a', surround: 'lintel' },
    { t: 'boxes', at: [[-15.55,3.05,4.6,1.1,0.06,0.06]], color: '1f1f1f' },
    { t: 'box', at: [-15.75,2,4.6], size: [0.7,1,0.1], color: '1d2a44' },
    { t: 'chimneys', at: [[-9.5,-5.9,11.3,1,0.7,0],[-9.5,6,11.3,1,0.7,0]], pots: false }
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
