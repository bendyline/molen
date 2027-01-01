// Isis Downs Woolshed: Prefabricated steel shearing shed of 1913: a wide low fan-shaped corrugated-iron drum on stumps, with stepped shallow roofs, a ring of clerestory windows and a sheep ramp on the straight side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isis_downs_woolshed',
  title: 'Isis Downs Woolshed',
  anchor: [144.62734074,-24.21894559],
  heading: -48.918,
  description: 'Prefabricated steel shearing shed of 1913: a wide low fan-shaped corrugated-iron drum on stumps, with stepped shallow roofs, a ring of clerestory windows and a sheep ramp on the straight side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[26.15,5.82],[24.01,0.47],[20.26,-6.74],[14.89,-12.9],[8.36,-16.25],[0.52,-17.36],[-6.67,-16.5],[-15.72,-11.14],[-20.59,-7.61],[-25.56,-0.04],[-26,17.69],[25.95,17.19]]
    }
  ],
  parts: [],
  ground: {
    x: -38.2,
    z: -22.3,
    step: 6,
    nx: 13,
    h: [-2,-1.8,-1.6,-1.3,-1.1,-0.9,-0.8,-0.9,-1.2,-1.5,-1.7,-2,-2.3,-1.8,-1.5,-1.3,-1.1,-0.8,-0.7,-0.7,-0.8,-0.9,-1.2,-1.5,-1.8,-2.1,-1.6,-1.3,-1,-0.8,-0.6,-0.4,-0.4,-0.5,-0.7,-1,-1.3,-1.5,-1.8,-1.6,-1.2,-0.8,-0.6,-0.4,-0.2,-0.1,-0.3,-0.5,-0.8,-1,-1.3,-1.6,-1.7,-1.2,-0.7,-0.3,-0.1,0,0,-0.1,-0.3,-0.6,-0.8,-1.1,-1.3,-1.7,-1.2,-0.7,-0.3,0,0,0,0,-0.1,-0.4,-0.6,-0.8,-1.1,-1.6,-1.2,-0.7,-0.4,-0.1,0,0,0,0,-0.1,-0.4,-0.6,-0.9,-1.5,-1.1,-0.8,-0.6,-0.3,-0.1,0,0,0,0,-0.2,-0.4,-0.7,-1.6,-1.3,-1,-0.8,-0.5,-0.3,-0.1,0,0,0,0,-0.2,-0.4,-1.8,-1.6,-1.3,-1,-0.7,-0.5,-0.3,0,0,0,0,0,-0.2]
  }
};

const design = {
  front: 10,
  tone: { wall: '7f8a96', trim: 'b9bfc4', roof: 'a7aeb3', base: '6a5a48', glass: '22262c', door: '2a2a2c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', base: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 5.8,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 2.2, h: 0.48, glass: '454c56', frame: 'aab0b6', surround: 'none' },
      base: { h: 0.9, out: 0.05, color: '5a4c3c' },
      cornice: 'eaves',
      corniceColor: 'd0d3d4',
      roof: { type: 'hip', pitch: 14, over: 0.9, top: 1.3 }
    },
    {
      of: 'plan',
      grow: -6,
      y: 6.6,
      h: 1.9,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, w: 1, glass: '39414c', frame: 'c9cdd0' },
      cornice: 'eaves',
      corniceColor: 'd0d3d4',
      roof: { type: 'hip', pitch: 12, over: 0.7, top: 1.4 }
    },
    {
      of: { circle: [0,4,5.5,20] },
      y: 9,
      h: 1.7,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'cone', rise: 0.8 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'glass', color: '22262c', at: [[0,0.9,17.7,11,3.8,0.25,0]] },
    { t: 'canopy', edge: 10, u: 0.5, w: 11, depth: 3.5, y: 4, color: '8d949a', posts: 4 },
    { t: 'sheet', slot: 'base', color: '6a5a48', faces: [[[-2,0.95,17.6],[-2,0.05,27],[2,0.05,27],[2,0.95,17.6]]] },
    {
      t: 'rods',
      color: '5a4c3c',
      lines: [
        [[-2.2,1.9,17.8],[-2.2,1,27],0.1],
        [[-2.2,0,17.8],[-2.2,1.9,17.8],0.1],
        [[-2.2,0,20.836000000000002],[-2.2,1.6029999999999998,20.836000000000002],0.1],
        [[-2.2,0,23.872],[-2.2,1.3059999999999998,23.872],0.1],
        [[-2.2,0,27],[-2.2,0.9999999999999999,27],0.1],
        [[2.2,1.9,17.8],[2.2,1,27],0.1],
        [[2.2,0,17.8],[2.2,1.9,17.8],0.1],
        [[2.2,0,20.836000000000002],[2.2,1.6029999999999998,20.836000000000002],0.1],
        [[2.2,0,23.872],[2.2,1.3059999999999998,23.872],0.1],
        [[2.2,0,27],[2.2,0.9999999999999999,27],0.1]
      ]
    },
    {
      t: 'rods',
      color: '6a6f76',
      lines: [
        [[-34,0,-2],[-33,9,-1],0.14],
        [[-31,0,-2],[-32,9,-1],0.14],
        [[-34,0,1],[-33,9,0],0.14],
        [[-31,0,1],[-32,9,0],0.14]
      ]
    },
    { t: 'turned', at: [-32.5,-0.5], slot: 'wall', color: '6f747c', layers: [[9,1.7],[11.4,1.7],[12,0.1]], n: 10 }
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
