// National Archaeological Museum, Bulgaria: The former Büyük Mosque in Sofia: a two-storey wall of brown stone and red brick with arched windows, a raised curved crest over the door and nine low lead domes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_archaeological_museum_bulgaria',
  title: 'National Archaeological Museum, Bulgaria',
  anchor: [23.324564,42.69642981],
  heading: 68.199,
  description: 'The former Büyük Mosque in Sofia: a two-storey wall of brown stone and red brick with arched windows, a raised curved crest over the door and nine low lead domes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[21.43,17.49],[21.63,-16.7],[-21.16,-17.27],[-21.85,16.96]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8a6a52', trim: 'a86e56', roof: '8e949a', base: '827466', glass: '24282a', door: '42281e' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam', trim: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 10.2,
      floors: [5.4,4.8],
      face: {
        style: 'arched',
        bay: 4.8,
        w: 1.7,
        h: 0.72,
        surround: 'arch',
        trim: 'a86e56',
        frame: '333333',
        rows: { "1": { w: 1.3, h: 0.6 } }
      },
      base: { h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [-8,-11,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [-8,1,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [-8,12,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [3.8,-11,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [3.8,1,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [3.8,12,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [15.4,-11,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [15.4,1,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    },
    {
      of: { circle: [15.4,12,5.2,8,22.5] },
      y: 9.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 2.9, color: '9aa2a6' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.35,0.96],[0.55,0.72],[0.7,0.66],[0.72,0.4],[1,0.34],[1,0]],
      w: 11,
      h: 3.8,
      thick: 0.7
    },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.6, surround: 'flat' },
    { t: 'clock', mass: 0, edge: 2, y: 11.8, r: 0.5 },
    { t: 'flag', at: [-20.5,1], y: 13, h: 5, color: '3f7a4a' }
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
