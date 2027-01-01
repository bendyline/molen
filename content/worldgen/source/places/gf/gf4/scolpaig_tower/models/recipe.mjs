// Scolpaig Tower: Scolpaig Tower on its islet in North Uist: a small two-storey octagonal stone folly with pointed openings and battlements.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scolpaig_tower',
  title: 'Scolpaig Tower',
  anchor: [-7.4815029,57.646069],
  heading: 0,
  description: 'Scolpaig Tower on its islet in North Uist: a small two-storey octagonal stone folly with pointed openings and battlements.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-2.17,2.01],[-0.25,2.81],[1.83,2.01],[2.79,0.26],[2.15,-1.5],[0.39,-2.46],[-1.85,-1.82],[-2.64,-0.06]] }
  ],
  parts: []
};

const design = {
  bury: 1.5,
  tone: { wall: '8b877b', trim: 'a29d8f', roof: '6a675e', base: '77736a', glass: '14120f', door: '14120f' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: [3.4,3],
      face: {
        style: 'lancet',
        n: 1,
        w: 0.62,
        h: 1.25,
        edge: 0.2,
        lights: [1,1],
        surround: 'none',
        glass: '14120f',
        sill: false,
        tracery: false
      },
      faces: { "0": 'blank', "2": 'blank', "4": 'blank', "6": 'blank' },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.55, gap: 0.45, h: 0.55 } }
    }
  ],
  parts: [{"t":"door","edge":1,"w":0.9,"h":2.1,"head":"pointed"}]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
