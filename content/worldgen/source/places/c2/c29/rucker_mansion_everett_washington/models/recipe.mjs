// Rucker Mansion (Everett, Washington): The brick mansion of a timber and land family on the crown of Rucker Hill: a red upper floor under wide white eaves, three shingled gables toward the lawn, and a white columned porch on a tall brick basement round the front and both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rucker_mansion_everett_washington',
  title: 'Rucker Mansion (Everett, Washington)',
  anchor: [-122.2241449,47.9728304],
  heading: -0.030497,
  description: 'The brick mansion of a timber and land family on the crown of Rucker Hill: a red upper floor under wide white eaves, three shingled gables toward the lawn, and a white columned porch on a tall brick basement round the front and both sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.5,
    z: -19,
    step: 6,
    nx: 7,
    h: [-1.5,-1.6,-1.8,-2,-2,-2.1,-2.1,-0.9,-0.9,-0.9,-1,-1.1,-1.3,-1.3,-0.6,-0.4,-0.3,-0.2,-0.4,-0.5,-0.7,-0.7,-0.5,-0.2,0.1,0.1,0,-0.1,-0.6,-0.4,0,0.4,0.5,0.5,0.4,0,0.2,0.5,0.7,0.7,0.8,0.7,0.5,0.8,0.9,0.9,0.9,0.9,1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a8523c', wall2: '8b4a3a', trim: 'f1efe8', roof: '57565a', base: '8b4a3a', glass: '46525b', door: '6a4a38' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: { ring: [[8,-6.4],[-8.3,-6.4],[-8.3,8.3],[8,8.3]] },
      y: 2.5,
      h: 6.7,
      floors: [3.4,3.3],
      face: { style: 'victorian', bay: 3, w: 1.15, h: 0.56, head: 'flat', lights: [1,2], surround: 'flat', trim: 'f1efe8' },
      faces: {
        "0": { style: 'victorian', n: 3, bay: 5, w: 1.1, h: 0.5, head: 'flat', lights: [1,2], surround: 'flat', trim: 'f1efe8' }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      cornerScale: 1,
      dentils: true,
      roof: { type: 'gable', pitch: 36, dir: 0, over: 1.15, verge: 'board', gableColor: 'a9a8a2', trim: 'f1efe8', maxGable: 18 }
    },
    {
      of: {
        ring: [[11,-9.4],[2.6,-9.4],[2.5,-10.8],[-2.4,-10.7],[-2.4,-9.3],[-11.1,-9.4],[-11.2,1.2],[-8.35,1.2],[-8.35,8.35],[8.05,8.35],[8.05,1.1],[11,1.1]]
      },
      h: 2.45,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.7, h: 0.5, sillAt: 0.2, lights: [2,1], surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'b9b4a8', slot: 'trim' }
    },
    {
      of: { ring: [[6.2,8],[-6.9,8],[-6.9,10.5],[6.3,10.5]] },
      h: 6.2,
      floors: 2,
      face: { style: 'victorian', bay: 3, w: 1.1, h: 0.5, head: 'flat', lights: [1,2], surround: 'flat', trim: 'f1efe8' },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.5, coping: 'f1efe8' }
    },
    { hidden: true, of: { ring: [[8,-6.4],[-8.3,-6.4],[-8.3,1.1],[8,1.1]] }, y: 2.5, h: 3.4 }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 3,
      edges: [0],
      y: 0,
      h: 2.75,
      depth: 3,
      inset: -2.6,
      bay: 2.75,
      r: 0.17,
      order: 'doric',
      beam: 0.42,
      rise: 0.75,
      roofColor: '57565a',
      rail: 1
    },
    {
      t: 'colonnade',
      mass: 3,
      edges: [1,3],
      y: 0,
      h: 2.75,
      depth: 2.8,
      inset: 0.3,
      bay: 2.6,
      r: 0.17,
      order: 'doric',
      beam: 0.42,
      rise: 0.75,
      roofColor: '57565a',
      rail: 1
    },
    {
      t: 'portico',
      mass: 3,
      edge: 0,
      x: 8.1,
      y: 0.02,
      w: 4.6,
      depth: 4.35,
      h: 3.4,
      cols: 4,
      r: 0.19,
      order: 'doric',
      ped: 1.15,
      back: 0,
      steps: 0,
      tympanum: 'a9a8a2',
      roofColor: '57565a'
    },
    { t: 'boxes', slot: 'wall2', color: '8b4a3a', at: [[-2.5,0,-12.9,0.5,2.2,4.2],[2.6,0,-12.9,0.5,2.2,4.2]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc9bc',
      at: [[0.05,0,-11.1,4.6,2.2,0.52],[0.05,0,-11.6,4.6,1.9200000000000002,0.52],[0.05,0,-12.1,4.6,1.6400000000000001,0.52],[0.05,0,-12.6,4.6,1.36,0.52],[0.05,0,-13.1,4.6,1.08,0.52],[0.05,0,-13.6,4.6,0.8,0.52],[0.05,0,-14.1,4.6,0.52,0.52],[0.05,0,-14.6,4.6,0.24,0.52]]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 2.5, lights: [2,2], surround: 'flat' },
    { t: 'bay', mass: 0, edge: 0, x: 3, w: 4.3, depth: 1.05, h: 6.45, floors: 2 },
    { t: 'bay', mass: 0, edge: 0, x: 13.3, w: 4.3, depth: 1.05, h: 6.45, floors: 2 },
    { t: 'gable', mass: 0, edge: 0, x: 3, w: 5.4, h: 0.12, rise: 2.9, out: 1.2, color: 'a9a8a2', over: 0.5 },
    { t: 'gable', mass: 0, edge: 0, x: 13.3, w: 5.4, h: 0.12, rise: 2.9, out: 1.2, color: 'a9a8a2', over: 0.5 },
    { t: 'dormers', mass: 0, edge: 0, n: 1, w: 4, h: 1.7, in: 1.6, rise: 2, color: 'a9a8a2', over: 0.45 },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f1efe8', at: [[-0.15,11.2,-5.6,3.7,0.75,0.1]] },
    { t: 'relief', mass: 0, edge: 1, x: 7.35, y: 7.05, w: 4.6, h: 2, d: 0.1, color: 'f1efe8' },
    { t: 'relief', mass: 0, edge: 1, x: 6.3, y: 7.45, w: 1.3, h: 1.35, d: 0.16, slot: 'glass', color: '46525b' },
    { t: 'relief', mass: 0, edge: 1, x: 8.4, y: 7.45, w: 1.3, h: 1.35, d: 0.16, slot: 'glass', color: '46525b' },
    { t: 'relief', mass: 0, edge: 3, x: 7.35, y: 7.05, w: 4.6, h: 2, d: 0.1, color: 'f1efe8' },
    { t: 'relief', mass: 0, edge: 3, x: 6.3, y: 7.45, w: 1.3, h: 1.35, d: 0.16, slot: 'glass', color: '46525b' },
    { t: 'relief', mass: 0, edge: 3, x: 8.4, y: 7.45, w: 1.3, h: 1.35, d: 0.16, slot: 'glass', color: '46525b' },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'f1efe8',
      at: [[-8.9,8.7,-5,1.1,0.3,0.22],[-8.9,8.7,-2,1.1,0.3,0.22],[-8.9,8.7,4,1.1,0.3,0.22],[-8.9,8.7,7,1.1,0.3,0.22],[8.6,8.7,-5,1.1,0.3,0.22],[8.6,8.7,-2,1.1,0.3,0.22],[8.6,8.7,4,1.1,0.3,0.22],[8.6,8.7,7,1.1,0.3,0.22]]
    },
    { t: 'chimneys', at: [[-3.6,1.6,16.4,1.5,1],[3.6,1.9,16.2,1.4,1]], color: '9a4c38' }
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
