// Cave of Chufin: Cave of Chufin: a pale undercut limestone ledge over a dark recess that is closed by red bars.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cave_of_chufin',
  title: 'Cave of Chufin',
  anchor: [-4.45990721,43.29253229],
  heading: 179,
  description: 'Cave of Chufin: a pale undercut limestone ledge over a dark recess that is closed by red bars.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'c4b695', wall: '586238' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '586238',
      toward: [0,1],
      w: 4.5,
      h: 1.9,
      wide: 15,
      high: 4.6,
      arch: 3,
      stain: '665842',
      ledges: 0.4,
      seed: 12
    },
    {
      t: 'boxes',
      at: [[-1.8,0,0.28,0.05,1.35,0.05],[-1.575,0,0.28,0.05,1.35,0.05],[-1.35,0,0.28,0.05,1.35,0.05],[-1.125,0,0.28,0.05,1.35,0.05],[-0.9,0,0.28,0.05,1.35,0.05],[-0.675,0,0.28,0.05,1.35,0.05],[-0.45,0,0.28,0.05,1.35,0.05],[-0.225,0,0.28,0.05,1.35,0.05],[0,0,0.28,0.05,1.35,0.05],[0.225,0,0.28,0.05,1.35,0.05],[0.45,0,0.28,0.05,1.35,0.05],[0.675,0,0.28,0.05,1.35,0.05],[0.9,0,0.28,0.05,1.35,0.05],[1.125,0,0.28,0.05,1.35,0.05],[1.35,0,0.28,0.05,1.35,0.05],[1.575,0,0.28,0.05,1.35,0.05],[1.8,0,0.28,0.05,1.35,0.05],[0,0.135,0.28,3.6,0.06,0.06],[0,0.675,0.28,3.6,0.06,0.06],[0,1.2420000000000002,0.28,3.6,0.06,0.06]],
      color: '903c29',
      slot: 'paint'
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
