// Dudhope Castle: A white harled castle of four storeys with round corner towers under conical slate roofs, two slim towers flanking the entrance, and a clock cupola with a bell turret above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dudhope_castle',
  title: 'Dudhope Castle',
  anchor: [-2.98408386,56.46433007],
  heading: -18.43494882,
  description: 'A white harled castle of four storeys with round corner towers under conical slate roofs, two slim towers flanking the entrance, and a clock cupola with a bell turret above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f5f2ea', trim: '8d8272', roof: '4a4e57', base: 'b4aea2', glass: '2f3840', door: '453022', wall2: 'b9ab90' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[7.4,-14.6],[16.2,-14.4],[15.7,15.2],[7.6,14.6]] },
      h: 11.4,
      floors: 4,
      face: { style: 'georgian', bay: 3.1, w: 1, h: 0.52, surround: 'flat', sill: true, lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25 }
    },
    {
      of: { ring: [[-16.4,4.2],[7.8,6],[7.6,14.6],[-14.6,13.4],[-16.6,11.2]] },
      h: 11.3,
      floors: 4,
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.5, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [11.6,-14.8,9.4,3,0] },
      h: 11,
      floors: 4,
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.5 },
      roof: { type: 'gable', pitch: 40, dir: 90 },
      y: 0.02
    },
    {
      of: { circle: [15.6,-15.1,2.35,16,0] },
      h: 11.8,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 0.7, h: 0.42, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 4.8, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [16.1,15.7,2.35,16,0] },
      h: 11.8,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 0.7, h: 0.42, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 4.8, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [-16.4,13.4,2.2,16,0] },
      h: 11.8,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 0.7, h: 0.42, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 4.8, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [16.3,-2.8,1.6,14,0] },
      h: 12,
      floors: 4,
      face: { style: 'georgian', bay: 3.2, w: 0.55, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 3.6, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [16.3,3,1.6,14,0] },
      h: 12,
      floors: 4,
      face: { style: 'georgian', bay: 3.2, w: 0.55, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 3.6, finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', at: [16.25,0.1], deg: -90, w: 1.8, h: 2.9, head: 'round', surround: 'arch', color: '453022' },
    { t: 'box', at: [15.9,11.4,0.1], size: [0.7,3,3.6], slot: 'wall' },
    { t: 'sheet', color: 'f5f2ea', faces: [[[16.25,14.4,-1.7],[16.25,14.4,1.9],[16.25,16,0.1]]] },
    { t: 'clock', at: [16.32,0.1], deg: -90, y: 13, r: 0.85 },
    { t: 'box', at: [15.2,15,0.1], size: [1.6,2.2,1.6], slot: 'wall2' },
    { t: 'dome', at: [15.2,0.1], y: 17.2, r: 0.9, n: 8, columns: 8, drum: 1.5, rise: 1, finial: 'vane', finialH: 1.2 },
    {
      t: 'chimneys',
      at: [[11.8,-11,18.6,2.4,1,0],[11.8,11.5,18.6,2.4,1,0],[11.8,-5.5,17.6,1.6,0.9,0],[-6,9.6,17.6,1,1.8,0],[-15,8,17.6,2,1,0]],
      pots: 3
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
