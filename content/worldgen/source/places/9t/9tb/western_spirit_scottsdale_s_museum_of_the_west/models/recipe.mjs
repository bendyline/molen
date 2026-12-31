// Western Spirit: Western Spirit, Scottsdale’s Museum of the West: a broad copper screen with long horizontal seams held high over an open forecourt, a recessed glass entrance with steps beneath it, rusted steel and sandy walls behind and a bronze of the painter Maynard Dixon at the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'western_spirit_scottsdale_s_museum_of_the_west',
  title: 'Western Spirit',
  anchor: [-111.92879622,33.49232364],
  heading: 0,
  description: 'Western Spirit, Scottsdale’s Museum of the West: a broad copper screen with long horizontal seams held high over an open forecourt, a recessed glass entrance with steps beneath it, rusted steel and sandy walls behind and a bronze of the painter Maynard Dixon at the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 5,
  tone: { wall: 'b59a7c', wall2: '8a5238', trim: '6f4432', roof: '6a6660', base: '8d735c', glass: '3b5560', door: '6a4a32' },
  mat: { wall: 'concrete_plain', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-33.4,9],[-25.9,4.8],[-19.2,4.5],[-14,30.2],[23.9,30.4],[31,30.4],[31,-13.9],[33.1,-13.9],[33.3,-32.3],[-1.3,-31.3],[-1.3,-18.1],[-37.6,-17.4]]
      },
      h: 10.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.22 },
      faces: { "5": { style: 'curtain', bay: 2, frame: '2f2a27', rows: { "1": 'blank' } } },
      base: { h: 0.5, out: 0.06 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [37.2,9,9.4], size: [0.7,8.4,46.6], color: 'a5604a' },
    { t: 'box', at: [34.1,12.9,9.4], size: [6.4,0.5,46.6], color: '7a4636' },
    { t: 'box', at: [37.6,5.9,9.4], size: [0.08,0.12,46.6], color: 'c07a56' },
    { t: 'box', at: [37.6,7,9.4], size: [0.08,0.12,46.6], color: '6d3c2e' },
    { t: 'box', at: [37.6,8.1,9.4], size: [0.08,0.12,46.6], color: 'c07a56' },
    { t: 'box', at: [37.6,9.2,9.4], size: [0.08,0.12,46.6], color: '6d3c2e' },
    { t: 'box', at: [37.6,10.3,9.4], size: [0.08,0.12,46.6], color: 'c07a56' },
    { t: 'box', at: [37.6,11.4,9.4], size: [0.08,0.12,46.6], color: '6d3c2e' },
    { t: 'box', at: [37.6,12.5,9.4], size: [0.08,0.12,46.6], color: 'c07a56' },
    { t: 'box', at: [37.62,9,-12.6], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,-9.6], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,-6.6], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,-3.5999999999999996], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,-0.5999999999999996], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,2.4000000000000004], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,5.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,8.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,11.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,14.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,17.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,20.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,23.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,26.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,29.4], size: [0.08,8.4,0.1], color: '74402f' },
    { t: 'box', at: [37.62,9,32.4], size: [0.08,8.4,0.1], color: '74402f' },
    {
      t: 'rods',
      color: '4a3a32',
      lines: [
        [[36.6,0,-13],[36.6,5,-13],0.2],
        [[36.6,0,-4],[36.6,5,-4],0.2],
        [[36.6,0,5],[36.6,5,5],0.2],
        [[36.6,0,18],[36.6,5,18],0.2],
        [[36.6,0,31.6],[36.6,5,31.6],0.2]
      ]
    },
    { t: 'box', at: [34,2.4,-9], size: [0.5,4.8,9], color: '8a5238' },
    { t: 'box', at: [34,2.4,24.5], size: [0.5,4.8,10], color: '8a5238' },
    { t: 'box', at: [34.9,0.15,9.5], size: [0.55,0.28,14], color: '9a7a62' },
    { t: 'box', at: [34.4,0.39,9.5], size: [0.55,0.28,14], color: '9a7a62' },
    { t: 'box', at: [33.9,0.63,9.5], size: [0.55,0.28,14], color: '9a7a62' },
    { t: 'box', at: [33.4,0.87,9.5], size: [0.55,0.28,14], color: '9a7a62' },
    { t: 'box', at: [31.2,2.6,9.5], size: [0.12,5.2,4], color: 'b9854e' },
    {
      t: 'statue',
      at: [39.5,15],
      deg: 90,
      h: 2.2,
      pedestal: [1.4,0.35],
      kind: 'person',
      wear: 'coat',
      hat: 'brim',
      arms: ["down","down"],
      color: '6a5a40',
      base: '6f6a62'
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
