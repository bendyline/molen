// Scone Palace: Gothic Revival palace of red-brown sandstone near Perth, built round two courts, with battlements, square towers beside the door and slim corner turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scone_palace',
  title: 'Scone Palace',
  anchor: [-3.43841066,56.42289258],
  heading: 52.92692668,
  description: 'Gothic Revival palace of red-brown sandstone near Perth, built round two courts, with battlements, square towers beside the door and slim corner turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[45.47,18.54],[45.47,-18.71],[-43.63,-18.56],[-43.54,-7.73],[-23.03,-7.76],[-22.99,7.8],[-39.6,7.87],[-39.71,2],[-45.03,1.91],[-45.05,18.65]],
      holes: [
        [[-8.19,7.39],[6.25,7.74],[6.42,-2.07],[-8.03,-2.42]],
        [[10.21,4.95],[27.36,5.27],[27.59,-4.9],[10.56,-5.36]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -49.7,
    z: -23.5,
    step: 6,
    nx: 19,
    h: [1.5,1.8,2.1,2.3,2.6,2.8,3,3.1,3.1,3.2,3.2,3.2,3.2,3.1,3,2.9,2.8,2.6,2.5,0.9,1.2,1.4,1.6,1.8,2,2.2,2.2,2.3,2.3,2.3,2.4,2.4,2.3,2.3,2.2,2.1,2,1.9,0.3,0.5,0.8,0.9,1.1,1.3,1.4,1.4,1.5,1.4,1.5,1.6,1.6,1.5,1.5,1.5,1.4,1.3,1.3,-0.2,0,0.1,0.3,0.5,0.5,0.6,0.7,0.7,0.7,0.7,0.7,0.8,0.8,0.8,0.7,0.7,0.7,0.7,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0.1,0,0,0.1,-1.2,-1,-0.9,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.5,-1.6,-1.6,-1.5,-1.4,-1.4,-1.4,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.3,-1.3,-1.2,-1.2,-1.1,-2.1,-2.1,-2,-2,-2,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-1.9,-1.9,-1.9,-1.8,-1.7,-2.5,-2.5,-2.5,-2.5,-2.5,-2.5,-2.6,-2.6,-2.7,-2.8,-2.8,-2.8,-2.7,-2.6,-2.5,-2.4,-2.4,-2.3,-2.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a68371', trim: 'bb9c88', roof: '6f6d6a', base: '8f6f60', glass: '39424a', door: '4a3022' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'membrane', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: [5.4,4.2],
      face: { style: 'georgian', bay: 4.6, w: 1.5, h: 0.52, lights: [3,4], surround: 'flat', trim: 'bb9c88' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.8,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [33.2,6.1,24.4,25,0] },
      h: 11,
      floors: [6,5],
      face: { style: 'georgian', bay: 4.6, w: 1.5, h: 0.52, lights: [3,4], surround: 'flat', trim: 'bb9c88' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'corbel',
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [-3,7.4,9.6,23.4,0] },
      h: 11.2,
      floors: [6,5.2],
      face: { style: 'georgian', bay: 4.6, w: 1.5, h: 0.52, lights: [3,4], surround: 'flat', trim: 'bb9c88' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'corbel',
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [44.7,17.2,3.4,3.4,0] },
      h: 13.6,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [44.9,10.6,3.6,4.7,0] },
      h: 15.4,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [44.9,2.1,3.6,4.7,0] },
      h: 15.4,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [44.7,-5,3.4,3.4,0] },
      h: 13.6,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [-3,18.4,6.6,2.6,0] },
      h: 13.8,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 1.7, h: 0.5, lights: [2,4], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [1.9,17.4,2.6,2.6,0] },
      h: 17,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [-43.6,17.2,3.2,3.2,0] },
      h: 12.6,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [-29.4,17.8,3,2.4,0] },
      h: 13.4,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [22.2,17.8,3,2.4,0] },
      h: 13.2,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [-42,-17.2,3.2,3.2,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    },
    {
      of: { rect: [44.4,-17.4,2.8,2.8,0] },
      h: 10.8,
      floors: 3,
      face: { style: 'gothic', bay: 99, w: 0.95, h: 0.42, lights: [1,3], surround: 'hood', trim: 'bb9c88' },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '8f6f60',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.75 }, color: '6f6d6a', coping: 'bb9c88' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, x: 12.3, y: 0.9, w: 2.4, h: 3.4, head: 'pointed', surround: 'arch', steps: 0 },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: 'bb9c88',
      at: [[46.6,0,6.3,0.42,0.9,4,0],[47,0,6.3,0.42,0.72,4.3,0],[47.4,0,6.3,0.42,0.54,4.6,0],[47.8,0,6.3,0.42,0.36,4.9,0],[48.2,0,6.3,0.42,0.18,5.2,0]]
    },
    { t: 'window', mass: 1, edge: 1, x: 12.3, y: 6.7, w: 1.6, h: 2.8, head: 'flat', lights: [3,4], trim: 'bb9c88' },
    { t: 'relief', near: 2, mass: 1, edge: 1, x: 12.3, y: 5, w: 1, h: 1.1, d: 0.14, color: 'b5694c' },
    {
      t: 'chimneys',
      color: '8f6f60',
      at: [[27,4,14.6,2.6,0.9],[36,-2,14.6,2.6,0.9],[12,13.6,13.4,2.4,0.9],[-15,13.6,13.4,2.4,0.9],[-14,-13,12.8,2.4,0.9],[16,-13,12.8,2.4,0.9],[-36,13,12.8,2.2,0.9]]
    },
    { t: 'flag', at: [-29.4,13.8,17.8], h: 5, color: 'c9a53a' }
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
