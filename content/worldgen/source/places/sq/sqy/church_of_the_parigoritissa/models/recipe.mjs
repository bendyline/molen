// Church of the Parigoritissa: Thirteenth-century church at Arta: a tall square block of banded stone and brick with two rows of paired arched windows, carrying five eight-sided domed drums and a small open lantern on its flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_parigoritissa',
  title: 'Church of the Parigoritissa',
  anchor: [20.98350107,39.15874425],
  heading: 164.7448813,
  description: 'Thirteenth-century church at Arta: a tall square block of banded stone and brick with two rows of paired arched windows, carrying five eight-sided domed drums and a small open lantern on its flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[11.75,-11.19],[-10.31,-12.17],[-11.42,11.28],[10.91,12.09]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'bd8a5c', trim: 'd8bd94', roof: 'a4584a', base: 'a58560', glass: '241c18', door: '5a2e22' },
  mat: { wall: 'stone_sandstone', trim: 'brick', roof: 'tile_ceramic', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 15.6,
      floors: [6.2,4.7,4.7],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2.3,
        h: 0.62,
        sillAt: 0.18,
        lights: [2,1],
        surround: 'arch',
        trim: '9c4a36',
        frame: 'd8bd94',
        glass: '241c18',
        rows: { "0": 'blank' }
      },
      base: { h: 0.6 },
      courses: [1,2],
      courtFace: 'blank',
      cornice: 'corbel',
      roof: { type: 'hip', rise: 0.9, over: 0.35 }
    },
    {
      of: { circle: [7.4,-7.6,2.7,8,22.5] },
      y: 15.6,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 1.89, w: 0.918, h: 0.66, surround: 'arch', trim: '9c4a36', glass: '241c18' },
      base: false,
      cornice: 'corbel',
      color: 'ad6a47',
      roof: { type: 'pyramid', rise: 1.4, over: 0.3, color: 'a45a40' }
    },
    {
      of: { circle: [-7,-8,2.7,8,22.5] },
      y: 15.6,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 1.89, w: 0.918, h: 0.66, surround: 'arch', trim: '9c4a36', glass: '241c18' },
      base: false,
      cornice: 'corbel',
      color: 'ad6a47',
      roof: { type: 'pyramid', rise: 1.4, over: 0.3, color: 'a45a40' }
    },
    {
      of: { circle: [7,8.2,2.7,8,22.5] },
      y: 15.6,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 1.89, w: 0.918, h: 0.66, surround: 'arch', trim: '9c4a36', glass: '241c18' },
      base: false,
      cornice: 'corbel',
      color: 'ad6a47',
      roof: { type: 'pyramid', rise: 1.4, over: 0.3, color: 'a45a40' }
    },
    {
      of: { circle: [-7.4,7.8,2.7,8,22.5] },
      y: 15.6,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 1.89, w: 0.918, h: 0.66, surround: 'arch', trim: '9c4a36', glass: '241c18' },
      base: false,
      cornice: 'corbel',
      color: 'ad6a47',
      roof: { type: 'pyramid', rise: 1.4, over: 0.3, color: 'a45a40' }
    },
    {
      of: { circle: [0,0,4,8,22.5] },
      y: 15.6,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1.36, h: 0.66, surround: 'arch', trim: '9c4a36', glass: '241c18' },
      base: false,
      cornice: 'corbel',
      color: 'ad6a47',
      roof: { type: 'pyramid', rise: 2, over: 0.3, color: 'a45a40' }
    },
    {
      of: { circle: [7.6,0.2,2,8,22.5] },
      y: 15.6,
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 1.4, w: 0.68, h: 0.66, surround: 'arch', trim: '9c4a36', glass: '0e0c0a' },
      base: false,
      cornice: 'corbel',
      color: 'ad6a47',
      roof: { type: 'pyramid', rise: 1.2, over: 0.3, color: 'a45a40' }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 0,
      edges: 'all',
      ys: [1.6,3,4.4,5.8,7,8.4,9.8,11.7,13.1,14.5],
      h: 0.22,
      d: 0.06,
      color: '9c4a36',
      near: 2
    },
    { t: 'door', mass: 0, edge: 3, w: 2, h: 3.4, color: '6a3424' }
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
