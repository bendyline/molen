// Donington le Heath Manor House: Donington le Heath Manor House near Coalville: a medieval manor house of brown rubble stone with steep slate roofs, a tall cross wing whose gable is timber-framed above the stone, a pointed window below it, small mullioned windows, a lower hall range and the stone barns beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'donington_le_heath_manor_house_museum',
  title: 'Donington le Heath Manor House',
  anchor: [-1.379562,52.7100158],
  heading: 0.379946,
  description: 'Donington le Heath Manor House near Coalville: a medieval manor house of brown rubble stone with steep slate roofs, a tall cross wing whose gable is timber-framed above the stone, a pointed window below it, small mullioned windows, a lower hall range and the stone barns beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: '9a8a70', wall2: '9a8a70', trim: 'b4a284', roof: '54575a', base: '7d705c', glass: '2c3438', door: '4a3222' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [3.1,1.9,7.4,12.6,0] },
      h: 5.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.34,
        lights: [3,2],
        head: 'flat',
        surround: 'hood',
        frame: 'b4a284',
        trim: 'b4a284'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'none',
      timber: { from: 2, gap: 1.6, w: 0.2, color: '6a5744', braces: false, edges: [0,2] },
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.25, verge: 'board', gableColor: 'd9cfb6' }
    },
    {
      of: { rect: [-4.1,1.9,7.1,12.4,0] },
      y: 0.02,
      h: 4.8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.34,
        lights: [3,2],
        head: 'flat',
        surround: 'hood',
        frame: 'b4a284',
        trim: 'b4a284'
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.25, gableColor: '9a8a70' }
    },
    {
      of: { rect: [-3.15,-7.8,4.9,7,0] },
      y: 0.02,
      h: 4.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3,
        w: 0.9,
        h: 0.42,
        sillAt: 0.34,
        lights: [3,2],
        head: 'flat',
        surround: 'hood',
        frame: 'b4a284',
        trim: 'b4a284'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, gableColor: '9a8a70' }
    },
    {
      of: { ring: [[-35,26.8],[-10.8,29.5],[-10.3,21.9],[-34.2,19.4]] },
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.35 },
      base: false,
      cornice: 'none',
      roof: { type: 'halfhip', pitch: 44, over: 0.25, gableColor: '9a8a70' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 3.5,
      w: 1.6,
      h: 2.5,
      head: 'pointed',
      surround: 'hood',
      lights: [3,4],
      frame: 'b4a284',
      trim: 'b4a284'
    },
    {
      near: 1,
      t: 'window',
      at: [1.2,8.24],
      deg: 0,
      y: 1.2,
      w: 1.3,
      h: 0.9,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      frame: 'b4a284',
      trim: 'b4a284'
    },
    {
      near: 1,
      t: 'window',
      at: [5.3,8.24],
      deg: 0,
      y: 1,
      w: 0.7,
      h: 0.9,
      head: 'flat',
      surround: 'hood',
      lights: [2,2],
      frame: 'b4a284',
      trim: 'b4a284'
    },
    {
      near: 1,
      t: 'window',
      at: [1.4,-4.46],
      deg: 180,
      y: 1.1,
      w: 1.5,
      h: 1.1,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      frame: 'b4a284',
      trim: 'b4a284'
    },
    {
      near: 1,
      t: 'window',
      at: [4.9,-4.46],
      deg: 180,
      y: 3.5,
      w: 1.5,
      h: 1.1,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      frame: 'b4a284',
      trim: 'b4a284'
    },
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.3, head: 'pointed', surround: 'arch' },
    {
      t: 'window',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.5,
      y: 2.4,
      w: 1.1,
      h: 2.1,
      head: 'pointed',
      surround: 'hood',
      lights: [2,3],
      frame: 'b4a284',
      trim: 'b4a284'
    },
    { t: 'door', mass: 3, edge: 0, u: 0.3, w: 2.2, h: 2.4, head: 'segment' },
    { t: 'door', mass: 3, edge: 2, u: 0.6, w: 1.4, h: 2.3, head: 'round' },
    {
      t: 'chimneys',
      at: [[-7.1,1.9,10.6,0.9,1.4],[3.1,-3.6,11.2,1.4,0.8],[-3.15,-10.8,8.6,1,0.8]],
      pots: false,
      color: '8a7a62'
    },
    {
      t: 'boxes',
      near: 3,
      slot: 'trim',
      color: 'ab987a',
      at: [[-0.6,0.05,8.22,0.42,0.34,0.62,0],[-0.6,0.47,8.22,0.62,0.34,0.42,0],[-0.6,0.89,8.22,0.42,0.34,0.62,0],[-0.6,1.31,8.22,0.62,0.34,0.42,0],[-0.6,1.73,8.22,0.42,0.34,0.62,0],[-0.6,2.15,8.22,0.62,0.34,0.42,0],[-0.6,2.57,8.22,0.42,0.34,0.62,0],[-0.6,2.99,8.22,0.62,0.34,0.42,0],[-0.6,3.41,8.22,0.42,0.34,0.62,0],[-0.6,3.83,8.22,0.62,0.34,0.42,0],[-0.6,4.25,8.22,0.42,0.34,0.62,0],[-0.6,4.67,8.22,0.62,0.34,0.42,0],[-0.6,5.09,8.22,0.42,0.34,0.62,0],[6.8,0.05,8.22,0.42,0.34,0.62,0],[6.8,0.47,8.22,0.62,0.34,0.42,0],[6.8,0.89,8.22,0.42,0.34,0.62,0],[6.8,1.31,8.22,0.62,0.34,0.42,0],[6.8,1.73,8.22,0.42,0.34,0.62,0],[6.8,2.15,8.22,0.62,0.34,0.42,0],[6.8,2.57,8.22,0.42,0.34,0.62,0],[6.8,2.99,8.22,0.62,0.34,0.42,0],[6.8,3.41,8.22,0.42,0.34,0.62,0],[6.8,3.83,8.22,0.62,0.34,0.42,0],[6.8,4.25,8.22,0.42,0.34,0.62,0],[6.8,4.67,8.22,0.62,0.34,0.42,0],[6.8,5.09,8.22,0.42,0.34,0.62,0],[6.8,0.05,-4.42,0.42,0.34,0.62,0],[6.8,0.47,-4.42,0.62,0.34,0.42,0],[6.8,0.89,-4.42,0.42,0.34,0.62,0],[6.8,1.31,-4.42,0.62,0.34,0.42,0],[6.8,1.73,-4.42,0.42,0.34,0.62,0],[6.8,2.15,-4.42,0.62,0.34,0.42,0],[6.8,2.57,-4.42,0.42,0.34,0.62,0],[6.8,2.99,-4.42,0.62,0.34,0.42,0],[6.8,3.41,-4.42,0.42,0.34,0.62,0],[6.8,3.83,-4.42,0.62,0.34,0.42,0],[6.8,4.25,-4.42,0.42,0.34,0.62,0],[6.8,4.67,-4.42,0.62,0.34,0.42,0],[6.8,5.09,-4.42,0.42,0.34,0.62,0],[-7.57,0.05,8.18,0.42,0.34,0.62,0],[-7.57,0.47,8.18,0.62,0.34,0.42,0],[-7.57,0.89,8.18,0.42,0.34,0.62,0],[-7.57,1.31,8.18,0.62,0.34,0.42,0],[-7.57,1.73,8.18,0.42,0.34,0.62,0],[-7.57,2.15,8.18,0.62,0.34,0.42,0],[-7.57,2.57,8.18,0.42,0.34,0.62,0],[-7.57,2.99,8.18,0.62,0.34,0.42,0],[-7.57,3.41,8.18,0.42,0.34,0.62,0],[-7.57,3.83,8.18,0.62,0.34,0.42,0],[-7.57,4.25,8.18,0.42,0.34,0.62,0],[-7.57,4.67,8.18,0.62,0.34,0.42,0],[-7.57,5.09,8.18,0.42,0.34,0.62,0],[-7.62,0.05,-4.3,0.42,0.34,0.62,0],[-7.62,0.47,-4.3,0.62,0.34,0.42,0],[-7.62,0.89,-4.3,0.42,0.34,0.62,0],[-7.62,1.31,-4.3,0.62,0.34,0.42,0],[-7.62,1.73,-4.3,0.42,0.34,0.62,0],[-7.62,2.15,-4.3,0.62,0.34,0.42,0],[-7.62,2.57,-4.3,0.42,0.34,0.62,0],[-7.62,2.99,-4.3,0.62,0.34,0.42,0],[-7.62,3.41,-4.3,0.42,0.34,0.62,0],[-7.62,3.83,-4.3,0.62,0.34,0.42,0],[-7.62,4.25,-4.3,0.42,0.34,0.62,0],[-7.62,4.67,-4.3,0.62,0.34,0.42,0],[-7.62,5.09,-4.3,0.42,0.34,0.62,0],[-5.62,0.05,-11.34,0.42,0.34,0.62,0],[-5.62,0.47,-11.34,0.62,0.34,0.42,0],[-5.62,0.89,-11.34,0.42,0.34,0.62,0],[-5.62,1.31,-11.34,0.62,0.34,0.42,0],[-5.62,1.73,-11.34,0.42,0.34,0.62,0],[-5.62,2.15,-11.34,0.62,0.34,0.42,0],[-5.62,2.57,-11.34,0.42,0.34,0.62,0],[-5.62,2.99,-11.34,0.62,0.34,0.42,0],[-5.62,3.41,-11.34,0.42,0.34,0.62,0],[-5.62,3.83,-11.34,0.62,0.34,0.42,0],[-5.62,4.25,-11.34,0.42,0.34,0.62,0],[-5.62,4.67,-11.34,0.62,0.34,0.42,0],[-5.62,5.09,-11.34,0.42,0.34,0.62,0],[-0.66,0.05,-11.44,0.42,0.34,0.62,0],[-0.66,0.47,-11.44,0.62,0.34,0.42,0],[-0.66,0.89,-11.44,0.42,0.34,0.62,0],[-0.66,1.31,-11.44,0.62,0.34,0.42,0],[-0.66,1.73,-11.44,0.42,0.34,0.62,0],[-0.66,2.15,-11.44,0.62,0.34,0.42,0],[-0.66,2.57,-11.44,0.42,0.34,0.62,0],[-0.66,2.99,-11.44,0.62,0.34,0.42,0],[-0.66,3.41,-11.44,0.42,0.34,0.62,0],[-0.66,3.83,-11.44,0.62,0.34,0.42,0],[-0.66,4.25,-11.44,0.42,0.34,0.62,0],[-0.66,4.67,-11.44,0.62,0.34,0.42,0],[-0.66,5.09,-11.44,0.42,0.34,0.62,0]]
    },
    { t: 'boxes', near: 2, slot: 'trim', color: '33492e', at: [[2.4,-0.2,14.4,15,1.4,1,0],[-9.6,-0.2,12.6,1,1.4,6,0]] }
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
