// Lulin Observatory: The Lulin Observatory on its ridge in Nantou: a low pale green building with a teal metal roof and, at one end, a white faceted rotating dome with a slit on a higher block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lulin_observatory',
  title: 'Lulin Observatory',
  anchor: [120.872626,23.4693569],
  heading: -90,
  description: 'The Lulin Observatory on its ridge in Nantou: a low pale green building with a teal metal roof and, at one end, a white faceted rotating dome with a slit on a higher block.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'b7c4b0', trim: 'e8e8e0', roof: '4e807a', glass: '33404a', door: '7a8a80', wall2: 'e6e8e4' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', wall2: 'metal_painted' },
  masses: [
    {
      of: { rect: [-4.4,0.3,14,8,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1, frame: 'e8e8e0' },
      base: { h: 0.3, color: '8a9086' },
      roof: { type: 'gable', pitch: 22, over: 0.4, dir: 0 }
    },
    {
      of: { rect: [7,0.1,9.2,10.8,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, frame: 'e8e8e0' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, u: 0.72, w: 2.4, depth: 1.5, y: 2.5, color: '4e807a' },
    { t: 'door', mass: 0, edge: 0, u: 0.72, w: 1.5, h: 2.3, color: 'e8e8e0' },
    { t: 'turned', slot: 'wall2', at: [7,0.1], n: 8, deg: 22.5, color: 'e8eae6', layers: [[4.55,3.75],[7,3.75]] },
    {
      t: 'turned',
      slot: 'wall2',
      at: [7,0.1],
      n: 10,
      color: 'f0f1ee',
      layers: [[7,3.85],[8.6,3.55],[9.8,2.6],[10.5,1.4],[10.65,0.15]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '9aa2a4',
      faces: [
        [[6.45,7,4.1],[7.55,7,4.1],[7.55,8.65,3.72],[6.45,8.65,3.72]],
        [[6.45,8.65,3.72],[7.55,8.65,3.72],[7.55,9.9,2.75],[6.45,9.9,2.75]],
        [[6.45,9.9,2.75],[7.55,9.9,2.75],[7.55,10.75,1.4],[6.45,10.75,1.4]]
      ]
    },
    {
      t: 'rods',
      color: 'c8ccca',
      lines: [
        [[5.8,10.6,-0.8],[5.8,11.4,-0.8],0.05],
        [[6.4,10.6,-0.8],[6.4,11.4,-0.8],0.05],
        [[7,10.6,-0.8],[7,11.4,-0.8],0.05],
        [[7.6,10.6,-0.8],[7.6,11.4,-0.8],0.05],
        [[8.2,10.6,-0.8],[8.2,11.4,-0.8],0.05],
        [[5.8,11.4,-0.8],[8.2,11.4,-0.8],0.06]
      ],
      near: 1
    },
    {
      t: 'turned',
      slot: 'wall2',
      at: [-14.2,1.2],
      n: 16,
      color: 'e4e4da',
      layers: [[0,1.7],[1.5,1.7],[1.6,1.8],[2.6,1.5],[3.2,0.8],[3.4,0.1]]
    },
    { t: 'rods', color: '8a8e8a', lines: [[[-10,4,-3.4],[-10,10,-3.4],0.07],[[-9,4,-3.4],[-9,7.5,-3.4],0.05]], near: 1 }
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
