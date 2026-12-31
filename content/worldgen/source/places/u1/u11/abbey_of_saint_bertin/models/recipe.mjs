// Abbey of Saint Bertin: The ruins of the Abbey of Saint Bertin at Saint-Omer: what is left of the Gothic abbey church, pale broken masonry with a tall pointed arch at the west end where the great tower stood, shafts and buttresses, and low walls along the nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbey_of_saint_bertin',
  title: 'Abbey of Saint Bertin',
  anchor: [2.2638858,50.750718],
  heading: 80,
  description: 'The ruins of the Abbey of Saint Bertin at Saint-Omer: what is left of the Gothic abbey church, pale broken masonry with a tall pointed arch at the west end where the great tower stood, shafts and buttresses, and low walls along the nave.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b0a797', trim: 'bdb4a2', roof: '8a8275', base: '8a8275', glass: '2a2620', door: '2a2620' },
  mat: { wall: 'stone_limestone', roof: 'stone_drywall', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-9,14.6],[13.4,14.6]],
      h: [17,15],
      thick: 1.7,
      ragged: 0.12,
      step: 1.3,
      color: 'b0a797',
      holes: [
        { edge: 0, at: 10.6, w: 6.4, h: 13, sill: 0, head: 'pointed' },
        { edge: 0, at: 3.2, w: 1.5, h: 4, sill: 5, head: 'pointed' },
        { edge: 0, at: 18.8, w: 1.5, h: 4, sill: 5, head: 'pointed' }
      ]
    },
    { t: 'box', at: [-4.4,0,16.6], size: [1.7,9.3,2.4], color: 'b0a797' },
    { t: 'box', at: [-4.4,9.3,16.6], size: [1.36,5.7,1.56], color: 'b0a797' },
    {
      t: 'turned',
      at: [-4.4,13.4],
      layers: [[0,1.0499999999999998],[0.8,0.7],[14,0.7],[14.5,0.35]],
      color: 'bdb4a2',
      n: 8
    },
    { t: 'box', at: [6.4,0,16.6], size: [1.7,9.3,2.4], color: 'b0a797' },
    { t: 'box', at: [6.4,9.3,16.6], size: [1.36,5.7,1.56], color: 'b0a797' },
    {
      t: 'turned',
      at: [6.4,13.4],
      layers: [[0,1.0499999999999998],[0.8,0.7],[14,0.7],[14.5,0.35]],
      color: 'bdb4a2',
      n: 8
    },
    { t: 'box', at: [-9.4,0,15.4], size: [1.2,6.82,1.6], color: 'b0a797' },
    { t: 'box', at: [-9.4,6.82,15.4], size: [0.96,4.18,1.04], color: 'b0a797' },
    { t: 'box', at: [13.8,0,15], size: [1.2,6.2,1.6], color: 'b0a797' },
    { t: 'box', at: [13.8,6.2,15], size: [0.96,3.8,1.04], color: 'b0a797' },
    {
      t: 'wall',
      path: [[-4.6,14],[-5,-4]],
      h: [13,4],
      thick: 1.7,
      ragged: 0.22,
      step: 1.3,
      color: 'b0a797',
      holes: [
        { edge: 0, at: 4, w: 2.4, h: 6.5, sill: 0, head: 'pointed' },
        { edge: 0, at: 9.5, w: 2.4, h: 5.5, sill: 0, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[7.4,14],[8,-12]],
      h: [14,6],
      thick: 1.7,
      ragged: 0.22,
      step: 1.3,
      color: 'b0a797',
      holes: [
        { edge: 0, at: 4, w: 2.6, h: 7, sill: 0, head: 'pointed' },
        { edge: 0, at: 10.5, w: 2.6, h: 6, sill: 0, head: 'pointed' },
        { edge: 0, at: 17, w: 2.4, h: 4, sill: 0.8, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-11.8,-27],[-12,-5],[-9.8,10]],
      h: [3.5,5,7],
      thick: 1.4,
      ragged: 0.22,
      step: 1.3,
      color: 'b0a797',
      holes: [{"edge":0,"at":11,"n":3,"bay":5,"w":1.6,"h":2.2,"sill":0.8,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[16,-20],[16.4,0],[16,12]],
      h: [4,6,8],
      thick: 1.4,
      ragged: 0.22,
      step: 1.3,
      color: 'b0a797',
      holes: [{"edge":0,"at":10,"n":3,"bay":5,"w":1.6,"h":3,"sill":0.8,"head":"pointed"}]
    },
    { t: 'box', at: [-13.2,0,-22], size: [1.6,2.108,1.1], color: 'b0a797' },
    { t: 'box', at: [-13.2,2.108,-22], size: [1.2800000000000002,1.292,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [-13.2,0,-16], size: [1.6,2.108,1.1], color: 'b0a797' },
    { t: 'box', at: [-13.2,2.108,-16], size: [1.2800000000000002,1.292,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [-13.2,0,-10.8], size: [1.6,2.108,1.1], color: 'b0a797' },
    { t: 'box', at: [-13.2,2.108,-10.8], size: [1.2800000000000002,1.292,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [-13.2,0,-5.4], size: [1.6,2.108,1.1], color: 'b0a797' },
    { t: 'box', at: [-13.2,2.108,-5.4], size: [1.2800000000000002,1.292,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [17.4,0,-18.6], size: [1.6,2.604,1.1], color: 'b0a797' },
    { t: 'box', at: [17.4,2.604,-18.6], size: [1.2800000000000002,1.596,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [17.4,0,-11.9], size: [1.6,2.604,1.1], color: 'b0a797' },
    { t: 'box', at: [17.4,2.604,-11.9], size: [1.2800000000000002,1.596,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [17.4,0,-6], size: [1.6,2.604,1.1], color: 'b0a797' },
    { t: 'box', at: [17.4,2.604,-6], size: [1.2800000000000002,1.596,0.7150000000000001], color: 'b0a797' },
    { t: 'box', at: [17.4,0,0], size: [1.6,2.604,1.1], color: 'b0a797' },
    { t: 'box', at: [17.4,2.604,0], size: [1.2800000000000002,1.596,0.7150000000000001], color: 'b0a797' },
    {
      near: 1,
      t: 'turned',
      at: [-4.9,1.5],
      layers: [[0,1.2000000000000002],[0.8,0.8],[4,0.8],[4.5,0.4]],
      color: 'bdb4a2',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.9,-10],
      layers: [[0,1.2000000000000002],[0.8,0.8],[1.5,0.8],[2,0.4]],
      color: 'bdb4a2',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.9,-16],
      layers: [[0,1.2000000000000002],[0.8,0.8],[0.8999999999999999,0.8],[1.4,0.4]],
      color: 'bdb4a2',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [8,-17],
      layers: [[0,1.2000000000000002],[0.8,0.8],[2.1,0.8],[2.6,0.4]],
      color: 'bdb4a2',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [7.9,-22],
      layers: [[0,1.2000000000000002],[0.8,0.8],[1.1,0.8],[1.6,0.4]],
      color: 'bdb4a2',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [1.5,-13],
      layers: [[0,1.2000000000000002],[0.8,0.8],[0.4,0.8],[0.9,0.4]],
      color: 'bdb4a2',
      n: 8
    }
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
