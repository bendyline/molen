// Aalholm: Aalholm castle on its islet: red brick ranges with steep tiled roofs and stepped gables round small courts, and a tall square tower with a pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aalholm',
  title: 'Aalholm',
  anchor: [11.72348608,54.66466828],
  heading: 15.322,
  description: 'Aalholm castle on its islet: red brick ranges with steep tiled roofs and stepped gables round small courts, and a tall square tower with a pyramid roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9a5340', trim: 'd8c9ae', base: '7d756a', roof: 'a4503a', glass: '2d353c', door: '4a2e20' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[38.6,-18.7],[-37.9,-18.7],[-37.9,-8.8],[38.6,-8.8]] },
      h: 11,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[-11.1,-9],[-24.8,-9],[-24.8,18.3],[-11.1,18.3]] },
      h: 10.5,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[22.3,-9],[13,-9],[13,17.6],[22.3,17.6]] },
      h: 10.5,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[40.6,-9],[29.2,-9],[29.2,18.2],[40.6,18.2]] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[-24.4,6],[-37.8,6],[-37.8,17.5],[-24.4,17.5]] },
      h: 8.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[-35,-9],[-40.8,-9],[-40.8,12],[-35,12]] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[29.6,8.4],[21.9,8.4],[21.9,17.4],[29.6,17.4]] },
      h: 8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[13.3,-9.4],[-11.4,-9.4],[-11.4,-4.8],[13.3,-4.8]] },
      h: 8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e2d4',
        trim: 'd8c9ae',
        glass: '2d353c'
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[-27.6,-19],[-38.4,-19],[-38.4,-8],[-27.6,-8]] },
      y: 0.02,
      h: 23,
      floors: [4.5,4,4,4,3.5,3],
      face: { style: 'romanesque', bay: 4.2, w: 1, h: 0.45 },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'pyramid', rise: 8, over: 0.7, finial: 'spire' }
    },
    {
      of: { circle: [-10,-6,2.2,8,22.5] },
      h: 17,
      floors: 5,
      face: { style: 'slits', bay: 2.4, w: 0.45 },
      cornice: 'band',
      roof: { type: 'cone', rise: 6, over: 0.4, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'door', mass: 7, edge: 2, w: 2.4, h: 3.4, head: 'round', surround: 'arch', steps: 2 },
    {
      t: 'chimneys',
      at: [[-20,-13.7,17.8,1.2,1],[-2,-13.7,17.8,1.2,1],[12,-13.7,17.8,1.2,1],[28,-13.7,17.8,1.2,1],[35,-13.7,17.8,1.2,1]]
    },
    { t: 'flag', at: [-33,-13.5], y: 30, h: 5 }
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
