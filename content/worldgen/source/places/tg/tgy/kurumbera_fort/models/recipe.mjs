// Kurumbera Fort: Kurumbera Fort: a square walled court of dark red laterite lined with a low pillared cloister of pointed arches, a three-domed mosque on the far side, a stepped gatehouse in the outer wall and the footings of a temple in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kurumbera_fort',
  title: 'Kurumbera Fort',
  anchor: [87.2550222,22.0875667],
  heading: 87,
  description: 'Kurumbera Fort: a square walled court of dark red laterite lined with a low pillared cloister of pointed arches, a three-domed mosque on the far side, a stepped gatehouse in the outer wall and the footings of a temple in the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '75544a', trim: '8a675a', base: '5f473f', roof: '574a45', door: '241b18' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_drywall', roof: 'brick' },
  masses: [
    {
      of: { rect: [0,-33,73,5,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          bay: 3,
          w: 2.1,
          h: 0.78,
          head: 'pointed',
          surround: 'none',
          glass: '1d1614',
          frame: '3a2c28',
          lights: [1,1],
          edge: 0.3
        }
      },
      base: { h: 0.45, out: 0.15 },
      cornice: 'eaves',
      corniceColor: '8a675a',
      roof: { type: 'flat', parapet: { h: 0.35, t: 0.4 } }
    },
    {
      of: { rect: [0,33,73,5,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: {
        "2": {
          style: 'arched',
          bay: 3,
          w: 2.1,
          h: 0.78,
          head: 'pointed',
          surround: 'none',
          glass: '1d1614',
          frame: '3a2c28',
          lights: [1,1],
          edge: 0.3
        }
      },
      base: { h: 0.45, out: 0.15 },
      cornice: 'eaves',
      corniceColor: '8a675a',
      roof: { type: 'flat', parapet: { h: 0.35, t: 0.4 } }
    },
    {
      of: { rect: [-34,0,5,60.8,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          bay: 3,
          w: 2.1,
          h: 0.78,
          head: 'pointed',
          surround: 'none',
          glass: '1d1614',
          frame: '3a2c28',
          lights: [1,1],
          edge: 0.3
        }
      },
      base: { h: 0.45, out: 0.15 },
      cornice: 'eaves',
      corniceColor: '8a675a',
      roof: { type: 'flat', parapet: { h: 0.35, t: 0.4 } }
    },
    {
      of: { rect: [34,0,5,60.8,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: {
        "3": {
          style: 'arched',
          bay: 3,
          w: 2.1,
          h: 0.78,
          head: 'pointed',
          surround: 'none',
          glass: '1d1614',
          frame: '3a2c28',
          lights: [1,1],
          edge: 0.3
        }
      },
      base: { h: 0.45, out: 0.15 },
      cornice: 'eaves',
      corniceColor: '8a675a',
      roof: { type: 'flat', parapet: { h: 0.35, t: 0.4 } }
    },
    {
      of: { rect: [0,-27.4,17,7.6,0] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.2 },
      cornice: 'band',
      corniceColor: '8a675a',
      roof: { type: 'flat', parapet: { h: 0.5, t: 0.5 } }
    },
    {
      of: { rect: [0,34.6,10,5.4,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'band',
      corniceColor: '8a675a',
      roof: { type: 'flat', parapet: { h: 0.4, t: 0.4 } }
    }
  ],
  parts: [
    { t: 'turned', at: [-5.4,-27.4], slot: 'trim', color: '8a675a', layers: [[6.6,2.55],[7.4,2.55]] },
    {
      t: 'turned',
      at: [-5.4,-27.4],
      slot: 'roof',
      color: '574a45',
      layers: [[7.4,2.5],[8.4,2.4],[9.3,1.85],[9.9,0.9],[10.1,0.1]]
    },
    { t: 'finial', at: [-5.4,-27.4], y: 10, h: 0.8, kind: 'ball', color: '5f473f' },
    { t: 'turned', at: [0,-27.4], slot: 'trim', color: '8a675a', layers: [[6.6,2.55],[7.4,2.55]] },
    {
      t: 'turned',
      at: [0,-27.4],
      slot: 'roof',
      color: '574a45',
      layers: [[7.4,2.5],[8.4,2.4],[9.3,1.85],[9.9,0.9],[10.1,0.1]]
    },
    { t: 'finial', at: [0,-27.4], y: 10, h: 0.8, kind: 'ball', color: '5f473f' },
    { t: 'turned', at: [5.4,-27.4], slot: 'trim', color: '8a675a', layers: [[6.6,2.55],[7.4,2.55]] },
    {
      t: 'turned',
      at: [5.4,-27.4],
      slot: 'roof',
      color: '574a45',
      layers: [[7.4,2.5],[8.4,2.4],[9.3,1.85],[9.9,0.9],[10.1,0.1]]
    },
    { t: 'finial', at: [5.4,-27.4], y: 10, h: 0.8, kind: 'ball', color: '5f473f' },
    { t: 'door', mass: 4, edge: 0, w: 1.9, h: 4.3, head: 'pointed', color: '201815' },
    { t: 'door', mass: 4, edge: 0, x: 3.0999999999999996, w: 1.5, h: 3.5, head: 'pointed', color: '201815' },
    { t: 'door', mass: 4, edge: 0, x: 13.9, w: 1.5, h: 3.5, head: 'pointed', color: '201815' },
    { t: 'door', mass: 5, edge: 0, w: 2.2, h: 3.6, head: 'flat', color: '201815' },
    { t: 'box', at: [0,7,34.6], size: [7.4,1,4.2], color: '75544a', deg: 0 },
    { t: 'box', at: [0,8,34.6], size: [5.2,0.9,3.2], color: '8a675a', deg: 0 },
    { t: 'box', at: [0,8.9,34.6], size: [3.2,0.7,2.2], color: '75544a', deg: 0 },
    { t: 'box', at: [-6,0,0], size: [1.2,1.1,10], color: '5f473f', deg: 0 },
    { t: 'box', at: [6,0,0], size: [1.2,1.1,10], color: '5f473f', deg: 0 },
    { t: 'box', at: [0,0,-5], size: [13.2,1.1,1.2], color: '5f473f', deg: 0 },
    { t: 'box', at: [-4,0,5], size: [4.6,1.1,1.2], color: '5f473f', deg: 0 },
    { t: 'box', at: [4,0,5], size: [4.6,1.1,1.2], color: '5f473f', deg: 0 },
    { t: 'box', at: [0,0,-1], size: [7,0.6,6], color: '75544a', deg: 0 }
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
