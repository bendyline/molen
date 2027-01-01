// Rancho Mirage Library and Observatory: The Rancho Mirage Library in the Coachella Valley, opened in 2006: three low, wide wings of sand-colored walls and tall glass under white, slightly bowed roofs, fanned out from a narrow lane. The observatory of 2018 with its domes is a separate building beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rancho_mirage_library_and_observatory',
  title: 'Rancho Mirage Library and Observatory',
  anchor: [-116.42126155,33.74849658],
  heading: 23.552,
  description: 'The Rancho Mirage Library in the Coachella Valley, opened in 2006: three low, wide wings of sand-colored walls and tall glass under white, slightly bowed roofs, fanned out from a narrow lane. The observatory of 2018 with its domes is a separate building beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53.7,
    z: -36.7,
    step: 6,
    nx: 19,
    h: [0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.3,0.3,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0.3,0.3,0.4,0.4,0.4,0.4,0.3,0.2,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.4,0.4,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0.2,0.1,0,0,0,0.1,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0,0,-0.2,-0.1,0,0,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.1,-0.1,-0.1,-0.2,-0.1,0,0,0,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.4,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.4,-0.4,-0.5,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.6,-0.1,-0.2,-0.2,-0.2,-0.2,0,0.1,0.1,0.1,0,-0.2,-0.1,0.1,0.2,0.2,0,-0.2,-0.4,-0.3,-0.1,-0.1,-0.1,0.1,0.3,0.4,0.4,0.4,0.3,0.4,0.5,0.6,0.7,0.7,0.6,0.4,0.4,0.4,0.4,0.2,0.4,0.5,0.7,0.8,0.9,0.9,1.1,1.2,1.3,1.4,1.5,1.5,1.4,1.3,1.3,1.3,1.3,1.2,0.8,0.9,1.1,1.3,1.5,1.8,2,2.1,2.2,2.2,2.3,2.4,2.4,2.4,2.3,2.2,2.2,2.2,2.2,1.4,1.5,1.8,2.2,2.5,2.8,3.1,3.2,3.2,3.1,3.3,3.4,3.5,3.4,3.3,3.1,3.2,3.3,3.4]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'c9b596',
    wall2: 'a98f6f',
    roof: 'e6e4de',
    trim: 'dcd8ce',
    glass: '56707c',
    base: '9c8a70',
    metal: '8c9aa6',
    door: '5c6a72'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stone_sandstone',
    roof: 'concrete_plain',
    trim: 'concrete_plain',
    base: 'stone_sandstone',
    metal: 'metal_painted'
  },
  masses: [
    {
      of: {
        ring: [[-48.5,12],[-47,-6.8],[-19.5,1.7],[19.6,19.9],[13.8,31.4],[0,24.7],[-2.4,28.4],[-11,23],[-26.1,16.9],[-37.8,13.5]]
      },
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 5.4, w: 4.5, h: 0.7, sillAt: 0.08, lights: [2,2], frame: '6f6a62', trim: '6f6a62' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', color: 'e6e4de' }
    },
    {
      of: {
        ring: [[-19.5,1.7],[-35.4,-11.1],[-9.2,-28.7],[-2.7,-22],[29.8,-13.2],[25,1.9],[39.7,4.4],[39.9,10],[45.3,11.1],[37.6,25.1],[38.6,30.6],[19.6,19.9]]
      },
      h: 7.6,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 5.1, h: 0.62, sillAt: 0.08, lights: [2,2], frame: '6f6a62', trim: '6f6a62' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', color: 'e6e4de' }
    },
    {
      of: { ring: [[-2.7,-22],[4.4,-30.8],[47.7,-31.6],[48.1,-10.9],[29.8,-13.2]] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 5.4, w: 4.5, h: 0.7, sillAt: 0.08, lights: [2,2], frame: '6f6a62', trim: '6f6a62' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', color: 'e6e4de' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: {
        ring: [[-49.68,12.95],[-47.99,-8.26],[-19.1,0.67],[21.09,19.38],[14.29,32.86],[0.39,26.11],[-2.07,29.91],[-11.5,23.98],[-26.46,17.94],[-38.03,14.58]]
      },
      y: 6.1,
      h: 0.55,
      slot: 'trim',
      color: 'dcd8ce',
      top: 'e6e4de'
    },
    {
      t: 'prism',
      of: {
        ring: [[-20.09,2.64],[-37.25,-11.18],[-9.05,-30.13],[-2.12,-22.98],[31.2,-13.96],[26.43,1.03],[40.77,3.47],[40.97,9.1],[46.98,10.32],[38.75,25.29],[39.96,32.5],[19.1,20.88]]
      },
      y: 7.5,
      h: 0.55,
      slot: 'trim',
      color: 'dcd8ce',
      top: 'e6e4de'
    },
    {
      t: 'prism',
      of: { ring: [[-4.61,-21.38],[3.87,-31.89],[48.78,-32.72],[49.22,-9.65],[29.59,-12.12]] },
      y: 5.5,
      h: 0.55,
      slot: 'trim',
      color: 'dcd8ce',
      top: 'e6e4de'
    },
    {
      t: 'prism',
      of: {
        ring: [[-46.14,10.11],[-45.03,-3.89],[-20.29,3.76],[16.61,20.94],[12.81,28.47],[-0.79,21.87],[-3.07,25.38],[-10,21.03],[-25.38,14.82],[-37.34,11.34]]
      },
      y: 6.65,
      h: 0.45,
      inset: 2.6,
      slot: 'roof',
      color: 'e6e4de',
      top: 'e6e4de'
    },
    {
      t: 'prism',
      of: {
        ring: [[-18.12,-0.52],[-31.02,-10.91],[-9.55,-25.33],[-4.07,-19.68],[26.5,-11.4],[21.62,3.96],[37.18,6.61],[37.37,12.14],[41.32,12.94],[34.88,24.66],[35.39,26.1],[20.79,17.59]]
      },
      y: 8.05,
      h: 0.6,
      inset: 3,
      slot: 'roof',
      color: 'e6e4de',
      top: 'e6e4de'
    },
    {
      t: 'prism',
      of: { ring: [[1.13,-23.24],[5.47,-28.62],[45.54,-29.36],[45.85,-13.4],[30.23,-15.36]] },
      y: 6.05,
      h: 0.45,
      inset: 2.6,
      slot: 'roof',
      color: 'e6e4de',
      top: 'e6e4de'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfccc4',
      near: 1,
      at: [[11.45,8.5,3.74,14,0.9,0.3,15],[15.68,8.5,8.44,12,0.9,0.3,15],[17.3,8.5,-5.36,6,0.8,5,15]]
    },
    { t: 'boxes', slot: 'metal', color: '8c9aa6', at: [[42.45,3.7,27.31,6.5,0.3,6,20]] },
    {
      t: 'rods',
      slot: 'metal',
      color: '6d747a',
      lines: [
        [[40.66,0,23.89],[40.66,3.8,23.89],0.12],
        [[38.88,0,28.78],[38.88,3.8,28.78],0.12],
        [[46.02,0,25.84],[46.02,3.8,25.84],0.12],
        [[44.24,0,30.73],[44.24,3.8,30.73],0.12]
      ]
    },
    { t: 'boxes', slot: 'metal', color: '8c9aa6', at: [[44.68,3.7,6.16,7,0.3,6,60]] },
    {
      t: 'rods',
      slot: 'metal',
      color: '6d747a',
      lines: [
        [[45.38,0,2.18],[45.38,3.8,2.18],0.12],
        [[40.88,0,4.78],[40.88,3.8,4.78],0.12],
        [[48.48,0,7.54],[48.48,3.8,7.54],0.12],
        [[43.98,0,10.14],[43.98,3.8,10.14],0.12]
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
