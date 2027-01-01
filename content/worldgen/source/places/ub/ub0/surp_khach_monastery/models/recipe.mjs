// Surp Khach Monastery: The church of the Armenian monastery of Surb Khach in eastern Crimea: rough grey stone walls under red tile roofs, a pale many-sided drum with blind arches and a steep tiled cone with a dark cross, the gavit hall at the west and a small square tower beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'surp_khach_monastery',
  title: 'Surp Khach Monastery',
  anchor: [35.0626324,45.0008334],
  heading: 92,
  description: 'The church of the Armenian monastery of Surb Khach in eastern Crimea: rough grey stone walls under red tile roofs, a pale many-sided drum with blind arches and a steep tiled cone with a dark cross, the gavit hall at the west and a small square tower beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.7,
    z: -18,
    step: 6,
    nx: 6,
    h: [1.6,2.5,3.3,4.1,5.1,6.4,0.4,1.5,2.3,2.9,3.6,4.7,-0.8,0.5,1.2,1.6,2.2,3,-1.9,-0.8,0,0.6,1.2,2.1,-3,-2.1,-1.2,-0.5,0.3,1.1,-4,-3.2,-2.3,-1.5,-0.6,0.2,-4.9,-4.1,-3.2,-2.4,-1.5,-0.7,-5.7,-4.8,-4,-3.1,-2.3,-1.6]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a39c8c', trim: 'c9c2b0', roof: 'a85c43', base: '827b6e', glass: '2a2723', door: '4a3626' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.7,-5.6,9,16,0] },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 0.6, h: 0.25, sillAt: 0.4, lights: [1,2], surround: 'arch', trim: 'c9c2b0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [-0.7,-5.2,13.2,6.4,0] },
      h: 7.8,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 0.6, h: 0.25, sillAt: 0.4, lights: [1,2], surround: 'arch', trim: 'c9c2b0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [-5.6,-5.6,3.4,16,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 0.5, h: 0.3, sillAt: 0.4, lights: [1,2], surround: 'arch', trim: 'c9c2b0' },
      cornice: 'simple',
      roof: { type: 'shed', rise: 1.4, down: 180, over: 0.3 }
    },
    {
      of: { rect: [4.2,-5.6,3.4,16,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 0.5, h: 0.3, sillAt: 0.4, lights: [1,2], surround: 'arch', trim: 'c9c2b0' },
      cornice: 'simple',
      roof: { type: 'shed', rise: 1.4, down: 0, over: 0.3 }
    },
    {
      of: { rect: [-0.8,8,12.8,11.4,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 0.8, h: 0.3, sillAt: 0.4, lights: [1,2], surround: 'arch', trim: 'c9c2b0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { circle: [-0.7,-5.2,3.1,12,15] },
      y: 9,
      h: 5,
      floors: 1,
      color: 'cbc4b4',
      face: { style: 'arched', bay: 1.6, n: 1, w: 0.6, h: 0.56, sillAt: 0.22, edge: 0.2, surround: 'arch', trim: '8f877a' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'cone', rise: 4.4, over: 0.4, color: 'a85c43', finial: false }
    },
    {
      of: { rect: [6.6,10.6,4.8,5.4,0] },
      h: 9.4,
      floors: [5,4.4],
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.4, sillAt: 0.4, lights: [1,2], surround: 'arch', trim: 'c9c2b0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '33302c',
      lines: [
        [[-0.7,18.2,-5.2],[-0.7,20.4,-5.2],0.12],
        [[-1.316,19.695999999999998,-5.2],[-0.08399999999999985,19.695999999999998,-5.2],0.11]
      ]
    },
    {
      t: 'portal',
      mass: 4,
      edge: 0,
      w: 3.6,
      h: 3.8,
      d: 0.6,
      rise: 0.9,
      doorW: 1.7,
      doorH: 2.8,
      head: 'pointed',
      roofColor: 'a85c43'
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
