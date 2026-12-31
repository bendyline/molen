// Byland Abbey: The ruined church of Byland Abbey in warm buff stone: the west front with three doorways, a tier of lancets, the lower half of the great rose window and a tall pinnacled turret, the standing north aisle wall with its windows, pier bases in the grass and broken transept and east walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'byland_abbey',
  title: 'Byland Abbey',
  anchor: [-1.15897894,54.2031912],
  heading: 91,
  description: 'The ruined church of Byland Abbey in warm buff stone: the west front with three doorways, a tier of lancets, the lower half of the great rose window and a tall pinnacled turret, the standing north aisle wall with its windows, pier bases in the grass and broken transept and east walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a2906a', base: '8d8063' },
  mat: { wall: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-14,58],[-2,58]],
      y: 0,
      h: [8,8],
      thick: 2,
      ragged: 0.0001,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":1,"bay":4,"w":3,"h":5.4,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-14,58],[-2,58]],
      y: 8,
      h: [8,8],
      thick: 1.8,
      ragged: 0.0001,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":5,"bay":2.2,"w":1.25,"h":6.4,"sill":0.8,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-14,58],[-12.8,58],[-12.2,58],[-11,58],[-9.6,58],[-8,58],[-6.4,58],[-5,58],[-3.8,58],[-3.2,58],[-2,58]],
      y: 16,
      h: [8,8,4.831,2.767,1.638,1.24,1.638,2.767,4.831,8,8],
      thick: 1.8,
      ragged: 0.0001,
      step: 1,
      color: 'a2906a'
    },
    {
      t: 'wall',
      path: [[-20,58],[-14,58]],
      y: 0,
      h: [9,9],
      thick: 1.8,
      ragged: 0.0001,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":1,"bay":3,"w":2.2,"h":4.2,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-20,58],[-14,58]],
      y: 9,
      h: [5.5,9],
      thick: 1.5,
      ragged: 0.2,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":2,"bay":2.2,"w":1.1,"h":4.4,"sill":0.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-2,58],[4,58]],
      y: 0,
      h: [9,8],
      thick: 1.8,
      ragged: 0.06,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":1,"bay":3,"w":2.2,"h":4.2,"sill":0,"head":"pointed"}]
    },
    { t: 'box', at: [-14.2,0,58], size: [1.9,26,2], color: 'a2906a' },
    {
      t: 'turned',
      at: [-14.2,58],
      layers: [[25.8,1.15],[28.4,1.15],[28.8,1.35],[29.2,0.85],[33.5,0.05]],
      color: 'a2906a',
      n: 8
    },
    { t: 'box', at: [-1.8,0,58], size: [1.8,23.5,2], color: 'a2906a' },
    {
      t: 'wall',
      path: [[-19.6,57],[-19.6,8]],
      y: 0,
      h: [10.5,10.5],
      thick: 1.4,
      ragged: 0.1,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":8,"bay":5.8,"w":1.9,"h":5.6,"sill":2.8,"head":"pointed"}]
    },
    { t: 'wall', path: [[3.6,57],[3.6,8]], y: 0, h: [3.2,2.4], thick: 1.4, ragged: 0.55, step: 1.6, color: 'a2906a' },
    {
      t: 'wall',
      path: [[-19.6,8],[-28.5,8],[-28.5,-8],[-19.6,-8]],
      y: 0,
      h: [7,8,6,7],
      thick: 1.5,
      ragged: 0.4,
      step: 1.6,
      color: 'a2906a'
    },
    { t: 'wall', path: [[3.6,8],[12.5,8]], y: 0, h: [5,6], thick: 1.5, ragged: 0.4, step: 1.6, color: 'a2906a' },
    {
      t: 'wall',
      path: [[12.5,8],[12.5,-8]],
      y: 0,
      h: [7,7],
      thick: 1.5,
      ragged: 0.35,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":2,"bay":6,"w":2,"h":3.5,"sill":1.5,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[12.5,-8],[3.6,-8]],
      y: 0,
      h: [16,9],
      thick: 1.5,
      ragged: 0.25,
      step: 1.2,
      color: 'a2906a',
      holes: [{"n":2,"bay":3,"w":1.3,"h":4,"sill":4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-19.6,-8],[-19.6,-36]],
      y: 0,
      h: [6,4.5],
      thick: 1.5,
      ragged: 0.4,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":4,"bay":6,"w":1.8,"h":3,"sill":1.6,"head":"pointed"}]
    },
    { t: 'wall', path: [[3.6,-8],[3.6,-36]], y: 0, h: [4,3], thick: 1.5, ragged: 0.5, step: 1.6, color: 'a2906a' },
    {
      t: 'wall',
      path: [[-19.6,-36],[3.6,-36]],
      y: 0,
      h: [8.5,8],
      thick: 1.5,
      ragged: 0.25,
      step: 1.6,
      color: 'a2906a',
      holes: [{"n":5,"bay":4.4,"w":2,"h":5,"sill":1.8,"head":"pointed"}]
    },
    { t: 'turned', at: [-13.6,13], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-13.6,18.8], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-13.6,24.6], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-13.6,30.4], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-13.6,36.2], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-13.6,42], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-13.6,47.8], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[1.1,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,13], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,18.8], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,24.6], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,30.4], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,36.2], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,42], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 },
    { t: 'turned', at: [-2.4,47.8], layers: [[0,1.15],[0.35,1.15],[0.4,0.9],[0.8,0.9]], color: '8d8063', n: 8, near: 1 }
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
