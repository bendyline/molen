// Tai On Building: Tai On Building in Sai Wan Ho: a very large pale residential block of some thirty storeys, H-shaped in plan, packed with small windows, on a low shopping podium.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tai_on_building',
  title: 'Tai On Building',
  anchor: [114.22197583,22.28277755],
  heading: 53.746,
  description: 'Tai On Building in Sai Wan Ho: a very large pale residential block of some thirty storeys, H-shaped in plan, packed with small windows, on a low shopping podium.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-50.61,33.51],[50.85,33.9],[50.94,-45.17],[-50.46,-45.19]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9cdb2', roof: '8d8b86', trim: 'c5b89e', base: '6f6a64', glass: '46545e', wall2: '75828a' },
  mat: { wall: 'concrete_plain', roof: 'membrane', wall2: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [5,4],
      slot: 'wall2',
      face: { style: 'shop', bay: 5, w: 3.8 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0.1,-21.3,92.4,13.9,0] },
      y: 9,
      h: 80,
      floors: 28,
      base: false,
      face: { style: 'ribbon', ribbon: true, h: 0.42, glass: '5a6468' },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [0.1,21.2,92.4,13.9,0] },
      y: 9,
      h: 79.97,
      floors: 28,
      base: false,
      face: { style: 'ribbon', ribbon: true, h: 0.42, glass: '5a6468' },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [0.2,0,16.6,28.4,0] },
      y: 9,
      h: 79.94,
      floors: 28,
      base: false,
      face: { style: 'ribbon', ribbon: true, h: 0.42, glass: '5a6468' },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [-48.3,-21.3,4.4,7.6,0] },
      y: 9,
      h: 79,
      floors: 28,
      base: false,
      face: 'blank',
      color: '75828a',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-48.3,21.2,4.4,7.6,0] },
      y: 9,
      h: 79,
      floors: 28,
      base: false,
      face: 'blank',
      color: '75828a',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [48.5,-21.3,4.4,7.6,0] },
      y: 9,
      h: 79,
      floors: 28,
      base: false,
      face: 'blank',
      color: '75828a',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [48.5,21.2,4.4,7.6,0] },
      y: 9,
      h: 79,
      floors: 28,
      base: false,
      face: 'blank',
      color: '75828a',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-30,-17,9,7,0] },
      y: 89,
      h: 4.5,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [30,-17,9,7,0] },
      y: 89,
      h: 4.5,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-30,8,9,7,0] },
      y: 89,
      h: 4.5,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [30,8,9,7,0] },
      y: 89,
      h: 4.5,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0,-5,9,7,0] },
      y: 89,
      h: 4.5,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [-34,9,28.2], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [-34,9,-28.3], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [-17,9,28.2], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [-17,9,-28.3], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [0,9,28.2], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [0,9,-28.3], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [17,9,28.2], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [17,9,-28.3], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [34,9,28.2], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 },
    { t: 'box', at: [34,9,-28.3], size: [3.2,79,0.5], color: '75828a', deg: 0, near: 1 }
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
