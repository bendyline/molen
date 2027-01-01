// Maritime Museum of Barcelona: The medieval royal shipyards of Barcelona: parallel stone naves with tiled gable roofs and large arches at their ends, beside a battlemented tower house and a piece of the city wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maritime_museum_of_barcelona',
  title: 'Maritime Museum of Barcelona',
  anchor: [2.17594114,41.37538389],
  heading: 23.749,
  description: 'The medieval royal shipyards of Barcelona: parallel stone naves with tiled gable roofs and large arches at their ends, beside a battlemented tower house and a piece of the city wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -80.3,
    z: -68.2,
    step: 7,
    nx: 24,
    h: [8.4,7.7,7,6.3,5.8,5.4,5.1,4.8,4.5,4.1,3.6,3.2,2.7,2.2,1.7,1.2,0.8,0.3,-0.2,-0.6,-1,-1.5,-1.8,-2.2,8.5,7.7,6.9,6.2,5.5,5.2,4.8,4.5,4.2,3.7,3.3,2.8,2.4,1.9,1.5,1,0.6,0.2,-0.3,-0.7,-1.1,-1.5,-1.8,-2.1,8.4,7.6,6.7,6,5.3,4.9,4.5,4.2,3.8,3.4,3,2.5,2.1,1.6,1.2,0.8,0.4,0,-0.4,-0.7,-1.1,-1.5,-1.8,-2.1,8.3,7.4,6.5,5.8,5.1,4.6,4.3,3.9,3.5,3.1,2.7,2.2,1.8,1.4,1,0.6,0.3,-0.1,-0.4,-0.8,-1.1,-1.4,-1.7,-1.9,7.9,7.2,6.3,5.5,4.9,4.4,4,3.6,3.2,2.8,2.4,1.9,1.5,1.1,0.7,0.4,0.1,-0.2,-0.5,-0.8,-1.1,-1.3,-1.5,-1.8,7.6,7,6.1,5.3,4.7,4.1,3.7,3.3,2.8,2.4,2,1.6,1.2,0.9,0.5,0.3,0,-0.3,-0.5,-0.7,-1,-1.2,-1.4,-1.6,7.2,6.6,5.8,5,4.4,3.8,3.3,2.9,2.5,2,1.6,1.2,0.9,0.6,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,6.9,6.2,5.4,4.7,3.9,3.4,2.9,2.5,2.1,1.6,1.2,0.9,0.6,0.4,0.2,0,-0.2,-0.4,-0.6,-0.7,-0.9,-1.1,-1.2,-1.4,6.5,5.7,5,4.2,3.5,2.9,2.5,2.1,1.6,1.1,0.8,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.2,-1.3,5.8,5.2,4.4,3.7,3.1,2.5,2.1,1.7,1.2,0.8,0.5,0.3,0.1,-0.1,-0.3,-0.4,-0.4,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.3,5.2,4.7,4,3.3,2.7,2.2,1.8,1.4,1,0.6,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.6,-0.8,-0.9,-1,-1,-1.1,-1.2,-1.2,4.7,4.2,3.6,2.9,2.3,1.9,1.4,1.1,0.7,0.3,0,-0.1,-0.3,-0.5,-0.6,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.2,-1.2,-1.2,4.3,3.8,3.2,2.6,2,1.6,1.1,0.8,0.5,0.2,-0.1,-0.3,-0.5,-0.6,-0.8,-1,-1.1,-1.2,-1.2,-1.3,-1.3,-1.3,-1.3,-1.3,4,3.5,3,2.4,1.8,1.4,1,0.6,0.3,0,-0.2,-0.5,-0.7,-0.8,-1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.4,-1.4,-1.4,-1.5,3.7,3.2,2.8,2.3,1.8,1.3,0.9,0.5,0.2,-0.1,-0.3,-0.6,-0.8,-1,-1.2,-1.4,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,3.5,3.2,2.7,2.3,1.8,1.3,0.9,0.6,0.2,-0.1,-0.4,-0.7,-0.9,-1.1,-1.4,-1.6,-1.7,-1.8,-1.8,-1.8,-1.8,-1.8,-1.8,-1.8,3.5,3.2,2.8,2.3,1.9,1.5,1,0.6,0.3,-0.1,-0.4,-0.7,-1,-1.2,-1.5,-1.7,-1.8,-2,-2,-2,-1.9,-1.9,-1.9,-1.9,3.4,3.1,2.9,2.5,2.1,1.6,1.1,0.7,0.4,0,-0.4,-0.7,-1,-1.3,-1.5,-1.8,-1.9,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,3.3,3.1,2.9,2.6,2.2,1.8,1.3,0.8,0.4,0.1,-0.3,-0.7,-1,-1.3,-1.6,-1.9,-2,-2.1,-2.2,-2.2,-2.3,-2.2,-2.2,-2.1,3.2,3.1,2.9,2.6,2.3,1.9,1.4,0.9,0.5,0.1,-0.2,-0.6,-1,-1.3,-1.6,-1.9,-2.2,-2.2,-2.3,-2.4,-2.4,-2.4,-2.3,-2.3,3.1,3,2.8,2.6,2.3,2,1.6,1,0.6,0.2,-0.2,-0.6,-1,-1.3,-1.7,-2,-2.2,-2.4,-2.4,-2.5,-2.6,-2.6,-2.5,-2.4,3,2.9,2.7,2.6,2.4,2.1,1.7,1.1,0.6,0.2,-0.2,-0.6,-1,-1.4,-1.7,-2.1,-2.3,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.7,2.8,2.7,2.7,2.5,2.4,2,1.7,1.2,0.7,0.2,-0.2,-0.6,-1,-1.4,-1.8,-2.2,-2.5,-2.8,-3,-3.1,-3.1,-3.1,-3.1,-3]
  }
};

const design = {
  tone: { wall: 'b8a586', trim: 'c9b898', roof: 'a2684a', base: '9d8b6e', glass: '3b4247', door: '5a4632' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [16.7,47.8,117.2,9.6,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [16.7,38.3,117.2,9.4,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [16.7,29,117.2,9.2,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [16.7,15.5,117.2,17.8,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 9.4, h: 0.86, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 9.4, h: 0.86, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 4.4, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [16.7,1.9,117.2,9.4,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [16.7,-7.4,117.2,9.2,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [43.5,-18.9,63,13.8,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 7, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 7, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.4, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [32.6,-32.2,39.3,12.6,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.1, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [20.4,-44.8,63.6,12.6,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.1, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [20.4,-57.3,63.6,12.4,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.1, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-35.4,-23,78.6,13.6,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.4, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,47.5,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,38.4,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,29.3,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,20.1,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,10.9,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,1.7,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-61.2,-7.4,28.4,9.15,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 9.4, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,2], surround: 'flat' },
      faces: {
        "1": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' },
        "3": { style: 'arched', bay: 99, n: 1, w: 5.4, h: 0.78, sillAt: 0.04, lights: [4,4], surround: 'arch', glass: '3b4247' }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 2.5, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-68,-24.6,14.2,20.8,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'cottage', bay: 4.6, w: 1.3, h: 0.45, surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, rise: 3, maxGable: 30, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-62.6,58.2,18.8,12,-1] },
      h: 11.6,
      floors: [6,5.6],
      face: { style: 'cottage', bay: 5.4, w: 1.4, h: 0.42, surround: 'flat', frame: '5c6b86' },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 1.3, style: 'pointed' } }
    },
    {
      of: { rect: [3.5,60,6,6.4,0] },
      h: 12.5,
      floors: 2,
      face: 'slits',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.2, gap: 0.8, h: 1.1, style: 'pointed' } }
    }
  ],
  parts: [
    {
      t: 'wall',
      slot: 'base',
      color: 'a5937a',
      path: [[-41,77],[-0.5,56.2],[39,57.4]],
      h: 7.5,
      thick: 2.2,
      crenel: { w: 1.2, gap: 0.8, h: 1.1, style: 'pointed' }
    },
    {
      t: 'tower',
      at: [-40.4,77.2],
      r: 3.6,
      n: 8,
      h: 12,
      stages: [2,1],
      shrink: 1,
      belfry: false,
      slot: 'base',
      color: 'a5937a',
      top: 'crenel',
      cornice: 'none'
    },
    { t: 'rose', mass: 0, edge: 1, y: 7.1, r: 0.6, petals: 6 },
    { t: 'rose', mass: 1, edge: 1, y: 7.1, r: 0.6, petals: 6 },
    { t: 'rose', mass: 2, edge: 1, y: 7.1, r: 0.6, petals: 6 },
    { t: 'rose', mass: 4, edge: 1, y: 7.1, r: 0.6, petals: 6 },
    { t: 'rose', mass: 5, edge: 1, y: 7.1, r: 0.6, petals: 6 },
    { t: 'rose', mass: 3, edge: 1, y: 9.2, r: 1, petals: 8 },
    { t: 'buttresses', mass: 0, edges: [0], bay: 9.4, w: 1.1, d: 1, h: 5.4 },
    { t: 'door', mass: 19, edge: 0, w: 4.4, h: 4.6, head: 'round', surround: 'arch' }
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
