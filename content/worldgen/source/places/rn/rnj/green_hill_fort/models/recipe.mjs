// Green Hill Fort: Three weathered concrete gun pits on a hilltop, each with angled walls with recesses, a round stepped platform and an old rusty gun with its shield.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'green_hill_fort',
  title: 'Green Hill Fort',
  anchor: [142.2112654,-10.5838158],
  heading: 132,
  description: 'Three weathered concrete gun pits on a hilltop, each with angled walls with recesses, a round stepped platform and an old rusty gun with its shield.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.7,
    z: -9.9,
    step: 6,
    nx: 10,
    h: [-4,-3.4,-2.5,-1.6,-0.9,-0.7,-1,-1.3,-1.5,-2,-2.9,-2.2,-1.4,-0.4,0,-0.3,-0.6,-0.8,-1,-1.4,-2,-1.1,-0.3,0,0,0,-0.2,-0.5,-0.8,-1,-1.3,-0.4,0,0,0,0,0,-0.4,-0.7,-1,-0.8,-0.5,-0.2,0,0,-0.1,-0.3,-0.5,-0.8,-1]
  }
};

const design = {
  tone: { wall: 'bdb7a8', base: '8f897c', trim: 'c9c3b4', roof: '8a857a' },
  mat: { wall: 'concrete_plain', base: 'concrete_plain', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-18,5.6],[-20.8,3],[-21.2,-2],[-18.6,-5.4],[-11.4,-5.4],[-8.8,-2],[-9.2,3],[-12,5.6]],
      thick: 0.9,
      h: 2.1,
      color: 'bdb7a8'
    },
    {
      t: 'boxes',
      color: '6d675c',
      at: [[-19.55,0.55,-4,1.1,1,0.2,37],[-10.45,0.55,-4,1.1,1,0.2,-37],[-20.6,0.55,0.6,0.2,1,1.1,4],[-9.4,0.55,0.6,0.2,1,1.1,-4],[-15,0.3,-4.9,1.4,1.4,0.2,0]]
    },
    {
      t: 'turned',
      at: [-15,-1],
      color: 'a8a294',
      layers: [[0,3.2],[0.3,3.2],[0.3,2.8],[0.6,2.8],[0.6,2.4],[0.9,2.4],[0.9,0.1]]
    },
    { t: 'turned', at: [-15,-1], color: '6a4635', layers: [[0.9,0.8],[1.5,0.55],[1.9,0.75],[2,0.1]] },
    { t: 'box', at: [-15,1.6,-0.55], size: [2.5,1.55,0.16], color: '59392c' },
    { t: 'box', at: [-16.2,1.6,-1], size: [0.14,1.3,1], color: '59392c' },
    { t: 'box', at: [-13.8,1.6,-1], size: [0.14,1.3,1], color: '59392c' },
    { t: 'rods', color: '4a2f26', lines: [[[-15,2.2,-2.4],[-15,2.35,0.4],0.28],[[-15,2.35,0.3],[-15,2.6,3.1],0.17]] },
    {
      t: 'wall',
      path: [[-3,5.6],[-5.8,3],[-6.2,-2],[-3.6,-5.4],[3.6,-5.4],[6.2,-2],[5.8,3],[3,5.6]],
      thick: 0.9,
      h: 2.1,
      color: 'bdb7a8'
    },
    {
      t: 'boxes',
      color: '6d675c',
      at: [[-4.55,0.55,-4,1.1,1,0.2,37],[4.55,0.55,-4,1.1,1,0.2,-37],[-5.6,0.55,0.6,0.2,1,1.1,4],[5.6,0.55,0.6,0.2,1,1.1,-4],[0,0.3,-4.9,1.4,1.4,0.2,0]]
    },
    {
      t: 'turned',
      at: [0,-1],
      color: 'a8a294',
      layers: [[0,3.2],[0.3,3.2],[0.3,2.8],[0.6,2.8],[0.6,2.4],[0.9,2.4],[0.9,0.1]]
    },
    { t: 'turned', at: [0,-1], color: '6a4635', layers: [[0.9,0.8],[1.5,0.55],[1.9,0.75],[2,0.1]] },
    { t: 'box', at: [0,1.6,-0.55], size: [2.5,1.55,0.16], color: '59392c' },
    { t: 'box', at: [-1.2,1.6,-1], size: [0.14,1.3,1], color: '59392c' },
    { t: 'box', at: [1.2,1.6,-1], size: [0.14,1.3,1], color: '59392c' },
    { t: 'rods', color: '4a2f26', lines: [[[0,2.2,-2.4],[0,2.35,0.4],0.28],[[0,2.35,0.3],[0,2.6,3.1],0.17]] },
    {
      t: 'wall',
      path: [[12,5.6],[9.2,3],[8.8,-2],[11.4,-5.4],[18.6,-5.4],[21.2,-2],[20.8,3],[18,5.6]],
      thick: 0.9,
      h: 2.1,
      color: 'bdb7a8'
    },
    {
      t: 'boxes',
      color: '6d675c',
      at: [[10.45,0.55,-4,1.1,1,0.2,37],[19.55,0.55,-4,1.1,1,0.2,-37],[9.4,0.55,0.6,0.2,1,1.1,4],[20.6,0.55,0.6,0.2,1,1.1,-4],[15,0.3,-4.9,1.4,1.4,0.2,0]]
    },
    {
      t: 'turned',
      at: [15,-1],
      color: 'a8a294',
      layers: [[0,3.2],[0.3,3.2],[0.3,2.8],[0.6,2.8],[0.6,2.4],[0.9,2.4],[0.9,0.1]]
    },
    { t: 'turned', at: [15,-1], color: '6a4635', layers: [[0.9,0.8],[1.5,0.55],[1.9,0.75],[2,0.1]] },
    { t: 'box', at: [15,1.6,-0.55], size: [2.5,1.55,0.16], color: '59392c' },
    { t: 'box', at: [13.8,1.6,-1], size: [0.14,1.3,1], color: '59392c' },
    { t: 'box', at: [16.2,1.6,-1], size: [0.14,1.3,1], color: '59392c' },
    { t: 'rods', color: '4a2f26', lines: [[[15,2.2,-2.4],[15,2.35,0.4],0.28],[[15,2.35,0.3],[15,2.6,3.1],0.17]] }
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
