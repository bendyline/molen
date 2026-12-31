// Burg Castle (Solingen): Hilltop castle of the Counts of Berg, rebuilt from 1890: a square keep with a steep slate roof in the inner court, the long great hall with rows of dormers, the chapel and gate wings round a second court, roofed wall walks with round towers, and a large round gun tower in front of the hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burg_castle_solingen',
  title: 'Burg Castle (Solingen)',
  anchor: [7.152878,51.1376892],
  heading: 163,
  description: 'Hilltop castle of the Counts of Berg, rebuilt from 1890: a square keep with a steep slate roof in the inner court, the long great hall with rows of dormers, the chapel and gate wings round a second court, roofed wall walks with round towers, and a large round gun tower in front of the hall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.8,
    z: -70.1,
    step: 6,
    nx: 20,
    h: [-1.5,-1.8,-2,-2.3,-2.6,-2.9,-3.2,-3.6,-3.9,-4.2,-4.6,-5,-5.4,-5.9,-6.4,-6.9,-7.5,-8.1,-8.7,-9.4,-0.7,-1,-1.3,-1.5,-1.8,-2.1,-2.5,-2.8,-3.1,-3.5,-3.9,-4.2,-4.7,-5.1,-5.7,-6.3,-6.8,-7.3,-7.9,-8.6,0.1,-0.2,-0.5,-0.9,-1.2,-1.5,-1.8,-2.1,-2.4,-2.8,-3.3,-3.7,-4.1,-4.5,-5.1,-5.6,-6.2,-6.8,-7.5,-8.1,0.7,0.4,0.1,-0.2,-0.6,-0.9,-1.2,-1.6,-1.9,-2.3,-2.8,-3.2,-3.6,-4.1,-4.6,-5.2,-5.8,-6.3,-7,-7.7,1.3,0.9,0.6,0.2,-0.1,-0.5,-0.8,-1.1,-1.5,-1.9,-2.4,-2.8,-3.2,-3.7,-4.2,-4.8,-5.4,-6.1,-6.7,-7.4,1.7,1.3,1,0.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.6,-2,-2.5,-3,-3.5,-4,-4.6,-5.2,-5.8,-6.4,-7.1,2,1.6,1.2,0.9,0.5,0.1,-0.3,-0.6,-1,-1.4,-1.9,-2.3,-2.8,-3.3,-3.9,-4.5,-5.1,-5.7,-6.3,-6.9,2.2,1.8,1.4,1.1,0.6,0.2,-0.2,-0.5,-0.9,-1.3,-1.7,-2.2,-2.7,-3.2,-3.8,-4.4,-5,-5.5,-6.2,-6.8,2.3,1.9,1.5,1.1,0.7,0.3,-0.1,-0.4,-0.8,-1.2,-1.7,-2.2,-2.7,-3.2,-3.7,-4.3,-4.9,-5.5,-6.2,-6.8,2.2,1.8,1.5,1.1,0.7,0.3,-0.1,-0.5,-0.9,-1.3,-1.7,-2.2,-2.7,-3.3,-3.8,-4.3,-5,-5.6,-6.2,-6.8,2.1,1.7,1.3,0.9,0.6,0.2,-0.3,-0.7,-1.1,-1.5,-1.9,-2.4,-2.8,-3.4,-3.9,-4.5,-5.1,-5.7,-6.3,-6.9,1.8,1.4,1.1,0.7,0.4,0,-0.5,-0.9,-1.3,-1.7,-2.1,-2.6,-3,-3.5,-4,-4.6,-5.2,-5.8,-6.4,-7.1,1.5,1.1,0.8,0.4,0.1,-0.3,-0.7,-1.2,-1.6,-2,-2.4,-2.8,-3.2,-3.7,-4.2,-4.8,-5.4,-5.9,-6.5,-7.3,1.2,0.8,0.4,0.1,-0.3,-0.7,-1.1,-1.5,-1.9,-2.3,-2.7,-3.1,-3.5,-4,-4.5,-5,-5.5,-6.1,-6.7,-7.5,0.8,0.4,0,-0.4,-0.8,-1.2,-1.5,-1.9,-2.3,-2.6,-3,-3.4,-3.8,-4.3,-4.8,-5.3,-5.9,-6.4,-7,-7.7,0.2,-0.2,-0.5,-0.9,-1.2,-1.6,-2,-2.4,-2.7,-3,-3.5,-3.9,-4.3,-4.7,-5.2,-5.7,-6.2,-6.7,-7.4,-8.1,-0.4,-0.8,-1.1,-1.5,-1.8,-2.1,-2.5,-2.9,-3.2,-3.5,-3.9,-4.3,-4.7,-5.2,-5.7,-6.2,-6.7,-7.2,-7.9,-8.5,-1.1,-1.4,-1.7,-2.1,-2.4,-2.8,-3.1,-3.4,-3.7,-4.1,-4.5,-4.9,-5.3,-5.7,-6.2,-6.7,-7.3,-7.8,-8.5,-9.1,-1.8,-2.1,-2.5,-2.8,-3.1,-3.4,-3.7,-4,-4.4,-4.7,-5.1,-5.5,-5.8,-6.3,-6.8,-7.4,-7.9,-8.5,-9.1,-9.8,-2.6,-2.9,-3.2,-3.4,-3.8,-4.1,-4.4,-4.8,-5.1,-5.4,-5.8,-6.2,-6.6,-7.1,-7.6,-8.1,-8.7,-9.2,-9.7,-10.5,-3.5,-3.7,-4,-4.2,-4.5,-4.8,-5.2,-5.6,-5.9,-6.2,-6.6,-6.9,-7.4,-7.8,-8.4,-8.9,-9.4,-9.9,-10.5,-11.2,-4.4,-4.6,-4.8,-5.1,-5.5,-5.8,-6.1,-6.4,-6.7,-7,-7.4,-7.8,-8.2,-8.7,-9.2,-9.7,-10.3,-10.8,-11.4,-12.1,-5.4,-5.6,-5.8,-6.1,-6.4,-6.8,-7.1,-7.4,-7.7,-8,-8.3,-8.7,-9.1,-9.6,-10.1,-10.7,-11.2,-11.7,-12.3,-13]
  }
};

const design = {
  tone: { wall: '958a7a', wall2: 'e6e0d2', roof: '525862', trim: 'a79b89', base: '857a6b', glass: '2f3134', door: '4b3828' },
  mat: { wall: 'stone_drywall', wall2: 'stucco', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0.7,0.1,13.2,13.4,0] },
      h: 25,
      floors: 6,
      face: {
        style: 'romanesque',
        bay: 4.2,
        w: 1,
        h: 0.46,
        surround: 'flat',
        skip: [],
        rows: { "5": { style: 'romanesque', bay: 2.2, w: 0.8, h: 0.42 } }
      },
      base: { h: 1.6, out: 0.35 },
      courses: [4],
      cornice: 'corbel',
      quoins: true,
      roof: { type: 'hip', pitch: 52, over: 0.5 }
    },
    {
      of: { rect: [-6.3,-0.1,2.4,17,0] },
      h: 8.4,
      floors: 2,
      face: 'slits',
      base: false,
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 180, over: 0.2 }
    },
    {
      of: { ring: [[26.7,-34],[38.9,-33],[37.8,2.7],[25.6,1.1]] },
      h: 11.5,
      floors: [4.6,4,2.9],
      face: { style: 'romanesque', bay: 4.4, w: 2, h: 0.56, lights: [2,2], surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, over: 0.35, dir: 92, maxGable: 20, verge: 'coped' }
    },
    {
      of: { ring: [[26.8,-43],[39.6,-39.3],[39.1,-32],[26.6,-33]] },
      h: 12.6,
      floors: 3,
      face: { style: 'romanesque', bay: 3.8, w: 1.3, h: 0.5, surround: 'flat' },
      base: { h: 1.4 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.4 }
    },
    {
      of: { ring: [[9.3,-26.8],[9.7,-38.1],[27.4,-37.4],[27.1,-26.2]] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.5, sillAt: 0.3 },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, over: 0.35, dir: 0, maxGable: 20 }
    },
    {
      of: { ring: [[21.6,-65.2],[31.9,-65],[30.6,-43.4],[23.6,-42.4]] },
      h: 9.2,
      floors: 3,
      face: { style: 'romanesque', bay: 3.9, w: 1.1, h: 0.48, surround: 'flat' },
      base: { h: 1.4 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, over: 0.35, dir: 88, maxGable: 20, verge: 'coped' }
    },
    {
      of: { ring: [[17.4,-51.8],[4,-48.2],[-4.6,-48.9],[-2.3,-51.2],[10.5,-58.6],[21.9,-65],[21.7,-59]] },
      h: 8,
      floors: 2,
      face: { style: 'romanesque', bay: 4, w: 1.1, h: 0.5, surround: 'flat' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, over: 0.35 }
    },
    {
      of: { ring: [[-4.8,-49.4],[4.4,-48.6],[5.2,-36.4],[-3.3,-33]] },
      h: 7.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3, w: 1.2, h: 0.5 },
      base: { h: 2.6, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46, over: 0.45 }
    },
    {
      of: { ring: [[-10,-24.3],[-7.8,-29.3],[-3.2,-33.4],[4,-30.8],[3.5,-22.7]] },
      h: 8.6,
      floors: 2,
      face: { style: 'romanesque', bay: 3.6, w: 1.1, h: 0.5, surround: 'flat' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, over: 0.35 }
    },
    {
      of: { ring: [[-10.4,-23.6],[-6.6,-22.6],[-17.4,8.6],[-21.8,7.9]] },
      h: 6.4,
      floors: 2,
      face: { style: 'slits', bay: 3.4, w: 0.7, h: 0.36 },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[21,5],[25.8,1.6],[31,2.6],[28.6,12.4],[24,12.2],[20.7,10.4]] },
      h: 9.4,
      floors: 2,
      face: { style: 'romanesque', bay: 3.2, w: 0.9, h: 0.45 },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.35 }
    },
    {
      of: { rect: [-18.700000000000003,13.799999999999999,11.41402645870422,2.6,78.88695946405171] },
      h: 5.4,
      face: { style: 'slits', bay: 3.6, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 40, over: 0.45, dir: 78.88695946405171 }
    },
    {
      of: { rect: [-15,23.5,9.158602513484245,2.6,58.3924977537511] },
      h: 5.4,
      face: { style: 'slits', bay: 3.6, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 40, over: 0.45, dir: 58.3924977537511 }
    },
    {
      of: { rect: [1.7999999999999998,35.900000000000006,25.11812094882896,2.6,20.02208323664476] },
      h: 5.4,
      face: { style: 'slits', bay: 3.6, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 40, over: 0.45, dir: 20.02208323664476 }
    },
    {
      of: { rect: [21.1,25.700000000000003,27.195587877448066,2.6,108.43494882292202] },
      h: 5.4,
      face: { style: 'slits', bay: 3.6, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 40, over: 0.45, dir: 108.43494882292202 }
    },
    {
      of: { ring: [[-6,35.6],[-1,37.4],[-4.2,47.4],[-9.2,46]] },
      h: 5.6,
      floors: 2,
      near: 1,
      slot: 'wall2',
      face: { style: 'tudor', bay: 2.8, w: 1.1, h: 0.5 },
      base: { h: 2.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 44, over: 0.4 }
    },
    {
      of: { circle: [74.3,-24.2,7,16] },
      h: 10.4,
      floors: 3,
      face: { style: 'slits', bay: 5, w: 0.8, h: 0.3 },
      base: { h: 1.4, out: 0.25 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.6, over: 0.7, color: '474c57', finial: 'vane' }
    },
    {
      of: { rect: [62.6,-33.4,11,7.6,7] },
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      near: 1,
      face: { style: 'tudor', bay: 2.8, w: 1.1, h: 0.5 },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    }
  ],
  parts: [
    { t: 'turret', mass: 0, corner: 2, w: 2.2, h: 7.6, y: 20.4, corbel: 1.6, near: 1 },
    { t: 'chimneys', near: 1, at: [[4.6,-3.2,34.4,0.9,1.5,0]] },
    { t: 'flag', at: [0.7,33.2,0.1], h: 8, near: 2, color: 'c8c8c8' },
    { t: 'dormers', near: 1, mass: 0, edges: 'all', n: 1, w: 1.6, h: 1.7, in: 1, roof: 'hip' },
    { t: 'dormers', near: 1, mass: 2, edges: [1,3], n: 6, w: 1.7, h: 1.9, in: 0.9, roof: 'hip' },
    { t: 'dormers', near: 2, mass: 2, edges: [1,3], n: 7, w: 1, h: 1.1, in: 3.4, roof: 'hip' },
    {
      t: 'chimneys',
      near: 1,
      at: [[31.8,-20,24,1.1,1.6,0],[33.2,-37,22,1.1,1.6,0],[27,-56,18.6,1,1.5,0],[-6.9,-28.2,17.6,1,1.4,0],[8.4,-54.6,17,1,1.4,0]]
    },
    { t: 'dormers', near: 1, mass: 3, edges: [0,1], n: 2, w: 1.6, h: 1.7, in: 0.9, roof: 'hip' },
    { t: 'dormers', near: 2, mass: 5, edges: [1,3], n: 3, w: 1.5, h: 1.6, in: 0.9, roof: 'hip' },
    { t: 'dormers', near: 2, mass: 8, edges: [4], n: 2, w: 1.4, h: 1.5, in: 0.8, roof: 'hip' },
    { t: 'dormers', near: 2, mass: 6, edges: [0,4], n: 3, w: 1.4, h: 1.5, in: 0.8, roof: 'hip' },
    {
      t: 'cupola',
      at: [14.2,-32.3],
      near: 1,
      y: 15.6,
      r: 1,
      n: 8,
      drum: 2,
      wins: 4,
      rise: 4.4,
      shape: 'spire',
      color: '525862',
      dome: '474c57',
      finial: 'cross'
    },
    { t: 'turned', at: [15.8,41.2], slot: 'wall', layers: [[0,2.9],[6.598,2.9],[7.41,3.393],[10.6,3.393]] },
    { t: 'turned', at: [15.8,41.2], slot: 'roof', layers: [[10.58,3.886],[13.048,1.972],[17.4,0.05]] },
    { t: 'turned', at: [-12.1,29.2], slot: 'wall', layers: [[0,2.8],[6.136,2.8],[6.92,3.276],[10,3.276]] },
    { t: 'turned', at: [-12.1,29.2], slot: 'roof', layers: [[9.98,3.752],[12.304,1.904],[16.4,0.05]] },
    {
      t: 'turned',
      at: [39.4,-39.6],
      near: 1,
      slot: 'wall',
      layers: [[3,1.7],[12.254,1.7],[12.73,1.9889999999999999],[14.6,1.9889999999999999]]
    },
    {
      t: 'turned',
      at: [39.4,-39.6],
      near: 1,
      slot: 'roof',
      layers: [[14.58,2.278],[16.4,1.1560000000000001],[19.6,0.05]]
    },
    { t: 'door', mass: 5, edge: 0, w: 3.2, h: 3.8, steps: 0, head: 'round', hood: false, color: '3b2f25' },
    { t: 'door', mass: 2, edge: 3, w: 2, h: 3.2, steps: 3, head: 'round', hood: false },
    { t: 'door', mass: 0, edge: 3, w: 1.5, h: 2.6, steps: 4, head: 'round', hood: false },
    { t: 'door', mass: 10, edge: 5, w: 2.8, h: 3.6, steps: 0, head: 'round', hood: false, color: '3b2f25' },
    {
      t: 'wall',
      near: 1,
      path: [[-13.4,31.6],[-19.6,41.6],[-15.4,51.8],[-9.6,56],[-7.6,54],[-4.2,47.2]],
      h: 3.4,
      thick: 1.3
    },
    { t: 'wall', near: 1, path: [[38.6,3],[40,-14],[40.6,-24]], h: 2.6, thick: 0.8 },
    { t: 'buttresses', near: 2, mass: 2, edges: [1], bay: 8.8, w: 1.1, d: 1.1, h: 6.5 }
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
