// Redridge Steel Dam: Redridge: a low-gorge steel dam, its sloping rust-brown face toward the old lake scalloped by upright plates with two rows of openings, and dark steel struts behind. The crest is lengthened past the mapped outline and heights are estimated; the published terrain shows little of the gorge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'redridge_steel_dam',
  title: 'Redridge Steel Dam',
  anchor: [-88.7638889,47.1488889],
  heading: -12,
  description: 'Redridge: a low-gorge steel dam, its sloping rust-brown face toward the old lake scalloped by upright plates with two rows of openings, and dark steel struts behind. The crest is lengthened past the mapped outline and heights are estimated; the published terrain shows little of the gorge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -94.3,
    z: -39.8,
    step: 6,
    nx: 26,
    h: [4.1,3.4,2.3,-2.2,-2.6,-3.2,-3.8,-4.5,-5.4,-6.3,-7.2,-8.1,-8.4,-8.5,-7.9,-7,-5.9,-4.6,-3.4,-2.4,-1.4,-0.5,0.3,1.2,3.1,3.5,4.1,3.5,1.3,-2.2,-2.7,-3.3,-3.9,-4.6,-5.5,-6.4,-7.4,-8.2,-8.4,-8.6,-7.8,-6.9,-5.7,-4.5,-3.3,-2.2,-1.3,-0.4,0.4,1.3,3.5,3.9,3.8,3.4,2,1.2,0.6,-0.1,-4,-4.8,-5.7,-6.6,-7.5,-8.2,-8.4,-8.6,-7.7,-6.8,-5.6,-4.3,-3.2,-2.1,-1.1,-0.3,0.5,1.4,3.9,4.2,3.4,2.9,1.9,1.1,0.4,-0.2,-0.7,-0.8,-1,-1,-1,-1.1,-1.2,-8.4,-7.6,-6.7,-5.4,-4.1,-3,-2,-1,-0.2,0.7,1.5,4,4.3,2.9,2.4,1.7,1,0.4,-0.2,-0.6,-0.8,-0.9,-0.7,-0.6,-0.6,-0.6,-0.6,-0.7,-0.7,-0.6,-0.5,-0.1,0.4,-0.9,-0.1,0.8,1.7,4.1,4.4,2.3,1.9,1.3,0.7,0.2,-0.3,-0.6,-0.7,-0.8,-0.7,-0.6,-0.6,-0.6,-0.5,-0.5,-0.3,-0.2,0,0.3,0.7,1.4,2.1,2.7,3.5,4.1,4.4,1.8,1.4,0.9,0.5,0.1,-0.4,-0.5,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.5,-0.5,-0.2,-0.1,0.3,0.6,1.1,1.6,2.2,2.8,3.5,4,4.4,1.5,1.1,0.7,0.3,0,-0.3,-0.5,-0.7,-0.7,-0.6,-0.7,-0.7,-0.6,-0.6,-0.4,-0.1,0.1,0.5,0.9,1.3,1.8,2.3,2.9,3.4,3.8,4.2,1.3,0.9,0.5,0.2,-0.1,-0.3,-0.5,-0.6,-0.6,-0.6,-0.7,-0.8,-0.7,-0.6,-0.4,0,0.3,0.8,1.2,1.5,1.9,2.3,2.8,3.2,3.7,4,1.1,0.7,0.3,0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.7,-0.7,-0.3,0.1,0.5,1,1.5,1.8,2.1,2.5,2.8,3.2,3.5,3.8]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-87.7,-29.9],[-60.9,-26.2],[16.5,-14.9],[47.4,-11.4]],
      down: [-44.5,113.2],
      y: 8,
      h: 22,
      walk: 1.4,
      batter: 0.85,
      color: '6d5246',
      road: '4f4038',
      block: 4,
      parapet: { h: 0.9, t: 0.2, color: '3a302b' },
      ribs: { every: 4.6, t: 2.3, out: 0.8, color: '80675a', from: 0.3 },
      ports: [
        { at: 64, n: 8, gap: 3.1, w: 2.1, h: 1.6, dd: 12.5, color: '15110f' },
        { at: 64, n: 4, gap: 3.4, w: 1.6, h: 1.6, dd: 2.4, color: '2c2420' }
      ]
    },
    {
      t: 'dam',
      type: 'wall',
      path: [[-87.4,-31.3],[-60.6,-27.6],[16.7,-16.3],[47.7,-12.8]],
      down: [5.4,-121.5],
      y: 7.4,
      h: 22,
      walk: 0.5,
      batter: 0.04,
      color: '2b231f',
      road: '3a302b',
      parapet: false,
      block: 6,
      ribs: { every: 6, t: 0.5, out: 3.4, color: '55433a', from: 0.5 }
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
