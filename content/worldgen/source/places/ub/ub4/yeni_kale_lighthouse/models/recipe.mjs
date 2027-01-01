// Yeni Kale Lighthouse: Yeni Kale Lighthouse on Cape Fonar near Kerch: a broad white round stone tower with round-headed windows, an overhanging gallery, a white lantern house with a second gallery and a white dome, with a small white annex at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yeni_kale_lighthouse',
  title: 'Yeni Kale Lighthouse',
  anchor: [36.63888889,45.38546572],
  heading: 0,
  description: 'Yeni Kale Lighthouse on Cape Fonar near Kerch: a broad white round stone tower with round-headed windows, an overhanging gallery, a white lantern house with a second gallery and a white dome, with a small white annex at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'efeee8', trim: 'e6e4dc', roof: 'e2e0d6', base: 'a89e8c', glass: '33424c', door: '5a4a3c' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'metal_painted', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.6,5.4,6.5,4.5,-30] },
      h: 3.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'efeee8' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 18.5,
      r: 5,
      top: 4.2,
      color: 'efeee8',
      door: { deg: 30, w: 1.3, h: 2.6 },
      windows: { n: 3, deg: [0,90,180,270], from: 4, to: 14.5, w: 0.8, h: 1.5 },
      gallery: { out: 0.9, style: 'brackets', color: '4a4c4e', deck: 'bdbab0' },
      watch: { r: 3.1, h: 2.3, out: 0.7, color: 'efeee8' },
      lantern: { r: 2.7, h: 2.5, sill: 0.4, n: 12, color: 'e8e6de', roof: 'e8e6dc', top: 'dome', rise: 2, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd8d5ca',
      layers: [[16.6,4.35],[16.62,4.5],[16.950000000000003,4.5],[16.970000000000002,4.35]]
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
