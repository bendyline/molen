// Culloden Viaduct: Culloden Viaduct: the long curving red sandstone arcade over the Nairn valley, 28 round arches on slim piers and one of double width. The curve is the deck line; the deck is level.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'culloden_viaduct',
  title: 'Culloden Viaduct',
  anchor: [-4.0623334,57.477482],
  heading: 75.611,
  description: 'Culloden Viaduct: the long curving red sandstone arcade over the Nairn valley, 28 round arches on slim piers and one of double width. The curve is the deck line; the deck is level.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  tone: { base: '98614c', wall: '98614c', trim: 'a5725b' },
  mat: { base: 'stone_sandstone', wall: 'stone_sandstone', trim: 'stone_sandstone' },
  profile: [[-274.5,0,14.439],[-137.25,0,7.269],[0,0,0.63],[68.625,0,-0.093],[137.25,0,3.18],[205.875,0,13.783],[274.5,0,29.418]],
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-274.5,0,14.439],[-137.25,0,7.269],[0,0,0.63],[68.625,0,-0.093],[137.25,0,3.18],[205.875,0,13.783],[274.5,0,29.418]],
      w: 8.4,
      drop: 32,
      spans: [[-264.9,15.2,7.6,1.5],[-246.52,15.2,7.6,1.5],[-228.14,15.2,7.6,1.5],[-209.76,15.2,7.6,1.5],[-191.39,15.2,7.6,1.5],[-173.01,15.2,7.6,1.5],[-154.63,15.2,7.6,1.5],[-136.25,15.2,7.6,1.5],[-117.87,15.2,7.6,1.5],[-99.49,15.2,7.6,1.5],[-73.51,30.4,15.2,1.5],[-47.54,15.2,7.6,1.5],[-29.16,15.2,7.6,1.5],[-10.78,15.2,7.6,1.5],[7.6,15.2,7.6,1.5],[25.98,15.2,7.6,1.5],[44.36,15.2,7.6,1.5],[62.74,15.2,7.6,1.5],[81.11,15.2,7.6,1.5],[99.49,15.2,7.6,1.5],[117.87,15.2,7.6,1.5],[136.25,15.2,7.6,1.5],[154.63,15.2,7.6,1.5],[173.01,15.2,7.6,1.5],[191.39,15.2,7.6,1.5],[209.76,15.2,7.6,1.5],[228.14,15.2,7.6,1.5],[246.52,15.2,7.6,1.5],[264.9,15.2,7.6,1.5]],
      ring: 0.8,
      course: { h: 0.45, out: 0.35 },
      pilasters: false,
      parapet: { style: 'solid', h: 1.05, t: 0.45, color: '9a6450', cap: 'ad7c65' },
      deck: '6f675d',
      tracks: 1
    },
    { t: 'box', at: [-90.3,-32,0.49791954722872767], size: [4.6,33,0.8], deg: 0, color: '9c6550' },
    { t: 'box', at: [-90.3,-32,9.497919547228728], size: [4.6,33,0.8], deg: 0, color: '9c6550' },
    { t: 'box', at: [-56.72,-32,-1.1263291647150666], size: [4.6,33,0.8], deg: 0, color: '9c6550' },
    { t: 'box', at: [-56.72,-32,7.873670835284933], size: [4.6,33,0.8], deg: 0, color: '9c6550' }
  ],
  ground: false,
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
