// Pacific Northwest Naval Air Museum: The Pacific Northwest Naval Air Museum on SE Pioneer Way in Oak Harbor: a plain tan metal-clad building with a low gable and a large white board with the museum name high on its end wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pacific_northwest_naval_air_museum',
  title: 'Pacific Northwest Naval Air Museum',
  anchor: [-122.65463237,48.28819035],
  heading: 78.69,
  description: 'The Pacific Northwest Naval Air Museum on SE Pioneer Way in Oak Harbor: a plain tan metal-clad building with a low gable and a large white board with the museum name high on its end wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[13.85,9.79],[13.93,-9.85],[-14.05,-9.76],[-13.93,9.91]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'aaa48e', trim: '8c887a', roof: '8f908a', base: '77736a', glass: '34424a', door: '5a5e5c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'modern', bay: 4, w: 1.2, h: 1.1, sillAt: 0.2 } },
      base: { h: 0.4, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 11, gables: [0,2], over: 0.2 }
    }
  ],
  parts: [
    { t: 'box', at: [14.02,3.25,0], size: [0.14,3.15,13.6], color: 'eeeee8' },
    {
      t: 'sign',
      at: [14.14,-0.6],
      deg: -90,
      y: 3.6,
      h: 1.1,
      text: 'PACIFIC NORTHWEST\nNAVAL AIR MUSEUM',
      color: '1e2c48',
      w: 11.4,
      weight: 0.18
    },
    {
      t: 'rods',
      lines: [[[14.15,4.4,6.3],[14.15,5.5,5.8],0.09],[[14.15,4.4,6.3],[14.15,4.2,5.4],0.09]],
      color: '1e3c6a'
    },
    { t: 'door', edge: 0, u: 0.2, w: 1.8, h: 2.5, lights: [2,1] },
    { t: 'window', mass: 0, edge: 0, x: 14.5, y: 0.9, w: 1, h: 1.2, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'window', mass: 0, edge: 0, x: 17.2, y: 0.9, w: 1, h: 1.2, head: 'flat', surround: 'flat', lights: [2,2] }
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
