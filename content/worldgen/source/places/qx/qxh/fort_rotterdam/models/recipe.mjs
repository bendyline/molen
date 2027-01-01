// The Sea Turtle Fort: A 17th-century Dutch fort in Makassar with a turtle-shaped outline: five bastions, dark stone ramparts, and cream barracks and stores with steep tiled roofs around a small church.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_rotterdam',
  title: 'The Sea Turtle Fort',
  anchor: [119.4056086,-5.134],
  heading: 0.003836,
  description: 'A 17th-century Dutch fort in Makassar with a turtle-shaped outline: five bastions, dark stone ramparts, and cream barracks and stores with steep tiled roofs around a small church.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -100.6,
    z: -131,
    step: 11,
    nx: 20,
    h: [-2.9,-2.2,-1.1,-0.5,0.1,1.3,2,2.1,2.1,2.1,1.5,0.9,0.4,-0.2,-0.8,-1.4,-2.1,-2.6,-3.2,-3.8,-2.9,-2.2,-1.1,-0.2,0.7,1.6,2.1,2.1,1.9,1.6,1.3,0.9,0.3,-0.1,-0.4,-0.9,-1.5,-1.7,-2.1,-2.7,-2.8,-2.1,-1,0.1,1.2,1.8,2.1,2.1,1.7,1.1,1,0.8,0.3,0,0,-0.4,-0.8,-0.8,-1,-1.7,-2.4,-1.8,-1,0.1,1.2,1.8,2.1,2.1,1.7,1.1,0.7,0.3,0.1,0,0,-0.1,-0.3,-0.3,-0.5,-1.1,-2.2,-1.6,-1,0.1,1.1,1.6,1.9,1.9,1.4,0.8,0.4,0,0,0,0,0,0,-0.1,-0.4,-0.9,-2.4,-1.6,-1,0.1,1.1,1.2,1.2,1.2,0.8,0.2,0.1,0,0,0,0,0,0,-0.5,-0.9,-1.5,-2.8,-1.8,-1,-0.1,0.6,0.6,0.6,0.6,0.4,0,0,-0.1,-0.3,-0.4,-0.4,-0.4,-0.4,-0.7,-1.1,-1.7,-3.3,-2.2,-1,-0.4,0,0,0,0,0,0,0,-0.1,-0.6,-0.9,-0.9,-0.9,-0.9,-0.9,-1.1,-1.7,-3.9,-2.8,-1.6,-1,-0.5,-0.5,-0.5,-0.5,-0.3,0,0,-0.1,-0.7,-0.9,-0.9,-1.2,-1.5,-1.5,-1.6,-1.9,-4.7,-3.5,-2.4,-1.7,-1.2,-1.1,-1,-0.9,-0.5,0,0,-0.1,-0.7,-0.9,-0.9,-1.4,-2,-2,-2,-2,-5.7,-4.7,-3.5,-2.9,-2.3,-1.9,-1.5,-1,-0.5,0,0,-0.1,-0.7,-0.9,-0.9,-1.4,-2,-2,-2,-2,-6.7,-5.8,-4.7,-4,-3.4,-2.7,-1.9,-1.1,-0.5,0,0,-0.1,-0.7,-1,-1.2,-1.6,-2,-2,-2,-2,-7.7,-7,-5.8,-5.2,-4.4,-3.4,-2.3,-1.2,-0.5,0,0,-0.1,-0.7,-1.2,-1.7,-1.9,-2,-2,-2,-2,-8.4,-7.6,-6.5,-5.6,-4.7,-3.5,-2.4,-1.2,-0.5,0,0,-0.1,-0.4,-0.8,-1.4,-1.7,-2,-2,-2,-2,-8.8,-8,-6.9,-5.8,-4.6,-3.5,-2.3,-1.2,-0.5,0,0,0,0,-0.3,-0.8,-1.4,-2,-2,-2,-2,-8.4,-7.5,-6.4,-5.2,-4.1,-2.9,-1.9,-1.1,-0.5,0,0,0,0,-0.1,-0.3,-0.8,-1.4,-1.4,-1.4,-1.4,-7.9,-6.9,-5.8,-4.7,-3.5,-2.5,-1.7,-1.2,-0.7,-0.2,-0.1,0,0,0,0,-0.4,-0.9,-0.9,-0.9,-0.9,-7.3,-6.3,-5.2,-4,-3,-2.3,-1.9,-1.8,-1.3,-0.7,-0.3,0,0,0,0,-0.4,-0.9,-0.9,-0.9,-0.9,-6.7,-5.8,-4.6,-3.5,-2.5,-2.2,-2,-2,-1.5,-0.9,-0.4,0,0,0,0,-0.4,-0.9,-0.9,-0.9,-0.9,-6.2,-5.2,-4.1,-2.9,-2,-2,-2,-2,-1.5,-0.9,-0.4,0,0,0,0,-0.4,-0.9,-0.9,-0.9,-0.9,-6.2,-5.2,-4,-2.9,-2,-2,-2,-2,-1.7,-1.4,-1.2,-0.9,-0.6,-0.4,-0.4,-0.9,-1.4,-1.4,-1.4,-1.4,-6.3,-5.2,-4,-2.9,-2.1,-2,-2,-2,-2,-2.1,-2.1,-1.9,-1.2,-1,-1,-1.5,-2,-2,-2,-2,-6.2,-5.2,-4,-3.2,-2.5,-2.2,-2,-2,-2.3,-2.6,-2.6,-2.4,-1.8,-1.6,-1.6,-2.1,-2.6,-2.6,-2.4,-2.1,-5.6,-4.9,-4,-3.4,-2.8,-2.4,-2.2,-2.2,-2.6,-3.1,-3.1,-3,-2.6,-2.3,-2.2,-2.5,-2.9,-2.9,-2.7,-2.3]
  }
};

const design = {
  tone: { wall: 'e6d6aa', trim: 'e9dfc0', roof: '6a3a2e', roof2: '7d776a', base: '6d665b', glass: '5d2724', door: '5a2b24' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall', roof2: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,12.2,27.1,0.2] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.7,
        h: 0.5,
        sillAt: 0.28,
        glass: '5d2724',
        frame: '4a1d1b',
        lights: [2,3],
        surround: 'none',
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      faces: {
        "0": {
          style: 'cottage',
          bay: 4.6,
          w: 1.25,
          h: 0.42,
          sillAt: 0.3,
          lights: [2,1],
          glass: '6e2c28',
          frame: '5a2320',
          surround: 'none',
          n: 3,
          shutters: { color: '7a2a24', kind: 'panel' }
        },
        "2": {
          style: 'cottage',
          bay: 4.6,
          w: 1.25,
          h: 0.42,
          sillAt: 0.3,
          lights: [2,1],
          glass: '6e2c28',
          frame: '5a2320',
          surround: 'none',
          n: 2,
          shutters: { color: '7a2a24', kind: 'panel' }
        }
      },
      roof: { type: 'gable', pitch: 47, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [9.5,61.7,81.9,14.3,-2.7] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 44, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-45.7,40.5,12.2,42.3,-2.2] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 46, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [51,-36.3,14,31.3,-4.1] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 44, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [54.1,-1.6,13.4,30.9,-4.2] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 44, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [60.1,36.4,9.2,33.2,-5.4] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 46, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [10.9,-71.3,32.9,9.1,10.1] },
      h: 7.2,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 48, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-25.1,-78.8,34.2,9,10.3] },
      h: 7.2,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 48, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-27.7,-46,30.6,20,6.4] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [14.5,-51.3,43.3,13.1,5.7] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [15.9,-38.2,43.3,13.1,5.7] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-57.9,-91.8,14.6,12.2,0.2] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-60.2,-13.3,12.9,12.6,-6.6] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [56,-70,14.9,17,-44.8] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-41.5,77,11.6,18.8,-4.3] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 44, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-37.4,-62,7.1,17,6.4] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 48, over: 0.45, verge: 'coped', dir: 96.4 }
    },
    {
      of: { rect: [-14.7,-59.5,7.1,17,6.4] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 1.25,
        h: 0.42,
        sillAt: 0.3,
        lights: [2,1],
        glass: '6e2c28',
        frame: '5a2320',
        surround: 'none',
        rows: {
          "0": { style: 'arched', bay: 4.6, w: 1.7, h: 0.62, glass: '5d2724', frame: '4a1d1b', lights: [2,2], surround: 'none' }
        },
        shutters: { color: '7a2a24', kind: 'panel' }
      },
      roof: { type: 'gable', pitch: 48, over: 0.45, verge: 'coped', dir: 96.4 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edge: 2,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 2,
      edge: 1,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 3,
      edge: 3,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 4,
      edge: 3,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 5,
      edge: 3,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 6,
      edge: 0,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 7,
      edge: 0,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'colonnade',
      mass: 9,
      edge: 2,
      depth: 2.6,
      h: 2.9,
      bay: 4.6,
      r: 0.16,
      beam: 0.25,
      rise: 0.75,
      color: '6b3a2c',
      roofColor: '6a3a2e',
      inset: 0.5
    },
    {
      t: 'rampart',
      closed: false,
      h: 6.2,
      batter: 0.9,
      walk: 2,
      slope: 0.25,
      slot: 'base',
      color: '6d665b',
      top: '857e70',
      topSlot: 'roof2',
      inner: 'base',
      innerColor: '6d665b',
      parapet: { t: 0.9, h: 1.1 },
      path: [[-52.4,8.6],[-68,9],[-92,-12],[-68,-36],[-56.5,-37],[-58.5,-78],[-73,-79],[-79,-122],[-42,-107],[-44,-91],[38,-76],[40,-98],[91,-105],[79,-57],[60.5,-53],[63.5,13],[67.5,51],[79,50],[94,90],[53,90],[52,81],[-39,86],[-41,99],[-77,113],[-73,85],[-55,84],[-52.4,20.4]]
    },
    {
      t: 'gate',
      at: [-54.6,14.5],
      deg: 90,
      w: 11.9,
      h: 7.4,
      thick: 5,
      slot: 'base',
      color: '766e61',
      arches: [{"w":3.4,"h":4.4}],
      cornice: 'band',
      roof: { type: 'hip', pitch: 40, over: 0.3, color: '6a3a2e' }
    },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.2, head: 'round', surround: 'none' },
    { t: 'door', mass: 8, edge: 0, w: 2.2, h: 3.2, head: 'round', surround: 'none' }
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
