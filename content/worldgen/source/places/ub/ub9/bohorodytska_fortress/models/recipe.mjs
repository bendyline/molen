// Bohorodytska Fortress: Bohorodytska Fortress where the Samara meets the Dnipro: the eroded, grass-covered banks of an earthwork fort.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bohorodytska_fortress',
  title: 'Bohorodytska Fortress',
  anchor: [35.16113907,48.49921991],
  heading: -24,
  description: 'Bohorodytska Fortress where the Samara meets the Dnipro: the eroded, grass-covered banks of an earthwork fort.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -76.4,
    z: -56.6,
    step: 7,
    nx: 24,
    h: [-1.3,-1.4,-1.2,-0.7,-0.5,-1,-1.4,-1.4,-1.4,-1.4,-1.2,-0.9,-0.8,-0.6,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-1.1,-0.9,-0.8,-0.5,-0.5,-0.8,-1.1,-1.3,-1.4,-1.4,-1,-0.5,-0.4,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.7,-0.4,-0.5,-0.4,-0.4,-0.5,-1.1,-1.4,-1.4,-1.3,-0.8,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.4,-0.4,-0.4,-0.4,-0.6,-0.9,-1.2,-1.4,-1.3,-1,-0.6,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.2,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.7,-0.9,-1.2,-1.3,-0.7,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,0.1,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.7,-0.7,-0.6,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,0.2,-0.4,-0.4,-0.4,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,0.4,0.1,-0.1,-0.1,0.2,0.1,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.2,0.1,0,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,0.6,0.6,0.4,0.4,0.6,0.2,-0.4,-0.1,0.1,-0.2,-0.4,0,0.2,0.3,0.6,0.5,0.3,0,-0.2,-0.4,-0.4,-0.4,-0.4,-0.4,0.6,0.6,0.6,0.6,0.6,0.4,0.1,0.4,0.6,0.4,0.2,0.4,0.6,0.6,0.6,0.6,0.6,0.6,0.3,0.1,-0.2,-0.4,-0.4,-0.4,0.8,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.8,0.8,0.7,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0,-0.4,-0.4,-0.4,0.9,0.6,0.6,0.6,0.6,0.7,0.9,1,1.2,1.3,1.1,0.9,0.7,0.6,0.6,0.6,0.6,0.6,0.6,0.4,-0.1,-0.5,-0.4,-0.6,0.8,0.6,0.6,0.8,0.9,1.1,1.4,1.7,2,1.8,1.6,1.4,1.2,0.8,0.6,0.6,0.6,0.6,0.6,0.2,-0.4,-0.7,-0.7,-0.9,0.6,0.6,0.7,1.2,1.5,1.4,1.7,2.2,2.6,2.4,2.1,1.7,1.4,0.9,0.6,0.6,0.6,0.6,0.5,-0.1,-0.6,-1.1,-1.2,-1.2,0.9,0.7,0.9,1.4,1.7,1.7,1.9,2.4,2.6,2.6,2.2,1.7,1.2,0.8,0.6,0.6,0.6,0.6,0.2,-0.3,-0.8,-1.3,-1.4,-1.4,1.4,1.2,1.3,1.6,2.1,2.3,2.3,2.6,2.6,2.5,2,1.5,1.1,0.6,0.6,0.6,0.6,0.5,0,-0.5,-1,-1.4,-1.4,-1.4,1.5,1.5,1.5,1.8,2.4,2.6,2.6,2.6,2.6,2.4,1.8,1.5,1.3,0.9,0.7,0.6,0.6,0.3,-0.3,-0.7,-1.2,-1.4,-1.4,-1.7]
  }
};

const design = {
  front: 0,
  tone: { wall: '77754a', roof2: '858252', trim: '858252', base: '6f7446' },
  mat: { wall: 'gravel', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'rampart',
      closed: false,
      path: [[2,-30],[-16,-28],[-34,-34],[-55,-38],[-52,-24],[-66,-8],[-62,14]],
      h: 3,
      batter: 6,
      walk: 0,
      slope: 7.5,
      parapet: { t: 2.4, h: 0.9 },
      color: '77754a',
      top: '858252'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[60,-2],[50,-16],[58,-28],[52,-44],[34,-34],[14,-31]],
      h: 3.4,
      batter: 6,
      walk: 0,
      slope: 7.5,
      parapet: { t: 2.4, h: 0.9 },
      color: '6c7044',
      top: '858252'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[8,33],[30,30],[46,38],[66,38],[56,22],[62,9]],
      h: 2.6,
      batter: 6,
      walk: 0,
      slope: 7.5,
      parapet: { t: 2.4, h: 0.9 },
      color: '7d774b',
      top: '858252'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[-52,28],[-44,42],[-26,30],[-8,34]],
      h: 2,
      batter: 6,
      walk: 0,
      slope: 7.5,
      parapet: { t: 2.4, h: 0.9 },
      color: '697046',
      top: '858252'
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
