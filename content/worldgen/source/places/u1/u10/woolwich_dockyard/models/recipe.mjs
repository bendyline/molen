// Woolwich Dockyard: The Clock House of Woolwich Royal Dockyard: a square red brick office block with white doorcases, a dormered roof and a white clock turret with an open cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woolwich_dockyard',
  title: 'Woolwich Dockyard',
  anchor: [0.0532191,51.4938682],
  heading: 0.022015,
  description: 'The Clock House of Woolwich Royal Dockyard: a square red brick office block with white doorcases, a dormered roof and a white clock turret with an open cupola.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.19,7.7],[9.21,7.72],[9.18,-7.7],[-9.22,-7.73]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: '98604a', trim: 'ece8dc', roof: '5c5e64', base: '6c4a3c', glass: '3e4a54', door: '2f2b28' },
  mat: { wall: 'brick', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [4.6,4.2],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        head: 'segment',
        surround: 'flat',
        trim: 'd9d2c2',
        frame: 'f0ede4',
        lights: [3,4]
      },
      base: { h: 0.7, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ece8dc',
      roof: { type: 'hip', pitch: 30, over: 0.35, top: 3 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [0,2], bay: 3.2, w: 1.1, h: 1.2, in: 0.7, roof: 'flat' },
    { t: 'dormers', mass: 0, edges: [1,3], bay: 4, w: 1.1, h: 1.2, in: 0.7, roof: 'flat' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 3.5999999999999996,
      w: 2.2,
      h: 3.6,
      d: 0.5,
      doorW: 1.2,
      doorH: 2.5,
      rise: 0.45,
      color: 'ece8dc',
      roofColor: 'ece8dc'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 9.2,
      w: 2.8,
      h: 4,
      d: 0.5,
      doorW: 1.2,
      doorH: 2.5,
      rise: 0.7,
      color: 'ece8dc',
      roofColor: 'ece8dc'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 14.799999999999999,
      w: 2.2,
      h: 3.6,
      d: 0.5,
      doorW: 1.2,
      doorH: 2.5,
      rise: 0.45,
      color: 'ece8dc',
      roofColor: 'ece8dc'
    },
    { t: 'steps', mass: 0, edge: 0, w: 3.4, n: 4, h: 0.6, out: 1.2 },
    { t: 'chimneys', at: [[-6,-3,13.6,1.6,0.8,0],[6,-3,13.6,1.6,0.8,0]] },
    { t: 'box', at: [0,10.4,0], size: [3.5,2.2,3.5], color: 'e6e2d6' },
    {
      t: 'tower',
      at: [0,0],
      w: 2.7,
      h: 15.6,
      stages: [1],
      belfry: false,
      clock: { r: 0.75 },
      top: 'none',
      color: 'f0ede4',
      cornice: 'classical'
    },
    {
      t: 'cupola',
      at: [0,0],
      y: 15.6,
      r: 1.25,
      columns: 8,
      drum: 2.5,
      rise: 1.5,
      shape: 'dome',
      dome: 'e4e2da',
      ribs: 8,
      finial: 'spire',
      finialH: 1.8
    }
  ],
  bury: 2
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
