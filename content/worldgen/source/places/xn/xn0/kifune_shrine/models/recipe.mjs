// Kifune Shrine: Kifune Shrine in the valley north of Kyoto: light timber halls on a stone terrace with dark bark-toned roofs, a gabled porch with a humped eave toward the path, stone steps and a row of red wooden lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kifune_shrine',
  title: 'Kifune Shrine',
  anchor: [135.76289859,35.12167116],
  heading: 0,
  description: 'Kifune Shrine in the valley north of Kyoto: light timber halls on a stone terrace with dark bark-toned roofs, a gabled porch with a humped eave toward the path, stone steps and a row of red wooden lanterns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'a9865e', trim: '6e5238', roof: '57514c', base: '8d897e', glass: '33291f', door: '4a3624' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.6,4.5,14,25,0] },
      y: 1.2,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.66, frame: '6e5238' },
      faces: { "3": 'blank' },
      pilasters: { bay: 3, w: 0.3, d: 0.18, color: '6e5238' },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', pitch: 34, dir: 90, over: 2, lift: 0.8, gableColor: 'a9865e', cap: '45403c' }
    },
    {
      of: { rect: [-4.7,-14,7.4,9.4,0] },
      y: 1.2,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.66, frame: '6e5238' },
      pilasters: { bay: 3, w: 0.3, d: 0.18, color: '6e5238' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 36, dir: 90, over: 1.2, gableColor: 'a9865e', verge: 'board' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.2,0,3], size: [17.4,1.2,31], color: '8d897e' },
    { t: 'box', at: [-4.7,0,-15.6], size: [8.4,1.2,6.4], color: '8d897e' },
    {
      t: 'karahafu',
      mass: 0,
      edge: 1,
      x: 12.5,
      w: 7,
      depth: 2.6,
      y: 3,
      rise: 1,
      color: '57514c',
      trim: 'c0a460',
      wood: 'a9865e',
      posts: 0.18
    },
    { t: 'door', mass: 0, edge: 1, x: 12.5, w: 3, h: 2.7, color: '3c2c1e' },
    {
      t: 'boxes',
      at: [[8.75,0,4.5,0.45,1.2,9],[9.2,0,4.5,0.45,0.8999999999999999,9],[9.65,0,4.5,0.45,0.6,9],[10.1,0,4.5,0.45,0.30000000000000004,9]],
      color: '9c988c'
    },
    { t: 'balustrade', mass: 1, y: 0, h: 0.7, color: 'a8402a', near: 1 },
    { t: 'box', at: [11.4,0,-12], size: [0.2,1.9,0.2], color: 'a8402a' },
    { t: 'box', at: [11.4,1.9,-12], size: [0.5,0.55,0.5], color: '3a2a20' },
    { t: 'box', at: [11.4,2.45,-12], size: [0.75,0.14,0.75], color: 'a8402a' },
    { t: 'box', at: [11.4,0,-9], size: [0.2,1.9,0.2], color: 'a8402a' },
    { t: 'box', at: [11.4,1.9,-9], size: [0.5,0.55,0.5], color: '3a2a20' },
    { t: 'box', at: [11.4,2.45,-9], size: [0.75,0.14,0.75], color: 'a8402a' },
    { t: 'box', at: [11.4,0,-6], size: [0.2,1.9,0.2], color: 'a8402a' },
    { t: 'box', at: [11.4,1.9,-6], size: [0.5,0.55,0.5], color: '3a2a20' },
    { t: 'box', at: [11.4,2.45,-6], size: [0.75,0.14,0.75], color: 'a8402a' },
    { t: 'box', at: [11.4,0,-3], size: [0.2,1.9,0.2], color: 'a8402a' },
    { t: 'box', at: [11.4,1.9,-3], size: [0.5,0.55,0.5], color: '3a2a20' },
    { t: 'box', at: [11.4,2.45,-3], size: [0.75,0.14,0.75], color: 'a8402a' },
    { t: 'box', at: [11.4,0,12], size: [0.2,1.9,0.2], color: 'a8402a' },
    { t: 'box', at: [11.4,1.9,12], size: [0.5,0.55,0.5], color: '3a2a20' },
    { t: 'box', at: [11.4,2.45,12], size: [0.75,0.14,0.75], color: 'a8402a' },
    { t: 'box', at: [11.4,0,15], size: [0.2,1.9,0.2], color: 'a8402a' },
    { t: 'box', at: [11.4,1.9,15], size: [0.5,0.55,0.5], color: '3a2a20' },
    { t: 'box', at: [11.4,2.45,15], size: [0.75,0.14,0.75], color: 'a8402a' },
    {
      t: 'rods',
      color: 'c0a460',
      near: 1,
      lines: [
        [[-5.4,6.9,-17],[-4,8.2,-17],0.09],
        [[-4,6.9,-17],[-5.4,8.2,-17],0.09],
        [[-5.4,6.9,-15],[-4,8.2,-15],0.09],
        [[-4,6.9,-15],[-5.4,8.2,-15],0.09]
      ]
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
