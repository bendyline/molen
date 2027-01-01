// Dexter Parsonage Museum: The Dexter Parsonage, home of Dr. Martin Luther King Jr.: a white clapboard cottage on brick piers with a deep columned porch, a tall grey hipped roof, a front gable at the right and a brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dexter_parsonage_museum',
  title: 'Dexter Parsonage Museum',
  anchor: [-86.29604729,32.37303759],
  heading: 0,
  description: 'The Dexter Parsonage, home of Dr. Martin Luther King Jr.: a white clapboard cottage on brick piers with a deep columned porch, a tall grey hipped roof, a front gable at the right and a brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'eceae2', trim: 'f5f3ec', roof: '55565a', base: '8a5242', glass: '30383c', door: '3a3a3c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-9.6,3.4],[7.5,3.4],[7.5,-5.5],[-9.6,-5.5]] },
      h: 4.5,
      floors: 1,
      face: { bay: 3, w: 1.1, h: 2.2, sillAt: 0.3, surround: 'flat' },
      base: { h: 1, color: '8a5242' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    },
    {
      of: { ring: [[1.4,3.8],[7.6,3.8],[7.6,-1],[1.4,-1]] },
      y: 0.02,
      h: 4.55,
      floors: 1,
      face: { bay: 3, w: 1.1, h: 2.2, sillAt: 0.3 },
      base: { h: 1, color: '8a5242' },
      roof: { type: 'gable', pitch: 36, gables: [0], over: 0.35 }
    },
    {
      of: { ring: [[7.5,0],[11.6,0],[11.6,-5.5],[7.5,-5.5]] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: { bay: 2.4, w: 0.9, h: 1.6 },
      base: { h: 1, color: '8a5242' },
      roof: { type: 'hip', pitch: 28 }
    }
  ],
  parts: [
    { t: 'box', at: [-1.05,0,5.2], size: [17.3,1,2.9], color: '8a5242' },
    { t: 'column', at: [-9.4,6.4], y: 1, h: 3, r: 0.15, order: 'doric' },
    { t: 'column', at: [-6,6.4], y: 1, h: 3, r: 0.15, order: 'doric' },
    { t: 'column', at: [-2.5,6.4], y: 1, h: 3, r: 0.15, order: 'doric' },
    { t: 'column', at: [0.7,6.4], y: 1, h: 3, r: 0.15, order: 'doric' },
    { t: 'column', at: [4.2,6.4], y: 1, h: 3, r: 0.15, order: 'doric' },
    { t: 'column', at: [7.3,6.4], y: 1, h: 3, r: 0.15, order: 'doric' },
    { t: 'box', at: [-1.05,4,5.2], size: [17.6,0.3,3.2], color: 'f5f3ec' },
    { t: 'box', at: [-1.05,4.3,5.1], size: [17.4,0.22,3.1], color: '6a6b70' },
    {
      t: 'rods',
      color: 'f5f3ec',
      lines: [
        [[-9.4,1.95,6.4],[-2.5,1.95,6.4],0.09],
        [[-9.15,1,6.4],[-9.15,1.95,6.4],0.05],
        [[-8.700000000000001,1,6.4],[-8.700000000000001,1.95,6.4],0.05],
        [[-8.25,1,6.4],[-8.25,1.95,6.4],0.05],
        [[-7.800000000000001,1,6.4],[-7.800000000000001,1.95,6.4],0.05],
        [[-7.3500000000000005,1,6.4],[-7.3500000000000005,1.95,6.4],0.05],
        [[-6.9,1,6.4],[-6.9,1.95,6.4],0.05],
        [[-6.45,1,6.4],[-6.45,1.95,6.4],0.05],
        [[-6,1,6.4],[-6,1.95,6.4],0.05],
        [[-5.550000000000001,1,6.4],[-5.550000000000001,1.95,6.4],0.05],
        [[-5.1000000000000005,1,6.4],[-5.1000000000000005,1.95,6.4],0.05],
        [[-4.65,1,6.4],[-4.65,1.95,6.4],0.05],
        [[-4.2,1,6.4],[-4.2,1.95,6.4],0.05],
        [[-3.75,1,6.4],[-3.75,1.95,6.4],0.05],
        [[-3.3,1,6.4],[-3.3,1.95,6.4],0.05],
        [[-2.8500000000000005,1,6.4],[-2.8500000000000005,1.95,6.4],0.05],
        [[0.7,1.95,6.4],[7.3,1.95,6.4],0.09],
        [[0.95,1,6.4],[0.95,1.95,6.4],0.05],
        [[1.4,1,6.4],[1.4,1.95,6.4],0.05],
        [[1.85,1,6.4],[1.85,1.95,6.4],0.05],
        [[2.3,1,6.4],[2.3,1.95,6.4],0.05],
        [[2.75,1,6.4],[2.75,1.95,6.4],0.05],
        [[3.2,1,6.4],[3.2,1.95,6.4],0.05],
        [[3.6500000000000004,1,6.4],[3.6500000000000004,1.95,6.4],0.05],
        [[4.1,1,6.4],[4.1,1.95,6.4],0.05],
        [[4.55,1,6.4],[4.55,1.95,6.4],0.05],
        [[5,1,6.4],[5,1.95,6.4],0.05],
        [[5.45,1,6.4],[5.45,1.95,6.4],0.05],
        [[5.9,1,6.4],[5.9,1.95,6.4],0.05],
        [[6.3500000000000005,1,6.4],[6.3500000000000005,1.95,6.4],0.05],
        [[6.800000000000001,1,6.4],[6.800000000000001,1.95,6.4],0.05],
        [[7.25,1,6.4],[7.25,1.95,6.4],0.05]
      ]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.5, y: 1, x: 8.7 },
    { t: 'box', at: [-0.9,0,7.3], size: [2.6,0.65,0.6], color: '9a958c' },
    { t: 'box', at: [-0.9,0,7.9], size: [2.6,0.32,0.6], color: '9a958c' },
    { t: 'window', mass: 1, edge: 0, y: 5.2, w: 0.7, h: 0.9, head: 'round' },
    { t: 'chimneys', at: [[7.2,-1.8,10,0.7,0.9]], color: '9a5c48' }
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
