// National Gallery (Athens): The National Gallery in Athens, renovated in 2021: a low pale marble block with a deep glazed bay in a broad frame and a darker end wall, before a long taller wing of the same stone with horizontal window bands.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_gallery_athens',
  title: 'National Gallery (Athens)',
  anchor: [23.749373,37.9756197],
  heading: 0.127083,
  description: 'The National Gallery in Athens, renovated in 2021: a low pale marble block with a deep glazed bay in a broad frame and a darker end wall, before a long taller wing of the same stone with horizontal window bands.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-18.42,14.13],[18.36,14.09],[18.41,-14.14],[-18.37,-14.09]] },
    { ring: [[-74.67,45.86],[33.97,42.42],[33.43,26.22],[-75.22,29.66]] }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd3d0c8', trim: 'e4e2da', roof: '77766f', base: '8d8a82', glass: '38505f', door: '3a3f42', wall2: '7d7a74' },
  mat: { wall: 'stone_marble', roof: 'membrane', wall2: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 14.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'ribbon', h: 0.14, sillAt: 0.66 } },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 25,
      floors: 5,
      face: { style: 'ribbon', h: 0.22, sillAt: 0.5, rows: { "0": { style: 'curtain', h: 0.7 }, "1": 'blank', "3": 'blank' } },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      courses: true,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'box', at: [2.2,3.8,-14.45], size: [29,8.4,0.5], slot: 'glass' },
    { t: 'box', at: [2.2,12.2,-15.3], size: [31.6,1.3,2.4], color: 'e4e2da' },
    { t: 'box', at: [2.2,2.9,-15.3], size: [31.6,0.9,2.4], color: 'e4e2da' },
    { t: 'box', at: [-13,3.8,-15.3], size: [1.2,8.4,2.4], color: 'e4e2da' },
    { t: 'box', at: [17.4,3.8,-15.3], size: [1.2,8.4,2.4], color: 'e4e2da' },
    { t: 'box', at: [-16.3,0,-14.5], size: [4.4,14.4,0.6], color: '7d7a74' },
    { t: 'box', at: [2.2,0,-14.4], size: [12,2.9,0.4], slot: 'glass' },
    { t: 'sign', at: [2.2,-16.55], deg: 180, text: 'NATIONAL GALLERY', h: 0.72, y: 12.45, color: '33332f', w: 22 },
    { t: 'steps', mass: 0, edge: 2, n: 4, w: 16, h: 0.6, out: 3 }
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
