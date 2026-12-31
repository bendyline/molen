// East Van Cross: A tall cross spelled by white letters, EAST down and VAN across with a shared A, on a dark steel post.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'east_van_cross',
  title: 'East Van Cross',
  anchor: [-123.07765,49.265439],
  heading: -88,
  description: 'A tall cross spelled by white letters, EAST down and VAN across with a shared A, on a dark steel post.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { trim: 'metal_painted' },
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,0.62],[0.5,0.55],[0.55,0.36],[8,0.3]], color: '2b2e31', slot: 'trim', n: 12 },
    { t: 'box', at: [0,7.9,-0.45], size: [0.45,11.7,0.3], color: '33373a', slot: 'trim' },
    { t: 'box', at: [0,14.9,-0.45], size: [9.6,0.34,0.3], color: '33373a', slot: 'trim' },
    {
      t: 'rods',
      lines: [
        [[1.15,19.75,0],[-1.15,19.75,0],0.27],
        [[-1.15,19.75,0],[-1.15,17.3,0],0.27],
        [[-1.15,17.3,0],[1.15,17.3,0],0.27],
        [[-1.15,18.525000000000002,0],[0.6900000000000001,18.525000000000002,0],0.27],
        [[-1.35,14.35,0],[0,16.8,0],0.27],
        [[0,16.8,0],[1.35,14.35,0],0.27],
        [[-0.7560000000000001,15.280999999999999,0],[0.7560000000000001,15.280999999999999,0],0.27],
        [[1.15,13.507000000000001,0],[0.575,13.850000000000001,0],0.27],
        [[0.575,13.850000000000001,0],[-0.575,13.850000000000001,0],0.27],
        [[-0.575,13.850000000000001,0],[-1.15,13.360000000000001,0],0.27],
        [[-1.15,13.360000000000001,0],[-0.69,12.821,0],0.27],
        [[-0.69,12.821,0],[0.6900000000000001,12.478,0],0.27],
        [[0.6900000000000001,12.478,0],[1.15,11.939,0],0.27],
        [[1.15,11.939,0],[0.575,11.4,0],0.27],
        [[0.575,11.4,0],[-0.575,11.4,0],0.27],
        [[-0.575,11.4,0],[-1.15,11.743,0],0.27],
        [[-1.15,10.899999999999999,0],[1.15,10.899999999999999,0],0.27],
        [[0,10.899999999999999,0],[0,8.45,0],0.27],
        [[-4.9,16.8,0],[-3.55,14.35,0],0.27],
        [[-3.55,14.35,0],[-2.1999999999999997,16.8,0],0.27],
        [[2.3499999999999996,14.35,0],[2.3499999999999996,16.8,0],0.27],
        [[2.3499999999999996,16.8,0],[4.75,14.35,0],0.27],
        [[4.75,14.35,0],[4.75,16.8,0],0.27]
      ],
      color: 'f2f1ea',
      slot: 'trim'
    }
  ],
  bury: 1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
