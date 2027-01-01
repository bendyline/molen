// Sheringham Point Light: Sheringham Point Light on Vancouver Island: a white six-sided concrete tower whose corner ribs flare out under the gallery, with a red railing, red lantern and domed cap, a lattice antenna beside it and a small white shed with a red roof at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sheringham_point_light',
  title: 'Sheringham Point Light',
  anchor: [-123.9210744,48.3767596],
  heading: 0,
  description: 'Sheringham Point Light on Vancouver Island: a white six-sided concrete tower whose corner ribs flare out under the gallery, with a red railing, red lantern and domed cap, a lattice antenna beside it and a small white shed with a red roof at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f1f0ea', trim: 'edebe4', roof: 'ad3228', base: 'b4b0a6', glass: '34424b', door: 'ad3228' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-4.3,4.6],[3.2,7],[2.2,10.1],[-5.3,7.8]] },
      h: 2.6,
      floors: 1,
      color: 'eeede7',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: 'ad3228' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0.3],
      h: 13.4,
      r: 2.45,
      top: 1.6,
      n: 6,
      curve: 0.5,
      color: 'f1f0ea',
      door: { deg: 90, w: 0.9, h: 2 },
      windows: { n: 3, deg: 330, from: 4, to: 11, w: 0.4, h: 0.85 },
      gallery: { out: 0.85, style: 'corbel', color: 'ad3228', deck: 'edebe4' },
      lantern: {
        r: 1.35,
        h: 2.5,
        sill: 0.9,
        n: 10,
        color: 'ad3228',
        sillColor: 'ad3228',
        roof: 'ad3228',
        top: 'dome',
        rise: 1.1,
        ball: 0.45,
        vane: true
      }
    },
    {
      t: 'rods',
      color: 'e6e4dc',
      lines: [
        [[2.8,-0.2,0.3],[1.9,9.5,0.3],0.17],
        [[1.9,9.5,0.3],[2.35,13.2,0.3],0.17],
        [[1.4000000000000001,-0.2,2.7248711305964277],[0.9500000000000002,9.5,1.9454482671904334],0.17],
        [[0.9500000000000002,9.5,1.9454482671904334],[1.1750000000000003,13.2,2.3351596988934307],0.17],
        [[-1.3999999999999992,-0.2,2.724871130596428],[-0.9499999999999995,9.5,1.9454482671904336],0.17],
        [[-0.9499999999999995,9.5,1.9454482671904336],[-1.1749999999999996,13.2,2.3351596988934307],0.17],
        [[-2.8,-0.2,0.3000000000000003],[-1.9,9.5,0.3000000000000002],0.17],
        [[-1.9,9.5,0.3000000000000002],[-2.35,13.2,0.30000000000000027],0.17],
        [[-1.4000000000000012,-0.2,-2.1248711305964276],[-0.9500000000000008,9.5,-1.345448267190433],0.17],
        [[-0.9500000000000008,9.5,-1.345448267190433],[-1.1750000000000012,13.2,-1.7351596988934304],0.17],
        [[1.4000000000000001,-0.2,-2.124871130596428],[0.9500000000000002,9.5,-1.3454482671904333],0.17],
        [[0.9500000000000002,9.5,-1.3454482671904333],[1.1750000000000003,13.2,-1.7351596988934308],0.17]
      ]
    },
    {
      t: 'rods',
      color: '8a8e92',
      lines: [
        [[-2.3,8,-1],[-2.3,20.5,-1],0.05],
        [[-2.9,8,-1],[-2.9,20.5,-1],0.05],
        [[-2.9,8,-1],[-2.3,8.75,-1],0.025],
        [[-2.3,8.75,-1],[-2.9,9.5,-1],0.025],
        [[-2.9,9.5,-1],[-2.3,10.25,-1],0.025],
        [[-2.3,10.25,-1],[-2.9,11,-1],0.025],
        [[-2.9,11,-1],[-2.3,11.75,-1],0.025],
        [[-2.3,11.75,-1],[-2.9,12.5,-1],0.025],
        [[-2.9,12.5,-1],[-2.3,13.25,-1],0.025],
        [[-2.3,13.25,-1],[-2.9,14,-1],0.025],
        [[-2.9,14,-1],[-2.3,14.75,-1],0.025],
        [[-2.3,14.75,-1],[-2.9,15.5,-1],0.025],
        [[-2.9,15.5,-1],[-2.3,16.25,-1],0.025],
        [[-2.3,16.25,-1],[-2.9,17,-1],0.025],
        [[-2.9,17,-1],[-2.3,17.75,-1],0.025],
        [[-2.3,17.75,-1],[-2.9,18.5,-1],0.025],
        [[-2.9,18.5,-1],[-2.3,19.25,-1],0.025],
        [[-2.3,19.25,-1],[-2.9,20,-1],0.025],
        [[-2.3,14,-1],[-1.4,14,-0.5],0.05],
        [[-2.3,8.4,-1],[-1.5,8.4,-0.4],0.06],
        [[-2.3,11,-1],[-1.4,11,-0.4],0.05]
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
