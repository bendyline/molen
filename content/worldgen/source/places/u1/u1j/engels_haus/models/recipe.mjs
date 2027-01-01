// Engels-Haus: The Engels-Haus in Wuppertal: a house clad in dark grey slate with white-framed windows and green shutters, a two-storey mansard roof with small white dormers, and a stair up to the door over a stone basement.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'engels_haus',
  title: 'Engels-Haus',
  anchor: [7.1906913,51.2663742],
  heading: 0.441486,
  description: 'The Engels-Haus in Wuppertal: a house clad in dark grey slate with white-framed windows and green shutters, a two-storey mansard roof with small white dormers, and a stair up to the door over a stone basement.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.6,7.47],[5.52,7.56],[5.76,-7.4],[-5.59,-7.4]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '50565e', trim: 'e8e6de', roof: '5e636b', base: 'a09684', glass: '343c42', door: '243a30' },
  mat: { wall: 'slate', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 8.2,
      floors: [1.6,3.4,3.2],
      face: {
        bay: 2.85,
        w: 1.15,
        h: 0.68,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'flat',
        trim: 'e8e6de',
        frame: 'e8e6de',
        shutters: { color: '2f6a44', kind: 'panel' },
        rows: { "0": 'blank' }
      },
      base: { h: 1.6, color: 'a09684' },
      cornice: 'classical',
      roof: { type: 'gambrel', lower: 1.6, lowerRise: 3.3, upper: 32, gables: [0,2], gableColor: '50565e', over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 1.5, h: 3.1, y: 1.6, surround: 'flat', color: '243a30' },
    { t: 'box', at: [6.55,0,0.05], size: [1.4,1.6,2.2], color: 'a09684', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-1.2], size: [1.4,1.4,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-1.5], size: [1.4,1.2,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-1.8], size: [1.4,1,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-2.1], size: [1.4,0.8,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-2.4], size: [1.4,0.6,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-2.7], size: [1.4,0.4,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,-3], size: [1.4,0.2,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,1.3], size: [1.4,1.4,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,1.6], size: [1.4,1.2,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,1.9], size: [1.4,1,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,2.2], size: [1.4,0.8,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,2.5], size: [1.4,0.6,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,2.8], size: [1.4,0.4,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    { t: 'box', at: [6.55,0,3.1], size: [1.4,0.2,0.32], color: 'b0a894', deg: 0, slot: 'base' },
    {
      t: 'rods',
      color: '26282a',
      lines: [
        [[7.2,2.55,0.05],[7.2,2.55,-1.05],0.05],
        [[7.2,2.55,-1.05],[7.2,1.2,-3.15],0.05],
        [[7.2,1.6,-1.05],[7.2,2.55,-1.05],0.04],
        [[7.2,0.8,-2.05],[7.2,1.9,-2.05],0.04],
        [[7.2,0.2,-3.15],[7.2,1.2,-3.15],0.04],
        [[7.2,2.55,0.05],[7.2,2.55,1.15],0.05],
        [[7.2,2.55,1.15],[7.2,1.2,3.25],0.05],
        [[7.2,1.6,1.15],[7.2,2.55,1.15],0.04],
        [[7.2,0.8,2.15],[7.2,1.9,2.15],0.04],
        [[7.2,0.2,3.25],[7.2,1.2,3.25],0.04]
      ]
    },
    { t: 'dormers', mass: 0, edges: [1,3], n: 3, w: 1.3, h: 1.5, in: 0.3, roof: 'gable', color: 'e8e6de' },
    { t: 'chimneys', at: [[-1,-3.6,15,1,0.8],[-1,3.6,15,1,0.8]], color: '4a4a4c' }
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
