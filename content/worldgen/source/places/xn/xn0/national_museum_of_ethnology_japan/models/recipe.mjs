// National Museum of Ethnology (Japan): The National Museum of Ethnology in the Expo 70 park at Suita, by Kisho Kurokawa: a low windowless complex of dark tiled square modules round many small courts, banded in pale metal, with a pale drum on the roof and a tall totem pole in the grounds.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_ethnology_japan',
  title: 'National Museum of Ethnology (Japan)',
  anchor: [135.52987481,34.8128162],
  heading: 0,
  description: 'The National Museum of Ethnology in the Expo 70 park at Suita, by Kisho Kurokawa: a low windowless complex of dark tiled square modules round many small courts, banded in pale metal, with a pale drum on the roof and a tall totem pole in the grounds.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-112.43,-31.44],[-97.97,-31.44],[-97.97,-28.01],[-96.5,-25.07],[-93.31,-23.35],[-90.13,-23.35],[-87.67,-24.09],[-85.96,-26.54],[-85.47,-29.97],[-66.1,-30.21],[-66.1,-26.29],[-61.2,-26.29],[-61.44,-30.21],[-39.63,-30.46],[-39.63,-13.05],[-61.2,-13.05],[-61.2,-18.94],[-66.1,-18.94],[-66.1,-13.05],[-69.78,-13.05],[-69.78,-4.47],[-72.23,-4.47],[-72.23,-13.05],[-111.7,-12.56],[-111.21,27.88],[-96.5,27.64],[-96.25,30.34],[-95.03,32.79],[-92.58,34.01],[-89.88,34.01],[-87.67,32.54],[-86.45,30.58],[-69.29,30.83],[-69.29,70.78],[-28.35,70.54],[-28.35,62.2],[-26.88,62.2],[-26.88,70.54],[13.57,70.54],[13.57,39.16],[30.97,39.16],[30.97,70.54],[70.93,70.54],[70.93,42.1],[73.14,42.1],[73.14,70.29],[112.36,70.29],[112.36,29.35],[73.14,29.35],[73.14,32.05],[70.93,32.05],[70.93,29.85],[39.55,29.6],[39.31,19.55],[70.69,19.3],[70.69,8.03],[60.64,8.03],[60.64,9.01],[49.61,9.01],[49.36,-10.6],[60.15,-10.85],[60.39,-9.38],[70.2,-9.38],[70.2,-20.65],[42.74,-20.65],[42.74,-30.71],[70.44,-31.2],[69.95,-54.73],[66.03,-54.73],[63.58,-56.44],[61.13,-57.67],[54.51,-59.39],[51.32,-62.08],[47.64,-64.04],[43.97,-65.52],[40.04,-66.01],[40.04,-70.91],[31.22,-70.91],[31.22,-40.51],[13.08,-40.27],[12.83,-70.17],[-27.61,-69.93],[-27.61,-61.84],[-29.09,-61.84],[-29.09,-69.93],[-31.29,-69.93],[-31.29,-70.91],[-71,-70.91],[-71,-69.44],[-73.46,-69.44],[-73.46,-70.91],[-112.43,-70.91]],
      holes: [
        [[-59.97,-59.88],[-59.73,-40.51],[-40.12,-40.51],[-40.36,-59.88]],
        [[-59.73,-2.76],[-59.73,1.16],[-54.09,1.16],[-54.09,10.48],[-59.73,10.48],[-59.73,16.61],[-40.12,16.61],[-40.12,-2.76]],
        [[-59.48,40.39],[-59.48,59.75],[-39.87,59.75],[-39.87,40.39]],
        [[-17.56,17.59],[17.98,17.59],[17.98,7.54],[13.32,5.58],[10.87,2.14],[10.63,-2.51],[13.32,-6.68],[17.98,-8.15],[17.74,-18.2],[-17.32,-17.96]],
        [[-17.07,-60.37],[-17.07,-41.25],[2.54,-41.25],[2.54,-60.37]],
        [[-16.58,40.39],[-16.58,59.51],[3.03,59.51],[3.03,40.39]],
        [[47.89,39.65],[47.89,60],[60.64,60],[60.64,39.41]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 46,
  ground: false,
  tone: { wall: '6a615b', trim: 'b9bab6', roof: '8d8e8a', base: '57514c', glass: '2c363c', door: '33302e', wall2: 'd4d2cb' },
  mat: { wall: 'concrete_panel', roof: 'membrane', wall2: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: 'blank',
      courtFace: { style: 'ribbon', h: 0.5 },
      base: { h: 1.2, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-38,-8,12.5,32,0] },
      y: 11,
      h: 6.5,
      floors: 1,
      face: { style: 'ribbon', h: 0.22, sillAt: 0.5 },
      slot: 'wall2',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [58,56,26,22,0] },
      y: 11,
      h: 2.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.4,7.6,10.4], h: 0.45, out: 0.18, color: 'b9bab6' },
    { t: 'canopy', mass: 0, edge: 46, w: 16, depth: 4, y: 4, color: 'b9bab6' },
    { t: 'door', mass: 0, edge: 46, w: 8, h: 3.4 },
    {
      t: 'sculpt',
      at: [117,19],
      y: 0,
      h: 15,
      tall: 15,
      color: '6e5a48',
      detail: 1.3,
      shapes: [
        { limb: [[0,0,0,0.75],[0,14,0,0.55]] },
        { ball: [0,2,0.35], r: [0.95,1.15,0.7] },
        { ball: [0,2.25,1], r: [0.22,0.5,0.3] },
        { ball: [-0.35,2.55,0.95], r: 0.17, color: '2e2a26' },
        { ball: [0.35,2.55,0.95], r: 0.17, color: '2e2a26' },
        { box: [0,1.5,0.95], size: [0.8,0.22,0.25], color: '8f3a30' },
        { ball: [0,5.2,0.35], r: [0.95,1.15,0.7] },
        { ball: [0,5.45,1], r: [0.22,0.5,0.3] },
        { ball: [-0.35,5.75,0.95], r: 0.17, color: '2e2a26' },
        { ball: [0.35,5.75,0.95], r: 0.17, color: '2e2a26' },
        { box: [0,4.7,0.95], size: [0.8,0.22,0.25], color: '8f3a30' },
        { ball: [0,8.4,0.35], r: [0.95,1.15,0.7] },
        { ball: [0,8.65,1], r: [0.22,0.5,0.3] },
        { ball: [-0.35,8.950000000000001,0.95], r: 0.17, color: '2e2a26' },
        { ball: [0.35,8.950000000000001,0.95], r: 0.17, color: '2e2a26' },
        { box: [0,7.9,0.95], size: [0.8,0.22,0.25], color: '8f3a30' },
        { ball: [0,11.4,0.35], r: [0.95,1.15,0.7] },
        { ball: [0,11.65,1], r: [0.22,0.5,0.3] },
        { ball: [-0.35,11.950000000000001,0.95], r: 0.17, color: '2e2a26' },
        { ball: [0.35,11.950000000000001,0.95], r: 0.17, color: '2e2a26' },
        { box: [0,10.9,0.95], size: [0.8,0.22,0.25], color: '8f3a30' },
        { limb: [[-0.5,12.4,0,0.3],[-2.3,13,0,0.12]] },
        { limb: [[0.5,12.4,0,0.3],[2.3,13,0,0.12]] },
        { ball: [0,14.4,0.2], r: [0.7,0.8,0.6] },
        { limb: [[0,14.3,0.6,0.25],[0,14,1.6,0.07]] }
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
