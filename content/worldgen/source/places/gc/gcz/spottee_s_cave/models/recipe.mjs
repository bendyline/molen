// Spottee's Cave: Spottee's Cave: an arched opening in tan rock closed by a rough stone wall with a narrow dark doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'spottee_s_cave',
  title: 'Spottee\'s Cave',
  anchor: [-1.36756,54.9258],
  heading: -30,
  description: 'Spottee\'s Cave: an arched opening in tan rock closed by a rough stone wall with a narrow dark doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'b29b79', wall: '515339' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '515339',
      toward: [0,1],
      w: 4.7,
      h: 4.6,
      wide: 12,
      high: 6.6,
      arch: 2,
      stain: '79634f',
      ledges: 0.45,
      seed: 16
    },
    {
      t: 'sheet',
      faces: [
        [[-2.3,-0.3,0.3],[2.3,-0.3,0.3],[2.25,1.9,0.3],[1.9,3.2,0.3],[1.1,4.2,0.3],[0,4.6,0.3],[-1.1,4.2,0.3],[-1.9,3.2,0.3],[-2.25,1.9,0.3]]
      ],
      color: 'a2927c'
    },
    { t: 'boxes', at: [[0.55,0,0.36,0.95,2,0.1]], color: '1e1c1a', slot: 'paint' },
    { t: 'boxes', at: [[0.55,2,0.38,1.35,0.22,0.14],[0,0,0.36,0.16,2,0.12],[1.1,0,0.36,0.16,2,0.12]], color: 'c8bca4' }
  ],
  ground: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
