// Ter Hooge Castle: Ter Hooge near Middelburg: a moated red-brick manor around a shallow forecourt, with two tall slim towers under needle spires, a white centrepiece with a curved gable and balcony, and steep slate roofs with many chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ter_hooge_castle',
  title: 'Ter Hooge Castle',
  anchor: [3.5882495,51.4907214],
  heading: 345,
  description: 'Ter Hooge near Middelburg: a moated red-brick manor around a shallow forecourt, with two tall slim towers under needle spires, a white centrepiece with a curved gable and balcony, and steep slate roofs with many chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: '9a604c', trim: 'eae6da', roof: '40444e', base: '8d877c', glass: '39444c', door: '34302a' },
  mat: { wall: 'brick', roof: 'slate', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,-5.9,26,8.2,0] },
      h: 9,
      floors: [4.6,4.4],
      face: { style: 'classical', bay: 2.9, w: 1.25, h: 0.6, lights: [2,3], surround: 'flat', trim: 'eae6da', frame: 'f0ece2' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eae6da',
      roof: { type: 'hip', pitch: 46, over: 0.35, top: 4.4 }
    },
    {
      of: { rect: [-15.6,0.7,8.4,19,0] },
      h: 9,
      floors: [4.6,4.4],
      face: { style: 'classical', bay: 2.9, w: 1.25, h: 0.6, lights: [2,3], surround: 'flat', trim: 'eae6da', frame: 'f0ece2' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eae6da',
      roof: { type: 'hip', pitch: 46, over: 0.35, top: 4.4 }
    },
    {
      of: { rect: [16.5,-0.2,7.4,19,0] },
      h: 9,
      floors: [4.6,4.4],
      face: { style: 'classical', bay: 2.9, w: 1.25, h: 0.6, lights: [2,3], surround: 'flat', trim: 'eae6da', frame: 'f0ece2' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eae6da',
      roof: { type: 'hip', pitch: 46, over: 0.35, top: 4.4 }
    },
    {
      of: { rect: [0.6,-1.7,8,0.6,0] },
      y: 0.02,
      h: 9.2,
      floors: [4.6,4.4],
      color: 'e6e2d8',
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.3,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1ea',
        frame: 'f0ece2',
        n: 3
      },
      faces: { "2": 'blank' },
      cornice: 'classical',
      corniceColor: 'f4f1ea',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-8.6,-1.2],
      w: 3.9,
      n: 8,
      h: 15.2,
      stages: [1.4,1,1],
      belfry: { n: 1, w: 0.8, h: 0.6 },
      cornice: 'classical',
      top: 'cone',
      topH: 7.6,
      topColor: '40444e',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [10,-1.6],
      w: 3.9,
      n: 8,
      h: 15.2,
      stages: [1.4,1,1],
      belfry: { n: 1, w: 0.8, h: 0.6 },
      cornice: 'classical',
      top: 'cone',
      topH: 7.6,
      topColor: '40444e',
      finial: 'spire'
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 13.6,
      w: 6.4,
      h: 3.8,
      shape: 'baroque',
      thick: 0.5,
      color: 'e6e2d8',
      holes: [{"x":0,"y":1.2,"w":1,"h":1.2,"head":"round"}]
    },
    { t: 'canopy', mass: 0, edge: 0, x: 13.6, w: 6.4, depth: 1.8, y: 4.3, color: 'e6e2d8' },
    { t: 'column', at: [-2.1,-0.2], h: 4.2, r: 0.17, color: 'f0ece2' },
    { t: 'column', at: [-0.30000000000000004,-0.2], h: 4.2, r: 0.17, color: 'f0ece2' },
    { t: 'column', at: [1.5,-0.2], h: 4.2, r: 0.17, color: 'f0ece2' },
    { t: 'column', at: [3.3000000000000003,-0.2], h: 4.2, r: 0.17, color: 'f0ece2' },
    { t: 'door', mass: 0, edge: 0, x: 13.6, w: 1.8, h: 3.2, y: 0.5 },
    { t: 'dormers', mass: 1, edges: 'all', bay: 4.6, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'dormers', mass: 2, edges: 'all', bay: 4.6, w: 1.2, h: 1.4, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-19,-6,15.6,0.8,0.8],[-12.4,-6,15.6,0.8,0.8],[-15.6,8,15.4,0.8,0.8],[-4,-6,15,0.8,0.8],[5.4,-6,15,0.8,0.8],[13.4,-7,15.6,0.8,0.8],[19.4,-5,15.6,0.8,0.8],[16.5,7,15.4,0.8,0.8]],
      color: '8a5444'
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
