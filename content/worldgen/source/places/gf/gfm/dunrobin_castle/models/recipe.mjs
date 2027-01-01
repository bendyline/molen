// Dunrobin Castle: Dunrobin Castle above its formal garden and the sea: pale stone ranges in French chateau style with steep slate roofs, dormers, many slender round turrets with needle spires, a great square tower and a domed clock tower on the entrance side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunrobin_castle',
  title: 'Dunrobin Castle',
  anchor: [-3.9455369,57.9817898],
  heading: 323,
  description: 'Dunrobin Castle above its formal garden and the sea: pale stone ranges in French chateau style with steep slate roofs, dormers, many slender round turrets with needle spires, a great square tower and a domed clock tower on the entrance side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.3,
    z: -39.5,
    step: 6,
    nx: 19,
    h: [2,2.4,2.5,2.6,2.6,2.6,2.5,2.3,2.1,1.9,1.7,1.4,1,0.8,0.5,0.3,0,-0.2,-0.3,1.6,2,2.2,2.3,2.4,2.4,2.3,2.2,1.9,1.7,1.4,1.1,0.7,0.5,0.2,-0.1,-0.4,-0.6,-0.8,1.1,1.5,1.8,2,2.2,2.2,2.2,2,1.8,1.5,1.2,0.8,0.5,0.2,-0.2,-0.5,-0.8,-1.1,-1.3,0.7,1.2,1.5,1.8,2,2,2,1.7,1.5,1.2,0.9,0.5,0.1,-0.2,-0.6,-0.9,-1.2,-1.5,-1.7,0.2,0.8,1.2,1.6,1.7,1.8,1.7,1.5,1.2,1,0.6,0.2,-0.2,-0.6,-1,-1.3,-1.7,-2,-2.2,-0.2,0.4,0.9,1.2,1.4,1.4,1.3,1.2,0.9,0.6,0.3,-0.2,-0.6,-1,-1.4,-1.8,-2.2,-2.6,-2.9,-0.7,-0.1,0.5,0.9,1,1.1,1,0.8,0.6,0.2,-0.2,-0.6,-1,-1.5,-1.9,-2.4,-2.9,-3.3,-3.6,-1.4,-0.6,0,0.4,0.6,0.7,0.5,0.3,0,-0.3,-0.7,-1.1,-1.6,-2.1,-2.6,-3.1,-3.6,-4.1,-4.4,-2.1,-1.3,-0.6,-0.2,0,0.1,0,-0.2,-0.5,-0.9,-1.3,-1.7,-2.3,-2.8,-3.4,-3.9,-4.5,-5,-5.5,-2.9,-2,-1.4,-0.9,-0.7,-0.6,-0.6,-0.9,-1.2,-1.6,-2,-2.5,-3.1,-3.7,-4.3,-4.9,-5.5,-6.1,-6.6,-3.7,-2.8,-2.2,-1.7,-1.5,-1.3,-1.5,-1.6,-2,-2.4,-2.9,-3.4,-4,-4.6,-5.4,-6,-6.7,-7.4,-7.9,-4.5,-3.7,-3,-2.6,-2.2,-2.2,-2.3,-2.5,-2.8,-3.3,-3.8,-4.4,-5,-5.7,-6.5,-7.2,-8,-8.7,-9.3,-5.4,-4.5,-3.9,-3.4,-3.2,-3.1,-3.2,-3.4,-3.7,-4.2,-4.8,-5.4,-6.1,-6.9,-7.7,-8.5,-9.3,-10,-10.7,-6.2,-5.3,-4.7,-4.2,-4.1,-4,-4.2,-4.4,-4.8,-5.2,-5.9,-6.6,-7.4,-8.2,-9,-9.9,-10.6,-11.4,-12.1,-7.1,-6.2,-5.6,-5.2,-5,-5,-5.1,-5.4,-5.8,-6.4,-7.1,-7.9,-8.7,-9.5,-10.3,-11.2,-12,-12.7,-13.3,-7.9,-7.1,-6.6,-6.1,-6,-6,-6.2,-6.6,-7,-7.6,-8.3,-9.2,-10,-10.9,-11.7,-12.5,-13.3,-13.9,-14.5]
  }
};

const design = {
  front: 18,
  tone: { wall: 'd3cdbd', wall2: 'bfb4a2', trim: 'ebe6d8', roof: '555a66', base: '9a9182', glass: '2f373f', door: '47372c' },
  mat: { wall: 'stone_limestone', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-41,13],[-10,14],[-10,34],[-16,34.5],[-41,20]] },
      h: 18,
      floors: 5,
      face: { style: 'victorian', bay: 3.6, w: 1.3, h: 0.55, head: 'flat', surround: 'lintel' },
      base: { h: 2.6, out: 0.3 },
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 8, over: 0.3 }
    },
    {
      of: { ring: [[-10,14],[18,14],[18,33],[-10,34]] },
      h: 19,
      floors: 5,
      face: { style: 'victorian', bay: 3.6, w: 1.3, h: 0.55, head: 'flat', surround: 'lintel' },
      base: { h: 2.6, out: 0.3 },
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 9, over: 0.3 }
    },
    {
      of: { ring: [[18,9],[41,8],[40,19],[18,32]] },
      h: 17,
      floors: 5,
      face: { style: 'victorian', bay: 3.6, w: 1.3, h: 0.55, head: 'flat', surround: 'lintel' },
      base: { h: 2.6, out: 0.3 },
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 8, over: 0.3 }
    },
    {
      of: { ring: [[-22,-14],[-34,12],[-19,13],[-7,-16],[-17,-21.5]] },
      h: 14,
      floors: 5,
      face: { style: 'victorian', bay: 3.6, w: 1.3, h: 0.55, head: 'flat', surround: 'lintel' },
      base: { h: 2.6, out: 0.3 },
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 7, over: 0.3 }
    },
    {
      of: { ring: [[15,-17],[30,-17],[33,2],[42,8],[18,10],[15,0]] },
      h: 13.5,
      floors: 4,
      face: { style: 'victorian', bay: 3.6, w: 1.3, h: 0.55, head: 'flat', surround: 'lintel' },
      base: { h: 2.6, out: 0.3 },
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 7, over: 0.3 }
    },
    {
      of: { rect: [-3.5,-27.5,11,13,0] },
      h: 26,
      floors: 6,
      face: { style: 'victorian', bay: 3.6, w: 1.3, h: 0.55, head: 'flat', surround: 'lintel' },
      base: { h: 1.6 },
      courses: [1,4,5],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'hip', rise: 10, over: 0.2, finial: 'spire' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      near: 0,
      at: [-41,16],
      r: 4.2,
      n: 8,
      h: 22,
      stages: [4,1],
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round', surround: 'flat' },
      cornice: 'corbel',
      top: 'spire',
      topH: 12,
      topColor: '555a66',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 0,
      at: [-10.5,33.5],
      r: 4.4,
      n: 8,
      h: 25,
      stages: [4,1],
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round', surround: 'flat' },
      cornice: 'corbel',
      top: 'spire',
      topH: 14,
      topColor: '555a66',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 1,
      at: [9.5,33.2],
      r: 3,
      n: 8,
      h: 23,
      stages: [4,1],
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round', surround: 'flat' },
      cornice: 'corbel',
      top: 'spire',
      topH: 10,
      topColor: '555a66',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 1,
      at: [21.5,30],
      r: 2.8,
      n: 8,
      h: 22,
      stages: [4,1],
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round', surround: 'flat' },
      cornice: 'corbel',
      top: 'spire',
      topH: 9,
      topColor: '555a66',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 0,
      at: [41,14],
      r: 4.4,
      n: 8,
      h: 21,
      stages: [4,1],
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round', surround: 'flat' },
      cornice: 'corbel',
      top: 'spire',
      topH: 11,
      topColor: '555a66',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 1,
      at: [-22,30],
      r: 2.2,
      n: 8,
      h: 20,
      stages: [4,1],
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round', surround: 'flat' },
      cornice: 'corbel',
      top: 'spire',
      topH: 8,
      topColor: '555a66',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 1,
      at: [-9,-34],
      r: 1.3,
      n: 8,
      y: 20,
      h: 9.5,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: '555a66',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [2,-34],
      r: 1.3,
      n: 8,
      y: 20,
      h: 9.5,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: '555a66',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [-9,-21],
      r: 1.3,
      n: 8,
      y: 20,
      h: 9.5,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: '555a66',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [2,-21],
      r: 1.3,
      n: 8,
      y: 20,
      h: 9.5,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: '555a66',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [9,-8],
      w: 5.4,
      h: 25,
      stages: [4,1.4],
      shrink: 0.95,
      belfry: { n: 1, w: 1.2, h: 0.6, head: 'round' },
      clock: { r: 1.2 },
      cornice: 'classical',
      top: 'bell',
      topH: 4.8,
      topColor: '555a66',
      finial: 'spire'
    },
    { t: 'door', mass: 5, edge: 2, w: 3.2, h: 4.6, head: 'round' },
    { t: 'dormers', near: 2, mass: 0, edges: 'all', bay: 5, w: 1.6, h: 2.6, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 1, edges: 'all', bay: 4.6, w: 1.6, h: 2.8, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 2, edges: 'all', bay: 5, w: 1.6, h: 2.6, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 3, edges: 'all', bay: 6, w: 1.5, h: 2.2, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 4, edges: 'all', bay: 6, w: 1.5, h: 2.2, roof: 'gable' },
    { t: 'gable', near: 1, mass: 1, edge: 2, w: 7, h: 5, window: true },
    {
      t: 'chimneys',
      near: 1,
      at: [[-28,21,28,1.8,1],[-2,23,30,1.8,1],[10,22,30,1.8,1],[30,17,27,1.8,1],[-20,-4,23,1,1.6],[23,-6,22,1.6,1]],
      color: 'b8af9c'
    },
    {
      t: 'wall',
      near: 1,
      path: [[-48,24],[-36,30],[-20,39],[-6,42],[12,42],[26,37],[40,27],[50,14]],
      thick: 1.4,
      h: 5,
      color: '9a9182'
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
