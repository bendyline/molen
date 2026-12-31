// St Andrew's Church, Plymouth: St Andrew's Church in Plymouth, the Minster: a long low church of grey limestone with three parallel slate roofs, wide pointed windows, a tall pinnacled west tower and the gabled north porch with the word Resurgam over its door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_andrew_s_church_plymouth',
  title: 'St Andrew\'s Church, Plymouth',
  anchor: [-4.1398859,50.3697731],
  heading: 101,
  description: 'St Andrew\'s Church in Plymouth, the Minster: a long low church of grey limestone with three parallel slate roofs, wide pointed windows, a tall pinnacled west tower and the gabled north porch with the word Resurgam over its door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8d8a82', trim: 'b4afa2', roof: '555a63', base: '77736a', glass: '343c4a', door: '5a3a26' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.5,-3.9000000000000004,10.6,51.8,0] },
      y: 0.02,
      h: 9.4,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.72, sillAt: 0.2, lights: [3,4], trim: 'b4afa2', frame: 'b4afa2' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-9.1,-3.8999999999999986,6.6,51,0] },
      y: 0.04,
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.72, sillAt: 0.2, lights: [3,4], trim: 'b4afa2', frame: 'b4afa2' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [9.4,-4.1,8.2,49.8,0] },
      y: 0.06,
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.72, sillAt: 0.2, lights: [3,4], trim: 'b4afa2', frame: 'b4afa2' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-14.4,-11,5.6,14.6,0] },
      y: 0.08,
      h: 8,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'gothic', bay: 5, w: 3, h: 0.7, sillAt: 0.2, lights: [3,4], trim: 'b4afa2', frame: 'b4afa2', n: 2 } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [14.5,4,3.8,19,0] },
      y: 0.1,
      h: 5.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.6, h: 0.62, sillAt: 0.2, lights: [3,4], trim: 'b4afa2', frame: 'b4afa2' },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 24, down: 0, over: 0.2 }
    },
    {
      of: { rect: [-14.6,9.5,4.6,5.4,0] },
      y: 0.12,
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.6,26],
      w: 9.6,
      d: 8.6,
      h: 34,
      stages: [1.5,1,1.3],
      shrink: 0.99,
      buttress: true,
      belfry: { n: 2, w: 1.5, h: 0.74, head: 'pointed' },
      clock: { r: 1.2 },
      top: 'crenel',
      pinnacles: true
    },
    { t: 'turned', at: [-5,22.1], layers: [[34,0.6],[36.8,0.45],[37.2,0.65],[40.6,0.04]], color: 'b4afa2', n: 4 },
    { t: 'turned', at: [-5,29.9], layers: [[34,0.6],[36.8,0.45],[37.2,0.65],[40.6,0.04]], color: 'b4afa2', n: 4 },
    {
      t: 'turned',
      at: [3.8000000000000003,22.1],
      layers: [[34,0.6],[36.8,0.45],[37.2,0.65],[40.6,0.04]],
      color: 'b4afa2',
      n: 4
    },
    {
      t: 'turned',
      at: [3.8000000000000003,29.9],
      layers: [[34,0.6],[36.8,0.45],[37.2,0.65],[40.6,0.04]],
      color: 'b4afa2',
      n: 4
    },
    { t: 'box', at: [-17,0,9.5], size: [0.2,4.4,3.4], color: 'b4afa2' },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'c6c1b4',
      faces: [
        [[-17.12,-0.19999999999999998,8.1],[-17.12,-0.19999999999999998,10.9],[-17.12,2.499999999999999,10.9],[-17.12,3.339999999999999,10.48],[-17.12,3.8999999999999995,9.5],[-17.12,3.339999999999999,8.52],[-17.12,2.499999999999999,8.1]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '5a3a26',
      faces: [
        [[-17.17,0.1,8.4],[-17.17,0.1,10.6],[-17.17,2.5,10.6],[-17.17,3.16,10.27],[-17.17,3.6,9.5],[-17.17,3.16,8.73],[-17.17,2.5,8.4]]
      ]
    },
    { t: 'sign', mass: 5, edge: 3, y: 4.62, text: 'RESURGAM', h: 0.34, w: 2.6, color: '3a3630', board: 'c6c1b4' },
    {
      t: 'rods',
      lines: [[[-17.05,7.4,9.5],[-17.05,8.6,9.5],0.1],[[-17.05,8.2,9.1],[-17.05,8.2,9.9],0.1]],
      color: 'b4afa2',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 2,
      w: 5.6,
      h: 8,
      head: 'pointed',
      lights: [5,5],
      trim: 'b4afa2',
      frame: 'b4afa2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 2,
      w: 3.8,
      h: 6.4,
      head: 'pointed',
      lights: [4,4],
      trim: 'b4afa2',
      frame: 'b4afa2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 2,
      w: 4.4,
      h: 6.4,
      head: 'pointed',
      lights: [4,4],
      trim: 'b4afa2',
      frame: 'b4afa2'
    },
    { near: 1, t: 'box', at: [-12.7,0,-28], size: [0.8,7.4,0.8], color: '8d8a82' },
    { near: 1, t: 'box', at: [-12.7,0,-22.6], size: [0.8,7.4,0.8], color: '8d8a82' },
    { near: 1, t: 'box', at: [-12.7,0,-17.2], size: [0.8,7.4,0.8], color: '8d8a82' },
    { near: 1, t: 'box', at: [-12.7,0,-1], size: [0.8,7.4,0.8], color: '8d8a82' },
    { near: 1, t: 'box', at: [-12.7,0,15.2], size: [0.8,7.4,0.8], color: '8d8a82' },
    { near: 1, t: 'box', at: [-12.7,0,20.6], size: [0.8,7.4,0.8], color: '8d8a82' }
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
