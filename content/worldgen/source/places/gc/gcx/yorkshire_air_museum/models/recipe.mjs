// Yorkshire Air Museum: The Yorkshire Air Museum at Elvington: two olive-green wartime hangars side by side with broad gables and tall doors, with aircraft parked on the apron in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yorkshire_air_museum',
  title: 'Yorkshire Air Museum',
  anchor: [-0.96481109,53.92516826],
  heading: 7.765,
  description: 'The Yorkshire Air Museum at Elvington: two olive-green wartime hangars side by side with broad gables and tall doors, with aircraft parked on the apron in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8a8a62', trim: '75754f', roof: '7c7d6a', base: '66664c', glass: '2c3236', door: '41473a' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-25.6,-12.6],[-5.5,-12.5],[-5.5,-5.8],[0,-5.8],[0,12.1],[-25.9,12.1]], holes: [] },
      h: 6.4,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 1.1, h: 0.25, sillAt: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 25, dir: 90, maxGable: 30, over: 0.35, verge: 'board' }
    },
    {
      of: { ring: [[0,-5.8],[8.6,-5.5],[8.7,-10],[26.1,-9.9],[25.9,12.5],[0,12.1]], holes: [] },
      h: 6.4,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 1.1, h: 0.25, sillAt: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 25, dir: 90, maxGable: 30, over: 0.35, verge: 'board' }
    }
  ],
  parts: [
    { t: 'box', at: [-15.6,0,-12.75], size: [10,5.6,0.22], color: '41473a', deg: 0 },
    { t: 'box', at: [-18.1,0,-12.9], size: [0.1,5.6,0.06], color: '6c705c', deg: 0 },
    { t: 'box', at: [-15.6,0,-12.9], size: [0.1,5.6,0.06], color: '6c705c', deg: 0 },
    { t: 'box', at: [-13.1,0,-12.9], size: [0.1,5.6,0.06], color: '6c705c', deg: 0 },
    { t: 'box', at: [17.4,0,-10.15], size: [10,5.6,0.22], color: '41473a', deg: 0 },
    { t: 'box', at: [14.9,0,-10.3], size: [0.1,5.6,0.06], color: '6c705c', deg: 0 },
    { t: 'box', at: [17.4,0,-10.3], size: [0.1,5.6,0.06], color: '6c705c', deg: 0 },
    { t: 'box', at: [19.9,0,-10.3], size: [0.1,5.6,0.06], color: '6c705c', deg: 0 },
    { t: 'rods', color: 'c4c8cc', lines: [[[-19,1.8,-23],[-9.4,1.8,-23],0.66],[[-9.4,1.8,-23],[-7,1.7,-23],0.336]] },
    { t: 'box', at: [-13,1.55,-23], size: [2.4000000000000004,0.22,11], color: 'c4c8cc', deg: 0 },
    { t: 'box', at: [-18.04,1.8,-23], size: [1.2000000000000002,0.15,4.18], color: 'c4c8cc', deg: 0 },
    { t: 'box', at: [-18.16,1.8,-23], size: [1.56,2.4000000000000004,0.18], color: 'c4c8cc', deg: 0 },
    { t: 'box', at: [-10.120000000000001,2.25,-23], size: [1.6800000000000002,0.35,0.7], color: '2c343c', deg: 0 },
    { t: 'box', at: [-11.2,0,-23], size: [0.2,1.4,0.2], color: '555555', deg: 0 },
    { t: 'box', at: [-13.6,0,-24.3], size: [0.25,1.4,0.25], color: '555555', deg: 0 },
    { t: 'box', at: [-13.6,0,-21.7], size: [0.25,1.4,0.25], color: '555555', deg: 0 },
    { t: 'box', at: [-13,1.6,-23], size: [1,0.8,1.4], color: 'b0342c', deg: 0 },
    { t: 'rods', color: '66704e', lines: [[[1.5,2.4,-24],[13.5,2.4,-24],0.825],[[13.5,2.4,-24],[16.5,2.3,-24],0.42]] },
    { t: 'box', at: [9,2.15,-24], size: [3,0.22,19], color: '66704e', deg: 0 },
    { t: 'box', at: [2.7,2.4,-24], size: [1.5,0.15,7.22], color: '66704e', deg: 0 },
    { t: 'box', at: [2.55,2.4,-24], size: [1.9500000000000002,3,0.18], color: '66704e', deg: 0 },
    { t: 'box', at: [12.6,2.85,-24], size: [2.1,0.35,0.7], color: '2c343c', deg: 0 },
    { t: 'box', at: [11.25,0,-24], size: [0.2,2,0.2], color: '555555', deg: 0 },
    { t: 'box', at: [8.25,0,-25.3], size: [0.25,2,0.25], color: '555555', deg: 0 },
    { t: 'box', at: [8.25,0,-22.7], size: [0.25,2,0.25], color: '555555', deg: 0 },
    { t: 'rods', color: 'd8d8d8', lines: [[[0.5,0,-16],[0.5,8,-16],0.09]] },
    { t: 'box', at: [1.4,6.7,-16], size: [1.7,1.1,0.06], color: '3a64b0', deg: 0 }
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
