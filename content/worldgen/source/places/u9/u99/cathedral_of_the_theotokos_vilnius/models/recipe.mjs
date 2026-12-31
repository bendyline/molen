// Cathedral of the Theotokos, Vilnius: The Orthodox Cathedral of the Theotokos in Vilnius: a white church with red metal roofs, a broad octagonal drum with round-headed windows under a steep red cone, four slim round corner turrets with red caps, and apses with brick strips.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_the_theotokos_vilnius',
  title: 'Cathedral of the Theotokos, Vilnius',
  anchor: [25.29236205,54.68110872],
  heading: 67.38013505,
  description: 'The Orthodox Cathedral of the Theotokos in Vilnius: a white church with red metal roofs, a broad octagonal drum with round-headed windows under a steep red cone, four slim round corner turrets with red caps, and apses with brick strips.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.9,
    z: -26.9,
    step: 6,
    nx: 10,
    h: [-1.7,-1.7,-1.7,-1.7,-1.6,-1.6,-1.6,-1.7,-1.7,-1.7,-1.4,-1.3,-1.3,-1.3,-1.3,-1.2,-1.2,-1.3,-1.3,-1.3,-1,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.7,-0.6,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,-0.1,0,0,0.1,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0.3,0.4,0.5,0.6,0.6,0.6,0.7,0.7,0.7,0.6,0.7,0.7,0.8,0.9,1,1,1,1,1.1,0.9,1,1.1,1.1,1.2,1.3,1.4,1.4,1.4,1.4,1.3,1.3,1.4,1.5,1.6,1.7,1.7,1.8,1.8,1.8,1.6,1.7,1.8,1.9,2,2.1,2.1,2.1,2.2,2.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ece9e1', trim: 'f4f1ea', roof: '9a3e34', base: 'bd7c66', glass: '303a46', door: '4a2c20' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'brick' },
  masses: [
    {
      of: { rect: [0,7,34.4,28.4,0] },
      h: 14,
      floors: [7,7],
      face: { style: 'arched', bay: 4.6, w: 1.4, h: 0.55, surround: 'arch', trim: 'ece9e1' },
      base: { h: 2, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'ece9e1',
      roof: { type: 'hip', pitch: 17 }
    },
    {
      of: { rect: [0,4.2,13,34.4,0] },
      y: 14,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.6, surround: 'arch', trim: 'ece9e1' },
      cornice: 'corbel',
      corniceColor: 'ece9e1',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.4, gableColor: 'ece9e1', verge: 'coped' }
    },
    {
      of: { rect: [0,3,35,12.6,0] },
      y: 14,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.6, surround: 'arch', trim: 'ece9e1' },
      cornice: 'corbel',
      corniceColor: 'ece9e1',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.4, gableColor: 'ece9e1', verge: 'coped' }
    },
    {
      of: { rect: [0,-10.6,31,7,0] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.66, surround: 'arch', trim: 'ece9e1' },
      cornice: 'corbel',
      corniceColor: 'ece9e1',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { apse: [0,-13.8,8.6,-90,6] },
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.1, h: 0.6, surround: 'arch', trim: 'ece9e1' },
      pilasters: { bay: 1.9, w: 0.5, d: 0.2 },
      cornice: 'corbel',
      corniceColor: 'ece9e1',
      roof: { type: 'pyramid', rise: 3.4 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-0.6,3],
      y: 19,
      r: 6.4,
      n: 8,
      drum: 9,
      wins: 16,
      shape: 'pyramid',
      rise: 8.4,
      dome: '9a3e34',
      roofSlot: 'wall',
      color: 'ece9e1',
      finial: 'cross',
      finialH: 2.6
    },
    {
      t: 'tower',
      at: [-17.4,-8],
      r: 2.2,
      n: 'round',
      h: 24.5,
      stages: [2.2,1,1],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'round' },
      top: 'cone',
      topH: 5,
      topColor: '9a3e34',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [-17.6,21.6],
      r: 2.2,
      n: 'round',
      h: 24.5,
      stages: [2.2,1,1],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'round' },
      top: 'cone',
      topH: 5,
      topColor: '9a3e34',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [18,21.6],
      r: 2.2,
      n: 'round',
      h: 24.5,
      stages: [2.2,1,1],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'round' },
      top: 'cone',
      topH: 5,
      topColor: '9a3e34',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [17.8,-8.4],
      r: 2.2,
      n: 'round',
      h: 24.5,
      stages: [2.2,1,1],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'round' },
      top: 'cone',
      topH: 5,
      topColor: '9a3e34',
      finial: 'cross'
    },
    { t: 'portal', mass: 0, edge: 0, w: 6, h: 6.4, d: 1, rise: 2, doorW: 2.8, doorH: 4.8, roofColor: '9a3e34' },
    { t: 'box', at: [-13,2,-14.2], size: [1.3,6.4,0.16], color: 'bd7c66' },
    { t: 'box', at: [-9,2,-14.2], size: [1.3,6.4,0.16], color: 'bd7c66' },
    { t: 'box', at: [9,2,-14.2], size: [1.3,6.4,0.16], color: 'bd7c66' },
    { t: 'box', at: [13,2,-14.2], size: [1.3,6.4,0.16], color: 'bd7c66' }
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
