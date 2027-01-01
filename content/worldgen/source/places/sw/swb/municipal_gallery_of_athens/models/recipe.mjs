// Municipal Gallery of Athens: The Municipal Gallery of Athens at Metaxourgeio: a neoclassical corner pavilion with a grey rusticated ground floor, tall framed windows and two iron balconies, between two long yellow wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'municipal_gallery_of_athens',
  title: 'Municipal Gallery of Athens',
  anchor: [23.71920189,37.98349706],
  heading: -29.745,
  description: 'The Municipal Gallery of Athens at Metaxourgeio: a neoclassical corner pavilion with a grey rusticated ground floor, tall framed windows and two iron balconies, between two long yellow wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-27.69,21.7],[-13.27,22.07],[-13.42,13.32],[-17.41,13.2],[-17.42,-11.46],[-14.14,-11.49],[-14.2,-10.44],[16.98,-10.46],[16.88,-10.3],[27.01,-10.47],[27.05,-22.38],[23.89,-22.56],[23.8,-22.39],[2.18,-22.49],[2.2,-21.12],[-13.82,-21.06],[-13.85,-22.44],[-26.93,-22.32]]
    }
  ],
  parts: []
};

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'dab96c', wall2: 'b9b5ab', trim: 'e8e4da', roof: 'a35b41', base: 'aaa69c', glass: '33302c', door: '5a3428' },
  mat: { wall: 'stucco', wall2: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 7.8,
      floors: [4,3.8],
      face: { style: 'georgian', bay: 3.2, w: 0.95, h: 0.55, surround: 'none', lights: [2,2] },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.35 }
    },
    {
      of: { rect: [21.975,-16.425,10.75,12.65,0] },
      h: 4.5,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.35,
        h: 0.8,
        sillAt: 0.05,
        surround: 'flat',
        sill: false,
        lights: [2,4],
        frame: '5a3428'
      },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' },
      y: 0
    },
    {
      of: { rect: [21.975,-16.425,10.45,12.350000000000001,0] },
      y: 4.5,
      h: 5,
      floors: 1,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.68, sillAt: 0.08, surround: 'hood', lights: [2,3], frame: '5a3428' },
      cornice: 'classical',
      corniceColor: 'e8e4da',
      roof: { type: 'hip', pitch: 17, over: 0.45 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [0.95,1.45,1.95,2.45,2.95,3.45,3.95], h: 0.07, d: 0.015, color: '8e8a81', near: 2 },
    { t: 'balcony', mass: 2, edge: 1, y: 0.25, w: 2.8, depth: 0.9, color: 'd9d4c8' },
    { t: 'balcony', mass: 2, edge: 2, y: 0.25, w: 2.8, depth: 0.9, color: 'd9d4c8' },
    {
      t: 'rods',
      color: 'cccccc',
      lines: [[[19.3,5.6,-22.7],[19.3,7.6,-23.7],0.04],[[18.7,5.6,-22.7],[18.7,7.6,-23.7],0.04]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6fb5',
      faces: [[[18.7,7.6,-23.7],[18.7,6,-23.45],[18.72,6,-23.1],[18.72,7.6,-23.3]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a83a32',
      faces: [[[19.3,7.6,-23.7],[19.3,6,-23.45],[19.32,6,-23.1],[19.32,7.6,-23.3]]]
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
