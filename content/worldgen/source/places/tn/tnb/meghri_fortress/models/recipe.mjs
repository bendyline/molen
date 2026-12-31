// Meghri Fortress: One of the towers of the fortress above Meghri: a small oblong tower of rough stone with two rows of loopholes, on a bare crest over the town.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meghri_fortress',
  title: 'Meghri Fortress',
  anchor: [46.2489384,38.9033063],
  heading: -0.604078,
  description: 'One of the towers of the fortress above Meghri: a small oblong tower of rough stone with two rows of loopholes, on a bare crest over the town.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[2.54,4.89],[2.57,-5.29],[-1.18,-5.81],[-2.31,-3.34],[-2.81,4.92]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'b0a079', roof: '9a8c6a', trim: 'a6976f', base: '94875f', glass: '2a2620' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: [2.6,2.8],
      face: { style: 'slits', bay: 1.25, w: 0.24, h: 0.26, sillAt: 0.5, edge: 0.5, glass: '231f1a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[2.2,4.6],[2.3,-5],[-1.05,-5.45],[-2.02,-3.2],[-2.5,4.6]],
      closed: true,
      thick: 0.5,
      y: 5.3,
      h: [0.5,1.7,1.9,1.7,0.5],
      ragged: 0.45,
      step: 0.9
    },
    { t: 'relief', edge: 1, x: 1.9, w: 1, y: 0.1, h: 1.8, d: 0.04, slot: 'glass', color: '2a2620' },
    {
      t: 'boxes',
      at: [[-3.6,0,3.4,1.1,0.7,0.9,20],[-3.4,0,-4.4,0.9,0.5,0.8,50],[3.4,0,5.6,1.2,0.8,1,35],[0.4,0,6,1.4,0.6,1,10],[-1.6,0,5.8,0.8,0.4,0.7,60]],
      color: 'a3946d'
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
