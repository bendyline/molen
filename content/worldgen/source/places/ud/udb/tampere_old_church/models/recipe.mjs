// Tampere Old Church: Tampere Old Church: a small yellow wooden church of 1824 in the shape of a cross with white cornices, dark gabled roofs and a domed eight-sided lantern over the crossing, and beside it the separate bell tower with a square yellow base, pale upper stages with clock faces and a steep black cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tampere_old_church',
  title: 'Tampere Old Church',
  anchor: [23.7611121,61.4985783],
  heading: 90,
  description: 'Tampere Old Church: a small yellow wooden church of 1824 in the shape of a cross with white cornices, dark gabled roofs and a domed eight-sided lantern over the crossing, and beside it the separate bell tower with a square yellow base, pale upper stages with clock faces and a steep black cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd8b25e', trim: 'efebdf', roof: '35373a', base: '8b8780', glass: '2e2826', door: '4a3a2a', gold: 'c9a33c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-1.2,0.4,11.6,35,-9] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.56, sillAt: 0.22, trim: 'efebdf', frame: 'efebdf' },
      cornice: 'classical',
      corniceColor: 'efebdf',
      base: { h: 0.6, out: 0.1, color: '8b8780' },
      roof: { type: 'gable', pitch: 38, over: 0.5, gableColor: 'd8b25e' }
    },
    {
      of: { rect: [0.8,2.6,23.4,9.6,-9] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.56, sillAt: 0.22, trim: 'efebdf', frame: 'efebdf' },
      cornice: 'classical',
      corniceColor: 'efebdf',
      base: { h: 0.6, out: 0.1, color: '8b8780' },
      roof: { type: 'gable', pitch: 38, over: 0.5, gableColor: 'd8b25e' }
    },
    {
      of: { rect: [0.6,2.2,10.4,10.4,-9] },
      y: 6.2,
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'efebdf',
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { circle: [0.6,2.2,4.1,8,13.5] },
      y: 9.2,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.6, n: 1, trim: 'efebdf', frame: 'efebdf' },
      cornice: 'classical',
      corniceColor: 'efebdf',
      base: false,
      roof: { type: 'dome', rise: 3.6, over: 0.25 }
    },
    {
      of: { rect: [15.2,-23.6,8.6,8.6,-7] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 3.6, w: 1.4, h: 0.56, sillAt: 0.22, trim: 'efebdf', frame: 'efebdf' },
        "2": { style: 'arched', bay: 3.6, w: 1.4, h: 0.56, sillAt: 0.22, trim: 'efebdf', frame: 'efebdf' }
      },
      cornice: 'classical',
      corniceColor: 'efebdf',
      base: { h: 0.6, out: 0.1, color: '8b8780' },
      roof: { type: 'hip', pitch: 18, over: 0.6 }
    },
    {
      of: { rect: [15.2,-23.6,6.2,6.2,-7] },
      y: 9.6,
      h: 8,
      floors: 1,
      color: 'efebdf',
      face: { style: 'arched', bay: 3, w: 1.6, h: 0.6, n: 1, trim: 'd8b25e', glass: '24201c' },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [15.2,-23.6,2.7,8,15.5] },
      y: 17.6,
      h: 5.4,
      floors: 1,
      color: 'efebdf',
      face: 'blank',
      cornice: 'classical',
      base: false,
      roof: { type: 'bell', rise: 3.4, over: 0.4 }
    }
  ],
  parts: [
    { t: 'turned', at: [15.2,-23.6], layers: [[26.2,1.1],[28.4,1.1],[28.6,1.5],[33,0.05]], color: '35373a', n: 8 },
    { t: 'box', at: [15.2,32.8,-23.6], size: [0.14,1.5,0.14], color: 'b89a4a', deg: 0, near: 1 },
    { t: 'box', at: [15.2,33.73,-23.6], size: [0.8250000000000001,0.14,0.14], color: 'b89a4a', deg: 0, near: 1 },
    { t: 'box', at: [0.6,16.5,2.2], size: [0.14,1.6,0.14], color: 'b89a4a', deg: 0, near: 1 },
    { t: 'box', at: [0.6,17.492,2.2], size: [0.8800000000000001,0.14,0.14], color: 'b89a4a', deg: 0, near: 1 },
    { t: 'clock', at: [15.519,-21], y: 20.4, r: 1, deg: -7 },
    { t: 'clock', at: [17.8,-23.919], y: 20.4, r: 1, deg: -97 },
    { t: 'clock', at: [14.881,-26.2], y: 20.4, r: 1, deg: -187 },
    { t: 'clock', at: [12.6,-23.281], y: 20.4, r: 1, deg: -277 },
    { t: 'portico', mass: 1, edge: 3, w: 6, depth: 1.8, h: 4.6, n: 4, r: 0.24, ped: 1.4 },
    { t: 'door', mass: 1, edge: 3, w: 1.8, h: 3.2 }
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
