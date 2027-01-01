// Mingary Castle: Mingary Castle: a many-sided curtain wall of dark lichened stone, high and nearly blank, rising from a rock by the sea, with battlements, small round turrets at the seaward corners and a taller block on the landward side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mingary_castle',
  title: 'Mingary Castle',
  anchor: [-6.08007104,56.6927626],
  heading: 6.00900596,
  description: 'Mingary Castle: a many-sided curtain wall of dark lichened stone, high and nearly blank, rising from a rock by the sea, with battlements, small round turrets at the seaward corners and a taller block on the landward side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8a826e', base: '6f6a5c', trim: 'a09882', glass: '1c2024', roof: '5c6066' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-5.6,-11.2],[11.5,-11.9],[11.4,-1.4],[-4.6,-1.2]] },
      h: 13.6,
      floors: 3,
      face: { style: 'slits', bay: 4.8, w: 0.8, h: 0.34 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7200000000000001, h: 0.8 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-3.2,12.1],[6.6,10.9],[11,1.7],[11.3,-1.9],[11.5,-11.9],[-6.3,-11.2],[-11.4,-5.3],[-3.2,12.1]],
      h: 10.4,
      thick: 1.7,
      crenel: { w: 0.9, gap: 0.7, h: 0.8 },
      color: '8a826e'
    },
    { t: 'turret', at: [-3.2,12.1], y: 10.2, h: 2.2, stages: [1], w: 2.3, corbel: true, top: 'crenel' },
    { t: 'turret', at: [6.6,10.9], y: 10.2, h: 2.2, stages: [1], w: 2.3, corbel: true, top: 'crenel' },
    { t: 'turret', at: [-11.4,-5.3], y: 9.6, h: 2.2, stages: [1], w: 2.3, corbel: true, top: 'crenel' },
    { t: 'box', at: [1.8,3.2,12.5], size: [0.9,1.3,0.25], color: '1c2024', deg: -7 },
    { t: 'box', at: [1.8,3.1,12.55], size: [1.15,0.14,0.3], color: 'b0a890', deg: -7, near: 2 }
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
