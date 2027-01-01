// Fearn Abbey: Fearn Abbey church in Easter Ross: a long plain buttressed hall of warm grey-brown rubble under a steep slate roof, four lancets in the east gable, a little bellcote on the west gable and roofless chapel ruins against the sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fearn_abbey',
  title: 'Fearn Abbey',
  anchor: [-3.95616138,57.77013445],
  heading: 90,
  description: 'Fearn Abbey church in Easter Ross: a long plain buttressed hall of warm grey-brown rubble under a steep slate roof, four lancets in the east gable, a little bellcote on the west gable and roofless chapel ruins against the sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.89,14.67],[5.05,-14.47],[-4.18,-14.47],[-4.5,14.51]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: '9c8771', trim: 'ae9a82', roof: '5b5e62', base: '75685a', glass: '2f3840', door: '4a3428' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 3.7, w: 1.1, h: 0.6, sillAt: 0.25, lights: [1,3], surround: 'arch', frame: 'ae9a82' },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, x: 1.8999999999999995, y: 2.6, w: 0.95, h: 4.8, head: 'pointed' },
    { t: 'window', mass: 0, edge: 1, x: 3.6999999999999997, y: 2.6, w: 0.95, h: 4.8, head: 'pointed' },
    { t: 'window', mass: 0, edge: 1, x: 5.5, y: 2.6, w: 0.95, h: 4.8, head: 'pointed' },
    { t: 'window', mass: 0, edge: 1, x: 7.3, y: 2.6, w: 0.95, h: 4.8, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [0,2], bay: 5.8, w: 0.9, d: 0.8, h: 6.8 },
    { t: 'box', at: [0.15,12.2,14], size: [1.3,0.5,0.9], color: 'ae9a82', deg: 0 },
    {
      t: 'wall',
      path: [[-0.45,14],[0.75,14]],
      h: 1.8,
      thick: 0.6,
      y: 12.7,
      color: 'ae9a82',
      ragged: 0.001,
      holes: [{"edge":0,"n":1,"sill":0.3,"w":0.55,"h":1.1,"head":"round"}]
    },
    { t: 'finial', at: [0.15,14], y: 14.5, kind: 'spire', h: 1.2, color: '5b5e62' },
    {
      t: 'wall',
      path: [[5.3,-10.6],[10.4,-10.6]],
      h: 4.6,
      thick: 0.9,
      color: '857666',
      ragged: 0.12,
      step: 0.8,
      holes: [{"edge":0,"n":1,"sill":0.8,"w":2.2,"h":3,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[10.4,-10.6],[10.4,-4]],
      h: [4.4,3.4],
      thick: 0.9,
      color: '857666',
      ragged: 0.12,
      step: 0.8,
      holes: [{"edge":0,"n":1,"sill":0,"w":1.8,"h":2.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[10.4,-4],[5.3,-4]],
      h: 3,
      thick: 0.9,
      color: '857666',
      ragged: 0.25,
      step: 0.8,
      holes: [{"edge":0,"n":1,"sill":0,"w":1.6,"h":2.2,"head":"pointed"}]
    },
    { t: 'wall', path: [[-4.6,-13],[-9,-13],[-9,-8]], h: [5.4,3,2], thick: 0.9, color: '857666', ragged: 0.3, step: 0.8 },
    { t: 'wall', path: [[-9,-15],[-9,-13]], h: 7, thick: 1, color: '857666', ragged: 0.15, step: 0.8 }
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
