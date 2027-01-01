// The Bridge That Refused to Die: A long covered timber bridge over the South Fork Merced River with closed dark brown board walls, a shingle roof and leaning outrigger braces along both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wawona_covered_bridge',
  title: 'The Bridge That Refused to Die',
  anchor: [-119.6559385,37.538622],
  heading: -77.619,
  description: 'A long covered timber bridge over the South Fork Merced River with closed dark brown board walls, a shingle roof and leaning outrigger braces along both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '4b3b30', trim: '4b3b30', roof: '7a675a', base: '8b8579' },
  mat: { wall: 'wood_vertical', trim: 'wood_plain', roof: 'shingle_cedar', base: 'stone_granite' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 42,
      w: 5.7,
      h: 4,
      rise: 1.6,
      truss: 'x',
      portal: { shape: 'flat', w: 4.2, h: 3.5 },
      drop: 8,
      abut: 2.6,
      stone: '8b8579',
      timber: '5d4a3b',
      piers: [[-13.5,1.6],[13.5,1.6]],
      over: 0.55
    },
    {
      t: 'rods',
      color: '8a5f45',
      near: 1,
      lines: [
        [[-15,-0.55,-4.7],[-15,2.5,-2.93],0.13],
        [[-15,-0.6,-2.7],[-15,-0.6,-4.9],0.16],
        [[-9,-0.55,-4.7],[-9,2.5,-2.93],0.13],
        [[-9,-0.6,-2.7],[-9,-0.6,-4.9],0.16],
        [[-3,-0.55,-4.7],[-3,2.5,-2.93],0.13],
        [[-3,-0.6,-2.7],[-3,-0.6,-4.9],0.16],
        [[3,-0.55,-4.7],[3,2.5,-2.93],0.13],
        [[3,-0.6,-2.7],[3,-0.6,-4.9],0.16],
        [[9,-0.55,-4.7],[9,2.5,-2.93],0.13],
        [[9,-0.6,-2.7],[9,-0.6,-4.9],0.16],
        [[15,-0.55,-4.7],[15,2.5,-2.93],0.13],
        [[15,-0.6,-2.7],[15,-0.6,-4.9],0.16],
        [[-15,-0.55,4.7],[-15,2.5,2.93],0.13],
        [[-15,-0.6,2.7],[-15,-0.6,4.9],0.16],
        [[-9,-0.55,4.7],[-9,2.5,2.93],0.13],
        [[-9,-0.6,2.7],[-9,-0.6,4.9],0.16],
        [[-3,-0.55,4.7],[-3,2.5,2.93],0.13],
        [[-3,-0.6,2.7],[-3,-0.6,4.9],0.16],
        [[3,-0.55,4.7],[3,2.5,2.93],0.13],
        [[3,-0.6,2.7],[3,-0.6,4.9],0.16],
        [[9,-0.55,4.7],[9,2.5,2.93],0.13],
        [[9,-0.6,2.7],[9,-0.6,4.9],0.16],
        [[15,-0.55,4.7],[15,2.5,2.93],0.13],
        [[15,-0.6,2.7],[15,-0.6,4.9],0.16]
      ]
    }
  ],
  bury: 2.5,
  raise: { by: [0.65, -0.030952, 0], foot: -8, top: -1 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
