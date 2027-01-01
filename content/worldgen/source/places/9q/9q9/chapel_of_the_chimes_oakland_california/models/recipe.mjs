// Chapel of the Chimes: Julia Morgan’s Chapel of the Chimes on Piedmont Avenue: long low stucco ranges with red tile roofs, gabled entrance pavilions with deep round arches and a row of traceried pointed windows between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chapel_of_the_chimes_oakland_california',
  title: 'Chapel of the Chimes',
  anchor: [-122.24601939,37.83186074],
  heading: 46.31188778,
  description: 'Julia Morgan’s Chapel of the Chimes on Piedmont Avenue: long low stucco ranges with red tile roofs, gabled entrance pavilions with deep round arches and a row of traceried pointed windows between them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.6,
    z: -63.7,
    step: 6,
    nx: 15,
    h: [7.9,6.9,6,5.2,4.4,3.7,2.9,2,1.2,0.4,-0.4,-1.1,-1.6,-1.8,-1.9,7.9,6.8,5.8,4.8,4.1,3.4,2.7,1.9,1,0.2,-0.5,-1.2,-1.6,-1.8,-2,7.7,6.5,5.4,4.5,3.7,3,2.3,1.6,0.8,0,-0.8,-1.4,-1.7,-1.9,-2,7.6,6.1,5,4,3.3,2.6,1.9,1.2,0.5,-0.3,-1,-1.4,-1.8,-2,-2.1,7.3,5.9,4.5,3.6,2.9,2.2,1.5,0.8,0.1,-0.5,-1.1,-1.5,-1.9,-2.1,-2.2,7.1,5.7,4.4,3.3,2.5,1.8,1.2,0.5,-0.2,-0.7,-1.2,-1.7,-2,-2.1,-2.3,7,5.5,4.3,3.1,2.2,1.5,0.9,0.2,-0.3,-0.9,-1.4,-1.8,-2,-2.2,-2.3,7.1,5.5,4.1,3,2.1,1.3,0.7,0.1,-0.4,-1,-1.4,-1.8,-2,-2.2,-2.3,7.2,5.6,4.1,2.8,1.9,1.2,0.6,0.1,-0.5,-1,-1.5,-1.8,-2.1,-2.2,-2.3,7.3,5.6,4.1,2.8,1.7,1.1,0.5,0,-0.5,-1,-1.5,-1.9,-2.1,-2.2,-2.3,7.3,5.5,3.9,2.6,1.7,0.9,0.4,-0.1,-0.6,-1.1,-1.6,-1.8,-2.1,-2.2,-2.3,7.3,5.5,3.7,2.5,1.6,0.8,0.2,-0.2,-0.7,-1.2,-1.5,-1.8,-2.1,-2.2,-2.3,7.3,5.5,3.9,2.4,1.3,0.6,0.2,-0.3,-0.7,-1.2,-1.5,-1.9,-2.1,-2.2,-2.3,7.3,5.6,3.9,2.4,1.2,0.5,0,-0.4,-0.7,-1.1,-1.5,-1.9,-2.1,-2.2,-2.3,7.3,5.5,3.9,2.4,1.2,0.3,-0.2,-0.6,-0.9,-1.2,-1.5,-1.8,-2,-2.2,-2.3,7.2,5.5,3.8,2.2,1,0.1,-0.4,-0.8,-1.1,-1.4,-1.5,-1.8,-2.1,-2.2,-2.3,7.1,5.4,3.6,2,0.6,-0.1,-0.6,-1.1,-1.3,-1.5,-1.7,-1.9,-2,-2.2,-2.3,6.9,5.1,3.3,1.7,0.4,-0.5,-1,-1.3,-1.5,-1.7,-1.9,-2,-2.1,-2.2,-2.3,6.6,4.9,3,1.5,0.3,-0.6,-1.3,-1.5,-1.7,-1.9,-2,-2.1,-2.1,-2.2,-2.4,6.5,4.8,3,1.3,0,-0.9,-1.4,-1.8,-1.9,-2,-2.1,-2.1,-2.2,-2.4,-2.5,6.5,4.9,3.2,1.5,-0.3,-1,-1.5,-1.9,-2.1,-2.2,-2.2,-2.3,-2.4,-2.5,-2.6,6.7,5.2,3.4,1.7,0.4,-0.9,-1.7,-1.9,-2.1,-2.3,-2.3,-2.4,-2.5,-2.6,-2.8]
  }
};

const design = {
  front: 1,
  tone: { wall: 'b5a893', trim: 'cfc4ae', roof: 'a2604a', base: '9a8f7c', glass: '333b44', door: '2e2620' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [27.4,44.2,17.6,17.6,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [13,27.6,14,15.6,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 3,
        h: 0.78,
        sillAt: 0.08,
        lights: [4,3],
        surround: 'hood',
        frame: 'e0d8c6',
        glass: '31383e'
      },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 17, down: 0, over: 0.7 }
    },
    {
      of: { rect: [27.2,15.6,16.4,10.6,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [13.4,1.6,17,17.4,0] },
      h: 5.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 3,
        h: 0.78,
        sillAt: 0.08,
        lights: [4,3],
        surround: 'hood',
        frame: 'e0d8c6',
        glass: '31383e'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 14, down: 0, over: 0.7 }
    },
    {
      of: { rect: [14.6,-22,16.8,20.8,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [20,-54,33.6,10,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-6,-22,25,72,0] },
      h: 8.8,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-24.6,-20,13,76,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      cornice: 'band',
      roof: { type: 'hip', pitch: 20 },
      y: 0.02
    },
    {
      of: { rect: [-13,34.6,45,34,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.5, lights: [2,3] },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, coping: 'a2604a' },
      y: 0.02
    },
    {
      of: { rect: [-6,26,16,16,0] },
      y: 6.6,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2.6, over: 0.5 }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 1, x: 8.6, w: 7.6, h: 6, d: 0.8, doorW: 4, doorH: 4.8, rise: 1.2, roofColor: 'cfc4ae' },
    { t: 'door', mass: 0, edge: 0, w: 3.4, h: 4.6, head: 'round', surround: 'arch', color: '241e1a' },
    { t: 'door', mass: 2, edge: 1, w: 5, h: 4.4, head: 'round', surround: 'arch', color: '37302a' },
    { t: 'window', mass: 5, edge: 1, y: 0.7, w: 3.6, h: 4.2, head: 'round' },
    { t: 'window', mass: 4, edge: 1, x: 5, y: 0.8, w: 2.8, h: 3.8, head: 'pointed' },
    { t: 'window', mass: 4, edge: 1, x: 15, y: 0.8, w: 2.8, h: 3.8, head: 'pointed' }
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
