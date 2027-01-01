// Castle of La Suda: The surviving royal block of the Suda castle of Lleida: a flat-topped pale sandstone keep with square tower bays, raised on layered bastion walls on the hilltop.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_la_suda',
  title: 'Castle of La Suda',
  anchor: [0.62606758,41.61863576],
  heading: -14.03624347,
  description: 'The surviving royal block of the Suda castle of Lleida: a flat-topped pale sandstone keep with square tower bays, raised on layered bastion walls on the hilltop.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.61,12.14],[-41.48,12.31],[-42.13,17.67],[-34.01,18.32],[-34.17,15.29],[-20.21,16.47],[-20.15,19.02],[-14.09,19.62],[-13.82,16.69],[-2.55,17.67],[-2.55,20.43],[16.78,20.43],[16.88,17.24],[22.51,16.8],[20.07,11.82],[42,11.55],[41.94,-0.2],[36.64,-0.15],[36.53,2.13],[27.93,1.59],[28.47,-10.71],[24.52,-10.54],[24.57,-20.88],[-41.86,-21.15]]
    }
  ],
  parts: [],
  ground: {
    x: -63,
    z: -25.4,
    step: 6,
    nx: 21,
    h: [-8.1,-7.6,-7,-6.5,-6,-5.8,-5.6,-5.6,-5.6,-5.7,-6.1,-6.4,-7,-7.5,-8.2,-9.2,-10.3,-11.5,-12.9,-14.3,-16,-6.7,-6.2,-5.6,-5.1,-4.6,-4.3,-4.1,-4.1,-4.1,-4.2,-4.6,-4.9,-5.5,-6,-6.8,-7.7,-8.7,-9.9,-11.1,-12.6,-14.3,-5.5,-4.9,-4.3,-3.6,-3.2,-2.9,-2.7,-2.6,-2.6,-2.7,-3,-3.4,-3.9,-4.5,-5.3,-6.2,-7.3,-8.5,-9.7,-11.2,-12.8,-4.4,-3.8,-3.2,-2.6,-2.2,-1.7,-1.4,-1.1,-1.1,-1.2,-1.5,-1.9,-2.5,-3.1,-4,-4.8,-5.9,-7.1,-8.4,-9.9,-11.5,-3.4,-2.8,-2.2,-1.7,-1.3,-0.9,-0.6,-0.3,-0.1,-0.1,-0.1,-0.4,-1,-1.7,-2.7,-3.6,-4.8,-6,-7.3,-8.7,-10.2,-2.6,-2.1,-1.6,-1,-0.6,-0.1,0.2,0.5,0.6,0.6,0.6,0.2,-0.1,-0.7,-1.5,-2.4,-3.6,-4.8,-6.1,-7.5,-9,-1.9,-1.5,-1,-0.6,-0.3,0.1,0.5,0.9,1.2,1.3,1.2,0.8,0.5,-0.2,-1,-1.8,-2.8,-3.8,-5,-6.3,-7.8,-1.5,-1.1,-0.7,-0.3,0,0.3,0.6,0.9,1,1.1,1.2,1.1,0.9,0.4,-0.4,-1.2,-2.1,-3.1,-4.2,-5.4,-6.9,-1.3,-1,-0.6,-0.4,-0.1,0.2,0.5,0.8,0.8,0.9,0.9,0.9,0.7,0.3,-0.1,-0.7,-1.4,-2.3,-3.4,-4.6,-6.1,-1.2,-0.9,-0.7,-0.6,-0.4,-0.2,0,0.2,0.3,0.5,0.6,0.7,0.6,0.4,0.1,-0.4,-0.9,-1.7,-2.7,-3.8,-5.3,-1.5,-1.2,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-0.1,0.1,0.2,0.3,0.4,0.3,0,-0.4,-1.2,-2,-3.2,-4.7]
  }
};

const design = {
  front: 10,
  tone: { wall: 'c7ab7e', trim: 'bfa276', roof: 'a8916c', base: 'a98a64', glass: '2b2a28', door: '3a2c20' },
  mat: { wall: 'stone_sandstone', roof: 'gravel', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [8,4,34,13,0] },
      y: 7,
      h: 11,
      floors: 3,
      face: { style: 'slits', bay: 6, w: 0.7, h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-6,4,7,14.6,0] },
      y: 7,
      h: 16,
      floors: 4,
      face: { style: 'slits', bay: 7, w: 0.8, h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [12,4,5,14.6,0] },
      y: 7,
      h: 13.6,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [23,4,7,14.6,0] },
      y: 7,
      h: 13.6,
      floors: 3,
      face: { style: 'slits', bay: 5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'prism', of: 'plan', h: 7, inset: 1.8, slot: 'base', top: 'a89472' },
    { t: 'wall', path: [[-54,24],[-30,29],[10,27],[46,20],[52,-6]], h: 4.6, thick: 2 },
    { t: 'wall', path: [[-58,-14],[-54,24]], h: 4, thick: 2 }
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
