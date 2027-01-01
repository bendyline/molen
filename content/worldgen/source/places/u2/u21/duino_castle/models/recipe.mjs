// Duino Castle: Clifftop castle of ochre ranges with red tile roofs round a court, with older gray battlemented work and a tall square tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'duino_castle',
  title: 'Duino Castle',
  anchor: [13.6038972,45.7718079],
  heading: 160,
  description: 'Clifftop castle of ochre ranges with red tile roofs round a court, with older gray battlemented work and a tall square tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[12.62,-9.42],[8.04,-10.21],[0.41,10.74],[8.34,12.07],[7.88,17],[13.91,18.09],[21.77,-4.1],[19.42,-4.96],[20.98,-9.26],[13.08,-11.91]]
    },
    {
      ring: [[-8.04,26.05],[-7.81,27.25],[-21.26,25.23],[-21.46,22.72],[-26.3,23.84],[-27.51,27.17],[-24.36,30.09],[-15.43,31.12],[-14.66,32.07],[-12.92,33.36],[-11.09,33.81],[-9.51,33.72],[-7.71,33.05],[-6.89,32.01],[3.61,33.62],[5.52,29]]
    },
    { ring: [[8.34,12.07],[0.41,10.74],[-2.32,23.71],[-4.42,23.39],[-8.04,26.05],[5.52,29],[7.88,17]] },
    { ring: [[-2.33,21.93],[-6.58,15.95],[-12.37,20.27],[-8.04,26.05]] },
    { ring: [[13.63,-14.6],[9.22,-15.31],[8.04,-10.21],[12.62,-9.42]] },
    { ring: [[23.31,11.76],[26.52,5.38],[19.27,2.75],[17.12,9.28]] },
    {
      ring: [[-19.55,8.35],[-20.87,8.31],[-21.02,11.13],[-23.78,11.46],[-23.79,13.89],[-22.47,13.93],[-22.53,15.9],[-20.28,15.84]]
    }
  ],
  ground: {
    x: -32.3,
    z: -32.5,
    step: 6,
    nx: 12,
    h: [-5.9,-5.7,-6.4,-7.7,-8.7,-9.2,-9.8,-10.6,-11.4,-12.2,-13,-13.9,-4.1,-4.1,-5,-5.9,-6.3,-6.5,-7.1,-7.9,-8.8,-9.5,-10.2,-10.9,-2.7,-2.8,-3.5,-4.2,-4.5,-4.6,-5,-5.5,-6.1,-6.7,-7.4,-8,-1.6,-1.8,-2.2,-2.5,-2.6,-2.8,-3.3,-3.8,-4.2,-4.5,-4.7,-5,-0.7,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-2.1,-2.5,-2.9,-3.1,-3.2,0.6,0.6,0.4,0.2,-0.1,-0.3,-0.6,-0.9,-1.2,-1.4,-1.6,-1.9,2,2,1.8,1.4,1.1,0.8,0.4,0.1,-0.3,-0.6,-0.8,-1,3.7,3.5,3,2.7,2.3,1.9,1.5,1,0.6,0.1,-0.3,-1,5.5,5.2,4.7,4.1,3.6,3,2.6,2,1.5,0.8,0.2,-0.6,7.2,6.8,6.3,5.7,5.1,4.5,3.8,3,2.3,1.5,0.8,0.1,8.7,8.2,7.8,7.3,6.7,6,5.3,4.5,3.5,2.4,1.5,0.9,10.1,9.6,9.1,8.5,7.9,7.3,6.7,5.9,4.8,3.7,2.8,2.1,11.5,10.9,10.3,9.7,9.1,8.5,7.8,7,6,5,4.1,3.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd4ab66', wall2: 'b5ab98', trim: 'e3d6b8', roof: 'b05f42', base: 'a89a80', glass: '39404a', door: '4a3526' },
  mat: { wall: 'plaster_lime', wall2: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-21.3,25.2],[-12.8,26],[-12,-19],[-16.4,-19.8],[-20.2,-3.2]] },
      h: 14,
      floors: 3,
      face: { style: 'classical', bay: 3.6, w: 1.15, h: 0.6, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-12,-11.3],[-12,-19.4],[9.6,-27.4],[19.6,-27.9],[21,-11.7],[13.6,-14.6],[8.1,-19]] },
      h: 13,
      floors: 3,
      face: { style: 'classical', bay: 3.6, w: 1.15, h: 0.6, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: 'part:0',
      h: 16.5,
      floors: 4,
      face: { style: 'classical', bay: 3.6, w: 1.15, h: 0.6, lights: [2,3], surround: 'flat' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: 'part:1',
      h: 17.5,
      floors: 4,
      face: { style: 'classical', bay: 3.6, w: 1.15, h: 0.6, lights: [2,3], surround: 'flat' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: 'part:2',
      h: 19,
      floors: 4,
      slot: 'wall2',
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 }, color: '8a8274' }
    },
    {
      of: 'part:3',
      h: 33,
      floors: 7,
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 0.9, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 }, color: '8a8274' }
    },
    {
      of: { rect: [-7.3,21,3.6,3.6,-36] },
      y: 33,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 }, color: '8a8274' }
    },
    {
      of: 'part:4',
      h: 22,
      floors: 5,
      slot: 'wall2',
      face: { style: 'slits', bay: 3, w: 0.7 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 }, color: '8a8274' }
    },
    {
      of: 'part:5',
      h: 8,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.15, h: 0.6, lights: [2,3], surround: 'flat' },
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: 'part:6',
      h: 9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 }, color: '8a8274' }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      near: 1,
      slot: 'wall',
      at: [[-17,-8,19.6,1,1],[-17,4,19.6,1,1],[-17,15,19.6,1,1],[0,-20,18.4,1,1],[12,-22,18.4,1,1],[14,0,22,1,1],[-20,28,22.4,1,1],[-4,30,22.4,1,1]]
    },
    { t: 'flag', at: [-7.3,38,21], h: 6, color: 'b8342e', near: 1 }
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
