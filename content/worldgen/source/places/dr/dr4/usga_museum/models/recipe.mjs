// USGA Museum: The USGA Museum at Liberty Corner, New Jersey: a red brick Georgian house of 1919 by John Russell Pope with a white porch on four tall columns, dark shutters, a slate roof with round-topped dormers and high end chimneys, low wings, and an oval hall for the champions behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'usga_museum',
  title: 'USGA Museum',
  anchor: [-74.6128,40.666],
  heading: 0,
  description: 'The USGA Museum at Liberty Corner, New Jersey: a red brick Georgian house of 1919 by John Russell Pope with a white porch on four tall columns, dark shutters, a slate roof with round-topped dormers and high end chimneys, low wings, and an oval hall for the champions behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '985545', trim: 'f2efe6', roof: '6b6d69', base: '8c8478', glass: '56616a', door: 'f2efe6', wall2: 'f2efe6' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-9,0,17.8,11.6,0] },
      h: 7.7,
      floors: [4,3.7],
      face: {
        style: 'georgian',
        w: 1.15,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        trim: 'f2efe6',
        frame: 'f2efe6',
        glass: '56616a',
        bay: 3,
        shutters: { color: '24272b', kind: 'louvre' }
      },
      faces: {
        "0": {
          style: 'georgian',
          w: 1.15,
          h: 0.56,
          lights: [3,4],
          surround: 'flat',
          trim: 'f2efe6',
          frame: 'f2efe6',
          glass: '56616a',
          n: 7,
          skip: [3],
          shutters: { color: '24272b', kind: 'louvre' }
        }
      },
      base: { h: 0.6, out: 0.06, color: '985545' },
      cornice: 'classical',
      corniceScale: 0.55,
      dentils: true,
      roof: { type: 'gable', pitch: 37, over: 0.2, gables: [1,3], verge: 'board' }
    },
    {
      of: { rect: [-22.6,-0.8,9.8,8.4,0] },
      h: 3.7,
      floors: 1,
      face: {
        style: 'georgian',
        w: 1.15,
        h: 0.55,
        lights: [3,4],
        surround: 'flat',
        trim: 'f2efe6',
        frame: 'f2efe6',
        glass: '56616a',
        shutters: { color: '24272b', kind: 'louvre' }
      },
      faces: {
        "0": {
          style: 'georgian',
          w: 1.15,
          h: 0.6,
          lights: [3,4],
          surround: 'flat',
          trim: 'f2efe6',
          frame: 'f2efe6',
          glass: '56616a',
          n: 3,
          head: 'round',
          shutters: { color: '24272b', kind: 'louvre' }
        }
      },
      base: { h: 0.5, out: 0.06, color: '985545' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.2, gables: [1,3], verge: 'board' }
    },
    {
      of: { rect: [4.6,-0.8,9.8,8.4,0] },
      h: 3.7,
      floors: 1,
      face: {
        style: 'georgian',
        w: 1.15,
        h: 0.55,
        lights: [3,4],
        surround: 'flat',
        trim: 'f2efe6',
        frame: 'f2efe6',
        glass: '56616a',
        shutters: { color: '24272b', kind: 'louvre' }
      },
      faces: {
        "0": {
          style: 'georgian',
          w: 1.15,
          h: 0.56,
          lights: [3,4],
          surround: 'flat',
          trim: 'f2efe6',
          frame: 'f2efe6',
          glass: '56616a',
          n: 3,
          skip: [1],
          shutters: { color: '24272b', kind: 'louvre' }
        }
      },
      base: { h: 0.5, out: 0.06, color: '985545' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.2, gables: [1,3], verge: 'board' }
    },
    {
      of: { rect: [-6,-12.6,21,12.6,0] },
      h: 5,
      floors: 1,
      face: {
        style: 'georgian',
        w: 1.15,
        h: 0.5,
        lights: [3,4],
        surround: 'flat',
        trim: 'f2efe6',
        frame: 'f2efe6',
        glass: '56616a',
        bay: 4.4,
        shutters: { color: '24272b', kind: 'louvre' }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[16.8,-11.6],[16.55,-13.1],[15.81,-14.5],[14.63,-15.7],[13.1,-16.62],[11.32,-17.2],[9.4,-17.4],[7.48,-17.2],[5.7,-16.62],[4.17,-15.7],[2.99,-14.5],[2.25,-13.1],[2,-11.6],[2.25,-10.1],[2.99,-8.7],[4.17,-7.5],[5.7,-6.58],[7.48,-6],[9.4,-5.8],[11.32,-6],[13.1,-6.58],[14.63,-7.5],[15.81,-8.7],[16.55,-10.1]]
      },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'none' }
    },
    {
      of: {
        ring: [[16.8,-11.6],[16.55,-13.1],[15.81,-14.5],[14.63,-15.7],[13.1,-16.62],[11.32,-17.2],[9.4,-17.4],[7.48,-17.2],[5.7,-16.62],[4.17,-15.7],[2.99,-14.5],[2.25,-13.1],[2,-11.6],[2.25,-10.1],[2.99,-8.7],[4.17,-7.5],[5.7,-6.58],[7.48,-6],[9.4,-5.8],[11.32,-6],[13.1,-6.58],[14.63,-7.5],[15.81,-8.7],[16.55,-10.1]]
      },
      grow: -0.3,
      y: 5.6,
      h: 1.6,
      floors: 1,
      slot: 'wall2',
      color: 'f2efe6',
      face: { style: 'cottage', n: 1, w: 1.1, h: 0.6, sillAt: 0.2, edge: 0.1, lights: [2,2], surround: 'none', sill: false },
      base: false,
      cornice: 'simple',
      roof: { type: 'saucer', rise: 1.6, over: 0.4, finial: false }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 7.3,
      depth: 2.8,
      n: 4,
      cols: 4,
      r: 0.34,
      order: 'corinthian',
      ped: 1.9,
      steps: 3,
      color: 'f2efe6',
      tympanum: 'f2efe6',
      roofColor: '6b6d69',
      stepColor: 'a2664c'
    },
    { t: 'door', mass: 0, edge: 0, y: 0.5, w: 1.5, h: 2.7, color: 'f2efe6', surround: 'pediment', steps: 0 },
    { t: 'relief', near: 1, mass: 0, edge: 0, w: 2.1, y: 4.9, h: 1.7, d: 0.1, slot: 'trim', color: 'e8dfc8' },
    { t: 'relief', near: 2, mass: 0, edge: 0, w: 1.3, y: 5.3, h: 0.9, d: 0.16, slot: 'trim', color: '985545' },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: '27332f',
      at: [[-17.27,1.55,5.9,0.48,2.24,0.12],[-15.43,1.55,5.9,0.48,2.24,0.12],[-17.27,5,5.9,0.48,2.08,0.12],[-15.43,5,5.9,0.48,2.08,0.12],[-14.87,1.55,5.9,0.48,2.24,0.12],[-13.03,1.55,5.9,0.48,2.24,0.12],[-14.87,5,5.9,0.48,2.08,0.12],[-13.03,5,5.9,0.48,2.08,0.12],[-4.97,1.55,5.9,0.48,2.24,0.12],[-3.13,1.55,5.9,0.48,2.24,0.12],[-4.97,5,5.9,0.48,2.08,0.12],[-3.13,5,5.9,0.48,2.08,0.12],[-2.57,1.55,5.9,0.48,2.24,0.12],[-0.73,1.55,5.9,0.48,2.24,0.12],[-2.57,5,5.9,0.48,2.08,0.12],[-0.73,5,5.9,0.48,2.08,0.12]]
    },
    {
      t: 'dormers',
      mass: 0,
      edge: 0,
      n: 2,
      us: [0.2,0.8],
      w: 1.5,
      h: 1.6,
      in: 1.3,
      roof: 'round',
      slot: 'trim',
      color: 'f2efe6'
    },
    {
      t: 'dormers',
      near: 1,
      mass: 1,
      edge: 0,
      n: 2,
      w: 1.3,
      h: 1.2,
      in: 0.5,
      roof: 'gable',
      slot: 'trim',
      color: 'f2efe6'
    },
    {
      t: 'dormers',
      near: 1,
      mass: 2,
      edge: 0,
      n: 2,
      w: 1.3,
      h: 1.2,
      in: 0.5,
      roof: 'gable',
      slot: 'trim',
      color: 'f2efe6'
    },
    {
      t: 'bay',
      near: 1,
      mass: 2,
      edge: 0,
      w: 3.4,
      depth: 0.9,
      h: 2.6,
      y: 0.5,
      shape: 'box',
      floors: 1,
      color: 'f2efe6',
      slot: 'trim'
    },
    {
      t: 'chimneys',
      at: [[-17.2,1.7,14.6,1.5,1.3],[-0.8000000000000007,1.7,14.6,1.5,1.3],[-17.2,-1.9,14.6,1.5,1.3],[-0.8000000000000007,-1.9,14.6,1.5,1.3]],
      color: '985545'
    },
    { t: 'chimneys', near: 1, at: [[-27,-0.8,8.8,0.9,1.4],[9,-0.8,8.8,0.9,1.4]], color: '985545' }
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
