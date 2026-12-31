// Hotel Jerome: A three-storey red brick hotel of 1889 in Aspen with round-arched top windows, dark green-grey cornices, a tall patterned parapet and a balconied entrance porch with a flag above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_jerome',
  title: 'Hotel Jerome',
  anchor: [-106.81943803,39.19101559],
  heading: -76.43,
  description: 'A three-storey red brick hotel of 1889 in Aspen with round-arched top windows, dark green-grey cornices, a tall patterned parapet and a balconied entrance porch with a flag above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a85a42', trim: 'cfc2a8', roof: '4e4a44', base: '8a7260', glass: '2d363a', door: '4a3226', wall2: '96503c' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-13.3,10.6],[17.4,10.6],[17.4,-10.6],[-13.3,-10.6]] },
      h: 13,
      floors: [4.6,4.2,4.2],
      face: {
        bay: 3,
        w: 1.4,
        h: 0.62,
        surround: 'lintel',
        rows: { "0": { style: 'shop', bay: 4.2, w: 3 }, "2": { head: 'round', surround: 'arch' } }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: '4f5d57',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-13.55,-10.6],[17.4,-10.6],[17.4,-16.8],[-13.55,-16.8]] },
      h: 13.02,
      y: 0.02,
      floors: [4.6,4.2,4.2],
      face: { bay: 2.3, w: 1.15, h: 0.62, surround: 'lintel', rows: { "0": { style: 'shop', bay: 5, w: 3.6 } } },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: '4f5d57',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-13.55,16.8],[17.4,16.8],[17.4,10.6],[-13.55,10.6]] },
      h: 13.02,
      y: 0.02,
      floors: [4.6,4.2,4.2],
      face: { bay: 2.3, w: 1.15, h: 0.62, surround: 'lintel', rows: { "0": { style: 'shop', bay: 5, w: 3.6 } } },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: '4f5d57',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-13.45,16.7],[17.3,16.7],[17.3,-16.7],[-13.45,-16.7]] },
      y: 13.3,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 1.3, w: 0.6, h: 0.5, glass: '7a3e30' },
      base: false,
      cornice: 'band',
      corniceColor: 'a85a42',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 3, w: 6.4, y: 4.6, h: 0.5, d: 0.18, color: '4f5d57' },
    { t: 'relief', mass: 2, edge: 3, w: 6.4, y: 4.6, h: 0.5, d: 0.18, color: '4f5d57' },
    { t: 'canopy', mass: 0, edge: 3, x: 12.4, w: 8.4, depth: 3.6, y: 4.1, thick: 0.7, color: '4f5d57' },
    {
      t: 'rods',
      color: '3f4a46',
      lines: [
        [[-16.7,0,-0.2],[-16.7,4.2,-0.2],0.14],
        [[-16.7,4.8,-0.2],[-16.7,5.8,-0.2],0.06],
        [[-16.7,0,-5],[-16.7,4.2,-5],0.14],
        [[-16.7,4.8,-5],[-16.7,5.8,-5],0.06],
        [[-16.7,5.8,-6],[-16.7,5.8,2.2],0.07],
        [[-16.7,4.8,-6],[-16.7,5.8,-6],0.04],
        [[-16.7,4.8,-5],[-16.7,5.8,-5],0.04],
        [[-16.7,4.8,-4],[-16.7,5.8,-4],0.04],
        [[-16.7,4.8,-3],[-16.7,5.8,-3],0.04],
        [[-16.7,4.8,-2],[-16.7,5.8,-2],0.04],
        [[-16.7,4.8,-1],[-16.7,5.8,-1],0.04],
        [[-16.7,4.8,0],[-16.7,5.8,0],0.04],
        [[-16.7,4.8,1],[-16.7,5.8,1],0.04],
        [[-16.7,4.8,2],[-16.7,5.8,2],0.04]
      ]
    },
    { t: 'door', mass: 0, edge: 3, x: 12.4, w: 2.6, h: 3.4 },
    { t: 'flag', at: [-12.6,-1.8], y: 15.5, h: 6, color: 'b3352f' }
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
