// Sand Point Light: The 1867 Sand Point light at Escanaba: a white-painted brick keeper’s house with a red gable roof and a white end chimney, and a square white tower built against its landward gable with a black gallery, black lantern and red cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sand_point_light',
  title: 'Sand Point Light',
  anchor: [-87.0443251,45.7446814],
  heading: 0.044492,
  description: 'The 1867 Sand Point light at Escanaba: a white-painted brick keeper’s house with a red gable roof and a white end chimney, and a square white tower built against its landward gable with a black gallery, black lantern and red cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f0eee8', trim: 'f3f1ea', roof: '8a332c', base: 'd6d2c8', glass: '38434a', door: '6a6e70' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0.9,0,7.6,9.2,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'georgian', bay: 2.3, w: 0.9, h: 0.55, surround: 'lintel', trim: 'f3f1ea', lights: [2,3] },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-3.3,0,3.5,3.5,0] },
      y: 0.02,
      h: 10.6,
      floors: [3,2.7,2.5,2.4],
      face: { style: 'georgian', bay: 3, w: 0.85, h: 0.55, surround: 'lintel', trim: 'f3f1ea', lights: [2,3], n: 1 },
      faces: { "1": 'blank' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-3.3,0],
      y: 10.6,
      h: 0.25,
      r: 1.7,
      top: 1.7,
      n: 4,
      deg: 0,
      door: false,
      windows: false,
      gallery: { out: 0.55, style: 'plain', color: '22252a' },
      iron: '22252a',
      lantern: { r: 1.35, h: 2, n: 8, color: '22252a', sillColor: '22252a', roof: '22252a', top: 'dome', rise: 0.75, vane: true }
    },
    { t: 'turned', at: [-3.3,0], n: 8, slot: 'roof', layers: [[13.55,0.42],[13.85,0.46],[14.2,0.1]] },
    { t: 'door', mass: 1, edge: 3, w: 1.1, h: 2.4, color: '6a6e70', steps: 2 },
    { t: 'chimneys', at: [[4.2,0,10,1,1.5,0]], color: 'f0eee8' },
    { t: 'wall', path: [[-9,-9],[10,-9],[12,7]], h: 1, thick: 0.1, color: 'f3f1ea', slot: 'trim' }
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
