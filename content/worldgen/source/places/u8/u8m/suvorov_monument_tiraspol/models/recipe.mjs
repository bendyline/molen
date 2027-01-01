// Suvorov Monument: Equestrian bronze of Suvorov in Tiraspol: a horse rearing high on its hind legs, the general raising one arm with his cloak flying, on a rough pale stone block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'suvorov_monument_tiraspol',
  title: 'Suvorov Monument',
  anchor: [29.6110343,46.8366808],
  heading: 0,
  description: 'Equestrian bronze of Suvorov in Tiraspol: a horse rearing high on its hind legs, the general raising one arm with his cloak flying, on a rough pale stone block.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: 'd2c7ae',
      faces: [
        [[-3.6,0,1.3],[-2.4,0,1.55],[-2.4,2.05,1.2],[-3.6,1.15,1]],
        [[-3.6,1.15,1],[-2.4,2.05,1.2],[-2.4,2.05,-1.2],[-3.6,1.15,-1]],
        [[-3.6,1.15,-1],[-2.4,2.05,-1.2],[-2.4,0,-1.55],[-3.6,0,-1.3]],
        [[-3.6,0,-1.3],[-2.4,0,-1.55],[-2.4,0,1.55],[-3.6,0,1.3]],
        [[-2.4,0,1.55],[0.2,0,1.6],[0.2,2.45,1.25],[-2.4,2.05,1.2]],
        [[-2.4,2.05,1.2],[0.2,2.45,1.25],[0.2,2.45,-1.25],[-2.4,2.05,-1.2]],
        [[-2.4,2.05,-1.2],[0.2,2.45,-1.25],[0.2,0,-1.6],[-2.4,0,-1.55]],
        [[-2.4,0,-1.55],[0.2,0,-1.6],[0.2,0,1.6],[-2.4,0,1.55]],
        [[0.2,0,1.6],[0.8,1,1.55],[0.8,2.62,1.3],[0.2,2.45,1.25]],
        [[0.2,2.45,1.25],[0.8,2.62,1.3],[0.8,2.62,-1.3],[0.2,2.45,-1.25]],
        [[0.2,2.45,-1.25],[0.8,2.62,-1.3],[0.8,1,-1.55],[0.2,0,-1.6]],
        [[0.2,0,-1.6],[0.8,1,-1.55],[0.8,1,1.55],[0.2,0,1.6]],
        [[0.8,1,1.55],[2.6,1.85,1.05],[2.6,2.75,0.95],[0.8,2.62,1.3]],
        [[0.8,2.62,1.3],[2.6,2.75,0.95],[2.6,2.75,-0.95],[0.8,2.62,-1.3]],
        [[0.8,2.62,-1.3],[2.6,2.75,-0.95],[2.6,1.85,-1.05],[0.8,1,-1.55]],
        [[0.8,1,-1.55],[2.6,1.85,-1.05],[2.6,1.85,1.05],[0.8,1,1.55]],
        [[-3.6,0,1.3],[-3.6,1.15,1],[-3.6,1.15,-1],[-3.6,0,-1.3]],
        [[2.6,1.85,-1.05],[2.6,2.75,-0.95],[2.6,2.75,0.95],[2.6,1.85,1.05]]
      ],
      near: 0
    },
    {
      t: 'prism',
      of: { ring: [[-1.6,1.35],[0.6,1.35],[0.6,-1.35],[-1.6,-1.35]] },
      y: 0,
      h: 1.4,
      color: 'bfb49c',
      slot: 'wall',
      inset: 0.12
    },
    { t: 'box', at: [-1.2,0.5,1.56], size: [1.8,0.7,0.14], color: '6a6458', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'statue',
      at: [0.5,0],
      y: 2.34,
      deg: -90,
      pedestal: [0,0],
      h: 6.2,
      kind: 'rider',
      gait: 'rear',
      color: '4a4333',
      wear: 'coat',
      cape: true,
      arms: ["reins",[[0.2,0.86,0.06],[0.2,0.99,0.13],[0.2,1.04,0.15]]]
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
