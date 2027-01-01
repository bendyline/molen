// National Field of Honour: The grey stone gatehouse of the veterans’ cemetery: a wide arch over the drive between two canted towers with parapets, and a low lodge on each side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_field_of_honour',
  title: 'National Field of Honour',
  anchor: [-73.83740647,45.44459786],
  heading: -16,
  description: 'The grey stone gatehouse of the veterans’ cemetery: a wide arch over the drive between two canted towers with parapets, and a low lodge on each side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c8d86', trim: 'b9b8b0', roof: '56544e', base: '6f7069', glass: '222a30', door: '3a2a22' },
  mat: { wall: 'stone_granite', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-8.6,3.2],[-5.4,3.2],[-4.3,2.1],[-4.3,-2.1],[-5.4,-3.2],[-8.6,-3.2],[-9.7,-2.1],[-9.7,2.1]] },
      h: 9,
      y: 0.02,
      floors: 2,
      face: { bay: 3, w: 1.3, h: 0.42, lights: [2,2], surround: 'lintel' },
      base: { h: 0.7 },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: 'b9b8b0' }
    },
    {
      of: { ring: [[5.4,3.2],[8.6,3.2],[9.7,2.1],[9.7,-2.1],[8.6,-3.2],[5.4,-3.2],[4.3,-2.1],[4.3,2.1]] },
      h: 9,
      y: 0.02,
      floors: 2,
      face: { bay: 3, w: 1.3, h: 0.42, lights: [2,2], surround: 'lintel' },
      base: { h: 0.7 },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: 'b9b8b0' }
    },
    {
      of: { ring: [[-4.3,2.4],[4.3,2.4],[4.3,-2.4],[-4.3,-2.4]] },
      y: 5.7,
      h: 2.5,
      floors: 1,
      face: { style: 'slits', bay: 1.2, w: 0.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'b9b8b0' }
    },
    {
      of: { ring: [[-2.4,2.45],[2.4,2.45],[2.4,-2.45],[-2.4,-2.45]] },
      y: 8.2,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.2, coping: 'b9b8b0' }
    },
    {
      of: { ring: [[-14,2],[-9.6,2],[-9.6,-2.6],[-14,-2.6]] },
      h: 4.6,
      y: 0.02,
      floors: 1,
      face: { bay: 2.2, w: 1, h: 0.4 },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'b9b8b0' }
    },
    {
      of: { ring: [[9.6,2],[14,2],[14,-2.6],[9.6,-2.6]] },
      h: 4.6,
      y: 0.02,
      floors: 1,
      face: { bay: 2.2, w: 1, h: 0.4 },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'b9b8b0' }
    }
  ],
  parts: [
    { t: 'gate', at: [0,0], w: 8.7, h: 5.7, thick: 4.8, arches: [{"w":7.4,"h":4.9,"head":"segment"}], trim: 'b9b8b0' },
    { t: 'flag', at: [-19,4], y: 0, h: 14, color: 'c8302c' }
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
