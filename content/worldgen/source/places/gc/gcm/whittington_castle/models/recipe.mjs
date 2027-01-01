// Whittington Castle: Whittington Castle: the outer gatehouse, two round crenellated towers of pale buff stone with cross-shaped arrow slits and small pointed windows, an arched gateway between them, a smaller third turret, the attached cottage and the broken walls beside the moat.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whittington_castle',
  title: 'Whittington Castle',
  anchor: [-3.0027182,52.8736435],
  heading: 0.030437,
  description: 'Whittington Castle: the outer gatehouse, two round crenellated towers of pale buff stone with cross-shaped arrow slits and small pointed windows, an arched gateway between them, a smaller third turret, the attached cottage and the broken walls beside the moat.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'a79c86', trim: 'b3a992', roof: '57606a', base: '8d8576', door: '4a3526', glass: '3a4248' },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { circle: [12,-1.1,3.6,16,11.25] },
      y: 0.02,
      h: 13.6,
      floors: [1],
      face: 'blank',
      base: { h: 0.7, out: 0.35, color: '8d8576' },
      courses: false,
      cornice: 'corbel',
      corniceColor: 'b3a992',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [12,8,3.6,16,11.25] },
      y: 0.02,
      h: 13.6,
      floors: [1],
      face: 'blank',
      base: { h: 0.7, out: 0.35, color: '8d8576' },
      courses: false,
      cornice: 'corbel',
      corniceColor: 'b3a992',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [6.6,-6.4,2.9,16,11.25] },
      y: 0.02,
      h: 12.2,
      floors: [1],
      face: 'blank',
      base: { h: 0.7, out: 0.35, color: '8d8576' },
      courses: false,
      cornice: 'corbel',
      corniceColor: 'b3a992',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [6.6,2.6,8,10,0] },
      h: 9.4,
      floors: [5,4.4],
      face: { style: 'slits', bay: 3.4, w: 0.4, h: 0.4 },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: true }
    },
    {
      of: { rect: [-4.5,-2,14.2,6.2,0] },
      h: 4.6,
      floors: [2.4,2.2],
      face: { style: 'cottage', bay: 3, w: 1, h: 0.55 },
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'coped', over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [13.4,3.45],
      deg: 90,
      w: 3,
      h: 9.6,
      thick: 2.4,
      arches: [{"w":2.4,"h":4.8,"head":"pointed"}],
      crenel: true
    },
    { t: 'box', at: [12.2,0,3.45], size: [0.3,4.3,2.3], color: '2c241c', deg: 0 },
    { t: 'box', at: [15.36,3.2,0.26], size: [0.24,1.9,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [15.37,4.2,0.26], size: [0.95,0.24,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [15.36,9.6,0.26], size: [0.7,1.3,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [15.36,10.9,0.26], size: [0.4,0.3,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [14.77,3.2,-3.43], size: [0.24,1.9,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [14.78,4.2,-3.43], size: [0.95,0.24,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [14.77,9.6,-3.43], size: [0.7,1.3,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [14.77,10.9,-3.43], size: [0.4,0.3,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [15.36,3.2,9.36], size: [0.24,1.9,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [15.37,4.2,9.36], size: [0.95,0.24,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [15.36,9.6,9.36], size: [0.7,1.3,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [15.36,10.9,9.36], size: [0.4,0.3,0.3], color: '1f1d1a', deg: -68, slot: 'trim' },
    { t: 'box', at: [14.77,3.2,5.67], size: [0.24,1.9,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [14.78,4.2,5.67], size: [0.95,0.24,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [14.77,9.6,5.67], size: [0.7,1.3,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [14.77,10.9,5.67], size: [0.4,0.3,0.3], color: '1f1d1a', deg: -130, slot: 'trim' },
    { t: 'box', at: [9.48,7.6,-6.91], size: [0.3,1.5,0.3], color: '1f1d1a', deg: -100, slot: 'trim' },
    { t: 'box', at: [7.6,4.5,-9.14], size: [0.3,1.5,0.3], color: '1f1d1a', deg: -160, slot: 'trim' },
    { t: 'chimneys', at: [[-9.8,-2,8.2,0.9,0.9]], color: '8d8576' },
    {
      t: 'turned',
      at: [-13.8,-4.2],
      slot: 'wall',
      color: '8f8776',
      layers: [[-1,2.9000000000000004],[1.3,2.8000000000000003],[2.6,2.7]]
    },
    {
      t: 'wall',
      path: [[-11.55,-4.2],[-11.85,-3.08],[-12.68,-2.25],[-13.8,-1.95],[-14.93,-2.25],[-15.75,-3.08],[-16.05,-4.2],[-15.75,-5.32],[-14.93,-6.15],[-13.8,-6.45],[-12.68,-6.15],[-11.85,-5.33]],
      h: 4.68,
      color: '8f8776',
      thick: 0.9,
      ragged: 0.45000000000000007,
      step: 1.2,
      closed: true
    },
    {
      t: 'wall',
      path: [[14.5,11],[15.5,18],[14,27]],
      h: [3.4,2.6,1.8],
      color: '948b78',
      thick: 1.3,
      ragged: 0.35,
      step: 1.5
    },
    { t: 'wall', path: [[6,11],[-3,12]], h: [3,1.6], color: '8f8776', thick: 1.1, ragged: 0.45, step: 1.5 }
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
