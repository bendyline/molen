// Smeaton's Tower: Smeaton’s Tower on Plymouth Hoe: the old Eddystone lighthouse, a curving red tower with two white bands, a pale gallery and a tall octagonal lantern with a grey-green cupola and a gilt vane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'smeatons_tower',
  title: 'Smeaton\'s Tower',
  anchor: [-4.14188633,50.3643461],
  heading: 0,
  description: 'Smeaton’s Tower on Plymouth Hoe: the old Eddystone lighthouse, a curving red tower with two white bands, a pale gallery and a tall octagonal lantern with a grey-green cupola and a gilt vane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b0292c', trim: 'e8e6de', roof: '7d9086', base: '8a857d', glass: '35434c', door: '7c2a26' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_copper', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0.1],
      h: 16,
      r: 3.55,
      top: 2.05,
      curve: 0.9,
      color: 'b0292c',
      marks: [[3.6,6.9,"ecebe4"],[10,13,"ecebe4"]],
      door: { deg: 0, w: 1, h: 2.2 },
      windows: { n: 3, deg: [0,90,270], from: 5.5, to: 14, w: 0.6, h: 0.75 },
      gallery: { out: 0.6, style: 'corbel', color: 'e2e0d8', deck: '33302e' },
      lantern: { r: 1.5, h: 2.6, sill: 0.45, n: 8, color: 'dcdcd4', roof: '7d9086', top: 'ogee', rise: 1.35, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0.1],
      n: 16,
      slot: 'trim',
      color: '8a857d',
      layers: [[0,3.7],[0.02,3.85],[0.4,3.85],[0.42000000000000004,3.7]]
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
