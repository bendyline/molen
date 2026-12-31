// The Camouflage Station: The Camouflage Station in Normal, Illinois: a Tudor Revival Route 66 filling station with white stucco, brown timbering, steep red gabled roofs and a drive-through on brick piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sprague_s_super_service',
  title: 'The Camouflage Station',
  anchor: [-88.98073847,40.51753144],
  heading: 0,
  description: 'The Camouflage Station in Normal, Illinois: a Tudor Revival Route 66 filling station with white stucco, brown timbering, steep red gabled roofs and a drive-through on brick piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e8e2d4', roof: '7a342c', trim: '4a2c22', base: 'b9ae9e', glass: '2c343a', door: '4a2c22' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-2.45,1.5,16.9,9.8,0] },
      h: 3.6,
      face: 'blank',
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 47, over: 0.45, gableColor: 'e8e2d4', maxGable: 14 }
    },
    {
      of: { rect: [1.2,-4,8,8.6,0] },
      y: 0.02,
      h: 3.6,
      face: 'blank',
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.45, gables: [2], gableColor: 'e8e2d4' }
    },
    {
      of: { rect: [8.4,1.5,4.8,9.4,0] },
      y: 0.02,
      h: 3.4,
      face: { style: 'modern', bay: 2.4, w: 1, h: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-7.8,-5.6,5.6,4.8,0] },
      y: 3.5,
      h: 1.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.4, gables: [2], gableColor: 'e8e2d4' }
    },
    {
      of: { rect: [0.6,7.5,4.5,2.4,0] },
      y: 0.02,
      h: 3,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 35, dir: 90, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'glass',
      color: '2c343a',
      at: [[2.9,0.9,-8.34,2.6,1.7,0.08,0],[-1.5,1,-8.34,1.1,1.5,0.08,0],[-5.2,0.9,-3.44,3,1.7,0.08,0],[-9.2,0.9,-3.44,2,1.7,0.08,0]]
    },
    { t: 'boxes', slot: 'door', color: '4a2c22', at: [[0.3,0,-8.35,1,2.4,0.1,0],[-7.3,0,-3.45,1,2.4,0.1,0]] },
    { t: 'boxes', slot: 'wall2', color: '743c30', at: [[-10.3,0,-7.7,0.8,3.55,0.8,0],[-5.3,0,-7.7,0.8,3.55,0.8,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a2c22',
      at: [[1.2,3.45,-8.36,8,0.28,0.12,0],[1.2,5.9,-8.36,4.4,0.18,0.12,0],[-1.2,3.7,-8.36,0.2,1.9,0.12,0],[3.6,3.7,-8.36,0.2,1.9,0.12,0],[1.2,6.05,-8.36,0.2,2.5,0.12,0],[-2.3,3.7,-8.36,0.18,0.55,0.12,0],[4.7,3.7,-8.36,0.18,0.55,0.12,0]]
    },
    { t: 'boxes', slot: 'glass', color: '2c343a', at: [[0.45,4.2,-8.34,1,1.4,0.09,0],[1.95,4.2,-8.34,1,1.4,0.09,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a2c22',
      at: [[-7.8,3.45,-8.06,5.7,0.3,0.12,0],[-7.8,5.1,-8.06,5.4,0.16,0.12,0],[-9.3,3.7,-8.06,0.18,2.4,0.12,0],[-6.3,3.7,-8.06,0.18,2.4,0.12,0],[-7.8,5.2,-8.06,0.18,2.6,0.12,0]]
    },
    { t: 'boxes', slot: 'glass', color: '2c343a', at: [[-7.8,3.85,-8.04,1.5,1.1,0.09,0]] },
    {
      t: 'dormers',
      mass: 0,
      edges: [0],
      n: 1,
      w: 2.6,
      h: 2,
      in: 0.4,
      roof: 'gable',
      face: { style: 'modern', bay: 1.1, w: 0.8, h: 0.7 }
    },
    { t: 'chimneys', at: [[-4,2.5,9.5,0.9,0.7,0]] }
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
