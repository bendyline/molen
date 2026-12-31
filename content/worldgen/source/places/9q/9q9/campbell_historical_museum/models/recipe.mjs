// Campbell Historical Museum: A low dark red museum wing with a tall square blue-grey tower: red cap, open railed roof deck, and a timber pergola over the entrance at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'campbell_historical_museum',
  title: 'Campbell Historical Museum',
  anchor: [-121.94391694,37.28769102],
  heading: 0,
  description: 'A low dark red museum wing with a tall square blue-grey tower: red cap, open railed roof deck, and a timber pergola over the entrance at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.35,3.42],[-7.74,3.66],[-7.74,9.84],[4.62,9.84],[10.79,3.19],[10.79,-10.12],[-0.37,-10.12],[-0.37,-5.84],[-7.5,-5.84],[-7.5,-0.62],[-10.35,-0.62]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  ground: false,
  tone: { wall: '8e3f3c', wall2: '9aa9bb', roof: '8d8a84', trim: '5a2f30', base: '6a4a44', door: '2c2a2a', glass: '2e3840' },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_painted_lap', roof: 'membrane', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 4.3,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 1.4, h: 0.4, sillAt: 0.34, frame: 'e8e6e0' },
      cornice: 'band',
      corniceColor: '5a2f30',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-8.6,1.4,4.4,4.4,0] },
      y: 0.02,
      h: 12.2,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.1 }
    }
  ],
  parts: [
    { t: 'box', at: [-8.6,12.2,1.4], size: [4.9,0.45,4.9], color: '6e2c30', deg: 0 },
    {
      t: 'rods',
      color: 'd5d8dc',
      lines: [
        [[-10.8,12.6,-0.8],[-10.8,14,-0.8],0.05],
        [[-10.8,12.6,3.6],[-10.8,14,3.6],0.05],
        [[-10.8,12.6,-0.8000000000000003],[-10.8,14,-0.8000000000000003],0.05],
        [[-6.4,12.6,-0.8000000000000003],[-6.4,14,-0.8000000000000003],0.05],
        [[-9.35,12.6,-0.8],[-9.35,14,-0.8],0.05],
        [[-9.35,12.6,3.6],[-9.35,14,3.6],0.05],
        [[-10.8,12.6,0.6499999999999999],[-10.8,14,0.6499999999999999],0.05],
        [[-6.4,12.6,0.6499999999999999],[-6.4,14,0.6499999999999999],0.05],
        [[-7.85,12.6,-0.8],[-7.85,14,-0.8],0.05],
        [[-7.85,12.6,3.6],[-7.85,14,3.6],0.05],
        [[-10.8,12.6,2.15],[-10.8,14,2.15],0.05],
        [[-6.4,12.6,2.15],[-6.4,14,2.15],0.05],
        [[-6.3999999999999995,12.6,-0.8],[-6.3999999999999995,14,-0.8],0.05],
        [[-6.3999999999999995,12.6,3.6],[-6.3999999999999995,14,3.6],0.05],
        [[-10.8,12.6,3.6],[-10.8,14,3.6],0.05],
        [[-6.4,12.6,3.6],[-6.4,14,3.6],0.05],
        [[-10.8,13.3,-0.8],[-6.4,13.3,-0.8],0.05],
        [[-10.8,13.3,3.6],[-6.4,13.3,3.6],0.05],
        [[-10.8,13.3,-0.8],[-10.8,13.3,3.6],0.05],
        [[-6.4,13.3,-0.8],[-6.4,13.3,3.6],0.05],
        [[-10.8,14,-0.8],[-6.4,14,-0.8],0.05],
        [[-10.8,14,3.6],[-6.4,14,3.6],0.05],
        [[-10.8,14,-0.8],[-10.8,14,3.6],0.05],
        [[-6.4,14,-0.8],[-6.4,14,3.6],0.05]
      ]
    },
    { t: 'box', at: [-10.86,0,1.4], size: [0.12,2.6,2.6], color: '2c2a2a', deg: 0 },
    { t: 'box', at: [-12.62,2.55,1.4], size: [0.12,0.7,3.6], color: 'eceae4', deg: 0 },
    { t: 'box', at: [-12.5,0,-0.9], size: [0.2,3.3,0.2], color: '4a3228', deg: 0 },
    { t: 'box', at: [-12.5,0,3.7], size: [0.2,3.3,0.2], color: '4a3228', deg: 0 },
    { t: 'box', at: [-11.7,3.3,-0.9], size: [2.2,0.14,0.18], color: '4a3228', deg: 0 },
    { t: 'box', at: [-11.7,3.3,0.020000000000000018], size: [2.2,0.14,0.18], color: '4a3228', deg: 0 },
    { t: 'box', at: [-11.7,3.3,0.9400000000000001], size: [2.2,0.14,0.18], color: '4a3228', deg: 0 },
    { t: 'box', at: [-11.7,3.3,1.8600000000000003], size: [2.2,0.14,0.18], color: '4a3228', deg: 0 },
    { t: 'box', at: [-11.7,3.3,2.7800000000000002], size: [2.2,0.14,0.18], color: '4a3228', deg: 0 },
    { t: 'box', at: [-11.7,3.3,3.7000000000000006], size: [2.2,0.14,0.18], color: '4a3228', deg: 0 },
    { t: 'box', at: [-12.5,3.14,1.4], size: [0.16,0.18,4.9], color: '4a3228', deg: 0 }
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
