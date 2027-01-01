// Pitreavie Castle: Pitreavie Castle: a dark sandstone baronial house of three storeys with steep coped gables, bay windows topped by stone balconies, tall grouped chimney stacks and a lower wing with dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pitreavie_castle',
  title: 'Pitreavie Castle',
  anchor: [-3.4184108,56.04844285],
  heading: -11.30993247,
  description: 'Pitreavie Castle: a dark sandstone baronial house of three storeys with steep coped gables, bay windows topped by stone balconies, tall grouped chimney stacks and a lower wing with dormers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.2,
    z: -13.6,
    step: 6,
    nx: 9,
    h: [-0.4,-0.2,0,0.2,0.4,0.6,0.9,1.1,1.3,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.7,0.8,1,-0.6,-0.4,-0.3,-0.1,0.1,0.3,0.5,0.6,0.7,-0.7,-0.5,-0.4,-0.2,0,0.2,0.3,0.4,0.5,-0.8,-0.6,-0.5,-0.3,-0.1,0,0.1,0.2,0.3,-0.9,-0.7,-0.5,-0.4,-0.3,-0.1,0,0,0.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d7e69', trim: 'a89a82', roof: '4a4e56', base: '726554', glass: '343c42', door: '4a2e22' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-13.2,0.4,7.6,13.4,0] },
      h: 10.6,
      floors: 3,
      face: {
        style: 'victorian',
        bay: 2.6,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        trim: 'a89a82',
        frame: 'e8e4d8'
      },
      base: { h: 0.6 },
      courses: [1],
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [-5.4,1.4,8,12.4,0] },
      h: 10.2,
      floors: 3,
      face: {
        style: 'victorian',
        bay: 2.6,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        trim: 'a89a82',
        frame: 'e8e4d8'
      },
      base: { h: 0.6 },
      courses: [1],
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [2.2,0,7.6,17,0] },
      h: 11,
      floors: 3,
      face: {
        style: 'victorian',
        bay: 2.6,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        trim: 'a89a82',
        frame: 'e8e4d8'
      },
      base: { h: 0.6 },
      courses: [1],
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [11,0.4,10,14.8,0] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'victorian',
        bay: 2.6,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        trim: 'a89a82',
        frame: 'e8e4d8'
      },
      base: { h: 0.6 },
      courses: [1],
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [14.8,-7.6,4,3,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 2.6,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        trim: 'a89a82',
        frame: 'e8e4d8'
      },
      roof: { type: 'hip', pitch: 40 }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 0, x: 3.8, w: 3.8, depth: 1.1, y: 0.6, h: 6.6, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'balcony', mass: 0, edge: 0, x: 3.8, w: 4, depth: 1.25, y: 7.3 },
    { t: 'bay', mass: 1, edge: 0, x: 4, w: 3.8, depth: 1.1, y: 0.6, h: 6.6, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'balcony', mass: 1, edge: 0, x: 4, w: 4, depth: 1.25, y: 7.3 },
    { t: 'bay', mass: 2, edge: 0, x: 3.8, w: 3.8, depth: 1.1, y: 0.6, h: 6.6, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'balcony', mass: 2, edge: 0, x: 3.8, w: 4, depth: 1.25, y: 7.3 },
    { t: 'dormers', mass: 3, edge: 0, n: 3, w: 1.6, h: 1.8, in: 0, roof: 'gable' },
    { t: 'chimneys', at: [[-16.4,0.4,18.2,0.9,2.2]], color: '857660', pots: 3 },
    { t: 'chimneys', at: [[-9.4,0,18.2,1,2.4]], color: '857660', pots: 3 },
    { t: 'chimneys', at: [[-5,2,18.2,2.6,1]], color: '857660', pots: 3 },
    { t: 'chimneys', at: [[-1.4,-2,18.2,1,2.4]], color: '857660', pots: 3 },
    { t: 'chimneys', at: [[6.2,1.4,18.2,1,2.4]], color: '857660', pots: 3 },
    { t: 'chimneys', at: [[15.6,0.4,18.2,0.9,2.2]], color: '857660', pots: 3 },
    { t: 'chimneys', at: [[2.2,-7.8,18.2,2.2,0.9]], color: '857660', pots: 3 },
    { t: 'door', mass: 3, edge: 1, w: 1.5, h: 2.8, head: 'round' }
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
