// Fort Williamsburg: The tower of Fort Williamsburg (Caer Williamsburg) at Glynllifon: a white octagonal battlemented tower with tall pointed windows and a slender battlemented stair turret rising higher from its front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_williamsburg',
  title: 'Fort Williamsburg',
  anchor: [-4.29984658,53.07079644],
  heading: -6,
  description: 'The tower of Fort Williamsburg (Caer Williamsburg) at Glynllifon: a white octagonal battlemented tower with tall pointed windows and a slender battlemented stair turret rising higher from its front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8e4d6', trim: 'f2eee2', roof: '6a665e', base: 'c4beac', glass: '2b3238', door: '4a3c30' },
  mat: { wall: 'plaster_lime', roof: 'membrane', base: 'stone_limestone', trim: 'plaster_lime' },
  masses: [
    {
      of: { circle: [0,0,4.6,8,22.5] },
      h: 12,
      floors: [1,1],
      face: { style: 'lancet', bay: 3.4, w: 0.75, h: 0.55, n: 1, rows: { "0": { h: 0.4 } } },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.55, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,4.1],
      r: 1.75,
      n: 8,
      h: 17.4,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.55, surround: 'flat' },
      top: 'crenel',
      y: 0.02
    },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.6, head: 'pointed' }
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
