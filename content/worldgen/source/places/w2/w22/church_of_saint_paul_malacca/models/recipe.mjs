// Church of Saint Paul, Malacca: Roofless hilltop church above Malacca, begun in 1521: long bare walls with rows of open windows, a stepped west gable, and a white square tower in diminishing stages before the west door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_paul_malacca',
  title: 'Church of Saint Paul, Malacca',
  anchor: [102.2496218,2.1926493],
  heading: 0.007081,
  description: 'Roofless hilltop church above Malacca, begun in 1521: long bare walls with rows of open windows, a stepped west gable, and a white square tower in diminishing stages before the west door.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.3,
    z: -12.5,
    step: 6,
    nx: 11,
    h: [-0.8,-0.2,0.4,0.9,1.2,1.5,2,2.6,3.2,3.4,2.8,-1.7,-1.1,-0.5,-0.1,0.3,0.6,1,1.5,2,2.2,1.4,-2.7,-2,-1.4,-1,-0.7,-0.4,0,0.4,0.8,0.9,0,-3.4,-2.8,-2.2,-1.8,-1.6,-1.3,-1,-0.7,-0.4,-0.5,-1.4,-3.8,-3.3,-2.8,-2.5,-2.3,-2.2,-2,-1.9,-1.8,-2,-2.8,-4.3,-3.8,-3.4,-3.2,-3.1,-3,-3,-3.1,-3.3,-3.6,-4.3]
  }
};

const design = {
  front: 5,
  tone: { wall: 'a2947f', wall2: 'e4ded1', roof: '9a9082', trim: 'bfae95', base: '948571', glass: '2f2d2a', door: '4a3a2c' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'gravel', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    { of: { ring: [[-17,0.9],[6.5,0.8],[6.5,8.6],[16.9,8.6],[16.8,-8.4],[-16.9,-8.3]] }, h: 7.6, hidden: true },
    {
      of: { rect: [-8.5,-7.82,16.9,1.08,0] },
      grow: -0.045,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a2947f', slot: 'wall' }
    },
    {
      of: { rect: [8.35,-7.84,16.9,1.08,0] },
      grow: -0.087,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a2947f', slot: 'wall' }
    },
    {
      of: { rect: [-5.2,0.32,23.4,1.08,0] },
      grow: -0.129,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a2947f', slot: 'wall' }
    },
    {
      of: { rect: [16.3,0.1,1.08,15,0] },
      grow: -0.17099999999999999,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a2947f', slot: 'wall' }
    },
    {
      of: { rect: [11.7,8.05,10.4,1.08,0] },
      grow: -0.21299999999999997,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a2947f', slot: 'wall' }
    },
    {
      of: { rect: [7.05,4.4,1.08,6.4,0] },
      grow: -0.255,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a2947f', slot: 'wall' }
    },
    { of: { rect: [-16.4,-3.7,1.08,9.2,0] }, grow: -0.3, h: 7.6, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 0,
      y: 2.38,
      h: 5.2,
      thick: 0.53,
      n: 4,
      w: 1.5,
      open: 3.4000000000000004,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 1,
      edge: 2,
      y: 2.38,
      h: 5.2,
      thick: 0.53,
      n: 4,
      w: 1.5,
      open: 3.4000000000000004,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 2,
      edge: 0,
      y: 2.38,
      h: 5.2,
      thick: 0.53,
      n: 4,
      w: 1.5,
      open: 3.4000000000000004,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 2,
      edge: 2,
      y: 2.38,
      h: 5.2,
      thick: 0.53,
      n: 4,
      w: 1.5,
      open: 3.4000000000000004,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 3,
      edge: 0,
      y: 2.38,
      h: 5.2,
      thick: 0.53,
      n: 5,
      w: 1.5,
      open: 3.4000000000000004,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 3,
      edge: 2,
      y: 2.38,
      h: 5.2,
      thick: 0.53,
      n: 5,
      w: 1.5,
      open: 3.4000000000000004,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 1,
      y: 2.38,
      h: 5,
      thick: 0.53,
      n: 2,
      w: 1.5,
      open: 3.2,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 3,
      y: 2.38,
      h: 5,
      thick: 0.53,
      n: 2,
      w: 1.5,
      open: 3.2,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 5,
      edge: 0,
      y: 2.38,
      h: 4.4,
      thick: 0.53,
      n: 2,
      w: 1.5,
      open: 2.6000000000000005,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 5,
      edge: 2,
      y: 2.38,
      h: 4.4,
      thick: 0.53,
      n: 2,
      w: 1.5,
      open: 2.6000000000000005,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 6,
      edge: 1,
      y: 2.38,
      h: 4.4,
      thick: 0.53,
      n: 1,
      w: 1.5,
      open: 2.6000000000000005,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 6,
      edge: 3,
      y: 2.38,
      h: 4.4,
      thick: 0.53,
      n: 1,
      w: 1.5,
      open: 2.6000000000000005,
      head: 'segment',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 1,
      h: 7.58,
      thick: 0.53,
      n: 1,
      w: 2.8,
      open: 4.6,
      head: 'round',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 3,
      h: 7.58,
      thick: 0.53,
      n: 1,
      w: 2.8,
      open: 4.6,
      head: 'round',
      roof: 0,
      trim: 'a2947f'
    },
    {
      t: 'front',
      mass: 0,
      edge: 5,
      h: 3.6,
      y: 7.55,
      thick: 0.9,
      shape: [[0,1],[0.12,1],[0.3,0.8],[0.62,0.44],[0.9,0.12],[1,0.1],[1,0]],
      color: 'a2947f',
      trim: 'bfae95',
      holes: [{"y":1,"w":1.1,"h":1.5,"head":"round"}]
    },
    { t: 'gate', at: [11.6,0.55], w: 8.6, h: 7, thick: 0.5, arches: [{"w":4.2,"h":5.8}], cornice: 'none', deg: 0 },
    { t: 'gate', at: [11.6,0.02], w: 8.6, h: 7, thick: 0.5, arches: [{"w":4.2,"h":5.8}], cornice: 'none', deg: 180 },
    {
      t: 'tower',
      at: [-23.3,-3.15],
      w: 4.75,
      d: 5,
      h: 13.2,
      stages: [5.6,3.8,3.2],
      shrink: 0.86,
      slot: 'wall2',
      trim: 'd8d1c2',
      faces: { "0": null, "1": null },
      belfry: { n: 1, w: 1.5, h: 0.62, head: 'round', surround: 'none' },
      top: 'flat',
      parapet: 0.5,
      deg: 0
    },
    {
      t: 'gate',
      at: [-26,-3.15],
      w: 4.2,
      h: 5.1,
      thick: 0.5,
      deg: 90,
      slot: 'wall2',
      trim: 'd8d1c2',
      arches: [{"w":2.2,"h":4.2}]
    },
    { t: 'statue', at: [-32.5,-5.6], h: 2.5, pedestal: [1.3,2.4], color: 'e6e3da', stone: 'd8d3c6', deg: 90 }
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
