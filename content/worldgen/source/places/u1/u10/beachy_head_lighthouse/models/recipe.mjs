// Beachy Head Lighthouse: Beachy Head Lighthouse in the sea below the chalk cliffs: a tapering tower on a dark granite base, white with one broad red belt, with a red gallery and a red lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beachy_head_lighthouse',
  title: 'Beachy Head Lighthouse',
  anchor: [0.2414929,50.73376347],
  heading: 0,
  description: 'Beachy Head Lighthouse in the sea below the chalk cliffs: a tapering tower on a dark granite base, white with one broad red belt, with a red gallery and a red lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eceae4', trim: 'b3252c', roof: 'b3252c', base: '6e6a62', glass: '35434c', door: '7c2a26' },
  mat: { wall: 'stone_granite', trim: 'metal_painted', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'turned', at: [0,0], n: 20, slot: 'base', color: '5d5a53', layers: [[-3,5.8],[3.4,5.3],[4,5.2]] },
    { t: 'box', at: [-5.4,-3,0], size: [4,6,4.6], color: '5d5a53', slot: 'base', deg: 0 },
    {
      t: 'beacon',
      at: [0,0],
      y: 4,
      h: 22.5,
      r: 4.15,
      top: 2.55,
      curve: 0.35,
      color: 'eceae4',
      marks: [[0,4,"8d897f"],[7.8,15.4,"b3252c"]],
      door: { deg: 270, w: 1, h: 2.1 },
      windows: { n: 4, deg: [0,90], from: 6, to: 20, w: 0.6, h: 0.85 },
      gallery: { out: 0.75, style: 'corbel', color: 'a8262c', deck: 'a8262c' },
      lantern: {
        r: 1.8,
        h: 2.6,
        sill: 0.8,
        n: 12,
        bars: 'diamond',
        color: 'a8262c',
        sillColor: 'a8262c',
        roof: 'a8262c',
        top: 'dome',
        rise: 1.2,
        vane: true
      }
    }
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
