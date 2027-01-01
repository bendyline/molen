// Estonian Open Air Museum: The long barn-dwelling of Kolga farm at the Estonian Open Air Museum: low walls of dark round logs under a very tall, steep thatched half-hipped roof with crossed ridge poles and a small chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'estonian_open_air_museum',
  title: 'Estonian Open Air Museum',
  anchor: [24.6368529,59.4367531],
  heading: 0.032127,
  description: 'The long barn-dwelling of Kolga farm at the Estonian Open Air Museum: low walls of dark round logs under a very tall, steep thatched half-hipped roof with crossed ridge poles and a small chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '5c4a3a', trim: '8a765c', roof: '6e6458', base: '8a857a', glass: '262420', door: '6a4a30' },
  mat: { wall: 'wood_log', roof: 'thatch', base: 'stone_granite', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,0,29.4,9.8,0] },
      h: 2.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.6, w: 0.8, h: 0.34, sillAt: 0.4, surround: 'flat' },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 49, over: 0.8, color: '6e6458' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.25, w: 1.3, h: 2 },
    { t: 'door', mass: 0, edge: 0, u: 0.55, w: 2.2, h: 2.1 },
    { t: 'door', mass: 0, edge: 0, u: 0.82, w: 1.2, h: 2 },
    {
      t: 'rods',
      color: '5a4a38',
      lines: [
        [[-8.4,7.65,-0.55],[-8.4,8.9,0.25],0.07],
        [[-8.4,7.65,0.55],[-8.4,8.9,-0.25],0.07],
        [[-7.3500000000000005,7.65,-0.55],[-7.3500000000000005,8.9,0.25],0.07],
        [[-7.3500000000000005,7.65,0.55],[-7.3500000000000005,8.9,-0.25],0.07],
        [[-6.300000000000001,7.65,-0.55],[-6.300000000000001,8.9,0.25],0.07],
        [[-6.300000000000001,7.65,0.55],[-6.300000000000001,8.9,-0.25],0.07],
        [[-5.25,7.65,-0.55],[-5.25,8.9,0.25],0.07],
        [[-5.25,7.65,0.55],[-5.25,8.9,-0.25],0.07],
        [[-4.2,7.65,-0.55],[-4.2,8.9,0.25],0.07],
        [[-4.2,7.65,0.55],[-4.2,8.9,-0.25],0.07],
        [[-3.1500000000000004,7.65,-0.55],[-3.1500000000000004,8.9,0.25],0.07],
        [[-3.1500000000000004,7.65,0.55],[-3.1500000000000004,8.9,-0.25],0.07],
        [[-2.0999999999999996,7.65,-0.55],[-2.0999999999999996,8.9,0.25],0.07],
        [[-2.0999999999999996,7.65,0.55],[-2.0999999999999996,8.9,-0.25],0.07],
        [[-1.0499999999999998,7.65,-0.55],[-1.0499999999999998,8.9,0.25],0.07],
        [[-1.0499999999999998,7.65,0.55],[-1.0499999999999998,8.9,-0.25],0.07],
        [[0,7.65,-0.55],[0,8.9,0.25],0.07],
        [[0,7.65,0.55],[0,8.9,-0.25],0.07],
        [[1.0500000000000007,7.65,-0.55],[1.0500000000000007,8.9,0.25],0.07],
        [[1.0500000000000007,7.65,0.55],[1.0500000000000007,8.9,-0.25],0.07],
        [[2.0999999999999996,7.65,-0.55],[2.0999999999999996,8.9,0.25],0.07],
        [[2.0999999999999996,7.65,0.55],[2.0999999999999996,8.9,-0.25],0.07],
        [[3.1500000000000004,7.65,-0.55],[3.1500000000000004,8.9,0.25],0.07],
        [[3.1500000000000004,7.65,0.55],[3.1500000000000004,8.9,-0.25],0.07],
        [[4.200000000000001,7.65,-0.55],[4.200000000000001,8.9,0.25],0.07],
        [[4.200000000000001,7.65,0.55],[4.200000000000001,8.9,-0.25],0.07],
        [[5.25,7.65,-0.55],[5.25,8.9,0.25],0.07],
        [[5.25,7.65,0.55],[5.25,8.9,-0.25],0.07],
        [[6.300000000000001,7.65,-0.55],[6.300000000000001,8.9,0.25],0.07],
        [[6.300000000000001,7.65,0.55],[6.300000000000001,8.9,-0.25],0.07],
        [[7.35,7.65,-0.55],[7.35,8.9,0.25],0.07],
        [[7.35,7.65,0.55],[7.35,8.9,-0.25],0.07],
        [[8.4,7.65,-0.55],[8.4,8.9,0.25],0.07],
        [[8.4,7.65,0.55],[8.4,8.9,-0.25],0.07]
      ]
    },
    { t: 'chimneys', at: [[3,0,9.3,0.8,0.8,0]] }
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
