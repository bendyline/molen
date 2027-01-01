// Forum Restaurant: The Forum Restaurant is on a lower floor of Sino Plaza in Causeway Bay, a slender office tower of blue glass and pale stone bands over a broad podium with shops. The restaurant moved here from its old shop on Lockhart Road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'forum_restaurant',
  title: 'Forum Restaurant',
  anchor: [114.1824545,22.2813145],
  heading: 0.384412,
  description: 'The Forum Restaurant is on a lower floor of Sino Plaza in Causeway Bay, a slender office tower of blue glass and pale stone bands over a broad podium with shops. The restaurant moved here from its old shop on Lockhart Road.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-17.58,-23.95],[-25.77,-16.24],[-26.22,21.73],[-20.81,27.49],[-8.8,27.28],[-9.17,2.4],[-6.34,2.05],[-6.11,6.61],[19.71,5.44],[28.88,8.55],[29,-24.18]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  tone: {
    wall: 'd9cfc0',
    wall2: 'cbbba6',
    trim: 'e6dfd2',
    roof: '8f918f',
    base: '6f665c',
    glass: '3f5f74',
    door: '5a1f1a',
    gold: 'd2a33c'
  },
  mat: { wall: 'stone_granite', wall2: 'stone_granite', trim: 'stone_granite', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [4.4,3.3,3.3],
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.5, mullion: 1.7, rows: { "0": { style: 'ribbon', h: 0.72, sillAt: 0.06, mullion: 2.5 } } },
      faces: {
        "10": {
          style: 'modern',
          bay: 5.1,
          w: 4.3,
          h: 0.5,
          lights: [3,1],
          rows: { "0": { style: 'shop', bay: 5.1, w: 4.3, h: 0.72 } }
        }
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[27.9,-9.7],[27.8,-16],[20.3,-23.2],[-18.1,-23.3],[-25.4,-16.4],[-25.3,-10.1],[-18.5,-2.6],[-8.8,-2.2],[1.5,6.3],[13.5,-2.1]]
      },
      y: 11,
      h: 72,
      floors: 19,
      face: { style: 'ribbon', h: 0.64, mullion: 2.4, frame: 'c9d3d8' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: {
        ring: [[20.8,-10.5],[19,-18.7],[14.8,-22.2],[-12.5,-22.5],[-18.4,-14],[-16.3,-5.8],[-8.8,-2.2],[1.5,6.3],[13.5,-2.1]]
      },
      y: 83,
      h: 33,
      floors: 9,
      face: { style: 'ribbon', h: 0.64, mullion: 2.4, frame: 'c9d3d8' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.6 }
    },
    {
      of: { rect: [1,-11.5,16,9,0] },
      y: 116,
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'canopy', near: 1, mass: 0, edge: 10, x: 23.3, w: 13, depth: 2.6, y: 4.7, thick: 0.5, color: 'b9c0c2' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 23.3, w: 12, y: 0.2, h: 4.1, d: 0.2, slot: 'glass', color: '31434d' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 36.5, w: 8.4, y: 4.55, h: 1.9, d: 0.3, color: '8a1f1c' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 36.5, w: 7.6, y: 4.85, h: 1.3, d: 0.36, color: 'd8ab45' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 43.6, w: 1.7, y: 4.6, h: 6.6, d: 0.9, color: '274f8f' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 43.6, w: 1.2, y: 5, h: 5.8, d: 0.96, color: 'd8ab45' }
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
