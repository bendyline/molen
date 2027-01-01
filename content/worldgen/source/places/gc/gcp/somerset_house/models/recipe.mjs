// Somerset House: A large 18th-century government building between the Strand and the Thames: Portland stone wings around a wide court, a small green dome over the river wing and a terrace on arches above the embankment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'somerset_house',
  title: 'Somerset House',
  anchor: [-0.11746253,51.51094437],
  heading: -24.775,
  description: 'A large 18th-century government building between the Strand and the Thames: Portland stone wings around a wide court, a small green dome over the river wing and a terrace on arches above the embankment.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -82.3,
    z: -93.2,
    step: 7,
    nx: 25,
    h: [9.1,8.8,8.6,8.5,8.4,8.3,8.2,8.1,8.2,8.2,8.1,8,8,8,7.9,7.9,7.8,7.9,7.9,8,8.2,8.5,8.7,8.9,9.1,8.7,8.4,8,7.7,7.5,7.4,7.4,7.3,7.3,7.3,7.3,7.2,7.2,7.2,7.1,7.1,7,7.1,7.2,7.3,7.5,7.9,8.2,8.5,8.7,8.2,7.8,7.3,7,6.7,6.5,6.4,6.3,6.4,6.4,6.3,6.3,6.3,6.3,6.2,6.1,6.1,6.2,6.3,6.5,6.8,7.3,7.7,8,8.2,7.8,7.2,6.7,6.1,5.8,5.5,5.3,5.3,5.3,5.3,5.3,5.3,5.3,5.3,5.2,5.2,5.2,5.2,5.4,5.6,6,6.5,7,7.4,7.7,7.2,6.6,6,5.4,4.9,4.5,4.3,4.2,4.2,4.2,4.3,4.3,4.3,4.3,4.2,4.2,4.2,4.3,4.5,4.8,5.2,5.8,6.3,6.8,7.1,6.7,6,5.3,4.6,4.1,3.6,3.4,3.2,3.2,3.3,3.4,3.4,3.4,3.4,3.4,3.3,3.3,3.5,3.6,4,4.4,4.9,5.5,6.1,6.6,6.2,5.5,4.7,4,3.4,2.9,2.6,2.5,2.4,2.4,2.5,2.6,2.6,2.7,2.7,2.7,2.7,2.7,2.9,3.2,3.6,4.2,4.8,5.4,5.9,5.9,5.1,4.3,3.4,2.7,2.3,2,1.8,1.6,1.7,1.8,1.8,1.9,2.1,2.1,2.1,2,2.1,2.2,2.4,2.9,3.5,4.1,4.8,5.5,5.7,4.8,3.9,3.1,2.3,1.8,1.4,1.2,1.2,1.2,1.2,1.3,1.4,1.5,1.6,1.6,1.6,1.6,1.6,1.9,2.3,2.9,3.6,4.4,5.2,5.4,4.5,3.6,2.7,2,1.3,1,0.8,0.8,0.8,0.9,0.9,1,1.1,1.2,1.2,1.1,1.2,1.3,1.5,1.8,2.5,3.2,4.1,4.9,5.4,4.4,3.3,2.5,1.7,1.1,0.7,0.5,0.5,0.5,0.5,0.6,0.7,0.8,0.8,0.8,0.8,0.9,0.9,1.1,1.6,2.1,3,3.9,4.6,5.4,4.4,3.3,2.3,1.5,0.9,0.4,0.3,0.2,0.3,0.4,0.4,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.8,1.3,2,2.8,3.7,4.4,5.4,4.3,3.2,2.2,1.3,0.7,0.3,0.1,0.1,0.1,0.2,0.3,0.3,0.3,0.2,0.3,0.3,0.2,0.3,0.6,1.1,1.8,2.7,3.5,4.2,5.3,4.3,3.1,2,1.2,0.5,0.2,0,0,0,0,0.1,0.1,0.1,0,0,0,0,0.1,0.5,0.9,1.7,2.5,3.2,3.9,5.2,4.2,3.1,2,1.2,0.5,0.1,-0.1,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.3,-0.2,0,0.3,0.8,1.5,2.2,2.9,3.4,5.2,4.2,3.1,2.1,1.1,0.5,0,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.2,0.1,0.6,1.2,1.9,2.5,3,5.1,4.2,3.2,2.1,1.2,0.5,0,-0.3,-0.4,-0.4,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.6,-0.5,-0.4,-0.1,0.3,0.9,1.5,2,2.4,4.9,4.2,3.2,2.1,1.2,0.5,0,-0.4,-0.5,-0.6,-0.6,-0.7,-0.7,-0.7,-0.8,-0.7,-0.7,-0.6,-0.5,-0.2,0.1,0.5,1.1,1.5,1.8,4.5,3.8,2.9,2.1,1.2,0.4,-0.1,-0.5,-0.6,-0.7,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.5,-0.3,-0.1,0.3,0.6,1,1.3,4,3.4,2.6,1.8,0.9,0.3,-0.3,-0.6,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.5,-0.3,0,0.3,0.6,0.8,3.4,2.8,2.2,1.4,0.7,0,-0.5,-0.8,-0.9,-0.9,-0.9,-0.9,-0.8,-0.8,-0.9,-0.9,-0.9,-0.9,-0.8,-0.7,-0.5,-0.3,-0.1,0.2,0.4,2.5,2.2,1.6,0.9,0.2,-0.4,-0.7,-1,-1,-1,-1,-0.9,-0.9,-0.9,-1,-1,-1,-1,-1,-0.9,-0.7,-0.6,-0.4,-0.2,0,1.7,1.3,0.8,0.3,-0.3,-0.8,-1.1,-1.2,-1.2,-1.3,-1.2,-1.1,-1,-1.1,-1.2,-1.2,-1.2,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.4,0.7,0.4,0.1,-0.5,-1,-1.3,-1.5,-1.6,-1.6,-1.6,-1.5,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-1.6,-1.5,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.3,-0.6,-1,-1.3,-1.6,-1.8,-2,-2.1,-2,-2,-2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-2,-2,-2,-1.9,-1.8,-1.7,-1.6,-1.4]
  }
};

const design = {
  tone: {
    wall: 'ddd7c7',
    trim: 'e6e1d4',
    roof: '6f7579',
    base: 'cbc4b2',
    glass: '3d464c',
    door: '3f4a45',
    roof2: '8fa39a',
    metal: '6b746f'
  },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_ashlar', roof2: 'metal_copper' },
  masses: [
    {
      of: { rect: [9,44.8,132.8,17.6,0] },
      h: 19,
      floors: [3.4,5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [-17,-3.6,22,79.2,0] },
      h: 19,
      floors: [3.4,5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [66.8,-3.6,18,79.2,-0.4] },
      h: 19,
      floors: [3.4,5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [-53,-0.6,13.6,106,0] },
      h: 19,
      floors: [3.4,5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [-68.4,-36.9,19,25.6,1] },
      h: 19,
      floors: [3.4,5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [-66.6,36.4,16,20.6,0] },
      h: 19,
      floors: [3.4,5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [-37,10,18.6,52,0] },
      h: 14.4,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', color: '8e9294' }
    },
    {
      of: { rect: [25.3,44.5,19.2,19.4,0] },
      h: 20.2,
      floors: [3.4,5.6,5.8,5.4],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-18.4,45,11.6,18.6,0] },
      h: 19.8,
      floors: [3.4,5.6,5.8,5],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [69,45.2,12.2,18.4,0] },
      h: 19.8,
      floors: [3.4,5.6,5.8,5],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": null,
          "1": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "3": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [6,61.4,139,16,0.5] },
      h: 4,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'cbc4b2',
      cornice: 'band',
      roof: { type: 'flat', color: 'b5b0a2' }
    },
    {
      of: { rect: [26.5,-76.4,40.6,20.2,0] },
      h: 16.8,
      floors: [5.8,6,4.6],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "2": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, over: 0, top: 3.4 }
    },
    {
      of: { rect: [2.8,-60.4,16.6,12.6,0] },
      h: 15.6,
      floors: [5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "2": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [57.8,-61.2,33.2,14.2,0] },
      h: 15.6,
      floors: [5.6,5.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "2": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    },
    {
      of: { rect: [-20.6,-59.6,29.4,10.4,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        trim: 'e6e1d4',
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 1.7, h: 0.62, sillAt: 0.12, lights: [2,3], surround: 'arch', trim: 'e6e1d4' },
          "2": { style: 'classical', bay: 4.1, w: 1.35, h: 0.5, sillAt: 0.28, lights: [2,2], surround: 'flat', trim: 'e6e1d4' }
        }
      },
      base: { h: 0.9 },
      courses: false,
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0, top: 3.4 }
    }
  ],
  parts: [
    { t: 'turned', at: [25.3,45], n: 8, deg: 22.5, slot: 'wall', color: 'ddd7c7', layers: [[20,5.8],[22.8,5.8]] },
    {
      t: 'dome',
      at: [25.3,45],
      y: 22.8,
      r: 4.9,
      n: 16,
      drum: 2.6,
      wins: 8,
      rise: 4.4,
      ribs: 8,
      color: 'e6e1d4',
      dome: '8fa39a',
      roofSlot: 'roof2',
      lantern: 1.5,
      lanternR: 0.8,
      finial: 'ball'
    },
    {
      t: 'portico',
      mass: 7,
      edge: 2,
      x: 9.6,
      w: 13,
      depth: 1.3,
      y: 9,
      h: 9.6,
      n: 4,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false
    },
    {
      t: 'portico',
      mass: 7,
      edge: 0,
      x: 9.6,
      w: 16,
      depth: 1.3,
      y: 9,
      h: 9.6,
      n: 6,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false
    },
    {
      t: 'portico',
      mass: 8,
      edge: 0,
      x: 5.8,
      w: 9.6,
      depth: 1.3,
      y: 9,
      h: 9.6,
      n: 4,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false,
      near: 1
    },
    {
      t: 'portico',
      mass: 9,
      edge: 0,
      x: 6.1,
      w: 9.6,
      depth: 1.3,
      y: 9,
      h: 9.6,
      n: 4,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false,
      near: 1
    },
    {
      t: 'portico',
      mass: 3,
      edge: 3,
      x: 53.6,
      w: 15,
      depth: 4.2,
      y: 9,
      h: 9.6,
      n: 6,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false
    },
    {
      t: 'portico',
      mass: 11,
      edge: 0,
      x: 20.3,
      w: 17,
      depth: 1.3,
      y: 5.6,
      h: 9.6,
      n: 6,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false,
      near: 1
    },
    {
      t: 'portico',
      mass: 11,
      edge: 2,
      x: 20.3,
      w: 19,
      depth: 1.3,
      y: 5.6,
      h: 9.6,
      n: 8,
      r: 0.44,
      order: 'corinthian',
      entab: 1.5,
      ped: 2.6,
      back: 3,
      color: 'e6e1d4',
      base: false,
      near: 1
    },
    { t: 'relief', mass: 11, edge: 0, x: 14.9, y: 0.1, w: 3, h: 5, d: 0.05, slot: 'glass', color: '2f3233', near: 1 },
    { t: 'relief', mass: 11, edge: 2, x: 14.9, y: 0.1, w: 3, h: 5, d: 0.05, slot: 'glass', color: '2f3233', near: 1 },
    { t: 'relief', mass: 11, edge: 0, x: 20.3, y: 0.1, w: 3, h: 5, d: 0.05, slot: 'glass', color: '2f3233', near: 1 },
    { t: 'relief', mass: 11, edge: 2, x: 20.3, y: 0.1, w: 3, h: 5, d: 0.05, slot: 'glass', color: '2f3233', near: 1 },
    {
      t: 'relief',
      mass: 11,
      edge: 0,
      x: 25.700000000000003,
      y: 0.1,
      w: 3,
      h: 5,
      d: 0.05,
      slot: 'glass',
      color: '2f3233',
      near: 1
    },
    {
      t: 'relief',
      mass: 11,
      edge: 2,
      x: 25.700000000000003,
      y: 0.1,
      w: 3,
      h: 5,
      d: 0.05,
      slot: 'glass',
      color: '2f3233',
      near: 1
    },
    { t: 'door', mass: 7, edge: 2, x: 5.199999999999999, y: 1.6, w: 1.9, h: 5, head: 'round', surround: 'arch', near: 1 },
    { t: 'door', mass: 7, edge: 2, x: 9.6, y: 1.6, w: 1.9, h: 5, head: 'round', surround: 'arch', near: 1 },
    { t: 'door', mass: 7, edge: 2, x: 14, y: 1.6, w: 1.9, h: 5, head: 'round', surround: 'arch', near: 1 },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 7.399999999999999,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 16.6,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 25.799999999999997,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 35,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 44.199999999999996,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 53.4,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 62.599999999999994,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 71.79999999999998,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 81,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 99.4,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 108.6,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 117.79999999999998,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 127,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 136.2,
      y: 0.1,
      w: 4,
      h: 3.2,
      head: 'round',
      lights: [3,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 88.8,
      y: 0,
      w: 8,
      h: 3.6,
      head: 'round',
      lights: [4,2],
      glass: '3a3b39',
      surround: 'arch',
      near: 1
    },
    { t: 'balustrade', mass: 10, edges: [0,1,3], near: 1 },
    { t: 'balustrade', mass: 0, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 1, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 2, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 3, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 4, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 5, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 7, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 8, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 9, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 11, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 12, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 13, edges: 'all', near: 2 },
    { t: 'gable', mass: 1, edge: 1, w: 13, h: 0.5, rise: 2.4, out: 0.35 },
    { t: 'relief', mass: 1, edge: 1, x: 34, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 37.7, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 41.5, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 45.2, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'gable', mass: 2, edge: 3, w: 13, h: 0.5, rise: 2.4, out: 0.35 },
    { t: 'relief', mass: 2, edge: 3, x: 34, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 37.7, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 41.5, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 45.2, y: 9.3, w: 0.8, h: 9.2, d: 0.4, color: 'e6e1d4', near: 1 },
    { t: 'statue', at: [25.4,-42], h: 4, pedestal: [3,3.4], color: '5f6c60', near: 1 },
    {
      t: 'chimneys',
      color: 'cfc9b9',
      pots: 4,
      at: [[-17,-30,24.4,3,1],[-17,0,24.4,3,1],[66.8,-30,24.4,3,1],[66.8,0,24.4,3,1],[0,45,24.4,1,3],[50,45,24.4,1,3],[-40,45,24.4,1,3],[-53,-30,24.4,3,1],[-53,24,24.4,3,1],[12,-76,22.4,1,3],[41,-76,22.4,1,3]]
    },
    { t: 'flag', at: [25.3,33,45], h: 5, near: 1 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
