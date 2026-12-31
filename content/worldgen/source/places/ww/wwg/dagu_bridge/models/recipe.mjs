// Dagu Bridge: Dagu Bridge: two white arches of very different height leaning outward from the deck edges, hung with thin rods over the Hai River.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dagu_bridge',
  title: 'Dagu Bridge',
  anchor: [117.1964231,39.1301279],
  heading: 65.073,
  description: 'Dagu Bridge: two white arches of very different height leaning outward from the deck edges, hung with thin rods over the Hai River.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '8f8c84', wall: '8f8c84', trim: 'c8c9c6' },
  mat: { base: 'concrete_plain', wall: 'concrete_plain', trim: 'metal_painted' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-53,0,0],[0,0.954,0],[53,0,0]],
      w: 30,
      thick: 0.6,
      lanes: 6,
      walk: 3.4,
      color: '6c7378',
      deck: '5b5c5f',
      walkColor: '8d8a83',
      drop: 9,
      girders: { n: 4, h: 1.3, w: 0.8, in: 0.5, color: '6c7378' },
      parapet: { style: 'rail', h: 1.2, bars: [0.5,1], every: 2.5, color: 'c2c4c2' },
      piers: [{"x":-40,"w":2.4,"d":24,"foot":-7,"color":"8f8c84"},{"x":40,"w":2.4,"d":24,"foot":-7,"color":"8f8c84"}]
    },
    {
      t: 'cable',
      from: [-52,-1.2,15.6],
      to: [52,-1.2,15.6],
      sag: -40,
      lean: 6,
      box: [1.6,2],
      color: 'c8c9c6',
      hang: { every: 5, y: [0.3,0.3], r: 0.08, color: 'b4b7b8', straight: true }
    },
    {
      t: 'cable',
      from: [-52,-1.2,-15.6],
      to: [52,-1.2,-15.6],
      sag: -20,
      lean: -5,
      box: [1.6,2],
      color: 'c8c9c6',
      hang: { every: 5, y: [0.3,0.3], r: 0.08, color: 'b4b7b8', straight: true }
    },
    { t: 'box', at: [-51.6,-5.5,-15.6], size: [4,5,3], deg: 0, color: '8f8c84' },
    { t: 'box', at: [51.6,-5.5,-15.6], size: [4,5,3], deg: 0, color: '8f8c84' },
    { t: 'box', at: [-51.6,-5.5,15.6], size: [4,5,3], deg: 0, color: '8f8c84' },
    { t: 'box', at: [51.6,-5.5,15.6], size: [4,5,3], deg: 0, color: '8f8c84' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
