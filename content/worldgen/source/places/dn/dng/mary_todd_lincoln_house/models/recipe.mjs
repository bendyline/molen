// Mary Todd Lincoln House: The Mary Todd Lincoln House in Lexington, Kentucky: a two-storey Federal house of dark brick, five bays wide, with black shutters, white sash windows, a white front door up stone steps, end chimneys on a gabled roof and a lower side wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mary_todd_lincoln_house',
  title: 'Mary Todd Lincoln House',
  anchor: [-84.50279712,38.05123597],
  heading: -41.987,
  description: 'The Mary Todd Lincoln House in Lexington, Kentucky: a two-storey Federal house of dark brick, five bays wide, with black shutters, white sash windows, a white front door up stone steps, end chimneys on a gabled roof and a lower side wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '855846', trim: 'c9c2b2', roof: '4e4c4a', base: 'a89f8c', glass: '2c343a', door: 'e9e6de' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [3.5,-0.04999999999999982,14.8,14.1,0] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      base: { h: 0.9, out: 0.08, color: 'a89f8c' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'e9e6de',
      roof: { type: 'gable', pitch: 30, dir: 0, verge: 'coped', over: 0.25 }
    },
    {
      of: { rect: [-7.2,-3.8499999999999996,6.6,6.5,0] },
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.05, surround: 'lintel', shutters: { color: '24272b', kind: 'louvre' } },
      base: { h: 0.9 },
      roof: { type: 'gable', pitch: 28, dir: 0 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-1.9,-7.18],
      deg: 180,
      y: 1.7,
      w: 1.15,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [0.8,-7.18],
      deg: 180,
      y: 1.7,
      w: 1.15,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [6.2,-7.18],
      deg: 180,
      y: 1.7,
      w: 1.15,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [8.9,-7.18],
      deg: 180,
      y: 1.7,
      w: 1.15,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [-1.9,-7.18],
      deg: 180,
      y: 4.9,
      w: 1.15,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [0.8,-7.18],
      deg: 180,
      y: 4.9,
      w: 1.15,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [3.5,-7.18],
      deg: 180,
      y: 4.9,
      w: 1.15,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [6.2,-7.18],
      deg: 180,
      y: 4.9,
      w: 1.15,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [8.9,-7.18],
      deg: 180,
      y: 4.9,
      w: 1.15,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    { t: 'box', at: [-2.811,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [-0.9889999999999999,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [-0.11099999999999999,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [1.711,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [5.289,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [7.111000000000001,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [7.989000000000001,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [9.811,1.7,-7.154999999999999], size: [0.506,2.15,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [-2.811,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [-0.9889999999999999,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [-0.11099999999999999,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [1.711,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [2.589,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [4.411,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [5.289,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [7.111000000000001,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [7.989000000000001,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'box', at: [9.811,4.9,-7.154999999999999], size: [0.506,1.8,0.07], color: '24282a', near: 1 },
    { t: 'door', at: [3.5,-7.2], deg: 180, y: 0.9, w: 1.35, h: 2.6, color: 'e9e6de', surround: 'lintel' },
    {
      t: 'window',
      at: [3.5,-7.18],
      deg: 180,
      y: 3.55,
      w: 1.35,
      h: 0.5,
      head: 'flat',
      surround: 'none',
      lights: [4,1],
      frame: 'eeeae0'
    },
    { t: 'steps', at: [3.5,-7.4], deg: 180, w: 2.6, h: 0.9, n: 5, out: 0.7 },
    {
      t: 'window',
      at: [-1.9,7.08],
      deg: 0,
      y: 1.7,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [0.8,7.08],
      deg: 0,
      y: 1.7,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [6.2,7.08],
      deg: 0,
      y: 1.7,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [8.9,7.08],
      deg: 0,
      y: 1.7,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [-1.9,7.08],
      deg: 0,
      y: 4.9,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [0.8,7.08],
      deg: 0,
      y: 4.9,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [3.5,7.08],
      deg: 0,
      y: 4.9,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [6.2,7.08],
      deg: 0,
      y: 4.9,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [8.9,7.08],
      deg: 0,
      y: 4.9,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [10.98,-3.2],
      deg: -90,
      y: 1.7,
      w: 1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [10.98,3.2],
      deg: -90,
      y: 1.7,
      w: 1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [10.98,-3.2],
      deg: -90,
      y: 4.9,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [10.98,3.2],
      deg: -90,
      y: 4.9,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [10.98,-1.6],
      deg: -90,
      y: 8.3,
      w: 0.65,
      h: 0.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    {
      t: 'window',
      at: [10.98,1.6],
      deg: -90,
      y: 8.3,
      w: 0.65,
      h: 0.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6de',
      trim: 'c9c2b2'
    },
    { t: 'chimneys', at: [[10.4,0,13.6,0.9,1.8],[-3.4,0,13.6,0.9,1.8]], pots: 2 },
    { t: 'wall', path: [[10.9,-6.9],[16.5,-6.9]], h: 2.2, thick: 0.35, color: '855846' },
    { t: 'box', at: [16.6,0,-6.9], size: [0.7,2.7,0.7], color: '855846' }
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
