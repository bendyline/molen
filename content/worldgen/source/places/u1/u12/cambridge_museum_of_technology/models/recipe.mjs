// Cambridge Museum of Technology: The Cambridge Museum of Technology in the old Cheddars Lane pumping station: low ranges of dark yellow-gray brick with red brick round arches and toothed cornices, a slate roof with a glazed lantern, and the tall tapering chimney with red bands behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cambridge_museum_of_technology',
  title: 'Cambridge Museum of Technology',
  anchor: [0.14329132,52.21269458],
  heading: -68.199,
  description: 'The Cambridge Museum of Technology in the old Cheddars Lane pumping station: low ranges of dark yellow-gray brick with red brick round arches and toothed cornices, a slate roof with a glazed lantern, and the tall tapering chimney with red bands behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.62,-4.01],[-7.44,1.43],[-7.5,4.21],[-7.1,7.2],[8.22,7.57],[8.39,1.6],[10.6,-2.25],[10.63,-7.58],[-9.44,-8.02]]
    },
    { ring: [[-9.35,-15.15],[-9.44,-8.02],[10.63,-7.58],[10.66,-14.89]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 8,
  tone: { wall: '8a7b62', trim: '94543f', roof: '585d64', base: '6e6252', glass: '2e3a3c', door: '2c4a40' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.8,
        w: 1.8,
        h: 0.7,
        sillAt: 0.14,
        lights: [2,4],
        frame: '35584a',
        surround: 'arch',
        trim: '94543f'
      },
      base: { h: 0.7, out: 0.08 },
      pilasters: { bay: 3.8, w: 0.55, d: 0.16, color: '7d6f58' },
      cornice: 'corbel',
      corniceColor: '94543f',
      dentils: true,
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.66, frame: '35584a', surround: 'arch', trim: '94543f' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'corbel',
      corniceColor: '94543f',
      roof: { type: 'gable', pitch: 26, over: 0.25, gableColor: '8a7b62' }
    }
  ],
  parts: [
    { t: 'box', at: [0.4,9,-0.2], size: [3.4,1.3,7], color: '6f877e' },
    { t: 'box', at: [0.4,9.3,-0.2], size: [3.46,0.8,6.6], color: '5a7a86', slot: 'glass', bars: false },
    {
      t: 'sheet',
      color: '585d64',
      faces: [
        [[-1.5,10.3,3.5],[0.4,11.3,3.5],[0.4,11.3,-3.9],[-1.5,10.3,-3.9]],
        [[0.4,11.3,3.5],[2.3,10.3,3.5],[2.3,10.3,-3.9],[0.4,11.3,-3.9]],
        [[-1.5,10.3,3.5],[2.3,10.3,3.5],[0.4,11.3,3.5]],
        [[2.3,10.3,-3.9],[-1.5,10.3,-3.9],[0.4,11.3,-3.9]]
      ]
    },
    { t: 'box', at: [18.6,0,-8.5], size: [5.4,7,5.4], color: '8a7b62' },
    { t: 'box', at: [18.6,7,-8.5], size: [5.9,0.5,5.9], color: '94543f' },
    {
      t: 'turned',
      at: [18.6,-8.5],
      n: 8,
      layers: [[7.4,2.5],[50,1.45],[50.6,1.9],[52,1.95],[52.4,1.6],[53.3,1.55]],
      color: 'a2947a'
    },
    { t: 'turned', at: [18.6,-8.5], n: 8, layers: [[17,2.32384],[17.5,2.3015399999999997]], color: '8a5444' },
    { t: 'turned', at: [18.6,-8.5], n: 8, layers: [[28,2.05324],[28.5,2.0309399999999997]], color: '8a5444' },
    { t: 'turned', at: [18.6,-8.5], n: 8, layers: [[39,1.78264],[39.5,1.7603399999999998]], color: '8a5444' },
    { t: 'turned', at: [18.6,-8.5], n: 8, layers: [[49,1.53664],[49.5,1.5143399999999998]], color: '8a5444' },
    { t: 'door', mass: 0, edge: 8, u: 0.5, w: 1.6, h: 3.2, head: 'round' }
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
