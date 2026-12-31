// St Nicholas Cole Abbey: St Nicholas Cole Abbey in the City of London: a pale Portland stone Wren church with a row of tall round-headed windows under a balustraded parapet and a corner tower carrying a small octagonal lead spire shaped like an upturned trumpet, with a little railed gallery near the top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_nicholas_cole_abbey',
  title: 'St Nicholas Cole Abbey',
  anchor: [-0.0968543,51.5121156],
  heading: 99,
  description: 'St Nicholas Cole Abbey in the City of London: a pale Portland stone Wren church with a row of tall round-headed windows under a balustraded parapet and a corner tower carrying a small octagonal lead spire shaped like an upturned trumpet, with a little railed gallery near the top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-6.07,6.06],[-6.98,6.21],[-6.86,12.96],[-0.47,12.88],[-0.37,12.31],[7.51,12.19],[7.96,-13.47],[-6.16,-13.49]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd6d0c2', trim: 'e6e1d4', roof: '7c7f80', base: 'aba494', glass: '2f3942', door: '4a3426' },
  mat: { wall: 'stone_limestone', roof: 'metal_painted', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.1, h: 0.5, sillAt: 0.3, lights: [4,6], surround: 'arch', trim: 'e6e1d4' },
      base: { h: 1.6, out: 0.15 },
      quoins: 'e6e1d4',
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.35, coping: 'e6e1d4' }
    },
    {
      of: { rect: [-3.9,9.6,5.8,5.8,0] },
      h: 21.6,
      floors: [11.6,4,6],
      face: {
        style: 'arched',
        bay: 6,
        n: 1,
        w: 1.8,
        h: 0.66,
        sillAt: 0.14,
        surround: 'arch',
        trim: 'e6e1d4',
        rows: { "0": 'blank', "1": 'blank' }
      },
      courses: [2],
      quoins: 'e6e1d4',
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 11.95, h: 1.1, kind: 'stone' },
    { t: 'rose', mass: 0, edge: 4, y: 3, r: 0.1, near: 3 },
    {
      t: 'turned',
      at: [-3.9,9.6],
      layers: [[21.8,3],[22.6,2.8],[23.2,2.3],[25.2,1.75],[28.8,1.25]],
      n: 8,
      color: '9da1a2'
    },
    { t: 'turned', at: [-3.9,9.6], layers: [[28.8,1.75],[29.2,1.75]], n: 8, color: 'e6e1d4' },
    { t: 'turned', at: [-3.9,9.6], layers: [[29.2,1.3],[30.4,1.3]], n: 8, color: '55595c' },
    {
      t: 'turned',
      at: [-3.9,9.6],
      layers: [[30.4,1.5],[31.2,1],[34.2,0.55],[34.8,0.95],[35.5,0.45],[38.2,0.2],[38.7,0.5],[39.4,0.08]],
      n: 8,
      color: '9da1a2'
    },
    {
      t: 'rods',
      color: '6c6550',
      lines: [[[-3.9,39.3,9.6],[-3.9,41.6,9.6],0.07],[[-4.5,40.8,9.6],[-3.3,40.8,9.6],0.07]]
    },
    { t: 'turned', at: [-6.4,7.1], layers: [[21.8,0.35],[22.9,0.35],[23.6,0.06]], n: 6, color: 'e6e1d4', near: 1 },
    { t: 'turned', at: [-1.4,7.1], layers: [[21.8,0.35],[22.9,0.35],[23.6,0.06]], n: 6, color: 'e6e1d4', near: 1 },
    { t: 'turned', at: [-1.4,12.1], layers: [[21.8,0.35],[22.9,0.35],[23.6,0.06]], n: 6, color: 'e6e1d4', near: 1 },
    { t: 'turned', at: [-6.4,12.1], layers: [[21.8,0.35],[22.9,0.35],[23.6,0.06]], n: 6, color: 'e6e1d4', near: 1 },
    { t: 'door', mass: 1, edge: 3, w: 1.4, h: 2.8, head: 'round' }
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
