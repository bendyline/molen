// Blackness Castle: Ship-shaped artillery castle on the Forth: a long high curtain wall with a pointed north bow, the free-standing central tower with its round stair turret, the massive stern tower to the south and the slate-roofed barracks outside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blackness_castle',
  title: 'Blackness Castle',
  anchor: [-3.5161421,56.0060831],
  heading: 22,
  description: 'Ship-shaped artillery castle on the Forth: a long high curtain wall with a pointed north bow, the free-standing central tower with its round stair turret, the massive stern tower to the south and the slate-roofed barracks outside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.09,6.65],[6.52,3.76],[4.54,-3.37],[4.97,-4.08],[4.91,-5.13],[4.32,-6.16],[3.38,-6.68],[2.46,-6.31],[1.16,-5.06],[-7.49,-2.83]]
    },
    {
      ring: [[-15.39,13.69],[-11.76,31.13],[-9.88,30.91],[2.88,35.29],[9.38,30.87],[10.99,25.53],[-1.07,21.04],[-0.48,16.31],[-5.59,16.57],[-6.35,12.01]]
    }
  ],
  parts: [],
  ground: {
    x: -67.8,
    z: -46.7,
    step: 6,
    nx: 18,
    h: [9.5,9.5,9.5,9.5,9.5,7.9,3.1,-0.4,-2.9,-2.7,-2.5,-2.6,-2.9,-2.8,-2.7,-2.5,-2.3,-2.6,9.6,9.6,9.6,9.5,9.6,8.1,1.5,-2.6,-2.4,-2.2,-2,-2.2,-2.4,-2.4,-2.2,-2,-2,-2.2,9.7,9.7,9.7,9.6,9.6,9.7,4.4,-1.7,-2,-2,-2,-2,-2,-1.9,-1.6,-1.5,-1.7,-2,9.7,9.8,9.8,9.7,9.7,9.8,7,0.9,-2,-2,-2,-1.8,-1.5,-1.3,-1.1,-1,-1.6,-2.1,9.8,9.9,9.9,9.9,9.8,9.8,9.6,3.4,-1.9,-1.7,-1.4,-1.2,-1,-1,-1.3,-1.5,-1.9,-2.2,10,9.9,10,10,9.9,9.9,7.8,3.2,-0.7,-1.1,-0.9,-0.7,-0.5,-0.9,-1.7,-1.9,-2,-2.1,10.1,10,10.1,9.1,6.7,4.5,2.2,-0.2,-0.8,-0.6,-0.4,-0.2,0,-0.5,-1.4,-1.9,-2,-2,10.2,10.1,8.6,4,0.6,-1,-0.9,-0.9,-0.7,-0.2,0,0,0,-0.1,-1,-1.8,-1.9,-1.9,10.3,10.2,9.1,2.7,-1.5,-1.1,-0.9,-0.9,-0.6,-0.1,0,0,0,0.2,-0.3,-1.4,-1.8,-1.8,10.4,10.4,10.3,5.6,-0.3,-0.9,-0.9,-0.7,-0.3,0,0.1,0.3,0.6,0.8,0.6,-0.9,-1.6,-1.7,10.5,10.5,10.4,6.3,0.8,-0.9,-0.9,-0.7,-0.1,0.1,0.6,0.9,0.9,0.5,-0.1,-1,-1.5,-1.6,9.8,6.9,3.9,1,-1.4,-0.9,-0.8,-0.4,-0.1,0.1,0.4,0.3,-0.1,-0.7,-1.3,-1.4,-1.4,-1.5,2.5,-0.4,-3.3,-3.3,-2.5,-1.3,-0.7,-0.2,-0.3,-0.4,-0.5,-0.7,-1,-1.1,-1.2,-1.3,-1.3,-1.4,-3.3,-3.2,-3.1,-3,-2.7,-1.6,-0.6,-0.5,-0.8,-1,-0.9,-0.9,-1,-1,-1.1,-1.2,-1.2,-1.2,-3.1,-3,-2.9,-2.8,-2.8,-1.7,-0.3,-0.5,-1,-1,-0.9,-0.9,-0.9,-1,-1.1,-1.1,-1.1,-1.2,-2.9,-2.8,-2.7,-2.7,-2.6,-2,-0.7,-0.2,-0.7,-0.9,-0.9,-0.9,-0.9,-1,-1,-1,-1.1,-1.1,-2.7,-2.6,-2.6,-2.5,-2.4,-2.3,-1.1,-0.1,-0.6,-0.9,-0.9,-0.9,-0.9,-0.9,-1,-1,-1,-1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '978268', trim: 'b09c80', roof: '565b60', base: '7e6d58', glass: '2b2e31', door: '3f3026', wall2: 'a89a84' },
  mat: { wall: 'stone_drywall', wall2: 'stone_ashlar', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 18.5,
      floors: 5,
      face: { style: 'slits', bay: 4.6, w: 0.7 },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.2, gap: 0.9, h: 0.8 } }
    },
    {
      of: 'plan:1',
      h: 12.5,
      floors: 3,
      face: { style: 'slits', bay: 6, w: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 2, gap: 1, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [-48,35,30,10.5,-4] },
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1.1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3.6,-4.4],
      r: 2.3,
      n: 12,
      h: 22,
      stages: [1],
      faces: {  },
      belfry: { n: 1, w: 0.6, h: 0.3 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'wall',
      path: [[-15,15],[-13,-3],[-3,-17],[11,-33],[16,-41],[22.5,-40],[23,-33],[18,-18],[15,0],[13,16],[10.5,26]],
      thick: 3.2,
      h: [9,9,9,9.5,11,11,10,9,8.5,8.5,9],
      crenel: { w: 2.4, gap: 1.1, h: 0.8 }
    },
    {
      t: 'tower',
      at: [19,-37],
      w: 6.5,
      n: 6,
      h: 12,
      faces: {  },
      belfry: { n: 1, w: 0.7, h: 0.3 },
      top: 'crenel',
      y: 0.02
    },
    { t: 'chimneys', at: [[-58,35,11.5,1.2,0.8],[-48,34.4,11.5,1.2,0.8],[-37,33.6,11.5,1.2,0.8]], color: '8a7a66' },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.4, head: 'round' }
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
