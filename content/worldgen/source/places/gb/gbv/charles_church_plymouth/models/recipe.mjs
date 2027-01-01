// Charles Church, Plymouth: Charles Church in Plymouth, kept as a roofless shell in memory of the Blitz: grey limestone walls with large empty pointed windows, tall east and side gables and a square west tower with a tall pointed stone spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charles_church_plymouth',
  title: 'Charles Church, Plymouth',
  anchor: [-4.1358243,50.37169329],
  heading: 84.55966797,
  description: 'Charles Church in Plymouth, kept as a roofless shell in memory of the Blitz: grey limestone walls with large empty pointed windows, tall east and side gables and a square west tower with a tall pointed stone spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6f6c68', trim: '9a948a', base: '625f5b', glass: '2a2c30', door: '3a3028' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-11.6,7.8],[-11.6,-13]],
      h: 6.8,
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [
        { edge: 0, at: 3.6, w: 2.8, h: 4.6, sill: 1.1, head: 'pointed' },
        { edge: 0, at: 10.4, w: 2.8, h: 4.6, sill: 1.1, head: 'pointed' },
        { edge: 0, at: 17.2, w: 2.8, h: 4.6, sill: 1.1, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[12.2,-1.6],[12.2,7.8]],
      h: 6.8,
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":4.7,"w":3,"h":4.6,"sill":1.1,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[12.2,-13.7],[12.2,-7.7],[12.2,-1.7]],
      h: [7,13.4,7],
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":5.99,"w":4.4,"h":7.6,"sill":1.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-11.6,-13.5],[-6,-13.5]],
      h: [6.8,8],
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: []
    },
    {
      t: 'wall',
      path: [[-6,-18.8],[0.3,-18.8],[6.5,-18.8]],
      h: [8.4,15.4,8.4],
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":6.29,"w":6,"h":9,"sill":1.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-6,-13.5],[-6,-18.4]],
      h: 8.4,
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":2.4,"w":2,"h":4.6,"sill":1.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[6.5,-18.4],[6.5,-13.7]],
      h: 8.4,
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":2.3,"w":2,"h":4.6,"sill":1.4,"head":"pointed"}]
    },
    { t: 'wall', path: [[6.5,-13.7],[12.2,-13.7]], h: 7, thick: 1, color: '6f6c68', ragged: 0.03, step: 0.9, holes: [] },
    {
      t: 'wall',
      path: [[-11.6,7.8],[-8.4,7.8],[-5,7.8]],
      h: [6.8,10.2,7],
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":3.3,"w":2.6,"h":4.6,"sill":1.2,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[5.2,7.8],[8.6,7.8],[12.2,7.8]],
      h: [7,10.2,6.8],
      thick: 1,
      color: '6f6c68',
      ragged: 0.03,
      step: 0.9,
      holes: [{"edge":0,"at":3.4,"w":2.6,"h":4.6,"sill":1.2,"head":"pointed"}]
    },
    {
      t: 'rods',
      near: 1,
      color: '9a948a',
      lines: [
        [[-0.7,1.6,-18.8],[-0.7,8.08,-18.8],0.12],
        [[1.3,1.6,-18.8],[1.3,8.08,-18.8],0.12],
        [[-2.7,6.550000000000001,-18.8],[0.3,10.149999999999999,-18.8],0.1],
        [[3.3,6.550000000000001,-18.8],[0.3,10.149999999999999,-18.8],0.1]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '9a948a',
      lines: [
        [[12.2,1.4,-6.966666666666667],[12.2,6.872,-6.966666666666667],0.12],
        [[12.2,1.4,-8.433333333333334],[12.2,6.872,-8.433333333333334],0.12],
        [[12.2,5.58,-5.5],[12.2,8.62,-7.7],0.1],
        [[12.2,5.58,-9.9],[12.2,8.62,-7.7],0.1]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '9a948a',
      lines: [
        [[-11.6,1.1,-8.933333333333334],[-11.6,4.412,-8.933333333333334],0.12],
        [[-11.6,1.1,-9.866666666666667],[-11.6,4.412,-9.866666666666667],0.12],
        [[-11.6,3.63,-8],[-11.6,5.469999999999999,-9.4],0.1],
        [[-11.6,3.63,-10.8],[-11.6,5.469999999999999,-9.4],0.1]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '9a948a',
      lines: [
        [[-11.6,1.1,-2.1333333333333333],[-11.6,4.412,-2.1333333333333333],0.12],
        [[-11.6,1.1,-3.066666666666667],[-11.6,4.412,-3.066666666666667],0.12],
        [[-11.6,3.63,-1.2000000000000002],[-11.6,5.469999999999999,-2.6],0.1],
        [[-11.6,3.63,-4],[-11.6,5.469999999999999,-2.6],0.1]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '9a948a',
      lines: [
        [[-11.6,1.1,4.666666666666667],[-11.6,4.412,4.666666666666667],0.12],
        [[-11.6,1.1,3.7333333333333334],[-11.6,4.412,3.7333333333333334],0.12],
        [[-11.6,3.63,5.6],[-11.6,5.469999999999999,4.2],0.1],
        [[-11.6,3.63,2.8000000000000003],[-11.6,5.469999999999999,4.2],0.1]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '9a948a',
      lines: [
        [[12.2,1.1,3.6],[12.2,4.412,3.6],0.12],
        [[12.2,1.1,2.6],[12.2,4.412,2.6],0.12],
        [[12.2,3.63,4.6],[12.2,5.469999999999999,3.1],0.1],
        [[12.2,3.63,1.6],[12.2,5.469999999999999,3.1],0.1]
      ]
    },
    { t: 'box', at: [-12.3,0,-6.2], size: [0.7,6,1], color: '6f6c68' },
    { t: 'box', at: [-12.3,0,0.6], size: [0.7,6,1], color: '6f6c68' },
    { t: 'box', at: [12.9,0,0.6], size: [0.7,6,1], color: '6f6c68' },
    { t: 'box', at: [12.9,0,-1.7], size: [0.7,6,1], color: '6f6c68' },
    { t: 'box', at: [12.9,0,-13.7], size: [0.7,6,1], color: '6f6c68' },
    {
      t: 'tower',
      at: [0.1,12.6],
      w: 9,
      h: 25,
      stages: [1.2,1,1.1],
      belfry: { n: 1, w: 1.8, h: 3.8 },
      clock: false,
      buttress: true,
      top: 'flat',
      pinnacles: true,
      quoins: false,
      color: '6f6c68'
    },
    { t: 'window', at: [0.1,17.15], y: 4.4, w: 2.4, h: 4, head: 'pointed', frame: '9a948a' },
    { t: 'door', at: [0.1,17.15], w: 2, h: 3.2, head: 'pointed' },
    { t: 'prism', of: { circle: [0.1,12.6,4.1,8,22.5] }, y: 25, h: 1.4, inset: 0, color: '6f6c68', top: '9a948a' },
    { t: 'turned', at: [0.1,12.6], layers: [[26.4,3.7],[47,0.12]], color: '7a6c5e', n: 8 },
    { t: 'finial', at: [0.1,12.6], y: 46.8, kind: 'vane', h: 1.6 },
    { t: 'turned', at: [-3.9,8.6], layers: [[24,0.55],[27.2,0.5],[30.4,0.04]], color: '9a948a', n: 6 },
    { t: 'turned', at: [-3.9,16.6], layers: [[24,0.55],[27.2,0.5],[30.4,0.04]], color: '9a948a', n: 6 },
    { t: 'turned', at: [4.1,8.6], layers: [[24,0.55],[27.2,0.5],[30.4,0.04]], color: '9a948a', n: 6 },
    { t: 'turned', at: [4.1,16.6], layers: [[24,0.55],[27.2,0.5],[30.4,0.04]], color: '9a948a', n: 6 }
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
