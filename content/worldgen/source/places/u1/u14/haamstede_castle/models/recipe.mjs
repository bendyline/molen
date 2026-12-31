// Haamstede Castle: Moated Zeeland castle in dark red brick: a tall gabled house with stepped gables, two slim towers with pointed slate spires, battlements and a stone gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haamstede_castle',
  title: 'Haamstede Castle',
  anchor: [3.74191421,51.69769689],
  heading: 2.29061004,
  description: 'Moated Zeeland castle in dark red brick: a tall gabled house with stepped gables, two slim towers with pointed slate spires, battlements and a stone gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '96503c', roof: '50565f', trim: 'c9c0ad', base: '7d4737', glass: '2f3a42', door: '26221e' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'brick' },
  masses: [
    {
      of: { rect: [-11.8,0.2,9.8,21,0] },
      h: 11.4,
      floors: 3,
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, surround: 'lintel', frame: 'eeeae0' },
      roof: { type: 'gable', pitch: 55, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [1,-6,16,8.3,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, surround: 'lintel', frame: 'eeeae0' },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'gable', pitch: 48, verge: 'stepped' }
    },
    {
      of: { rect: [-3,4.4,7.6,8.6,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, surround: 'lintel', frame: 'eeeae0' },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [11.2,-3.4,10,9.8,0] },
      h: 9.8,
      floors: 3,
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, surround: 'lintel', frame: 'eeeae0' },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-5.6,7.4],
      w: 4,
      h: 16,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      top: 'pyramid',
      topH: 5.4,
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      at: [6.6,0.2],
      w: 4.4,
      h: 14.4,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      top: 'pyramid',
      topH: 5.6,
      finial: 'spire',
      y: 0.02
    },
    { t: 'gate', at: [1.4,10.6], w: 7.4, h: 6.4, thick: 1.2, arches: [{"w":3,"h":4.2}], crenel: true, color: '96503c' },
    { t: 'relief', mass: 2, edge: 0, y: 6, w: 2.4, h: 1.4 },
    { t: 'wall', path: [[-17,13.6],[-2.4,11.4]], thick: 0.6, h: 2.6 },
    { t: 'wall', path: [[5.2,10.6],[18,9],[18,1.6]], thick: 0.6, h: 2.6 },
    { t: 'chimneys', at: [[-11.8,5,19.6,1,0.8],[3,-6,16.5,0.9,0.9]] }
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
