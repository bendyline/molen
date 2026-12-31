// Nasher Museum of Art: The Nasher Museum of Art at Duke University: separate angular pavilions of pale stone panels with few high strip windows, fanned around a low central court under a glass roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nasher_museum_of_art',
  title: 'Nasher Museum of Art',
  anchor: [-78.92906558,35.99908473],
  heading: 63.435,
  description: 'The Nasher Museum of Art at Duke University: separate angular pavilions of pale stone panels with few high strip windows, fanned around a low central court under a glass roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd8d5cb', trim: 'e6e4de', roof: 'a7a59e', base: '9c9a92', glass: '2f4048', door: '2c3438' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[30.2,-14.8],[42.6,-25.6],[28.9,-41.3],[11.2,-25.9]] },
      h: 12.4,
      floors: [8.06,4.34],
      face: { style: 'ribbon', h: 0.42, frame: '9aa0a0' },
      base: { h: 0.6 },
      courses: false,
      roof: { type: 'flat', parapet: 0.5 },
      faces: { "0": 'blank', "3": { style: 'modern', bay: 6, w: 1.6, h: 0.5 } }
    },
    {
      of: { ring: [[14.2,26.4],[27.6,35.8],[42.1,15.5],[25.2,2.8]] },
      h: 10.4,
      floors: [6.760000000000001,3.6399999999999997],
      face: 'blank',
      base: { h: 0.6 },
      courses: false,
      roof: { type: 'flat', parapet: 0.5 },
      faces: { "2": { style: 'ribbon', h: 0.42, frame: '9aa0a0' } }
    },
    {
      of: { ring: [[-18.2,36.1],[-4.4,41.4],[0.6,29.3],[-10,23],[-14.8,27.6]] },
      h: 9,
      floors: [5.8500000000000005,3.15],
      face: { style: 'ribbon', h: 0.42, frame: '9aa0a0' },
      base: { h: 0.6 },
      courses: false,
      roof: { type: 'flat', parapet: 0.5 },
      y: 0
    },
    {
      of: { ring: [[-41.8,-4.3],[-39.7,15.4],[-21.5,12.9],[-20,-2],[-26.4,-6.3]] },
      h: 11.2,
      floors: [7.279999999999999,3.9199999999999995],
      face: 'blank',
      base: { h: 0.6 },
      courses: false,
      roof: { type: 'flat', parapet: 0.5 },
      faces: { "0": { style: 'ribbon', h: 0.42, frame: '9aa0a0' } }
    },
    {
      of: { ring: [[-26.5,-27.2],[-21.7,-18.5],[-6,-22],[1.8,-29.2],[-4.9,-40.1]] },
      h: 13,
      floors: [8.450000000000001,4.55],
      face: 'blank',
      base: { h: 0.6 },
      courses: false,
      roof: { type: 'flat', parapet: 0.5 },
      faces: { "0": { style: 'ribbon', h: 0.42, frame: '9aa0a0' }, "3": { style: 'ribbon', h: 0.42, frame: '9aa0a0' } }
    },
    {
      of: {
        ring: [[0.6,29.3],[14.2,26.4],[25.2,2.8],[30.2,-14.8],[11.2,-25.9],[1.8,-29.2],[-6,-22],[-21.7,-18.5],[-20,-2],[-21.5,12.9],[-10,23]]
      },
      h: 6.6,
      floors: 1,
      face: { style: 'curtain', bay: 3 },
      roof: { type: 'flat', parapet: 0.2, color: 'b8b6ae' }
    },
    {
      of: { circle: [2,0,15,5,18] },
      y: 6.6,
      h: 1.6,
      floors: 1,
      face: { style: 'curtain', bay: 3 },
      roof: { type: 'spire', rise: 2.6, color: '8fb0b8' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 5, edge: 2, w: 16, depth: 4, y: 5, thick: 0.35, color: 'e4e2dc' },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e8eae8',
      lines: [
        [[6.635254915624211,8.3,14.265847744427303],[2,10.9,0],0.14],
        [[17,8.3,9.18485099360515e-16],[2,10.9,0],0.14],
        [[6.635254915624213,8.3,-14.265847744427303],[2,10.9,0],0.14],
        [[-10.13525491562421,8.3,-8.816778784387099],[2,10.9,0],0.14],
        [[-10.135254915624213,8.3,8.816778784387093],[2,10.9,0],0.14]
      ]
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
