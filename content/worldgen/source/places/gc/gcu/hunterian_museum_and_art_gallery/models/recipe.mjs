// Hunterian Museum and Art Gallery: The main building of the University of Glasgow, which houses the Hunterian Museum: a Gothic Revival sandstone range around two courts, with a tall tower and open stone spire over the south front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hunterian_museum_and_art_gallery',
  title: 'Hunterian Museum and Art Gallery',
  anchor: [-4.28853791,55.87149971],
  heading: 12.529,
  description: 'The main building of the University of Glasgow, which houses the Hunterian Museum: a Gothic Revival sandstone range around two courts, with a tall tower and open stone spire over the south front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -89.9,
    z: -56.6,
    step: 8,
    nx: 24,
    h: [-1.3,-1,-0.8,-0.6,-0.5,-0.5,-0.3,-0.2,-0.1,0,0,0,-0.2,-0.6,-1.1,-1.6,-2,-2.5,-3,-3.4,-3.8,-4.3,-4.9,-5.4,-1.4,-1,-0.7,-0.5,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.3,0.1,-0.3,-0.7,-1.2,-1.7,-2.3,-2.8,-3.2,-3.7,-4.2,-4.7,-5.2,-1.4,-1,-0.7,-0.5,-0.3,-0.2,-0.1,0.1,0.3,0.4,0.5,0.6,0.4,0,-0.4,-1,-1.5,-2,-2.5,-3,-3.5,-4,-4.5,-5.1,-1.6,-1.1,-0.8,-0.6,-0.3,-0.1,0,0.2,0.4,0.6,0.7,0.8,0.7,0.4,-0.1,-0.7,-1.3,-1.8,-2.3,-2.9,-3.3,-3.8,-4.4,-4.9,-1.7,-1.3,-0.9,-0.6,-0.4,-0.2,0,0.1,0.4,0.6,0.8,0.9,0.8,0.5,0,-0.5,-1.1,-1.7,-2.2,-2.8,-3.2,-3.7,-4.2,-4.8,-1.9,-1.5,-1.1,-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.7,0.9,0.8,0.5,0.1,-0.5,-1.1,-1.6,-2.2,-2.7,-3.2,-3.7,-4.2,-4.6,-2.2,-1.8,-1.4,-1.1,-0.9,-0.6,-0.5,-0.2,0,0.1,0.4,0.5,0.5,0.4,0,-0.6,-1.2,-1.8,-2.3,-2.8,-3.3,-3.7,-4.1,-4.5,-2.7,-2.2,-1.8,-1.6,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0,0.1,0,-0.3,-0.8,-1.4,-2,-2.5,-3,-3.4,-3.8,-4.1,-4.4,-3.2,-2.7,-2.4,-2.1,-1.9,-1.7,-1.5,-1.3,-1.2,-1,-0.8,-0.6,-0.6,-0.7,-0.9,-1.3,-1.7,-2.2,-2.8,-3.2,-3.6,-3.9,-4.1,-4.4,-3.8,-3.4,-3.1,-2.8,-2.6,-2.4,-2.3,-2.1,-1.9,-1.8,-1.6,-1.5,-1.4,-1.4,-1.5,-1.9,-2.2,-2.7,-3.1,-3.5,-3.8,-4,-4.2,-4.4,-4.4,-4.1,-3.8,-3.6,-3.4,-3.3,-3.1,-2.9,-2.8,-2.7,-2.5,-2.4,-2.3,-2.2,-2.3,-2.5,-2.8,-3.1,-3.6,-3.9,-4.1,-4.2,-4.4,-4.6,-5.2,-4.9,-4.6,-4.4,-4.3,-4.1,-4,-3.9,-3.8,-3.6,-3.5,-3.3,-3.2,-3.1,-3.1,-3.2,-3.4,-3.7,-4,-4.3,-4.5,-4.6,-4.6,-4.8,-6,-5.7,-5.5,-5.3,-5.1,-5,-4.9,-4.8,-4.7,-4.6,-4.4,-4.2,-4.2,-4.1,-4,-4.1,-4.2,-4.3,-4.6,-4.7,-4.9,-4.9,-5,-5.1,-6.9,-6.6,-6.3,-6.1,-6,-6,-5.8,-5.7,-5.6,-5.5,-5.3,-5.2,-5,-5,-4.9,-4.9,-5,-5,-5.2,-5.3,-5.4,-5.4,-5.4,-5.5,-7.8,-7.5,-7.2,-7,-6.9,-6.9,-6.8,-6.7,-6.5,-6.4,-6.2,-6,-5.9,-5.8,-5.7,-5.7,-5.7,-5.7,-5.8,-6,-6,-6,-5.9,-6,-8.6,-8.4,-8.2,-8,-7.9,-7.8,-7.7,-7.6,-7.5,-7.3,-7,-6.9,-6.8,-6.7,-6.6,-6.5,-6.5,-6.5,-6.5,-6.6,-6.6,-6.6,-6.6,-6.7]
  }
};

const design = {
  tone: { wall: 'b5a684', trim: 'c5b797', roof: '565d66', base: '9c8d6f', glass: '333d45', door: '4a3528' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-36,40.4,49,12.8,1] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 1, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [45.4,41.6,52,12.8,1] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 1, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [3.8,37.4,32.6,23,1] },
      h: 16.4,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 1, over: 0.25, verge: 'stepped', maxGable: 40, steps: 8 }
    },
    {
      of: { rect: [-68.4,4,17.6,52,0.6] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [77.6,7,13.4,57,0.6] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [-29.6,-30.4,49,20,0.6] },
      h: 14.2,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 0.6, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [39.4,-29,50,20,0.9] },
      h: 14.2,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 0.9, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [4.7,-28.6,18,34,1] },
      h: 18,
      floors: [7,11],
      face: { style: 'gothic', bay: 5.2, w: 1.9, h: 0.62, lights: [2,2], surround: 'arch' },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 91, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { apse: [4.6,-44.6,7.4,-89,6,2] },
      h: 16.4,
      floors: [7,9.4],
      face: { style: 'gothic', bay: 99, w: 2, h: 0.62, lights: [2,2], surround: 'arch', n: 1 },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 48, over: 0.2 }
    },
    {
      of: { rect: [4.4,5.5,23.6,36,1] },
      h: 19,
      floors: [6.6,12.4],
      face: { style: 'gothic', bay: 5.6, w: 2.4, h: 0.62, lights: [3,4], surround: 'arch', rows: { "0": null } },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 91, over: 0.25, verge: 'coped', maxGable: 40, crest: true }
    },
    {
      of: { rect: [-64,4.6,42.6,12.6,-1] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 2, h: 0.6, lights: [2,4], surround: 'arch', sillAt: 0.24 },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 1.4 },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 56, dir: -1, over: 0.25, verge: 'coped', maxGable: 40 }
    },
    {
      of: { rect: [-68.4,-30.5,18.6,18.6,0.6] },
      h: 17,
      floors: 4,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 0.6, over: 0.25, verge: 'stepped', maxGable: 40, steps: 8 }
    },
    {
      of: { rect: [-69,39.8,17.8,18,0.8] },
      h: 17,
      floors: 4,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 0.8, over: 0.25, verge: 'stepped', maxGable: 40, steps: 8 }
    },
    {
      of: { rect: [78.2,-29.2,15.8,15.4,1] },
      h: 17,
      floors: 4,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 1, over: 0.25, verge: 'stepped', maxGable: 40, steps: 8 }
    },
    {
      of: { rect: [78.1,42.6,15.8,15,1] },
      h: 17,
      floors: 4,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.7, h: 0.56, lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 1, over: 0.25, verge: 'stepped', maxGable: 40, steps: 8 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3.7,45.4],
      w: 10.6,
      h: 53,
      deg: 1,
      stages: [1.5,1,1,1.9],
      shrink: 0.975,
      face: { bay: 99, n: 2, w: 1.1, h: 0.42, head: 'pointed', lights: [1,2], surround: 'arch' },
      belfry: { n: 2, w: 1.9, h: 0.72, head: 'pointed', lights: [1,5] },
      buttress: true,
      crenel: { w: 0.9, gap: 0.6, h: 0.9 },
      top: 'broach',
      topH: 30,
      topSlot: 'wall',
      topColor: 'b5a684',
      finial: 'vane',
      finialH: 2.4,
      trim: 'c5b797'
    },
    {
      t: 'turned',
      at: [-1,40.699999999999996],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[44.8,0.432],[46,1.2],[55.5,1.2]]
    },
    {
      t: 'turned',
      at: [-1,40.699999999999996],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[55.5,1.392],[62.5,0.03]]
    },
    {
      t: 'turned',
      at: [8.4,40.699999999999996],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[44.8,0.432],[46,1.2],[55.5,1.2]]
    },
    {
      t: 'turned',
      at: [8.4,40.699999999999996],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[55.5,1.392],[62.5,0.03]]
    },
    {
      t: 'turned',
      at: [8.4,50.1],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[44.8,0.432],[46,1.2],[55.5,1.2]]
    },
    {
      t: 'turned',
      at: [8.4,50.1],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[55.5,1.392],[62.5,0.03]]
    },
    {
      t: 'turned',
      at: [-1,50.1],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[44.8,0.432],[46,1.2],[55.5,1.2]]
    },
    {
      t: 'turned',
      at: [-1,50.1],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'b5a684',
      near: 1,
      capBottom: false,
      layers: [[55.5,1.392],[62.5,0.03]]
    },
    {
      t: 'turned',
      at: [3.7,45.4],
      n: 8,
      deg: 23.5,
      near: 1,
      layers: [[60.5,3.4170000000000003],[60.85,3.953],[61.3,3.4170000000000003]]
    },
    {
      t: 'turned',
      at: [3.7,45.4],
      n: 8,
      deg: 23.5,
      near: 1,
      layers: [[67,2.3459999999999996],[67.35,2.7139999999999995],[67.8,2.3459999999999996]]
    },
    {
      t: 'turned',
      at: [3.7,45.4],
      n: 8,
      deg: 23.5,
      near: 1,
      layers: [[73,1.4789999999999999],[73.35,1.7109999999999999],[73.8,1.4789999999999999]]
    },
    {
      t: 'portal',
      mass: 2,
      edge: 0,
      u: 0.5,
      w: 4,
      h: 8,
      d: 5.6,
      doorW: 2.6,
      doorH: 5.4,
      rise: 2.4,
      head: 'pointed',
      near: 1
    },
    {
      t: 'turned',
      at: [-8,-13.2],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 0,
      capBottom: false,
      layers: [[0,2.8],[25,2.8]]
    },
    {
      t: 'turned',
      at: [-8,-13.2],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 0,
      capBottom: false,
      layers: [[25,3.2479999999999998],[33,0.03]]
    },
    {
      t: 'turned',
      at: [16.4,-12.8],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 0,
      capBottom: false,
      layers: [[0,2.8],[25,2.8]]
    },
    {
      t: 'turned',
      at: [16.4,-12.8],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 0,
      capBottom: false,
      layers: [[25,3.2479999999999998],[33,0.03]]
    },
    {
      t: 'turned',
      at: [-8,23.4],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 0,
      capBottom: false,
      layers: [[0,2.8],[25,2.8]]
    },
    {
      t: 'turned',
      at: [-8,23.4],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 0,
      capBottom: false,
      layers: [[25,3.2479999999999998],[33,0.03]]
    },
    {
      t: 'turned',
      at: [15.7,23.8],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 0,
      capBottom: false,
      layers: [[0,2.8],[25,2.8]]
    },
    {
      t: 'turned',
      at: [15.7,23.8],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 0,
      capBottom: false,
      layers: [[25,3.2479999999999998],[33,0.03]]
    },
    {
      t: 'turned',
      at: [70.1,-21.2],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 0,
      capBottom: false,
      layers: [[0,1.9],[20,1.9]]
    },
    {
      t: 'turned',
      at: [70.1,-21.2],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 0,
      capBottom: false,
      layers: [[20,2.2039999999999997],[26,0.03]]
    },
    {
      t: 'turned',
      at: [86.4,33.8],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 0,
      capBottom: false,
      layers: [[0,2.2],[20,2.2]]
    },
    {
      t: 'turned',
      at: [86.4,33.8],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 0,
      capBottom: false,
      layers: [[20,2.552],[26,0.03]]
    },
    {
      t: 'turned',
      at: [-77.6,-39.7],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [-77.6,-39.7],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [-59.4,-39.4],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [-59.4,-39.4],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [-77.8,48.6],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [-77.8,48.6],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [86,-36.8],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [86,-36.8],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [86,49.8],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [86,49.8],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [70.6,50],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [70.6,50],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [-12.2,48.7],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [-12.2,48.7],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [19.8,49.2],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b5a684',
      near: 2,
      capBottom: false,
      layers: [[7.8,0.414],[9,1.15],[20,1.15]]
    },
    {
      t: 'turned',
      at: [19.8,49.2],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '565d66',
      near: 2,
      capBottom: false,
      layers: [[20,1.3339999999999999],[24.6,0.03]]
    },
    {
      t: 'arcade',
      mass: 9,
      edges: [1,3],
      depth: 0.6,
      h: 6,
      bay: 5.4,
      w: 3.8,
      open: 5,
      head: 'pointed',
      thick: 0.4,
      roof: 0
    },
    { t: 'buttresses', mass: 9, edges: [1,3], bay: 5.6, w: 1, d: 1.7, h: 18, pinnacle: 3 },
    { t: 'buttresses', mass: 7, edges: [1,3], bay: 5.6, w: 0.9, d: 1.2, h: 16 },
    { t: 'buttresses', mass: 10, edges: [0,2], bay: 5.4, w: 0.8, d: 1.2, h: 13 },
    { t: 'buttresses', mass: 5, edges: [2], bay: 5.6, w: 0.8, d: 1, h: 12, near: 2 },
    { t: 'buttresses', mass: 6, edges: [2], bay: 5.6, w: 0.8, d: 1, h: 12, near: 2 },
    { t: 'window', mass: 10, edge: 3, y: 5, w: 5.4, h: 11, lights: [5,4] },
    { t: 'window', mass: 10, edge: 1, y: 5, w: 5.4, h: 11, lights: [5,4] },
    { t: 'dormers', mass: 0, edge: 0, bay: 6.4, w: 2.4, h: 2, in: 0.1, rise: 2.4, slot: 'wall', near: 2 },
    { t: 'dormers', mass: 1, edge: 0, bay: 6.4, w: 2.4, h: 2, in: 0.1, rise: 2.4, slot: 'wall', near: 2 },
    { t: 'dormers', mass: 3, edge: 3, bay: 6.6, w: 2.2, h: 1.9, in: 0.1, rise: 2.2, slot: 'wall', near: 2 },
    { t: 'dormers', mass: 4, edge: 1, bay: 6.6, w: 2.2, h: 1.9, in: 0.1, rise: 2.2, slot: 'wall', near: 2 },
    {
      t: 'chimneys',
      color: 'b5a684',
      near: 2,
      at: [[-52,40.2,25,2.2,1,1],[-36,40.4,25,2.2,1,1],[-20,40.7,25,2.2,1,1],[30,41.3,25,2.2,1,1],[46,41.6,25,2.2,1,1],[62,41.9,25,2.2,1,1],[-68,20,25,2.2,1,1],[-68,-12,25,2.2,1,1],[77.6,-8,24,2.2,1,1],[77.6,22,24,2.2,1,1],[-46,-30.6,28,2.2,1,1],[-14,-30.3,28,2.2,1,1],[24,-29.2,28,2.2,1,1],[54,-28.8,28,2.2,1,1]]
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
