// Haverfordwest Castle: Haverfordwest Castle: the roofless keep on its ridge, tall ragged walls of grey-brown rubble with rows of small and pointed window openings and rounded corner turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haverfordwest_castle',
  title: 'Haverfordwest Castle',
  anchor: [-4.97043826,51.80272151],
  heading: -5.19442891,
  description: 'Haverfordwest Castle: the roofless keep on its ridge, tall ragged walls of grey-brown rubble with rows of small and pointed window openings and rounded corner turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.3,
    z: -16.8,
    step: 6,
    nx: 10,
    h: [0.1,-0.2,-0.4,-0.8,-1.1,-1.4,-1.7,-2,-2.3,-2.7,0.5,0.2,-0.1,-0.4,-0.7,-1,-1.3,-1.6,-1.9,-2.3,0.8,0.5,0.3,0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,1.1,0.8,0.6,0.3,0,-0.3,-0.6,-0.8,-1.1,-1.5,1.4,1.1,0.8,0.6,0.3,0.1,-0.2,-0.5,-0.8,-1.2,1.6,1.4,1.1,0.9,0.6,0.4,0.1,-0.2,-0.5,-0.9,1.9,1.6,1.4,1.2,0.9,0.6,0.4,0.1,-0.2,-0.5]
  }
};

const design = {
  tone: { wall: '8f8474', base: '756c5e' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-18.4,5.7],[-16.2,5.9],[-16.2,12],[5.7,12.1],[5.7,6],[18.1,6.2],[18.3,-6.2],[6.3,-6.4],[6.2,-7.8],[-7.7,-8],[-7.7,-11.9],[-18.1,-11.9]],
      h: [11,11,16,16,15,15,14.5,12,10,9,8.5,9],
      thick: 1.8,
      ragged: 0.2,
      step: 1.8,
      closed: true,
      color: '8f8474',
      holes: [
        { edge: 2, n: 5, bay: 4.180045661862442, sill: 2, w: 1.3, h: 2, head: 'flat' },
        { edge: 2, n: 5, bay: 4.180045661862442, sill: 6.2, w: 2, h: 3.4, head: 'pointed' },
        { edge: 2, n: 5, bay: 4.180045661862442, sill: 11, w: 1.3, h: 1.9, head: 'flat' },
        { edge: 4, n: 2, bay: 5.7008063991709985, sill: 2.5, w: 1.2, h: 1.8, head: 'flat' },
        { edge: 4, n: 2, bay: 5.7008063991709985, sill: 7, w: 1.9, h: 3.2, head: 'pointed' },
        { edge: 4, n: 2, bay: 5.7008063991709985, sill: 11.5, w: 1.2, h: 1.6, head: 'flat' },
        { edge: 5, n: 2, bay: 5.700806399170998, sill: 2.5, w: 1.2, h: 1.8, head: 'flat' },
        { edge: 5, n: 2, bay: 5.700806399170998, sill: 7, w: 1.9, h: 3.2, head: 'pointed' },
        { edge: 5, n: 2, bay: 5.700806399170998, sill: 11.5, w: 1.2, h: 1.6, head: 'flat' },
        { edge: 8, n: 2, bay: 6.450719387228922, sill: 3, w: 0.9, h: 1.6, head: 'round' },
        { edge: 8, n: 2, bay: 6.450719387228922, sill: 6.5, w: 0.9, h: 1.4, head: 'flat' },
        { edge: 11, n: 3, bay: 5.534185544163166, sill: 3, w: 0.9, h: 1.6, head: 'round' },
        { edge: 11, n: 3, bay: 5.534185544163166, sill: 6.5, w: 0.9, h: 1.4, head: 'flat' },
        { edge: 6, w: 2.4, h: 3.4, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[20.6,6.2],[19.9,7.9],[18.2,8.6],[16.5,7.9],[15.8,6.2],[16.5,4.5],[18.2,3.8],[19.9,4.5]],
      h: 17,
      thick: 0.9,
      ragged: 0.1,
      step: 1.8,
      closed: true,
      color: '857a6a'
    },
    {
      t: 'wall',
      path: [[-14,12],[-14.64,13.56],[-16.2,14.2],[-17.76,13.56],[-18.4,12],[-17.76,10.44],[-16.2,9.8],[-14.64,10.44]],
      h: 17.5,
      thick: 0.9,
      ragged: 0.1,
      step: 1.8,
      closed: true,
      color: '857a6a'
    },
    {
      t: 'wall',
      path: [[20.1,-6.2],[19.57,-4.93],[18.3,-4.4],[17.03,-4.93],[16.5,-6.2],[17.03,-7.47],[18.3,-8],[19.57,-7.47]],
      h: 15,
      thick: 0.8,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: '857a6a'
    },
    { t: 'wall', path: [[2,-8],[2,3]], h: [7,5], thick: 1, ragged: 0.4, step: 1.8, color: '857a6a' }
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
