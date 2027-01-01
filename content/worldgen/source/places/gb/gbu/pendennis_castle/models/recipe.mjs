// Pendennis Castle: Pendennis Castle above Falmouth: Henry VIII's round granite gun tower with its forebuilding and stair turrets, ringed by a low crenellated wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pendennis_castle',
  title: 'Pendennis Castle',
  anchor: [-5.0466234,50.1460532],
  heading: 174,
  description: 'Pendennis Castle above Falmouth: Henry VIII\'s round granite gun tower with its forebuilding and stair turrets, ringed by a low crenellated wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[9.23,2.68],[9.45,0.59],[8.88,-3.13],[6.91,-6.41],[3.69,-8.67],[1.83,-9.25],[-0.08,-9.45],[-3.83,-8.5],[-5.64,-7.73],[-7.14,-6.35],[-8.27,-4.73],[-9.61,-1.22],[-9.43,2.65],[-7.68,6.1],[-6.3,7.59],[-4.69,8.73],[-2.84,9.5],[-0.96,9.88],[2.76,9.32],[6.21,7.56],[7.54,5.97]]
    },
    {
      ring: [[16.5,14.03],[12.79,7.29],[10.55,8.4],[10.4,8],[8.36,9.13],[6.73,6.27],[0.81,9.5],[1.92,11.73],[1.3,12.24],[3.22,15.9],[4.02,15.61],[7.21,21.9],[13.32,18.69],[12.23,16.28]]
    }
  ],
  ground: {
    x: -25.8,
    z: -25.6,
    step: 6,
    nx: 10,
    h: [-2.9,-2.4,-2.2,-2,-2.1,-2.2,-2.5,-2.9,-3.2,-3.6,-2,-1.5,-1.3,-1.1,-1.2,-1.4,-1.7,-2,-2.4,-2.8,-1.4,-0.9,-0.7,-0.6,-0.7,-0.9,-1.1,-1.3,-1.7,-2,-0.9,-0.4,-0.2,0,-0.2,-0.4,-0.6,-0.8,-1.1,-1.5,-0.6,-0.2,0,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.9,-0.3,0,0.2,0.3,0.2,0.1,0,-0.2,-0.4,-0.6,-0.2,0.1,0.2,0.3,0.3,0.2,0.2,0.1,-0.1,-0.3,-0.2,0.1,0.2,0.3,0.4,0.4,0.4,0.3,0.2,0.1,-0.2,0,0.2,0.4,0.5,0.6,0.6,0.6,0.6,0.4,-0.3,0,0.2,0.4,0.6,0.8,0.9,0.9,0.8,0.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b3aa98', trim: 'c6bca6', roof: '6d6a64', base: '948b7a', glass: '22262a', door: '3a2c20' },
  mat: { wall: 'stone_granite', roof: 'membrane', trim: 'stone_granite' },
  masses: [
    {
      of: 'part:0',
      h: 14,
      floors: [5,4.5,4.5],
      face: {
        style: 'arched',
        bay: 6,
        w: 1.5,
        h: 0.34,
        sillAt: 0.45,
        surround: 'arch',
        head: 'segment',
        trim: 'cabfa8',
        glass: '22262a',
        rows: { "0": 'blank' }
      },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.4, gap: 1, h: 1.1 } }
    },
    {
      of: 'part:1',
      h: 11,
      floors: [4,3.5,3.5],
      face: { style: 'slits', bay: 3.2, w: 0.9, h: 0.5, surround: 'flat', trim: 'cabfa8' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.4, gap: 1, h: 0.9 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[6.6,20.5],[-2.2,21.3],[-10.2,18.9],[-16.5,13.4],[-20.2,6.3],[-21,-2.2],[-18.7,-9.9],[-13.6,-16.1],[-6.1,-20.1],[2.1,-20.8],[9.9,-18.4],[16.3,-13.1],[20.1,-5.8],[21,2.4],[18.6,10.4],[16.4,13.3],[13.3,18.7]],
      h: 4.6,
      thick: 1.4,
      crenel: { w: 2, gap: 1.1, h: 0.9 },
      color: 'b3aa98'
    },
    {
      t: 'tower',
      at: [10,10.4],
      w: 3.4,
      n: 8,
      h: 15.4,
      stages: 3,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.8, gap: 0.6, h: 0.8 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [13.6,15],
      w: 4.4,
      n: 8,
      h: 12.4,
      stages: 2,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.9, gap: 0.6, h: 0.8 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [5.6,6],
      w: 3,
      n: 8,
      h: 18.4,
      stages: 4,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.5, h: 0.7 },
      y: 0.02
    },
    { t: 'flag', at: [0,0], y: 14, h: 9 }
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
