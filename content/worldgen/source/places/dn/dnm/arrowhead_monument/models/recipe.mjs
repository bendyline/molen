// Arrowhead Monument: Giant white stone arrowhead with a bronze plaque on a tapered pillar of river cobbles at Old Fort.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arrowhead_monument',
  title: 'Arrowhead Monument',
  anchor: [-82.18146684,35.62901797],
  heading: 0,
  description: 'Giant white stone arrowhead with a bronze plaque on a tapered pillar of river cobbles at Old Fort.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8d7a66', trim: 'b8b0a0', base: '8d7a66', roof: 'c9c6bc', metal: '8a6a3a' },
  mat: { wall: 'stone_drywall', roof: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'turned', at: [0,0], n: 20, slot: 'wall', layers: [[0,1.55],[0.4,1.5],[4.2,1.15]] },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'trim',
      color: 'b4ab98',
      layers: [[4.2,1.42],[4.75,1.42],[4.85,1.1],[5.25,0.5]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c9c6bc',
      faces: [
        [[-0.369,5.2,0.34],[-0.82,5.9,0.34],[-1.066,6.8,0.34],[-0.9429999999999998,7.8,0.34],[-0.574,8.8,0.34],[0,9.8,0.34],[0.574,8.8,0.34],[0.9429999999999998,7.8,0.34],[1.066,6.8,0.34],[0.82,5.9,0.34],[0.369,5.2,0.34]],
        [[-0.369,5.2,-0.34],[-0.82,5.9,-0.34],[-1.066,6.8,-0.34],[-0.9429999999999998,7.8,-0.34],[-0.574,8.8,-0.34],[0,9.8,-0.34],[0.574,8.8,-0.34],[0.9429999999999998,7.8,-0.34],[1.066,6.8,-0.34],[0.82,5.9,-0.34],[0.369,5.2,-0.34]],
        [[-0.369,5.2,0.34],[-0.82,5.9,0.34],[-0.82,5.9,-0.34],[-0.369,5.2,-0.34]],
        [[-0.82,5.9,0.34],[-1.066,6.8,0.34],[-1.066,6.8,-0.34],[-0.82,5.9,-0.34]],
        [[-1.066,6.8,0.34],[-0.9429999999999998,7.8,0.34],[-0.9429999999999998,7.8,-0.34],[-1.066,6.8,-0.34]],
        [[-0.9429999999999998,7.8,0.34],[-0.574,8.8,0.34],[-0.574,8.8,-0.34],[-0.9429999999999998,7.8,-0.34]],
        [[-0.574,8.8,0.34],[0,9.8,0.34],[0,9.8,-0.34],[-0.574,8.8,-0.34]],
        [[0,9.8,0.34],[0.574,8.8,0.34],[0.574,8.8,-0.34],[0,9.8,-0.34]],
        [[0.574,8.8,0.34],[0.9429999999999998,7.8,0.34],[0.9429999999999998,7.8,-0.34],[0.574,8.8,-0.34]],
        [[0.9429999999999998,7.8,0.34],[1.066,6.8,0.34],[1.066,6.8,-0.34],[0.9429999999999998,7.8,-0.34]],
        [[1.066,6.8,0.34],[0.82,5.9,0.34],[0.82,5.9,-0.34],[1.066,6.8,-0.34]],
        [[0.82,5.9,0.34],[0.369,5.2,0.34],[0.369,5.2,-0.34],[0.82,5.9,-0.34]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '8a6a3a', at: [[0,6.3,0.48,1,1.05,0.14]] },
    { t: 'boxes', slot: 'trim', color: '6a5030', at: [[0,7.35,0.48,1.15,0.16,0.18]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'b89a66', at: [[0,6.5,0.57,0.7,0.65,0.06]], near: 2 }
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
