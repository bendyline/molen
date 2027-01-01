// Octagon Theatre, Bolton: The Octagon Theatre on Howell Croft South in Bolton: a three-storey glazed front in a white steel frame with cross bracing and red banners, a brick wing at one end and the octagonal roof of the auditorium behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'octagon_theatre_bolton',
  title: 'Octagon Theatre, Bolton',
  anchor: [-2.430465,53.5773292],
  heading: 257.905,
  description: 'The Octagon Theatre on Howell Croft South in Bolton: a three-storey glazed front in a white steel frame with cross bracing and red banners, a brick wing at one end and the octagonal roof of the auditorium behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 9,
  tone: { wall: '6e6258', trim: 'd9d9d4', roof: '55585c', base: '4a4038', glass: '2e3a44', door: '22262a', wall2: '5c4038' },
  mat: { wall: 'concrete_panel', wall2: 'brick', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [2.7,-14.3,22.6,12.600000000000001,0] },
      h: 10.8,
      floors: [3.8,3.5,3.5],
      face: { style: 'curtain', bay: 2.2 },
      faces: { "0": 'blank' },
      courses: [1,2],
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-12.3,-12.7,7.4,15.399999999999999,0] },
      y: 0.02,
      h: 11.2,
      floors: 3,
      face: 'blank',
      slot: 'wall2',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-15.6,-9],[14,-9],[9.4,-5],[1.3,10.1],[1.2,20.6],[-15.6,20.3]] },
      y: 0.04,
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 3.4 },
      faces: { "0": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-4,-1,10,8,22.5] },
      y: 8,
      h: 3.6,
      floors: 1,
      face: 'blank',
      color: '7a6a5c',
      cornice: 'band',
      base: false,
      roof: { type: 'pyramid', rise: 2.6, over: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [2.7,10.8,-20.5], size: [23.4,0.45,2], color: 'd9d9d4' },
    { t: 'box', at: [2.7,3.6799999999999997,-20.8], size: [22.8,0.35,0.4], color: '8a7a66' },
    { t: 'box', at: [2.7,7.18,-20.8], size: [22.8,0.35,0.4], color: '8a7a66' },
    {
      t: 'rods',
      color: 'd9d9d4',
      lines: [
        [[-8.4,0,-21.35],[-8.4,10.9,-21.35],0.14],
        [[-8.4,10.9,-21.35],[-8.4,10.9,-20.6],0.1],
        [[-8.4,7.4,-21.35],[-8.4,7.4,-20.6],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'd9d9d4',
      lines: [
        [[-2.8500000000000005,0,-21.35],[-2.8500000000000005,10.9,-21.35],0.14],
        [[-2.8500000000000005,10.9,-21.35],[-2.8500000000000005,10.9,-20.6],0.1],
        [[-2.8500000000000005,7.4,-21.35],[-2.8500000000000005,7.4,-20.6],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'd9d9d4',
      lines: [
        [[2.6999999999999993,0,-21.35],[2.6999999999999993,10.9,-21.35],0.14],
        [[2.6999999999999993,10.9,-21.35],[2.6999999999999993,10.9,-20.6],0.1],
        [[2.6999999999999993,7.4,-21.35],[2.6999999999999993,7.4,-20.6],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'd9d9d4',
      lines: [
        [[8.249999999999998,0,-21.35],[8.249999999999998,10.9,-21.35],0.14],
        [[8.249999999999998,10.9,-21.35],[8.249999999999998,10.9,-20.6],0.1],
        [[8.249999999999998,7.4,-21.35],[8.249999999999998,7.4,-20.6],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'd9d9d4',
      lines: [
        [[13.799999999999999,0,-21.35],[13.799999999999999,10.9,-21.35],0.14],
        [[13.799999999999999,10.9,-21.35],[13.799999999999999,10.9,-20.6],0.1],
        [[13.799999999999999,7.4,-21.35],[13.799999999999999,7.4,-20.6],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'd9d9d4',
      lines: [
        [[-8.4,7.4,-21.35],[-2.8500000000000005,10.8,-21.35],0.06],
        [[-2.8500000000000005,7.4,-21.35],[-8.4,10.8,-21.35],0.06],
        [[-2.8500000000000005,7.4,-21.35],[2.6999999999999993,10.8,-21.35],0.06],
        [[2.6999999999999993,7.4,-21.35],[-2.8500000000000005,10.8,-21.35],0.06],
        [[2.6999999999999993,7.4,-21.35],[8.25,10.8,-21.35],0.06],
        [[8.25,7.4,-21.35],[2.6999999999999993,10.8,-21.35],0.06],
        [[8.249999999999998,7.4,-21.35],[13.799999999999997,10.8,-21.35],0.06],
        [[13.799999999999997,7.4,-21.35],[8.249999999999998,10.8,-21.35],0.06]
      ]
    },
    { t: 'box', at: [-5.6,4.4,-21.5], size: [1.6,5.6,0.12], color: 'b0242c' },
    { t: 'box', at: [-0.1,4.4,-21.5], size: [1.6,5.6,0.12], color: 'b0242c' },
    { t: 'box', at: [11,4.4,-21.5], size: [1.6,5.6,0.12], color: 'b0242c' },
    { t: 'box', at: [5.5,2.9,-21.400000000000002], size: [7.4,0.85,1.6], color: '2a2a2e' },
    { t: 'box', at: [5.5,2.75,-21.400000000000002], size: [7.7,0.15,1.9000000000000001], color: 'c9a24a' },
    { t: 'box', at: [5.5,3.75,-21.400000000000002], size: [7.7,0.18,1.9000000000000001], color: 'c9a24a' },
    {
      t: 'sign',
      at: [5.5,-22.26],
      deg: 180,
      y: 3.085,
      h: 0.48,
      text: 'OCTAGON THEATRE',
      color: 'f4f2ea',
      w: 6.800000000000001
    },
    { t: 'door', mass: 0, edge: 2, x: 8.5, w: 4, h: 2.8, lights: [4,1] },
    { t: 'box', at: [-12.3,4.4,-20.55], size: [4,4.8,0.2], color: '7fa6c4' },
    { t: 'sign', at: [-12.3,-20.67], deg: 180, y: 7.4, h: 0.8, text: 'OCTAGON', color: '1f2a3a', w: 3.5 }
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
