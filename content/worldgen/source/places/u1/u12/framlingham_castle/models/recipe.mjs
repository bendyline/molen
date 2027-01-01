// Framlingham Castle: Framlingham Castle: a high curtain wall of grey-brown flint ringing an open ward, studded with thirteen square towers that carry red Tudor brick chimneys, with the red-brick poorhouse range inside and a gate tower to the south-west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'framlingham_castle',
  title: 'Framlingham Castle',
  anchor: [1.34669066,52.22415084],
  heading: 45,
  description: 'Framlingham Castle: a high curtain wall of grey-brown flint ringing an open ward, studded with thirteen square towers that carry red Tudor brick chimneys, with the red-brick poorhouse range inside and a gate tower to the south-west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[15.6,36.73],[14.3,33.62],[30.09,28.45],[32.55,30.13],[35.38,25.22],[33.19,23.79],[46.51,-0.4],[48.59,0.64],[50.52,-3.63],[49.49,-6.47],[46.25,-8.41],[43.41,-6.34],[36.3,-11.9],[37.46,-13.33],[32.02,-16.17],[30.6,-14.23],[20.26,-20.44],[21.16,-21.86],[10.95,-28.45],[10.43,-27.68],[-3.54,-38.29],[-2.76,-39.58],[-7.55,-41.52],[-8.97,-38.8],[-27.34,-40.36],[-27.73,-42.56],[-34.46,-42.04],[-35.36,-38.55],[-41.69,-34.28],[-44.02,-30.91],[-45.57,-32.21],[-50.23,-27.29],[-47.64,-24.97],[-49.72,-17.98],[-48.03,-8.28],[-50.49,-7.11],[-47.77,-1.3],[-45.18,-2.59],[-37.68,13.44],[-39.88,14.61],[-36.39,20.69],[-34.06,19.14],[-32.9,20.3],[-49.71,34.01],[-43.64,40.61],[-38.71,36.21],[-39.75,34.92],[-28.76,26.25],[-25.65,29.36],[-26.69,30.65],[-22.81,34.01],[-21.13,31.81],[-9.88,38.67],[-9.62,41.51],[-3.15,42.55],[-2.76,39.83],[6.94,36.59],[8.49,39.96]],
      holes: [
        [[28.02,25.6],[39.27,8.66],[38.23,7.63],[44.31,-2.33],[32.16,-10.35],[20.26,-16.04],[4.6,-26.78],[-6.12,-36.47],[-27.08,-37.51],[-34.06,-35.18],[-46.09,-24.96],[-47.26,-16.3],[-45.18,-12.42],[-45.83,-10.22],[-33.42,16.16],[-25,26.12],[-14.92,33.36],[-5.09,36.73],[5.52,33.88],[4.48,31.03],[6.55,30.52],[7.71,33.23]]
      ]
    },
    {
      ring: [[-45.83,-10.22],[-30.05,20.82],[-16.73,14.23],[-20.22,8.15],[-26.69,11.5],[-31.08,2.19],[-28.5,0.64],[-30.7,-3.11],[-32.89,-1.68],[-36.9,-9.84],[-30.83,-13.07],[-33.67,-18.5],[-39.75,-15.26],[-40.4,-16.43],[-44.28,-14.1]]
    }
  ],
  parts: [],
  ground: {
    x: -54.6,
    z: -47.6,
    step: 6,
    nx: 20,
    h: [-7.5,-6.8,-6,-5.3,-4.7,-4.1,-3.7,-3.3,-2.9,-2.5,-2,-1.5,-1,-0.5,-0.1,0.3,0.7,1.1,1.5,1.8,-6.9,-6.1,-5.2,-4.5,-3.9,-3.5,-3,-2.8,-2.5,-2.2,-1.9,-1.5,-1.1,-0.7,-0.3,0.1,0.4,0.8,1.2,1.6,-6.2,-5.2,-4.4,-3.6,-3,-2.6,-2.4,-2.1,-2,-1.9,-1.7,-1.4,-1.1,-0.7,-0.5,-0.1,0.2,0.5,0.9,1.3,-5.4,-4.4,-3.6,-2.8,-2.1,-1.8,-1.6,-1.5,-1.5,-1.5,-1.4,-1.2,-1,-0.7,-0.5,-0.3,0,0.3,0.7,1.1,-4.7,-3.8,-2.9,-2.1,-1.6,-1.1,-1,-1,-0.9,-1,-1.1,-1,-0.8,-0.7,-0.6,-0.4,-0.1,0.2,0.5,0.9,-4.3,-3.3,-2.4,-1.7,-1.1,-0.7,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-0.7,-0.6,-0.6,-0.4,-0.2,0.1,0.4,0.8,-4,-2.9,-2.1,-1.4,-0.8,-0.5,-0.3,-0.1,-0.2,-0.3,-0.5,-0.5,-0.6,-0.6,-0.5,-0.5,-0.2,0.1,0.4,0.7,-3.8,-3,-2.1,-1.3,-0.8,-0.3,-0.1,0,0.1,-0.1,-0.3,-0.4,-0.4,-0.5,-0.5,-0.4,-0.3,0,0.3,0.7,-4,-3.1,-2.2,-1.4,-0.8,-0.5,-0.2,0,0,0,-0.1,-0.3,-0.3,-0.4,-0.5,-0.4,-0.3,0,0.3,0.7,-4.3,-3.3,-2.4,-1.7,-1.1,-0.7,-0.4,-0.2,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.4,-0.3,0,0.2,0.6,-4.7,-3.8,-2.8,-2,-1.5,-1,-0.7,-0.5,-0.3,-0.3,-0.3,-0.2,-0.4,-0.5,-0.5,-0.4,-0.3,0,0.2,0.5,-5.1,-4.2,-3.4,-2.6,-1.9,-1.5,-1.1,-0.8,-0.7,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.3,-0.1,0.2,0.6,-5.6,-4.8,-4,-3.2,-2.6,-2,-1.6,-1.3,-1.1,-0.9,-0.7,-0.7,-0.6,-0.6,-0.6,-0.5,-0.4,-0.1,0.2,0.6,-6.1,-5.3,-4.5,-3.9,-3.2,-2.7,-2.2,-1.9,-1.5,-1.3,-1.1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.4,-0.1,0.2,0.6,-6.5,-5.8,-5.1,-4.4,-3.9,-3.3,-2.8,-2.4,-2,-1.7,-1.4,-1.2,-1,-0.9,-0.8,-0.6,-0.4,-0.1,0.2,0.6,-6.9,-6.3,-5.6,-4.9,-4.3,-3.7,-3.2,-2.7,-2.3,-1.9,-1.6,-1.3,-1.1,-1,-0.9,-0.6,-0.3,0,0.3,0.7,-7.3,-6.6,-6,-5.2,-4.6,-4,-3.4,-2.9,-2.4,-2.1,-1.8,-1.4,-1.2,-1.1,-0.8,-0.5,-0.2,0.1,0.4,0.7]
  }
};

const design = {
  front: 39,
  tone: { wall: 'aa9c82', wall2: 'ab6248', trim: 'cdbf9f', roof: 'a4583e', base: '93856c', glass: '2c2a28', door: '4a3428' },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.5,
      floors: 2,
      face: { style: 'slits', bay: 9, w: 0.5 },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.5, crenel: { w: 1.4, gap: 1.1, h: 1 } }
    },
    {
      of: 'plan:1',
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.55 },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.3, maxGable: 14 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [10.6,34.6],
      w: 6.6,
      h: 15.5,
      deg: 164,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [30.8,25.5],
      w: 5.6,
      h: 14.5,
      deg: 131,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [38.6,10.8],
      w: 5.6,
      h: 16,
      deg: 106,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [46,-3.6],
      w: 6.6,
      h: 15,
      deg: 85,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [33,-12],
      w: 5.6,
      h: 17,
      deg: 69,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [15,-23.2],
      w: 5.6,
      h: 14.5,
      deg: 31,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-6.4,-38.8],
      w: 6.6,
      h: 15.5,
      deg: -11,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-31,-39.4],
      w: 5.6,
      h: 16.5,
      deg: -39,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-45.6,-28],
      w: 5.6,
      h: 15,
      deg: -59,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-46.6,-5],
      w: 6.6,
      h: 17.5,
      deg: -84,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-36,16],
      w: 5.6,
      h: 14.5,
      deg: -113,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-22.6,30.4],
      w: 5.6,
      h: 15.5,
      deg: -142,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-5.6,39],
      w: 6.6,
      h: 16,
      deg: -170,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.45, head: 'round' },
      faces: { "0": null },
      shrink: 0.97,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'turned',
      near: 1,
      at: [31.8,26.5],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [46,-2.6],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [34,-11],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.4,-37.8],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-44.6,-27],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-46.6,-4],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-23.6,31.4],
      n: 8,
      slot: 'wall2',
      color: 'ab5a40',
      layers: [[15,0.55],[20.2,0.55],[20.3,0.8],[20.9,0.8],[21,0.5],[21.6,0.5]]
    },
    { t: 'door', mass: 0, edge: 50, w: 2.8, h: 4.4, head: 'pointed', x: 9 },
    {
      t: 'tower',
      at: [-39.5,29.5],
      w: 8.5,
      h: 13.5,
      deg: -45,
      stages: [2,1],
      belfry: { n: 2, w: 0.8, h: 0.5 },
      top: 'crenel',
      y: 0.02
    },
    { t: 'chimneys', near: 1, at: [[-38,-8,13,1,1],[-35,4,13,1,1],[-30,13,13,1,1],[-23,12,13,1,1]], color: 'ab5a40' },
    { t: 'dormers', near: 2, mass: 1, edges: [1,3], bay: 4, w: 1.2, h: 1.3, roof: 'gable' }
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
