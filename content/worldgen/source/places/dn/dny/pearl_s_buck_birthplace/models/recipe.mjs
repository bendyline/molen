// Pearl S. Buck Birthplace: The Stulting House near Hillsboro, birthplace of Pearl S. Buck: a square white two-storey house with a low shingled hip roof topped by a flat railed deck, two brick chimneys, a two-tier columned porch in the middle of the front and a bay window beside it. A log barn stands behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pearl_s_buck_birthplace',
  title: 'Pearl S. Buck Birthplace',
  anchor: [-80.2038874,38.1417831],
  heading: 0.641306,
  description: 'The Stulting House near Hillsboro, birthplace of Pearl S. Buck: a square white two-storey house with a low shingled hip roof topped by a flat railed deck, two brick chimneys, a two-tier columned porch in the middle of the front and a bay window beside it. A log barn stands behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-6.89,-5.88],[-6.68,6.01],[6.89,5.88],[6.87,-5.86]] },
    { ring: [[-0.2,-38.39],[-9.31,-38.75],[-9.65,-19.07],[-0.91,-19]] }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: {
    wall: 'f1f0ea',
    wall2: '6f5a48',
    trim: 'fbfaf5',
    roof: '4e4a46',
    roof2: '857c6e',
    base: '9c9385',
    glass: '37444b',
    door: '3f5a4a'
  },
  mat: {
    wall: 'wood_vertical',
    wall2: 'wood_log',
    trim: 'wood_painted_lap',
    roof: 'shingle_cedar',
    roof2: 'shingle_cedar',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: [3.7,3.4],
      face: { style: 'georgian', bay: 2.55, w: 1, h: 0.6, lights: [2,3], surround: 'flat', trim: 'fbfaf5', frame: 'fbfaf5' },
      base: { h: 0.7, out: 0.06, color: '6f5a4a' },
      cornice: 'eaves',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 22, over: 0.55, top: 8.75, color: '4e4a46' }
    },
    {
      of: 'plan:1',
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.7, slot: 'roof2', color: '857c6e', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      w: 4.4,
      depth: 2.2,
      y: 0.7,
      h: 6.3,
      n: 4,
      r: 0.14,
      order: 'square',
      ped: 0,
      rail: 0.9,
      steps: 4
    },
    { t: 'balcony', mass: 0, edge: 1, w: 4.2, depth: 2, y: 3.8, color: 'fbfaf5', rail: 'fbfaf5' },
    { t: 'door', mass: 0, edge: 1, y: 0.7, w: 1.3, h: 2.5, lights: [2,3] },
    { t: 'door', mass: 0, edge: 1, y: 3.9, w: 1.1, h: 2.3, lights: [2,3] },
    {
      t: 'bay',
      mass: 0,
      edge: 1,
      x: 11.1,
      w: 2.8,
      depth: 1,
      y: 0.7,
      h: 2.8,
      shape: 'cant',
      floors: 1,
      face: { style: 'georgian', bay: 0.9, w: 0.6, h: 0.62, frame: 'fbfaf5' },
      roof: { type: 'hip', pitch: 25, over: 0.2, color: '8a8c8a' }
    },
    { t: 'ivy', mass: 0, edge: 1, x: 5, w: 1.6, h: 3.4, y: 0.8, thick: 0.25, seed: 3, color: '4a6a34' },
    {
      t: 'rods',
      near: 1,
      color: 'fbfaf5',
      lines: [
        [[-2.6,9.5,-2.4],[2.6,9.5,-2.4],0.07],
        [[-2.6,8.9,-2.4],[2.6,8.9,-2.4],0.05],
        [[-2.6,8.75,-2.4],[-2.6,9.5,-2.4],0.11],
        [[-2.022222222222222,8.75,-2.4],[-2.022222222222222,9.5,-2.4],0.035],
        [[-1.4444444444444446,8.75,-2.4],[-1.4444444444444446,9.5,-2.4],0.035],
        [[-0.8666666666666667,8.75,-2.4],[-0.8666666666666667,9.5,-2.4],0.035],
        [[-0.2888888888888892,8.75,-2.4],[-0.2888888888888892,9.5,-2.4],0.035],
        [[0.2888888888888892,8.75,-2.4],[0.2888888888888892,9.5,-2.4],0.035],
        [[0.8666666666666667,8.75,-2.4],[0.8666666666666667,9.5,-2.4],0.035],
        [[1.4444444444444442,8.75,-2.4],[1.4444444444444442,9.5,-2.4],0.035],
        [[2.0222222222222217,8.75,-2.4],[2.0222222222222217,9.5,-2.4],0.035],
        [[2.6,9.5,-2.4],[2.6,9.5,2.4],0.07],
        [[2.6,8.9,-2.4],[2.6,8.9,2.4],0.05],
        [[2.6,8.75,-2.4],[2.6,9.5,-2.4],0.11],
        [[2.6,8.75,-1.8666666666666667],[2.6,9.5,-1.8666666666666667],0.035],
        [[2.6,8.75,-1.3333333333333333],[2.6,9.5,-1.3333333333333333],0.035],
        [[2.6,8.75,-0.8],[2.6,9.5,-0.8],0.035],
        [[2.6,8.75,-0.2666666666666666],[2.6,9.5,-0.2666666666666666],0.035],
        [[2.6,8.75,0.2666666666666666],[2.6,9.5,0.2666666666666666],0.035],
        [[2.6,8.75,0.7999999999999998],[2.6,9.5,0.7999999999999998],0.035],
        [[2.6,8.75,1.3333333333333335],[2.6,9.5,1.3333333333333335],0.035],
        [[2.6,8.75,1.8666666666666667],[2.6,9.5,1.8666666666666667],0.035],
        [[2.6,9.5,2.4],[-2.6,9.5,2.4],0.07],
        [[2.6,8.9,2.4],[-2.6,8.9,2.4],0.05],
        [[2.6,8.75,2.4],[2.6,9.5,2.4],0.11],
        [[2.022222222222222,8.75,2.4],[2.022222222222222,9.5,2.4],0.035],
        [[1.4444444444444446,8.75,2.4],[1.4444444444444446,9.5,2.4],0.035],
        [[0.8666666666666667,8.75,2.4],[0.8666666666666667,9.5,2.4],0.035],
        [[0.2888888888888892,8.75,2.4],[0.2888888888888892,9.5,2.4],0.035],
        [[-0.2888888888888892,8.75,2.4],[-0.2888888888888892,9.5,2.4],0.035],
        [[-0.8666666666666667,8.75,2.4],[-0.8666666666666667,9.5,2.4],0.035],
        [[-1.4444444444444442,8.75,2.4],[-1.4444444444444442,9.5,2.4],0.035],
        [[-2.0222222222222217,8.75,2.4],[-2.0222222222222217,9.5,2.4],0.035],
        [[-2.6,9.5,2.4],[-2.6,9.5,-2.4],0.07],
        [[-2.6,8.9,2.4],[-2.6,8.9,-2.4],0.05],
        [[-2.6,8.75,2.4],[-2.6,9.5,2.4],0.11],
        [[-2.6,8.75,1.8666666666666667],[-2.6,9.5,1.8666666666666667],0.035],
        [[-2.6,8.75,1.3333333333333333],[-2.6,9.5,1.3333333333333333],0.035],
        [[-2.6,8.75,0.8],[-2.6,9.5,0.8],0.035],
        [[-2.6,8.75,0.2666666666666666],[-2.6,9.5,0.2666666666666666],0.035],
        [[-2.6,8.75,-0.2666666666666666],[-2.6,9.5,-0.2666666666666666],0.035],
        [[-2.6,8.75,-0.7999999999999998],[-2.6,9.5,-0.7999999999999998],0.035],
        [[-2.6,8.75,-1.3333333333333335],[-2.6,9.5,-1.3333333333333335],0.035],
        [[-2.6,8.75,-1.8666666666666667],[-2.6,9.5,-1.8666666666666667],0.035]
      ]
    },
    { t: 'chimneys', slot: 'trim', color: '9a4c38', at: [[-4.6,-1.2,10.6,0.9,1.1],[4.6,-1.2,10.6,0.9,1.1]], pots: 0 },
    { t: 'relief', mass: 1, edge: 3, w: 3.4, y: 0.1, h: 2.7, d: 0.08, slot: 'glass', color: '2a231d' },
    { t: 'relief', mass: 1, edge: 3, x: 12.3, w: 1.7, y: 0.1, h: 2.6, d: 0.2, slot: 'wall2', color: '8a5f3e' }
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
